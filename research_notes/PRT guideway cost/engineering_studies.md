# Engineering of Light PRT Guideways and Published Engineering Cost Estimates

Researched 2026-12-03. Scope: light PRT guideway engineering (cross section, materials, spans, weights, foundations, switching, power) and published cost per km/mile; top-supported vs suspended; normalized to 2025 USD where possible.

**Conversion method used throughout (approximate, flagged):** US CPI-U annual averages (from general knowledge, not fetched this session): 1973 ≈ 44.4; 1993 ≈ 144.5; 2003 ≈ 184.0; 2004 ≈ 188.9; 2007 ≈ 207.3; 2010 ≈ 218.1; 2016 ≈ 240; 2024 ≈ 313.7; 2025 ≈ 322 (estimate). Multipliers to 2025 USD: 1973 ×7.25; 1993 ×2.23; 2003 ×1.75; 2004 ×1.70; 2007 ×1.55; 2010 ×1.48; 2016 ×1.34; 2024 ×1.03. FX (approximate annual averages): EUR→USD 2003 ≈ 1.13, 2004 ≈ 1.24; GBP→USD 2007 ≈ 2.00, 2010 ≈ 1.55. Foreign figures are converted at original-year FX, then US-CPI-inflated (alternative "home-inflation-then-2025-FX" shown where it matters). CPI understates construction-cost escalation (steel and heavy-civil indices rose faster than CPI, especially 2021–2024), so CPI-based 2025 numbers should be treated as **lower bounds**. 1 lb/ft = 1.488 kg/m; 1 mile = 1.609 km.

---

## 1. Irving et al., *Fundamentals of Personal Rapid Transit* (Aerospace Corporation, 1968–1976 work, published 1978) — the most detailed bottom-up guideway cost estimate found

### Takeaway
Aerospace Corp's bottom-up estimate for a top-supported steel open-channel guideway (60 ft spans, 18 ft columns) came to **$1.32M per one-way mile in 1973 dollars including turn ramps, columns, overhead, profit, fees and contingency** for a 100-mile network, ≈ **$9.6M per one-way mile in 2025 USD (CPI; likely higher on construction indices)**. Structural steel was only ~25–30% of the direct cost; magnets/conductors/ramps were large shares.

### Cited Findings
- Book summarizes Aerospace Corporation PRT work 1968–1976; J. Irving editor/principal author with H. Bernstein, C.L. Olson, J. Buyan; Lexington Books 1978 — [Irving summary page, U. Washington](https://staff.washington.edu/jbs/itrans/irving.htm); full text at [INIST library PDF](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Baseline guideway: "slender, open channel monorail" structural steel channel (Fig. 7-8), sized for 60 mi/h line speed; columns reinforced concrete, **18 ft high, spaced nominally 60 ft (18.3 m)**; column loads sized for one beam span + a span full of loaded vehicles with simultaneous **0.8 g braking** — [Irving 1978, §9.2.1](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Network geometry analysis assumed **one intersection per mile of one-way guideway** (two turn ramps per mile) — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Weights (Ch. 7 dynamics): structural beam 90 lb/ft (134 kg/m); costed with +40% "ineffective" material → **126 lb/ft (188 kg/m)**; non-structural equipment +84 lb/ft; fully loaded vehicles of 2,400 lb every 15 ft = 160 lb/ft live load; total mass for dynamics 370 lb/ft; beam ≈3 ft deep, I ≈ 0.22 ft⁴ — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Dynamics: at 60 ft span the fundamental frequency is ≈3.96 Hz; with 0.5 s minimum headway no dynamic stability problem at 60 ft spans; with 1.0 s headway spans up to 90 ft (perhaps 100 ft) acceptable; clamping/alternating short-long spans used to raise frequency; shorter spans raise frequency but are "aesthetically" undesirable — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Table 9-1 straight section, per one-way mile (1973 $000): structural steel 333 tons → $253k; permanent magnets (for maglev-type/ suspension-switching system) $139k; soft-iron backing $30k; copper power/signal conductors, 4 bars (23 lb/ft) $142k; comms cable $10k; wayside sensors $40k; **total $614k** — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Table 9-2 intersection turn ramps: $109.5k per 440-ft ramp incl. **electromagnet switching sets ($40k/ramp)** and backup switching power units; $219k per one-way mile at 2 ramps/mile — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Table 9-3 columns: $850 per column (four 16-in × 10-ft caissons, 4×4×1.5 ft pad, 1.5×2×20 ft column, cap, bumper island); 88 columns/mile → **$75k/mile** — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Table 9-4 (100 one-way miles, 1973 $M): straight 61.4 + columns 7.5 + ramps 21.9 = 90.8 direct; +29.5 OH/profit/architect; +12.0 contingency = **132.3 → ≈$1.3M per one-way mile** — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Material alternatives: post-tensioned/pre-stressed concrete "comparable" in cost to steel; aluminum alloy plate ~40% higher — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Station sidings costed separately in station costs, not guideway — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Aerospace's LA conceptual network targeted ~half the capital cost of the rapid rail/bus proposal and assumed 100 vehicles per guideway-mile — [Conceptual PRT Network for LA](https://staff.washington.edu/jbs/itrans/laprt.htm)

### Inferences
- 2025 normalization: $1.323M × 7.25 ≈ **$9.6M per one-way mile (~$6.0M/km)**, all-in guideway incl. ramps and soft costs. Direct straight guideway + columns only ($689k) ≈ $5.0M/mi 2025. These are 1973 unit prices (labor $/hr, very low column costs of $850 each) that look implausibly low by today's standards — a modern foundation for an 18 ft post over a city street with utility relocation would cost far more than $850×7.25 ≈ $6,200. The column line is the most likely under-estimate.
- Columns were only ~8% of the guideway total in this estimate; in modern urban estimates foundations + utility relocation are typically a much larger share (see Daventry, NJ below).
- Power/conductors and switching hardware were ~1/3 of direct straight-section cost — onboard-battery designs (ULTra, Glydways) eliminate most of this.

### Gaps
- I did not extract Irving's Table 9-2 per-unit station costs or the Ch. 7 deflection criteria in detail; the Aerospace system used an electromagnetic in-guideway switching approach and maglev-ish elements that differ from a modern wheeled design.

---

## 2. J. Edward Anderson (Taxi 2000 / SkyWeb Express; PRT International / ITNS)

### Takeaway
Anderson's top-supported, covered steel-truss U-channel guideway (≈1 m × 1 m, 27–29 m / 90 ft spans) weighs ~100–162 lb/ft (149–241 kg/m) vs 2,000–3,000 lb/ft for rail. His later business-plan model priced "operating guideway" at **$5.53M/mile** and the whole system at **$12.0M/mile** (2010s dollars, year not stated; ≈$7.5–8.2M and ≈$16–18M per mile in 2025 USD). These are developer estimates, never validated by a built system.

### Cited Findings
- Design rules (from his 2016 compilation): spans up to **27 m (90 ft)**; longer crossings (rivers, highways) by cable-stayed structures; steel truss with round-tube stringers for easy bending into curves; composite covers with only a **3-inch slot** for the chassis to shield power rails from ice, tires from sun, reduce differential thermal expansion, and provide EM/noise shielding; designed so **no guideway heating** is needed; designed for **240 km/h (150 mph) crosswinds** (not tornadoes); posts and foundations sized for max side load; joints designed to eliminate slope discontinuities at posts; thermal expansion joints each span; covers hinged for maintenance — [Anderson 2016, Contributions to the Development of PRT Vol I (ATRA/CPRT)](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Switching: on-vehicle switch arm rotating about a longitudinal axis, bi-stable; no moving track parts; guideway sections designed so a straight section can later be swapped for a switch section — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Power: wayside **600 V DC power rails** inside the shielded guideway; LIMs on vehicles — [Anderson 2016 (FAQ #33)](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- **Power-rail cost: $14.60/ft = $77,100 per mile**; his analysis concluded LIMs in vehicles + power rails are cheaper than LIMs in the guideway (break-even would need ~123 vehicles/mile, more than the maximum) — [Anderson 2016, §9.6](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf). He criticized Vectus for in-guideway LIMs needing ~10× as many motors, making the guideway heavier and costlier — same source.
- Weights: rail guideways ~2,000 lb/ft; "we have found a way to reduce the guideway weight to only **100 pounds per foot**"; elsewhere **140 lb/ft** for a three-passenger system vs 2,000–3,000 lb/ft for 40–100 passenger vehicles — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- ITNS guideway properties (from his paper "The Structural Properties of a PRT Guideway"): two variants with stringer wall 0.233/0.315 in, tube weight 9.4/12.4 lb/ft, **guideway weight 149/162 lb/ft**, vertical I 2,894/3,451 in⁴ — [Anderson 2016, Table A-1](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Pipe vs truss: truss designed for 200 lb/ft load weighs 125 lb/ft incl. running surfaces; an equivalent-stiffness 20-in pipe alone weighs 296 lb/ft (2.37× the whole truss) — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Cost principle: guideway cost increases with vehicle weight (he cites Pushkarev on 4th-power road damage); "guideway cost is minimized by minimizing vehicle weight"; splitting capacity into small vehicles at short headways reduces guideway load and cost — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf); [Anderson NJ presentation, Dec 2010](https://faculty.washington.edu/jbs/itrans/jea-nj-presentation-12-10.pdf) ("guideway weight reduction 20:1"; "steel-truss guideway – 90-ft spans"; "foundations, posts, and guideway can be installed in front of a store in a day or two")
- Cost model (ITNS business plan): **Operating guideway cost/mi $5,530,000**; station incl. bypass guideway $718,511; vehicle incl. storage guideway $88,326; control & comms $300,000/mi; maintenance facility $54,853/mi; construction management $314,841/mi; overhead, fees and taxes 40%; **system cost/mi $12,014,533**; O&M 3.35% of capital/yr — [Anderson 2016, §19 Economics](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf). Year not stated (business-plan material of c. 2009–2013).
- FAQ: "With two stations and 50 vehicles per mile, we estimate between **$12M and $15M per mile**", depending "very strongly on production quantity and labor costs"; market sizing used a sale price of $15M/mile — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- EDICT Kungens Kurva comparison table (rev. Jan 2003): Taxi 2000 steel space-frame covered U trough, **1.0 × 1.0 m**, support spacing **29 m**, min curve radius 12 m, 100% elevated, vehicle 455 kg, guideway cost **€1.6M/km** incl. supports, foundations, control and power — [Alternative PRT Systems for Kungens Kurva](https://faculty.washington.edu/jbs/itrans/andreassonalts.htm)
- History: Raytheon/RTA Chicago (PRT 2000) — Booz Allen criticized enlarging the chassis to a **72-inch-wide guideway** from the 39-inch originally proposed, "dramatically" raising guideway cost — [Edelman, HBS case "PRT at Vectus", rev. Aug 2010](https://www.benedelman.org/prt/prt-111109.pdf). Target system cost rose from $15M/mile to over $40M/mile — [NJ PRT report, Feb 2007](https://faculty.washington.edu/jbs/itrans/big/PRTfinalreport.pdf); VA report says contract was at $30M/mile including guideways, vehicles, stations, rising to over $40M/mile; RTA $21M and Raytheon $45M spent (1993 $) — [Virginia HD11, 2008](https://rga.lis.virginia.gov/Published/2008/HD11/PDF)

### Inferences
- 2025 normalization (assuming ~2010 dollars): operating guideway $5.53M × 1.48 ≈ **$8.2M/mile ($5.1M/km)**; system $12.0M ≈ **$17.8M/mile**; FAQ $12–15M ≈ $18–22M/mile. EDICT 2003 Taxi 2000 €1.6M/km × 1.13 × 1.75 ≈ **$3.2M/km ≈ $5.1M/mile** (2025 USD).
- Mass check for a Minneapolis 500–800 kg vehicle: Anderson's ~149–162 lb/ft (220–240 kg/m) truss was designed for ~455 kg vehicles at close headway (200 lb/ft design load). Steel at ~$6–10/kg fabricated-erected (my rough assumption, not sourced) implies only ~$1.3–2.4M/km for the steel itself, so posts, foundations, covers, power rails, switches and soft costs dominate.
- Raytheon is the cautionary data point: a 39→72 in width change plus heavier vehicles roughly tripled system cost.

### Gaps
- No independent audit of Anderson's $5.53M/mile; derivation details (unit prices, quantities) are not in the compiled volume beyond the summary table. The 2016 book contains a "Pipe vs Truss" chapter but no per-component dollar breakdown that I found.

---

## 3. ULTra (Lowson / ATS / Ultra Global) — battery vehicles, open concrete or steel "elevated bicycle path"

### Takeaway
ULTra used a simple open guideway (2.0 m wide × 0.45 m deep, 18 m spans in EDICT data) with no power rails (battery vehicles charged at stations) and no moving switches (vehicle steers). Published figures: **€2M/km guideway (2003)**, **£4–6M/mile guideway (ATS projection, 2000s)**, total systems **£9–10M/km (2010)**; Heathrow actual ≈ £30M for 3.8 km including development.

### Cited Findings
- EDICT Kungens Kurva table (2003): ULTra open concrete guideway with steel sidings, **2.0 × 0.45 m**, support spacing **18 m**, min radius 6 m, 15% grade, 25–75% elevated, vehicle 400 kg, guideway cost **€2M/km** incl. supports, foundations, control and power — [Alternative PRT Systems for Kungens Kurva](https://faculty.washington.edu/jbs/itrans/andreassonalts.htm)
- ATS guideway: "concrete slabs on steel mounts, resembling an elevated bicycle path"; also demonstrated grid guideway letting sunlight through; **ATS projected guideway £4–6M per mile**; battery vehicles charged at stations; laser-sensor guidance — [Edelman HBS case 2010](https://www.benedelman.org/prt/prt-111109.pdf)
- Lowson (Feb 2012 seminar): "No single per-km cost is accurate"; depends on site, capacity, location; Ultra would have cost **£9–10M/km (2010 figures)** vs ~£38M/km Toronto airport LRT; PRT for Montpellier route 5.6–9M €/km (EDICT 2004 figures) vs LRT 21.8M €/km; Oakland Airport Connector £32M/km vs PRT £6–8M/km; Bath proposal 12.8 km guideway lanes at £50–60M total — [Lowson seminar 2012](https://faculty.washington.edu/jbs/itrans/lowson%20seminar%202-12.pdf) (vendor-founder; marketing context)
- Hypothetical city network study (19.8 km, 89% elevated): track + civil ≈ £2.9M/km — reported in [Wikipedia, Ultra (PRT)](https://en.wikipedia.org/wiki/Ultra_(personal_rapid_transit)) (secondary; original study not retrieved)
- Heathrow T5: ~£30M for 3.8–3.9 km, a figure that includes development — [Wikipedia, Ultra (PRT)](https://en.wikipedia.org/wiki/Ultra_(personal_rapid_transit)); [Heathrow media centre](https://mediacentre.heathrow.com/pressrelease/detail/3948)

### Inferences
- 2025 normalization: €2M/km (2003) ≈ **$4.0M/km ≈ $6.4M/mile**; £9–10M/km system (2010) × 1.55 × 1.48 ≈ **$20.6–22.9M/km ≈ $33–37M/mile** (system, not guideway). £30M/3.8 km Heathrow (2008–2010) ≈ £7.9M/km ≈ ~$20M/km 2025 incl. vehicles, stations, development.
- ULTra's wider (2 m) but shallow slab is cheaper per m² than a truss, but a 2 m deck over a Minneapolis street has more snow-accumulation area; ULTra/Heathrow is not a cold-climate reference.

### Gaps
- No itemized ULTra elevated guideway weight per metre found. Corby study (vendor) not retrieved in detail.

---

## 4. Independent/consultant engineering estimates (Daventry SKM 2008, NJ 2007, EDICT 2003–04)

### Takeaway
The most transparent independent unit costs found are from **Sinclair Knight Merz's Daventry PRT Scoping Study (Feb 2008)**: one-way elevated guideway **£1,970/m** (≈$6.1M/km, $9.8M/mile in 2025 USD) vs one-way at-grade **£500/m**, civil/structural only, ±30%. US consultant studies (NJ 2007) put whole two-way systems at **$30–50M/mile** (≈$46–78M 2025).

### Cited Findings
- Daventry Table 19 (civil/structural, ±30%): one-way at-grade guideway **£500/m** incl. walkway £40/m; two-way at-grade £795/m; **one-way elevated £1,970/m incl. walkway £235/m**; two-way elevated £3,885/m; one-way at-grade station £121,500; one-way elevated station **£207,000**; two-way elevated station £414,000; pedestrian cross-over £54,000; pilot depot £510,000 — [Daventry PRT Scoping Study, SKM, Feb 2008](https://faculty.washington.edu/jbs/itrans/big/Daventry%20PRT%20Scoping%20Study.pdf)
- Daventry design notes: elevated guideway "very likely" pre-cast, probably pre-stressed concrete (lower cost, durability, lighter erection units), alternatively steel/aluminium/composite; columns steel or pre-cast; pad or piled foundations — "the key issue being overturning forces from wind and nosing forces, as well as centrifugal forces on curved sections"; a "kit of parts" for spans, junctions and transitions; columns within 4.5 m of a carriageway need collision design or barriers; removal of any one column must not cause progressive collapse (deck continuity/catenary action) — [Daventry study](https://faculty.washington.edu/jbs/itrans/big/Daventry%20PRT%20Scoping%20Study.pdf)
- EDICT Kungens Kurva: Austrans steel rails on concrete bed, 1.9 × 1.1 m, 20 m support spacing, 2,125 kg vehicle, guideway **€5.4M/km** (vs €1.6M Taxi 2000, €2M ULTra) — [Alternative PRT Systems for Kungens Kurva](https://faculty.washington.edu/jbs/itrans/andreassonalts.htm); EDICT PRT average ≈ 6M€/track-km total system vs LRT 15–22M€/km — [Comparison of Costs, Bus/PRT/LRT/Metro](https://faculty.washington.edu/jbs/itrans/gorancomp.htm)
- NJ DOT/NJ Transit (Rutgers, Carnegie et al., Feb 2007): "Engineering cost estimates provided by various PRT developers and empirical data from comparable conventional elevated guideway systems" → two-way PRT **$30–50M per mile**, assuming pilots proven and manufacturing efficiencies achieved; early systems likely higher. Elsewhere the same report says "$20–35 million per mile of guideway" (internal inconsistency) — [NJ PRT Final Report 2007](https://faculty.washington.edu/jbs/itrans/big/PRTfinalreport.pdf)
- NJ report: guideway size "determined primarily by the size, weight and speed of the vehicles as well as the span of the guideway between columns"; Morgantown cost 4× initial projections due to large heavy vehicles needing larger guideways and stations; "the optimum configuration has yet to be determined" — [NJ PRT Final Report](https://faculty.washington.edu/jbs/itrans/big/PRTfinalreport.pdf)
- Comparison costs (Edelman 2010): Minneapolis Hiawatha LRT $60M/mile; Seattle Monorail $150M/mile; JFK AirTrain $148M/mile — [Edelman HBS case](https://www.benedelman.org/prt/prt-111109.pdf)

### Inferences
- Daventry 2025 normalization: one-way elevated £1.97M/km → method A (2007 FX 2.00, US CPI ×1.55) ≈ **$6.1M/km ($9.8M/mile)**; method B (UK CPI ≈×1.67 to 2025, FX ≈1.30) ≈ $4.3M/km ($6.9M/mile). At-grade one-way: ≈$1.1–1.55M/km ($1.8–2.5M/mile). Elevated ≈ 4× at-grade. Excludes power, controls, utilities diversion, land, design fees and contingency.
- NJ $30–50M/mile two-way (2007) ≈ $46–78M/mile 2025; per one-way lane-mile ≈ $23–39M — all-in system with stations and vehicles.
- Consistent band for **bare one-way elevated light guideway (civil/structure only)**: roughly **$5–10M per mile in 2025 USD** across Irving (1973), EDICT (2003), Anderson (c. 2010), Daventry (2007). All-in systems land at **$15–40M per one-way mile**.

### Gaps
- No modern (post-2020) independent US bottom-up estimate of a light one-way PRT guideway was found. The ±30% Daventry figure is the best-documented independent unit cost.

---

## 5. Cabintaxi (Demag+MBB), H-Bahn, Vectus, Swyft, Glydways, Beamways

### Takeaway
Cabintaxi pioneered the over-and-under (top-supported + suspended on one beam) guideway, claimed 40–60% cheaper than single-level loops; Vectus used a concrete beam with steel rails and in-guideway LIMs (projected $15M/mile track+systems); Glydways at-grade paths ≈ $16M/mile (agency estimate) to >$100M/mile (San Jose estimate incl. escalation); Swyft targets ≤$10M/mile but project estimates are ~$27M/mile. No reliable H-Bahn or Beamways per-km cost found.

### Cited Findings
- Cabintaxi: Demag and MBB studies from 1969, combined in a government-funded program 1972; Hagen test track opened Aug 1973 — [Cabintaxi PRT System](https://faculty.washington.edu/jbs/itrans/cabin.htm). Over-and-under analysis (Marsden Burger, Cabintaxi Corp; sources US DOT/TSC Dec 1977 UMTA-MA-06-0067-77-02): single-level loop costs **40–60% more** than over-and-under through the same area at equal cost/ft; for Kungens Kurva 8 km over-and-under (16 route-km) ≈ structure cost of 12 km single-level; Hamburg proposal ≈ 7.5 miles over-and-under, 11 stations, 50 vehicles, with costs rising pre-construction; development >$250M (current $) — [Over-under page](https://staff.washington.edu/jbs/itrans/over-under.htm)
- Anderson's counterpoint: the two-way above-below guideway had about twice the bulk of the one-way guideway; his textbook found one-way systems had somewhat lower cost per passenger-mile — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Vectus (Uppsala test track 2007; Suncheon, Korea): polyurethane wheels on steel tracks, **LIMs about every 10 ft in the guideway**, on-board actuators grab guide rails to switch (no moving track parts); "track and track-mounted systems would cost **$15 million per mile**" (vendor projection) — [Edelman HBS case 2010](https://www.benedelman.org/prt/prt-111109.pdf). Suncheon: ~4.6 km elevated double-track; steel tracks mounted on concrete guideway — [Suncheon update 2012](https://staff.washington.edu/jbs/itrans/suncheon-bay-update-10-2012.pdf); guideway width reported 1,400 mm; Vectus 2009 material lists PSC 30 m spans and steel 40–50 m spans (search snippet, not verified in primary)
- H-Bahn (Dortmund, suspended): a city document cites benefit-cost 1.84 at ≈€36M construction cost (2016 prices) for an extension; ~2 km extension targeted for 2029 — [Dortmund Drucksache](https://www.dortmund.de/dortmund/projekte/rathaus/verwaltung/stadtplanungs-und-bauordnungsamt/downloads/stadtplanung/waarbaum/drucksache-30868-23.pdf); [TU Dortmund news](https://www.tu-dortmund.de/en/newsdetail/h-bahn-funding-for-extension-to-stadtbahn-line-u42-secured-49953/). (If the €36M corresponds to the ~2 km extension, ≈€18M/km 2016 ≈ $26M/km ≈ $42M/mile 2025 — unverified pairing.)
- Swyft Cities (cable-supported suspended pods): target infrastructure ≤$10M/mile — [TechCrunch 2022](https://techcrunch.com/2022/05/19/swyft-cities-is-the-winner-of-the-techcrunch-mobility-2022-pitch-off); Sugar Land TX estimate ~$120–125.7M for ~4.5 miles (≈$27M/mile), up from ~$35M earlier — search snippets of [Houstonia 2025](https://www.houstoniamag.com/news-and-city-life/2025/01/sugar-land-whoosh-gondola) and related; see also [NCTCOG CERTT Swyft Q&A](https://www.nctcog.org/getattachment/8bb1bb84-9938-4ebd-9f87-91228d6ea83d/CERTT_Round2_Swyft_QA.pdf)
- Glydways (at-grade dedicated paths, battery vehicles): CCTA feasibility high-level estimate **$450M for the 28-mile East Contra Costa conceptual alignment** — [CCTA ATN fact sheet 2024](https://ccta.ca.gov/wp-content/uploads/2024/05/ECCC-ATN-GW-Fact-Sheet-DC-20240308-FINAL.pdf); San Jose airport connector requirement <$160M/mile (4.4 mi, 9 stations) — [CTC presentation Mar 2024](https://catc.ca.gov/-/media/ctc-media/documents/ctc-meetings/2024/2024-03/pinks-presentations/tab-24-4-36-pres-a11y.pdf); San Jose Feb 2025 estimate $490–592M incl. escalation/contingency — [Aviation Pros](https://www.aviationpros.com/airports/buildings-maintenance/people-movers/news/53057810/robot-shuttles-at-san-jose-airport-major-transit-plan-moves-forward); critique — [Cato](https://www.cato.org/blog/bay-area-transit-agency-experiment-low-cost-transit-option-could-prove-costly)

### Inferences
- Glydways $450M/28 mi ≈ $16M/mile (2024 $, ≈$16.5M 2025) is an at-grade, early-feasibility figure; San Jose's ≈$111–135M/mile (my arithmetic) shows how elevated/airport segments, escalation and contingency inflate costs.
- Swyft's cable approach reduces beam steel but towers/anchorages must resist cable tension; project estimates already ~2.7× its target.

### Gaps
- No primary Cabintaxi guideway weight or span figures retrieved (the 1977 TSC report on ROSA P should contain them). No Beamways, Raney/SkyWeb-specific (beyond Taxi 2000) or H-Bahn per-km engineering data found.

---

## 6. Top-supported vs suspended; scaling with weight, span, deflection, wind/snow

### Takeaway
The best-documented engineering argument (Anderson, building on Irving) is that **suspended systems roughly double post/foundation cost** (taller guideway + offset posts → ~2× foundation bending moment) and have **up to 2.27× lower guideway natural frequency** for the same section, so need stiffer, costlier beams for the same speed; suspended designs (H-Bahn, Cabintaxi lower level, Swyft) gain weather protection of running gear and simpler snow handling. Guideway cost scales with vehicle weight per unit length; at light PRT weights, dynamics (natural frequency vs speed/headway) and wind, not static live load, often govern.

### Cited Findings
- Anderson's supported (SVS) vs hanging (HVS) comparison: HVS guideway must be higher by the vehicle height and needs offset posts with horizontal arms → more visual impact; **max foundation bending moment ≈2× SVS, so posts and foundations ≈2× cost**; HVS switching needs a mechanism to unload wheels crossing the slot; SVS guideway can be clamped to posts, HVS attachment more flexible → natural frequency lower by up to 2.27× → lower critical speed, so HVS guideway must be "substantially stiffer and more expensive"; Cabintaxi rider surveys favored riding above; HVS cabins heavier — [Anderson 2016, §9.2](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Clamped beam natural frequency = 2.268× simply supported; to match, a simply supported beam needs 5.14× the moment of inertia — [Anderson 2016, Appendix](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Irving: frequency inversely ∝ span²; 60 ft spans adequate at 0.5 s headway, up to 90–100 ft at 1.0 s headway; vehicle live load (2,400 lb every 15 ft = 160 lb/ft) exceeded structural self-weight (126 lb/ft) — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Anderson design-case loads: 150 mph crosswind; earthquake up to 1.6 g horizontal noted; covers reduce side drag coefficient to ~0.6 — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Daventry: foundations governed by wind overturning, nosing and centrifugal forces; collision and progressive-collapse rules for columns near roads — [Daventry 2008](https://faculty.washington.edu/jbs/itrans/big/Daventry%20PRT%20Scoping%20Study.pdf)
- Guideway width as cost driver: Raytheon 39→72 in width "dramatically increased" guideway cost — [Edelman 2010](https://www.benedelman.org/prt/prt-111109.pdf)

### Inferences
- For a 500–800 kg loaded vehicle (vs Irving's 2,400 lb ≈ 1,090 kg, Anderson's ~455 kg empty), a closely-spaced worst-case live load is ~70–110 lb/ft at 5 m spacing; a 25–30 m span one-way truss/box of ~150–250 kg/m is consistent with published designs. Moving from 20 m to 30 m spans cuts foundations by a third but (per Irving) lowers natural frequency by ~2.25× for the same section, so beam depth/stiffness must increase.
- In Minneapolis, snow/ice and wind on a covered U-section enlarge the sail area (wind governs posts); an open slab collects snow; covered/enclosed or suspended designs trade foundation cost for weather robustness.

### Gaps
- No source quantified snow load design values for PRT guideways or deflection limits (e.g., L/1000) explicitly in the material retrieved.

---

## 7. Switches, junction ramps, offline stations, and power distribution

### Takeaway
Light PRT designs almost universally use **passive track + in-vehicle switching** (Anderson, Vectus, ULTra steering), so switch cost is mostly extra guideway (ramps, widened sections). Irving priced junction ramps at ~25% of guideway cost assuming one intersection per one-way mile. Power rails add ~$77k/mile (Anderson, c. 2010), small relative to structure; battery vehicles remove rails but add charging at stations.

### Cited Findings
- Irving: turn ramps ($219k/mi of $908k direct, ~24%); electromagnet switch sets $40k per ramp — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- Anderson: on-vehicle bi-stable switch arm; station including bypass guideway $718,511; vehicle incl. storage guideway $88,326 — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Daventry: one-way elevated station £207,000 (civil only, 2007) — [Daventry 2008](https://faculty.washington.edu/jbs/itrans/big/Daventry%20PRT%20Scoping%20Study.pdf)
- Power rails $14.60/ft ($77,100/mile); LIMs on-vehicle cheaper than in-guideway — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf); Irving's copper conductors (4 bars, 23 lb/ft) were $142k of $614k per mile (1973) — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- ULTra: battery vehicles charged at stations; vehicle steers; no power rails — [Edelman 2010](https://www.benedelman.org/prt/prt-111109.pdf)

### Inferences
- 2025: Anderson power rail ≈ $114k/mile; station w/ bypass ≈ $1.06M (assuming 2010 $). Irving ramps ≈ $1.6M per one-way mile (2025 CPI).

### Gaps
- No modern itemized grade-separated junction (flyover) cost for light PRT was found; Irving's ramps are at-level turn ramps, not grade-separated flyovers, which would cost substantially more.

---

## 8. Critics and independent reviews

### Takeaway
Critics (Vuchic 1996) argue PRT costs are underestimated and the concept doesn't scale; the empirical record (Morgantown 4× overrun; Raytheon $15M→>$40M/mile; Glydways/San Jose and Swyft/Sugar Land estimates rising) supports skepticism of early vendor numbers.

### Cited Findings
- Vuchic, "Personal Rapid Transit: An Unrealistic System" (1996) and reply citing Raytheon PRT 2000's high cost/weight per seat — [Vuchic 1](https://staff.washington.edu/jbs/itrans/vuchic1.htm); [Vuchic 2](https://faculty.washington.edu/jbs/itrans/vuchic2.htm); rebuttal [Anderson](https://faculty.washington.edu/jbs/itrans/jeander1.htm)
- Morgantown construction cost 4× initial projections, attributed to large heavy vehicles and schedule pressure — [NJ PRT Final Report 2007](https://faculty.washington.edu/jbs/itrans/big/PRTfinalreport.pdf)

### Inferences
- Apply a large maturity/contingency factor (×1.5–3) to vendor guideway numbers for a first-of-kind cold-climate urban deployment.

### Gaps
- Did not retrieve CityMobil final cost findings, ATRA "PRT Today" ranges, or Kerr/Seattle Monorail comparisons in this pass; Vuchic's specific guideway cost numbers not extracted.
