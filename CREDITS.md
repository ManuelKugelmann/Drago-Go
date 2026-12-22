# Credits

| What | Source | Licence |
| --- | --- | --- |
| 3D map | [three.js](https://threejs.org/) | MIT |
| Reading map tiles | [pbf](https://github.com/mapbox/pbf), [vector-tile-js](https://github.com/mapbox/vector-tile-js) | BSD-3-Clause |
| Cutting areas into triangles | [earcut](https://github.com/mapbox/earcut) | ISC |
| Map tiles and style "liberty" | [OpenFreeMap](https://openfreemap.org/) | Free to use; style based on OSM Liberty / OpenMapTiles (BSD-3-Clause, CC-BY 4.0) |
| Map data | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL |
| Background pictures in `public/art/` (except `game-ember.webp`, which the game's own `src/games/ember/valley.js` drew), landscape layers of the garden and the dragons' home in `public/art/garden/` and `public/art/base/` (cut with `scripts/cut-layers.py`), map sprites in `public/art/sprites/` (tiers of the conifers and crowns seen from above cut with `scripts/cut-trees.py`), the icons of the map screen in `public/art/icons/painted/` (cut with `scripts/cut-icons.py`), the painted ground in `public/art/map/ground/` (made seamless with `scripts/cut-ground.py`), the cards of the meeting scene in `public/art/encounter/` (the same sheets, cut larger), adventure grounds and sprites in `public/art/adventure/` | Generated on Replicate with [FLUX.2 klein 4B](https://replicate.com/black-forest-labs/flux-2-klein-4b); start, home and the six encounter scenes by dragon category were first painted with [FLUX.1 schnell](https://replicate.com/black-forest-labs/flux-schnell) and repainted from those pictures, colours carried over with `scripts/match-colours.py`; sprites are sheets of objects on a plain ground, cut apart with `scripts/cut-sprites.py`; prompts in `scripts/gen-art.mjs` and `scripts/cut-sprites.py` | Models: Apache-2.0; generated pictures may be used freely |
| Dragons in `public/art/dragons/` | Generated on Replicate with [FLUX.2 klein 4B](https://replicate.com/black-forest-labs/flux-2-klein-4b); prompts in `scripts/dragon-prompts.mjs`, cut and packed with `scripts/cut-dragons.py`, taken apart for moving with `scripts/cut-rig.py`; the views from the front and from behind (`turns/`) are cut with `scripts/cut-turns.py` | Model: Apache-2.0; generated pictures may be used freely |
| Dragon parts in `public/art/puppets/` (trial, not in the game yet) | Generated on Replicate with [FLUX.2 dev](https://replicate.com/black-forest-labs/flux-2-dev) and [FLUX.2 klein 9B](https://replicate.com/black-forest-labs/flux-2-klein-9b), cut with `scripts/cut-puppet.py` and `scripts/puff-puppet.py` | Models: FLUX Non-Commercial License; it claims no rights in the generated pictures |
| Relief shading, hills of the 3D map | [Mapterhorn](https://mapterhorn.com/attribution) terrain tiles (in Bavaria from the land survey's DGM1, elsewhere Copernicus GLO-30) | Free to use with attribution; CC BY 4.0 for the Bavarian part |
| Property lines in Bavaria (zoomed in) | [Bayerische Vermessungsverwaltung – www.geodaten.bayern.de](https://www.geodaten.bayern.de), ALKIS-Parzellarkarte (WMS) | CC BY 4.0 |
| Single trees in Bavaria | [Bayerische Vermessungsverwaltung – www.geodaten.bayern.de](https://www.geodaten.bayern.de), vector tiles "Bäume" | CC BY 4.0 |
| Roof geometry | [straight-skeleton](https://www.npmjs.com/package/straight-skeleton) 1.1.0; method after [Streets GL](https://github.com/StrandedKitty/streets-gl) | MIT |
| Build tooling | [Vite](https://vite.dev/), [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | MIT |

The line at the foot of the map (`src/map/view/credit.js`) must stay visible: OpenFreeMap © OpenMapTiles © OpenStreetMap
© Mapterhorn, in Bavaria the Bayerische Vermessungsverwaltung with CC BY 4.0, each with its link. It is short to fit one line; the survey's
full wording "Bayerische Vermessungsverwaltung – www.geodaten.bayern.de" stands in "Über das Spiel" (`src/data/credits.js`).

Dragon pictures, map decoration and app icons are drawn by code in this repository; so are the small plants and vines in `public/art/sprites/` (`scripts/paint-plants.py`; its two bushes start from a painted one) and the marker and the edge strips for houses in `public/art/map/` (`scripts/paint-edges.py`) and for borders between grounds (`scripts/paint-borders.py`); the floors of the adventure places (`scripts/paint-floors.py`) and the soil, the stones and the turf of the home (`scripts/paint-soil.py`, `scripts/paint-heap.py`) are painted by code too, with tufts and pebbles from the generated grounds of the map.
