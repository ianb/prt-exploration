# Minneapolis on real streets (versions 2 and 3)

The half-mile grid (version 1, [minneapolis-v1.md](minneapolis-v1.md)) was
a way to get the simulator running. This version lays the guideway over
actual Minneapolis streets, picked automatically to reach the most people and
jobs per mile of guideway.

![The street network](img/street-network.png)

![Downtown, following the rotated street grid and its one-way pairs](img/street-downtown.png)

## Rules

- **Elevated over streets.** The guideway can follow any public street:
  arterials, collectors, and local through-streets that run at least 2.5 km
  (32nd St is the kind of scale in mind). Local streets carry a 15% cost
  penalty. Freeways, ramps, alleys and parkways are excluded. So is the
  Midtown Greenway, since an elevated line doesn't suit its trench.
- **River crossings only on existing bridges.** The guideway can only go
  where a street goes, so it crosses the river only where a street bridge
  already does. The current layout uses 6 bridges.
- **Direction follows traffic.** A street that's one-way for cars gets one
  one-way beam in the same direction, so downtown's one-way pairs become
  guideway pairs. Two-way streets get twin beams on shared columns. A one-way
  piece that would strand vehicles is upgraded to twin.
- **Junctions.** Grade-separated, with a ramp for every turn. Each ramp has a
  slow-down lane, a curve sized by the turning angle, and a speed-up lane. A
  line that ends gets a turnaround loop.
- **Stations.** Off the line, with 10–16 sawtooth bays each, at least 300 m
  apart. They're placed one at a time where they reach the most people and
  jobs not yet within walking distance, so spacing is tight where it's dense
  and wide where it isn't. Each spot is checked against county parcel
  records for a plausible site nearby: vacant land, commercial or industrial
  land with no building (often parking), lightly built commercial property,
  or public land other than parks. 220 of 287 sites have one. This is only a
  plausibility check, not real site selection.
- **A quarter mile is a goal, not a rule.** Coverage is reported at a
  quarter, a third and half a mile.

## How the layout is chosen

1. **Candidates:** street pieces between intersections, from Hennepin
   County's centerline data.
2. **Corridors:** chosen about a mile of one street at a time, starting from
   the busiest and growing outward. Each step adds the connected stretch that
   brings the most new people and jobs within 300 m per km of guideway, with
   a bonus for continuing along the same street. It stops at a budget of
   170 km of street.
3. **Loops:** dead ends are joined to the rest of the network by the shortest
   street route, up to 3 km, preferring to carry straight on.
4. **Shortcuts:** sample trips between busy points and compare the guideway
   route with the street route. Where the guideway is at least 30% longer,
   add the street route, up to 30 km of extra street in total.
5. **Stations:** greedy placement, as above.

`npm run build:network` rebuilds the network and both demand tables. Inputs:
`scripts/fetch-streets.mjs` and `scripts/fetch-parcels.mjs` (Hennepin County
GIS), plus the census and survey data in [data-sources.md](data-sources.md).

## The result

| | |
|---|---|
| Streets with guideway | 138 miles (twin 111, one-way 27) |
| Beam length (both directions) | 249 miles |
| Station sites | 287 (528 one-direction stations) |
| …with a plausible site nearby | 220 |
| River bridges used | 6 |
| Turn ramps / line-end turnarounds | 797 / 18 |
| People + jobs within a ¼ mile walk | 76% |
| …within ⅓ mile / ½ mile | 86% / 91% |

Walking distance is approximated as straight-line × 1.25.

## Simulation: 4–5 PM, travel-survey demand, 0.5 s headway

| Trips/hour | Share of peak trips | Fleet | Average wait | Result |
|---|---|---|---|---|
| 1,500 | 2% | 1,584 | 37 s | Easy |
| 5,000 | 7% | 2,112 | 64 s | Works |
| 7,500 | 10% | 2,640 | 70 s | Works, no stations overflowing |
| 12,000 | 16% | 3,696 | 95 s | Strained but flowing; some stations overflow |

At 12,000 trips/hour the half-mile grid gridlocked. The street network
copes better, mostly because its lines and stations follow where the people
and jobs are.

## Door-to-door times compared with how people travel now

Median minutes by straight-line trip distance, at 7,500 trips/hour. PRT
includes about 3 minutes of walking at each end, plus the wait and 15 s each
to board and get off. The other modes are the travel survey's reported
door-to-door times for trips inside Minneapolis.

| Distance | PRT | of which riding | Car | Transit | Bike | Ride-hail |
|---|---|---|---|---|---|---|
| 1–2 km | 14 | 5 | 7 | 21 | 14 | 7 |
| 2–3 km | 16 | 7 | 11 | 20 | 18 | 8 |
| 3–5 km | 18 | 9 | 13 | 30 | 14 | 25* |
| 5–8 km | 21 | 13 | 17 | 37 | 27 | 12* |
| 8–15 km | 24 | 16 | 21 | 47 | 96* | – |

\* Few survey trips in these cells.

- **PRT beats transit at every distance**, usually by about half.
- **It's about even with bikes** and beats them on longer trips.
- **It's 4–7 minutes slower than driving.** The time in the vehicle is about
  the same as a car's whole trip; the gap is the walk at each end.
- **Routes are indirect.** The median route is 1.8× the straight-line
  distance, against 1.5× on the grid, because of one-way pieces, missing
  cross-connections and slow turns.

Levers to close the gap with the car:

- denser stations, for shorter walks;
- higher line speed on long straight runs (15 m/s is 34 mph);
- more crosstown lines, for more direct routes;
- faster boarding.

## Version 3: every line one-way

Single beams are thinner and less intrusive than twin guideway, so version 3
uses only one-way lines. Traffic direction on the street doesn't matter; the
guideway can run either way.

![Version 3: one-way lines only](img/oneway-network.png)

**Changes from version 2:**
- **No twin beams.** Every line has a way back: any link whose loss would
  cut the network in two is joined into a loop by the shortest street route
  (up to 3 km), or dropped if there's none. 62 loops were closed this way and
  4.8 km dropped.
- **Directions are optimized.** It starts from a direction for every line
  that keeps everything reachable, then flips lines one at a time whenever
  that shortens demand-weighted travel and keeps everything reachable.
- **Junction costs.** Corridor choice counts a four-way crossing as 0.6 km of
  extra guideway (two levels and two turn ramps), and a three-way junction as
  0.15 km.
- **Freeways** are candidates, at a 30% cost penalty. 6 miles were used.
- **Stations** stay about 155 m or more from any junction (ramp clearance
  plus the station's own length). Curves elsewhere are fine.

**Cost.** The SIKA report (Swedish government, 2003 prices) puts an elevated
twin guideway at about 1.5× the cost of a single one per km, since columns
and foundations are shared ([SIKA](https://issuu.com/simplylovelife/docs/sika_prt_report/71)).
On that basis:

| | Version 2 (mostly twin) | Version 3 (one-way) |
|---|---|---|
| Street miles | 138 | 148 |
| Beam miles | 249 | 148 |
| Cost in single-beam-equivalent miles (about) | ~205 | 148 |
| Station sites / one-direction stations | 287 / 528 | 273 / 273 |
| Junctions: crossings / tees | – | 73 / 230 |
| People + jobs within ¼ / ⅓ / ½ mile walk | 76 / 86 / 91% | 76 / 84 / 89% |
| Median route vs straight line | 1.77× | 2.06× |

**Door-to-door times**, median minutes at 7,500 trips/hour, 4–5 PM:

| Distance | One-way | Twin (v2) | Car | Transit | Bike |
|---|---|---|---|---|---|
| 1–2 km | 14.5 | 14 | 7 | 21 | 14 |
| 2–3 km | 16.4 | 16 | 11 | 20 | 18 |
| 3–5 km | 18.8 | 18 | 13 | 30 | 14 |
| 5–8 km | 23.2 | 21 | 17 | 37 | 27 |
| 8–15 km | 27.0 | 24 | 21 | 47 | – |

The one-way network costs roughly 30% less, and trips take 0–3 minutes
longer, mostly on longer trips. It carries 7,500 trips/hour comfortably. At
12,000 it breaks down, and the merge controller's deadlock-breaking lets
vehicles collide. That's a known simulator weakness, not a design result.

## Coordinated merges and ride comfort

**Booked merge slots** replace the earlier rule, where vehicles fell in at a
merge by distance and a deadlock breaker could let them collide:

- **Booking:** about 320 m before a merge, a vehicle books a time to pass it,
  at least one headway from every other booking there and behind the vehicles
  ahead of it on its own approach.
- **Pacing:** it then cruises at whatever speed lets it accelerate back up and
  cross the merge at line speed exactly on time.
- **Station launches** book their slot before leaving the bay.
- **Rebooking:** a vehicle that falls more than a slot behind books again.
- **Safety:** in the last 50 m, vehicles also fall in behind whoever is
  physically closer to the merge.

**Comfort presets** (`comfort=rail` or `comfort=suspended`) set how hard
vehicles corner and how gently they speed up and slow down:

| | Sideways in curves | Speeding up | Slowing down |
|---|---|---|---|
| Rail (top-supported, little banking) | 1.2 m/s² | 1.5 m/s² | 2.0 m/s² |
| Suspended (swings into curves) | 2.2 m/s² | 1.5 m/s² | 2.0 m/s² |

Curve speed is √(sideways accel × radius), so a 30 m corner is taken at
6.0 m/s (13 mph) on rail and 8.1 m/s (18 mph) suspended. These figures are
reasonable assumptions, not researched comfort standards.

**One-way network, 4–5 PM, 0.5 s headway:**

| Trips/hour | Comfort | Average wait | Average ride | Waiting at end of hour | Collisions |
|---|---|---|---|---|---|
| 7,500 | rail | 148 s | 700 s | 807 | 0 |
| 7,500 | suspended | 81 s | 579 s | 262 | 0 |
| 12,000 | rail | 282 s | 846 s | 3,458 | 0 |
| 12,000 | suspended | 193 s | 706 s | 2,552 | 0 |

Median door to door, 7,500 trips/hour:

| Distance | Rail | Suspended | Car | Transit | Bike |
|---|---|---|---|---|---|
| 1–2 km | 17.2 | 15.4 | 7 | 21 | 14 |
| 3–5 km | 22.6 | 20.1 | 13 | 30 | 14 |
| 5–8 km | 26.7 | 24.3 | 17 | 37 | 27 |
| 8–15 km | 31.2 | 28.8 | 21 | 47 | – |

- **Safety:** the merge system is collision-free at every load tried. The old
  rule collided at 12,000 trips/hour.
- **Cost of coordination:** it's somewhat conservative. With the old comfort
  numbers it adds about 10% to ride time compared with the old rule, mostly
  from vehicles slowing early for a booked slot.
- **Rail versus suspended:** suspended is about 10–15% faster door to door.
  Its curves are faster and that keeps queues shorter.
- **Capacity:** about 7,500–10,000 trips/hour for this network. Beyond that,
  riders queue at stations rather than vehicles jamming the line.

## Predictive empty-vehicle positioning

Empty vehicles are now sent ahead of demand:

- **Planning:** every 30 s, each station's expected departures over the next
  10 minutes (from the travel-survey model, hour by hour) are compared with
  the vehicles it will have. That counts idle vehicles, empties already
  heading there, and loaded vehicles arriving in time.
- **Moves:** stations that will be short get empties from the nearest
  stations with more than they need, before riders show up.
- **Start:** the fleet begins placed where the first trips will be.
- **Reactive dispatch** (calling a vehicle once someone is waiting) still
  runs as a backstop.

4–5 PM, 7,500 trips/hour, 2,730 vehicles:

| | Average wait before | Average wait after | Median wait after |
|---|---|---|---|
| Rail | 148 s | 67 s | 0 s |
| Suspended | 81 s | 31 s | 0 s |

**3–7 PM, suspended, 3,822 vehicles.** Demand follows the survey's hourly
pattern, peaking at 7,500 trips/hour at 4 PM.

- **Citywide:** median wait 0 s all afternoon, 90th percentile under 4.5
  minutes, with 1,600 vehicles idle at the end.
- **Downtown runs short.** 224 idle vehicles at 3 PM drain to about 10–30
  by 5 PM while 100–370 people wait. 70–130 empties are on their way in at
  any moment, but they can't arrive fast enough. That's the limited
  guideway into the core: the same downtown capacity limit seen with the
  grid.

## Route length and speed

Measured on actual simulated trips, 4–5 PM, 7,500 trips/hour, trips of 1 km
or more:

| | Rail | Suspended |
|---|---|---|
| Mean straight-line trip | 2.75 km | 2.80 km |
| Mean guideway distance travelled | 6.80 km | 7.00 km |
| Guideway ÷ straight line: mean / median | 2.69 / 2.19 | 2.75 / 2.21 |
| Line top speed | 54 km/h (34 mph) | 54 km/h |
| Average speed while moving | 34.6 km/h (21.5 mph) | 42.7 km/h (26.5 mph) |
| Ride speed along the guideway, boarding to getting off | 33.2 km/h | 40.6 km/h |
| Ride speed as the crow flies | 13.4 km/h (8.3 mph) | 16.3 km/h (10.1 mph) |

The vehicles aren't slow: suspended averages 80% of top speed while moving.
**The route is.** A typical trip travels 2.2–2.7 times the straight-line
distance. Bringing that down to about 1.3× (a street grid's usual ratio)
would roughly halve ride times. The causes are the one-way network's large,
irregular loops, few cross connections, and some lines dropped where no
loop could be closed.

## Two-way bridges and a merge-order fix

A traffic jam in the viewer (Northeast, 4–5 PM, 5,000 trips/hour) led to two
changes.

**Every run that crosses water is two-way.** Bridges are wide enough for two
beams, and there are only five river crossings in the network:
- 8th Ave / Plymouth Ave;
- Lowry Ave;
- Central Ave / 3rd Ave;
- Washington Ave;
- 10th Ave.

With one-way crossings, all of Northeast's traffic to downtown funnelled
through the one southbound bridge near it, and queued back up Central Ave.
- The direction step treats these runs as two-way.
- Where a two-way piece meets a junction whose other lines all point the
  wrong way, it gets a turnaround loop.
- This adds 6.4 km of beam, and builds can turn it off with
  `--twoWayBridges=0`.

**Merge slots follow the physical order on each approach.** A vehicle that
fell behind its merge booking booked again at the back of the list, behind
vehicles queued behind it on the same lane. Those vehicles then waited for it
while it waited for its late slot, and the whole line crept along at walking
pace. Now, each step, the slot times on each approach are handed out in the
order the vehicles will actually arrive.

At 7,500 trips/hour with 6 vehicles per station, after an hour:

| | Before | After |
|---|---|---|
| Vehicles stopped on the guideway | 1,152 | 36 |
| Trips completed | 4,553 | 6,002 |
| Busiest line | 800 vehicles/hour | 1,400 vehicles/hour |
| Average speed while moving | 40 km/h | 46 km/h |

Median door to door:

| Trip length | 1–2 km | 2–3 km | 3–5 km | 5–8 km | 8–15 km |
|---|---|---|---|---|---|
| Minutes | 14.8 | 16.9 | 19.2 | 23.0 | 28.2 |

There were no collisions.

## Diagnostics, station queueing and empty vehicles

`scripts/diagnose.mjs` runs a simulation and reports what goes wrong. It
takes the same options as `travel-times.mjs`. It reports:
- **Crawling:** vehicles crawling with nothing within 30 m ahead, and why:
  - a merge slot well after they could arrive;
  - slowing for a tight curve ahead;
  - other.
- **Slot order:** merge slots out of physical order on an approach.
- **Empties:** the empty-vehicle share of guideway time, busy pieces of
  guideway that are mostly empties, and how long empty trips take compared
  with the direct route. It also lists the stations whose empties arrive
  slowest.
- **Docking:** stations where a vehicle can't dock because idle vehicles fill
  the bays.
- **Launches:** how long vehicles wait to launch.
- **Waits:** stations with the longest rider waits.

For Minneapolis at 4–5 PM, 7,500 trips/hour, 6 vehicles per station:
- **Merge order:** no slots out of order, now that the fix is in.
- **Crawling:** mostly vehicles pacing down for very tight turn ramps, about
  15 km/h. That's a geometry limit, not a fault.
- **Empties:** 17–20% of vehicle time on the guideway. An empty trip takes
  about 1.2× the free-flow time, so they aren't getting stuck.
- **Launches:** median 3 s, 90th percentile 7 s.
- **Waits:** one station dominates. Washington Ave at the University
  (station 299) expects about 590 departures an hour at 4–5 PM, against few
  arrivals. Its oldest rider waited 30 minutes while its bays sat empty.

The cause at station 299 is empty supply:
- A station only calls empties while vehicles docked or on their way are
  fewer than its bays. That rule exists so that surplus vehicles don't circle.
- With empties 5–8 minutes away, the cap holds this station to about 300
  departures an hour.

### Changes

**Waiting places on the lead-in track** (`stationQueue`, default 4).
- A vehicle that finds every bay taken waits on the station's lead-in track,
  off the main line. Before, it went to another station, or around the loop if
  it was coming to pick someone up.
- When a vehicle is waiting and the bays hold idle vehicles, one of them is
  sent away at once.
- Otherwise the waiting vehicle takes the next bay that frees up.

**Idle vehicles get out of the way to quiet places.**
- The simulator keeps a smoothed measure of traffic on every piece of
  guideway.
- When a station sends away an idle vehicle it doesn't need, the vehicle goes
  to a nearby station with room and few expected departures.
- A station whose launches join a busy line (over `hotVph`, 1,200
  vehicles/hour) counts as `hotPenaltyS` (120 s) further away.

**Extra empties for busy stations** (`extraInbound`, default 0).
- A station with riders queueing may have this many bayfuls of extra empties
  on the way.
- Extras only come from stations with more idle vehicles than they expect to
  need.

Results at 7,500 trips/hour (60 minutes):

| Fleet | Settings | Completed | Still waiting | Oldest wait | Average wait | "Station full" |
|---|---|---|---|---|---|---|
| 6 per station | before | 6,004 | 378 | 31 min | 57 s | 2 |
| 6 per station | waiting places | 6,020 | 378 | 30 min | 57 s | 0 |
| 6 per station | + `extraInbound=3` | 5,595 | 539 | 24 min | 62 s | 0 |
| 9 per station | waiting places | 6,066 | 329 | 28 min | 43 s | 0 |
| 9 per station | + `extraInbound=3` | 6,265 | 92 | 8 min | 28 s | 0 |

- The waiting places remove wave-offs and cost nothing.
- The hotspot needs both spare vehicles and permission to call them. With a
  tight fleet, pulling empties from far away to serve it starves everyone
  else. So `extraInbound` stays off by default, and is worth turning on with
  a fleet of about 9 per station.
- A bigger fleet alone doesn't fix the hotspot.
- The University area at the evening peak is the network's stadium every
  weekday. It wants a larger station, or several, and more ways in.

## Park crossings and relief lines

Two additions to how the layout is chosen:

- **Park crossings.** Where a street stops at a park (or a rail yard, or
  similar) and carries on in line within 1.2 km, a straight piece of guideway
  joins the two ends. It must not cross a lake or the river. Minneapolis gets
  91 of these.
- **Relief lines.** The city network is now built in two passes
  (`scripts/build-city.sh`).
  - The first pass lays out the lattice as before.
  - The evening peak is then simulated on it, and `scripts/edge-loads.mjs`
    records vehicles per hour on every piece of guideway.
  - The second pass halves the line spacing within 700 m of guideway carrying
    more than 500 vehicles/hour. The lattice then adds parallel lines there,
    and stations follow the lines. The floor is 200 m spacing.

Evening peak, 7,500 trips/hour, median door-to-door minutes:

| network | 1–2 km | 2–3 km | 3–5 km | 5–8 km | 8–15 km | route / straight line | walk coverage (¼ mi) | stations | miles |
|---|---|---|---|---|---|---|---|---|---|
| before | 14.9 | 16.9 | 19.2 | 22.9 | 28.5 | 2.57 | 80.3% | 384 | 190.8 |
| park crossings | 15.2 | 17.1 | 19.6 | 23.4 | 27.9 | 2.84 | 85.0% | 396 | 199.1 |
| park crossings + relief (now the default) | 14.6 | 16.4 | 18.7 | 22.7 | 26.6 | 2.53 | 86.4% | 413 | 199.0 |
| + parkways | 16.1 | 18.1 | 20.2 | 24.2 | 32.6 | 3.04 | 84.7% | 403 | 204 |

What the runs showed:

- Park crossings reach about six more percent of people within a quarter
  mile. Taken alone they add a little to ride times.
- With relief lines, the network is faster in every distance band, on about
  the same mileage.
- Some of the difference between variants is how the direction search
  happens to settle, so a half-minute difference is near the noise.
- Parkways (the Grand Rounds) are still left out by default (`--parkways=1`
  allows them). They wind round the lakes, and as one-way lines they made
  routes much longer. They also left the fleet short, so fewer trips were
  completed.
- **Load is not near capacity.** The busiest guideway carries about
  1,350–1,600 vehicles/hour (3rd Avenue, Washington Avenue, 26th Street).
  That is about a fifth of a line's capacity at half-second headways. Relief
  lines help because riders get shorter, more direct routes, not because
  lines were full.

## Express interchanges kept apart

On the regional express network, I-35W and Hwy 62 each put an interchange on
Nicollet Avenue within about 60 m of each other. Their ramps were 5 m long,
taken at 3 m/s, and they were where most crawling and deadlocks happened.

- Interchanges of different express lines must now be at least 400 m apart
  (`interchangeMinSep`). A twin carriageway running parallel can still share
  a crossing.
- A crossing in the middle of a street block needs 100 m clear of the cross
  street's intersections (`interchangeClear`).

## Two-way upgrades where a barrier is crossed only one way

North Minneapolis to Bryn Mawr and Uptown showed a lattice failure. Every
line crossing the Bassett Creek / I-394 / rail-yard band west of downtown
ran north. Southbound riders went round through downtown: Golden Valley Rd &
Penn to Bryn Mawr (2.1 km apart) took 20.9 min, against 3.0 min the other
way.

Flipping one run at a time can't fix this. Opening a southbound path without
breaking the northbound one needs two runs changed together.

The builder now has a step after the direction search that gives some runs a
beam each way (`twinKm`, default 12 km of street):

- Each round tries every run as two-way and keeps the one with the biggest
  gain per km.
- The score uses sources spread evenly over the city (one per grid cell)
  and squares each route/straight-line ratio, so the worst detours count
  most.
- The activity-weighted score used for directions mostly samples downtown,
  and picked short downtown blocks instead.

Results:

- 35 runs, 12 km, mostly in North Minneapolis, Chicago Ave, Bloomington Ave,
  Dupont Ave and a few downtown blocks.
- Golden Valley Rd & Penn to Bryn Mawr: 20.9 to 8.5 min.
- Penn & Broadway to Uptown: 20.4 to 15.5 min.
- Citywide route/straight ratio: 2.53 to 2.37.

Evening peak, median door-to-door minutes:

| network | 1–2 km | 2–3 km | 3–5 km | 5–8 km | 8–15 km | route ratio | ¼ mi coverage | stations | miles |
|---|---|---|---|---|---|---|---|---|---|
| park crossings + relief | 14.6 | 16.4 | 18.7 | 22.7 | 26.6 | 2.53 | 86.4% | 413 | 199.0 |
| + two-way upgrades (default) | 14.7 | 16.1 | 18.5 | 21.8 | 26.3 | 2.37 | 84.8% | 410 | 206.7 |

The region builds leave this step off for now (`--twinKm=0`). Each round
tries every run, which is slow at regional size.

## Express interchanges: final fixes

Two more express-line fixes:

- **Twin carriageways no longer share a cross street.** They are 10–40 m
  apart, so their ramps overlapped on a few metres of street. Their
  interchanges now alternate along the freeway: 400 m from any other
  interchange.
- **Freeways that meet now pass over each other.** TIGER joins their
  carriageways at shared nodes, which had made 4 m freeway-to-freeway ramps.

Regional express network (base spacing + express), evening peak, 12,000
trips/hour, 60 minutes:

| | collisions | deadlocks broken | waiting at end | oldest wait | completed | crawling samples |
|---|---|---|---|---|---|---|
| before | 8 | 124 | 571 | 29 min | 7,421 | 8,016 |
| after | 0 | 0 | 109 | 16 min | 8,281 | 1,680 |

Express mileage fell from 317 to 230 km of carriageway. Stretches that can
no longer get two interchanges of their own drop out.
