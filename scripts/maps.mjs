import { geoOrthographic, geoPath, geoGraticule10, geoMercator } from 'd3-geo';
import { feature } from 'topojson-client';
import atlas from 'world-atlas/countries-50m.json' with { type: 'json' };
import globe from 'world-atlas/countries-110m.json' with { type: 'json' };
import { writeFile } from 'node:fs/promises';
const countries = feature(atlas, atlas.objects.countries).features;
const pl = countries.find((c) => c.id === '616');
const world = geoOrthographic().rotate([20, -38]).translate([450, 364]).scale(346);
const poland = geoMercator()
  .fitExtent(
    [
      [95, 47],
      [805, 674],
    ],
    pl,
  )
  .clipExtent([
    [0, 0],
    [900, 720],
  ]);
const out = {};
for (const [id, projection] of Object.entries({ pl: poland, world })) {
  const path = geoPath(projection).digits(1);
  const map = (id === 'pl' ? countries : feature(globe, globe.objects.countries).features)
    .map((c) => {
      const d = path(c);
      const key = { 616: 'pl', 840: 'us', 682: 'sa', 578: 'no' }[c.id];
      return d ? '<path ' + (key ? 'class="' + key + '" ' : '') + 'd="' + d + '"/>' : '';
    })
    .join('');
  out[id] = '<g class="land">' + map + '</g><path class="grid" d="' + path(geoGraticule10()) + '"/>';
}
const pt = (p, projection) => projection(p).map((v) => +v.toFixed(1));
const baltic = [
  [4, 58],
  [7, 57],
  [9, 56],
  [11, 55.4],
  [13, 54.8],
  [15, 54.1],
  [21, 52.23],
];
const destination = [
  [3.6, 52.3],
  [6.6, 54],
  [7, 56],
  [8.6, 57.8],
  [10.6, 57.9],
  [11.3, 56.5],
  [10.8, 55.3],
  [11.3, 54.5],
  [13, 54.5],
];
const flightPoints = [
  [3, 45], // Illustrative point for the European holiday.
  [-122.375, 37.619],
];
out.flightPoints = flightPoints.map((p) => pt(p, world));
out.flights = flightPoints.map((p) =>
  geoPath(world).digits(1)({
    type: 'LineString',
    coordinates: [[21, 52.23], p],
  }),
);
const routes = {
  us: [
    [-94, 32],
    [-89.8, 29.6],
    [-90, 26],
    [-82, 24],
    [-79.5, 26],
    [-74, 34],
    [-60, 41],
    [-40, 47],
    [-23, 49],
    [-8, 49],
    [-4, 48.9],
    [1.5, 51],
    ...destination,
    [14.3, 53.9],
    [21, 52.23],
  ],
  no: baltic,
  sa: [
    [49.7, 26],
    [38.1, 24.1],
    [34, 27.7],
    [32.5, 30],
    [32.3, 31.5],
    [28.5, 33.2],
    [15.4, 35],
    [11, 37.5],
    [4, 38],
    [-5.7, 35.9],
    [-9.6, 36.8],
    [-10, 43],
    [-8, 48],
    [-4, 48.9],
    [1.5, 51],
    ...destination,
    [18.65, 54.4],
    [21, 52.23],
  ],
  crude: [[4, 60], [6, 58], ...destination.slice(3), [18.65, 54.4]],
};
out.routes = Object.fromEntries(
  Object.entries(routes).map(([k, r]) => [k, 'M' + r.map((p) => pt(p, world)).join('L')]),
);
out.worldPoints = [
  [-94, 32],
  [4, 58],
  [49.7, 26],
  [21, 52.23],
  [56.4, 26.5],
].map((p) => pt(p, world));
out.plPoints = [
  [18.75, 50.24], // Upper Silesia
  [19.32, 51.27], // Bełchatów
  [15.75, 52.13],
  [16.4, 54.3],
  [22.8, 50.57],
  [23.15, 53.14], // Białystok
  [21, 52.23],
].map((p) => pt(p, poland));
console.log(out.worldPoints, out.plPoints);
await writeFile('src/maps.json', JSON.stringify(out));
