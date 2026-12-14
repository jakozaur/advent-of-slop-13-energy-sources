import '@fontsource-variable/manrope';
import './style.css';
import {
  createElement,
  type IconNode,
  House,
  Map,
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
  routes,
  sources,
  weather,
  total,
  heating,
  boiler,
  petrol,
  litres,
  saudi,
  norway,
  denmark,
  lng,
} from './data';
import maps from './maps.json';

const icon = (node: IconNode) => createElement(node, { 'aria-hidden': 'true' }).outerHTML;
const app = document.querySelector<HTMLElement>('#app')!;
const views = ['Home', 'Poland', 'World'];
const symbols = [House, Map, Earth];
const groups = [home, grid, routes];
let view = 0;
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
  groups[view]!.map(
    (a, i) => `<button class="row" data-item="${i}" style="--c:${a.color}">
  <i>${icon(a.icon)}</i><span class="label">${a.name}<small>${'use' in a ? a.use : number(Math.round(electricity * a.share)) + ' kWh'}</small></span>
  ${'value' in a ? `<span class="amount">${number(a.value())} <em>kWh</em><small>${pct(a.value() / total())}</small></span>` : 'share' in a ? `<span class="amount">${pct(a.share)}</span>` : ''}
  ${icon(ChevronRight)}</button>`,
  ).join('');
const action = (level: number, title: string) =>
  `<button class="primary" data-view="${level}">${icon(level > view ? ZoomOut : ZoomIn)}${title}${icon(ArrowRight)}</button>`;
function content() {
  if (view === 0)
    return `${eyebrow('Warsaw, Poland <b>·</b> 2026')}
  <h1>Energy at home</h1>
  <div class="total">${number(total())} <span>kWh / year <small>estimated</small></span><button aria-label="About the annual estimate" data-open="sources">${icon(Info)}</button></div>
  ${bar(home.map((h) => ({ ...h, share: h.value() / total() })))}`;
  if (view === 1)
    return `${eyebrow('Poland <b>·</b> Jan to Sep 2026')}
  <h1>The power mix</h1><p>How our 2,000 kWh would break down at Poland’s average generation mix.</p>${bar(grid)}`;
  return `${eyebrow('Polish imports <b>·</b> 2026')}<h1>Fuel routes</h1><p>Follow the gas that heats our home and the oil that fuels our car.</p>`;
}
function actions() {
  if (view === 0)
    return `${action(1, 'Zoom out to Poland')}<button class="plain" data-open="settings">${icon(SlidersHorizontal)} Adjust estimates</button>`;
  if (view === 1) return action(2, 'Zoom out to the world');
  return `<button class="plain breakdown" data-open="imports">${icon(ChartPie)} Compare import shares ${icon(ChevronRight)}</button>${action(1, 'Zoom in to Poland')}`;
}
function pins(points: number[][]) {
  return groups[view]!.map((a, i) => {
    const [x, y] = points[i]!;
    return `<button class="pin pin${i}" style="left:${x!}%;top:${y!}%;--c:${a.color}" data-item="${i}" aria-label="Explore ${a.name}"><i>${icon(a.icon)}</i><span>${a.name}</span></button>`;
  }).join('');
}
function picture() {
  if (!view)
    return `<div class="illustration"><img src="./home.webp" alt="A cutaway Warsaw apartment with a glowing lamp, a gas boiler, and a hybrid car parked outside.">${pins(
      [
        [12.6, 38],
        [93, 26],
        [80, 63],
      ],
    )}</div>`;
  const pl = view === 1;
  const points = pl ? maps.plPoints : maps.worldPoints;
  const [x, y] = points[pl ? 5 : 3]!;
  const lines = pl
    ? grid.map((a, i) => {
        const [sx, sy] = points[i]!;
        return `<path style="--c:${a.color}" d="M${sx} ${sy} Q${(sx! + x!) / 2} ${(sy! + y!) / 2 - 58} ${x} ${y}"/>`;
      })
    : [maps.routes.us, maps.routes.no, maps.routes.sa, maps.routes.crude].map(
        (d, i) =>
          `<path data-route="${i === 3 ? 1 : i}" style="--c:${routes[i === 3 ? 2 : i]!.color}" d="${d}"/>`,
      );
  return `<div class="map"><svg viewBox="0 0 900 720" aria-hidden="true">
 <defs><radialGradient id="ocean" cx=".35" cy=".35"><stop stop-color="#12456b"/><stop offset="1" stop-color="#06182a"/></radialGradient></defs>
 ${pl ? '' : '<circle cx="450" cy="364" r="346" fill="url(#ocean)" stroke="#4f9bd7" stroke-width="2"/>'}
 ${pl ? maps.pl : maps.world}
 <g class="flow">${lines.join('')}</g>
 ${!pl ? `<circle cx="${x}" cy="${y}" r="5" fill="#ffcd5c" stroke="#fff" stroke-width="2"/>` : ''}
 </svg>
 ${pins(points.map(([x, y]) => [x! / 9, y! / 7.2]))}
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
 <footer><span>${icon(MousePointerClick)} ${['Select a marker to explore each energy source', 'Select a source to see how it feeds the grid', 'Select a route to see its journey and risks'][view]}</span>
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
function detail(i: number) {
  if (!view) {
    const h = home[i]!;
    const text = [
      `Our household uses about 2 MWh of electricity a year, or 5.5 kWh a day. That covers the lights, kitchen appliances and electronics. At Poland’s 2026 generation mix through September, coal alone would account for ${number(Math.round(electricity * grid[0]!.share))} kWh.`,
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
      `<h3 style="color:${s.color}">${pct(s.share)} of Polish generation</h3><p>From January to September 2026, this came to ${number((s.share * gridTotal) / 1000)} TWh nationally. At home, that share translates to about ${number(Math.round(electricity * s.share))} kWh a year.</p>${risk(s.risk, s.text)}${i === 3 ? action(2, 'Trace gas imports') : sourceButton}`,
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
function imports() {
  const chart = (title: string, period: string, labels: string[], values: number[], colors: string[]) =>
    `<h3>${title}</h3><p>${period}</p>${bar(values.map((share, i) => ({ share, color: colors[i]! })))}${labels.map((l, i) => `<div class="stat"><i style="background:${colors[i]}"></i>${l}<b>${pct(values[i]!)}</b></div>`).join('')}`;
  show(
    'Poland’s fuel imports',
    `
 ${chart('Crude oil by origin', 'January to August 2026 · by weight', ['Saudi Arabia', 'Norway', 'Other suppliers'], [saudi, norway, 1 - saudi - norway], ['#ff8669', '#5eddb6', '#929fbd'])}
 ${chart('Gas by delivery method', 'January to October 2026 · by volume', ['LNG, all origins', 'Other gas imports'], [lng, 1 - lng], ['#66caff', '#929fbd'])}
 <p>Denmark accounted for ${pct(denmark)} of gas imports by entry country. Baltic Pipe brings Norwegian gas through Denmark. Many LNG cargoes have no country listed in these data, so the US route illustrates the journey without assigning a US percentage.</p>${sourceButton}`,
  );
}
function sourcesDialog() {
  show(
    'Data & sources',
    `<p>Annual energy counts electricity at the meter and fuel before the boiler or engine converts it to heat or motion. It excludes upstream losses and energy used to make goods.</p>
 <h3>Household estimates</h3><p>Electricity and distance are household figures. Gas and petrol are estimates. We use 8.8 kWh per litre of petrol and round annual gas to the nearest 100 kWh.</p>
 <p>Daily temperatures in Warsaw from December 2025 through November 2026 give ${number(weather.degreeDays)} heating degree days. We sum the daily shortfall below 18°C and multiply by 24 hours and the assumed heat loss. We add hot water demand and divide by boiler efficiency.</p>
 <button class="plain" data-open="settings">${icon(SlidersHorizontal)} Adjust estimates</button>
 <h3>Where energy comes from</h3><p>Eurostat monthly totals for Poland cover January through September for net generation, August for crude and October for gas in 2026. Shares use the sum across months. Coal includes manufactured gases.</p>
 <p>Warsaw shares the national grid. Map markers and routes illustrate supply chains. They cannot identify which plant, well or ship supplied this home. Domestic gas production also feeds the network.</p>
 ${sources.map(([s, url]) => `<a href="${url}" target="_blank" rel="noopener">${s}${icon(ArrowUpRight)}</a>`).join('')}`,
  );
}
function settingsDialog() {
  const sliders = [
    ['loss', 'Heat loss per degree', 'W/°C', 40, 240, 5],
    ['efficiency', 'Boiler efficiency', '%', 70, 100, 1],
    ['water', 'Hot water demand', 'kWh/year', 500, 5000, 100],
    ['economy', 'Petrol consumption', 'L/100 km', 3, 8, 0.1],
  ] as const;
  show(
    'Adjust estimates',
    `<p>Try different heating and driving assumptions. Electricity stays at 2,000 kWh and driving at 20,000 km a year.</p>
 ${sliders.map(([k, label, unit, min, max, step]) => `<label>${label}<b><output id="${k}">${number(settings[k])}</output> ${unit}</b><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${settings[k]}"></label>`).join('')}
 <aside id="estimate" aria-live="polite"></aside>
 <button class="primary" data-close>Done ${icon(ArrowRight)}</button><button class="plain" data-reset>${icon(RotateCcw)} Reset defaults</button>`,
  );
  function update() {
    modal.querySelector('#estimate')!.innerHTML =
      `<strong>${number(total())} kWh per year</strong>Gas ${number(boiler())} kWh · Petrol ${number(petrol())} kWh`;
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
      }),
  );
}
let changed = false;
modal.onclose = () => {
  if (!changed) return;
  changed = false;
  if (!view) {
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
  }
  if (d.view !== undefined) {
    modal.close();
    const next = Number(d.view),
      direction = next - view;
    if (!direction) return;
    view = next;
    render(direction);
    window.scrollTo(0, 0);
    if (!b.isConnected)
      document.querySelectorAll<HTMLButtonElement>('nav button')[view]?.focus({ preventScroll: true });
  }
  if (d.item !== undefined) detail(Number(d.item));
  if (d.open === 'imports') imports();
  if (d.open === 'sources') sourcesDialog();
  if (d.open === 'settings') settingsDialog();
};
render();
