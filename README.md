# FEATHER

**Flight Exposure Assessment and Tracking for Habitat and Ecological Resilience**  
Green Management Programme · The American College, Madurai

FEATHER is a functional research prototype for airport wildlife teams, ecologists and university field teams. It connects published aviation evidence to local monitoring design. The initial workspace covers six Tamil Nadu airports. The earlier India and Wadden Sea explorers provide broader context and can still be opened directly.

## Use the workspace

Open [feather.html](feather.html) in a current browser. The selected airport persists as you move between the seven modules in the same page. The application assets and data work offline. Source links require internet access.

| Module | What you can do |
| --- | --- |
| Insights | Compare confirmed reports, aircraft movements and reports per 10,000 movements where matched figures are available. The wider India explorer has additional years and airports. |
| Map | Select airports on a Natural Earth basemap. Open the full Dutch disturbance explorer for published energy surfaces and descriptive response charts. |
| Sim | Select an aircraft activity, adjust a screening threshold, and inspect an individual cell by clicking the map or using the arrow keys. Switch layers to compare the selected location, or jump to the peak for the current layer. |
| Track | Log site, time, effort, species, count, behaviour and observed aircraft activity, including pass time and known altitude. Export the selected airport to CSV or use an all-airport JSON backup to move between devices. |
| Audit | Review the inputs used in the analysis, locate the source PDFs and see what a local study would still need. |
| Brief | Download a shareable HTML report of the chosen airport or use the browser’s print dialog to save it as PDF. |

The field log starts empty. Records are user-supplied and kept in browser storage. Save a JSON backup before moving to another browser or device, reopening a different copy of the folder or clearing browser data. The app provides a session-only fallback when a browser prevents local storage. Use public site names or codes and avoid including participant contact details, sensitive bird locations or restricted operational information.

## Research basis and checks

### Tamil Nadu aviation reporting

FEATHER reconstructs domestic plus international aircraft movements for calendar years 2024 and 2025 at the six airports below. The extraction takes the April–March total, subtracts the preceding April–December cumulative value to isolate January–March, and adds April–December of the target year. Audit links each input to its original [AAI Annexure II-C](https://www.aai.aero/en/business-opportunities/aai-traffic-news) page. Salem uses the April–December 2023 comparison as published in the December 2024 annex.

| Airport | 2024 movements | 2025 movements |
| --- | ---: | ---: |
| Chennai | 151,814 | 161,838 |
| Coimbatore | 20,453 | 23,161 |
| Tiruchirappalli | 16,919 | 19,217 |
| Madurai | 12,739 | 14,088 |
| Thoothukudi | 3,526 | 4,336 |
| Salem | 2,418 | 2,520 |

Of these six airports, Chennai appears in the [Ministry’s ten-airport panel](https://sansad.in/getFile/annex/268/AU48_SBZk46.pdf?source=pqars#page=3) used here. Chennai’s 2023 and 2024 reports were 42 and 43 over 146,009 and 151,814 movements, respectively. That is 2.88 and 2.83 reports per 10,000 movements. The published Chennai count for 2025 ends in June and is excluded from full-year rate comparisons. The other five airports have no comparable strike count in this panel. This is a comparison of reporting rates, with AAI traffic as the exposure proxy. It cannot establish changes in local bird abundance, disturbance or operational risk.

[Detailed India methods](output/India_Strike_Methods.md) · [Machine-readable India evidence](output/India_Strike_Evidence.json)

### Wadden Sea disturbance evidence

Van der Kolk and colleagues modelled disturbance of Eurasian oystercatchers using matched bird and aircraft data. FEATHER applies a user-selected cutoff to the 9,900 cells in the deposited study-area raster. A cell meets the threshold when its original layer value is greater than or equal to the cutoff. At 0.10% DEE in the cumulative layer, 1,139 cells meet the cutoff. At 0.05% DEE in the civil-only layer, 25 cells meet it. Shares use all 9,900 deposited study-area cells as the denominator. The values express additional daily energy expenditure as a percentage of the source study’s assumed 700 kJ daily budget for a representative bird. The threshold is a screening parameter. The explorer applies no traffic growth multiplier and makes no inference about disturbance at Indian airports.

The release contains 28,565 paired measurements across nine aircraft-activity and window strata. Omitting the 900 civil 96-second rows yields 27,665. Source bird IDs, activity IDs and pairs recur. Audit results distinguish matches by bird–aircraft pair and by exact timestamp. These totals are row counts. Use the detailed audit for stratum-specific denominators and limitations.

[Original Wadden Sea study](https://doi.org/10.1111/1365-2664.13742) · [Dryad source data](https://doi.org/10.5061/dryad.wh70rxwkd) · [Data-flow and DEE audit](output/Data_Audit_and_Sources.md)

The supplied [aircraft reference sheet](assets/feather-aircraft-reference.png) and [oystercatcher pose sheet](assets/feather-oystercatcher-reference.png) are available as transparent PNGs for the film. FEATHER also uses them in Sim to identify the study species and aircraft categories.

### Map provenance and reproducibility

The Tamil Nadu map uses [Natural Earth Admin 1 boundaries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/) and [OurAirports reference locations](https://github.com/davidmegginson/ourairports-data). Markers show airport reference points at regional map scale. Aircraft trajectories, local habitats and bird monitoring locations are outside the available map layers.

The browser-ready Tamil Nadu bundle in `assets/tamil-nadu.js` includes the values, map geometries, source pages and calculation inputs. To rebuild it with the provided AAI PDFs, install PyMuPDF and pyshp. Obtain the Natural Earth 10m Admin 1 shapefile ZIP and OurAirports `airports.csv`, then run:

```sh
python3 prepare_feather.py /path/to/ne_10m_admin_1_states_provinces.zip /path/to/airports.csv
```

The earlier evidence bundle can be rebuilt with `prepare_india.py` from the AAI PDFs and with `prepare.py` from the archived Dryad CSVs and Natural Earth land file. The original Dryad interaction-table and raster audits are in `output/`.

## Proposed Madurai pilot

The initial question is whether the Green Management Programme can collect consistent point-count observations that would be usable in a future matched study. M. Rajesh’s bird-walk and conservation experience can inform species identification, site selection and volunteer training. A small feasibility run could cover three to five approved locations. Repeat a fixed observation duration and a comparable set of time bands. Retain zero-detection visits and flag unidentified species. Log aircraft as observed, none observed or unrecorded. The units in Track are observation rows. Group rows from one visit by airport, site, date and start time before summarising survey effort.

Check form completion, agreement on species and counts for paired observers if available, agreement between exported and captured records, and time needed to create a monitoring brief. Report these as feasibility measures. A local exposure or disturbance study would additionally need time-matched aircraft events, agreed exposure measures, control observations and a design that accounts for repeated sites, birds or events as appropriate. A strike reporting study would also need comparable incident records and movement denominators. The Green Management Programme prototype has no field-tested outcome, airport deployment or commercial traction to report.
