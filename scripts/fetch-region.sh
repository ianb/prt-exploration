#!/bin/sh
# Census TIGER/Line 2024 files for the study region (Minneapolis, St Paul,
# first-ring suburbs, Bloomington and the airport): roads and water for
# Hennepin, Ramsey, Anoka and Dakota counties, and statewide city (place) and
# county-subdivision boundaries. Into data/raw/tiger/.
set -e
D=$(dirname "$0")/../data/raw/tiger
mkdir -p "$D"
cd "$D"
B=https://www2.census.gov/geo/tiger/TIGER2024
for c in 27053 27123 27003 27037; do
  curl -sfO "$B/ROADS/tl_2024_${c}_roads.zip"
  curl -sfO "$B/AREAWATER/tl_2024_${c}_areawater.zip"
done
curl -sfO "$B/PLACE/tl_2024_27_place.zip"
curl -sfO "$B/COUSUB/tl_2024_27_cousub.zip"
for z in *.zip; do unzip -oq "$z"; done
ls *.shp
