# Energy sources

[Open Day 13 of Advent of AI Slop](https://jakozaur.github.io/advent-of-slop-13-energy-sources/)

Explore one Warsaw household, zoom out to the Polish electricity mix, then follow gas and oil routes around the world. Select a marker or a row for details. **Adjust estimates** changes the heating and driving model for this visit.

The household supplied the annual electricity figure (2,000 kWh) and driving distance (20,000 km). The default hybrid uses an assumed 4.5 L/100 km at approximately 8.8 kWh/L. The boiler model uses 3,373.3 heating degree days below 18°C, an assumed 120 W/°C heat loss, 1,800 kWh of useful hot water demand and 90% efficiency. These give about 12,800 kWh of gas and 7,920 kWh of petrol. Energy totals count fuel before conversion and electricity at the meter.

## Sources

- Eurostat monthly data for Poland from January 2026, downloaded on 14 December. [Net generation through September](https://ec.europa.eu/eurostat/databrowser/view/nrg_cb_pem/default/table?lang=en) uses GWh, [crude imports through August](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_oilm/default/table?lang=en) use thousand tonnes, and [gas imports through October](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gasm/default/table?lang=en) use million cubic metres. The site divides period totals to calculate shares. Power uses the national average as a proxy for Warsaw. Map lines are illustrative. A gas entry point can differ from its origin.
- [Open-Meteo historical weather](https://open-meteo.com/en/docs/historical-weather-api) for Warsaw, December 2025 through November 2026. [UK fuel calorific values](https://www.gov.uk/government/statistics/dukes-calorific-values) provide context for the rounded petrol conversion.
- [Polish Ministry of Energy](https://www.gov.pl/web/energia/mit-3-gaz-z-rosji-nadal-jest-glownym-zrodlem-dostaw-do-polski), [GAZ-SYSTEM](https://www.gaz-system.pl/en/gas-market/benefitting-from-transport-routes-across-poland.html), [ORLEN’s November 2026 LNG shipment](https://www.orlen.pl/pl/o-firmie/media/komunikaty-prasowe/biezace/2026/listopad-2026/orlen-odbiera-pierwsza-dostawe-lng-z-plaquemines-wiecej-gazu-z-usa-dla-polski-i-regionu) and [PERN’s oil network](https://www.pern.pl/uslugi/ropa/transport-ropy-naftowej/).
- US EIA on [LNG](https://www.eia.gov/energyexplained/natural-gas/liquefied-natural-gas.php), [well decline](https://www.eia.gov/TodayinEnergy/detail.php?id=66564) and [Hormuz bypasses](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints). [Society of Polish Economists on coal costs](https://tep.org.pl/ile-kosztuje-gornictwo-weglowe-w-polsce-tog-12-2026/).
- [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas), [D3 Geo](https://d3js.org/d3-geo), [Lucide](https://lucide.dev/) and [Manrope](https://fontsource.org/fonts/manrope).

## How it was made

Codex in T3 Code, running GPT-6.3 Astra, built this static TypeScript and Vite page. At the documentation checkpoint the session reported 2,035,945 tokens including 1,871,872 cached input and 21,235 output tokens. This counts repeated context and excludes image generation and final publishing checks. The built-in image generator illustrated the apartment. The share image is a screenshot of the running page.

Run `pnpm install`, then `pnpm dev` or `pnpm build`. The app serves its own data and assets. To regenerate the source files, run `node scripts/data.mjs` and `node scripts/maps.mjs`. Eurostat may revise historical figures.
