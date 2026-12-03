# Bottom-up component costs for a light, elevated, one-way PRT guideway in Minneapolis (2025 USD)

Scope: a thin, top-supported, one-way elevated guideway for 3-seat vehicles of about 500–800 kg loaded, with **no evacuation walkway**. Junction ramps and stations are excluded. The notes build on the earlier report (`reports/PRT guideway cost.md`), which found bare-beam studies at $5–15M per mile and built systems near $29M per route-mile. These notes add current unit prices, mainly from MnDOT's own bid averages, plus quantities from built light guideways.

**Labelling convention:** "Cited Findings" are sourced. Anything in "Inferences" is my estimate or arithmetic. The cost model at the end of section 1 is an estimate assembled from sourced unit prices and estimated quantities.

---

## 1. What does a component-by-component cost model per mile and per span look like?

### Takeaway
A bottom-up model works like this. It takes the steel weights of built or designed light guideways (about 0.22–0.40 t/m) and multiplies them by MnDOT's erected structural-steel prices ($4.3–6.2/lb, from 2024–2025 bids). It then adds about 55–80 columns per mile, each on a drilled shaft priced from MnDOT sign-structure foundations. The result is roughly **$7M (low), $18M (central) or $47M (high) of hard cost per one-way mile**. Adding mobilization, soft costs and contingency gives **about $10M, $31M or $95M per mile**, which is about **$0.18M, $0.48M or $1.2M per span**. The central case lands almost exactly on the ~$29M per route-mile of the built systems (Heathrow, Suncheon). The beam steel is the largest single line, but foundations, crash protection, utilities and urban erection together exceed it.

### Cited Findings
**Quantities from built or designed light guideways**
- **Heathrow ULTra (Arup):** the standard 18 m single-track span weighs **5.3 t of steelwork plus 4.3 t of precast concrete running planks (9.6 t total)**. That is about **0.29 t/m of steel and 0.24 t/m of concrete**. The double track weighs 8.2 t steel plus 9.5 t planks per 18 m. The whole system used **669 t of superstructure steel and 602 t of concrete** (excluding piles and pile caps) for **2,347 m of one-way elevated guideway**, on **76 discrete piled foundations**. Other details:
  - Columns are a constant **500 mm diameter**.
  - Each foundation is "generally a pile cap with four continuous flight augured (CFA) piles."
  - Spans are simply supported on bearings, so there are no on-site continuity connections.
  - Spans ranged from 4 to 36 m to fit road crossings.
  - Pile caps were reshaped or ducted to avoid diverting any buried services.
  — [Arup Journal 2014 issue 1](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)
- **Fabrication cost lesson from Arup:** "Steelwork fabrication data indicated that the cost of cutting and welding for a fully prefabricated structure would double the total cost compared with basic steel supply." The least costly option was therefore "steel using as little fabrication as possible": rolled RHS side beams with cross-members every 2 m. Only 29% of elements were the "standard" 18 m module, although the same design was used for 76% of elements. Arup says future layouts with fewer constraints could use more standard elements and cut cost. — [Arup Journal 2014](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)
- **Anderson ITNS truss:** guideway weight **149–162 lb/ft**, a 4-tube truss. A version designed for a 200 lb/ft load was calculated at **125 lb/ft including running surfaces**. Anderson elsewhere says a 3-passenger system can be cut to **140 lb/ft**, against 2,000–3,000 lb/ft for rail. Other details:
  - Posts are about **22 inches in diameter at the base**, at a nominal **90 ft** spacing.
  - Foundations are "a flat concrete slab about four-feet on a side" or "a three-foot diameter circular column of concrete to a depth [that] depends on the soil."
  - Erection is estimated at about one 90-ft section per day, or "two to three months per mile."
  — [Anderson 2016, ATRA/CPRT compilation](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- **Anderson's development budget split:** "Guideway & Posts" $8.3M versus "Guideway Covers" $0.45M and "Wayside Power" $0.64M. These are R&D and demonstration budget lines, not per-mile costs, but they show covers at roughly 5% of guideway effort. — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- **Irving / Aerospace Corp. (1978):** a steel open channel, about 126 lb/ft per the assignment context and the earlier project notes, on 60 ft spans. Columns were about 8% of the total. (Covered in the prior report; not re-verified here.)

**Current unit prices: MnDOT average bid prices (awarded contracts, State Aid excluded)**
- **2025:**
  - Structural steel (3306): **$8.38/lb**, but on a small quantity (14,650 lb, 2 contracts).
  - Bearing assembly: **$1,635 each** (519 units, 14 contracts).
  - Elastomeric bearing pad: $247.
  - Expansion joints Design E8: **$105.62/LF**.
  - Shear studs: $8.94 each.
  - Mobilization: average **$445,771 per contract**.
  - Reinforcement bars (epoxy-coated): $1.64/lb.
  - Bridge slab concrete (3YHPC-M): $30.25/sf.
  - Prestressed beams by size: **MN45 $439/LF, MN54 $420/LF, 27M $475/LF, 30MH $464/LF, 35MH $369/LF, 40MH $407/LF**.
  — [MnDOT Average Bid Prices 2025 (PDF)](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39047462)
- **2025, overhead sign structures** (the closest Minnesota analogue: galvanized steel trusses spanning roads on shaft footings):
  - Overhead sign truss: **$4.32/lb** (403,500 lb, 13 contracts).
  - Overhead sign post: **$4.26/lb** (345,787 lb, 13 contracts).
  - Overhead walkway steel: $5.56/lb.
  - Monotube: $5.44/lb.
  - Bridge-mounted truss: **$13.09/lb** (small, complex).
  - **Concrete footing (overhead shaft): $3,426/CY** (658 CY, 13 contracts).
  — [MnDOT 2025](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39047462)
- **2024:**
  - **Structural steel (3309, the HSLA/weathering grade MnDOT uses for girders): $6.21/lb** (802,291 lb, 4 contracts).
  - Furnishing-only structural steel (3309): **$4.80/lb**.
  - **72" drilled shaft (earth): $1,025/LF** (1 contract).
  - Overhead sign truss steel: $4.80/lb.
  - Overhead shaft footing: $2,731/CY.
  - Bearing assembly: $2,061.
  - Prestressed beams: MN54 $621/LF, MN63 $500/LF.
  — [MnDOT Average Bid Prices 2024](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=38747532)
- **2023:**
  - Overhead sign truss steel: **$3.67/lb**.
  - Overhead sign post: $3.73/lb.
  - Overhead shaft footing: $2,325/CY.
  - Organic zinc-rich paint system: **$18.59/sf**.
  - Clean and paint steel: $9.45/sf.
  - Bearing assembly: $2,005.
  — [MnDOT Average Bid Prices 2023](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=38580318); [MnDOT ABP folder](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/Urlsearch?columns=docnumber,docname,app_id&folderid=28521650)

**Current unit prices: neighbouring and other states**
- **Wisconsin DOT (FY2024 / FY2025 / FY2026 averages):**
  - **Structural steel HS: $3.15 / $3.73 / $3.76 per lb.**
  - Concrete masonry bridges: $775 / $792 / $807 per CY.
  - Coated rebar: about $1.32–1.43/lb.
  - Expansion device: $273–340/LF; modular expansion device: $2,700–2,750/LF.
  - Laminated elastomeric bearing pads: $1,258–2,496 each.
  - Expansion bearing assemblies: $3,441–5,427; fixed bearing assemblies: $2,661–6,126.
  - **Drilling shaft (sign-structure foundations): 36" $201–242/LF; 42" $182–268/LF; 48" $243–408/LF.**
  - **Single-shaft sign foundations: $5,900–17,000 each** by type (e.g., TC-III about $13,300–15,800; TC-IV about $17,000).
  - Prefabricated steel truss pedestrian bridge (LRFD): **$205,000–625,000 each**.
  - Prestressed girders 28–82 in: about **$220–490/LF**.
  — [WisDOT Average Unit Price List (11/17/2026)](https://www.wisconsindot.gov/hccidocs/contracting-info/average-unit-price.pdf)
- **South Dakota DOT:**
  - Structural steel **$3.45/lb** in 2024, up from $1.42/lb in 2020 (+143%).
  - Prestressed girders: 27–45 in $481/LF; 54 in and above $593/LF.
  - Drilled shaft concrete: $2,155/CY plus drilled shaft excavation at $999/CY.
  - Laminated elastomeric bearing pad: $3,800.
  - Strip-seal expansion joint: $1,316/LF.
  — [SDDOT 2024 bid item price report](https://dot.sd.gov/media/qqhgg24h/2024-bid-item-price-report.pdf)
- **Tennessee DOT 2024:** drilled shaft in soil $315/VF; in rock $1,875/VF; permanent casing $500/VF; SCC shaft concrete $701/CY. — [TDOT 2024 average unit prices](https://www.tn.gov/content/dam/tn/tdot/construction/previous_lettings/Const_aup2024.pdf)
- **TxDOT individual bid tabs:** 48" drilled shafts at about $365, $560 and $815/LF; 36" at about $178–245/LF. Colorado: 36" at $349/LF. These figures come from search-result snippets of individual tabulations and were not individually verified. — [TxDOT bid tab example](https://ftp.dot.state.tx.us/pub/txdot-info/cmd/cserve/distinfo/cisrpts/000803133.pdf)

**Steel price trend**
- The BLS PPI for fabricated structural metal for bridges (Jan 2020 = 100.0) was:
  - 114.7 in Jan 2021
  - 160.7 in Jan 2022
  - **174.1 in Jan 2023 (the peak)**
  - 163.9 in Jan 2024
  - 156.5 in Jan 2025
  - 157.2 in May 2025, the last value in the series.
  
  So bridge steel in 2025 still cost about **57% more than in early 2020**, and about 10% below the 2023 peak. — [FRED WPU10740553](https://fred.stlouisfed.org/series/WPU10740553)

### Inferences
**Bottom-up model, per one-way mile, 2025 USD (my estimate built from the sourced unit prices above)**

Spans are simply supported. Column counts: 30 m spans give 54 spans and 55 columns; 25 m spans give 64 and 65; 20 m spans give 80 and 81.

| Line item | Basis (quantity × unit price) | Low (30 m) | Central (25 m) | High (20 m) |
|---|---|---|---|---|
| Superstructure steel (truss, box or channel), erected and galvanized | 150 / 200 / 280 lb/ft (0.22 / 0.30 / 0.42 t/m; about 360 / 480 / 670 t per mile) × $3.75 / $5.00 / $7.00 per lb | $3.0M | $5.3M | $10.4M |
| Running surface (precast planks or steel plate/composite) | About 0.24 t/m of concrete planks (Heathrow), about 160 m³ (210 CY) per mile at about $1,000–3,500/CY in place | $0.2M | $0.4M | $0.8M |
| Columns (steel tube about 0.5–0.6 m dia, about 6–7 m tall, with crosshead) | 3,500 / 5,500 / 8,000 lb each × $4.0 / $4.5 / $6.0 per lb (MnDOT sign-post steel $4.26/lb) | $0.8M | $1.6M | $3.9M |
| Foundations (one drilled shaft per column) | $20k / $41k / $80k each. The central value is about 12 CY × $3,426/CY (MnDOT overhead-shaft footing), e.g. a 3.5–4 ft dia × 25–30 ft shaft | $1.1M | $2.7M | $6.5M |
| Vehicle-impact upgrade (AASHTO 600-kip) for columns in the clear zone | 10% / 30% / 60% of columns × $40k / $75k / $150k each extra | $0.2M | $1.5M | $7.3M |
| Bearings and expansion joints | Per span: 4 bearings at about $250–2,000 plus a ride-quality joint at about $2–5k → $4.5k / $11k / $18k per span | $0.2M | $0.7M | $1.4M |
| Corrosion protection beyond base price | Weathering steel / galvanizing / zinc-rich paint at about $18.59/sf (MnDOT 2023) on about 50–100k sf per mile | $0.2M | $1.0M | $2.0M |
| Snow and ice measures | Open-slot bottom only / hinged covers / covers plus heated surfaces at crossings (see section 6) | $0.1M | $1.0M | $3.0M |
| Power | Battery with station charging (wayside share only) / power rail / power rail plus substations and heating | $0.15M | $0.5M | $1.5M |
| Wayside communications and control | Fibre backbone, radio access points, position references (see section 4) | $0.4M | $1.0M | $2.5M |
| Urban erection premium (night work, traffic control, crane, MOT) | Beyond the erected unit prices | $0.5M | $1.5M | $4.0M |
| Utility conflicts at foundations | About $5k / $15k / $50k per column | $0.3M | $1.0M | $4.0M |
| **Hard cost subtotal** | | **$7.2M** | **$18.1M** | **$47.3M** |
| Mobilization | 5% / 5% / 6% (MnDOT averages about $446k per contract) | $0.4M | $0.9M | $2.8M |
| Design and soft costs (engineering, CM, inspection, owner, permits) | 15% / 25% / 35% | $1.1M | $4.8M | $17.5M |
| Contingency | 15% / 30% / 40% | $1.3M | $7.1M | $27.0M |
| **Total per one-way mile** | | **≈ $10M** | **≈ $31M** | **≈ $95M** |
| **Per span** | | ≈ $0.18M (30 m) | ≈ $0.48M (25 m) | ≈ $1.18M (20 m) |
| **Hard cost per span** | | ≈ $0.13M | ≈ $0.28M | ≈ $0.59M |

Reading the model:
- **Steel tonnage drives the beam line.** At MnDOT 2024–25 erected prices, every 50 lb/ft of superstructure costs about **$1.0–1.8M per mile** (264,000 lb per mile × $4–7/lb).
- **Weight is a design choice.** Anderson's 125–162 lb/ft and Heathrow's 0.29 t/m (about 195 lb/ft) bracket what a 500–800 kg vehicle needs. Taller, stiffer sections for 25–30 m spans push toward 200–280 lb/ft.
- **The low case needs three things at once:** open-slot (uncovered) designs, columns kept out of clear zones (medians, behind curbs, private land), and contractor-style rather than DOT-style soft costs.
- **The high case is roughly "Honolulu or SFMTA-style" execution** of a small structure.
- **The central case (about $31M per mile) almost matches** the built ULTra and Suncheon systems (about $29M per route-mile in 2025 USD, from the prior report). That match is a useful sanity check, but those totals also included vehicles and controls, so the comparison is loose.
- **Concrete alternative (estimate).** A precast pretensioned U-beam or slab beam would replace the steel line at about $300–500/LF per beam, comparable to MnDOT's $370–620/LF for small MN-shape beams. That is about **$1.6–2.6M per mile for the beam**. But it would weigh about 1–1.5 t/m, roughly 3–5× steel (my estimate), which pushes up columns, foundations and crane size. It also suits curves less well; Arup found concrete "lacks flexibility where a variety of radii are used and has high mould set-up costs."
- **Weathering steel (MnDOT 3309)** removes most painting cost. But it stains concrete below, and salt spray from Minneapolis streets argues for galvanizing or zinc-rich paint near roadways (judgement, not sourced).

### Gaps
- No public line-item cost exists for any built PRT guideway's steel, columns or foundations. Heathrow gives quantities but not prices.
- MnDOT's 2025 structural-steel average comes from only 14,650 lb on 2 contracts. The 2024 3309 figure ($6.21/lb) rests on 4 contracts. Steel prices at the scale of hundreds of miles (tens of thousands of tons) have no direct precedent.
- The "ULTra 0.46 t/m" figure in the assignment could not be traced. Arup's own published figures are 0.29 t/m of steel (standard 18 m span) and 0.285 t/m system-wide (669 t / 2,347 m, which includes double track).
- No sourced galvanizing price ($/lb or $/ton) for large structural members was found.

---

## 2. What are current (2024–2026) US unit prices, and how are steel prices trending?

### Takeaway
Erected, painted or galvanized structural steel in Minnesota and its neighbours costs about **$3.4–6.2/lb ($6,800–12,400 per short ton)** on 2023–2025 bids. Overhead sign trusses are the cheapest at **$3.7–4.8/lb**. Bridge girders are higher, and small complex pieces reach $8–13/lb. Drilled shafts cost about **$200–400/LF for 36–48 in** in the Upper Midwest and about **$1,025/LF for 72 in**. MnDOT's shaft footing concrete for sign structures is about **$3,400/CY all-in**. Small precast prestressed beams run **$370–620/LF**. Bridge steel prices rose about 57% from 2020 to 2025 and have eased about 10% from their 2023 peak.

### Cited Findings
- MnDOT 2025 and 2024 structural steel, sign-structure steel, footings, bearings, joints and beams are listed in section 1. — [MnDOT ABP 2025](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39047462); [MnDOT ABP 2024](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=38747532)
- MnDOT publishes average bid price reports, historical bid files and a Construction Cost Index from its cost-estimating unit. Cost index documents run to 2024 Q2. — [MnDOT Cost Estimating](https://www.dot.state.mn.us/pre-letting/cost-estimating/index.html); [MnDOT Cost Index folder](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/Urlsearch?columns=docnumber,docname,app_id&folderid=28496665)
- **WisDOT structural steel HS was $3.73–3.76/lb in FY2025–26.** — [WisDOT](https://www.wisconsindot.gov/hccidocs/contracting-info/average-unit-price.pdf)
- **SDDOT structural steel was $3.45/lb in 2024, against $1.42 in 2020.** — [SDDOT](https://dot.sd.gov/media/qqhgg24h/2024-bid-item-price-report.pdf)
- **Maryland SHA** publishes a monthly "Fabricated Structural Steel" price index for escalation clauses, $/cwt. A search snippet reported $55/cwt in July 2025 and about $60–77/cwt in mid-2026. This is a material index, not an erected price, and it was not verified directly. — [MDSHA Steel 07.2025](https://roads.maryland.gov/OOC/Steel.07.2025.pdf)
- **TxDOT FY2025 low-bid averages for whole bridges ($/sf of deck):**
  - All types: $135.
  - Prestressed U-beam: $135.
  - TX I-beam: $122.
  - Steel I-beam: $346.
  - **Steel trapezoidal (box) girders: $628/sf.**
  
  On mixed bridges the steel portions ran $193–525/sf, against $112–212/sf for the concrete portions. — [TxDOT 2025 Bridge Unit Costs](https://www.txdot.gov/content/dam/docs/division/brg/publications/unit-costs-2025.pdf)
- PPI for fabricated bridge steel: 2020 = 100, 2023 peak 174, May 2025 157. — [FRED WPU10740553](https://fred.stlouisfed.org/series/WPU10740553)
- Drilled shaft prices: TN soil $315/VF, rock $1,875/VF ([TDOT](https://www.tn.gov/content/dam/tn/tdot/construction/previous_lettings/Const_aup2024.pdf)); WI 36–48" $201–408/LF ([WisDOT](https://www.wisconsindot.gov/hccidocs/contracting-info/average-unit-price.pdf)); MnDOT 72" earth $1,025/LF ([MnDOT 2024](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=38747532)).

### Inferences
- For PRT budgeting, I would use **$4.5–5.0/lb ($9,000–10,000 per short ton) erected and galvanized** for a repetitive light truss or box. That is anchored on the MnDOT sign-truss steel ($4.32/lb in 2025), which is the nearest product: shop-fabricated galvanized trusses erected over live traffic. Use **$6–7/lb** for bridge-grade fracture-critical or curved members, and $8–13/lb for one-off small pieces.
- WisDOT's "Drilling Shaft" items appear to price the drilling only, with concrete paid separately. MnDOT's "Concrete Footing (Overhead Shaft)" at $3,426/CY appears to be the all-in shaft price. A 36–42 in × 20–30 ft shaft (5–11 CY) therefore costs about **$17k–38k**, consistent with WisDOT's $6–17k single-shaft sign foundations for lighter sign loads (interpretation of item definitions; not confirmed in specs).
- The 2020→2023 steel spike shows that a multi-year, 100+ mile program carries real commodity risk: ±20% on the steel line.

### Gaps
- RSMeans, ENR and AISC national $/ton erected figures were not accessed; they are paywalled.
- No crane rental or erection-crew day rates were found from a citable source.
- MnDOT's Construction Cost Index numeric series after 2024 Q2 was not extracted.

---

## 3. What do Minneapolis soils, frost and the AASHTO vehicle-impact rule do to columns and foundations?

### Takeaway
For a light guideway, ordinary column loads are small: roughly 10–20 t vertical per column, with wind and overturning governing. They can be carried on a single 3–4 ft drilled shaft or a small four-pile cap, at **$20k–50k per foundation**. The **AASHTO 600-kip truck-impact load** is the dominant column cost wherever a column stands near traffic without a barrier. Agencies treat columns of 30 in or less as most vulnerable. Kentucky only exempts "massive" piers of at least 40 sf in section and 5 ft minimum dimension. Meeting the load directly, or with a 54-inch TL-5 barrier, plausibly **doubles to quadruples the column-plus-foundation cost** at affected sites.

### Cited Findings
- The AASHTO 600-kip equivalent static force comes from full-scale crash tests of rigid columns hit by **80-kip tractor-trailers at 50 mph**. Columns **30 in or less in diameter are the most vulnerable**. A 42-in barrier placed within a few feet of the component still allows a significant collision. — [NCHRP 12-90 Appendices](https://onlinepubs.trb.org/onlinepubs/nchrp/docs/NCHRP12-90_Appendices.pdf)
- **Kentucky practice:** a column with **gross area at least 40 sf, no dimension under 5 ft**, and minimum ties or spirals "may be assumed to have sufficient mass" and needs no collision analysis. Protecting barriers must be **54 in tall** when within 10 ft of the pier; at more than 10 ft, 42 in is acceptable. — [KYTC Transmittal Memo 19-03](https://transportation.ky.gov/StructuralDesign/Transmittal%20Memos/Transmittal%20Memorandum%2019-03.pdf)
- Under AASHTO LRFD 3.6.5, piers within about 30 ft of the roadway edge must resist 600 kip unless protected or exempted by risk analysis (from the prior report). — [TxDOT LRFD manual](https://www.txdot.gov/manuals/brg/lrf/chapter-2--limit-states-and-loads/section-2--loads/vehicular-collision.html)
- Iowa research found its DOT-minimum crash walls kept frame piers from failing under tractor-semitrailer impact. — [Iowa State InTrans, columns under collision](https://cwims.intrans.iastate.edu/wp-content/uploads/2021/03/design_and_detailing_for_columns_under_collision_w_cvr.pdf)
- **Built light-guideway foundations:**
  - Heathrow: 500 mm columns on a pile cap with four CFA piles; the pile caps were shaped to avoid any utility diversion. — [Arup 2014](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)
  - Anderson: 22 in posts on a 4 ft square pad or a 3 ft dia concrete column, with depth by soil; 9 sf footprint per post. — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Anderson designed posts and foundations for maximum side load, including **150 mph crosswinds**. He says a hanging-vehicle design doubles foundation moment and so roughly doubles post and foundation cost. — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)

### Inferences
- **Load check (my arithmetic):**
  - A 25 m span at 0.3 t/m steel plus 0.24 t/m planks plus covers and equipment (about 0.1 t/m) gives about 16 t of dead load per span.
  - Live load: about 2–3 vehicles of 0.8 t per span at close headway, or roughly 2 t.
  - Per column, that is about **16–20 t vertical**, of the same order as the "~10 t" in the assignment.
  - Lateral wind on a covered 1–1.2 m deep section at Minneapolis design wind speeds is plausibly 5–10 kN/m, giving an overturning moment at the base of roughly 1–2 MN·m. That suggests a 0.5–0.6 m steel tube on a 0.9–1.2 m (3–4 ft) shaft about 6–10 m (20–30 ft) deep in glacial till.
- **Minneapolis ground:** sand-and-gravel outwash and glacial till over Platteville limestone and St. Peter sandstone downtown (background knowledge, not sourced here). Shafts in dense till are routine; casing is needed in saturated outwash. **Frost:** Minnesota's building code requires footings about 42 in deep in the southern zone, including Hennepin County, and 60 in in the north (background knowledge; verify Minn. R. 1303.1600). Any shaft goes far below this, so frost matters only for shallow spread footings and for frost-jacking of shallow utilities.
- **Impact share (estimate):**
  - An unprotected impact-rated column needs either a massive section (about 5 ft dimension, meaning a concrete column and roughly a 6 ft shaft, e.g. 40 ft × $1,025/LF ≈ $41k for the shaft alone) or a 54 in TL-5 barrier run.
  - The upgrade likely costs **$40–150k per column**, against a base column-plus-foundation cost of about $45–65k.
  - So the impact requirement can be **40–70% of column-plus-foundation cost at affected sites**. Network-wide it is about 10–60% of columns, depending on how many columns can sit in medians, behind curbs beyond about 30 ft, or on private parcels.
  - Placing columns outside the AASHTO zone, or claiming risk-analysis exemption for low-speed (≤30–35 mph) city streets, is one of the largest controllable cost levers.

### Gaps
- No Minneapolis geotechnical boring summary or MnDOT/Hennepin County drilled-shaft design data were retrieved.
- No published cost of a crash-rated pier versus a standard pier exists; the impact cost range is my estimate.
- Whether Minneapolis or Hennepin County would apply AASHTO 3.6.5 to a transit structure on a 30 mph city street is unresolved.

---

## 4. What do power rail, battery charging and wayside control/communications cost per mile?

### Takeaway
The wayside power and control share of light-guideway cost is small. Anderson priced power rails at about **$77k per mile (2010)**, roughly **$114k in 2025** for the rail alone. Older APM cost breakdowns put **power, signals and control at 6–7% of system cost**. A battery-plus-station-charging design moves most power cost into stations and vehicles. Heavy-rail CBTC (MTA, about $25–50M per mile) is not a meaningful comparator for a passive PRT guideway. A planning range of **$0.15–1.5M per mile for power and $0.4–2.5M per mile for wayside comms and control** is my estimate.

### Cited Findings
- Anderson's power rail cost was **$14.60/ft ($77,100 per mile)**. He found on-vehicle LIMs plus power rails cheaper than in-guideway LIMs. — [Anderson 2016 §9.6](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf) (also in the prior notes)
- Irving's copper conductors (4 bars, 23 lb/ft) were $142k of $614k per mile of direct cost in 1973 (prior notes). — [Irving 1978](https://inist.org/Library/1978.Irving.Fundamentals%20of%20PRT.pdf)
- **Urbanaut APM breakdown:** elevated guideway including foundations was 41.8% of $28M per mile; **"electrical power, signals and control" 6–7.2%**; stations 8.5–10%; rolling stock 25–26.8%; fees and contingency about 10%. — [Urbanaut intermediate system](https://faculty.washington.edu/jbs/itrans/link14rev.htm); [earlier version](https://faculty.washington.edu/jbs/itrans/link13rev.htm)
- **Heavy-rail CBTC benchmark:** the NYC MTA cut its signal-modernization baseline from **about $50M per mile to $25M per mile**. — [Streetsblog NYC, May 2025](https://nyc.streetsblog.org/2025/05/15/not-the-same-ol-mta-cost-of-upgrading-subway-signals-is-cut-in-half)
- Heathrow ULTra uses battery vehicles charged at stations, with no power rails. Its cross-members carry the cable tray, and its side beams carry the "control and safety equipment." — [Arup 2014](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)

### Inferences
- **Power rail, 2025 estimate:**
  - Rail plus insulators and installation: about $0.1–0.3M per mile, from Anderson inflated plus a margin for heated and covered rail in Minneapolis.
  - Rectifier substations every 1–2 miles: perhaps $0.5–1.5M each (no source found).
  - Total: about **$0.4–1.5M per mile**.
- **Battery option:** about $0.1–0.2M per mile wayside (only feeder cabling to stations); charging pads are counted with stations.
- **Comms and control:** fibre backbone (about $50–150k per mile buried or tray-mounted), radio access points every 200–400 m, position-reference tags and switch-zone sensors give about **$0.4–2.5M per mile** (estimate).

### Gaps
- No sourced modern $/mile for APM wayside ATC or communications, or for APM power distribution, was found. US APM contracts (e.g., LAX, DFW) do not publish wayside splits.
- No sourced cost for inductive wayside charging per berth was found.

---

## 5. What do pedestrian bridges and skyways (the closest built analogues) cost?

### Takeaway
Light pedestrian bridges and skyways are the nearest built analogues but are poorly documented per foot. Bid averages and planning figures suggest **$150–650 per sf of deck**. For a 5–6.5 ft wide PRT guideway (about 26,000–34,000 sf per mile), that implies roughly **$4–22M per mile**, which brackets the model's hard cost before urban premiums. Minnesota project totals (about $4M skyways, $6–10M highway-crossing pedestrian bridges, up to $35M for a river crossing) are dominated by fixed costs: ramps, elevators, enclosures and approaches.

### Cited Findings
- FHWA 2025 bridge replacement unit costs: **Minnesota $208–213/sf**, national $393–410/sf (prior notes). — [FHWA](https://www.fhwa.dot.gov/BRIDGE/nbi/sd2025.cfm)
- TxDOT FY2025: steel trapezoidal girder bridges **$628/sf**, steel I-beam $346/sf, all types $135/sf. — [TxDOT 2025](https://www.txdot.gov/content/dam/docs/division/brg/publications/unit-costs-2025.pdf)
- WisDOT prefabricated steel truss pedestrian bridge: **$205,000–625,000 per structure** (FY2024–25). — [WisDOT](https://www.wisconsindot.gov/hccidocs/contracting-info/average-unit-price.pdf)
- A secondhand claim that FHWA estimates pedestrian bridges at **$150–250/sf**, or $1–5M per installation. The FHWA original was not found. — [UNC CED](https://ced.sog.unc.edu/pedestrian-bridges-connecting-people-with-communities/)
- Providence's pedestrian bridge was reported at about **$1,470/sf**, an outlier. — [GoLocalProv](https://www.golocalprov.com/news/is-providences-pedestrian-bridge-the-most-expensive-ever)
- The Vikings stadium pedestrian bridge (Minneapolis) was estimated at $7M in 2015; both bids came in near $10M. — [MPR News 2015](https://www.mprnews.org/story/2015/10/23/projected-costs-leap-for-vikes-stadium-walking-bridge); [CBS Minnesota](https://www.cbsnews.com/minnesota/news/vikings-stadium-pedestrian-bridge-over-budget)
- A planned Minneapolis Mississippi pedestrian bridge (North to Northeast) is estimated at **up to $35M** for the bridge alone. — [AOL/Star Tribune syndication](https://www.aol.com/pedestrian-river-bridge-connecting-north-024700581.html)
- Edina Rosland Park pedestrian bridge over Hwy 62: about **$6M planning estimate**. A $5.58M figure is listed on a bid-tracking site, but its award status is inconsistent. — [ConstructConnect](https://projects.constructconnect.com/details/6713768-rosland-park-pedestrian-bridge-trails%26find_loc=minnesota-55439)
- Minneapolis skyways: the system is about 9.5 miles long with about 101 bridges, about half of them 50–100 ft long. A stadium skyway to a parking ramp reportedly cost **$4.3M**; length was not given (search summary, secondhand). — [Wikiwand: Minneapolis Skyway System](https://wikiwand.com/en/Minneapolis_Skyway_System)

### Inferences
- A typical 50–100 ft Minneapolis skyway at a few million dollars works out to roughly **$40–80k per linear foot**, or $200–400M per mile-equivalent. These are enclosed, heated, glazed, building-to-building structures with no repetition, so they set an upper bound on "one-off" cost and are **not** a guide to repeated guideway.
- The deck-area method (PRT width × bridge $/sf) gives **$4–22M per mile**, consistent with the model's $7–47M hard cost once the urban premium is excluded.

### Gaps
- No Minneapolis skyway cost per linear foot from a city or builder source was found.
- No itemized long multi-span pedestrian or bike viaduct cost was found. The closest analogues, such as long elevated bikeways, were not located in this pass.

---

## 6. What do snow and ice measures, corrosion protection, erection and soft costs add?

### Takeaway
**Snow measures** range from almost nothing (Anderson's open bottom slot, no heating) to costly (Morgantown's glycol-heated trough). Covers are a moderate line at roughly **$0.6–1.6M per mile (estimate)**. **Erection** of light spans is fast: Heathrow erected **1,000 m in one week** working four-hour night windows. Erected unit prices already include much of it, but urban night work and traffic control add a premium the studies leave out. **Soft costs and contingency** (40–75% on top of hard cost in US practice) are the largest single multiplier.

### Cited Findings
- **Anderson's covers:** composite covers with a 3 in top slot and a 6 in bottom slot so snow and ice fall through; "no guideway heating" needed; covers hinged for maintenance. Covers were about 5% of his guideway development budget ($0.45M against $8.3M). — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- Morgantown circulates hot glycol in its running surface and heats its power rails. Snow in the U-channel caused "costly changes to the design" (prior notes). — [TRB SR 185](https://onlinepubs.trb.org/Onlinepubs/sr/sr185/185-055.pdf)
- **Corrosion:** MnDOT organic zinc-rich paint system **$18.59/sf**; clean and paint steel $9.45/sf (2023). MnDOT specifies 3309 HSLA (weathering-capable) steel for girders. WisDOT whole-structure epoxy painting runs $30k–179k per structure. — [MnDOT 2023](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=38580318); [WisDOT](https://www.wisconsindot.gov/hccidocs/contracting-info/average-unit-price.pdf)
- **Heathrow erection:** a transporter lifted spans where cranes could not reach. "Despite this very limited time window [four hours at night], 1000m of guideway was erected in one week." Afterwards all work was done from the guideway itself, "avoiding any more interference with ground-level activities." The 18 m module length was chosen to fit UK road-transport limits without escort; loads up to 4 m wide need no special provisions. Planks could be placed after steel erection to lighten lifts. — [Arup 2014](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)
- Anderson estimated **2–4 hours** per foundation, about 1 hour per post, about 2 hours per 90 ft section, and **2–3 months per mile**. — [Anderson 2016](https://www.inist.org/library/2016.Anderson.Contributions%20to%20the%20Development%20of%20PRT-Vol%20I.ATRA%20CPRT.pdf)
- MnDOT mobilization averaged **$445,771 per contract (2025)** and $456,166 (earlier year); design-build mobilization averaged $9.46M. Traffic-control items are mostly bid small or lump-sum. — [MnDOT ABP 2025](https://edocs-public.dot.state.mn.us/edocs_public/DMResultSet/download?docId=39047462)
- Soft costs: 21% in New York against 5–10% in peer countries (Transit Costs Project, prior notes). The Blue Line Extension carries a 32% contingency at 90% design (prior notes).

### Inferences
- **Covers (estimate):** about 2–3 m² of FRP or aluminium panel per metre of guideway, or 3,200–4,800 m² per mile, at about $150–350/m² installed gives **$0.5–1.7M per mile**. Covers also add wind area, raising column and foundation demand by perhaps 10–25%.
- **Heated running surfaces** (Morgantown-style) on the whole network are very unlikely to pay off. Limiting heat to merges, diverges and station approaches costs perhaps $0.1–0.5M per mile-equivalent (estimate).
- **Snow-shedding prohibition (ASCE 21):** open-top designs over streets need drip or ice shields. A covered design or a closed-bottom box handles this inherently.
- **Erection premium:** with crane lifts of 5–10 t (18–25 m spans), a mobile crane of about 50–100 t capacity with a crew can set perhaps 4–10 spans per night shift. Night work, police details and lane closures in Minneapolis likely add **$0.5–4M per mile** over the DOT erected prices (estimate). Cardiff's consultant priced elevated structures 2–3× the contractors' figures for exactly this reason (prior report).

### Gaps
- No sourced $/m price for PRT guideway covers or snow enclosures exists.
- No sourced crane day rates or Minneapolis night-work premium was found.

---

## 7. Does prefabrication and repetition at scale (hundreds of miles) cut costs?

### Takeaway
Evidence of repetition savings is real but modest and mostly qualitative. Florida DOT case studies estimate **about 8% direct-cost savings for a 10-mile precast viaduct (about 1,400 segments) against about 4% for a 0.75-mile one**. Segmental literature cites **2–3 spans per week** per erection front and learning-curve gains from repetitive cycles. Heathrow showed that alignment constraints limited the standard module to 29% of elements. Network-scale savings therefore depend more on **standardizing the alignment** (spans, radii, column positions) than on factory learning alone.

### Cited Findings
- **FDOT EDC case study notes:** a 10-mile viaduct would have about 350 piers and **1,400 precast segments**, allowing more efficient precast pier production, "approximated as an 8% savings in direct cost using prefabricated construction or about double that of the ¾ mile long viaduct." With only 8 segments, setup and learning-curve costs "significantly increase" the direct cost per sf of the prefabricated option. — [FDOT PBEDC CS6 notes](https://www.fdot.gov/docs/default-source/content-docs/structures/edc/files/PBEDC_CS6_Notes.pdf)
- Span-by-span erection achieves about **2–3 spans per week** on average. — [FDOT EDC CS6 notes](https://www.fdot.gov/docs/default-source/content-docs/structures/edc/files/EDC_CS6_Notes.pdf)
- PCI: urban elevated viaducts were erected at "two to three complete spans of 120 to 150 ft (35 to 45 m) per week." — [PCI JL-75, Ten Years of Precast Segmental Construction](https://pci.org/PCI_Docs/Design_Resources/Guides_and_manuals/references/bridge_design_manual/JL-75-January-February_Ten_Years_of_Experience_in_Precast_Segmental_Construction-A_Special_Report.pdf)
- A highly repetitive, standardized construction cycle "brings the number of man-hours to a minimum, due to the advantages of the learning curve." Segmental construction is competitive only above a minimum length with a straightforward layout. — [PCI JL-83, Segmental Bridge Construction in Europe](https://pci.org/PCI_Docs/Design_Resources/Guides_and_manuals/references/bridge_design_manual/JL-83-May-June_Status_of_Segmental_Bridge_Construction_in_Europe.pdf)
- Heathrow: only 29% of elements were the standard 18 m module, though one design covered 76% of elements. Arup projected cost reductions from more standard elements in future networks. Fabrication (cutting and welding) can double steel cost over basic supply, which argues for designs built from rolled sections with minimal welding. — [Arup 2014](https://arup.com/globalassets/downloads/arup-journal/the-arup-journal-2014-issue-1.pdf)

### Inferences
- At hundreds of miles (roughly 12,000–30,000 spans), a dedicated fabrication line plus jigs for 3–5 standard curve radii could plausibly reach an 80–90% learning curve on fabrication labour. That is a standard manufacturing assumption, **not sourced for bridges**. Fabrication labour is perhaps half of erected steel cost, so this would cut the superstructure line by perhaps 15–30% over the program. Foundations, utilities and traffic control learn far less, because each site differs.
- A realistic program-scale saving on total hard cost is therefore about **10–20%** (estimate), consistent in direction with FDOT's 8% at only 10 miles.

### Gaps
- No quantified learning-curve coefficient (cost decline per doubling of units) for bridge girders or modular viaducts was found.
- No data were found on modular bridge programs at the scale of hundreds of miles. China's standardized HSR box-girder viaducts are the obvious analogue, but costs were not retrieved.
