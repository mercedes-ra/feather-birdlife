# Birds and Air Traffic | India strike analysis

## What the prototype contributes

Birds and Air Traffic gives ecologists and airport teams two traceable views for designing a local study. The Wadden Sea view shows how birds respond to overflights using published tracking records and modelled energetic costs. The India view compares confirmed bird-strike reports and shows the aircraft-movement denominator wherever it was verified. The two views retain their locations, timescales, sources and units.

The contribution is the working Green Management Programme demonstrator and its study design. It packages two distinct outcomes for review in one place and reproduces the India movement-adjusted comparisons from official tables. The current data do not link Dutch disturbance to Indian strike counts. The prototype does not estimate operational risk in real time or validate the approach at an Indian airport.

## Study question and evidence

Do confirmed strike counts and rates per reported aircraft movement tell the same year-to-year story at major Indian airports?

| Evidence | Unit and coverage | Source |
|---|---|---|
| Indian national bird hits | 5 full calendar years, 2021–2025 | Ministry of Civil Aviation, Lok Sabha Q. 2267, 12 February 2026, [annexure](https://sansad.in/getFile/loksabhaquestions/annex/187/AU2267_gxXvQg.pdf?source=pqals#page=3) |
| Bird hits at major Indian airports | 50 airport-years, 2020–2024, and 10 January–June 2025 airport records | Ministry of Civil Aviation, Rajya Sabha Q. 48, 21 July 2025, [Annexure A](https://sansad.in/getFile/annex/268/AU48_SBZk46.pdf?source=pqars#page=3) |
| Traffic denominator | 5 national calendar years (2021–2025), 40 airport-years (2021–2024) and 10 January–June 2025 airport observations | [AAI Traffic News](https://www.aai.aero/en/business-opportunities/aai-traffic-news), Annexure II-C |
| Dutch bird response | 28,565 source rows across nine aircraft-activity and window strata. Birds and aircraft IDs can recur. | [Van der Kolk et al., 2020](https://doi.org/10.1111/1365-2664.13742) · [Dryad](https://doi.org/10.5061/dryad.wh70rxwkd) |
| Indian bird ecology | Published ecological point counts at seven civil airfields. The researchers recorded 137 bird species across those sites. | [Ashiq et al., 2025](https://doi.org/10.18520/cs/v129/i5/434-447#page=1) |

The national totals are independent of the selected-airport table. The national 2025 total is full-year. Each airport's 2025 value covers January–June only. No full-year airport estimates are extrapolated from half-year data.

## Traffic matching and calculations

1. Use the confirmed bird-hit counts in the Ministry's annexure. Standardize the airport names with IATA codes. Match Bengaluru to BIAL and Hyderabad to GHIAL. The secondary airfields HAL and Begumpet are outside those rows.
2. Use the AAI Annexure II-C total domestic-plus-international aircraft movements. Derive January–March by subtracting the preceding April–December cumulative value from the April–March total. Add April–December for a full calendar year, or April–June for the half-year.
3. Compute `10,000 × confirmed reports ÷ AAI movements`. Compare full years with full years. Airport movement totals for 2020 remain unverified and are left blank. Full-year national counts do not establish airport breakdowns for all of 2025.
4. Cross-check December 2022 and December 2023 cumulative airport values against their subsequent-year comparative columns. Cross-check March 2024 cumulative values against March 2025's prior-year figures and December 2024 national values against December 2025's preceding-year column. The later AAI release revises the April–December 2021 national total by 15 movements, from 1,266,925 to 1,266,940. We retain the later figure, which leaves the displayed rates unchanged at two decimal places. The published inputs, exact sources and period recipes are in the [machine-readable evidence](India_Strike_Evidence.json).

AAI movements are a traffic exposure proxy. The available Ministry aggregate gives no event-level breakdown to establish identical operational coverage or assess changes in report completeness. The figures are reported rates relative to AAI traffic, and are unsuitable for causal inference or airport safety rankings.

## Initial descriptive findings

- **National:** 775, 1,131, 1,371, 1,278 and 1,782 confirmed reports for 2021 to 2025, respectively. From 2024 to 2025, confirmed reports increased 39.4% and the AAI movement denominator increased from 2,831,656 to 2,917,225. The resulting reported rate increased from 4.51 to 6.11 per 10,000 movements (35.3% using unrounded values).
- **Ten-airport sample:** 709 confirmed reports in 2023 and 609 in 2024. Both years cover the same ten airports. This is the selected sample, not the national total.
- **Chennai:** 42 reports over 146,009 AAI movements in 2023 and 43 over 151,814 in 2024. The rate comparison is **2.88 to 2.83 per 10,000**.
- **Bengaluru:** 85 to 88 reports, alongside a rate comparison of **3.48 to 3.34 per 10,000**. The Chennai and Bengaluru direction reversals illustrate why counts require context. The small rate changes are descriptive.
- **Aggregation:** The source files contain neither strike timestamps and species at the airport-year level nor matched habitat covariates. We did not infer local seasonality, species-specific probability, effectiveness of deterrents or a causal link between overflight disturbance and collision.

## Prior work and appropriate novelty

| Relevant prior work | Relevance to this demonstrator |
|---|---|
| [Van der Kolk et al. (2020)](https://doi.org/10.1111/1365-2664.13742) | Established the Dutch distance–response models and energy rasters that OpenAeroBio visualizes. |
| [Ashiq et al. (2025)](https://doi.org/10.18520/cs/v129/i5/434-447#page=1) | Demonstrated bird-community surveys and species hazard characterization at Indian civil airfields. |
| [Blackwell et al., *Avian responses to aircraft in an airport environment*](https://doi.org/10.1002/jwmg.21650) | Documents airport bird responses to aircraft and connects those responses to the safety question. |
| [Nilsson et al., *Bird strikes at commercial airports explained by citizen science and weather radar data*](https://doi.org/10.1111/1365-2664.13971) | Prior research relates ecological and aeronautical records. The idea of applying ecological observations to strike safety is established. |

Suggested wording for AICAP: **“A Green Management Programme prototype that places published shorebird disturbance and movement-adjusted Indian strike reporting in one traceable workflow for designing a joint aviation-safety and conservation pilot.”**

## Next data sources and research direction

**Start with Chennai if an airport partner is interested.** It already has a matched reporting baseline in the explorer. Madurai is another candidate if a partner can provide local records. Neither site is a confirmed deployment.

1. **Airport incident-level data first.** Request de-identified records with date or time band, flight phase, species or family if known, flock size, damage and effect on flight. Request same-site, same-period domestic and international movements and ask what aircraft operations the reports cover. This would allow analysis by season and flight phase without inferring those patterns from annual counts.
2. **Local bird observations.** Rajesh’s bird-walk experience can inform species identification and survey design. Existing [eBird Basic Dataset and sampling-event files](https://support.ebird.org/en/support/solutions/articles/48000838205-download-ebird-data) can help identify candidates for observation. Use complete checklists and effort fields and document access bias. Plan repeatable local counts to record duration, habitat, group size, behaviour and responses to aircraft. Track overflight responses even when there is no collision, and retain unidentified entries.
3. **External benchmark.** The [FAA Wildlife Strike Database](https://www.faa.gov/airports/airport_safety/wildlife) can test repeatable summaries by flight phase, species and effect on flight. Keep U.S. and Indian analyses in their respective reporting systems. FAA records cannot supply missing Indian bird or flight measurements.

[ICAO Asia-Pacific wildlife hazard and strike-reporting materials](https://www.icao.int/APAC/apac-electronic-documents) and the Ministry’s discussion of airport Wildlife Hazard Management Plans are useful context. The submitted news clippings motivated the safety angle. They were not used as study records, and the film makes no accident-causation claim.
