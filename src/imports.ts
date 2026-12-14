import { flightLitres, boiler, litres, petrol, total, sum } from './data';

// National supply proxies. Gas entries via Denmark approximate the Norwegian route.
// US export dates can precede arrival by several weeks. Keep both series through Sep.
function gasMix(all: number, viaDenmark: number, usMMcf: number[]) {
  return { norway: viaDenmark / all, us: (sum(usMMcf) * 0.02831685) / all };
}
function oilMix(all: number, domestic: number, saudi: number, norway: number) {
  return { imported: all / (all + domestic), saudi: saudi / all, norway: norway / all };
}
export const baseline = {
  gas: gasMix(
    24712.081,
    8660.402,
    [25138, 13702, 21292, 25452, 21482, 10808, 21201, 18397, 10929, 24465, 14828, 21747],
  ),
  oil: oilMix(25194.388, 823.674, 11939.186, 8340.836),
};
export const latest = {
  gas: gasMix(18216.566, 5943.057, [23309, 23459, 14663, 22609, 23801, 21100, 15419, 24533, 10652]),
  oil: oilMix(15447.182, 532.253, 7306.188, 6209.581),
};
export const gasImported = 0.8; // ORLEN puts Polish production at about 20% of demand.
export const importedGas = () => boiler() * gasImported;
export const importedOil = () => petrol() * latest.oil.imported;
export const importedShare = () => (importedGas() + importedOil()) / total();
export const money = (pln: number) => Math.round(pln).toLocaleString('en-US') + ' zł';
export const periods = [
  {
    label: '2025 avg',
    spot: 185.77,
    brent: 69.14,
    jetSpot: 2.114,
    fx: 3.758788,
    gasRetail: ((239.65 * 181 + 204.26 * 184) / 365) * 1.23,
    pump: 5.944193,
  },
  {
    label: 'Nov 2026',
    spot: 412.12,
    brent: 95.66,
    jetSpot: 3.79925,
    fx: 4.00127,
    gasRetail: 197.29 * 1.23,
    pump: 5.998834,
  },
];
// Reprice the same annual quantities to isolate price changes.
export function costs() {
  return periods.map((p) => {
    const gas = (importedGas() / 1000) * p.spot;
    const oil = (importedOil() / 1700) * p.brent * p.fx;
    const heat = (boiler() / 1000) * p.gasRetail;
    const car = litres() * p.pump;
    // US Gulf Coast kerosene jet fuel, USD per US gallon, for both legs.
    const jet = (flightLitres() / 3.785411784) * p.jetSpot * p.fx;
    return { ...p, gas, oil, jet, market: gas + oil, heat, car, retail: heat + car };
  });
}
export const flightReferences = [
  [
    'EASA · Fuel per passenger-km, 2023',
    'https://www.easa.europa.eu/sites/default/files/eaer-downloads/EASA_EAER_2025_Book_v4.pdf#page=16',
  ],
  ['NREL · Jet fuel energy density', 'https://docs.nlr.gov/docs/fy24osti/90186.pdf#page=4'],
  ['Great Circle Mapper · Warsaw to San Francisco', 'https://www.greatcirclemapper.net/route/WAW-SFO'],
  ['EIA via FRED · Jet fuel in 2025', 'https://fred.stlouisfed.org/series/AJFUELUSGULF'],
  [
    'EIA · Daily jet fuel prices in November 2026',
    'https://www.eia.gov/dnav/pet/hist/EER_EPJK_PF4_RGC_DPGD.htm',
  ],
];
export const references = [
  [
    'Eurostat · Gas entries, 2025 and 2026',
    'https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gasm/default/table?lang=en',
  ],
  [
    'Eurostat · Crude imports, 2025 and 2026',
    'https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_oilm/default/table?lang=en',
  ],
  [
    'Eurostat · Domestic crude production',
    'https://ec.europa.eu/eurostat/databrowser/view/nrg_cb_oilm/default/table?lang=en',
  ],
  [
    'ORLEN · Domestic gas share',
    'https://www.orlen.pl/pl/o-firmie/co-robimy/polskie-aktywa-upstream/zespol-oddzialow-upstream-polska',
  ],
  ['EIA · US LNG sent to Poland', 'https://www.eia.gov/dnav/ng/hist/ngm_epg0_eng_nus-npl_mmcfm.htm'],
  [
    'TGE · 2025 gas market',
    'https://tge.pl/pub/TGE/komunikaty/2026/01/2026.01.07_podsumowanie%20dzialalnosci%20tge%20w%202025%20roku.pdf',
  ],
  [
    'TGE · November 2026 gas market',
    'https://tge.pl/pub/TGE/files/statystyki/raporty_miesieczne/RAPORT_2026_11.pdf#page=17',
  ],
  ['EIA via FRED · Annual Brent', 'https://fred.stlouisfed.org/series/ACOILBRENTEU'],
  ['EIA · Monthly Brent', 'https://www.eia.gov/dnav/pet/hist/rbrtem.htm'],
  ['EIA · Energy conversions', 'https://www.eia.gov/totalenergy/conversion/factors/'],
  [
    'NBP · USD in 2025',
    'https://api.nbp.pl/api/exchangerates/rates/a/usd/2025-01-01/2025-12-31/?format=json',
  ],
  [
    'NBP · USD in November 2026',
    'https://api.nbp.pl/api/exchangerates/rates/a/usd/2026-11-01/2026-11-30/?format=json',
  ],
  [
    'URE · 2025 residential tariffs',
    'https://www.ure.gov.pl/pl/urzad/informacje-ogolne/aktualnosci/12680%2CRynek-gazu-Prezes-URE-zatwierdzil-nowa-taryfe-na-sprzedaz-gazu-dla-PGNiG-Obrot-D.html',
  ],
  [
    'URE · 2026 residential tariff',
    'https://ure.gov.pl/pl/urzad/informacje-ogolne/aktualnosci/13313%2CRynek-gazu-Taryfa-myORLEN-przedluzona-do-konca-roku.html',
  ],
  ['myORLEN · Household gas prices', 'https://myorlen.pl/dla-domu/oferta/gaz/'],
  [
    'European Commission · Weekly Oil Bulletin',
    'https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en',
  ],
];
