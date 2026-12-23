# Data behind the live model and the globe

Built by `tools/build-model-data.py`. Grids are 389 x 932 cells of 30 arc-seconds (about 1 km), row by row from the north-west corner, gzipped.

| File | Content | Source (file name the script expects) | Licence |
|---|---|---|---|
| `mwi-pop.bin.gz` | People per cell, uint16; 65535 = outside Malawi | WorldPop 2020, 1 km aggregated, Malawi (`pop.tif`) | CC BY 4.0 |
| `mwi-dots.bin.gz` | Dot positions, one per 2,500 people, uint16 x, y in 1/64 cell | Derived from WorldPop | CC BY 4.0 |
| `mwi-motor.bin.gz`, `mwi-walk.bin.gz` | Friction in minutes per metre, log-scaled uint8 | Malaria Atlas Project, 2020 friction surfaces, Weiss et al. 2020 (`fr_Motorized.tif`, `fr_Walking_Only.tif`) | CC BY 4.0 |
| `mwi.json` | Grid description; 26 central and district hospitals (`facilities`); 20 mission, community and rural hospitals (`more`) | OpenStreetMap via Overpass, 23 December 2026 (`hosp.json`, `h2.json`) | ODbL |
| `world-110m.json` | Country boundaries | world-atlas 2.0.2, Natural Earth (`world.json`) | Public domain |
| `cities.json` | Longitude, latitude, population in millions; cities above 250,000 | Natural Earth 5.1.2, 50m populated places (`ne_places.json`) | Public domain |

Known gap: the district hospitals in Nsanje and Phalombe are not tagged as hospitals in OpenStreetMap, so they are missing here. The page says so.
