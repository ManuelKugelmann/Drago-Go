// The worker that fetches the map and builds the land, away from the page: the page only has to show what is ready.
// To it:  { files, light }  where the maps lie that come with the game (lands.js, tiles/area.js), and where the sun is (three/light.js)
//         { turn, anchor }  a new frame around this place; turn is its number and comes back with every message
//         { at }            the child is here now
//         { keep }          a service worker has come: it shall see all that was fetched before it
// From it: { turn, what: 'things', tile, packed } (pack.js) | { what: 'forget', tile } | { what: 'net', net } (relief.js) |
//         { what: 'country', x, y, points, on } (country.js) | { what: 'afar', x, y, houses, clumps } (afar.js) | { what: 'cover', x, y, cover } (cover.js) | { what: 'panorama', x, y, panorama } (panorama.js) |
//         { what: 'trouble', text } | what land.js sends
import { inBavaria } from '../../bavaria.js';
import { landOf } from '../../lands.js';
import { AFAR_AGAIN_M, clumpsAfar, housesAfar } from '../../three/afar.js';
import { countryAround, paintedAt } from '../../three/country.js';
import { FAR_M, FAR_ZOOM, coverAround, coverPiece, crownAt } from '../../three/cover.js';
import { LOOK_AGAIN_M, RIDGE_FETCH_M, RIDGE_ZOOM } from '../../three/horizon.js';
import { PIECE_ZOOM, TREE_ZOOM, createLand } from '../../three/land.js';
import { LONELY } from '../../three/lanterns.js';
import { DRAW_AGAIN_M, drawPanorama } from '../../three/panorama.js';
import { HEIGHT_PX, HEIGHT_ZOOM, createHeights, heightsOf } from '../../three/relief.js';
import { FETCH_M, TREES_M } from '../../three/scale.js';
import { fromBlob } from '../../offline/blob.js';
import { openArea } from '../../tiles/area.js';
import { aimLight } from '../../three/light.js';
import { squareLife } from '../../three/square-life.js';
import { decodeTile } from '../../tiles/decode.js';
import { createFrame } from '../../tiles/frame.js';
import { buffersOf, pack } from '../../tiles/pack.js';
import { HEIGHTS_URL, MAP_URL, TREES_URL } from '../../tiles/sources.js';
import { keptUnder } from '../../tiles/kept.js';
import { edgesOf } from '../../tiles/known.js';
import { withSurvey, withoutRoof } from '../../tiles/house-rows.js';
import { createTileStore } from '../../tiles/store.js';
import { readTrees } from '../../tiles/tree-rows.js';
import { WANTED, WANTED_FAR, WANTED_NAMES, WANTED_TREES } from '../../tiles/wanted.js';

let place = null, address = null, frame = null, land = null, stores = [], tellHeights = null, tellCountry = null, tellAfar = null, files = '';
const template = () => (address ??= fetch(MAP_URL).then((answer) => answer.json()).then((map) => map.tiles[0]).catch((error) => { address = null; throw error; }));

// The map of the area comes with the game, but only the service worker fetches it: a first visit does not wait for so large a file, and as
// soon as it is there the pieces are read from it. It is asked for anew until then.
// A land that stands whole in its file cannot be shown without it: that file is fetched.
const areas = new Map(); // file -> the opened map, or that it is being looked for
function areaThere({ file, whole }) {
    if (!areas.has(file)) {
        const look = async () => {
            const at = files + file, kept = typeof caches === 'undefined' ? null : await caches.match(keptUnder(at, __MAPS__[file])), answer = kept ?? (whole ? await fetch(at) : null);
            return answer?.ok ? openArea(fromBlob(await answer.blob())) : null;
        };
        areas.set(file, look().catch((error) => { console.warn(error); return null; }).then((found) => { if (!found) areas.delete(file); return found; }));
    }
    return areas.get(file);
}
/** For createTileStore(): the pieces of one set of the file of this land, read by `read`. */
const piecesOf = (own) => (set, read) => async (tile) => {
    const map = await areaThere(own);
    if (!map && own.whole) throw new Error(`${own.file}: not there`);
    // the browser may have thrown the file away meanwhile: then it is looked for anew
    const bytes = await map?.piece(set, tile.x, tile.y).catch((error) => { console.warn(error); areas.delete(own.file); if (own.whole) throw error; });
    // beyond the end of a whole land there is nothing
    return bytes || own.whole ? read(bytes ?? new Uint8Array(), tile) : undefined;
};

/** Pieces that belong together come one shortly after the other: what is worked out of all of them waits this long for the next one, or it would be done for each of them. */
const TOGETHER_MS = 30;

// one unit of work, then a look at what the page has said meanwhile
const bell = new MessageChannel();
let rung = false;
const ring = () => { if (!rung) { rung = true; bell.port2.postMessage(0); } };
bell.port1.onmessage = () => { rung = false; if (land.step()) ring(); else tellAfar(); };

/** A picture whose colours are heights, point by point as they were stored: nothing may be blended or corrected. */
async function readHeights(bytes) {
    if (!bytes.length) return null;
    const picture = await createImageBitmap(new Blob([bytes]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    if (picture.width !== HEIGHT_PX || picture.height !== HEIGHT_PX) throw new Error(`heights: ${picture.width} x ${picture.height}`);
    const paper = new OffscreenCanvas(HEIGHT_PX, HEIGHT_PX).getContext('2d', { willReadFrequently: true });
    paper.drawImage(picture, 0, 0);
    picture.close();
    return heightsOf(paper.getImageData(0, 0, HEIGHT_PX, HEIGHT_PX).data);
}

function layOut(turn, anchor) {
    for (const { store } of stores) store.stop();
    frame = createFrame(anchor);
    const counted = inBavaria(anchor.lat, anchor.lon), ownPieces = piecesOf(landOf(anchor));
    const send = (message) => {
        const arrays = message.mesh ? [message.mesh, message.shadow ?? {}].flatMap(Object.values) : message.spots ? [message.spots] : message.tufts ? [message.tufts, message.leaves] : message.net ? [message.net.heights, message.net.shade] : message.points ? [message.points, message.on] : message.cover ? [message.cover] : message.panorama ? [message.panorama.data] : message.houses ? [message.houses, message.clumps].flatMap(Object.values) : [];
        postMessage({ turn, ...message }, message.packed ? buffersOf(message.packed) : arrays.map((array) => array.buffer));
    };
    const built = land = createLand(frame, { counted, lonely: landOf(anchor).vault ? LONELY : 1 }, send);
    const onTrouble = (error) => send({ what: 'trouble', text: String(error) });
    const { houses } = landOf(anchor), surveyed = houses ? piecesOf({ file: houses, whole: false })('houses', (bytes) => bytes) : () => null;
    const things = (wanted) => (bytes, tile) => (bytes.length ? decodeTile(bytes, tile, frame, wanted) : []);
    const pieces = createTileStore({
        template, zoom: PIECE_ZOOM, decode: things({ ...WANTED, ...WANTED_NAMES }), own: async (tile) => { const [map, houses] = await Promise.all([ownPieces('map', things({ ...WANTED, ...WANTED_NAMES }))(tile), surveyed(tile)]); return map && withSurvey(map, houses, tile, frame); }, frame, onTrouble,
        onTile(tile, content) {
            // the names are for the signs only; the page asks for what lies where
            const named = (one) => one.layer in WANTED_NAMES, names = content.filter(named), rest = content.filter((one) => !named(one));
            rest.push(...squareLife(rest, edgesOf(tile, frame, PIECE_ZOOM), frame));
            send({ what: 'things', tile: { x: tile.x, y: tile.y }, packed: pack(rest.map(withoutRoof)) });
            built.addPiece(tile, rest, names);
            ring();
            // what is far away comes last
            if (!stores.includes(distance)) for (const one of [distance, wide]) { stores.push(one); one.store.around(...place, one.reach); }
        },
        onDrop(tile) { send({ what: 'forget', tile: { x: tile.x, y: tile.y } }); built.dropPiece(tile); ring(); }
    });
    const trees = counted && createTileStore({
        template: () => TREES_URL, zoom: TREE_ZOOM, decode: things(WANTED_TREES), own: ownPieces('trees', (bytes, tile) => readTrees(bytes, tile, frame)), frame, onTrouble,
        onTile(tile, things) { built.addTrees(tile, things); ring(); },
        onDrop(tile) { built.dropTrees(tile); ring(); }
    });
    const heights = createHeights(frame);
    const together = (work) => { let waits = false; return () => { if (!waits) { waits = true; setTimeout(() => { waits = false; if (built === land) work(); }, TOGETHER_MS); } }; };
    const nearSoon = together(() => { tell(...here); tellCountry(...here); }), farSoon = together(() => tellCountry(...here));
    let here = [0, 0];
    const tell = tellHeights = (x, y) => {
        here = [x, y];
        const net = heights.around(x, y);
        if (net) send({ what: 'net', net });
    };
    const hills = createTileStore({
        template: () => HEIGHTS_URL, zoom: HEIGHT_ZOOM, decode: readHeights, own: ownPieces('heights', readHeights), frame, onTrouble,
        onTile(tile, content) { if (content) { heights.add(tile, content); looked = null; nearSoon(); } },
        onDrop: heights.drop
    });
    const coarse = createHeights(frame, RIDGE_ZOOM);
    const behind = new Map(); // 'x/y' -> the woods and villages of a coarse piece of the map
    let looked = null, drawn = null, drawing = 0, afar = null;
    /** The mountains take a while: they are drawn in small parts, and what the page has said meanwhile comes in between. */
    const drawMountains = (x, y) => {
        const own = ++drawing, work = drawPanorama(coarse.over, x, y);
        drawn = [x, y];
        const next = () => {
            if (own !== drawing || built !== land) return;
            const { done, value } = work.next();
            if (done) send({ what: 'panorama', x, y, panorama: value }); else setTimeout(next);
        };
        setTimeout(next, 300); // another piece of the heights may come right after this one
    };
    /** How high the built land lies over the child's ground. */
    const landFrom = (x, y) => { const own = heights.over(x, y); return (ex, ey) => (own === null ? coarse.over(ex, ey) - coarse.over(x, y) : (heights.over(ex, ey) - own) * heights.gain()); };
    tellCountry = (x, y) => {
        if (coarse.over(x, y) !== null && !(drawn && Math.hypot(x - drawn[0], y - drawn[1]) < DRAW_AGAIN_M)) drawMountains(x, y);
        if (coarse.over(x, y) === null || (looked && Math.hypot(x - looked[0], y - looked[1]) < LOOK_AGAIN_M)) return;
        looked = [x, y];
        const near = landFrom(x, y), cover = behind.size ? coverAround([...behind.values()], x, y) : null;
        send({ what: 'country', x, y, ...countryAround(coarse.over, x, y, near, cover ? (east, north, wide) => crownAt(cover, x, y, east, north, wide) : undefined) });
        if (cover) send({ what: 'cover', x, y, cover });
        afar = null;
        ring();
    };
    /** What stands in the middle distance is asked for when everything near by is built. */
    tellAfar = () => {
        const [x, y] = here, version = built.version();
        if (coarse.over(x, y) === null || (afar && afar.version === version && Math.hypot(x - afar.at[0], y - afar.at[1]) < AFAR_AGAIN_M)) return;
        afar = { at: [x, y], version };
        const own = coarse.over(x, y), near = landFrom(x, y), height = (ex, ey) => paintedAt(coarse.over, near, own, ex, ey, Math.hypot(ex - x, ey - y)), cover = behind.size ? coverAround([...behind.values()], x, y) : null;
        send({ what: 'afar', x, y, houses: housesAfar({ ...built.afar(), cover, places: [...behind.values()].flatMap((one) => one.places) }, x, y, height), clumps: clumpsAfar(cover, x, y, height) });
    };
    const distance = {
        reach: RIDGE_FETCH_M,
        store: createTileStore({
            template: () => HEIGHTS_URL, zoom: RIDGE_ZOOM, decode: readHeights, own: ownPieces('ridges', readHeights), frame, onTrouble,
            onTile(tile, content) { if (content) { coarse.add(tile, content); looked = drawn = null; farSoon(); } },
            onDrop: coarse.drop
        })
    };
    const wide = {
        reach: FAR_M,
        store: createTileStore({
            template, zoom: FAR_ZOOM, decode: things(WANTED_FAR), own: ownPieces('far', things(WANTED_FAR)), frame, onTrouble,
            onTile(tile, content) { behind.set(`${tile.x}/${tile.y}`, coverPiece(content)); looked = null; farSoon(); },
            onDrop(tile) { behind.delete(`${tile.x}/${tile.y}`); }
        })
    };
    stores = [{ store: pieces, reach: FETCH_M }, { store: hills, reach: FETCH_M }, ...(trees ? [{ store: trees, reach: TREES_M }] : [])];
}

function keep() {
    address = null; // where the pieces are found has to be kept, too
    for (const { store } of stores) store.again();
}

onmessage = ({ data: { turn, anchor, at, keep: worker, files: base, light } }) => {
    if (base) { files = base; aimLight(light); return; }
    if (worker) return keep();
    if (anchor) layOut(turn, anchor);
    place = [at.lat, at.lon];
    land.around(at.lat, at.lon);
    for (const { store, reach } of stores) store.around(at.lat, at.lon, reach);
    tellHeights(...frame.toXY(at.lat, at.lon));
    tellCountry(...frame.toXY(at.lat, at.lon));
    ring();
};
