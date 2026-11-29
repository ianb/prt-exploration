# The region: St Paul, the first ring, Bloomington and the airport

The network now covers 21 cities, not just Minneapolis:
- Minneapolis and St Paul.
- The first-ring suburbs: Richfield, Edina, St Louis Park, Golden Valley,
  Robbinsdale, Crystal, New Hope, Brooklyn Center, Columbia Heights, Fridley,
  St Anthony, Roseville, Falcon Heights, Lauderdale, Maplewood, West St Paul,
  South St Paul and Mendota Heights.
- Bloomington.
- Fort Snelling (the airport).

Two questions:

1. **Suburban spacing.** Should lines and stations be further apart in the
   suburbs, or keep the city's spacing?
2. **Express lines.** Do they make long trips work?

## Data

- **Streets, water and city limits:** Census TIGER/Line 2024
  (`scripts/fetch-region.sh`, `scripts/build-region-geo.mjs`). These replace
  the Hennepin County centerlines used for Minneapolis alone. TIGER doesn't
  separate arterials from residential streets, so the lattice's
  long-straight-street rule does that work.
  - TIGER lists a road once per route where routes run together (I-394 and US
    12, Hwy 100 and the Beltline). Those duplicates are dropped; left in, they
    made parallel copies of the same freeway.
- **People:** 2020 Census block population for the four counties.
- **Jobs:** LODES 2022 jobs by sector.
- **Trips:** the 2023 Travel Behavior Inventory, every surveyed trip with
  both ends in the region. That is 3.7 million weekday trips, 3.0 million of
  them between stations at least 700 m apart. Mean trip lengths by purpose run
  from 3.9 km (school) to 6.9 km (work), against about 3 km in Minneapolis.

Three street grids are recognised:
- the regular north–south grid;
- Minneapolis's downtown, University and riverfront grid at 60°;
- downtown St Paul's grid at 34°.

## The variants

Lines are 600 m apart as in Minneapolis, and 300 m apart where people plus
jobs exceed 16,500 per km². "Suburban" means below 2,500 people plus jobs per
km², which is most of the first ring.

| Variant | Suburban lines | Suburban stations | Stations | Street guideway | Express guideway | Mean walk | People + jobs within ¼ mi / ½ mi |
|---|---|---|---|---|---|---|---|
| **Same as city** | 600 m apart | as needed | 1,305 | 804 mi | – | 388 m | 74% / 93% |
| + express | | | 1,289 | 795 mi | 186 mi, 66 interchanges | 393 m | 72% / 92% |
| **Wider lines** | 1 km apart | as needed | 998 | 524 mi | – | 714 m | 63% / 82% |
| + express | | | 987 | 528 mi | 168 mi, 57 interchanges | 695 m | 62% / 82% |
| **Wider lines and stations** | 1 km apart | ≥ 600 m apart | 910 | 524 mi | – | 725 m | 62% / 82% |
| + express | | | 911 | 528 mi | 168 mi, 57 interchanges | 705 m | 60% / 82% |

Express guideway counts both directions: each freeway carriageway carries its
own one-way beam.

"Same as city" also lowers the bar for adding a line. It accepts lines
reaching at least 600 new people plus jobs per km, where the others need 1,500.
With the higher bar, suburban lines 600 m apart don't qualify and the network
ends up smaller, not denser.

Built with `scripts/build-region-variants.sh`, about 7 minutes for all six.

### Express lines

Express lines run along the freeways in the region:
- I-94, I-35W, I-35E, I-394, I-494 and I-694;
- Hwys 62, 100, 77, 36, 5 and 55;
- US 52 and Hwy 280.

Details:
- They run at 90 km/h (56 mph), with no stations.
- The geometry assumes a rail-type vehicle, which can take a 2.5 km curve at
  that speed.
- Each carriageway is a one-way beam, driving on the right, so the two
  directions sit on opposite sides of the freeway as cars do.
- They join the street lattice only at interchanges. These are the busiest
  crossings, at least 2.5 km apart. Everywhere else an express line passes
  over or under the street lines.
- Joining and leaving use longer acceleration and deceleration lanes.

## Results

All variants are simulated for the same case:
- The 4–5 PM demand from the survey model at 12,000 trips an hour. That's
  about 4% of the region's trips at that hour.
- About 13,000 vehicles, spread evenly over the stations.
- 100 minutes of simulated time.
- Only trips requested between minutes 20 and 60 are counted. That gives long
  trips time to finish, so the results aren't skewed toward short ones.

Run with `scripts/run-region-sims.sh`.

### Median door to door, walking to and from stations (minutes)

| Trip (straight line) | 1–2 km | 2–3 km | 3–5 km | 5–8 km | 8–15 km | 15–25 km |
|---|---|---|---|---|---|---|
| **Same as city** | **18.4** | **21.6** | 25.2 | 29.8 | 35.9 | 46.2 |
| + express | 20.3 | 22.5 | **24.3** | **28.8** | **34.5** | **44.0** |
| **Wider lines** | 27.6 | 30.3 | 34.0 | 40.4 | 48.5 | 61.0 |
| + express | 28.2 | 29.4 | 32.9 | 37.3 | 41.8 | 54.0 |
| **Wider lines and stations** | 28.0 | 30.8 | 34.8 | 40.5 | 47.9 | 61.0 |
| + express | 27.6 | 29.9 | 33.4 | 37.9 | 43.4 | 54.4 |
| *Survey: car* | 7 | 10 | 12 | 15 | 22 | 26 |
| *Survey: transit* | 21 | 20 | 30 | 39 | 49 | 49 |
| *Survey: bike* | 10 | 15 | 14 | 25 | 54 | 61 |

- **PRT rows:** each is the median of about 900–1,900 simulated trips per
  band; the 15–25 km band has only 55–100. Each includes:
  - a walk at each end, using that network's average walk;
  - the wait at the station;
  - the ride.
- **Survey rows:** these are the times people reported for their own trips,
  so they aren't the same trips as the PRT rows. See
  [mode-comparison.md](mode-comparison.md) for same-trip comparisons in
  Minneapolis.

### With a bike for the station legs

Each rider brings a bike in the vehicle (the 3-seat bench has room for one).
They ride to and from the station and take 20 s at each end to roll it in and
out.

| Variant | Station legs, each end (walk → bike) | Saving on every trip |
|---|---|---|
| Same as city | 5.0 → 1.9 min | about 5.5 min |
| Wider lines | 9.2 → 3.2 min | about 11 min |

## What this says

**1. Wider suburban lines cost about 10 minutes on every trip, and most of it
is the walk.**
- With lines 1 km apart, the average walk to a station is 714 m instead of
  388 m. That's 9.2 minutes at each end instead of 5.0, so 8.4 of the roughly
  10 minutes lost per trip are walking.
- The rides are longer too: about half a minute on short trips and 4–7
  minutes on trips over 8 km. There are fewer cross connections, so routes
  wander more.
- The dense layout is the expensive one:
  - 804 street miles against 524;
  - 1,305 stations against 998.

  That's 53% more guideway and 31% more stations for about 10 minutes saved
  per trip.
- People and jobs within a quarter mile of a station: 74% against 63%.

**2. With a bike, wider lines are much easier to accept.**
- Riding to the station cuts the gap between the two layouts from about 10
  minutes to about 5.
- Wider lines with bike access (for example, 5–8 km in about 29 minutes) are
  as fast as the dense layout on foot (about 30).
- So the suburbs could reasonably be built sparser **if** station access is
  designed around bikes, e-bikes and scooters: parking, ramps and vehicles
  that take them. In the city, walking access is still worth the denser grid.

**3. Wider station spacing on top of wider lines is nearly free.**
- Holding stations 600 m apart in the suburbs removes 88 stations (9%).
- The average walk grows by 11 m, and times change by less than a minute.
- Along a sparse line, stations were already spread out by demand, so the
  rule mostly drops stations that served little.
- Keeping the city's rough spacing doesn't buy much here. Line spacing is what
  matters.

**4. Express lines help long trips and hurt very short ones.**
- **On the wider-line network:**
  - 6–7 minutes saved on 8–15 km and 15–25 km trips;
  - 3 minutes saved on 5–8 km trips.
- **On the dense network:** 1–2 minutes saved on trips of 3 km and longer.
- Express beams carry 28% of vehicle-km on the dense network.
- The cost is that 1–2 km trips get about 2 minutes slower on the dense
  network. The likely cause is that the carriageways' directions are pinned,
  which leaves the street lines less freedom when the builder chooses
  directions. That isn't confirmed.
- Express is worth more where the street network is thinner. It isn't a
  substitute for density: wider lines with express are still 6–10 minutes
  slower than the dense layout without it.

**5. Long trips are still slow against a car.** On the best variant (dense
with express):
- 8–15 km takes about 35 minutes door to door, against 22 by car and 49 by
  transit as reported;
- 15–25 km takes 44, against 26 by car and 49 by transit.

PRT beats transit by a wide margin on anything over 3 km, but it doesn't
approach the car. That isn't vehicle speed; vehicles average 42 km/h while
moving. Two things cost the time:

- **Routes are long.** A trip travels 3.2–3.5 times the straight-line distance
  on average, with a median of 2.4–2.6. Trips of 12 km or more are about 1.7–1.8
  times. The lattice is one-way, so you go around a block to turn. On top of
  that, the suburbs have few long straight streets. Lines are broken by lakes,
  rail yards and freeways, and gap-filling pieces become one-way loops.
  Cutting the ratio to about 1.5 would save roughly a quarter of the ride on
  long trips. That would bring 8–15 km trips to around 28 minutes, still
  slower than driving.
- **Walking.** Even the dense layout averages 5 minutes at each end.

## Changes made along the way

- **Lattice lines alternate direction with their nearest overlapping
  neighbour.** Before, alternation went down the whole region's list of
  parallel lines, so two neighbouring suburban streets could end up running the
  same way.
- **Whole lines get their direction first, then single runs.** About
  two-thirds of lattice lines can be set whole without breaking connectivity.
  A whole line can also be reversed as one move in the direction search.
- **Duplicate road pieces are dropped.** This roughly halved the graph and cut
  build time from 45 minutes to 7.
- **`travel-times.mjs` has a measurement window** (`measureFrom`,
  `measureTo`) and a `region=1` option.

## Known problems

- **Station hotspots.** Busy stations, such as Washington Ave SE at the
  University and 6th St downtown, can't launch vehicles fast enough at this
  demand. A few hundred to 1,500 people are still waiting at the end of each
  run, while thousands of vehicles sit idle elsewhere. This is the same
  finding as the stadium study: big generators need larger or multiple
  stations.
- **Collisions with express on the wider-line networks.** The two express
  variants on 1 km lines record vehicle overlaps late in the run (41 and 638
  time-steps with an overlap). They come with the deadlock breaker, which lets
  a stopped vehicle move past its merge order. The dense express network had
  none. Those two rows are probably close to right, but the merge logic at
  express interchanges needs another look.
- **Region-wide average walk.** Walk time uses each network's region-wide
  average, so central-city trips are charged too much walking and suburban
  trips too little.

## Next

1. **Route directness.** This matters more than spacing or express. Options:
   - choose lattice lines for continuity, not only for coverage;
   - add short connectors where one-way loops get long;
   - try two-way beams on a few key suburban arterials.
2. **Bigger stations** at the hotspots.
3. **Same-trip comparisons** of PRT, transit, bike and car for the region, as
   was done for Minneapolis.
