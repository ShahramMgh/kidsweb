# Sources and licences for the pictures in this folder

All pictures: own renders, made with `blender/exact.py` (Blender + Python). No image model was used.

| Picture | Data | Licence, credit to print |
|---|---|---|
| layers, tectonics (land colours) | NASA Blue Marble Next Generation, July (`tx/earth.jpg`) | public domain; "NASA Earth Observatory" |
| layers, tectonics (sea floor relief, 0 Ma map) and pangaea (land and sea, 250 Ma map) | Scotese, C.R. & Wright, N.M. (2018), PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the Phanerozoic, 6 arc minute set, https://doi.org/10.5281/zenodo.5460860 | CC BY 4.0 (licence field of the Zenodo record, read 2027-01-02); credit required |
| tectonics (plates, boundaries) | Bird, P. (2003), An updated digital model of plate boundaries, Geochem. Geophys. Geosyst. 4(3), 1027, doi:10.1029/2001GC000252 (PB2002); GeoJSON by Hugo Ahlenius, Nordpil, https://github.com/fraxen/tectonicplates | ODC-By 1.0; credit required |
| pangaea (today's coastlines and today's Iran moved back to 250 Ma) | GPlates Web Service, https://gws.gplates.org, model PALEOMAP (Scotese) | plate model files are part of the same Zenodo record (Scotese_PaleoAtlas_v3.zip), CC BY 4.0; credit "C.R. Scotese, PALEOMAP; GPlates Web Service" |
| coast mask, outline of Iran, points inside Iran | Natural Earth 1:50m countries | public domain |
| rock, soil and grass grain on the sections | Poly Haven: aerial_grass_rock, aerial_rocks_02, brown_mud_dry, dark_rock, excavated_soil_wall | CC0 |

Notes
- pangaea: 250 million years ago, the age given in the text. Land shape, shallow sea and heights are the model's. Small waves on the deep sea floor, fine hill texture and the brown and green land colours are artistic (dry belt near 20-25 degrees, greener towards the poles and equator). Models differ: Merdith et al. 2021 puts central Iran closer to Arabia at the same age.
- Red area in pangaea: points of today's Iran that the model moves with its Iranian block, which are the north-west, the Alborz, the strip north-east of the Zagros and a small part of the eastern border. So it is "a large part of today's Iran", not all of it. Not coloured: the Zagros and Khuzestan (moved with Arabia), the Kopet Dag (moved with Eurasia), and central-eastern Iran (Lut, Tabas), which this service places beside India; most geologists put that block in the same Cimmerian strip, and Merdith et al. 2021 keeps it together with the rest of central Iran.
- tectonics: PB2002 has no separate Iran plate. Thick red: boundaries between large plates. Thin dark red: boundaries of small plates inside them (Somalia, Anatolia, Aegean, Amur, Okhotsk, Yangtze, Burma). Somalia has the same tint as Africa.
- Sections are drawn from formulas in `blender/exact.py`, not from a data set.
