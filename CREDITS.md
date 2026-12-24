# Credits

| What | Source | Licence |
| --- | --- | --- |
| 3D map | [three.js](https://threejs.org/) | MIT |
| Reading map tiles | [pbf](https://github.com/mapbox/pbf), [vector-tile-js](https://github.com/mapbox/vector-tile-js) | BSD-3-Clause |
| Cutting areas into triangles | [earcut](https://github.com/mapbox/earcut) | ISC |
| Map tiles and style "liberty" | [OpenFreeMap](https://openfreemap.org/) | Free to use; style based on OSM Liberty / OpenMapTiles (BSD-3-Clause, CC-BY 4.0) |
| Map data | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | ODbL |
| The map around Fürstenfeldbruck that comes with the game, `public/map/town.bin` | Cut from the map tiles, heights and trees named here with `scripts/area/pack.mjs`: only the layers and properties the game reads | The map data in it: ODbL, © OpenStreetMap contributors, schema © OpenMapTiles; heights and trees: CC BY 4.0, Bayerische Vermessungsverwaltung, through Mapterhorn |
| Background pictures in `public/art/` (except `game-ember.webp`, which the game's own `src/games/ember/valley.js` drew), landscape layers of the garden and the dragons' home in `public/art/garden/` and `public/art/base/` (cut with `scripts/cut-layers.py`; the views through the caverns' openings with `scripts/cut-views.py`), the starry skies of seven game backdrops (laid in from `start-night.webp` with `scripts/paint-skies.py`), map sprites in `public/art/sprites/` (tiers of the conifers and crowns seen from above cut with `scripts/cut-trees.py`), the things at the lower edge of the map in `public/art/things/` (cut with `scripts/cut-icons.py` and `scripts/cut-things.py`), the painted ground in `public/art/map/ground/` (made seamless with `scripts/cut-ground.py`), the cards of the meeting scene in `public/art/encounter/` (the same sheets, cut larger), adventure grounds and sprites in `public/art/adventure/` | Generated on Replicate with [FLUX.2 klein 4B](https://replicate.com/black-forest-labs/flux-2-klein-4b); start, home and the six encounter scenes by dragon category were first painted with [FLUX.1 schnell](https://replicate.com/black-forest-labs/flux-schnell) and repainted from those pictures, colours carried over with `scripts/match-colours.py`; sprites are sheets of objects on a plain ground, cut apart with `scripts/cut-sprites.py`; prompts in `scripts/gen-art.mjs` and `scripts/cut-sprites.py` | Models: Apache-2.0; generated pictures may be used freely |
| The ground at the lower edge of the map, `public/art/map/shelf.webp` | Painted by [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) on our own computer, cut with `scripts/cut-shelf.py` | Apache-2.0 |
| The nest cave and the caverns of the kinds, `public/art/world-nests.webp` and `public/art/cave-*.webp` | Painted by [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) on our own computer, over plans that a script of our own drew | Apache-2.0 |
| Depth of the meeting places and of the home's worlds in `public/art/deep/` | Distances found with [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf); what lies behind the near things (in the caverns of fire, ice, water, desert, mountain and forest only filled in softly), and what goes on beside the painting in wide windows, painted by [FLUX.2 klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B) on our own computer; cut with `scripts/cut-places.py`; which way every spot faces (`*-shape.webp`) worked out from the same distances with `scripts/shape-places.py` | Apache-2.0 (both models) |
| Dragons in `public/art/dragons/` | Generated on Replicate with [FLUX.2 klein 4B](https://replicate.com/black-forest-labs/flux-2-klein-4b); prompts in `scripts/dragon-prompts.mjs`, cut and packed with `scripts/cut-dragons.py`, taken apart for moving with `scripts/cut-rig.py`; the views from the front and from behind (`turns/`) are cut with `scripts/cut-turns.py` | Model: Apache-2.0; generated pictures may be used freely |
| Dragon parts in `public/art/puppets/` (trial, not in the game yet) | Generated on Replicate with [FLUX.2 dev](https://replicate.com/black-forest-labs/flux-2-dev) and [FLUX.2 klein 9B](https://replicate.com/black-forest-labs/flux-2-klein-9b), cut with `scripts/cut-puppet.py` and `scripts/puff-puppet.py` | Models: FLUX Non-Commercial License; it claims no rights in the generated pictures |
| Relief shading, hills of the 3D map | [Mapterhorn](https://mapterhorn.com/attribution) terrain tiles (in Bavaria from the land survey's DGM1, elsewhere Copernicus GLO-30) | Free to use with attribution; CC BY 4.0 for the Bavarian part |
| Property lines in Bavaria (zoomed in) | [Bayerische Vermessungsverwaltung – www.geodaten.bayern.de](https://www.geodaten.bayern.de), ALKIS-Parzellarkarte (WMS) | CC BY 4.0 |
| Single trees in Bavaria | [Bayerische Vermessungsverwaltung – www.geodaten.bayern.de](https://www.geodaten.bayern.de), vector tiles "Bäume" | CC BY 4.0 |
| Weather on the map | [Weather data by Open-Meteo.com](https://open-meteo.com/), free for non-commercial use without advertising; read as clouds, fog, rain and snow by `src/map/weather.js` | CC BY 4.0 |
| Roof geometry | [straight-skeleton](https://www.npmjs.com/package/straight-skeleton) 1.1.0; method after [Streets GL](https://github.com/StrandedKitty/streets-gl) | MIT |
| Build tooling | [Vite](https://vite.dev/), [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) | MIT |

The line at the foot of the map (`src/map/view/credit.js`) must stay visible: OpenFreeMap © OpenMapTiles © OpenStreetMap
© Mapterhorn, in Bavaria the Bayerische Vermessungsverwaltung with CC BY 4.0, each with its link, and "Weather data by Open-Meteo.com" while the weather is the real one. It is short to fit one line; the survey's
full wording "Bayerische Vermessungsverwaltung – www.geodaten.bayern.de" stands in "Über das Spiel" (`src/data/credits.js`).

Drawn or painted by code in this repository (one line each, so that two changes do not meet in one line):

- dragon pictures (the drawn ones), map decoration, app icons
- small plants in `public/art/sprites/`: `scripts/paint-plants.py`; its two bushes start from a painted one
- the marker and the edge strips in `public/art/map/`: `scripts/paint-edges.py` for houses, `scripts/paint-borders.py` for borders between grounds
- frames of panels, buttons and game pieces in `public/art/kit/`: `scripts/cut-kit.py` with `scripts/brush.py`; paper and buttons by code, wood and stone cut from the backdrops of two games; the gaps in the wall of Zahlenpyramide (`gap*.webp`) and the dents in the paper of Satz-Baumeister (`dent.webp`) made out of these: `scripts/paint-gaps.py`
- small marks (star, tick, key ...), the heart, the clock and the stream in `public/art/kit/`: `scripts/cut-kit.py`
- wings, mushroom cap, water lily, pearls, leaf, fern and tail stripes of the sleeping and of some sitting dragons in `public/art/dragons/`: `scripts/paint-asleep.py`, cut from the other pictures of the same dragon
- flower, water lily, fern, second horn and wing colour of six dragons seen from the front and from behind in `public/art/dragons/turns/`: `scripts/paint-turns.py`, from the other pictures of the same dragon
- what a dragon can wear (cap, flower, wreath, pebbles, large horns) in `public/art/dragons/worn/`: `scripts/cut-dressing.py`, cut from the pictures of five of our dragons
- heads that look at the child half from the side, `public/art/dragons/quarter/`: painted over the laughing heads of our own dragons with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer, cut with `scripts/cut-quarter-heads.py`
- heads without their painted horns, `public/art/dragons/bare/`: `scripts/bare-heads.py`, from our own dragons; what grows there instead is drawn in code (`src/dragons/painted/heads/`)
- toys of the mini-games, `public/art/things/toy-*.webp`, the round number stones `public/art/kit/pebble*.webp` and the snow of Schneeball-Doppel `public/art/kit/snow-*.webp`: `scripts/draw-toys.py`; `toy-slice.webp` is painted by the game's own `src/games/slice/fruit.js`
- things on the ledges of the hollow world, `public/art/base/ledge-*.webp`: `scripts/paint-ledges.py`;
- falling stars of Funkenfluss, `public/art/things/star-rain.webp`: `scripts/paint-star-rain.py`
- things of the dragons' home in `public/art/things/`: `scripts/cut-things.py`; by code, or cut from our own painted backdrops and icons
- sacks, weights and cups of the dragon kitchen, its wooden spoon and the scales, `public/art/things/scoop-*.webp`, `spoon.webp`, `scales-*.webp`: painted with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer, cut with `scripts/cut-scoops.py`
- the tree in blossom, `public/art/sprites/tree-blossom.webp` and `public/art/garden/things/tree-blossom.webp`: painted over our own linden with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer, cut with `scripts/cut-blossom-tree.py`
- `scripts/ground-colours.py` made the colours of some of our pictures calmer (listed in it); their sources and licences stay as given
- puzzle boards that are places, `public/art/boards/` (floor of an old temple and its slabs, stepping stones: `scripts/paint-boards.py`; nests in the moss, field of snow: `scripts/paint-hollows.py`; strips of paper and an old sheet: `scripts/paint-papers.py`; temple wall: `scripts/paint-wall.py`), and the open book they lie in, `public/art/ground-book*.webp`, `public/art/school/page.webp`: `scripts/paint-page.py`; school books, name signs with their hook and the wall of boards, `public/art/school/`: `scripts/paint-school.py`
- the library behind the reading nook, `public/art/deep/library-*`, and its stone lectern, `public/art/encounter/lectern.webp`: taken apart from our own painting (`book` in `scripts/gen-art.mjs`); what the lectern hid is painted with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer, cut with `scripts/cut-places.py`
- open school bag, `public/art/school/bag*.webp` (cut by `scripts/cut-bag.py`), and ground of the old temple, `public/art/ground-temple.webp`, and in `public/art/game-compare.webp` the table, where small scales stood before: painted with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer
- stones to answer with, `public/art/kit/slab-*.webp`, `public/art/kit/flint-*.webp`: `scripts/paint-stones.py`
- hollow world of the dragons' home, `public/art/deep/home*.webp`, and the ledge in front, `public/art/base/ledge.webp`: worked out as rock in space and painted by `scripts/build-hollow.py`, `scripts/build-ledge.py`, with textures from the generated grounds of the map; stones before closed caverns: `scripts/paint-heap.py`
- a thing out of each land for the ways of the dragon book, `public/art/book/`: `scripts/cut-book-things.py`, cut from the generated things of the map, the meetings and the adventure places
- floor on the castles of the map, `public/art/map/ground/terrace.webp`: `scripts/paint-terrace.py`
- lit windows of the town, `public/art/encounter/lamps-town.webp`: `scripts/paint-lamps.py`, found in the generated painting
- hungry creatures and stone guardian of the adventure places, `public/art/adventure/creature-*.webp`, `guardian-*.webp`, with the shrine (`shrine.webp`) and the star lantern (`public/art/things/starlamp.webp`): `scripts/draw-creatures.py`
- floors of the adventure places: `scripts/paint-floors.py`; tufts and pebbles from the generated grounds of the map; sandstone and water of the oasis from the generated grounds of the cave and the island
- palm and prickly pear of the oasis, `public/art/adventure/desert-*.webp`: `scripts/draw-oasis.py`
- small head pieces for any dragon (butterfly, shell, acorns, ice crystals, feather), `public/art/dragons/worn/`: `scripts/draw-dressing.py`
- land above the clouds, `public/art/encounter-sky.webp`: painted over a drawing of our own with FLUX.2 klein 4B (weights Apache-2.0) in ComfyUI on our own computer
- two banks of cloud, `public/art/encounter/cloud-*.webp`, with the bridge of cloud, `public/art/adventure/spot-gap-done.webp`: `scripts/draw-clouds.py`; the gap under it, `spot-gap.webp`: `scripts/draw-gap.py`
- tree of cloud, star bush and little star of the place above the clouds, `public/art/adventure/sky-*.webp`, `creature-star*.webp`: `scripts/draw-cloudplace.py`
- places, flag, cloud and glitter on the map of the adventures, `public/art/adventure/place-*.webp`: `scripts/draw-places.py`, put together from the painted things above
- bell, book and parcel of the start screen, `public/art/things/bell*.webp`, `tale.webp`, `parcel.webp`: `scripts/draw-start.py`
- layers of the ground, turf and hill in "Steinschatz", `public/art/dig/`: `scripts/paint-layers.py`; its finds, `find-*.webp`: `scripts/draw-finds.py`
- things of the garden: `scripts/paint-garden.py`; its plants from the painted ones in `public/art/sprites/`
- rocks, sand, cactus, stepping stone and the wooden tub of the berry bush where a dragon is met: `scripts/paint-meeting.py`, from the painted pieces in `public/art/encounter/` and `public/art/adventure/`; the cactus by code alone
