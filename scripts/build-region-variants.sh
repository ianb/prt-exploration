#!/bin/sh
# Regional network variants for the suburban-spacing comparison (see docs/region.md).
#   e   same line spacing as the city (600 m) everywhere
#   (none) wider lines (1 km) where people+jobs < 2,500/km2
#   ws  wider lines and stations at least 600 m apart there
# Each with and without express lines along the freeways (x suffix).
cd "$(dirname "$0")/.."
# two-way upgrades (--twinKm) are off for the region for now: each round tries every run, slow at this size
B="node --max-old-space-size=5000 scripts/build-street-network.mjs --region=1 --gridAngles=60,34 --orientSweeps=5 --twinKm=0"
E="--sparseAbs=0 --latticeMinGainAbs=600 --fillMinGainAbs=500 --fillKm=250"
S="--sparseAbs=2500 --fillKm=80"
build() { n=$1; shift; $B --out=$n "$@" > out/build-$n.log 2>&1 && node --max-old-space-size=4000 scripts/build-demand-tbi.mjs --net=$n --region > /dev/null; }
mkdir -p out
case "$1" in
  1) build network-region-e $E; build network-region $S ;;
  2) build network-region-ex $E --express=1; build network-region-ws $S --stationMinSepSparse=600 ;;
  3) build network-region-x $S --express=1; build network-region-xs $S --stationMinSepSparse=600 --express=1 ;;
  *) for g in 1 2 3; do "$0" $g & done; wait ;;
esac
