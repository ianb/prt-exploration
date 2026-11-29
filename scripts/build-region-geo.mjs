// Region outline and water from Census TIGER: Minneapolis, St Paul, the
// first-ring suburbs, Bloomington and Fort Snelling (the airport).
// Output: data/geo-region.json  { region: [rings], water: [[rings]...], cities: [...] }
// All coordinates lon/lat (projected later by the network builder).
import fs from 'node:fs';
import { readShapefile } from './shp.mjs';
import { project } from '../src/geo.js';

export const REGION_CITIES = [
  'Minneapolis', 'St. Paul', 'Richfield', 'Edina', 'St. Louis Park', 'Golden Valley', 'Robbinsdale', 'Crystal', 'New Hope',
  'Brooklyn Center', 'Columbia Heights', 'Fridley', 'St. Anthony', 'Roseville', 'Falcon Heights', 'Lauderdale', 'Maplewood',
  'West St. Paul', 'South St. Paul', 'Mendota Heights', 'Bloomington',
];

const dir = new URL('../data/raw/tiger/', import.meta.url).pathname;
const places = readShapefile(`${dir}tl_2024_27_place`).filter((p) => REGION_CITIES.includes(p.props.NAME) && Number(p.props.INTPTLAT) > 44.7 && Number(p.props.INTPTLAT) < 45.2 && Number(p.props.INTPTLON) > -93.5 && Number(p.props.INTPTLON) < -92.9);
const fort = readShapefile(`${dir}tl_2024_27_cousub`).filter((c) => c.props.NAME === 'Fort Snelling' && c.props.COUNTYFP === '053');
const round = (r) => r.map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5]);
const region = [...places, ...fort].flatMap((p) => p.parts.map(round));
const cities = [...new Set([...places.map((p) => p.props.NAME), ...fort.map(() => 'Fort Snelling (airport)')])];
// water: lakes and rivers larger than 2 hectares that touch the region's bounding box
const xs = region.flat().map((p) => p[0]);
const ys = region.flat().map((p) => p[1]);
const bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
const water = [];
for (const c of ['27053', '27123', '27003', '27037']) {
  for (const w of readShapefile(`${dir}tl_2024_${c}_areawater`)) {
    if ((w.props.AWATER || 0) < 20000) continue;
    const pts = w.parts.flat();
    if (pts.every((p) => p[0] < bb[0] || p[0] > bb[2] || p[1] < bb[1] || p[1] > bb[3])) continue;
    water.push({ name: w.props.FULLNAME || '', rings: w.parts.map(round) });
  }
}
fs.writeFileSync(new URL('../data/geo-region.json', import.meta.url), JSON.stringify({ source: 'US Census Bureau TIGER/Line 2024', cities, region, water }));
const areaKm2 = region.reduce((a, r) => {
  const q = r.map(project);
  let s = 0;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) s += (q[j][0] + q[i][0]) * (q[j][1] - q[i][1]);
  return a + Math.abs(s) / 2;
}, 0) / 1e6;
console.log(`${cities.length} places (${cities.join(', ')}), ${region.length} rings, ~${Math.round(areaKm2)} km2 (incl. water); ${water.length} water bodies`);
