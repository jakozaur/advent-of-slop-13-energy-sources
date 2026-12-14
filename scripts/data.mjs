import { readFile, writeFile } from 'node:fs/promises';

// Pass a local download directory to reproduce the snapshot without network access.
async function get(name, url) {
  if (process.argv[2]) return JSON.parse(await readFile(process.argv[2] + '/energy13-' + name + '.json'));
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.statusText);
  return res.json();
}
const base = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/';
async function extract(name, unit, months, metrics) {
  const url = base + name + '?geo=PL&sinceTimePeriod=2026-01&lang=en';
  const d = await get(name, url);
  const rows = {};
  for (const [key, siec, partner = 'TOTAL'] of metrics) {
    const filter = { siec, unit, partner, geo: 'PL', freq: 'M' };
    const offset = d.id
      .slice(0, -1)
      .reduce((a, k, i) => a * d.size[i] + d.dimension[k].category.index[filter[k]], 0);
    if (!Number.isInteger(offset) || d.id.at(-1) !== 'time') throw Error(name);
    rows[key] = Object.keys(d.dimension.time.category.index).map(
      (month, i) => d.value[offset * d.size.at(-1) + i] ?? null,
    );
  }
  const end =
    rows.total.lastIndexOf(null) === -1 ? rows.total.length : rows.total.findIndex((x) => x === null);
  for (const k in rows) {
    rows[k] = rows[k].slice(0, months);
    if (end < months || rows[k].includes(null)) throw Error(k);
  }
  return { url, unit, updated: d.updated, rows };
}
const power = await extract('nrg_cb_pem', 'GWH', 9, [
  ['total', 'TOTAL'],
  ['coal', 'C0000'],
  ['wind', 'RA300'],
  ['solar', 'RA400'],
  ['gas', 'G3000'],
  ['hydro', 'RA100'],
  ['bio', 'CF_R'],
]);
const oil = await extract('nrg_ti_oilm', 'THS_T', 8, [
  ['total', 'O4100_TOT'],
  ['saudi', 'O4100_TOT', 'SA'],
  ['norway', 'O4100_TOT', 'NO'],
]);
const gas = await extract('nrg_ti_gasm', 'MIO_M3', 10, [
  ['total', 'G3000'],
  ['lng', 'G3200'],
  ['denmark', 'G3000', 'DK'],
]);
const url =
  'https://archive-api.open-meteo.com/v1/archive?latitude=52.23&longitude=21.01&start_date=2025-12-01&end_date=2026-11-30&daily=temperature_2m_mean&timezone=Europe%2FWarsaw';
const temps = (await get('year', url)).daily.temperature_2m_mean;
if (temps.length !== 365 || !temps.every(Number.isFinite)) throw Error('Missing temperatures');
const weather = {
  url,
  degreeDays: +temps.reduce((n, t) => n + Math.max(0, 18 - t), 0).toFixed(1),
  freezing: temps.filter((t) => t < 0).length,
};
await writeFile('src/energy.json', JSON.stringify({ power, oil, gas, weather }, null, 2) + '\n');
