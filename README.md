# Energy sources

[Open Day 13 of Advent of AI Slop](https://jakozaur.github.io/advent-of-slop-13-energy-sources/)

Explore our family’s third-floor apartment, car and flights from Warsaw, zoom out to the Polish electricity mix, then follow gas, petrol and aviation routes around the world. Select a marker or a row for details. The address bar tracks the current page, fuel, open details and any changes under **Adjust estimates**. For example, append `#world/petrol` to open the oil routes directly. The same fragments work in the offline HTML file. Back and Forward move through the views and fuel choices.

The household supplied the annual electricity figure (2,000 kWh) and driving distance (20,000 km). The default hybrid uses an assumed 4.5 L/100 km at approximately 8.8 kWh/L. The boiler model uses 3,373.3 heating degree days below 18°C, an assumed 120 W/°C heat loss, 1,800 kWh of useful hot water demand and 90% efficiency. This gives about 14,800 kWh for the apartment (including 12,800 kWh of gas) and 7,920 kWh of petrol for the car. We exclude shared building services, other travel and the energy used to make goods and food. Energy totals count fuel before conversion and electricity at the meter.

## Aviation

Open `#world/aviation` to see flights and fuel values. Adjust estimates changes the number of return trips on each route. Multiply combined passenger-km per return trip by the number of trips. Apply [EASA’s 2023 fleet average](https://www.easa.europa.eu/sites/default/files/eaer-downloads/EASA_EAER_2025_Book_v4.pdf#page=16) of 3.3 L per 100 passenger-km and 9.44 kWh/L from [NREL’s approximate 34 MJ/L](https://docs.nlr.gov/docs/fy24osti/90186.pdf#page=4) divided by 3.6.

- The European family holiday uses a combined 15,786 passenger-km per return trip, or 4,917.65 kWh. The map marker represents a region.
- Warsaw to San Francisco assumes 9,447 km each way from the family estimate. Two returns give 11,771.72 kWh. [Great Circle Mapper](https://www.greatcirclemapper.net/route/WAW-SFO) gives 9,443 km, about 5 kWh less across those trips.

Rounding each route gives 16,690 kWh of aviation, about 42% of 39,410 kWh. That puts our average near 4,500 W. Actual aircraft, connections, routing and refuelling vary. We allocate half the fuel to each end of the journey. Crude origin is unknown, so Polish import shares only apply to the gas and road fuel estimates.

We price both legs using unrounded fuel volume (1,767.942 L), divided by 3.785411784 L per US gallon. The EIA US Gulf Coast kerosene jet fuel benchmark was [2.114 USD per gallon in 2025](https://fred.stlouisfed.org/series/AJFUELUSGULF) and [3.79925 USD in November 2026](https://www.eia.gov/dnav/pet/hist/EER_EPJK_PF4_RGC_DPGD.htm) averaged across 20 published trading days. NBP rates below give a wholesale estimate excluding airline operating costs and airport charges.

## Sources

- Eurostat monthly data for Poland from January 2026, downloaded on 14 December. [Net generation through September](https://ec.europa.eu/eurostat/databrowser/view/nrg_cb_pem/default/table?lang=en) uses GWh, [crude imports through August](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_oilm/default/table?lang=en) use thousand tonnes, and [gas imports through October](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gasm/default/table?lang=en) use million cubic metres. The site divides period totals to calculate shares. Power uses the national average as a proxy for Warsaw. Map lines are illustrative. A gas entry point can differ from its origin.
- [Fraunhofer ISE Energy-Charts](https://api.energy-charts.info/public_power?country=pl&start=2026-01-01&end=2026-09-30) supplies the hard coal and lignite ratio. We integrate public net output at 15-minute intervals for January through September, then apply those proportions to Eurostat’s broader coal and manufactured gases category. The two estimates preserve its combined share. “Other” includes combustible renewables, hydro and the remaining fuels. [EIA on mining and transport](https://www.eia.gov/energyexplained/coal/mining-and-transportation.php).
- [Open-Meteo historical weather](https://open-meteo.com/en/docs/historical-weather-api) for Warsaw, December 2025 through November 2026. [UK fuel calorific values](https://www.gov.uk/government/statistics/dukes-calorific-values) provide context for the rounded petrol conversion.
- [Polish Ministry of Energy](https://www.gov.pl/web/energia/mit-3-gaz-z-rosji-nadal-jest-glownym-zrodlem-dostaw-do-polski), [GAZ-SYSTEM](https://www.gaz-system.pl/en/gas-market/benefitting-from-transport-routes-across-poland.html), [ORLEN’s November 2026 LNG shipment](https://www.orlen.pl/pl/o-firmie/media/komunikaty-prasowe/biezace/2026/listopad-2026/orlen-odbiera-pierwsza-dostawe-lng-z-plaquemines-wiecej-gazu-z-usa-dla-polski-i-regionu) and [PERN’s oil network](https://www.pern.pl/uslugi/ropa/transport-ropy-naftowej/).
- US EIA on [LNG](https://www.eia.gov/energyexplained/natural-gas/liquefied-natural-gas.php), [well decline](https://www.eia.gov/TodayinEnergy/detail.php?id=66564) and [Hormuz bypasses](https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints). [Society of Polish Economists on coal costs](https://tep.org.pl/ile-kosztuje-gornictwo-weglowe-w-polsce-tog-12-2026/).
- [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas), [D3 Geo](https://d3js.org/d3-geo), [Lucide](https://lucide.dev/) and [Manrope](https://fontsource.org/fonts/manrope).

## How it was made

Codex in T3 Code, running GPT-6.3 Astra, built this static TypeScript and Vite page. Through the local revision checkpoint the session reported 22,116,470 tokens including 21,693,952 cached input and 68,125 output tokens. This counts repeated context and excludes image generation and final publishing checks. The built-in image generator illustrated the apartment and revised it to show the car at street level. The share image is a screenshot of the running page. The [favicon](./public/favicon.svg) uses the same [Lucide lightning bolt](https://lucide.dev/icons/zap) and colours as the header.

Run `pnpm install`, then `pnpm dev` or `pnpm build`. The app serves its own data and assets. To regenerate the source files, run `node scripts/data.mjs` and `node scripts/maps.mjs`. Eurostat may revise historical figures.

## The local revision

The family power readout averages electricity, gas, petrol and aviation over 8,760 hours. For a rough public infrastructure allowance, we compare Polish water and waste services, health and social care, and education ([Eurostat services](https://ec.europa.eu/eurostat/databrowser/view/nrg_d_serq_n/default/table?lang=en), 2024, NACE E, Q and P, non-overlapping fuel groups in TJ NCV) with [residential energy](https://ec.europa.eu/eurostat/databrowser/view/nrg_bal_c/default/table?lang=en) in the same year. The ratio applies to apartment energy only. The percentage shown uses the family total including driving and flights as its denominator. It is an illustrative allocation across users of these services.

For the World view, the calculation holds annual energy use constant when comparing prices. Domestic gas coverage comes from ORLEN. Danish entries estimate the Norwegian route. US LNG exports serve as an approximate measure of American deliveries. Gas origins compare 2025 with January through September 2026. Oil origins compare 2025 with January through August 2026. Gas and crude market values are separate from the household tariff and tax-inclusive pump estimates. The latter use weekly Polish prices from the European Commission (EUR per 1,000 litres divided by EUR per PLN) and a day-weighted residential tariff. Distribution and fixed fees are excluded.

- [Eurostat · Gas entries, 2025 and 2026](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_gasm/default/table?lang=en)
- [Eurostat · Crude imports, 2025 and 2026](https://ec.europa.eu/eurostat/databrowser/view/nrg_ti_oilm/default/table?lang=en)
- [Eurostat · Domestic crude production](https://ec.europa.eu/eurostat/databrowser/view/nrg_cb_oilm/default/table?lang=en)
- [ORLEN · Domestic gas share](https://www.orlen.pl/pl/o-firmie/co-robimy/polskie-aktywa-upstream/zespol-oddzialow-upstream-polska)
- [EIA · US LNG sent to Poland](https://www.eia.gov/dnav/ng/hist/ngm_epg0_eng_nus-npl_mmcfm.htm)
- [TGE · 2025 gas market](https://tge.pl/pub/TGE/komunikaty/2026/01/2026.01.07_podsumowanie%20dzialalnosci%20tge%20w%202025%20roku.pdf)
- [TGE · November 2026 gas market](https://tge.pl/pub/TGE/files/statystyki/raporty_miesieczne/RAPORT_2026_11.pdf#page=17)
- [EIA via FRED · Annual Brent](https://fred.stlouisfed.org/series/ACOILBRENTEU)
- [EIA · Monthly Brent](https://www.eia.gov/dnav/pet/hist/rbrtem.htm)
- [EIA · Energy conversions](https://www.eia.gov/totalenergy/conversion/factors/)
- [NBP · USD in 2025](https://api.nbp.pl/api/exchangerates/rates/a/usd/2025-01-01/2025-12-31/?format=json)
- [NBP · USD in November 2026](https://api.nbp.pl/api/exchangerates/rates/a/usd/2026-11-01/2026-11-30/?format=json)
- [URE · 2025 residential tariffs](https://www.ure.gov.pl/pl/urzad/informacje-ogolne/aktualnosci/12680%2CRynek-gazu-Prezes-URE-zatwierdzil-nowa-taryfe-na-sprzedaz-gazu-dla-PGNiG-Obrot-D.html)
- [URE · 2026 residential tariff](https://ure.gov.pl/pl/urzad/informacje-ogolne/aktualnosci/13313%2CRynek-gazu-Taryfa-myORLEN-przedluzona-do-konca-roku.html)
- [myORLEN · Household gas prices](https://myorlen.pl/dla-domu/oferta/gaz/)
- [European Commission · Weekly Oil Bulletin](https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en)

<details>
<summary>Third-floor illustration prompt for the built-in image generator</summary>

Edit the supplied original illustrated diorama for a website. Preserve the gorgeous warm golden-lit cozy cutaway apartment, detailed furnishings, blue hour atmosphere, snow, and style. Change the elevation. We must clearly see that this is a THIRD-FLOOR APARTMENT over a city street in Warsaw, Poland. The red unbranded hybrid car is parked far BELOW it on the snowy street by the entrance to the building. A single isolated, cohesive isometric dollhouse illustration with ample detail, landscape 3:2 composition. Show the top, brightest level as the open cutaway apartment, visually dominant in the upper two thirds, with the gold floor lamp on the left by the orange sofa and tall window with Warsaw skyline, kitchen and dining table in the middle, bathroom on the far right with the white wall-mounted gas boiler clearly visible. Change the gas stovetop to a black electric induction cooktop. Below the exposed floor of this apartment, show a condensed beautiful dark blue city apartment building exterior facade with three clearly distinct levels UNDERNEATH the apartment: a row of second floor windows, a row of first floor windows, and a ground floor row with a shared entrance door, at street level. Show only the exterior of those three lower floors. Compress these lower levels vertically so they occupy only the lower third, slightly dimmer and smaller in perspective, keep focus on the furnished top floor. The front right of the base has the same street lamp and red car at street level. Absolutely no car, pavement or outdoor steps on the apartment level. Keep the whole scene in frame, wide near frontal isometric view, the diorama fills the frame with a narrow margin. No text, labels, numbers, icons, people or logos. Isolated silhouette on fully transparent background.

</details>

<details>
<summary>Airplane prompt for the built-in image generator</summary>

One isolated small commercial passenger jet illustration for an interactive miniature Warsaw apartment diorama. Wide landscape canvas, full jet from nose to tail with slim transparent margins. Plane faces RIGHT, ascending very gently, side profile with a slight view of the underside and two engines, gear up. Elegant white fuselage with teal and mint accents on tail and wingtips, tiny glowing golden window row. Blue hour cool shadows, golden highlights, softly detailed painterly miniature isometric strategy game icon. Clean recognizable realistic silhouette at small size. Transparent background. No text, logo, clouds, contrails, ground, borders or other elements.

The transparent output was compressed to [WebP](./src/plane.webp) for the Home marker.

</details>
