import '@fontsource-variable/manrope';
import './style.css';
import {
  createElement,
  type IconNode,
  House,
  Map as MapIcon,
  Earth,
  Zap,
  MapPin,
  BookOpen,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  SlidersHorizontal,
  X,
  ZoomOut,
  ZoomIn,
  MousePointerClick,
  TriangleAlert,
  Plus,
  Minus,
  RotateCcw,
  ChartPie,
  Info,
  Drill,
  Ship,
  Heater,
  Fuel,
  Network,
  Route,
} from 'lucide';
import {
  number,
  pct,
  settings,
  defaults,
  electricity,
  home,
  grid,
  gridTotal,
  gridKwh,
  coalShare,
  routes,
  sources,
  weather,
  total,
  apartment,
  overhead,
  averageWatts,
  heating,
  boiler,
  petrol,
  litres,
  flights,
  flightEnergy,
  aviation,
  jetLitres,
  flightLitres,
} from './data';
import maps from './maps.json';
import {
  baseline,
  latest,
  gasImported,
  importedGas,
  importedOil,
  importedShare,
  money,
  costs,
  references,
  flightReferences,
} from './imports';
import plane from './plane.webp';
import illustration from './third-floor.webp';

const icon = (node: IconNode) => createElement(node, { 'aria-hidden': 'true' }).outerHTML;
const app = document.querySelector<HTMLElement>('#app')!;
const views = ['Home', 'Poland', 'World'];
const symbols = [House, MapIcon, Earth];
const groups = [home, grid, routes];
let view = 0;
const fuels = ['gas', 'petrol', 'aviation'] as const;
type FuelKind = (typeof fuels)[number];
let fuel: FuelKind = 'gas';
const flightStyle = home[3]!;
const sliders = [
  ['loss', 'Heat loss per degree', 'W/°C', 40, 240, 5],
  ['efficiency', 'Boiler efficiency', '%', 70, 100, 1],
  ['water', 'Hot water demand', 'kWh/year', 500, 5000, 100],
  ['economy', 'Petrol consumption', 'L/100 km', 3, 8, 0.1],
  ...flights.map(({ key, name }) => [key, name, 'per year', 0, 6, 1] as const),
] as const;

function partners(kind: FuelKind) {
  return kind === 'petrol'
    ? [
        { index: 2, share: latest.oil.saudi, via: 'Crude by tanker' },
        { index: 1, share: latest.oil.norway, via: 'North Sea crude' },
      ]
    : [
        { index: 1, share: latest.gas.norway, via: 'Baltic Pipe via Denmark' },
        { index: 0, share: latest.gas.us, via: 'LNG by tanker' },
      ];
}
function tripCount(n: number) {
  return `${n} return ${n === 1 ? 'trip' : 'trips'}`;
}
function supplierRows(kind: FuelKind) {
  if (kind === 'aviation')
    return (
      `<div class="suppliers"><span>From Warsaw · round trips</span><span>Jet fuel per year</span></div>` +
      flights
        .map(
          (
            t,
            i,
          ) => `<button class="row" data-item="${i}" style="--c:${flightStyle.color}"><i>${icon(flightStyle.icon)}</i>
    <span class="label">${t.name}<small>${tripCount(settings[t.key])}</small></span><span class="amount">${number(flightEnergy(t))} kWh<small>${number(Math.round(jetLitres(t)))} litres</small></span>${icon(ChevronRight)}</button>`,
        )
        .join('')
    );
  const forOil = kind === 'petrol';
  const imported = forOil ? importedOil() : importedGas();
  return (
    `<div class="suppliers"><span>Top sources · ${forOil ? 'Jan to Aug' : 'Jan to Sep'} 2026</span><span>Of imports</span></div>` +
    partners(kind)
      .map(({ index, share, via }) => {
        const route = routes[index]!;
        return `<button class="row" data-item="${index}" style="--c:${route.color}"><i>${icon(route.icon)}</i>
       <span class="label">${route.name}<small>${via}</small></span><span class="amount">${pct(share)}<small>≈ ${number(Math.round(share * imported))} kWh</small></span>${icon(ChevronRight)}</button>`;
      })
      .join('')
  );
}
// Keep every route mounted so the globe and keyboard focus stay still.
function layers(draw: (kind: FuelKind) => string, tag = 'div') {
  return fuels
    .map((kind) => `<${tag} data-layer="${kind}" ${kind === fuel ? '' : 'inert'}>${draw(kind)}</${tag}>`)
    .join('');
}
function switchFuel(next: FuelKind) {
  fuel = next;
  scene.querySelectorAll('[data-layer]').forEach((layer) => {
    layer.toggleAttribute('inert', layer.getAttribute('data-layer') !== fuel);
  });
  scene.querySelectorAll('button[data-fuel]').forEach((button, i) => {
    button.setAttribute('aria-pressed', String(fuels[i] === fuel));
  });
  scene.querySelector('.map')!.className = 'map ' + fuel;
  scene.querySelector('.cost-card')!.innerHTML = costSummary();
  scene.querySelector('.intro h1')!.textContent = fuelTitle();
  scene.querySelector('.intro p')!.innerHTML = fuelIntro();
}
const fuelTitle = () => (fuel === 'aviation' ? 'Our flights' : 'Fuel imports');
function fuelIntro() {
  if (fuel === 'aviation')
    return aviation()
      ? `We estimate half our jet fuel is loaded in <b>Warsaw</b> and half <b>abroad</b> for the flights home.`
      : 'No flights this year. Change trip counts under Adjust estimates.';
  return `Imported gas for heating and crude for driving supply about <b>${pct(importedShare())}</b> of our family’s energy.`;
}
function costSummary() {
  const air = fuel === 'aviation';
  return `<strong>${air ? 'Annual jet fuel value' : 'Annual import value'} ${icon(ChevronRight)}</strong>
 <span>${costs()
   .map((c) => `<span>${c.label}<b>${money(air ? c.jet : c.market)}</b></span>`)
   .join('')}</span>
 <small>${air ? 'Both directions · Wholesale fuel only' : 'Imported gas & crude · See all fuel costs'}</small>`;
}

app.innerHTML = `
<header>
  <div class="brand"><i>${icon(Zap)}</i>Energy sources</div>
  <nav aria-label="Zoom level">${views.map((v, i) => `<button data-view="${i}">${icon(symbols[i]!)}${v}</button>`).join('')}</nav>
  <button class="plain" data-open="sources">${icon(BookOpen)} Data & sources</button>
</header>
<section id="scene"></section>
<dialog aria-labelledby="modal-heading"></dialog>`;
const scene = document.querySelector<HTMLElement>('#scene')!;
const modal = document.querySelector('dialog')!;
const bar = (parts: { color: string; share: number }[]) =>
  `<div aria-hidden="true" class="bar">${parts.map((a) => `<span style="flex:${a.share};background:${a.color}"></span>`).join('')}</div>`;
const eyebrow = (s: string) => `<div class="eyebrow">${icon(MapPin)}${s}</div>`;
const rows = () =>
  view === 2
    ? `<div class="supplies" aria-live="polite">${layers(supplierRows)}</div><button class="plain breakdown" data-open="imports">${icon(ChartPie)} 2025 baseline & methodology ${icon(ChevronRight)}</button>`
    : groups[view]!.map(
        (a, i) => `<button class="row" data-item="${i}" style="--c:${a.color}">
  <i>${icon(a.icon)}</i><span class="label">${a.name}<small>${'use' in a ? a.use : number(gridKwh[i]!) + ' kWh'}</small></span>
  ${'value' in a ? `<span class="amount">${number(a.value())} <em>kWh</em><small>${pct(a.value() / total())}</small></span>` : 'share' in a ? `<span class="amount">${pct(a.share)}</span>` : ''}
  ${icon(ChevronRight)}</button>`,
      ).join('');
const action = (level: number, title: string) =>
  `<button class="primary" data-view="${level}">${icon(level > view ? ZoomOut : ZoomIn)}${title}${icon(ArrowRight)}</button>`;
function content() {
  if (view === 0) {
    const watts = Math.round(total() / 8.76 / 100) * 100;
    const dryers =
      watts === 4500
        ? 'three 1,500 W hair dryers'
        : watts === 1500
          ? 'one 1,500 W hair dryer'
          : `${number(watts / 1500)} hair dryers at 1,500 W each`;
    return `${eyebrow('Warsaw, Poland <b>·</b> 2026')}
  <h1>Our family’s energy</h1>
  <div class="total">${number(total())} <span>kWh / year <small>estimated</small></span></div>
  <p class="average">We average <b>${number(watts)} W</b>. That’s like running ${dryers} around the clock.</p>
  <button class="overhead" data-open="family">Public infrastructure · about ${overhead()} extra (estimate) ${icon(Info)}</button>
  ${bar(home.map((h) => ({ ...h, share: h.value() / total() })))}`;
  }
  if (view === 1)
    return `${eyebrow('Poland <b>·</b> Jan to Sep 2026')}
  <h1>The power mix</h1><p>How our 2,000 kWh would break down at Poland’s average generation mix.</p>${bar(grid)}`;
  return `${eyebrow('Poland · 2026')}<h1>${fuelTitle()}</h1>
   <p>${fuelIntro()}</p>
   <div class="fuels" role="group" aria-label="Fuel routes">
   ${fuels
     .map((kind, i) => {
       const f = home[i + 1]!;
       const caption =
         kind === 'aviation'
           ? aviation()
             ? '50% abroad'
             : 'No flights'
           : `${pct(i ? latest.oil.imported : gasImported)} imported`;
       return `<button data-fuel="${i}" style="--c:${f.color}" aria-pressed="${fuel === kind}">${icon(f.icon)}<span>${f.name}<small>${caption}</small></span></button>`;
     })
     .join('')}</div>`;
}
function actions() {
  if (view === 0)
    return `${action(1, 'Zoom out to Poland')}<button class="plain" data-open="settings">${icon(SlidersHorizontal)} Adjust estimates</button>`;
  if (view === 1) return action(2, 'Zoom out to the world');
  return `<button class="cost-card" data-open="costs">${costSummary()}</button>${action(1, 'Zoom in to Poland')}`;
}
function pins(points: number[][], kind: FuelKind = 'gas') {
  if (kind === 'aviation')
    return flights
      .map((t, i) => {
        const [x, y] = maps.flightPoints[i]!;
        return `<button class="pin airport airport${i}" style="left:${x! / 9}%;top:${y! / 7.2}%;--c:${flightStyle.color}" data-item="${i}" aria-label="Explore ${t.name}"><i>${icon(flightStyle.icon)}</i><span>${t.name}</span></button>`;
      })
      .join('');
  return groups[view]!.map((a, i) => {
    const partner = partners(kind).find((p) => p.index === i);
    if (view === 2 && !partner) return '';
    const [x, y] = points[i]!;
    return `<button class="pin pin${i}" style="left:${x!}%;top:${y!}%;--c:${a.color}" data-item="${i}" aria-label="Explore ${a.name}">${!view && i === 3 ? `<img class="jet" src="${plane}" alt="">` : ''}<i>${icon(a.icon)}</i><span>${a.name}${view === 2 ? `<b>${pct(partner!.share)}</b>` : ''}</span></button>`;
  }).join('');
}
function picture() {
  if (!view)
    return `<div class="illustration"><img src="${illustration}" alt="Our third-floor Warsaw apartment with a lamp and a gas boiler. Our hybrid car is parked on the street below.">${pins(
      [
        [15.5, 25],
        [89.4, 21],
        [81.4, 88.5],
        [34, -8],
      ],
    )}</div>`;
  const pl = view === 1;
  const points = pl ? maps.plPoints : maps.worldPoints;
  const [x, y] = points[pl ? grid.length : 3]!;
  const lines = pl
    ? grid
        .map((a, i) => {
          const [sx, sy] = points[i]!;
          return `<path style="--c:${a.color}" d="M${sx} ${sy} Q${(sx! + x!) / 2} ${(sy! + y!) / 2 - 58} ${x} ${y}"/>`;
        })
        .join('')
    : layers(
        (kind) =>
          kind === 'aviation'
            ? maps.flights
                .map(
                  (d, i) =>
                    `<path style="--c:${flightStyle.color}" opacity="${settings[flights[i]!.key] ? 1 : 0.15}" d="${d}"/>`,
                )
                .join('')
            : partners(kind)
                .map(({ index }) => {
                  const d =
                    index === 1
                      ? kind === 'petrol'
                        ? maps.routes.crude
                        : maps.routes.no
                      : index === 2
                        ? maps.routes.sa
                        : maps.routes.us;
                  return `<path data-route="${index}" style="--c:${routes[index]!.color}" d="${d}"/>`;
                })
                .join(''),
        'g',
      );
  const pinPoints = points.map(([x, y]) => [x! / 9, y! / 7.2]);
  return `<div class="map ${pl ? '' : fuel}"><svg viewBox="0 0 900 720" aria-hidden="true">
 <defs><radialGradient id="ocean" cx=".35" cy=".35"><stop stop-color="#12456b"/><stop offset="1" stop-color="#06182a"/></radialGradient></defs>
 ${pl ? '' : '<circle cx="450" cy="364" r="346" fill="url(#ocean)" stroke="#4f9bd7" stroke-width="2"/>'}
 ${pl ? maps.pl : maps.world}
 <g class="flow">${lines}</g>
 ${!pl ? `<circle cx="${x}" cy="${y}" r="5" fill="#ffcd5c" stroke="#fff" stroke-width="2"/>` : ''}
 </svg>
 ${pl ? pins(pinPoints) : layers((kind) => pins(pinPoints, kind))}
 <button class="capital" data-view="${view - 1}" style="left:${x! / 9}%;top:${y! / 7.2}%"><i></i>${pl ? 'Warsaw' : 'Poland'}</button>
 </div>`;
}
function render(direction = 0) {
  document
    .querySelectorAll('nav button')
    .forEach((b, i) => b.setAttribute('aria-pressed', String(i === view)));
  scene.className = 'level' + view;
  scene.innerHTML = `<article><div class="intro">${content()}</div>
 <div class="list">${rows()}</div><div class="actions">${actions()}</div></article>
 <figure class="${direction > 0 ? 'out' : direction < 0 ? 'in' : ''}">${picture()}</figure>
 <footer><span>${icon(MousePointerClick)} ${['Select a marker to explore each energy source', 'Select a source to see how it feeds the grid', 'Select a route to explore the journey'][view]}</span>
 <div class="zoom"><button data-view="${view + 1}" aria-label="Zoom out" ${view === 2 ? 'disabled' : ''}>${icon(Minus)}</button><div>${[2, 1, 0].map((i) => `<b class="${i === view ? 'on' : ''}"></b>`).join('')}</div><button data-view="${view - 1}" aria-label="Zoom in" ${!view ? 'disabled' : ''}>${icon(Plus)}</button></div></footer>`;
}
function show(title: string, html: string) {
  modal.innerHTML = `<div class="dialog-body"><button class="close" aria-label="Close" data-close>${icon(X)}</button><h2 id="modal-heading">${title}</h2>${html}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector('button')!.focus({ preventScroll: true });
}
const risk = (title: string, body: string) =>
  `<aside><strong>${icon(TriangleAlert)}${title}</strong>${body}</aside>`;
const sourceButton = `<button class="plain" data-open="sources">${icon(BookOpen)} Data & sources</button>`;
const flightMethod = `<p>We use EASA’s 2023 average of 3.3 litres per 100 passenger-km and about 9.44 kWh per litre (34 MJ/L). We count both directions and round each annual route to the nearest kWh.</p>
<p>We assume direct flights. Connections, wind and aircraft type can change fuel use.</p>`;
const flightOrigin =
  'Jet fuel is a petroleum product. We assume half the fuel is loaded in Warsaw and half at the return airports. We don’t know where the crude came from, so we keep both halves outside the Polish crude estimate.';
function flightDialog(index?: number) {
  const selected = index === undefined ? undefined : flights[index];
  const trips = selected ? [selected] : flights;
  const energy = selected ? flightEnergy(selected) : aviation();
  const volume = selected ? jetLitres(selected) : flightLitres();
  show(
    selected?.name ?? 'Aviation',
    `<h3 style="color:${flightStyle.color}">${number(energy)} kWh per year · ${pct(energy / total())} of our energy</h3>
   ${trips.map((t) => `<p><b>${t.name} · ${number(flightEnergy(t))} kWh</b><br>${tripCount(settings[t.key])} from Warsaw, about ${number(Math.round(jetLitres(t)))} litres of jet fuel.</p>`).join('')}
   ${selected ? `<p>We allocate about ${number(volume / 2)} litres to Warsaw and the same amount to refuelling abroad. The fuel’s crude origin is unknown.</p>` : action(2, 'Explore jet fuel on the map')}
   <button class="plain" data-open="settings">${icon(SlidersHorizontal)} Adjust estimates</button>
   ${flightMethod}
   ${sourceButton}`,
  );
}
function detail(i: number) {
  if (!view && i === 3) return flightDialog();
  if (view === 2 && fuel === 'aviation') return flightDialog(i);
  if (!view) {
    const h = home[i]!;
    const text = [
      `Our family uses about 2 MWh of electricity a year, or 5.5 kWh a day. That covers the lights, kitchen appliances and electronics. At Poland’s 2026 generation mix through September, coal alone would account for ${number(Math.round(electricity * coalShare))} kWh.`,
      `One gas boiler warms the rooms and heats the water. Over the year ending in November 2026, Warsaw had ${weather.freezing} days with an average temperature below freezing. Our model allows ${number(Math.round(heating()))} kWh of useful heat for the rooms and ${number(settings.water)} kWh for water, then accounts for boiler losses.`,
      `Our hybrid travels about 20,000 km a year. At ${number(settings.economy)} litres per 100 km, that takes ${number(litres())} litres of petrol. Each litre holds roughly 8.8 kWh of chemical energy. Some of that leaves the engine as heat.`,
    ];
    show(
      h.name,
      `<h3 style="color:${h.color}">${number(h.value())} kWh per year · ${pct(h.value() / total())}</h3><p>${text[i]}</p>${action(i ? 2 : 1, ['Explore the electricity mix', 'Trace gas imports', 'Trace oil imports'][i]!)}${i ? '<button class="plain" data-open="settings">' + icon(SlidersHorizontal) + ' Adjust estimates</button>' : sourceButton}`,
    );
  } else if (view === 1) {
    const s = grid[i]!;
    show(
      s.name,
      `<h3 style="color:${s.color}">${pct(s.share)} of Polish generation</h3><p>${i < 2 ? 'We estimate this fuel generated' : 'From January to September 2026, this came to'} ${number((s.share * gridTotal) / 1000)} TWh nationally${i < 2 ? ' from January to September 2026' : ''}. At home, that share translates to about ${number(gridKwh[i]!)} kWh a year.</p>${risk(s.risk, s.text)}${s.name === 'Natural gas' ? action(2, 'Trace gas imports') : sourceButton}`,
    );
  } else {
    const r = routes[i]!;
    const stages = [
      [Drill, Ship, Heater],
      [Drill, Route, Network],
      [Drill, Ship, Fuel],
    ][i]!;
    show(
      r.name,
      `<h3 style="color:${r.color}">${r.use}</h3><ol style="--c:${r.color}">${r.steps.map(([title, text], j) => `<li><i>${icon(stages[j]!)}</i><strong>${title}</strong>${text}</li>`).join('')}</ol>${risk(r.risk, r.problem)}<button class="plain" data-open="imports">${icon(ChartPie)} Compare import shares</button>`,
    );
  }
}
function comparison(title: string, columns: string[], values: string[][]) {
  return `<h3>${title}</h3><table><thead><tr><th scope="col">Measure</th>${columns.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${values.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function imports() {
  show(
    'Where our fuel comes from',
    `
    <p>We estimate ${number(Math.round(importedGas()))} kWh of imported gas and ${number(Math.round(importedOil()))} kWh of imported crude equivalent per year. Together that is ${pct(importedShare())} of our ${number(total())} kWh total. We include electricity and aviation in the total but leave their origins unassigned.</p>
    ${comparison(
      'Gas · share of imports',
      ['2025', 'Jan–Sep 2026'],
      [
        ['Norway via Denmark', pct(baseline.gas.norway), pct(latest.gas.norway)],
        ['United States', pct(baseline.gas.us), pct(latest.gas.us)],
      ],
    )}
    <p>ORLEN estimates domestic production covers about 20% of demand, so we apply an 80% import share to our gas. We use Danish entries as a proxy for Norwegian gas and US LNG exports to Poland for the American route. We divide each by total Polish gas imports. Transit, cargo timing and volume conventions make both shares approximate.</p>
    ${comparison(
      'Crude oil',
      ['2025', 'Jan–Aug 2026'],
      [
        ['Imported supply', pct(baseline.oil.imported), pct(latest.oil.imported)],
        ['Saudi share of imports', pct(baseline.oil.saudi), pct(latest.oil.saudi)],
        ['Norway share of imports', pct(baseline.oil.norway), pct(latest.oil.norway)],
      ],
    )}
    <p>For petrol we use crude imports divided by imports plus domestic production, by weight. This proxy omits finished fuel trade, refinery losses and biofuel blending. The map shows two leading routes per fuel. Other suppliers account for the remainder.</p><h3>Aviation</h3><p>${flightOrigin}</p>
    ${sourceButton}`,
  );
}
function priceDialog() {
  const c = costs(),
    labels = c.map((x) => x.label);
  show(
    'A year of fuel at two prices',
    `
   <p>Both columns use the same annual quantities. The first uses average 2025 prices. The second applies November 2026 prices for a full year.</p>
   ${comparison('Annual market value', labels, [
     ['Natural gas', ...c.map((x) => money(x.gas))],
     ['Crude equivalent', ...c.map((x) => money(x.oil))],
     ['Gas & crude imports', ...c.map((x) => money(x.market))],
     ['Jet fuel · both legs', ...c.map((x) => money(x.jet))],
     ['Total per year', ...c.map((x) => money(x.market + x.jet))],
     ['Per month', ...c.map((x) => money((x.market + x.jet) / 12))],
   ])}
   <p>We value ${number(importedGas() / 1000)} MWh of imported gas at Polish TGE spot prices and ${number(importedOil() / 1700)} barrels of crude equivalent at Brent prices. These benchmarks approximate wholesale value. Importers may pay different contract prices.</p>
   <p>We value ${number(Math.round(flightLitres()))} litres of jet fuel at US Gulf Coast spot prices, using 3.7854 litres per US gallon. This estimates the fuel alone. Airfares and airport charges are excluded.</p><p>${flightOrigin}</p>
   ${comparison('Market benchmarks', labels, [
     ['TGE · zł/MWh', ...c.map((x) => x.spot.toFixed(2))],
     ['Brent · USD/barrel', ...c.map((x) => x.brent.toFixed(2))],
     ['Jet · USD/US gal', ...c.map((x) => x.jetSpot.toFixed(3))],
     ['NBP · zł per USD', ...c.map((x) => x.fx.toFixed(3))],
   ])}
   <p>We assume about 1,700 kWh of energy per barrel and use average exchange rates for each period.</p>
   ${comparison('Gas and petrol at retail', labels, [
     ['Gas · zł/MWh', ...c.map((x) => x.gasRetail.toFixed(2))],
     ['Petrol · zł/litre', ...c.map((x) => x.pump.toFixed(2))],
     ['Gas per year', ...c.map((x) => money(x.heat))],
     ['Petrol per year', ...c.map((x) => money(x.car))],
     ['Total per year', ...c.map((x) => money(x.retail))],
   ])}
   <p>Retail estimates cover all ${number(boiler())} kWh of gas and ${number(litres())} litres of petrol, including domestic supply. They use the myORLEN household gas tariff with VAT, excluding distribution and fixed charges, and Polish weekly average 95 petrol prices with taxes. The 2025 gas tariff is weighted by days. Actual bills vary. The wholesale value and retail estimate describe the same fuel at different stages. Rounding can affect the totals.</p>
   ${sourceButton}`,
  );
}
function familyDialog() {
  show(
    'What does our family use?',
    `<h3>${number(total())} kWh per year</h3>
    <p>Our apartment uses about ${number(apartment())} kWh a year. That includes ${number(electricity)} kWh of electricity and an estimated ${number(boiler())} kWh of gas for heating and hot water. Driving adds about ${number(petrol())} kWh of petrol. Flights add about ${number(aviation())} kWh of jet fuel.</p>
    <h3>Average power</h3>
    <p>Spread over a year, the apartment uses ${averageWatts(apartment())} W on average. That includes ${averageWatts(electricity)} W of electricity and ${averageWatts(boiler())} W of gas input. Including driving and flights brings our average to ${averageWatts(total())} W. We divide annual watt-hours by 8,760 hours. Actual demand rises and falls throughout the day.</p>
    <h3>Public infrastructure · roughly ${overhead()} extra</h3>
    <p>We use health and social care, education, water and waste services as a rough guide. In 2024 these sectors used about 11% as much energy as Polish homes. We apply that ratio to our apartment use, then compare the result with our total including driving and flights.</p>
    <p>Our family’s actual share is unknown. The sectors include private providers and serve businesses too. We leave this allowance out of our total and fuel costs.</p>
    <h3>What else counts?</h3>
    <p>Coal, wind and solar already contribute to the electricity we buy. Counting them again would inflate our total.</p>
    <p>This estimate leaves out shared building services such as the lift and hallway lights, other travel, and the energy used to produce food and goods.</p>
    ${sourceButton}`,
  );
}
function sourcesDialog() {
  show(
    'Data & sources',
    `<p>Annual energy counts electricity at the meter and fuel before the boiler or engine converts it to heat or motion. It excludes upstream losses and energy used to make goods.</p>
 <h3>Household estimates</h3><p>Electricity and distance are household figures. Gas, petrol and jet fuel are estimates. We use 8.8 kWh per litre of petrol and round annual gas to the nearest 100 kWh.</p>
 <p>Daily temperatures in Warsaw from December 2025 through November 2026 give ${number(weather.degreeDays)} heating degree days. We sum the daily shortfall below 18°C and multiply by 24 hours and the assumed heat loss. We add hot water demand and divide by boiler efficiency.</p>
 <button class="plain" data-open="settings">${icon(SlidersHorizontal)} Adjust estimates</button>
 <h3>Our flights</h3>${flightMethod}<p>For our European family holiday we use a combined fuel estimate of about 521 litres per return trip. The map shows a region for this trip. We estimate 9,447 km each way to San Francisco. Great Circle Mapper gives 9,443 km for San Francisco, a difference of about 5 kWh over two return trips.</p><p>${flightOrigin}</p>
 ${flightReferences.map(([s, url]) => `<a href="${url}" target="_blank" rel="noopener">${s}${icon(ArrowUpRight)}</a>`).join('')}
 <h3>Where energy comes from</h3><p>Eurostat monthly totals for Poland cover January through September for net generation, August for crude and October for gas in 2026. Shares use the sum across months. Eurostat groups both coal types and manufactured gases together. We estimate the split using the ratio of hard coal to lignite in Fraunhofer ISE’s public net generation data for the same months.</p>
 <p>Warsaw shares the national grid. Map markers and routes illustrate supply chains. They cannot identify which plant, well or ship supplied this home. Domestic gas production also feeds the network.</p>
 ${[...sources, ...references].map(([s, url]) => `<a href="${url}" target="_blank" rel="noopener">${s}${icon(ArrowUpRight)}</a>`).join('')}`,
  );
}
function settingsDialog() {
  show(
    'Adjust estimates',
    `<p>Electricity stays at 2,000 kWh and driving at 20,000 km a year.</p>
 ${sliders.map(([k, label, unit, min, max, step]) => `${k === flights[0].key ? '<h3>Return trips from Warsaw</h3>' : ''}<label>${label}<b><output id="${k}">${number(settings[k])}</output> ${unit}</b><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${settings[k]}"></label>`).join('')}
 <aside id="estimate" aria-live="polite"></aside>
 <button class="primary" data-close>Done ${icon(ArrowRight)}</button><button class="plain" data-reset>${icon(RotateCcw)} Reset defaults</button>`,
  );
  function update() {
    modal.querySelector('#estimate')!.innerHTML =
      `<strong>${number(total())} kWh per year</strong>Gas ${number(boiler())} kWh · Petrol ${number(petrol())} kWh · Aviation ${number(aviation())} kWh`;
  }
  update();
  modal.querySelectorAll('input').forEach(
    (input) =>
      (input.oninput = () => {
        const k = input.name as keyof typeof settings;
        changed = true;
        settings[k] = input.valueAsNumber;
        modal.querySelector('#' + k)!.textContent = number(settings[k]);
        update();
        saveUrl();
      }),
  );
}
let changed = false;
let panel = '';
const paths = ['home', 'poland', ...fuels.map((kind) => 'world/' + kind)];
const dialogs = new Map<string, () => void>([
  ['family', familyDialog],
  ['settings', settingsDialog],
  ['sources', sourcesDialog],
  ['imports', imports],
  ['costs', priceDialog],
]);
function openPanel(key: string) {
  const index = Number(key.replace('item-', ''));
  const available =
    view !== 2
      ? groups[view]![index]
      : fuel === 'aviation'
        ? flights[index]
        : partners(fuel).some((p) => p.index === index);
  const valid = key === `item-${index}` && available;
  const open = valid ? () => detail(index) : dialogs.get(key);
  panel = open ? key : '';
  if (open) open();
  else modal.close();
}

// Fragment paths also work when the standalone file is opened directly from disk.
// Only navigation creates history entries. Moving a slider updates the current one.
function saveUrl(push = false) {
  const params = new URLSearchParams();
  if (panel) params.set('panel', panel);
  for (const [k] of sliders) {
    if (settings[k] !== defaults[k]) params.set(k, String(settings[k]));
  }
  const path = paths[view === 2 ? 2 + fuels.indexOf(fuel) : view];
  const hash = '#' + path + (params.size ? '?' + params : '');
  if (location.hash === hash) return;
  if (push) history.pushState(null, '', hash);
  else history.replaceState(null, '', hash);
}
function restoreUrl() {
  const [path, query] = location.hash.slice(1).split('?');
  const route = Math.max(0, paths.indexOf(path || 'home'));
  const params = new URLSearchParams(query);
  let resized = false;
  for (const [k, , , min, max, step] of sliders) {
    const value = Number(params.get(k));
    const steps = (value - min) / step;
    const valid =
      !!params.get(k)?.trim() && value >= min && value <= max && Math.abs(steps - Math.round(steps)) < 1e-6;
    const next = valid ? value : defaults[k];
    if (settings[k] !== next) resized = true;
    settings[k] = next;
  }
  changed = false;
  const previous = view;
  view = Math.min(route, 2);
  if (previous === 2 && view === 2 && !resized) switchFuel(fuels[route - 2]!);
  else {
    fuel = fuels[route - 2] ?? 'gas';
    render(view - previous);
  }
  openPanel(params.get('panel') || '');
  saveUrl();
}

modal.onclose = () => {
  if (modal.open) return;
  panel = '';
  saveUrl();
  if (!changed) return;
  changed = false;
  if (view !== 1) {
    render();
    scene.querySelector<HTMLButtonElement>('[data-open=settings]')?.focus({ preventScroll: true });
  }
};
app.onclick = (e) => {
  const b = (e.target as Element).closest('button');
  if (e.target === modal) modal.close();
  if (!b) return;
  const d = b.dataset;
  if ('close' in d) modal.close();
  if ('reset' in d) {
    changed = true;
    Object.assign(settings, defaults);
    settingsDialog();
    saveUrl();
  }
  const selected = fuels[Number(d.fuel)];
  if (selected && fuel !== selected) {
    switchFuel(selected);
    saveUrl(true);
  }
  if (d.view !== undefined) {
    const next = Number(d.view);
    if (next === view) return;
    if (modal.open) {
      if (next === 2)
        fuel =
          view === 0 && panel === 'item-3' ? 'aviation' : view === 0 && panel === 'item-2' ? 'petrol' : 'gas';
      openPanel('');
      saveUrl();
    }
    const direction = next - view;
    view = next;
    render(direction);
    saveUrl(true);
    window.scrollTo(0, 0);
    if (!b.isConnected)
      document.querySelectorAll<HTMLButtonElement>('nav button')[view]?.focus({ preventScroll: true });
  }
  if (d.item !== undefined || d.open) {
    openPanel(d.open ?? `item-${d.item}`);
    saveUrl();
  }
};
window.addEventListener('hashchange', restoreUrl);
restoreUrl();
