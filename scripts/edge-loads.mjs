// Run a simulation and record how many vehicles crossed each piece of
// guideway per hour (loaded and empty separately), so busy lines can be found
// and relieved. Writes out/loads-<net>.json: {pts: [[x, y, vph, loadedVph, edgeId]...]}
// sampled every ~100 m along main-line edges, and prints the busiest lines.
//
// Usage: node scripts/edge-loads.mjs [minutes] net=network demand=tbi-model hourFrom=16 hourTo=17 tripsPerHour=7500 ...
import fs from 'node:fs';
import { Sim } from '../src/sim.js';
import { pointAlong, cumulative } from '../src/geo.js';

const args = process.argv.slice(2);
const minutes = Number(args.find((a) => !a.includes('=')) ?? 60);
const opts = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split('=')).map(([k, v]) => [k, isNaN(Number(v)) ? v : Number(v)]));
const netName = opts.net || 'network';
delete opts.net;
const skipS = 60 * (opts.warmup ?? 15);
delete opts.warmup;
if (opts.demand === 'tbi-model' || opts.demand === 'tbi') {
  opts.demandModel = opts.demand === 'tbi-model';
  opts.demandData = JSON.parse(fs.readFileSync(new URL(`../data/demand-tbi${netName === 'network' ? '' : '-' + netName}.json`, import.meta.url)));
} else if (opts.demand === 'lodes') opts.demandData = JSON.parse(fs.readFileSync(new URL('../data/demand-lodes.json', import.meta.url)));
delete opts.demand;
const net = JSON.parse(fs.readFileSync(new URL(`../data/${netName}.json`, import.meta.url)));
const sim = new Sim(net, opts);
const loaded = new Float64Array(sim.edges.length);
const total = new Float64Array(sim.edges.length);
const where = new Map(sim.vehicles.map((v) => [v, v.edge]));
const steps = Math.round((minutes * 60) / sim.p.dt);
for (let i = 1; i <= steps; i++) {
  sim.step();
  if (sim.t < skipS) {
    for (const v of sim.vehicles) where.set(v, v.edge);
    continue;
  }
  for (const v of sim.vehicles) {
    if (where.get(v) !== v.edge) {
      total[v.edge]++;
      if (v.state === 'loaded') loaded[v.edge]++;
      where.set(v, v.edge);
    }
  }
}
const hours = (sim.t - skipS) / 3600;
const pts = [];
const rows = [];
for (const e of sim.edges) {
  if (e.kind !== 'main' || !total[e.id]) continue;
  const vph = total[e.id] / hours;
  const lvph = loaded[e.id] / hours;
  rows.push([e.id, vph, lvph]);
  const cum = cumulative(e.pts);
  const n = Math.max(1, Math.round(e.len / 100));
  for (let k = 0; k <= n; k++) {
    const p = pointAlong(e.pts, cum, (k / n) * e.len);
    pts.push([Math.round(p[0]), Math.round(p[1]), Math.round(vph), Math.round(lvph), e.id]);
  }
}
fs.mkdirSync(new URL('../out/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`../out/loads-${netName}.json`, import.meta.url), JSON.stringify({ net: netName, hours, pts }));
const s = sim.summary();
console.log(JSON.stringify(s));
rows.sort((a, b) => b[1] - a[1]);
const lens = sim.edges.filter((e) => e.kind === 'main');
const km = (f) => (rows.filter(f).reduce((a, r) => a + sim.edges[r[0]].len, 0) / 1000).toFixed(1);
console.log(`main-line km by vehicles/hour: >3000 ${km((r) => r[1] > 3000)}, 2000-3000 ${km((r) => r[1] > 2000 && r[1] <= 3000)}, 1200-2000 ${km((r) => r[1] > 1200 && r[1] <= 2000)}, 600-1200 ${km((r) => r[1] > 600 && r[1] <= 1200)}, of ${(lens.reduce((a, e) => a + e.len, 0) / 1000).toFixed(0)} km`);
console.log('busiest main-line edges (vehicles/hour, loaded share):');
for (const [id, vph, l] of rows.slice(0, 25)) {
  const e = sim.edges[id];
  const p = e.pts[Math.floor(e.pts.length / 2)];
  console.log(`  ${Math.round(vph).toString().padStart(5)}  ${Math.round((100 * l) / vph)}% loaded  ${e.street ?? ''} @(${Math.round(p[0])},${Math.round(p[1])}) len ${Math.round(e.len)} m`);
}
