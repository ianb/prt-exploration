// Compare simulated PRT door-to-door times with how people travel now.
// Usage: node scripts/travel-times.mjs [minutes] [key=value ...]   (sim options as in run-sim)
// Benchmarks come from the 2023 Travel Behavior Inventory: weighted weekday
// trips with both ends in Minneapolis, by current mode, duration as reported.
import fs from 'node:fs';
import { Sim } from '../src/sim.js';
import { csvRows } from './csv.mjs';
import { tbiInRegion } from './region.mjs';

const args = process.argv.slice(2);
const minutes = Number(args.find((a) => !a.includes('=')) ?? 60);
const opts = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split('=')).map(([k, v]) => [k, isNaN(Number(v)) ? v : Number(v)]));
const netName = opts.net || 'network';
if (opts.demand === 'tbi-model' || opts.demand === 'tbi') {
  opts.demandModel = opts.demand === 'tbi-model';
  opts.demandData = JSON.parse(fs.readFileSync(new URL(`../data/demand-tbi${netName === 'network' ? '' : '-' + netName}.json`, import.meta.url)));
}
delete opts.demand;
const net = JSON.parse(fs.readFileSync(new URL(`../data/${netName}.json`, import.meta.url)));
delete opts.net;
// region=1: survey trips with both ends in the region instead of Minneapolis
const REGION = Boolean(opts.region);
delete opts.region;

const WALK_SPEED = 1.3; // m/s
// Getting to and from stations (each end), from the network's people+jobs-weighted
// averages. access=walk (default), bike (rider brings a bike in the vehicle:
// 3-seat bench with floor space for a bike or wheelchair), or best (each rider
// uses whichever is faster for where they are).
const ACCESS_MODE = opts.access || 'walk';
delete opts.access;
const WALK_EACH_END = net.stats?.meanWalkM ?? 0.7 * 402;
const ACCESS_S = net.stats?.accessS?.[ACCESS_MODE] ?? WALK_EACH_END / 1.3;
const BIKE_DWELL = ACCESS_MODE === 'walk' ? 0 : 20; // extra s each end to roll a bike in and out (bike riders only)
const bands = [
  [1, 2],
  [2, 3],
  [3, 5],
  [5, 8],
  [8, 15],
  ...(REGION ? [[15, 25]] : []),
]; // km, straight line
const bandOf = (km) => bands.findIndex(([a, b]) => km >= a && km < b);
const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[s.length >> 1];
};

// measureFrom / measureTo (minutes): only count trips requested in that
// window, so the result isn't skewed toward short trips that finish early
// (run `minutes` long enough past measureTo for long trips to finish).
const measureFrom = (opts.measureFrom ?? 0) * 60;
const measureTo = (opts.measureTo ?? Infinity) * 60;
delete opts.measureFrom;
delete opts.measureTo;
const sim = new Sim(net, opts);
const steps = Math.round((minutes * 60) / sim.p.dt);
for (let i = 0; i < steps; i++) sim.step();
const prt = bands.map(() => ({ door: [], ride: [], wait: [] }));
const measured = sim.tripLog.filter((r) => r[7] >= measureFrom && r[7] < measureTo);
for (const [m, wait, ride] of measured) {
  const b = bandOf(m / 1000);
  if (b < 0) continue;
  prt[b].door.push(2 * ACCESS_S + 2 * BIKE_DWELL + wait + ride);
  prt[b].ride.push(ride);
  prt[b].wait.push(wait);
}

// Survey benchmark. Trip distance in the survey is the route travelled; convert
// to straight-line with the usual city factor of ~1.3.
const modes = {};
const tbiPath = new URL('../data/raw/tbi2023/data/linked_trip.csv', import.meta.url);
if (fs.existsSync(tbiPath)) {
  for await (const r of csvRows(tbiPath)) {
    const w = Number(r.linked_trip_weight || 0);
    if (!(w > 0) || (REGION ? !tbiInRegion(r.trip_o_city) || !tbiInRegion(r.trip_d_city) : r.trip_o_city !== 'Minneapolis' || r.trip_d_city !== 'Minneapolis')) continue;
    const km = Number(r.distance_miles) * 1.609 / 1.3;
    const b = bandOf(km);
    const mins = Number(r.duration_minutes);
    if (b < 0 || !(mins > 0) || mins > 120) continue;
    const mode = r.mode_type_broad;
    if (!['Personal Vehicle', 'Transit', 'Bike/Scooter', 'Taxi/Uber/Lyft'].includes(mode)) continue;
    modes[mode] ??= bands.map(() => []);
    // weight by repeating in proportion (coarse): push value with weight
    modes[mode][b].push([mins, w]);
  }
}
const wmedian = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a[0] - b[0]);
  const tot = s.reduce((a, x) => a + x[1], 0);
  let acc = 0;
  for (const [v, w] of s) if ((acc += w) >= tot / 2) return v;
  return null;
};
// Route and speed: guideway distance travelled vs straight line, and speeds.
function routeStats(log) {
  const rows = log.filter((r) => r[0] >= 1000 && r[3] > 0);
  const mean = (f) => rows.reduce((a, r) => a + f(r), 0) / rows.length;
  const ratios = rows.map((r) => r[3] / r[0]).sort((a, b) => a - b);
  return {
    trips: rows.length,
    meanStraightKm: mean((r) => r[0]) / 1000,
    meanGuidewayKm: mean((r) => r[3]) / 1000,
    ratioMean: mean((r) => r[3] / r[0]),
    ratioMedian: ratios[ratios.length >> 1],
    // average speed while the vehicle is moving, along the guideway
    movingKmh: (rows.reduce((a, r) => a + r[3], 0) / rows.reduce((a, r) => a + r[4], 0)) * 3.6,
    // guideway distance over whole ride (boarding to getting off, incl. dwell and launch wait)
    rideKmh: (rows.reduce((a, r) => a + r[3], 0) / rows.reduce((a, r) => a + r[2], 0)) * 3.6,
    // straight-line distance over whole ride
    straightRideKmh: (rows.reduce((a, r) => a + r[0], 0) / rows.reduce((a, r) => a + r[2], 0)) * 3.6,
  };
}

const fmt = (x) => (x == null ? '   –' : (x / 60).toFixed(1).padStart(5));
console.log(JSON.stringify(sim.summary()));
console.log(`\nMedian door-to-door minutes by straight-line trip distance (PRT access: ${ACCESS_MODE}, ${(ACCESS_S / 60).toFixed(1)} min each end${BIKE_DWELL ? ' + ' + BIKE_DWELL + ' s to roll the bike in/out' : ''}):`);
console.log('distance   PRT   (wait  ride)   car   transit  bike   ride-hail   PRT trips');
bands.forEach(([a, b], i) => {
  const row = [`${a}-${b} km`.padEnd(9), fmt(median(prt[i].door)), ' (', fmt(median(prt[i].wait)), fmt(median(prt[i].ride)), ')'];
  for (const m of ['Personal Vehicle', 'Transit', 'Bike/Scooter', 'Taxi/Uber/Lyft']) row.push(fmt(modes[m] ? wmedian(modes[m][i]) * 60 : null));
  row.push(String(prt[i].door.length).padStart(8));
  console.log(row.join(' '));
});
const rs = routeStats(measured);
console.log(`\nRoute: mean straight-line ${rs.meanStraightKm.toFixed(2)} km, mean guideway ${rs.meanGuidewayKm.toFixed(2)} km; guideway/straight ratio mean ${rs.ratioMean.toFixed(2)}, median ${rs.ratioMedian.toFixed(2)}`);
console.log(`Speed: line top speed ${(sim.p.vMain * 3.6).toFixed(0)} km/h; average while moving ${rs.movingKmh.toFixed(1)} km/h; over the whole ride ${rs.rideKmh.toFixed(1)} km/h along the guideway, ${rs.straightRideKmh.toFixed(1)} km/h as the crow flies`);
