// The worker that fetches the map and builds the land, away from the page: the page only has to show what is ready.
// To it:  { turn, anchor }  a new frame around this place; turn is its number and comes back with every message
//         { at }            the child is here now
//         { keep }          a service worker has come: it shall see all that was fetched before it
//         { near }          a slow phone: the woods and villages far behind the land are not wanted any more
// From it: { turn, what: 'things', tile, packed } (pack.js) | { what: 'forget', tile } | { what: 'net', net } (relief.js) |
//         { what: 'ridges', x, y, heights, tops, rims, sea } (horizon.js) | { what: 'far', x, y, spots } (far.js) |
//         { what: 'trouble', text } | what land.js sends
import { inBavaria } from '../../bavaria.js';
import { FAR_M, FAR_ZOOM, farAround, farPiece } from '../../three/far.js';
import { LOOK_AGAIN_M, RIDGE_FETCH_M, RIDGE_ZOOM, ridgesAround } from '../../three/horizon.js';
import { PIECE_ZOOM, TREE_ZOOM, createLand } from '../../three/land.js';
import { HEIGHT_PX, HEIGHT_ZOOM, createHeights, heightsOf } from '../../three/relief.js';
import { FETCH_M, TREES_M } from '../../three/scale.js';
import { decodeTile } from '../../tiles/decode.js';
import { createFrame } from '../../tiles/frame.js';
import { buffersOf, pack } from '../../tiles/pack.js';
import { createTileStore } from '../../tiles/store.js';

const MAP_URL = 'https://tiles.openfreemap.org/planet';
const TREES_URL = 'https://vtod1.bayernwolke.de/tiles/web_vektor_by_baeume/{z}/{x}/{y}.pbf';
const HEIGHTS_URL = 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp';
const WANTED = { landuse: [], park: [], landcover: ['subclass'], water: [], waterway: ['brunnel'], transportation: ['brunnel', 'subclass'], building: ['render_height', 'render_min_height', 'hide_3d', 'colour'], poi: ['subclass', 'rank', 'name'] };
const WANTED_FAR = { landcover: [], landuse: [], place: [] };
const WANTED_NAMES = { transportation_name: ['name', 'subclass', 'brunnel', 'indoor'] };
const WANTED_TREES = { Baeume: ['hoehe', 'nicht_im_wald', 'im_wasser'] };

let onlyNear = false, place = null, address = null, frame = null, land = null, stores = [], tellHeights = null, tellRidges = null;
const template = () => (address ??= fetch(MAP_URL).then((answer) => answer.json()).then((map) => map.tiles[0]).catch((error) => { address = null; throw error; }));

// one unit of work, then a look at what the page has said meanwhile
const bell = new MessageChannel();
let rung = false;
const ring = () => { if (!rung) { rung = true; bell.port2.postMessage(0); } };
bell.port1.onmessage = () => { rung = false; if (land.step()) ring(); };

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
    const counted = inBavaria(anchor.lat, anchor.lon);
    const send = (message) => {
        const arrays = message.mesh ? [message.mesh, message.shadow ?? {}].flatMap(Object.values) : message.spots ? [message.spots] : message.net ? [message.net.heights, message.net.shade] : message.tops ? [message.heights, message.tops, message.rims] : [];
        postMessage({ turn, ...message }, message.packed ? buffersOf(message.packed) : arrays.map((array) => array.buffer));
    };
    const built = land = createLand(frame, { counted }, send);
    const onTrouble = (error) => send({ what: 'trouble', text: String(error) });
    const things = (wanted) => (bytes, tile) => (bytes.length ? decodeTile(bytes, tile, frame, wanted) : []);
    const pieces = createTileStore({
        template, zoom: PIECE_ZOOM, decode: things({ ...WANTED, ...WANTED_NAMES }), frame, onTrouble,
        onTile(tile, content) {
            // the names are for the signs only; the page asks for what lies where
            const named = (one) => one.layer in WANTED_NAMES, names = content.filter(named), rest = content.filter((one) => !named(one));
            send({ what: 'things', tile: { x: tile.x, y: tile.y }, packed: pack(rest) });
            built.addPiece(tile, rest, names);
            ring();
            // what is far away comes last
            if (!stores.includes(distance)) for (const one of onlyNear ? [distance] : [distance, wide]) { stores.push(one); one.store.around(...place, one.reach); }
        },
        onDrop(tile) { send({ what: 'forget', tile: { x: tile.x, y: tile.y } }); built.dropPiece(tile); ring(); }
    });
    const trees = counted && createTileStore({
        template: () => TREES_URL, zoom: TREE_ZOOM, decode: things(WANTED_TREES), frame, onTrouble,
        onTile(tile, things) { built.addTrees(tile, things); ring(); },
        onDrop(tile) { built.dropTrees(tile); ring(); }
    });
    const heights = createHeights(frame);
    let here = [0, 0];
    const tell = tellHeights = (x, y) => {
        here = [x, y];
        const net = heights.around(x, y);
        if (net) send({ what: 'net', net });
    };
    const hills = createTileStore({
        template: () => HEIGHTS_URL, zoom: HEIGHT_ZOOM, decode: readHeights, frame, onTrouble,
        onTile(tile, content) { if (content) { heights.add(tile, content); tell(...here); looked = null; tellRidges(...here); } },
        onDrop: heights.drop
    });
    const coarse = createHeights(frame, RIDGE_ZOOM);
    const behind = new Map(); // 'x/y' -> the woods and villages of a coarse piece of the map
    let looked = null;
    tellRidges = (x, y) => {
        if (coarse.over(x, y) === null || (looked && Math.hypot(x - looked[0], y - looked[1]) < LOOK_AGAIN_M)) return;
        looked = [x, y];
        const own = heights.over(x, y);
        send({ what: 'ridges', x, y, ...ridgesAround(coarse.over, x, y, own === null ? undefined : (ex, ey) => (heights.over(ex, ey) - own) * heights.gain()) });
        if (behind.size && !onlyNear) send({ what: 'far', x, y, spots: farAround([...behind.values()], (ex, ey) => coarse.over(ex, ey) ?? 0, x, y) });
    };
    const distance = {
        reach: RIDGE_FETCH_M,
        store: createTileStore({
            template: () => HEIGHTS_URL, zoom: RIDGE_ZOOM, decode: readHeights, frame, onTrouble,
            onTile(tile, content) { if (content) { coarse.add(tile, content); looked = null; tellRidges(...here); } },
            onDrop: coarse.drop
        })
    };
    const wide = {
        reach: FAR_M,
        far: true,
        store: createTileStore({
            template, zoom: FAR_ZOOM, decode: things(WANTED_FAR), frame, onTrouble,
            onTile(tile, content) { behind.set(`${tile.x}/${tile.y}`, farPiece(content)); looked = null; tellRidges(...here); },
            onDrop(tile) { behind.delete(`${tile.x}/${tile.y}`); }
        })
    };
    stores = [{ store: pieces, reach: FETCH_M }, { store: hills, reach: FETCH_M }, ...(trees ? [{ store: trees, reach: TREES_M }] : [])];
}

function leaveFar() {
    onlyNear = true;
    for (const one of stores) if (one.far) one.store.stop();
    stores = stores.filter((one) => !one.far);
}

function keep() {
    address = null; // where the pieces are found has to be kept, too
    for (const { store } of stores) store.again();
}

onmessage = ({ data: { turn, anchor, at, keep: worker, near } }) => {
    if (worker) return keep();
    if (near) return leaveFar();
    if (anchor) layOut(turn, anchor);
    place = [at.lat, at.lon];
    land.around(at.lat, at.lon);
    for (const { store, reach } of stores) store.around(at.lat, at.lon, reach);
    tellHeights(...frame.toXY(at.lat, at.lon));
    tellRidges(...frame.toXY(at.lat, at.lon));
    ring();
};
