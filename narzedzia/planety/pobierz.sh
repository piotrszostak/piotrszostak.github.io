#!/bin/sh
# Pobiera 24 oryginały planet, słońce i 2 mgławice z Wikimedia Commons do oryginaly/planety/. Istniejące pliki pomija.
# Nazwa pliku = numer planety w lista.mjs.
set -eu
cel="$(dirname "$0")/../../oryginaly/planety"
mkdir -p "$cel"
baza=https://thumb.wikimedia.org/wikipedia/commons/thumb
while read -r nazwa sciezka; do
	[ -s "$cel/$nazwa" ] && continue
	curl -fsSL --retry 3 --retry-delay 5 -A "portfolio-asset-fetch/1.0" -o "$cel/$nazwa.tmp" "$baza/$sciezka"
	mv "$cel/$nazwa.tmp" "$cel/$nazwa"
	echo "OK $nazwa"
	sleep 1
done <<'LISTA'
25.jpg 2/21/Trouvelot_-_Jupiter_-_1880.jpg/500px-Trouvelot_-_Jupiter_-_1880.jpg
26.jpg 0/08/Trouvelot_-_The_planet_Mars_-_1877.jpg/500px-Trouvelot_-_The_planet_Mars_-_1877.jpg
27.png e/ed/In_the_high_heavens_-_Mars_in_1877.png/500px-In_the_high_heavens_-_Mars_in_1877.png
28.png 3/31/Mars_2.png/500px-Mars_2.png
29.png 3/32/Mars_3.png/500px-Mars_3.png
30.jpg c/ca/Hevelius_Map_of_the_Moon_1647.jpg/500px-Hevelius_Map_of_the_Moon_1647.jpg
31.png 0/03/Moon_by_Johannes_hevelius_1645.PNG/500px-Moon_by_Johannes_hevelius_1645.PNG
32.jpg c/c0/Kircher_Mundus_Subterraneus_fire_canals.jpg/500px-Kircher_Mundus_Subterraneus_fire_canals.jpg
35.jpg 3/3f/Mercury_Globe-MESSENGER_mosaic_centered_at_0degN-0degE.jpg/500px-Mercury_Globe-MESSENGER_mosaic_centered_at_0degN-0degE.jpg
36.jpg 8/85/Venus_globe.jpg/500px-Venus_globe.jpg
37.jpg 9/97/The_Earth_seen_from_Apollo_17.jpg/500px-The_Earth_seen_from_Apollo_17.jpg
38.jpg 7/78/Mars_globe.jpg/500px-Mars_globe.jpg
39.jpg 0/04/Hubble_Captures_Vivid_Auroras_in_Jupiter%27s_Atmosphere.jpg/500px-Hubble_Captures_Vivid_Auroras_in_Jupiter%27s_Atmosphere.jpg
43.jpg e/ef/Pluto_in_True_Color_-_High-Res.jpg/500px-Pluto_in_True_Color_-_High-Res.jpg
45.jpg a/af/Uranus_Final_Image.jpg/500px-Uranus_Final_Image.jpg
46.jpg 7/7b/Io_highest_resolution_true_color.jpg/500px-Io_highest_resolution_true_color.jpg
47.jpg d/d7/Europa_from_Voyager_1_Full_Disk_PIA00016.jpg/330px-Europa_from_Voyager_1_Full_Disk_PIA00016.jpg
48.jpg b/b5/Ganymede,_moon_of_Jupiter,_NASA.jpg/500px-Ganymede,_moon_of_Jupiter,_NASA.jpg
49.jpg 8/88/Callisto,_moon_of_Jupiter,_NASA.jpg/500px-Callisto,_moon_of_Jupiter,_NASA.jpg
50.jpg b/bc/Mimas_Cassini.jpg/500px-Mimas_Cassini.jpg
51.jpg 0/02/Enceladusstripes_cassini-edit1.jpg/500px-Enceladusstripes_cassini-edit1.jpg
52.jpg c/c9/Iapetus_as_seen_by_the_Cassini_probe_-_20071008.jpg/500px-Iapetus_as_seen_by_the_Cassini_probe_-_20071008.jpg
53.jpg 2/25/Titan_globe.jpg/500px-Titan_globe.jpg
54.jpg a/a6/Triton_moon_mosaic_Voyager_2_(large).jpg/500px-Triton_moon_mosaic_Voyager_2_(large).jpg
slonce.jpg b/b4/The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg/500px-The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg
mglawica-orion.jpg f/f3/Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg/500px-Orion_Nebula_-_Hubble_2006_mosaic_18000.jpg
mglawica-wise.jpg a/a9/Asteroid_Zips_By_Orion_Nebula.jpg/500px-Asteroid_Zips_By_Orion_Nebula.jpg
LISTA
echo "Gotowe: $(ls "$cel" | wc -l) z 27"
