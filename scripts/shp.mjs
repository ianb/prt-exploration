// Minimal ESRI shapefile reader (polylines and polygons, with .dbf attributes).
// Enough for Census TIGER files; no dependencies.
import fs from 'node:fs';

export function readShapefile(base) {
  const shp = fs.readFileSync(`${base}.shp`);
  const dbf = fs.readFileSync(`${base}.dbf`);
  // --- attributes
  const nRec = dbf.readUInt32LE(4);
  const headerLen = dbf.readUInt16LE(8);
  const recLen = dbf.readUInt16LE(10);
  const fields = [];
  for (let o = 32; dbf[o] !== 0x0d; o += 32) {
    const name = dbf.toString('latin1', o, o + 11).replace(/\0.*$/, '');
    fields.push({ name, type: String.fromCharCode(dbf[o + 11]), len: dbf[o + 16] });
  }
  const attrs = [];
  for (let r = 0; r < nRec; r++) {
    let o = headerLen + r * recLen + 1;
    const rec = {};
    for (const f of fields) {
      const v = dbf.toString('utf8', o, o + f.len).trim();
      rec[f.name] = f.type === 'N' || f.type === 'F' ? (v === '' ? null : Number(v)) : v;
      o += f.len;
    }
    attrs.push(rec);
  }
  // --- geometry
  const out = [];
  let o = 100;
  let i = 0;
  while (o < shp.length) {
    const contentLen = shp.readInt32BE(o + 4) * 2;
    const c = o + 8;
    const type = shp.readInt32LE(c);
    let parts = [];
    if (type === 3 || type === 5 || type === 13 || type === 15) {
      const numParts = shp.readInt32LE(c + 36);
      const numPoints = shp.readInt32LE(c + 40);
      const partIdx = [];
      for (let k = 0; k < numParts; k++) partIdx.push(shp.readInt32LE(c + 44 + 4 * k));
      const p0 = c + 44 + 4 * numParts;
      const pts = [];
      for (let k = 0; k < numPoints; k++) pts.push([shp.readDoubleLE(p0 + 16 * k), shp.readDoubleLE(p0 + 16 * k + 8)]);
      parts = partIdx.map((s, k) => pts.slice(s, k + 1 < numParts ? partIdx[k + 1] : numPoints));
    }
    out.push({ type, parts, props: attrs[i] });
    o = c + contentLen;
    i++;
  }
  return out;
}
