// Run a simulation and look for things going wrong: vehicles crawling with
// no one in front of them, merge slots out of physical order, lines clogged
// with empty vehicles, vehicles that can't dock because a station is full of
// idle ones, slow launches, empties wandering far, and stations whose riders
// wait a long time.
//
// Usage: node scripts/diagnose.mjs [minutes] [key=value ...]   (options as in travel-times:
//   net=..., demand=tbi-model|lodes, and any simulator option)
import fs from 'node:fs';
import { Sim } from '../src/sim.js';

const args = process.argv.slice(2);
const minutes = Number(args.find((a) => !a.includes('=')) ?? 60);
const opts = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split('=')).map(([k, v]) => [k, isNaN(Number(v)) ? v : Number(v)]));
const netName = opts.net || 'network';
delete opts.net;
if (opts.demand === 'tbi-model' || opts.demand === 'tbi') {
  opts.demandModel = opts.demand === 'tbi-model';
  opts.demandData = JSON.parse(fs.readFileSync(new URL(`../data/demand-tbi${netName === 'network' ? '' : '-' + netName}.json`, import.meta.url)));
} else if (opts.demand === 'lodes') opts.demandData = JSON.parse(fs.readFileSync(new URL('../data/demand-lodes.json', import.meta.url)));
delete opts.demand;
const net = JSON.parse(fs.readFileSync(new URL(`../data/${netName}.json`, import.meta.url)));
const sim = new Sim(net, opts);
const N = net.nodes.length;
const SAMPLE = 5; // s between samples
const empty = (v) => v.state === 'toPickup' || v.state === 'reposition';

// accumulators
const occ = new Map(); // edge -> [loaded vehicle-s, empty vehicle-s]
const crawl = new Map(); // edge -> crawl samples (slow, not queued, not at a station)
const crawlWhy = { slotLate: 0, curveOrRamp: 0, other: 0 };
let inversions = 0;
let inversionSamples = 0;
const blockedDock = new Map(); // station -> samples with a vehicle unable to dock while idle vehicles fill the bays
const launchWait = []; // s a ready vehicle waited to launch
const waitingAt = new Map();
const departStart = new Map();
const emptyTrips = []; // [direct s, actual s]
const lastState = new Map();
let samples = 0;

const steps = Math.round((minutes * 60) / sim.p.dt);
const every = Math.round(SAMPLE / sim.p.dt);
for (let i = 1; i <= steps; i++) {
  sim.step();
  // launch waits and empty-trip lengths are tracked every step
  for (const v of sim.vehicles) {
    if (v.departing && v.docked && !departStart.has(v)) departStart.set(v, sim.t);
    if (departStart.has(v) && !v.docked) {
      launchWait.push(sim.t - departStart.get(v));
      departStart.delete(v);
    }
    const prev = lastState.get(v);
    if (prev !== v.state) {
      if ((prev === 'toPickup' || prev === 'reposition') && v.state === 'arriving' && v.dispatchedAt !== undefined && v.dispatchedFrom >= 0)
        emptyTrips.push([sim.stationTime(v.dispatchedFrom, v.target), sim.t - v.dispatchedAt, v.dispatchedFrom, v.target]);
      lastState.set(v, v.state);
    }
  }
  if (i % every) continue;
  samples++;
  for (const v of sim.vehicles) {
    if (v.docked) continue;
    const e = sim.edges[v.edge];
    if (!occ.has(e.id)) occ.set(e.id, [0, 0]);
    occ.get(e.id)[empty(v) ? 1 : 0] += SAMPLE;
    // crawling: under 2 m/s on the guideway, nothing within 30 m ahead, not in a station
    if (v.v < 2 && (e.kind === 'main' || e.kind === 'rampLane' || e.kind === 'turn') && (v.ahead?.leaderGap ?? Infinity) > 30) {
      crawl.set(e.id, (crawl.get(e.id) || 0) + 1);
      const m = v.ahead?.merges?.[0];
      const slot = m && v.res?.get(m[0]);
      if (slot && slot.t > sim.t + sim.etaPath(v, m[1]) + 10) crawlWhy.slotLate++;
      else if (e.vmax < 8 || (v.ahead?.limits || []).some(([d, lim]) => d < 60 && lim < 8)) crawlWhy.curveOrRamp++;
      else crawlWhy.other++;
    }
  }
  // merge slots out of physical order on the same approach
  for (const [n, list] of sim.mergeSlots) {
    const byIn = new Map();
    for (const s of list) {
      const d = s.v.ahead?.merges.find((m) => m[0] === n)?.[1];
      if (d === undefined) continue;
      if (!byIn.has(s.inEdge)) byIn.set(s.inEdge, []);
      byIn.get(s.inEdge).push([d, s.t]);
    }
    for (const g of byIn.values()) {
      g.sort((a, b) => a[0] - b[0]);
      for (let k = 1; k < g.length; k++) if (g[k][1] < g[k - 1][1] - 1e-6) inversions++;
    }
  }
  inversionSamples++;
  // stations: someone can't dock while idle vehicles take the bays
  for (const st of sim.stations) {
    const entryQ = sim.edges[st.entry].queue.length + sim.edges[st.berth].queue.length;
    const idle = st.slots.filter((v) => v && v.state === 'idle').length;
    if (entryQ > 0 && !st.slots.includes(null) && idle > 0) blockedDock.set(st.id, (blockedDock.get(st.id) || 0) + 1);
    if (st.waiting.length) waitingAt.set(st.id, Math.max(waitingAt.get(st.id) || 0, sim.t - st.waiting[0].t0));
  }
}

// ---- report -------------------------------------------------------------------
const s = sim.summary();
const pct = (x) => `${(100 * x).toFixed(1)}%`;
const q = (xs, f) => {
  if (!xs.length) return 0;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(f * a.length))];
};
const where = (eid) => {
  const e = sim.edges[eid];
  const p = e.pts[Math.floor(e.pts.length / 2)];
  return `${e.kind}${e.street ? ' ' + e.street : ''} @(${Math.round(p[0])},${Math.round(p[1])})`;
};
console.log(JSON.stringify(s));
console.log(`station queueing: ${sim.stats.queuedAtStation || 0} vehicles waited on a lead-in track; idle vehicles sent out of the way: ${sim.stats.relieved || 0}; launch claims: ${sim.stats.launchClaims || 0}`);
console.log(`\n== Crawling (under 2 m/s with nothing within 30 m ahead, outside stations): ${[...crawl.values()].reduce((a, b) => a + b, 0)} vehicle-samples`);
console.log(`   cause: merge slot >10 s later than it could arrive ${crawlWhy.slotLate}, slowing for a tight curve or ramp ahead ${crawlWhy.curveOrRamp}, other ${crawlWhy.other}`);
for (const [eid, n] of [...crawl].sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(`   ${n.toString().padStart(5)}  ${where(eid)}`);
console.log(`\n== Merge slots out of physical order on one approach: ${inversions} (over ${inversionSamples} samples)`);
let lv = 0;
let ev = 0;
for (const [l, e] of occ.values()) {
  lv += l;
  ev += e;
}
console.log(`\n== Empty vehicles: ${pct(ev / (lv + ev))} of vehicle-time on the guideway`);
const busy = [...occ].map(([eid, [l, e]]) => [eid, l + e, e / (l + e)]).sort((a, b) => b[1] - a[1]).slice(0, 40);
console.log('   busiest pieces of guideway (vehicle-time) and their empty share:');
for (const [eid, tot, sh] of busy.filter((x) => x[2] > 0.4).slice(0, 8)) console.log(`   ${(tot / sim.t).toFixed(1).padStart(5)} vehicles on avg, ${pct(sh).padStart(6)} empty  ${where(eid)}`);
const ratio = emptyTrips.map(([d, a]) => a / Math.max(d, 1));
console.log(`\n== Empty trips: ${emptyTrips.length}; time vs direct route: median ${q(ratio, 0.5).toFixed(2)}x, 90th pct ${q(ratio, 0.9).toFixed(2)}x; direct time median ${(q(emptyTrips.map((x) => x[0]), 0.5) / 60).toFixed(1)} min, 90th ${(q(emptyTrips.map((x) => x[0]), 0.9) / 60).toFixed(1)} min`);
{
  // stations whose empties take much longer than the free-flow time to arrive
  const byT = new Map();
  for (const [d, a, , tgt] of emptyTrips) {
    if (!byT.has(tgt)) byT.set(tgt, []);
    byT.get(tgt).push([d, a]);
  }
  const rows = [...byT].filter(([, l]) => l.length >= 10).map(([tgt, l]) => [tgt, l.length, l.reduce((x, y) => x + y[1], 0) / l.length, l.reduce((x, y) => x + y[0], 0) / l.length]);
  rows.sort((x, y) => y[2] - y[3] - (x[2] - x[3]));
  console.log('   stations whose empties arrive slowest compared with free flow (count, actual vs free-flow min):');
  for (const [tgt, n, a, d] of rows.slice(0, 5)) console.log(`   station ${tgt} ${sim.stations[tgt].street ?? ''}: ${n} empties, ${(a / 60).toFixed(1)} vs ${(d / 60).toFixed(1)} min`);
}
console.log(`\n== Launch waits (ready to leave -> leaving the bay): median ${q(launchWait, 0.5).toFixed(1)} s, 90th pct ${q(launchWait, 0.9).toFixed(1)} s, max ${q(launchWait, 1).toFixed(0)} s, over ${launchWait.length} launches`);
console.log(`\n== Stations where a vehicle couldn't dock while idle vehicles filled the bays: ${blockedDock.size} stations, ${[...blockedDock.values()].reduce((a, b) => a + b, 0)} samples`);
for (const [sid, n] of [...blockedDock].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`   ${String(n).padStart(4)}  station ${sid} ${sim.stations[sid].street ?? ''}`);
console.log(`\n== Longest waits by station (oldest rider at any sample):`);
for (const [sid, w] of [...waitingAt].sort((a, b) => b[1] - a[1]).slice(0, 8)) {
  const st = sim.stations[sid];
  console.log(`   ${(w / 60).toFixed(1).padStart(5)} min  station ${sid} ${st.street ?? ''}  (berths ${st.berths}, served ${st.served}, launches ${st.launches ?? 0})`);
}
void N;
