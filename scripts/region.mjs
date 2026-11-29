// The study region: Minneapolis, St Paul, the first-ring suburbs, Bloomington
// and Fort Snelling (the airport). Shared by the region network and demand builders.
export const REGION_CITIES = [
  'Minneapolis', 'St. Paul', 'Richfield', 'Edina', 'St. Louis Park', 'Golden Valley', 'Robbinsdale', 'Crystal', 'New Hope',
  'Brooklyn Center', 'Columbia Heights', 'Fridley', 'St. Anthony', 'Roseville', 'Falcon Heights', 'Lauderdale', 'Maplewood',
  'West St. Paul', 'South St. Paul', 'Mendota Heights', 'Bloomington',
];
const PLACE = new Set(REGION_CITIES.map((c) => `${c} city, MN`));
// LODES crosswalk row -> in region?
export const blockInRegion = (r) => PLACE.has(r.stplcname) || (r.ctycsubname || '').startsWith('Fort Snelling');
// Travel survey city name -> in region?
const TBI = new Set([...REGION_CITIES, 'Fort Snelling (unorg.)']);
export const tbiInRegion = (city) => TBI.has(city);
