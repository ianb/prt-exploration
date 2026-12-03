// Build a PRT network that follows Minneapolis streets.
//
// The guideway is elevated over arterial and collector streets, so it can
// only go where those streets go, and crosses the river only on existing
// street bridges. The layout is chosen automatically:
//
//  1. Candidate links: street pieces between intersections (parkways excluded),
//     plus straight park crossings joining a street's two ends across a park.
//  2. Corridors: grown greedily from the busiest link, each step adding the
//     connected link that brings the most new people + jobs within a short
//     walk per km of guideway, with a bonus for continuing along the same
//     street. Dead ends are closed into loops where a short connection exists.
//  3. Direction: streets that are one-way for traffic get one one-way beam;
//     two-way streets get twin beams. One-way pieces that would strand
//     vehicles are upgraded to twin.
//  4. Junctions: grade-separated, with a ramp for every turn, sized by the
//     turning angle. Dead ends get a turnaround loop.
//  5. Stations: placed greedily where they reach the most uncovered people and
//     jobs, at least 300 m apart, preferring spots next to a plausible site
//     (vacant, public, or lightly built land).
//
// Inputs: data/raw/streets.json (fetch-streets.mjs), data/raw/parcels.json
// (fetch-parcels.mjs), LODES xwalk/WAC and 2020 block population
// (fetch-lodes.sh, fetch-census-pop.sh), data/geo.json.
// Output: data/network.json in the simulator's format.

import fs from 'node:fs';
import { project, pointInRing, segmentsIntersect, polylineLength, cumulative, pointAlong } from '../src/geo.js';
import { csvRows } from './csv.mjs';
import { readShapefile } from './shp.mjs';
import { blockInRegion } from './region.mjs';

const P = {
  coverLink: 300, // m, blocks this close to a corridor count as served when choosing corridors
  coverStation: 330, // m straight line, roughly a 400 m (quarter mile) walk
  targetCoverage: 0.95,
  routeBudgetKm: 170, // stop adding corridors at this much street length
  sameStreetBonus: 1.4,
  pieceKm: 1.6, // corridors are chosen about a mile of one street at a time
  pieceOverheadKm: 0.4, // each new piece adds junctions and ramps: count it as this much extra guideway
  freewayCost: 1.3, // freeway rights-of-way: possible, but poor walk access
  crossingKm: 0.6, // a four-way crossing (two levels, two turn ramps) counts as this much extra guideway
  teeKm: 0.15, // a three-way junction (one merge or split)
  bridgeCloseMax: 3000, // m, longest connection added so a line has a way back
  localCost: 1.15, // local streets: a little more disruptive than arterials
  localMinKm: 2.5, // local streets must run at least this far to be candidates
  loopCloseMax: 3000, // m, longest connection added to close a dead end into a loop
  connectKm: 30, // extra street length for shortcuts that make routes more direct
  connectMinRatio: 1.3, // only add a shortcut where the network route is this much longer than the street route
  layout: 'lattice', // 'lattice' (parallel one-way lines on through streets) or 'greedy' (corridors by coverage)
  latticeMinLineKm: 2.5, // a street must run this far to be a lattice line (long lines keep routes direct)
  latticeSpacing: 600, // m between parallel lines (600 beat 800 and 400 on door-to-door time)
  latticeSpacingDense: 300, // m between parallel lines where activity is dense
  denseAbs: 16500, // people+jobs per km2 above which lines are latticeSpacingDense apart (~3x Minneapolis average)
  sparseAbs: 0, // below this, lines are latticeSpacingSparse apart
  latticeSpacingSparse: 1000,
  gridAngles: '60', // rotated street grids besides north-south (degrees, comma-separated)
  latticeMinGainAbs: 1500, // stop adding lines that reach fewer new people + jobs than this per km
  fillKm: 25, // budget for street pieces that reach people still far from any line
  fillMinGainAbs: 1150, // ...each must reach at least this many new people + jobs per km
  directShortcutKm: 0,
  orientSweeps: 3, // passes of the direction-flip local search (each pass tries every run once)
  express: 0, // 1 = add express lines along freeways (no stations, connected to the lattice at interchanges)
  vExpress: 25, // m/s express design speed (56 mph)
  expressSpacingKm: 2.5, // at most one interchange per this distance along an express line
  interchangeMinSep: 400, // m between interchanges of different express lines (twin carriageways included)
  interchangeClear: 100, // m from an interchange to the nearest intersection on the crossed street
  expressMinKm: 3, // freeway stretches shorter than this aren't used // extra one-way street length added where one-way routes are much longer than street routes
  turnPenalty: 250, // m added per change of street when closing loops, so lines run straight on
  rampX: 70, // m from junction centre to diverge / merge points
  rampRadius: 30,
  loads: '', // optional out/loads-<net>.json from scripts/edge-loads.mjs: add relief lines near busy guideway
  reliefVph: 500, // guideway carrying more than this (vehicles/hour) is busy
  reliefRadius: 700, // m, places this close to busy guideway get closer line spacing
  reliefFactor: 0.5, // ...this fraction of the usual spacing
  reliefMinSpacing: 200, // m, but never closer than this
  parkways: 0, // 1 = allow parkways (the Grand Rounds); they curve round the lakes, and as one-way lines they made routes longer
  parkJumpMax: 1200, // m, longest straight connection joining a street across a park or similar gap
  parkJumpAngle: 20, // degrees, how closely the two street ends must line up
  twinKm: 12, // budget of runs given a beam each way where that shortens routes most (km of street)
  twinMinGain: 0.002, // ...each must cut the weighted route ratio by at least this fraction per km
  twoWayBridges: 1, // runs that cross water get a beam each way (bridges are wide, and few)
  twinOffset: 3, // m each side of the street centreline
  stationHalfSpan: 85, // diverge-to-centre (m): 60 m to brake from 15 m/s, 60 m to accelerate back
  berthHalfLength: 25,
  stationOffset: 9,
  stationMinSep: 200,
  stationMinSepSparse: 0, // if set, minimum station spacing (m) where people + jobs are sparse
  stationMinGain: 0.0001,
  stationTargetCoverage: 0.995,
  berths: 10,
  vMain: 15,
  vStation: 8,
  latAccel: 1.5,
};

for (const a of process.argv.slice(2)) {
  const m = /^--(\w+)=(.*)$/.exec(a);
  if (m) P[m[1]] = isNaN(Number(m[2])) ? m[2] : Number(m[2]);
}
// Geometry follows the design line speed: slow-down and speed-up lanes for
// turns and stations are long enough for comfortable braking and acceleration
// (0.2 g, seated riders, per ASCE 21 and Anderson's PRT design values).
{
  const a = 1.96;
  const vt = Math.sqrt(3.0 * P.rampRadius); // a 30 m ramp curve at 0.3 g of usable cornering
  const v = P.vMain;
  P.rampX = Math.round(P.rampRadius + Math.max(0, (v * v - vt * vt) / (2 * a)) + 10);
  P.stationHalfSpan = Math.round(P.berthHalfLength + (v * v) / (2 * a) + 10);
  P.rampXExpress = Math.round(P.rampRadius + Math.max(0, (P.vExpress * P.vExpress - vt * vt) / (2 * a)) + 10);
}
const raw = (p) => new URL(`../data/raw/${p}`, import.meta.url);
// Area and water. --region=1: Minneapolis, St Paul, first-ring suburbs,
// Bloomington and the airport (TIGER); otherwise Minneapolis alone.
const REGION = !!P.region;
let city = null;
let lakes = [];
let river = [];
let areaRings;
let waterPolys;
let geo;
if (REGION) {
  const g = JSON.parse(fs.readFileSync(new URL('../data/geo-region.json', import.meta.url)));
  areaRings = g.region.map((r) => r.map(project));
  waterPolys = g.water.map((w) => w.rings.map((r) => r.map(project)));
} else {
  geo = JSON.parse(fs.readFileSync(new URL('../data/geo.json', import.meta.url)));
  city = geo.city.map(project);
  lakes = Object.values(geo.lakes).map((r) => r.map(project));
  river = geo.river.map((l) => l.map(project));
  areaRings = [city];
  waterPolys = lakes.map((r) => [r]);
}
const parity = (p, rings) => rings.reduce((a, r) => a !== pointInRing(p, r), false);
const waterBox = waterPolys.map((poly) => {
  const xs = poly.flat().map((q) => q[0]);
  const ys = poly.flat().map((q) => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
});
const inArea = (p) => parity(p, areaRings);
const inWater = (p) => waterPolys.some((poly, i) => p[0] >= waterBox[i][0] && p[0] <= waterBox[i][2] && p[1] >= waterBox[i][1] && p[1] <= waterBox[i][3] && parity(p, poly));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const right = (u) => [u[1], -u[0]];
const r1 = (p) => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

function pointSegDist(p, a, b) {
  const ab = sub(b, a);
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2 || 1)));
  return dist(p, add(a, mul(ab, t)));
}
function polyDist(p, pts) {
  let d = Infinity;
  for (let i = 1; i < pts.length; i++) d = Math.min(d, pointSegDist(p, pts[i - 1], pts[i]));
  return d;
}
// Offset a polyline sideways (positive = right of travel).
function offsetLine(pts, off) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const r = right(unit(sub(b, a)));
    return add(p, mul(r, off));
  });
}
// Sub-polyline between distances s0 and s1 along pts.
function slice(pts, cum, s0, s1) {
  const out = [pointAlong(pts, cum, s0)];
  for (let i = 0; i < pts.length; i++) if (cum[i] > s0 && cum[i] < s1) out.push(pts[i]);
  out.push(pointAlong(pts, cum, s1));
  return out;
}
const dirAt = (pts, cum, s) => unit(sub(pointAlong(pts, cum, Math.min(cum[cum.length - 1], s + 1)), pointAlong(pts, cum, Math.max(0, s - 1))));

// ---- activity: people + jobs per census block -----------------------------
const blocks = [];
const blockIndex = new Map();
for await (const r of csvRows(raw('lodes/mn_xwalk.csv.gz'))) {
  if (REGION ? !blockInRegion(r) : !r.stplcname.startsWith('Minneapolis city')) continue;
  blockIndex.set(r.tabblk2020, blocks.length);
  blocks.push({ p: project([Number(r.blklondd), Number(r.blklatdd)]), w: 0 });
}
for await (const r of csvRows(raw(REGION ? 'pl2020/region_block_pop.csv' : 'pl2020/hennepin_block_pop.csv'))) {
  const i = blockIndex.get(r.block);
  if (i !== undefined) blocks[i].w += Number(r.pop);
}
for await (const r of csvRows(raw('lodes/mn_wac_S000_JT00_2022.csv.gz'))) {
  const i = blockIndex.get(r.w_geocode);
  if (i !== undefined) blocks[i].w += Number(r.C000);
}
const W = blocks.reduce((a, b) => a + b.w, 0);
const CELL = 250;
const hash = new Map();
blocks.forEach((b, i) => {
  const k = `${Math.floor(b.p[0] / CELL)},${Math.floor(b.p[1] / CELL)}`;
  if (!hash.has(k)) hash.set(k, []);
  hash.get(k).push(i);
});
function blocksNear(pts, r) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const out = [];
  for (let cx = Math.floor((Math.min(...xs) - r) / CELL); cx <= Math.floor((Math.max(...xs) + r) / CELL); cx++)
    for (let cy = Math.floor((Math.min(...ys) - r) / CELL); cy <= Math.floor((Math.max(...ys) + r) / CELL); cy++)
      for (const i of hash.get(`${cx},${cy}`) || []) if (pts.length === 1 ? dist(blocks[i].p, pts[0]) <= r : polyDist(blocks[i].p, pts) <= r) out.push(i);
  return out;
}

// ---- candidate street graph -------------------------------------------------
const norm = (n) =>
  (n || '')
    .replace(/^(North|South|East|West)\s+(?!Street|Avenue|Road|Drive|Lane$)/, '')
    .replace(/\s+(North|South|East|West|Northeast|Northwest|Southeast|Southwest)$/, '')
    .trim();
// Streets. Region: Census TIGER roads for Hennepin, Ramsey, Anoka and Dakota
// counties (S1100 freeways, S1200 highways, S1400 local/county streets; TIGER
// doesn't separate arterials from residential streets, so the long-street rule
// and the lattice do that work). Minneapolis alone: Hennepin County centerlines.
let streets;
if (REGION) {
  streets = [];
  // TIGER repeats a road once per route name where routes run together
  // (I-394 and US 12, Hwy 100 and the Beltline); keep one copy of each
  const geomSeen = new Set();
  for (const c of ['27053', '27123', '27003', '27037'])
    for (const f of readShapefile(new URL(`../data/raw/tiger/tl_2024_${c}_roads`, import.meta.url).pathname)) {
      const m = f.props.MTFCC;
      if (!['S1100', 'S1200', 'S1400'].includes(m) || !f.props.FULLNAME) continue;
      const gk = f.parts[0].map((q) => `${q[0].toFixed(5)},${q[1].toFixed(5)}`);
      const gkey = [gk.join(';'), [...gk].reverse().join(';')].sort()[0];
      if (geomSeen.has(gkey)) continue;
      geomSeen.add(gkey);
      const pts = f.parts[0].map(project);
      if (!inArea(pts[Math.floor(pts.length / 2)]) && !inArea(pts[0]) && !inArea(pts[pts.length - 1])) continue;
      streets.push({ ST_CONCAT: f.props.FULLNAME, FUNCTIONAL: m === 'S1100' ? '1100' : m === 'S1200' ? '3100' : null, ROUTE_SYS: '', ONEWAY: 'B', paths: [f.parts[0]] });
    }
  // TIGER features run through intersections; split them wherever another
  // feature shares a point, so cross streets meet at nodes.
  const vk = (q) => `${Math.round(q[0] * 1e5)},${Math.round(q[1] * 1e5)}`;
  const count = new Map();
  for (const st of streets) {
    const seenHere = new Set();
    for (const q of st.paths[0]) {
      const k = vk(q);
      if (seenHere.has(k)) continue;
      seenHere.add(k);
      count.set(k, (count.get(k) || 0) + 1);
    }
  }
  const split = [];
  for (const st of streets) {
    const path = st.paths[0];
    let cur = [path[0]];
    for (let i = 1; i < path.length; i++) {
      cur.push(path[i]);
      if (i < path.length - 1 && count.get(vk(path[i])) > 1) {
        split.push({ ...st, paths: [cur] });
        cur = [path[i]];
      }
    }
    if (cur.length > 1) split.push({ ...st, paths: [cur] });
  }
  streets = split;
  console.log(`TIGER street segments in the region: ${streets.length} after splitting at intersections`);
} else streets = JSON.parse(fs.readFileSync(raw('streets.json')));
const segs = [];
const nodeKey = (p) => `${Math.round(p[0] / 3)},${Math.round(p[1] / 3)}`;
const gnodes = new Map(); // key -> {p, segs:[]}
const gnode = (p) => {
  const k = nodeKey(p);
  if (!gnodes.has(k)) gnodes.set(k, { k, p, segs: [] });
  return gnodes.get(k);
};
// Local streets only if they run a long way (a through street, not a cul-de-sac).
const nameLen = new Map();
for (const s of streets) {
  if (s.FUNCTIONAL) continue;
  const n = norm(s.ST_CONCAT);
  for (const path of s.paths) nameLen.set(n, (nameLen.get(n) || 0) + polylineLength(path.map(project)));
}
const segSeen = new Set();
for (const s of streets) {
  if (!P.parkways && /Parkway|Pkwy|Victory Memorial/i.test(s.ST_CONCAT || '')) continue;
  const freeway = ['1100', '2100'].includes(s.FUNCTIONAL) || s.ROUTE_SYS === '01';
  const local = !s.FUNCTIONAL && !freeway && !REGION; // TIGER can't tell arterials from local streets
  if (REGION && !s.FUNCTIONAL && (nameLen.get(norm(s.ST_CONCAT)) || 0) < P.localMinKm * 1000) continue;
  if (local && (nameLen.get(norm(s.ST_CONCAT)) || 0) < P.localMinKm * 1000) continue;
  for (const path of s.paths) {
    const pts = path.map(project);
    if (pts.length < 2) continue;
    const seg = { id: segs.length, name: norm(s.ST_CONCAT), local, freeway, pts, oneway: s.ONEWAY === 'F' || s.ONEWAY === 'T' ? s.ONEWAY : 'B' };
    seg.a = gnode(pts[0]);
    seg.b = gnode(pts[pts.length - 1]);
    if (seg.a === seg.b) continue;
    // the same piece of road listed twice (concurrent routes split differently)
    const dk = [seg.a.k, seg.b.k].sort().join('|') + '|' + Math.round(polylineLength(pts) / 10);
    if (segSeen.has(dk)) continue;
    segSeen.add(dk);
    seg.a.segs.push(seg);
    seg.b.segs.push(seg);
    segs.push(seg);
  }
}
// Park crossings: where a street stops (at a park, a lake shore, a rail yard)
// and the same street carries on in line a little further, join the two ends
// with a straight piece of guideway. It mustn't cross water.
let parkJumps = 0;
if (P.parkJumpMax > 0) {
  const ends = [...gnodes.values()].filter((n) => n.segs.length === 1 && !n.segs[0].freeway);
  const outward = (n) => {
    const sg = n.segs[0];
    const pts = sg.a === n ? [...sg.pts].reverse() : sg.pts; // ends at n
    const q = pts[Math.max(0, pts.length - 1 - 3)]; // a few points back, for a stable bearing
    const d = sub(n.p, q);
    const L = Math.hypot(d[0], d[1]) || 1;
    return [d[0] / L, d[1] / L];
  };
  const byName = new Map();
  for (const n of ends) {
    const k = n.segs[0].name;
    if (!byName.has(k)) byName.set(k, []);
    byName.get(k).push(n);
  }
  const cosMax = Math.cos((P.parkJumpAngle * Math.PI) / 180);
  const crossesRiver = (a, b) => river.some((l) => l.some((q, i) => i > 0 && segmentsIntersect(a, b, l[i - 1], q)));
  const wet = (a, b) => {
    const n = Math.ceil(dist(a, b) / 20);
    for (let i = 1; i < n; i++) if (inWater(add(a, mul(sub(b, a), i / n)))) return true;
    return crossesRiver(a, b);
  };
  const done = new Set();
  for (const [, list] of byName)
    for (const a of list) {
      if (done.has(a)) continue;
      const da = outward(a);
      let best = null;
      let bd = Infinity;
      for (const b of list) {
        if (b === a || done.has(b) || b.segs[0] === a.segs[0]) continue;
        const v = sub(b.p, a.p);
        const L = Math.hypot(v[0], v[1]);
        if (L < 30 || L > P.parkJumpMax || L >= bd) continue;
        const u = [v[0] / L, v[1] / L];
        const db = outward(b);
        if (da[0] * u[0] + da[1] * u[1] < cosMax || -(db[0] * u[0] + db[1] * u[1]) < cosMax) continue;
        if (wet(a.p, b.p) || !inArea(mul(add(a.p, b.p), 0.5))) continue;
        best = b;
        bd = L;
      }
      if (!best) continue;
      done.add(a).add(best);
      const s0 = a.segs[0];
      const seg = { id: segs.length, name: s0.name, local: s0.local, freeway: false, park: true, pts: [a.p, best.p], oneway: 'B', a, b: best };
      a.segs.push(seg);
      best.segs.push(seg);
      segs.push(seg);
      parkJumps++;
    }
  console.log(`park crossings: ${parkJumps} street ends joined across a gap (up to ${P.parkJumpMax} m)`);
}
// Chain segments into links between intersections (or name changes).
const links = [];
const used = new Set();
const passThrough = (n, name) => n.segs.length === 2 && n.segs.every((s) => s.name === name);
for (const s of segs) {
  if (used.has(s)) continue;
  used.add(s);
  // oriented list of [seg, forward?]
  let chain = [[s, true]];
  for (const dir of [1, -1]) {
    let cur = s;
    let fwd = true;
    let end = dir === 1 ? s.b : s.a;
    for (;;) {
      if (!passThrough(end, s.name)) break;
      const nx = end.segs.find((x) => x !== cur);
      if (used.has(nx)) break;
      used.add(nx);
      const nf = nx.a === end;
      if (dir === 1) chain.push([nx, nf]);
      else chain.unshift([nx, !nf]);
      cur = nx;
      fwd = nf;
      end = nf ? nx.b : nx.a;
    }
    void fwd;
  }
  const pts = [];
  let ow = null;
  for (const [sg, f] of chain) {
    const p = f ? sg.pts : [...sg.pts].reverse();
    pts.push(...(pts.length ? p.slice(1) : p));
    const o = sg.oneway === 'B' ? 'B' : (sg.oneway === 'F') === f ? 'F' : 'T';
    ow = ow === null ? o : ow === o ? ow : 'B';
  }
  const a = chain[0][1] ? chain[0][0].a : chain[0][0].b;
  const lastE = chain[chain.length - 1];
  const b = lastE[1] ? lastE[0].b : lastE[0].a;
  if (a === b) continue;
  const len = polylineLength(pts);
  links.push({ id: links.length, name: s.name, pts, len, oneway: ow, a, b, local: chain.every(([sg]) => sg.local), freeway: chain.some(([sg]) => sg.freeway) });
}
for (const n of gnodes.values()) n.links = [];
for (const l of links) {
  l.a.links.push(l);
  l.b.links.push(l);
  l.bridge = REGION
    ? (() => {
        const cum = cumulative(l.pts);
        for (let s0 = 10; s0 < l.len; s0 += 25) if (inWater(pointAlong(l.pts, cum, s0))) return true;
        return false;
      })()
    : river.some((rl) => rl.some((q, k) => k > 0 && l.pts.some((p, i) => i > 0 && segmentsIntersect(l.pts[i - 1], p, rl[k - 1], q))));
  l.cover = blocksNear(l.pts, P.coverLink);
}
console.log(`candidate links: ${links.length}, ${Math.round(links.reduce((a, l) => a + l.len, 0) / 1000)} km, bridges ${links.filter((l) => l.bridge).length}`);

// ---- 2. choose corridors ---------------------------------------------------------
const covered = new Uint8Array(blocks.length);
let coveredW = 0;
const selected = new Set();
const cost = (l) => (l.len / 1000) * (l.local ? P.localCost : 1) * (l.freeway ? P.freewayCost : 1);
const gainOf = (l) => l.cover.reduce((a, i) => a + (covered[i] ? 0 : blocks[i].w), 0);
function select(l) {
  selected.add(l);
  for (const i of l.cover)
    if (!covered[i]) {
      covered[i] = 1;
      coveredW += blocks[i].w;
    }
}
const selNodes = () => new Set([...selected].flatMap((l) => [l.a, l.b]));

// Selection units are "pieces": about a mile of one street, made of whole
// links, so the network comes out as continuous lines along streets rather
// than zigzags through side streets.
const pieces = [];
{
  const seen = new Set();
  const sameNext = (n, l) => {
    const c = n.links.filter((m) => m !== l && m.name === l.name);
    return c.length === 1 ? c[0] : null;
  };
  for (const l0 of links) {
    if (seen.has(l0)) continue;
    seen.add(l0);
    const chain = [l0];
    for (const dir of [1, -1]) {
      let cur = l0;
      let end = dir === 1 ? l0.b : l0.a;
      for (;;) {
        const nx = sameNext(end, cur);
        if (!nx || seen.has(nx)) break;
        seen.add(nx);
        if (dir === 1) chain.push(nx);
        else chain.unshift(nx);
        end = nx.a === end ? nx.b : nx.a;
        cur = nx;
      }
    }
    let cur = [];
    let len = 0;
    const flush = () => {
      if (!cur.length) return;
      const nodes = new Set(cur.flatMap((l) => [l.a, l.b]));
      const cover = [...new Set(cur.flatMap((l) => l.cover))];
      pieces.push({ links: cur, nodes, cover, len, name: l0.name, cost: cur.reduce((a, l) => a + cost(l), 0) + P.pieceOverheadKm });
      cur = [];
      len = 0;
    };
    for (const l of chain) {
      cur.push(l);
      len += l.len;
      if (len >= P.pieceKm * 1000) flush();
    }
    flush();
  }
}
const pieceGain = (pc) => pc.cover.reduce((a, i) => a + (covered[i] ? 0 : blocks[i].w), 0);
function selectPiece(pc) {
  pc.taken = true;
  for (const l of pc.links) select(l);
}
if (P.layout === 'lattice') latticeSelect();
else {
{
  let best = null;
  let bs = -1;
  for (const pc of pieces) {
    const sc = pieceGain(pc) / pc.cost;
    if (sc > bs) {
      bs = sc;
      best = pc;
    }
  }
  selectPiece(best);
}
for (;;) {
  if (coveredW / W >= P.targetCoverage) break;
  if ([...selected].reduce((a, l) => a + l.len, 0) / 1000 > P.routeBudgetKm) break;
  const nodesSel = selNodes();
  let best = null;
  let bs = -1;
  for (const pc of pieces) {
    if (pc.taken) continue;
    let touches = false;
    for (const n of pc.nodes)
      if (nodesSel.has(n)) {
        touches = true;
        break;
      }
    if (!touches) continue;
    // junctions this piece would create: crossings cost more than tees
    let jk = 0;
    for (const n of pc.nodes) {
      const sd = selDegree(n);
      if (!sd) continue;
      const pd = pc.links.filter((l) => l.a === n || l.b === n).length;
      if (sd + pd >= 4) jk += P.crossingKm;
      else if (sd + pd === 3) jk += P.teeKm;
    }
    let sc = pieceGain(pc) / (pc.cost + jk);
    if ([...pc.nodes].some((n) => n.links.some((m) => selected.has(m) && m.name === pc.name))) sc *= P.sameStreetBonus;
    if (sc > bs) {
      bs = sc;
      best = pc;
    }
  }
  if (!best) break;
  selectPiece(best);
}
}

// Lattice layout: pick whole through streets in two families of roughly
// parallel lines (north-south and east-west; downtown uses its own rotated
// grid), spaced about half a mile apart, closer where people and jobs are
// dense. Neighbouring parallel lines then get opposite directions and connect
// wherever they cross, like the idealized grid but on real streets.
function latticeSelect() {
  // whole named streets, chained through same-name continuations
  const lines = [];
  const seen = new Set();
  const sameNext = (n, l) => {
    const c = n.links.filter((m) => m !== l && m.name === l.name);
    return c.length === 1 ? c[0] : null;
  };
  for (const l0 of links) {
    if (seen.has(l0) || l0.freeway) continue;
    seen.add(l0);
    const chain = [l0];
    for (const d of [1, -1]) {
      let cur = l0;
      let end = d === 1 ? l0.b : l0.a;
      for (;;) {
        const nx = sameNext(end, cur);
        if (!nx || seen.has(nx) || nx.freeway) break;
        seen.add(nx);
        if (d === 1) chain.push(nx);
        else chain.unshift(nx);
        end = nx.a === end ? nx.b : nx.a;
        cur = nx;
      }
    }
    const pts = chain.flatMap((l) => l.pts);
    const len = chain.reduce((a, l) => a + l.len, 0);
    if (len < P.latticeMinLineKm * 1000) continue;
    lines.push({ links: chain, pts, len, name: l0.name });
  }
  // Street grids: most of the area is aligned north-south / east-west, but
  // some districts follow rotated grids (Minneapolis downtown, the University
  // and the riverfront at about 60 degrees; downtown St Paul at about 34).
  // Each grid has two families of lines (along it and across it), and each
  // place is served by the families of the grid its own streets follow.
  const GRIDS = [0, ...String(P.gridAngles).split(',').filter(Boolean).map(Number)];
  const near = (x, y, tol) => Math.min(Math.abs(x - y), 90 - Math.abs(x - y)) < tol;
  const famOf = (ln) => {
    // length-weighted mean direction, mod 90
    let sx = 0;
    let sy = 0;
    for (const l of ln.links) {
      const a = l.pts[0];
      const b = l.pts[l.pts.length - 1];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 4; // x4 folds directions mod 90 degrees
      sx += Math.cos(ang) * l.len;
      sy += Math.sin(ang) * l.len;
    }
    const a90 = (((Math.atan2(sy, sx) / 4) * 180) / Math.PI + 90) % 90;
    const straight = dist(ln.pts[0], ln.pts[ln.pts.length - 1]) / ln.len;
    if (straight < 0.8) return null;
    const g = GRIDS.find((A) => near(a90, A, 15));
    if (g === undefined) return null;
    const end0 = ln.pts[0];
    const end1 = ln.pts[ln.pts.length - 1];
    const ang = Math.atan2(end1[1] - end0[1], end1[0] - end0[0]) * (180 / Math.PI);
    const rel = (((ang - g) % 180) + 180) % 180;
    return `${g}${rel < 45 || rel > 135 ? 'a' : 'b'}`;
  };
  for (const ln of lines) ln.fam = famOf(ln);
  const fams = GRIDS.flatMap((g) => [`${g}a`, `${g}b`]);
  // local spacing target from activity density (people + jobs per km2)
  const densAt = (p) => blocksNear([p], 500).reduce((a, i) => a + blocks[i].w, 0) / (Math.PI * 0.25);
  // Busy guideway (from a simulation, scripts/edge-loads.mjs): lines near it
  // are packed closer, so parallel streets get relief lines.
  const hot = new Map();
  if (P.loads) {
    const L = JSON.parse(fs.readFileSync(P.loads));
    for (const [x, y, vph] of L.pts) {
      if (vph < P.reliefVph) continue;
      const k = `${Math.floor(x / 250)},${Math.floor(y / 250)}`;
      if (!hot.has(k)) hot.set(k, []);
      hot.get(k).push([x, y]);
    }
    console.log(`relief: ${[...hot.values()].reduce((a, l) => a + l.length, 0)} guideway points over ${P.reliefVph} vehicles/hour in ${P.loads}`);
  }
  const nearHot = (p) => {
    const cx = Math.floor(p[0] / 250);
    const cy = Math.floor(p[1] / 250);
    for (let dx = -2; dx <= 2; dx++)
      for (let dy = -2; dy <= 2; dy++) for (const q of hot.get(`${cx + dx},${cy + dy}`) || []) if (dist(p, q) < P.reliefRadius) return true;
    return false;
  };
  const spacingAt = (p) => {
    const d = densAt(p);
    let sp = d > P.denseAbs ? P.latticeSpacingDense : d < P.sparseAbs ? P.latticeSpacingSparse : P.latticeSpacing;
    if (hot.size && nearHot(p)) sp = Math.max(P.reliefMinSpacing, sp * P.reliefFactor);
    return sp;
  };
  const blockSpacing = blocks.map((b) => (b.w > 0 ? spacingAt(b.p) : P.latticeSpacing));
  const maxSpacing = Math.max(P.latticeSpacing, P.latticeSpacingSparse, P.latticeSpacingDense);
  // which grid each block sits in, from the bearings of streets within ~500 m
  const gridLen = GRIDS.map(() => new Map());
  const cellK = (p) => `${Math.floor(p[0] / 250)},${Math.floor(p[1] / 250)}`;
  for (const l of links)
    for (let i = 1; i < l.pts.length; i++) {
      const a = l.pts[i - 1];
      const b = l.pts[i];
      const L = dist(a, b);
      const a90 = (((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI) % 90 + 90) % 90;
      const gi = GRIDS.findIndex((A) => near(a90, A, 12));
      if (gi >= 0) gridLen[gi].set(cellK(a), (gridLen[gi].get(cellK(a)) || 0) + L);
    }
  const regime = blocks.map((b) => {
    const cx = Math.floor(b.p[0] / 250);
    const cy = Math.floor(b.p[1] / 250);
    let best = 0;
    let bl = -1;
    GRIDS.forEach((g, gi) => {
      let L = 0;
      for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) L += gridLen[gi].get(`${cx + dx},${cy + dy}`) || 0;
      if (L > bl) {
        bl = L;
        best = g;
      }
    });
    return best;
  });
  console.log(`blocks by street grid: ${GRIDS.map((g) => `${g} deg: ${regime.filter((x) => x === g).length}`).join(', ')}`);
  let chosen = 0;
  let lineSeq = 0;
  for (const fam of fams) {
    const famLines = lines.filter((l) => l.fam === fam);
    const g = parseInt(fam, 10);
    const cov = new Uint8Array(blocks.length);
    const serves = (i) => regime[i] === g;
    for (const ln of famLines) ln.cover = blocksNear(ln.pts, maxSpacing / 2 + 50).filter((i) => serves(i) && polyDist(blocks[i].p, ln.pts) <= blockSpacing[i] / 2 + 50);
    const famW = blocks.reduce((a, b, i) => a + (serves(i) ? b.w : 0), 0) || 1;
    for (;;) {
      let best = null;
      let bs = 0;
      let bg = 0;
      for (const ln of famLines) {
        if (ln.taken) continue;
        const gain = ln.cover.reduce((a, i) => a + (cov[i] ? 0 : blocks[i].w), 0);
        const c = ln.links.reduce((a, l) => a + cost(l), 0);
        if (gain / c > bs) {
          bs = gain / c;
          best = ln;
          bg = gain;
        }
      }
      if (!best || bg / (best.len / 1000) < P.latticeMinGainAbs) break;
      best.taken = true;
      for (const i of best.cover) cov[i] = 1;
      for (const l of best.links) select(l);
      chosen++;
    }
    // alternate directions across the family, in order of position
    const rad = (g * Math.PI) / 180;
    const axis = fam.endsWith('a') ? [Math.cos(rad), Math.sin(rad)] : [-Math.sin(rad), Math.cos(rad)];
    const normal = [-axis[1], axis[0]];
    const taken = famLines.filter((l) => l.taken);
    const off = (ln) => {
      const m = ln.pts[Math.floor(ln.pts.length / 2)];
      return m[0] * normal[0] + m[1] * normal[1];
    };
    taken.sort((x, y) => off(x) - off(y));
    // alternate with the nearest parallel line that overlaps along the axis
    // (in a region, the next line by offset may be in another city)
    const along = (ln) => {
      const v = ln.pts.map((q) => q[0] * axis[0] + q[1] * axis[1]);
      return [Math.min(...v), Math.max(...v)];
    };
    const signs = new Map();
    taken.forEach((ln, k) => {
      const [a0, a1] = along(ln);
      let sign = 1;
      for (let j = k - 1; j >= 0; j--) {
        const o = taken[j];
        if (off(ln) - off(o) > 3 * maxSpacing) break;
        const [b0, b1] = along(o);
        if (Math.min(a1, b1) - Math.max(a0, b0) > 0.3 * Math.min(a1 - a0, b1 - b0)) {
          sign = -signs.get(o);
          break;
        }
      }
      signs.set(ln, sign);
      lineSeq++;
      for (const l of ln.links) l.lineId = lineSeq;
      for (const l of ln.links) {
        const d = sub(l.pts[l.pts.length - 1], l.pts[0]);
        l.pref = (d[0] * axis[0] + d[1] * axis[1] > 0) === sign > 0 ? 1 : -1;
      }
    });
  }
  console.log(`lattice: ${chosen} street lines chosen from ${lines.length} candidates`);
  fillGaps();
}

// Fill gaps: anywhere people and jobs are still far from a line, add street
// pieces (about a mile of one street at a time) that reach them, connected to
// the network, within a small budget.
function fillGaps() {
  let added = 0;
  for (;;) {
    if (added > P.fillKm * 1000) break;
    const nodesSel = selNodes();
    let best = null;
    let bs = 0;
    for (const pc of pieces) {
      if (pc.taken || pc.links.every((l) => selected.has(l))) continue;
      let touches = false;
      for (const n of pc.nodes)
        if (nodesSel.has(n)) {
          touches = true;
          break;
        }
      if (!touches) continue;
      const g = pieceGain(pc);
      const sc = g / pc.cost;
      if (sc > bs) {
        bs = sc;
        best = pc;
      }
    }
    if (!best || pieceGain(best) / (best.len / 1000) < P.fillMinGainAbs) break;
    best.taken = true;
    for (const l of best.links)
      if (!selected.has(l)) {
        select(l);
        added += l.len;
      }
  }
  console.log(`gap filling: ${(added / 1000).toFixed(1)} km added, coverage ${(coveredW / W).toFixed(3)}`);
}
console.log(`corridors: ${selected.size} links, ${Math.round([...selected].reduce((a, l) => a + l.len, 0) / 1000)} km, coverage ${(coveredW / W).toFixed(3)}`);

// Express lines along freeways: each freeway carriageway becomes a one-way
// express line. It connects to the local lattice only at chosen interchanges
// (busiest crossings first, at most one per expressSpacingKm); elsewhere it
// passes over or under the local lines.
function splitLink(l, i, pt) {
  const n = gnode(pt);
  if (!n.links) n.links = [];
  const p1 = [...l.pts.slice(0, i + 1), pt];
  const p2 = [pt, ...l.pts.slice(i + 1)];
  const mk = (pts, a, b) => ({ ...l, id: links.length, pts, len: polylineLength(pts), a, b, cover: blocksNear(pts, P.coverLink), dead: false, children: null });
  const l1 = mk(p1, l.a, n);
  links.push(l1);
  const l2 = mk(p2, n, l.b);
  links.push(l2);
  l.a.links = l.a.links.filter((x) => x !== l).concat([l1]);
  l.b.links = l.b.links.filter((x) => x !== l).concat([l2]);
  n.links.push(l1, l2);
  if (selected.has(l)) {
    selected.delete(l);
    selected.add(l1);
    selected.add(l2);
  }
  l.dead = true;
  l.children = [l1, l2];
  return n;
}
function liveAt(l, pt) {
  // the current (unsplit) piece of a link that contains pt
  while (l.dead) l = l.children.find((c) => polyDist(pt, c.pts) < 0.5) || l.children[0];
  return l;
}
function segIndexAt(l, pt) {
  let bi = 0;
  let bd = Infinity;
  for (let i = 1; i < l.pts.length; i++) {
    const d = pointSegDist(pt, l.pts[i - 1], l.pts[i]);
    if (d < bd) {
      bd = d;
      bi = i - 1;
    }
  }
  return bi;
}
let interchanges = 0;
function addExpress() {
  // freeway carriageways inside the study area, chained by name
  const inStudy = (l) => !REGION || inArea(pointAlong(l.pts, cumulative(l.pts), l.len / 2));
  const seen = new Set();
  const chains = [];
  for (const l0 of links) {
    if (!l0.freeway || seen.has(l0) || !inStudy(l0)) continue;
    seen.add(l0);
    const chain = [l0];
    for (const d of [1, -1]) {
      let cur = l0;
      let end = d === 1 ? l0.b : l0.a;
      for (;;) {
        const fw = end.links.filter((m) => m !== cur && m.freeway && !seen.has(m) && inStudy(m));
        // same freeway; where concurrent routes swap names, the only freeway way on
        const same = fw.filter((m) => m.name === cur.name);
        const nx = same.length ? same : fw.length === 1 && end.links.filter((m) => m !== cur && m.freeway).length === 1 ? fw : [];
        if (nx.length !== 1) break;
        seen.add(nx[0]);
        if (d === 1) chain.push(nx[0]);
        else chain.unshift(nx[0]);
        end = nx[0].a === end ? nx[0].b : nx[0].a;
        cur = nx[0];
      }
    }
    const len = chain.reduce((a, l) => a + l.len, 0);
    if (len >= P.expressMinKm * 1000) chains.push(chain);
  }
  console.log(`express candidates: ${links.filter((l) => l.freeway).length} freeway links, ${chains.length} stretches over ${P.expressMinKm} km (${[...new Set(chains.map((c) => c[0].name))].join(', ')})`);
  // Crossings with the local lattice. In TIGER a freeway often shares a point
  // with a street passing over or under it, so crossings show up as shared
  // nodes; others are plain geometric crossings.
  const local = [...selected].filter((l) => !l.freeway);
  const localSet = new Set(local);
  const SEG = 200;
  const cellsOf = (A, B) => {
    const out = [];
    const x0 = Math.floor(Math.min(A[0], B[0]) / SEG);
    const x1 = Math.floor(Math.max(A[0], B[0]) / SEG);
    const y0 = Math.floor(Math.min(A[1], B[1]) / SEG);
    const y1 = Math.floor(Math.max(A[1], B[1]) / SEG);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push(`${x},${y}`);
    return out;
  };
  const segIndex = new Map();
  local.forEach((L, k) => {
    for (let j = 1; j < L.pts.length; j++)
      for (const key of cellsOf(L.pts[j - 1], L.pts[j])) {
        if (!segIndex.has(key)) segIndex.set(key, []);
        segIndex.get(key).push([k, j]);
      }
  });
  let km = 0;
  const takenX = [];
  const norm2 = (v) => {
    const L = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / L, v[1] / L];
  };
  for (const chain of chains) {
    const xs = [];
    // walk the chain in order, tracking position
    let along = 0;
    let node0 = chain.length > 1 ? (chain[0].b === chain[1].a || chain[0].b === chain[1].b ? chain[0].a : chain[0].b) : chain[0].a;
    for (const e of chain) {
      const n1 = e.a === node0 ? e.b : e.a;
      // shared-node crossing at the far end of this link
      if (n1.links.some((m) => localSet.has(m))) xs.push({ node: n1, pt: n1.p, dir: norm2(sub(e.pts[e.pts.length - 1], e.pts[0])), along: along + e.len, act: blocksNear([n1.p], 800).reduce((a2, bi) => a2 + blocks[bi].w, 0) });
      // geometric crossings inside this link (spatial index of local segments)
      const cum = cumulative(e.pts);
      const seenPair = new Set();
      for (let i = 1; i < e.pts.length; i++) {
        const A = e.pts[i - 1];
        const B = e.pts[i];
        for (const key of cellsOf(A, B))
          for (const [k, j] of segIndex.get(key) || []) {
            const pair = `${k}:${j}:${i}`;
            if (seenPair.has(pair)) continue;
            seenPair.add(pair);
            const L = local[k];
            const C = L.pts[j - 1];
            const D = L.pts[j];
            if (!segmentsIntersect(A, B, C, D)) continue;
            const r = sub(B, A);
            const q = sub(D, C);
            const den = r[0] * q[1] - r[1] * q[0];
            const t = ((C[0] - A[0]) * q[1] - (C[1] - A[1]) * q[0]) / den;
            const pt = add(A, mul(r, t));
            const pos = e.a === node0 ? cum[i - 1] + dist(A, pt) : e.len - (cum[i - 1] + dist(A, pt));
            // room for ramps: not right next to an intersection on the crossed street
            if (Math.min(dist(pt, L.pts[0]), dist(pt, L.pts[L.pts.length - 1])) < P.interchangeClear) continue;
            xs.push({ e, L, pt, dir: norm2(r), along: along + pos, act: blocksNear([pt], 800).reduce((a2, bi) => a2 + blocks[bi].w, 0) });
          }
      }
      along += e.len;
      node0 = n1;
    }
    // busiest crossings first, spaced along the line
    xs.sort((x, y) => y.act - x.act);
    const chosen = [];
    // ...and apart from other express lines' interchanges, the twin
    // carriageway's included: twins are 10-40 m apart, so two interchanges on
    // one cross street would put their ramps on the same few metres of it.
    // Twins' interchanges alternate along the freeway instead.
    const clashes = (x) => takenX.some((c) => dist(c.pt, x.pt) < P.interchangeMinSep);
    for (const x of xs) if (!clashes(x) && chosen.every((c) => Math.abs(c.along - x.along) >= P.expressSpacingKm * 1000)) chosen.push(x);
    if (P.debugExpress) console.log(`  ${chain[0].name}: ${(chain.reduce((a2, l) => a2 + l.len, 0) / 1000).toFixed(1)} km, ${xs.length} crossings, ${chosen.length} interchanges`);
    if (chosen.length < 2) continue; // an express line needs at least two ways on and off
    takenX.push(...chosen);
    const chosenNodes = new Set(chosen.filter((x) => x.node).map((x) => x.node));
    for (const e of chain) {
      e.express = true;
      e.chainId = chains.indexOf(chain);
      select(e);
    }
    // shared nodes that aren't interchanges: the express line gets its own
    // node there, so it passes over or under without connecting
    for (const x of xs) {
      if (!x.node || chosenNodes.has(x.node)) continue;
      const n = x.node;
      const mine = n.links.filter((m) => m.express && chain.includes(m));
      if (!mine.length) continue;
      const n2 = { k: `${n.k}x${interchanges}-${mine[0].id}`, p: n.p, segs: [], links: [] };
      gnodes.set(n2.k, n2);
      for (const m of mine) {
        if (m.a === n) m.a = n2;
        if (m.b === n) m.b = n2;
        n.links = n.links.filter((y) => y !== m);
        n2.links.push(m);
      }
    }
    for (const x of chosen) {
      if (x.node) {
        interchanges++;
        continue; // already joined at a shared node
      }
      const e = liveAt(x.e, x.pt);
      const n = splitLink(e, segIndexAt(e, x.pt), x.pt);
      const L = liveAt(x.L, x.pt);
      const i = segIndexAt(L, x.pt);
      const p1 = [...L.pts.slice(0, i + 1), x.pt];
      const p2 = [x.pt, ...L.pts.slice(i + 1)];
      const mk = (pts, a, b) => ({ ...L, id: links.length, pts, len: polylineLength(pts), a, b, cover: blocksNear(pts, P.coverLink), dead: false, children: null });
      const l1 = mk(p1, L.a, n);
      links.push(l1);
      const l2 = mk(p2, n, L.b);
      links.push(l2);
      L.a.links = L.a.links.filter((y) => y !== L).concat([l1]);
      L.b.links = L.b.links.filter((y) => y !== L).concat([l2]);
      n.links.push(l1, l2);
      if (selected.has(L)) {
        selected.delete(L);
        selected.add(l1);
        selected.add(l2);
      }
      L.dead = true;
      L.children = [l1, l2];
      interchanges++;
    }
    km += chain.reduce((a, l) => a + l.len, 0) / 1000;
  }
  // Freeways that meet (TIGER joins their carriageways at shared nodes) pass
  // over each other here without connecting: a freeway-to-freeway junction
  // squeezed into a few metres would be taken at walking pace.
  {
    let sep = 0;
    const byNode = new Map();
    for (const l of selected) {
      if (!l.express || l.dead) continue;
      for (const n of [l.a, l.b]) {
        if (!byNode.has(n)) byNode.set(n, new Map());
        const m = byNode.get(n);
        if (!m.has(l.chainId)) m.set(l.chainId, []);
        m.get(l.chainId).push(l);
      }
    }
    for (const [n, m] of byNode) {
      if (m.size < 2) continue;
      [...m].slice(1).forEach(([cid, ls]) => {
        const n2 = { k: `${n.k}e${cid}`, p: n.p, segs: [], links: [] };
        gnodes.set(n2.k, n2);
        for (const l of ls) {
          if (l.a === n) l.a = n2;
          if (l.b === n) l.b = n2;
          n.links = n.links.filter((y) => y !== l);
          n2.links.push(l);
        }
        sep++;
      });
    }
    console.log(`express lines separated where freeways meet: ${sep}`);
  }
  // Drive on the right: each carriageway runs so that its twin (the other
  // carriageway of the same freeway) is on its left. Carriageways without a
  // twin nearby stay free for the orientation step.
  const ex = [...selected].filter((l) => l.express && !l.dead);
  const C = 100;
  const grid = new Map();
  for (const l of ex) {
    const cum = cumulative(l.pts);
    for (let d = 0; d <= l.len; d += 40) {
      const q = pointAlong(l.pts, cum, d);
      const k = `${Math.floor(q[0] / C)},${Math.floor(q[1] / C)}`;
      if (!grid.has(k)) grid.set(k, new Set());
      grid.get(k).add(l);
    }
  }
  let paired = 0;
  for (const l of ex) {
    const cum = cumulative(l.pts);
    let vote = 0;
    for (const f of [0.25, 0.5, 0.75]) {
      const m = pointAlong(l.pts, cum, l.len * f);
      const dv = dirAt(l.pts, cum, l.len * f);
      const [cx, cy] = [Math.floor(m[0] / C), Math.floor(m[1] / C)];
      let best = null;
      let bd = 90;
      for (let x = cx - 1; x <= cx + 1; x++)
        for (let y = cy - 1; y <= cy + 1; y++)
          for (const o of grid.get(`${x},${y}`) || []) {
            if (o.chainId === l.chainId) continue;
            const d = polyDist(m, o.pts);
            if (d < bd && d > 5) {
              bd = d;
              best = o;
            }
          }
      if (!best) continue;
      // the twin runs alongside (parallel), not across
      {
        const bc = cumulative(best.pts);
        let bs = 0;
        let bdd = Infinity;
        for (let d2 = 0; d2 <= best.len; d2 += 10) {
          const dd = dist(pointAlong(best.pts, bc, d2), m);
          if (dd < bdd) {
            bdd = dd;
            bs = d2;
          }
        }
        const td = dirAt(best.pts, bc, bs);
        if (Math.abs(td[0] * dv[0] + td[1] * dv[1]) < 0.9) continue;
      }
      // nearest point on the twin, approximated by its nearest vertex/segment
      let np = best.pts[0];
      let nd = Infinity;
      for (let i = 1; i < best.pts.length; i++) {
        const A = best.pts[i - 1];
        const B = best.pts[i];
        const ab = sub(B, A);
        const t = Math.max(0, Math.min(1, ((m[0] - A[0]) * ab[0] + (m[1] - A[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1] || 1)));
        const q = add(A, mul(ab, t));
        const dq = dist(m, q);
        if (dq < nd) {
          nd = dq;
          np = q;
        }
      }
      const to = sub(np, m);
      vote += dv[0] * to[1] - dv[1] * to[0] > 0 ? 1 : -1; // twin on the left of a->b
    }
    if (vote) {
      l.pref = vote > 0 ? 1 : -1;
      l.fixedDir = true;
      paired++;
    }
  }
  console.log(`express lines: ${km.toFixed(1)} km of freeway carriageway, ${interchanges} interchanges; ${paired} of ${ex.length} pieces paired with a twin carriageway`);
}
if (P.express) addExpress();

// Close dead ends into loops via the shortest candidate path to another part of the network.
function selDegree(n) {
  return n.links.filter((l) => selected.has(l)).length;
}
for (let pass = 0; pass < 4; pass++) {
  const ends = [...selNodes()].filter((n) => selDegree(n) === 1);
  for (const e of ends) {
    if (selDegree(e) !== 1) continue;
    const own = e.links.find((l) => selected.has(l));
    // Dijkstra over candidate links, not using the dead end's own link
    const dmap = new Map([[e, 0]]);
    const prev = new Map();
    const q = [[0, e]];
    let hit = null;
    while (q.length) {
      q.sort((x, y) => x[0] - y[0]);
      const [d, n] = q.shift();
      if (d > (dmap.get(n) ?? Infinity)) continue;
      if (n !== e && selNodes().has(n)) {
        hit = n;
        break;
      }
      const via = n === e ? own : prev.get(n);
      for (const l of n.links) {
        if (l === own || selected.has(l)) continue;
        const m = l.a === n ? l.b : l.a;
        const nd = d + cost(l) * 1000 + (via && via.name !== l.name ? P.turnPenalty : 0);
        if (nd > P.loopCloseMax) continue;
        if (nd < (dmap.get(m) ?? Infinity)) {
          dmap.set(m, nd);
          prev.set(m, l);
          q.push([nd, m]);
        }
      }
    }
    if (!hit) continue;
    for (let n = hit; n !== e; ) {
      const l = prev.get(n);
      select(l);
      n = l.a === n ? l.b : l.a;
    }
  }
}
// Trim short dangling spurs.
for (let changed = true; changed; ) {
  changed = false;
  for (const l of [...selected]) {
    const da = selDegree(l.a);
    const db = selDegree(l.b);
    if ((da === 1 || db === 1) && l.len < 250 && selected.size > 1) {
      selected.delete(l);
      changed = true;
    }
  }
}

// Connectivity: add shortcuts where the network forces long detours.
// Sample busy pairs of network nodes, compare the shortest route on the
// chosen network with the shortest route on all candidate streets, and add
// the street route for the worst (by people + jobs at both ends x km saved).
{
  class MinHeap {
    constructor() {
      this.a = [];
    }
    push(k, v) {
      const a = this.a;
      a.push([k, v]);
      let i = a.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (a[p][0] <= a[i][0]) break;
        [a[p], a[i]] = [a[i], a[p]];
        i = p;
      }
    }
    pop() {
      const a = this.a;
      const top = a[0];
      const last = a.pop();
      if (a.length) {
        a[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1;
          const r = l + 1;
          let m = i;
          if (l < a.length && a[l][0] < a[m][0]) m = l;
          if (r < a.length && a[r][0] < a[m][0]) m = r;
          if (m === i) break;
          [a[m], a[i]] = [a[i], a[m]];
          i = m;
        }
      }
      return top;
    }
    get size() {
      return this.a.length;
    }
  }
  function dijkstra(src, onlySelected) {
    const d = new Map([[src, 0]]);
    const prev = new Map();
    const h = new MinHeap();
    h.push(0, src);
    while (h.size) {
      const [dn, n] = h.pop();
      if (dn > d.get(n)) continue;
      for (const l of n.links) {
        if (onlySelected && !selected.has(l)) continue;
        const m = l.a === n ? l.b : l.a;
        const nd = dn + (onlySelected ? l.len : cost(l) * 1000);
        if (nd < (d.get(m) ?? Infinity)) {
          d.set(m, nd);
          prev.set(m, l);
          h.push(nd, m);
        }
      }
    }
    return { d, prev };
  }
  let rnd = 12345;
  const rand = () => ((rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648);
  let added = 0;
  for (let iter = 0; iter < 60 && added < P.connectKm * 1000; iter++) {
    const sn = [...selNodes()];
    const wN = sn.map((n) => blocksNear([n.p], 400).reduce((a, i) => a + blocks[i].w, 0) + 1);
    const tot = wN.reduce((a, b) => a + b, 0);
    const pickNode = () => {
      let r = rand() * tot;
      for (let i = 0; i < sn.length; i++) if ((r -= wN[i]) <= 0) return i;
      return sn.length - 1;
    };
    let best = null;
    let bb = 0;
    for (let k = 0; k < 25; k++) {
      const si = pickNode();
      const dsel = dijkstra(sn[si], true);
      const dall = dijkstra(sn[si], false);
      for (let j = 0; j < 40; j++) {
        const ti = pickNode();
        const t = sn[ti];
        const a = dsel.d.get(t);
        const b = dall.d.get(t);
        if (!a || !b || b < 1200 || a / b < P.connectMinRatio) continue;
        const benefit = wN[si] * wN[ti] * (a - b);
        if (benefit > bb) {
          bb = benefit;
          best = { prev: dall.prev, src: sn[si], t };
        }
      }
    }
    if (!best) break;
    for (let n = best.t; n !== best.src; ) {
      const l = best.prev.get(n);
      if (!selected.has(l)) {
        select(l);
        added += l.len;
      }
      n = l.a === n ? l.b : l.a;
    }
  }
  console.log(`shortcuts added: ${Math.round(added / 100) / 10} km`);
}

// Join separate pieces of network to the largest one by the shortest street
// route (up to 4 km); drop pieces that can't be joined.
{
  let joined = 0;
  let dropped = 0;
  for (let iter = 0; iter < 200; iter++) {
    const nodes = [...selNodes()];
    const comp = new Map();
    let nc = 0;
    for (const n0 of nodes) {
      if (comp.has(n0)) continue;
      const q = [n0];
      comp.set(n0, nc);
      while (q.length) {
        const n = q.pop();
        for (const l of n.links) {
          if (!selected.has(l)) continue;
          const m = l.a === n ? l.b : l.a;
          if (!comp.has(m)) {
            comp.set(m, nc);
            q.push(m);
          }
        }
      }
      nc++;
    }
    if (nc <= 1) break;
    const size = new Array(nc).fill(0);
    for (const c of comp.values()) size[c]++;
    const big = size.indexOf(Math.max(...size));
    // smallest other component
    let c0 = -1;
    for (let c = 0; c < nc; c++) if (c !== big && (c0 < 0 || size[c] < size[c0])) c0 = c;
    const src = nodes.filter((n) => comp.get(n) === c0);
    const dmap = new Map();
    const prev = new Map();
    const h = [];
    for (const n of src) {
      dmap.set(n, 0);
      h.push([0, n]);
    }
    let hit = null;
    while (h.length) {
      h.sort((x, y) => y[0] - x[0]);
      const [d, n] = h.pop();
      if (d > dmap.get(n)) continue;
      if (comp.has(n) && comp.get(n) !== c0) {
        hit = n;
        break;
      }
      for (const l of n.links) {
        if (selected.has(l)) continue;
        const m = l.a === n ? l.b : l.a;
        const nd = d + cost(l) * 1000;
        if (nd > 4000) continue;
        if (nd < (dmap.get(m) ?? Infinity)) {
          dmap.set(m, nd);
          prev.set(m, l);
          h.push([nd, m]);
        }
      }
    }
    if (hit) {
      for (let n = hit; comp.get(n) !== c0; ) {
        const l = prev.get(n);
        select(l);
        n = l.a === n ? l.b : l.a;
      }
      joined++;
    } else {
      for (const l of [...selected]) if (comp.get(l.a) === c0) selected.delete(l);
      dropped++;
    }
  }
  console.log(`separate pieces: ${joined} joined, ${dropped} dropped`);
}

// Every line is one-way, so every piece of guideway needs a way back: the
// network must have no "bridges" in the graph sense (a link whose removal
// cuts the network in two). For each one, connect the cut-off side back by
// the shortest street route; if there is none within reach, drop that side.
{
  function findBridges() {
    const nodes = [...selNodes()];
    const idx = new Map(nodes.map((n, i) => [n, i]));
    const adj = nodes.map(() => []);
    for (const l of selected) {
      adj[idx.get(l.a)].push([idx.get(l.b), l]);
      adj[idx.get(l.b)].push([idx.get(l.a), l]);
    }
    const disc = new Array(nodes.length).fill(-1);
    const low = new Array(nodes.length).fill(0);
    const out = [];
    let t = 0;
    for (let s0 = 0; s0 < nodes.length; s0++) {
      if (disc[s0] !== -1) continue;
      const stack = [[s0, null, 0]];
      disc[s0] = low[s0] = t++;
      while (stack.length) {
        const top = stack[stack.length - 1];
        const [v, pl] = top;
        if (top[2] < adj[v].length) {
          const [w, l] = adj[v][top[2]++];
          if (l === pl) continue;
          if (disc[w] === -1) {
            disc[w] = low[w] = t++;
            stack.push([w, l, 0]);
          } else low[v] = Math.min(low[v], disc[w]);
        } else {
          stack.pop();
          if (stack.length) {
            const u = stack[stack.length - 1][0];
            low[u] = Math.min(low[u], low[v]);
            if (low[v] > disc[u]) out.push(pl);
          }
        }
      }
    }
    return out;
  }
  function sideOf(start, without) {
    const seen = new Set([start]);
    const q = [start];
    while (q.length) {
      const n = q.pop();
      for (const l of n.links) {
        if (l === without || !selected.has(l)) continue;
        const m = l.a === n ? l.b : l.a;
        if (!seen.has(m)) {
          seen.add(m);
          q.push(m);
        }
      }
    }
    return seen;
  }
  let joined = 0;
  let droppedKm = 0;
  for (let iter = 0; iter < 20000; iter++) {
    const br = findBridges();
    if (!br.length) break;
    const b = br[0];
    const A = sideOf(b.a, b);
    const B = sideOf(b.b, b);
    const [small, big] = A.size <= B.size ? [A, B] : [B, A];
    // multi-source search from the small side to the big side over unselected streets
    const dmap = new Map();
    const prev = new Map();
    const h = [];
    for (const n of small) {
      dmap.set(n, 0);
      h.push([0, n]);
    }
    let hit = null;
    while (h.length) {
      h.sort((x, y) => y[0] - x[0]);
      const [d, n] = h.pop();
      if (d > dmap.get(n)) continue;
      if (big.has(n)) {
        hit = n;
        break;
      }
      for (const l of n.links) {
        if (selected.has(l)) continue;
        const m = l.a === n ? l.b : l.a;
        const nd = d + cost(l) * 1000;
        if (nd > P.bridgeCloseMax || small.has(m)) continue;
        if (nd < (dmap.get(m) ?? Infinity)) {
          dmap.set(m, nd);
          prev.set(m, l);
          h.push([nd, m]);
        }
      }
    }
    if (hit) {
      for (let n = hit; !small.has(n); ) {
        const l = prev.get(n);
        select(l);
        n = l.a === n ? l.b : l.a;
      }
      joined++;
    } else {
      for (const l of [...selected])
        if (l === b || (small.has(l.a) && small.has(l.b))) {
          selected.delete(l);
          droppedKm += l.len / 1000;
        }
    }
  }
  console.log(`one-way loops: ${joined} connections added, ${droppedKm.toFixed(1)} km dropped`);
}

// ---- 3. runs and directions --------------------------------------------------------
// A run is a continuous piece of guideway between junctions (where 3+ selected
// links meet). Every run is one-way. Directions start from a strong
// orientation (every junction can reach every other) and are improved by
// flipping runs whenever that shortens demand-weighted travel and keeps
// everything reachable. Then one-way shortcuts are added where routes are
// much longer than the street distance, and directions are tuned again.
function makeRuns() {
  const runs = [];
  const done = new Set();
  const deg = (n) => n.links.filter((l) => selected.has(l)).length;
  const isJ = (n) => deg(n) !== 2;
  for (const l0 of selected) {
    if (done.has(l0)) continue;
    const chain = [[l0, true]];
    done.add(l0);
    for (const dir of [1, -1]) {
      let cur = l0;
      let end = dir === 1 ? l0.b : l0.a;
      while (!isJ(end)) {
        const nx = end.links.find((x) => x !== cur && selected.has(x));
        if (!nx || done.has(nx)) break;
        done.add(nx);
        const f = nx.a === end;
        if (dir === 1) chain.push([nx, f]);
        else chain.unshift([nx, !f]);
        cur = nx;
        end = f ? nx.b : nx.a;
      }
    }
    const pts = [];
    for (const [l, f] of chain) {
      const p = f ? l.pts : [...l.pts].reverse();
      pts.push(...(pts.length ? p.slice(1) : p));
    }
    const a = chain[0][1] ? chain[0][0].a : chain[0][0].b;
    const last = chain[chain.length - 1];
    const b = last[1] ? last[0].b : last[0].a;
    if (a === b) continue; // closed ring with no junction (rare): skip
    const names = [...new Set(chain.map(([l]) => l.name))];
    runs.push({ id: runs.length, chain, name: names.join(' / '), pts, len: polylineLength(pts), a, b, bridge: chain.some(([l]) => l.bridge), freeway: chain.some(([l]) => l.freeway), express: chain.every(([l]) => l.express), fixedDir: chain.some(([l]) => l.fixedDir), lineId: majorityLine(chain) });
  }
  return runs;
}

const activityCache = new Map();
const activityAt = (n) => {
  if (!activityCache.has(n)) activityCache.set(n, blocksNear([n.p], 500).reduce((a, i) => a + blocks[i].w, 0) + 1);
  return activityCache.get(n);
};
let rnd3 = 777;
const rand3 = () => ((rnd3 = (rnd3 * 1103515245 + 12345) % 2147483648) / 2147483648);

class Heap {
  constructor() {
    this.a = [];
  }
  push(k, v) {
    const a = this.a;
    a.push([k, v]);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
}

const twoWay = (r) => r.twin2 || (P.twoWayBridges && r.bridge && !r.express);
function majorityLine(chain) {
  const m = new Map();
  for (const [l] of chain) if (l.lineId) m.set(l.lineId, (m.get(l.lineId) || 0) + l.len);
  let best = 0;
  let bl = 0;
  for (const [k, v] of m) if (v > bl) [best, bl] = [k, v];
  return best;
}
// Orient runs. `init` = starting directions (1 = a->b, -1 = b->a) or null.
function orient(runs, init) {
  const jn = [...new Set(runs.flatMap((r) => [r.a, r.b]))];
  const ji = new Map(jn.map((n, i) => [n, i]));
  const ends = runs.map((r) => [ji.get(r.a), ji.get(r.b)]);
  const dir = new Int8Array(runs.length);
  {
    const adj = jn.map(() => []);
    runs.forEach((r, k) => {
      adj[ends[k][0]].push([ends[k][1], k]);
      adj[ends[k][1]].push([ends[k][0], k]);
    });
    const disc = new Array(jn.length).fill(-1);
    const used = new Uint8Array(runs.length);
    for (let s0 = 0; s0 < jn.length; s0++) {
      if (disc[s0] !== -1) continue;
      disc[s0] = 1;
      const stack = [[s0, 0]];
      while (stack.length) {
        const top = stack[stack.length - 1];
        const v = top[0];
        if (top[1] < adj[v].length) {
          const [w, k] = adj[v][top[1]++];
          if (used[k]) continue;
          used[k] = 1;
          dir[k] = ends[k][0] === v ? 1 : -1;
          if (disc[w] === -1) {
            disc[w] = 1;
            stack.push([w, 0]);
          }
        } else stack.pop();
      }
    }
  }
  // repair: flip runs between strongly connected parts until everything connects
  const sccCount = () => {
    const out = jn.map(() => []);
    runs.forEach((r, k) => {
      const [a, b] = dir[k] === 1 ? ends[k] : [ends[k][1], ends[k][0]];
      out[a].push(b);
      if (twoWay(r)) out[b].push(a);
    });
    const index = new Array(jn.length).fill(-1);
    const low = new Array(jn.length).fill(0);
    const on = new Uint8Array(jn.length);
    const st = [];
    const comp = new Int32Array(jn.length);
    let ix = 0;
    let nc = 0;
    for (let s0 = 0; s0 < jn.length; s0++) {
      if (index[s0] !== -1) continue;
      const work = [[s0, 0]];
      index[s0] = low[s0] = ix++;
      st.push(s0);
      on[s0] = 1;
      while (work.length) {
        const top = work[work.length - 1];
        const v = top[0];
        if (top[1] < out[v].length) {
          const w = out[v][top[1]++];
          if (index[w] === -1) {
            index[w] = low[w] = ix++;
            st.push(w);
            on[w] = 1;
            work.push([w, 0]);
          } else if (on[w]) low[v] = Math.min(low[v], index[w]);
        } else {
          work.pop();
          if (work.length) low[work[work.length - 1][0]] = Math.min(low[work[work.length - 1][0]], low[v]);
          if (low[v] === index[v]) {
            let w;
            do {
              w = st.pop();
              on[w] = 0;
              comp[w] = nc;
            } while (w !== v);
            nc++;
          }
        }
      }
    }
    return { nc, comp };
  };
  // From that always-connected start, turn each run toward its preferred
  // direction (e.g. alternating lattice lines) whenever that keeps everything
  // reachable.
  if (init) {
    let agreed = 0;
    // whole lattice lines first, so a street doesn't end up running both ways
    const groups = new Map();
    runs.forEach((r, k) => {
      if (!r.lineId) return;
      if (!groups.has(r.lineId)) groups.set(r.lineId, []);
      groups.get(r.lineId).push(k);
    });
    let groupOk = 0;
    for (let sweep = 0; sweep < 4; sweep++) {
      groupOk = 0;
      let changed = false;
      for (const ks of groups.values()) {
        const old = ks.map((k) => dir[k]);
        if (ks.every((k) => dir[k] === init[k])) {
          groupOk++;
          continue;
        }
        for (const k of ks) dir[k] = init[k];
        if (sccCount().nc === 1) {
          groupOk++;
          changed = true;
        } else ks.forEach((k, i) => (dir[k] = old[i]));
      }
      if (!changed) break;
    }
    console.log(`lattice lines set whole to their alternating direction: ${groupOk} of ${groups.size}`);
    for (let sweep = 0; sweep < 3; sweep++) {
      let changed = false;
      for (let k = 0; k < runs.length; k++) {
        if (dir[k] === init[k]) continue;
        dir[k] = init[k];
        if (sccCount().nc === 1) changed = true;
        else dir[k] = -dir[k];
      }
      if (!changed) break;
    }
    for (let k = 0; k < runs.length; k++) if (dir[k] === init[k]) agreed++;
    console.log(`preferred directions kept on ${agreed} of ${runs.length} runs`);
  }
  const wN = jn.map(activityAt);
  const totW = wN.reduce((a, b) => a + b, 0);
  const pick = () => {
    let r = rand3() * totW;
    for (let i = 0; i < wN.length; i++) if ((r -= wN[i]) <= 0) return i;
    return wN.length - 1;
  };
  const sources = Array.from({ length: 60 }, pick);
  // spread-out sources for the two-way upgrade step: the busiest junction in
  // each cell of a grid sized for about 80 cells with activity
  const spread = (() => {
    const live = jn.map((j, i) => i).filter((i) => wN[i] > 0);
    const xs = live.map((i) => jn[i].p[0]);
    const ys = live.map((i) => jn[i].p[1]);
    const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    for (let cell = Math.sqrt(area / 80); ; cell *= 1.15) {
      const best = new Map();
      for (const i of live) {
        const k = `${Math.floor(jn[i].p[0] / cell)},${Math.floor(jn[i].p[1] / cell)}`;
        if (!best.has(k) || wN[i] > wN[best.get(k)]) best.set(k, i);
      }
      if (best.size <= 90) return [...best.values()];
    }
  })();
  // objective(): activity-weighted route / straight-line ratio from the
  // sampled sources; objective(spread, 2) squares each ratio, so the worst
  // detours count most
  function objective(srcs = sources, pow = 1) {
    const out = jn.map(() => []);
    runs.forEach((r, k) => {
      const [a, b] = dir[k] === 1 ? ends[k] : [ends[k][1], ends[k][0]];
      out[a].push([b, r.len]);
      if (twoWay(r)) out[b].push([a, r.len]);
    });
    // everything must get back to the first source
    {
      const back = jn.map(() => []);
      out.forEach((l, v) => l.forEach(([w]) => back[w].push(v)));
      const seen = new Uint8Array(jn.length);
      const q = [sources[0]];
      seen[sources[0]] = 1;
      let c = 1;
      while (q.length) {
        const v = q.pop();
        for (const u of back[v])
          if (!seen[u]) {
            seen[u] = 1;
            c++;
            q.push(u);
          }
      }
      if (c < jn.length) return Infinity;
    }
    let tot = 0;
    for (const s0 of srcs) {
      const d = new Float64Array(jn.length).fill(Infinity);
      d[s0] = 0;
      const h = new Heap();
      h.push(0, s0);
      while (h.size) {
        const [dv, v] = h.pop();
        if (dv > d[v]) continue;
        for (const [w, len] of out[v])
          if (dv + len < d[w]) {
            d[w] = dv + len;
            h.push(d[w], w);
          }
      }
      for (let i = 0; i < jn.length; i++) {
        if (d[i] === Infinity) return Infinity;
        // weight by activity, relative to straight-line distance so long trips don't dominate
        const sl = dist(jn[s0].p, jn[i].p);
        if (sl > 800) tot += wN[i] * (pow === 1 ? d[i] / sl : (d[i] / sl) ** pow);
      }
    }
    return tot;
  }
  let best = objective();
  const start = best;
  let flips = 0;
  // whole-line moves: reverse every run of a lattice line together
  {
    const groups = new Map();
    runs.forEach((r, k) => {
      if (!r.lineId) return;
      if (!groups.has(r.lineId)) groups.set(r.lineId, []);
      groups.get(r.lineId).push(k);
    });
    for (let sweep = 0; sweep < 2; sweep++) {
      let improved = false;
      for (const ks of groups.values()) {
        for (const k of ks) dir[k] = -dir[k];
        const o = objective();
        if (o < best) {
          best = o;
          flips++;
          improved = true;
        } else for (const k of ks) dir[k] = -dir[k];
      }
      if (!improved) break;
    }
  }
  for (let sweep = 0; sweep < P.orientSweeps; sweep++) {
    let improved = false;
    for (let k = 0; k < runs.length; k++) {
      if (init && runs[k].fixedDir && dir[k] === init[k]) continue; // drive-on-the-right carriageway
      if (twoWay(runs[k])) continue; // a beam each way already
      dir[k] = -dir[k];
      const o = objective();
      if (o < best) {
        best = o;
        flips++;
        improved = true;
      } else dir[k] = -dir[k];
    }
    if (!improved) break;
  }
  console.log(`directions: ${flips} flips, weighted route ratio ${((100 * best) / start).toFixed(1)}% of the start`);
  // Two-way upgrades: some barriers (a park, a rail yard, a freeway) are
  // crossed by only a few lines, and if they all run one way, trips the other
  // way go far round. Flipping one run at a time can't fix that, so instead
  // give the runs that help most a beam each way, best gain per km first.
  if (P.twinKm > 0) {
    const obj2 = () => objective(spread, 2);
    let base2 = obj2();
    const start2 = base2;
    let used = 0;
    const picked = [];
    while (used < P.twinKm * 1000) {
      let bk = -1;
      let bg = 0;
      for (let k = 0; k < runs.length; k++) {
        const r = runs[k];
        if (twoWay(r) || r.express || r.len < 50 || used + r.len > P.twinKm * 1000) continue;
        r.twin2 = true;
        const o = obj2();
        r.twin2 = false;
        const g = (base2 - o) / base2 / (r.len / 1000);
        if (g > bg) {
          bg = g;
          bk = k;
        }
      }
      if (bk < 0 || bg < P.twinMinGain) break;
      const r = runs[bk];
      r.twin2 = true;
      base2 = obj2();
      used += r.len;
      picked.push(`${r.name || '?'} ${(r.len / 1000).toFixed(2)} km (${(100 * bg).toFixed(2)}%/km)`);
    }
    best = objective();
    console.log(`two-way upgrades: ${picked.length} runs, ${(used / 1000).toFixed(1)} km, worst-detour score ${((100 * base2) / start2).toFixed(1)}% of before, weighted route ratio now ${((100 * best) / start).toFixed(1)}% of the start${picked.length ? '\n  ' + picked.join('\n  ') : ''}`);
  }
  return dir;
}
function setLinkDirs(runs, dir) {
  runs.forEach((r, k) => {
    for (const [l, f] of r.chain) l.dir = (dir[k] === 1) === f ? 1 : -1;
  });
}
function runDirsFromLinks(runs) {
  return runs.map((r) => {
    let fw = 0;
    for (const [l, f] of r.chain) fw += (l.dir === 1) === f ? l.len : -l.len;
    return fw >= 0 ? 1 : -1;
  });
}

// Directed shortcuts: for busy pairs of places where the one-way route is much
// longer than a street route, add the street route as a new one-way line in
// the direction that helps. Adding a one-way link never strands anyone.
function directedShortcuts() {
  const budget = P.directShortcutKm * 1000;
  let added = 0;
  let count = 0;
  const travel = (l, from) => {
    // can a vehicle use link l leaving node `from`? returns cost or Infinity
    if (selected.has(l)) {
      const forward = l.a === from;
      return (l.dir === 1) === forward ? l.len : Infinity;
    }
    return cost(l) * 1000;
  };
  for (let iter = 0; iter < 200 && added < budget; iter++) {
    const sn = [...selNodes()];
    const wN = sn.map(activityAt);
    const totW = wN.reduce((a, b) => a + b, 0);
    const pick = () => {
      let r = rand3() * totW;
      for (let i = 0; i < wN.length; i++) if ((r -= wN[i]) <= 0) return i;
      return wN.length - 1;
    };
    let best = null;
    let bestScore = 0;
    for (let k = 0; k < 24; k++) {
      const si = pick();
      const s0 = sn[si];
      // network distances (selected links only, in their direction)
      const dNet = new Map([[s0, 0]]);
      {
        const h = new Heap();
        h.push(0, s0);
        while (h.size) {
          const [d, n] = h.pop();
          if (d > dNet.get(n)) continue;
          for (const l of n.links) {
            if (!selected.has(l)) continue;
            const c = travel(l, n);
            if (c === Infinity) continue;
            const m = l.a === n ? l.b : l.a;
            if (d + c < (dNet.get(m) ?? Infinity)) {
              dNet.set(m, d + c);
              h.push(d + c, m);
            }
          }
        }
      }
      // with new streets allowed
      const dAll = new Map([[s0, 0]]);
      const prev = new Map();
      {
        const h = new Heap();
        h.push(0, s0);
        while (h.size) {
          const [d, n] = h.pop();
          if (d > dAll.get(n)) continue;
          if (d > 12000) break;
          for (const l of n.links) {
            const c = travel(l, n);
            if (c === Infinity) continue;
            const m = l.a === n ? l.b : l.a;
            if (d + c < (dAll.get(m) ?? Infinity)) {
              dAll.set(m, d + c);
              prev.set(m, [l, n]);
              h.push(d + c, m);
            }
          }
        }
      }
      for (let j = 0; j < sn.length; j++) {
        const t = sn[j];
        const sl = dist(s0.p, t.p);
        if (sl < 1200) continue;
        const a = dNet.get(t);
        const b = dAll.get(t);
        if (a === undefined || b === undefined || a <= b * 1.05) continue;
        // new street length on the improved path
        let newLen = 0;
        for (let n = t; n !== s0; ) {
          const [l, from] = prev.get(n);
          if (!selected.has(l)) newLen += l.len;
          n = from;
        }
        if (newLen < 50) continue;
        const score = (wN[si] * wN[j] * (a - b)) / sl / newLen;
        if (score > bestScore) {
          bestScore = score;
          best = { s0, t, prev };
        }
      }
    }
    if (!best) break;
    for (let n = best.t; n !== best.s0; ) {
      const [l, from] = best.prev.get(n);
      if (!selected.has(l)) {
        select(l);
        l.dir = l.a === from ? 1 : -1;
        added += l.len;
      }
      n = from;
    }
    count++;
  }
  console.log(`directed shortcuts: ${count} added, ${(added / 1000).toFixed(1)} km`);
  return count;
}

let beams;
{
  let runs = makeRuns();
  const prefInit = runs.map((r) => {
    let v = 0;
    for (const [l, f] of r.chain) if (l.pref) v += (l.pref === 1) === f ? l.len : -l.len;
    return v >= 0 ? 1 : -1;
  });
  let dir = orient(runs, P.layout === 'lattice' ? prefInit : null);
  setLinkDirs(runs, dir);
  if (directedShortcuts()) {
    // new links: orient again, starting from the directions found so far
    runs = makeRuns();
    dir = orient(runs, runDirsFromLinks(runs));
    setLinkDirs(runs, dir);
  }
  // replace the selection by runs; node.links must point at runs now
  for (const n of gnodes.values()) n.links = n.links.filter((l) => !selected.has(l));
  selected.clear();
  for (const r of runs) {
    selected.add(r);
    r.a.links.push(r);
    r.b.links.push(r);
  }
  console.log(`runs between junctions: ${selected.size}`);
  beams = runs.flatMap((r, k) => {
    const fwd = { link: r, from: r.a, to: r.b, pts: r.pts };
    const rev = { link: r, from: r.b, to: r.a, pts: [...r.pts].reverse() };
    if (twoWay(r)) return [{ ...fwd, twin: true }, { ...rev, twin: true }];
    return [dir[k] === 1 ? fwd : rev];
  });
  if (P.debugScc)
    for (const r of runs.filter(twoWay))
      for (const J of [r.a, r.b]) {
        const others = runs.filter((o) => o !== r && (o.a === J || o.b === J));
        console.log(`  ${r.name} end ${J.k}: others ${others.map((o) => `${o.name}${twoWay(o) ? '(2-way)' : dir[runs.indexOf(o)] === 1 === (o.a === J) ? '(out)' : '(in)'}`).join(', ')}`);
      }
  console.log(`two-way across water: ${runs.filter(twoWay).length} runs, ${(runs.filter(twoWay).reduce((a2, r) => a2 + r.len, 0) / 1000).toFixed(1)} km`);
  for (const r of runs) r.oneway = 'F';
}

// ---- 5. station sites (chosen before building geometry) ---------------------------
const parcelsRaw = fs.existsSync(raw('parcels.json')) ? JSON.parse(fs.readFileSync(raw('parcels.json'))) : { rows: [] };
// Publicly owned land (not parks): city, county, state, Met Council, county rail authority, university.
const PUBLIC = /^(CITY OF MINNEAPOLIS|CITY OF MPLS)\s*$|COUNTY OF HENNEPIN|HENNEPIN COUNTY|HENNEPIN FORFEITED|HENNEPIN CO REGIONAL R|STATE OF MINN|STATE OF MN|METROPOLITAN COUNCIL|REGENTS/i;
const parcels = [];
for (const [type, owner, area, land, bldg, lat, lon] of parcelsRaw.rows) {
  if (lat == null || lon == null) continue;
  const t = (type || '').toUpperCase();
  let why = null;
  if (/VACANT/.test(t)) why = 'vacant land';
  else if (/^LAND/.test(t)) why = 'commercial or industrial land with no building (often parking)';
  else if (PUBLIC.test(owner || '')) why = 'publicly owned';
  else if (/COMMERCIAL|INDUSTRIAL/.test(t) && (bldg || 0) < 0.4 * (land || 0) && (area || 0) > 1500) why = 'lightly built commercial (likely parking)';
  if (why) parcels.push({ p: project([lon, lat]), why, type, owner });
}
const phash = new Map();
for (const [i, q] of parcels.entries()) {
  const k = `${Math.floor(q.p[0] / CELL)},${Math.floor(q.p[1] / CELL)}`;
  if (!phash.has(k)) phash.set(k, []);
  phash.get(k).push(i);
}
function siteNear(p, r = 90) {
  let best = null;
  let bd = r;
  for (let cx = Math.floor((p[0] - r) / CELL); cx <= Math.floor((p[0] + r) / CELL); cx++)
    for (let cy = Math.floor((p[1] - r) / CELL); cy <= Math.floor((p[1] + r) / CELL); cy++)
      for (const i of phash.get(`${cx},${cy}`) || []) {
        const d = dist(parcels[i].p, p);
        if (d < bd) {
          bd = d;
          best = parcels[i];
        }
      }
  return best;
}
console.log(`plausible station parcels: ${parcels.length}`);

// Junction clearance: room for ramps at each end of a link.
const X = (n) => (selDegree(n) <= 1 ? 40 : n.links.some((l) => selected.has(l) && l.express) ? P.rampXExpress : P.rampX);
const cands = [];
for (const l of selected) {
  if (l.express) continue; // no stations on express lines
  const cum = cumulative(l.pts);
  const lo = X(l.a) + P.stationHalfSpan + 15;
  const hi = l.len - X(l.b) - P.stationHalfSpan - 15;
  for (let s = lo; s <= hi; s += 30) {
    const p = pointAlong(l.pts, cum, s);
    if (inWater(p) || !inArea(p)) continue;
    const site = siteNear(p);
    cands.push({ link: l, s, p, cover: blocksNear([p], P.coverStation), site, factor: REGION || site ? 1 : 0.5 }); // parcel data covers Minneapolis only
  }
}
const scov = new Uint8Array(blocks.length);
let scovW = 0;
const sites = [];
// Lazy greedy (same result as re-scoring every candidate each round, much
// faster): a candidate's gain can only shrink as stations are added, so keep
// candidates in a heap by their last known score and only re-score the top.
{
  // minimum spacing: stationMinSep, or stationMinSepSparse where people + jobs
  // are sparse (below sparseAbs per km2)
  const sepMax = Math.max(P.stationMinSep, P.stationMinSepSparse || 0);
  const sepAt = (p) => (P.stationMinSepSparse && blocksNear([p], 500).reduce((a, i) => a + blocks[i].w, 0) / (Math.PI * 0.25) < P.sparseAbs ? P.stationMinSepSparse : P.stationMinSep);
  for (const c of cands) c.sep = sepAt(c.p);
  const siteGrid = new Map();
  const gk = (p) => `${Math.floor(p[0] / sepMax)},${Math.floor(p[1] / sepMax)}`;
  const tooClose = (p, sep) => {
    const cx = Math.floor(p[0] / sepMax);
    const cy = Math.floor(p[1] / sepMax);
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) for (const q of siteGrid.get(`${cx + dx},${cy + dy}`) || []) if (dist(q, p) < Math.max(sep, q.sep || 0)) return true;
    return false;
  };
  const gainOf = (c) => c.cover.reduce((a, i) => a + (scov[i] ? 0 : blocks[i].w), 0);
  const h = new Heap();
  for (const c of cands) h.push(-gainOf(c) * c.factor, c);
  while (h.size) {
    if (scovW / W >= P.stationTargetCoverage) break;
    const [negScore, c] = h.pop();
    if (tooClose(c.p, c.sep)) continue;
    const g = gainOf(c);
    const sc = g * c.factor;
    if (h.size && sc < -h.a[0][0] - 1e-9 && sc < -negScore - 1e-9) {
      h.push(-sc, c); // stale: re-queue with its current score
      continue;
    }
    if (g / W < P.stationMinGain) break;
    sites.push(c);
    const k = gk(c.p);
    if (!siteGrid.has(k)) siteGrid.set(k, []);
    siteGrid.get(k).push(Object.assign([...c.p], { sep: c.sep }));
    for (const i of c.cover)
      if (!scov[i]) {
        scov[i] = 1;
        scovW += blocks[i].w;
      }
  }
}
console.log(`station sites: ${sites.length}, coverage of people+jobs within ~400 m walk: ${(scovW / W).toFixed(3)}`);

// ---- 4. simulator graph -------------------------------------------------------------
const nodes = [];
const edges = [];
const node = (p) => {
  nodes.push({ id: nodes.length, x: p[0], y: p[1] });
  return nodes.length - 1;
};
const edge = (from, to, pts, vmax, kind, extra = {}) => {
  const pp = pts.map(r1);
  edges.push({ id: edges.length, from, to, pts: pp, len: polylineLength(pp), vmax, kind, ...extra });
  return edges.length - 1;
};
// Main-line edges, split into pieces of at most 150 m, each tagged with its
// tightest curve radius so speed can follow the street's bends.
function radiusOf(pts) {
  const cum = cumulative(pts);
  const L = cum[cum.length - 1];
  let rmin = Infinity;
  for (let s0 = 0; s0 + 40 <= L; s0 += 10) {
    const A = pointAlong(pts, cum, s0);
    const B = pointAlong(pts, cum, s0 + 20);
    const C = pointAlong(pts, cum, s0 + 40);
    const a = dist(B, C);
    const b = dist(A, C);
    const c = dist(A, B);
    const area2 = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]));
    if (area2 > 1e-6) rmin = Math.min(rmin, (a * b * c) / (2 * area2));
  }
  return rmin;
}
function mainEdge(from, to, pts, extra, vmax = P.vMain) {
  const cum = cumulative(pts);
  const L = cum[cum.length - 1];
  const k = Math.max(1, Math.ceil(L / 150));
  let prev = from;
  for (let i = 0; i < k; i++) {
    const piece = slice(pts, cum, (L * i) / k, (L * (i + 1)) / k);
    const next = i === k - 1 ? to : node(piece[piece.length - 1]);
    const r = radiusOf(piece);
    edge(prev, next, piece, vmax, 'main', r < 2000 ? { ...extra, radius: Math.round(Math.max(r, 8)) } : extra);
    prev = next;
  }
}
const stations = [];
for (const b of beams) {
  b.pts = b.twin ? offsetLine(b.pts, P.twinOffset) : b.pts;
  b.cum = cumulative(b.pts);
  b.len = b.cum[b.cum.length - 1];
  b.x0 = Math.min(X(b.from), b.len / 3);
  b.x1 = Math.min(X(b.to), b.len / 3);
  b.m = node(pointAlong(b.pts, b.cum, b.x0)); // start of the beam's main section (merge side)
  b.d = node(pointAlong(b.pts, b.cum, b.len - b.x1)); // end (diverge side)
  // stations on this beam
  const here = sites
    .filter((s) => s.link === b.link)
    .map((s) => ({ site: s, at: b.from === b.link.a ? s.s : b.link.len - s.s }))
    .sort((x, y) => x.at - y.at);
  let cur = b.m;
  let curS = b.x0;
  for (const { site, at } of here) {
    const H = P.stationHalfSpan;
    const B = P.berthHalfLength;
    if (at - H < curS + 5 || at + H > b.len - b.x1 - 5) continue;
    const u = dirAt(b.pts, b.cum, at);
    const r = right(u);
    const c = pointAlong(b.pts, b.cum, at);
    const atp = (d, off) => add(add(c, mul(u, d)), mul(r, off));
    const sd = node(pointAlong(b.pts, b.cum, at - H));
    const sm = node(pointAlong(b.pts, b.cum, at + H));
    const sin = node(atp(-B, P.stationOffset));
    const sout = node(atp(B, P.stationOffset));
    mainEdge(cur, sd, slice(b.pts, b.cum, curS, at - H), { bridge: b.link.bridge, street: b.link.name });
    mainEdge(sd, sm, slice(b.pts, b.cum, at - H, at + H), { street: b.link.name });
    const curve = (d0, d1, o0, o1) => {
      const pts = [];
      for (let k = 0; k <= 8; k++) {
        const f = k / 8;
        const e = (1 - Math.cos(Math.PI * f)) / 2;
        pts.push(atp(d0 + (d1 - d0) * f, o0 + (o1 - o0) * e));
      }
      return pts;
    };
    const id = stations.length;
    const entry = edge(sd, sin, curve(-H, -B, 0, P.stationOffset), P.vMain, 'stEntry', { station: id });
    const berth = edge(sin, sout, [atp(-B, P.stationOffset), atp(B, P.stationOffset)], P.vStation, 'berth', { station: id });
    const exit = edge(sout, sm, curve(B, H, P.stationOffset, 0), P.vMain, 'stExit', { station: id });
    stations.push({
      id,
      x: Math.round(c[0] * 10) / 10,
      y: Math.round(c[1] * 10) / 10,
      dir: u.map((v) => Math.round(v * 1000) / 1000),
      street: b.link.name,
      site: site.site ? { why: site.site.why, type: site.site.type } : null,
      entry,
      berth,
      exit,
      inNode: sin,
      outNode: sout,
      berths: P.berths,
    });
    cur = sm;
    curS = at + H;
  }
  mainEdge(cur, b.d, slice(b.pts, b.cum, curS, b.len - b.x1), { bridge: b.link.bridge, street: b.link.name, express: b.link.express || undefined }, b.link.express ? P.vExpress : P.vMain);
}

// Junction connectors.
let turnRamps = 0;
let turnarounds = 0;
const byNodeIn = new Map();
const byNodeOut = new Map();
for (const b of beams) {
  if (!byNodeIn.has(b.to)) byNodeIn.set(b.to, []);
  byNodeIn.get(b.to).push(b);
  if (!byNodeOut.has(b.from)) byNodeOut.set(b.from, []);
  byNodeOut.get(b.from).push(b);
}
for (const [J, ins] of byNodeIn) {
  const outs = byNodeOut.get(J) || [];
  const deadEnd = selDegree(J) === 1;
  for (const bi of ins) {
    const D = [nodes[bi.d].x, nodes[bi.d].y];
    const uIn = dirAt(bi.pts, bi.cum, bi.len - bi.x1);
    // a two-way piece can end where its only way on is back the way it came
    const noOther = outs.every((bo) => bo.link === bi.link);
    for (const bo of outs) {
      const isU = bo.link === bi.link;
      // ...or where its only way in is a U-turn off its twin
      const noOtherIn = ins.every((x) => x.link === bo.link);
      if (isU && !deadEnd && !noOther && !noOtherIn) continue;
      const M = [nodes[bo.m].x, nodes[bo.m].y];
      const uOut = dirAt(bo.pts, bo.cum, bo.x0);
      if (isU) {
        // turnaround loop beyond the end of the line
        const Rr = 14;
        const c = add(J.p, mul(uIn, 20));
        const pts = [D, add(J.p, mul(uIn, 0))];
        for (let k = 0; k <= 10; k++) {
          const a = (Math.PI * k) / 10;
          const v = add(mul(right(uIn), -Math.cos(a) * Rr * -1), mul(uIn, Math.sin(a) * Rr));
          pts.push(add(c, add(mul(right(uIn), -P.twinOffset * 0), v)));
        }
        pts.push(M);
        edge(bi.d, bo.m, pts, Math.sqrt(P.latAccel * Rr), 'turn', { radius: Rr });
        turnarounds++;
        continue;
      }
      const cos = uIn[0] * uOut[0] + uIn[1] * uOut[1];
      const theta = Math.acos(Math.max(-1, Math.min(1, cos))); // 0 = straight on
      const vFast = bi.link.express || bo.link.express ? P.vExpress : P.vMain;
      if (theta < (25 * Math.PI) / 180) {
        edge(bi.d, bo.m, [D, M], bi.link.express && bo.link.express ? P.vExpress : P.vMain, 'main');
        continue;
      }
      // decel lane, curve, accel lane
      const R = Math.min(P.rampRadius, bi.x1 * 0.4, bo.x0 * 0.4);
      const A = sub(J.p, mul(uIn, R));
      const Bp = add(J.p, mul(uOut, R));
      const curve = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        // quadratic Bezier A -> J -> B
        curve.push(add(add(mul(A, (1 - t) ** 2), mul(J.p, 2 * t * (1 - t))), mul(Bp, t * t)));
      }
      const rEff = Math.max(6, R * Math.tan((Math.PI - theta) / 2));
      const a = node(A);
      const bn = node(Bp);
      edge(bi.d, a, [D, A], vFast, 'rampLane');
      edge(a, bn, curve, Math.min(P.vMain, Math.sqrt(P.latAccel * rEff)), 'turn', { radius: Math.round(rEff * 10) / 10 });
      edge(bn, bo.m, [Bp, M], vFast, 'rampLane');
      turnRamps++;
    }
  }
}

// ---- keep the largest strongly connected component ---------------------------------
function largestSCC() {
  const out = nodes.map(() => []);
  for (const e of edges) out[e.from].push(e.to);
  const index = new Array(nodes.length).fill(-1);
  const low = new Array(nodes.length).fill(0);
  const on = new Array(nodes.length).fill(false);
  const st = [];
  const comps = [];
  let ix = 0;
  for (let s = 0; s < nodes.length; s++) {
    if (index[s] !== -1) continue;
    const work = [[s, 0]];
    index[s] = low[s] = ix++;
    st.push(s);
    on[s] = true;
    while (work.length) {
      const top = work[work.length - 1];
      const v = top[0];
      if (top[1] < out[v].length) {
        const w = out[v][top[1]++];
        if (index[w] === -1) {
          index[w] = low[w] = ix++;
          st.push(w);
          on[w] = true;
          work.push([w, 0]);
        } else if (on[w]) low[v] = Math.min(low[v], index[w]);
      } else {
        work.pop();
        if (work.length) low[work[work.length - 1][0]] = Math.min(low[work[work.length - 1][0]], low[v]);
        if (low[v] === index[v]) {
          const c = [];
          let w;
          do {
            w = st.pop();
            on[w] = false;
            c.push(w);
          } while (w !== v);
          comps.push(c);
        }
      }
    }
  }
  comps.sort((a, b) => b.length - a.length);
  return new Set(comps[0]);
}
const keep = largestSCC();
console.log(`graph: ${nodes.length} nodes, ${keep.size} in the largest strongly connected part; ${stations.length} stations placed`);
if (P.debugScc) {
  const lost = nodes.filter((n) => !keep.has(n.id));
  const kinds = {};
  for (const e of edges) if (!keep.has(e.from) || !keep.has(e.to)) kinds[`${e.kind}:${e.street ?? ''}`] = (kinds[`${e.kind}:${e.street ?? ''}`] || 0) + 1;
  console.log('dropped nodes near', lost.slice(0, 5).map((n) => [Math.round(n.x), Math.round(n.y)]), kinds);
}
const nmap = new Map();
const fNodes = [];
for (const n of nodes)
  if (keep.has(n.id)) {
    nmap.set(n.id, fNodes.length);
    fNodes.push({ id: fNodes.length, x: Math.round(n.x * 10) / 10, y: Math.round(n.y * 10) / 10 });
  }
const emap = new Map();
const fEdges = [];
for (const e of edges)
  if (keep.has(e.from) && keep.has(e.to)) {
    emap.set(e.id, fEdges.length);
    fEdges.push({ ...e, id: fEdges.length, from: nmap.get(e.from), to: nmap.get(e.to), len: Math.round(e.len * 10) / 10 });
  }
const fStations = [];
for (const s of stations) {
  if (![s.entry, s.berth, s.exit].every((e) => emap.has(e))) continue;
  const id = fStations.length;
  fStations.push({ ...s, id, entry: emap.get(s.entry), berth: emap.get(s.berth), exit: emap.get(s.exit), inNode: nmap.get(s.inNode), outNode: nmap.get(s.outNode) });
}
for (const e of fEdges) if (e.station !== undefined) e.station = fStations.findIndex((s) => s.entry === e.id || s.berth === e.id || s.exit === e.id);

// ---- stats --------------------------------------------------------------------------
const routeKm = [...selected].reduce((a, l) => a + l.len, 0) / 1000;
const beamKm = beams.reduce((a, b) => a + b.len, 0) / 1000;
const stPts = fStations.map((s) => [s.x, s.y]);
// Coverage at a quarter, third and half mile; walking distance approximated
// as straight-line x 1.25.
const walkCut = { quarterMile: 402, thirdMile: 536, halfMile: 805 };
const cov = Object.fromEntries(Object.keys(walkCut).map((k) => [k, 0]));
let walkSum = 0;
let bikeSum = 0;
let bestSum = 0;
const ACCESS = { walk: 1.3, bike: 4.5, bikeOverhead: 30 }; // m/s, m/s, s to get the bike out / put it away
for (const b of blocks) {
  let de = Infinity;
  for (const q of stPts) de = Math.min(de, dist(q, b.p));
  for (const [k, d] of Object.entries(walkCut)) if (de * 1.25 <= d) cov[k] += b.w;
  walkSum += b.w * de * 1.25;
  const tw = (de * 1.25) / ACCESS.walk;
  const tb = (de * 1.25) / ACCESS.bike + ACCESS.bikeOverhead;
  bikeSum += b.w * tb;
  bestSum += b.w * Math.min(tw, tb);
}
const uniqueSites = new Set(sites).size;
const stats = {
  layout: 'streets',
  routeMiles: Math.round((routeKm / 1.609) * 10) / 10,
  guidewayMiles: Math.round((beamKm / 1.609) * 10) / 10,
  freewayMiles: Math.round(([...selected].filter((l) => l.freeway).reduce((a, l) => a + l.len, 0) / 1609) * 10) / 10,
  expressMiles: Math.round(([...selected].filter((l) => l.express).reduce((a, l) => a + l.len, 0) / 1609) * 10) / 10,
  interchanges,
  crossings: [...selNodes()].filter((n) => selDegree(n) >= 4).length,
  tees: [...selNodes()].filter((n) => selDegree(n) === 3).length,
  streets: new Set([...selected].map((l) => l.name)).size,
  bridges: [...selected].filter((l) => l.bridge).length,
  stationSites: uniqueSites,
  stations: fStations.length,
  plausibleSites: sites.filter((s) => s.site).length,
  turnRamps,
  turnarounds,
  nodes: fNodes.length,
  edges: fEdges.length,
  merges: fNodes.filter((n) => fEdges.filter((e) => e.to === n.id).length > 1).length,
  // share of people + jobs within this walk of a station (%)
  walkCoverage: Object.fromEntries(Object.entries(cov).map(([k, v]) => [k, Math.round((1000 * v) / W) / 10])),
};
const out = {
  params: P,
  // meanWalkM: average walk to the nearest station, weighted by people + jobs (straight line x 1.25)
  // access: average seconds to reach the nearest station, per end, weighted by people + jobs.
  // bike = ride at 16 km/h along streets + 30 s to get the bike out or put it away; best = each picks the faster.
  stats: {
    ...stats,
    designSpeedKmh: Math.round(P.vMain * 3.6),
    meanWalkM: Math.round(walkSum / W),
    accessS: { walk: Math.round(walkSum / W / ACCESS.walk), bike: Math.round(bikeSum / W), best: Math.round(bestSum / W) },
  },
  geo: REGION
    ? { city: [], areas: areaRings.map((r) => r.map(r1)), lakes: Object.fromEntries(waterPolys.map((poly, i) => [`w${i}`, poly[0].map(r1)])), river: [] }
    : { city: city.map(r1), lakes: Object.fromEntries(Object.entries(geo.lakes).map(([k, r]) => [k, r.map(project).map(r1)])), river: river.map((l) => l.map(r1)) },
  corridors: [...selected].map((l) => ({ name: l.name, oneway: l.oneway !== 'B', bridge: l.bridge, pts: l.pts.map(r1) })),
  nodes: fNodes,
  edges: fEdges,
  stations: fStations,
  uncovered: [],
};
fs.writeFileSync(new URL(`../data/${P.out || 'network'}.json`, import.meta.url), JSON.stringify(out));
console.log(JSON.stringify(stats, null, 2));
