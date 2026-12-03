#!/bin/sh
# Build the Minneapolis network in two passes:
#   1. lay out the lattice from where people and jobs are;
#   2. simulate the evening peak on it, then lay it out again with lines
#      packed closer near the busiest guideway (relief lines).
# Uses the travel-survey demand model if data/raw/tbi2023 is unpacked
# (docs/data-sources.md), otherwise census commutes.
set -e
cd "$(dirname "$0")/.."
mkdir -p out
B="node --max-old-space-size=6000 scripts/build-street-network.mjs"
SIM="headway=0.5 fleetPerStation=6 berths=14"
$B --out=network-pass1 > out/build-network-pass1.log
if [ -d data/raw/tbi2023 ]; then
  node --max-old-space-size=6000 scripts/build-demand-tbi.mjs --net=network-pass1 > /dev/null
  D="demand=tbi-model hourFrom=16 hourTo=17 tripsPerHour=7500"
else
  D="demand=synthetic tripsPerHour=7500"
fi
node --max-old-space-size=4000 scripts/edge-loads.mjs 60 net=network-pass1 $D $SIM > out/loads-network-pass1.txt
$B --loads=out/loads-network-pass1.json > out/build-network.log
rm -f data/network-pass1.json data/demand-tbi-network-pass1.json
node scripts/build-demand.mjs > /dev/null
[ -d data/raw/tbi2023 ] && node --max-old-space-size=6000 scripts/build-demand-tbi.mjs > /dev/null
tail -15 out/build-network.log
