import { Zap, Flame, Fuel, Pickaxe, Sun, Wind, Waves, Ship, Route, Droplet } from 'lucide';
import { power, oil, gas, weather } from './energy.json';

export const number = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 });
export const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);
export const pct = (n: number) => (n * 100).toFixed(1) + '%';
export const settings = { loss: 120, efficiency: 90, water: 1800, economy: 4.5 };
export const defaults = { ...settings };
export const electricity = 2000;
export const heating = () => (weather.degreeDays * 24 * settings.loss) / 1000;
export const boiler = () =>
  Math.round((heating() + settings.water) / (settings.efficiency / 100) / 100) * 100;
export const litres = () => Math.round(200 * settings.economy);
export const petrol = () => Math.round(litres() * 8.8);
export const total = () => electricity + boiler() + petrol();
export const home = [
  { name: 'Electricity', icon: Zap, color: '#ffca54', use: 'Lights & appliances', value: () => electricity },
  { name: 'Natural gas', icon: Flame, color: '#66caff', use: 'Heating & hot water', value: boiler },
  { name: 'Petrol', icon: Fuel, color: '#ff8669', use: 'Hybrid car', value: petrol },
];
const p = power.rows;
export const gridTotal = sum(p.total);
const share = (a: number[]) => sum(a) / gridTotal;
export const grid = [
  {
    name: 'Coal',
    icon: Pickaxe,
    color: '#bec7de',
    share: share(p.coal),
    text: 'Poland burns both hard coal and lignite. Some hard-coal mines reach about a kilometre underground. Moving workers, lifting rock and keeping air flowing at that depth make extraction expensive. Lignite comes from open pits.',
    risk: 'Deeper mines cost more',
  },
  {
    name: 'Solar',
    icon: Sun,
    color: home[0]!.color,
    share: share(p.solar),
    text: `Polish solar panels generated ${number(p.solar[5]! / p.solar[0]!)} times as much electricity in June as in January 2026. A sunny afternoon can cover a large share of demand, but sunset takes that generation away.`,
    risk: 'Short winter days',
  },
  {
    name: 'Wind',
    icon: Wind,
    color: '#5eddb6',
    share: share(p.wind),
    text: `Turbines delivered ${number(p.wind[2]! / 1000)} TWh in March and ${number(p.wind[5]! / 1000)} TWh in June 2026. When the wind drops, Poland needs power from other plants, imports or storage.`,
    risk: 'Calm weather',
  },
  {
    name: 'Natural gas',
    icon: Flame,
    color: home[1]!.color,
    share: share(p.gas),
    text: 'Gas turbines can increase output when wind and solar generation fall. They draw on the same gas network as household boilers, so winter heating demand and fuel prices also affect the cost of electricity.',
    risk: 'Competition for gas',
  },
  {
    name: 'Other sources',
    icon: Waves,
    color: '#bb9af8',
    share: 1 - share(p.coal) - share(p.solar) - share(p.wind) - share(p.gas),
    text: `Renewable fuels such as biomass provided ${pct(share(p.bio))} of generation. Hydro, including pumped storage, provided ${pct(share(p.hydro))}. The balance includes other renewable and combustible sources. Pumped storage shifts electricity to a later hour and uses some in the process.`,
    risk: 'Storage needs power too',
  },
];
const o = oil.rows,
  g = gas.rows;
export const saudi = sum(o.saudi) / sum(o.total),
  norway = sum(o.norway) / sum(o.total);
export const lng = sum(g.lng) / sum(g.total),
  denmark = sum(g.denmark) / sum(g.total);
export const routes = [
  {
    name: 'United States',
    icon: Ship,
    color: home[1]!.color,
    use: 'LNG · 22 days from Louisiana',
    risk: 'Shale wells slow down',
    problem:
      'Gas output from a new shale well often falls sharply in its first years. Producers must keep bringing wells online to sustain supply.',
    steps: [
      [
        'US shale fields',
        'Wells tap gas trapped in shale. A network of pipes mixes it with gas from other fields and carries it to the Gulf Coast.',
      ],
      [
        'Gulf Coast to the Baltic',
        'Cooling gas to about −162°C turns it into liquid and shrinks its volume about 600 times. One November 2026 cargo took 22 days to sail from Louisiana to Poland.',
      ],
      [
        'Świnoujście to Warsaw',
        `The terminal warms LNG back into gas and feeds it into the grid. LNG from all countries made up ${pct(lng)} of Poland’s gas imports in January to October 2026. The US is one supplier.`,
      ],
    ],
  },
  {
    name: 'Norway',
    icon: Route,
    color: '#5eddb6',
    use: 'Baltic Pipe & crude oil',
    risk: 'A shared pipeline',
    problem:
      'Maintenance or an outage in one part of the route can restrict deliveries. Stored gas and LNG cargoes help cover the gap.',
    steps: [
      ['Norwegian shelf', 'Offshore wells feed gas into subsea pipelines in the North Sea.'],
      [
        'Through Denmark',
        `Baltic Pipe carries gas across Denmark and under the Baltic to Poland. Denmark accounts for ${pct(denmark)} of reported gas imports by volume in January to October 2026. The entry country does not identify the field.`,
      ],
      [
        'Two paths into Poland',
        `The gas network feeds Warsaw’s boilers. Separately, tankers carry Norwegian crude to refineries. Norway supplied ${pct(norway)} of crude imports in January to August 2026.`,
      ],
    ],
  },
  {
    name: 'Saudi Arabia',
    icon: Droplet,
    color: home[2]!.color,
    use: 'Crude oil by tanker',
    risk: 'The Strait of Hormuz',
    problem:
      'A closure can trap tankers in the Persian Gulf and drive up prices worldwide. The East–West pipeline to Yanbu bypasses Hormuz, but it has limited capacity.',
    steps: [
      [
        'Saudi oil fields',
        `Saudi Arabia supplied ${pct(saudi)} of Poland’s crude imports by weight in January to August 2026, the largest share.`,
      ],
      [
        'A route around Hormuz',
        'The map shows one possible route. Oil crosses Saudi Arabia by pipeline to Yanbu on the Red Sea. A tanker sails through Suez, the Mediterranean and the Danish straits.',
      ],
      [
        'Gdańsk to the fuel tank',
        'Refineries separate and process crude into petrol and other products. Petrol from different sources mixes before it reaches the pump in Warsaw.',
      ],
    ],
  },
];
export const sources = [
  ['Eurostat · Net electricity generation', power.url],
  ['Eurostat · Natural gas imports', gas.url],
  ['Eurostat · Crude oil imports', oil.url],
  ['Open-Meteo · Warsaw daily weather', weather.url],
  [
    'UK energy statistics · Fuel calorific values',
    'https://www.gov.uk/government/statistics/dukes-calorific-values',
  ],
  [
    'Polish Ministry of Energy · Gas supplies',
    'https://www.gov.pl/web/energia/mit-3-gaz-z-rosji-nadal-jest-glownym-zrodlem-dostaw-do-polski',
  ],
  [
    'GAZ-SYSTEM · Transport routes',
    'https://www.gaz-system.pl/en/gas-market/benefitting-from-transport-routes-across-poland.html',
  ],
  [
    'ORLEN · November 2026 LNG voyage',
    'https://www.orlen.pl/pl/o-firmie/media/komunikaty-prasowe/biezace/2026/listopad-2026/orlen-odbiera-pierwsza-dostawe-lng-z-plaquemines-wiecej-gazu-z-usa-dla-polski-i-regionu',
  ],
  ['PERN · Crude oil transport', 'https://www.pern.pl/uslugi/ropa/transport-ropy-naftowej/'],
  ['EIA · Liquefying gas', 'https://www.eia.gov/energyexplained/natural-gas/liquefied-natural-gas.php'],
  ['EIA · Shale production decline', 'https://www.eia.gov/TodayinEnergy/detail.php?id=66564'],
  [
    'EIA · Oil shipments and Hormuz',
    'https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints',
  ],
  [
    'Society of Polish Economists · Coal costs',
    'https://tep.org.pl/ile-kosztuje-gornictwo-weglowe-w-polsce-tog-12-2026/',
  ],
  ['Natural Earth · Map geography', 'https://www.naturalearthdata.com/'],
];
export { weather };
