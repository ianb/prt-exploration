#!/bin/sh
# Door-to-door simulation of each regional variant, 4-5 PM, the same total
# fleet (~13,000 vehicles) and demand (12,000 trips/hour). Two at a time.
cd "$(dirname "$0")/.."
sim() {
  n=$1
  f=$(node -e "console.log(Math.round(13000 / require('./data/$n.json').stations.length))")
  node --max-old-space-size=5000 scripts/travel-times.mjs 100 net=$n region=1 demand=tbi-model hourFrom=16 hourTo=17 \
    tripsPerHour=12000 headway=0.5 fleetPerStation=$f berths=14 measureFrom=20 measureTo=60 ${ACCESS:+access=$ACCESS} > out/tt-$n${ACCESS:+-$ACCESS}.txt 2>&1
}
(for n in network-region-e network-region network-region-ws; do sim $n; done) &
(for n in network-region-ex network-region-x network-region-xs; do sim $n; done) &
wait
