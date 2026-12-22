// The worker that fetches the map and builds the land, away from the page: the page only has to show what is ready.
// To it:  { turn, anchor }  a new frame around this place; turn is its number and comes back with every message
//         { at }            the child is here now
// From it: { turn, what: 'things', tile, things } | { what: 'forget', tile } | { what: 'trouble' } | what land.js sends
import { inBavaria } from '../../bavaria.js';
import { PIECE_ZOOM, TREE_ZOOM, createLand } from '../../three/land.js';
import { FETCH_M, TREES_M } from '../../three/scale.js';
import { createFrame } from '../../tiles/frame.js';
import { createTileStore } from '../../tiles/store.js';

const MAP_URL = 'https://tiles.openfreemap.org/planet';
const TREES_URL = 'https://vtod1.bayernwolke.de/tiles/web_vektor_by_baeume/{z}/{x}/{y}.pbf';
const WANTED = { landuse: [], park: [], landcover: ['subclass'], water: [], waterway: ['brunnel'], transportation: ['brunnel', 'subclass'], building: ['render_height', 'render_min_height', 'hide_3d', 'colour'], poi: ['subclass', 'rank'] };
const WANTED_TREES = { Baeume: ['hoehe', 'nicht_im_wald', 'im_wasser'] };

let address = null, land = null, tiles = null, trees = null;
const template = () => (address ??= fetch(MAP_URL).then((answer) => answer.json()).then((map) => map.tiles[0]).catch((error) => { address = null; throw error; }));

// one unit of work, then a look at what the page has said meanwhile
const bell = new MessageChannel();
let rung = false;
const ring = () => { if (!rung) { rung = true; bell.port2.postMessage(0); } };
bell.port1.onmessage = () => { rung = false; if (land.step()) ring(); };

function layOut(turn, anchor) {
    tiles?.stop();
    trees?.stop();
    const frame = createFrame(anchor), counted = inBavaria(anchor.lat, anchor.lon);
    const send = (message) => {
        const arrays = message.mesh ? Object.values(message.mesh) : message.spots ? [message.spots] : [];
        postMessage({ turn, ...message }, arrays.map((array) => array.buffer));
    };
    const built = land = createLand(frame, { counted }, send);
    const onTrouble = (error) => send({ what: 'trouble', text: String(error) });
    tiles = createTileStore({
        template, zoom: PIECE_ZOOM, wanted: WANTED, frame, onTrouble,
        onTile(tile, things) { send({ what: 'things', tile: { x: tile.x, y: tile.y }, things }); built.addPiece(tile, things); ring(); },
        onDrop(tile) { send({ what: 'forget', tile: { x: tile.x, y: tile.y } }); built.dropPiece(tile); ring(); }
    });
    trees = counted ? createTileStore({
        template: () => TREES_URL, zoom: TREE_ZOOM, wanted: WANTED_TREES, frame, onTrouble,
        onTile(tile, things) { built.addTrees(tile, things); ring(); },
        onDrop(tile) { built.dropTrees(tile); ring(); }
    }) : null;
}

onmessage = ({ data: { turn, anchor, at } }) => {
    if (anchor) layOut(turn, anchor);
    land.around(at.lat, at.lon);
    tiles.around(at.lat, at.lon, FETCH_M);
    trees?.around(at.lat, at.lon, TREES_M);
    ring();
};
