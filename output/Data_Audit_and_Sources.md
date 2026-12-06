# OpenAeroBio data audit and source attribution

## Source and integrity

H.-J. van der Kolk, A. M. Allen, B. J. Ens, K. Oosterbeek, E. Jongejans and M. van de Pol (2020). *Spatiotemporal variation in disturbance impacts derived from simultaneous tracking of aircraft and shorebirds*. Journal of Applied Ecology, 57, 2406–2418. [Article](https://doi.org/10.1111/1365-2664.13742).

The underlying [Dryad release](https://doi.org/10.5061/dryad.wh70rxwkd), version dated 20 August 2020, is CC0. The SHA-256 checksum of every downloaded CSV matches the repository manifest. The map uses [Natural Earth public-domain land geometry](https://www.naturalearthdata.com/about/terms-of-use/), clipped and projected in Dutch RD. European and Indian scene art is illustrative. The pulsing circles in the film identify the Vliehors area. They have no distance, intensity or response interpretation. Neither aircraft trajectories nor a digital roost-location layer are present in the release.

## What one row means

One interaction row is one paired measurement of a bird's displacement during an aircraft activity and in an earlier control period, at the duration named in the source file. An aircraft identifier may describe an overflight or a recorded activity or exercise in the relevant aircraft class. Some birds and aircraft IDs recur, and a bird–aircraft pair can have more than one measurement. The tables are already prepared inputs from the source study. Counts of exclusions before publication cannot be reconstructed from this release.

The [interaction audit](Interaction_Data_Audit.csv) gives available, retained and excluded rows for each response measure. Records require a non-negative finite distance and either a binary source indicator or finite displacement, depending on the chart. All 28,565 rows pass both checks and have both IDs. The previous 27,665 count is exactly the sum after excluding the 900 civil 96-second rows. Neither total is a count of independent encounters. Source timestamps are preserved, including the April 2017 entries present in three military strata. The 700-day label applies to the source energy analysis.

The [overlap audit](Response_Window_Overlap.csv) compares same-class files using bird ID plus aircraft ID, and then adds exact UTC start time as a stricter key. A shared pair signals reuse of the same recorded bird–aircraft combination. An exact start is stronger evidence of shared measurement timing. A change in the start time can still produce overlapping physical windows. These are key intersection counts and do not establish time-window independence. Event ID counts are reported per stratum. Pooling distinct IDs across military activity types would require confirming their namespaces and source grouping.

## What the explorer calculates

- **Flight response proxy.** Within each distance bin, the proportion of source rows for which disturbed displacement exceeds matched control displacement. Each denominator is the number of usable paired measurements in that bin. The paper's fitted flight probability uses a 0.5 null reference and a model transformation. The published 14% is the study's estimate for a small civil aircraft directly overhead at 450 m.
- **Additional displacement.** Mean of disturbed minus control displacement in the selected distance bin, in metres. Negative values are retained. Bin endpoints are lower-inclusive and upper-exclusive. Sparse and empty bins are surfaced by their row counts.
- **Limits.** These summaries retain individual records. There are no independence-based error bars or significance claims. The helicopter distance field uses a target reference because detailed tracks were unavailable. The original source should be consulted before comparing distance distributions across activities.

## What the energy raster means

The source study used distance–response estimates and aircraft presence to estimate extra distance in a representative bird's day. Its conversion uses 8.3 m/s flight speed, 36 J/s flight cost and a 700 kJ daily energy budget for a representative 550 g oystercatcher. In percentage points, the calculation is `100 × extra metres ÷ 8.3 × 36 ÷ 700000`. The 700 kJ denominator is an assumption. The source discusses higher winter expenditure and corresponding smaller percentages at the same additional cost.

The cell value is a landscape model estimate of mean additional daily energy expenditure for a representative bird at that location. Units are percentage points of the assumed daily energy budget. It does not represent a population total, a measured bird-specific value, a bird-density-weighted surface or mortality.

The five study-area activity fields add to the deposited cumulative field. The largest absolute residual across the 9,900 cells is about 6.11 × 10⁻¹⁶ percentage points. The cumulative raster maximum is 0.253965% additional DEE. The paper's 8.5% is a single-day source-study estimate and cannot be recovered from a mean raster. The two values summarize different timescales.

The [raster audit](Raster_Data_Audit.csv) checks unique cell centres, 200 m spacing on both axes, layer coverage and range. Dryad documents the released grids as 200 × 200 m in Dutch RD coordinates. The paper's methods describe a 500 × 500 m calculation grid. This build leaves the published raster cells at their delivered resolution, with no resampling or claim about how the authors moved between those specifications. The separate seasonal raster is civil-only and covers July–September 2018.

## Contribution and scope

The Green Management Programme demonstrator adds interactive inspection of the deposited model output, reproducible descriptive views of the open interaction tables and a checklist for designing a future local pilot. The original research team collected the tracking data, fitted the response models and generated the energy surfaces. No Indian or Asia-Pacific airport has been assessed in this project.
