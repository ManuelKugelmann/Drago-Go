// Gives the map its storybook look: a warm palette, brush-stroke textures for land, water and
// roofs, painted trees in woods and parks, and less clutter. Everything is drawn by code.
import { topScreen } from '../back.js';
import { inBavaria } from './bavaria.js';
import { WORLD_COLORS } from '../data/palette.js';
import { distanceMeters } from './geo.js';
import { createRoofLayer, shadeOf } from './roofLayer.js';
import { gardenFor } from './roofs.js';
import { roofMesh } from './skeletonRoof.js';
import { hash } from './spawn.js';
import { growsTree, treeSpots } from './trees.js';

const COLORS = WORLD_COLORS;

/** One and the same line for every Bavarian source, so the map shows it once. */
const BAVARIA_CREDIT = '<a href="https://www.geodaten.bayern.de">Bayerische Vermessungsverwaltung – www.geodaten.bayern.de</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';

const TREE_RADIUS_M = 420;
const TREE_SPACING_M = 26;
const TREE_KINDS = 4;
/** Of the surveyed trees one in so many is drawn: outside a wood (parks, streets, gardens) and inside one (the taller ones only). */
const TREES_ONE_IN = { open: 9, wood: 12 };
const DECOR_RADIUS_M = 260;
const DECOR_SPACING_M = 15;
const DECOR_KINDS = 4;
/** Share of meadow spots that carry a tuft, a flower patch or a bush. */
const DECOR_DENSITY = 0.4;
const ROOF_RADIUS_M = 450;
/** What counts as a house that gets a sloped roof: not taller than four levels, not a hall or a block. */
const HOUSE_MAX_HEIGHT_M = 14;
const HOUSE_MIN_AREA_M2 = 30;
const HOUSE_MAX_AREA_M2 = 700;
/** Houses looked at per idle moment, so a dense town does not freeze the map. */
const ROOFS_PER_PASS = 400;

/* ---------- small seeded painter ---------- */

function randomFrom(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.round(Math.max(0, Math.min(255, amount > 0 ? c + (255 - c) * amount : c * (1 + amount))));
    return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}

/** '#rrggbb' -> [r, g, b] in 0..1 */
function rgbOf(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function canvasOf(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return [canvas, canvas.getContext('2d')];
}

/** A tileable square of short brush strokes in lighter and darker tones of one colour. */
function brushPattern(base, seed, { size = 64, strokes = 46, length = 12, angle = -0.5, spread = 0.5, strength = 0.13 } = {}) {
    const [canvas, ctx] = canvasOf(size, size);
    const rnd = randomFrom(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.lineCap = 'round';
    for (let i = 0; i < strokes; i++) {
        const x = rnd() * size, y = rnd() * size;
        const a = angle + (rnd() - 0.5) * spread;
        const l = length * (0.5 + rnd());
        ctx.strokeStyle = shade(base, (rnd() - 0.5) * 2 * strength);
        ctx.globalAlpha = 0.55 + rnd() * 0.4;
        ctx.lineWidth = 2 + rnd() * 3.5;
        // Draw each stroke nine times so it wraps around the edges.
        for (const ox of [-size, 0, size]) {
            for (const oy of [-size, 0, size]) {
                ctx.beginPath();
                ctx.moveTo(x + ox, y + oy);
                ctx.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
                ctx.stroke();
            }
        }
    }
    return ctx.getImageData(0, 0, size, size);
}

/** One painted tree, 96 x 120 px (drawn at half size). kind 0..3: two leaf trees, a fir, a blossom tree. */
function treeImage(kind) {
    const [canvas, ctx] = canvasOf(96, 120);
    const rnd = randomFrom(900 + kind * 31);
    const greens = ['#6fb457', '#58a650', '#3f8f5a', '#e7a0b4'][kind];
    // soft shadow on the ground
    ctx.fillStyle = 'rgba(60, 70, 40, 0.28)';
    ctx.beginPath();
    ctx.ellipse(50, 112, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // trunk
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.roundRect(43, 74, 10, 38, 4);
    ctx.fill();
    ctx.fillStyle = '#6d4a28';
    ctx.fillRect(43, 78, 4, 32);

    const dab = (x, y, r, color, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (0.78 + rnd() * 0.3), rnd() * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    };
    const blobs = [];
    if (kind === 2) {
        // fir: three tiers, narrow at the top
        for (let tier = 0; tier < 3; tier++) {
            const y = 82 - tier * 24, half = 30 - tier * 8;
            for (let i = 0; i < 7; i++) blobs.push([48 + (i / 6 - 0.5) * 2 * half, y - Math.abs(i / 6 - 0.5) * -6 - rnd() * 6, 9 + rnd() * 4]);
            blobs.push([48, y - 14, 11]);
        }
        blobs.push([48, 20, 7]);
    } else {
        for (let i = 0; i < 16; i++) {
            const a = rnd() * Math.PI * 2, d = rnd() * 22;
            blobs.push([48 + Math.cos(a) * d * 1.15, 48 + Math.sin(a) * d * 0.9, 13 + rnd() * 9]);
        }
    }
    // dark outline behind, then the body, then shadow below-left and light above-right
    for (const [x, y, r] of blobs) dab(x, y, r + 2.5, shade(greens, -0.45));
    for (const [x, y, r] of blobs) dab(x, y, r, shade(greens, (rnd() - 0.5) * 0.16));
    for (const [x, y, r] of blobs) dab(x - r * 0.3, y + r * 0.35, r * 0.6, shade(greens, -0.22), 0.5);
    for (const [x, y, r] of blobs) dab(x + r * 0.3, y - r * 0.38, r * 0.5, shade(greens, 0.32), 0.6);
    for (let i = 0; i < 9; i++) {
        const [x, y, r] = blobs[Math.floor(rnd() * blobs.length)];
        dab(x + r * 0.25, y - r * 0.45, 2.5 + rnd() * 2, shade(greens, 0.55), 0.8);
    }
    return ctx.getImageData(0, 0, 96, 120);
}

/** Small things on the meadow, 56 x 48 px (drawn at half size). kind 0: grass tuft, 1 and 2: flowers, 3: bush. */
function decorImage(kind) {
    const [canvas, ctx] = canvasOf(56, 48);
    const rnd = randomFrom(500 + kind * 17);
    ctx.lineCap = 'round';
    if (kind === 3) {
        ctx.fillStyle = 'rgba(60, 70, 40, 0.25)';
        ctx.beginPath();
        ctx.ellipse(28, 43, 18, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        for (const tone of [-0.4, 0, 0.25]) {
            for (let i = 0; i < 7; i++) {
                ctx.fillStyle = shade('#5aa558', tone + (rnd() - 0.5) * 0.1);
                ctx.beginPath();
                const grow = tone < 0 ? 2 : 0, lift = tone > 0 ? -4 : 0;
                ctx.ellipse(12 + i * 5.2 + rnd() * 3, 32 - Math.sin((i / 6) * Math.PI) * 9 + lift, 8 + grow - (tone > 0 ? 4 : 0), 7 + grow - (tone > 0 ? 3 : 0), 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        return ctx.getImageData(0, 0, 56, 48);
    }
    // blades of grass
    for (let i = 0; i < 11; i++) {
        const x = 12 + rnd() * 32, lean = (rnd() - 0.5) * 12, tall = 12 + rnd() * 14;
        ctx.strokeStyle = shade('#5f9f48', (rnd() - 0.5) * 0.5);
        ctx.lineWidth = 2 + rnd() * 1.5;
        ctx.beginPath();
        ctx.moveTo(x, 44);
        ctx.quadraticCurveTo(x + lean * 0.3, 44 - tall * 0.6, x + lean, 44 - tall);
        ctx.stroke();
    }
    if (kind > 0) {
        const petals = kind === 1 ? '#ffd84d' : '#ffffff';
        const heart = kind === 1 ? '#e8892b' : '#ffd84d';
        for (let i = 0; i < 4; i++) {
            const x = 14 + rnd() * 28, y = 18 + rnd() * 14;
            ctx.fillStyle = petals;
            for (let p = 0; p < 5; p++) {
                ctx.beginPath();
                ctx.arc(x + Math.cos((p / 5) * Math.PI * 2) * 3.2, y + Math.sin((p / 5) * Math.PI * 2) * 3.2, 2.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = heart;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    return ctx.getImageData(0, 0, 56, 48);
}

/** The painted small plants in public/art/sprites, in the order of the kinds: grass, two of flowers, a bush. */
const PAINTED_DECOR = ['grass', 'flowers', 'flowers', 'bush'];

/**
 * Swaps the code-drawn tufts, flowers and bushes for the painted ones as each loads; without the files the drawn
 * ones stay. Same size on the map as before (28 x 24), with the pixels for the closest zoom. The second flower
 * kind is the same picture mirrored, so two neighbours do not look stamped.
 */
function usePaintedDecor(map) {
    PAINTED_DECOR.forEach((file, kind) => {
        const picture = new Image();
        picture.onload = () => {
            const [canvas, ctx] = canvasOf(224, 192);
            ctx.fillStyle = 'rgba(60, 70, 40, 0.25)';
            ctx.beginPath();
            ctx.ellipse(112, 176, 72, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            if (kind === 2) {
                ctx.translate(224, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(picture, 16, 0, 192, 192);
            const name = `decor-${kind}`;
            if (map.hasImage(name)) map.removeImage(name);
            map.addImage(name, ctx.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: 8 });
        };
        picture.src = `${import.meta.env.BASE_URL}art/sprites/${file}.webp`;
    });
}

/* ---------- restyling the base map ---------- */

function restyle(map, layer) {
    const { id, type } = layer;
    const source = layer['source-layer'];
    const paint = (property, value) => map.setPaintProperty(id, property, value);
    const hide = () => map.setLayoutProperty(id, 'visibility', 'none');
    const fill = (color, pattern) => {
        paint('fill-color', color);
        paint('fill-opacity', 1);
        paint('fill-pattern', pattern);
        if (map.getPaintProperty(id, 'fill-outline-color') !== undefined) paint('fill-outline-color', color);
    };

    if (type === 'background') {
        paint('background-color', COLORS.land);
        paint('background-pattern', 'paint-land');
    } else if (type === 'fill') {
        if (source === 'water') fill(COLORS.water, 'paint-water');
        else if (source === 'park') fill(COLORS.grass, 'paint-grass');
        else if (source === 'landcover') {
            const cls = id.replace('landcover_', '');
            if (cls === 'wood') fill(COLORS.wood, 'paint-wood');
            else if (cls === 'sand') fill(COLORS.sand, 'paint-sand');
            else if (cls === 'ice') fill(COLORS.ice, undefined);
            else if (cls === 'wetland') fill(COLORS.wetland, 'paint-grass');
            else fill(COLORS.grass, 'paint-grass');
        } else if (source === 'landuse') fill(/pitch|track/.test(id) ? COLORS.pitch : COLORS.settled, undefined);
        else if (source === 'building') hide(); // the 3D layer draws the houses
    } else if (type === 'fill-extrusion') {
        paint('fill-extrusion-color', COLORS.wall);
        paint('fill-extrusion-pattern', 'paint-wall');
        paint('fill-extrusion-opacity', 1);
    } else if (type === 'line') {
        if (source === 'waterway') {
            paint('line-color', COLORS.water);
            // The tiles only say what kind of water it is, not how wide: rivers are drawn broad, streams
            // and ditches narrow, all growing with the zoom like real widths would.
            const meters = ['match', ['get', 'class'], 'river', 9, 'canal', 7, 'stream', 2.5, 1.5];
            paint('line-width', ['interpolate', ['exponential', 2], ['zoom'], 13, ['*', meters, 0.11], 19, ['*', meters, 7]]);
            paint('line-opacity', 1);
        }
        else if (source === 'park') paint('line-color', shade(COLORS.grass, -0.18));
        else if (source === 'transportation') {
            if (/rail|transit/.test(id)) paint('line-color', COLORS.rail);
            else if (/casing/.test(id)) paint('line-color', COLORS.roadEdge);
            else if (/path|pedestrian|track/.test(id)) paint('line-color', COLORS.path);
            else paint('line-color', COLORS.road);
        }
    } else if (type === 'symbol') {
        // Shops, bus stops and road shields are clutter in a dragon world; names of streets and places stay.
        if (source === 'poi' || source === 'aerodrome_label' || /shield/.test(id)) hide();
        else {
            paint('text-color', COLORS.text);
            paint('text-halo-color', COLORS.halo);
            paint('text-halo-width', 1.5);
        }
    }
}

/* ---------- trees ---------- */

/** The painted trees in public/art/sprites, in the order of the kinds: two leaf trees, a fir, a blossom tree. */
const PAINTED_TREES = ['tree-oak', 'tree-linden', 'tree-fir', 'tree-blossom'];

/**
 * Swaps the code-drawn trees for the painted ones as soon as each has loaded; without the files the drawn ones
 * stay. Same size on the map as before (48 x 60), but with every pixel the files hold: 384 x 480 px at
 * pixelRatio 8 – at the closest zoom a tree is drawn 240 px wide, and a smaller picture would show its pixels.
 */
function usePaintedTrees(map) {
    PAINTED_TREES.forEach((file, kind) => {
        const picture = new Image();
        picture.onload = () => {
            const [canvas, ctx] = canvasOf(384, 480);
            // soft shadow on the ground, as under the drawn trees
            ctx.fillStyle = 'rgba(60, 70, 40, 0.28)';
            ctx.beginPath();
            ctx.ellipse(196, 448, 104, 28, 0, 0, Math.PI * 2);
            ctx.fill();
            // the sprite is square with the foot at the bottom centre
            ctx.drawImage(picture, 0, 72, 384, 384);
            const name = `tree-${kind}`;
            if (map.hasImage(name)) map.removeImage(name);
            map.addImage(name, ctx.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: 8 });
        };
        picture.src = `${import.meta.env.BASE_URL}art/sprites/${file}.webp`;
    });
}

function treeGround(map, spot, layers) {
    const hits = map.queryRenderedFeatures(map.project([spot.lon, spot.lat]), { layers });
    if (!hits.length) return null;
    return hits.some((f) => f.sourceLayer === 'landcover') ? 'wood' : 'park';
}

/**
 * Paints the map. Call once when the style has loaded.
 * Returns decorate(center): call it when the map is idle to plant trees and raise roofs around the player.
 */
export function paintMap(map) {
    const patterns = {
        'paint-land': brushPattern(COLORS.land, 1, { strokes: 30, strength: 0.07, length: 9 }),
        'paint-grass': brushPattern(COLORS.grass, 2, { angle: -1.2, strength: 0.14 }),
        'paint-wood': brushPattern(COLORS.wood, 3, { angle: -1.0, strength: 0.2, strokes: 60, length: 9 }),
        'paint-water': brushPattern(COLORS.water, 4, { angle: 0, spread: 0.25, strength: 0.16, length: 18, strokes: 34 }),
        'paint-sand': brushPattern(COLORS.sand, 5, { strength: 0.09 }),
        'paint-wall': brushPattern(COLORS.wall, 7, { angle: 1.5, spread: 0.2, strength: 0.08, length: 10, strokes: 30 }),
        'paint-garden': brushPattern(COLORS.garden, 8, { angle: -1.1, strength: 0.12, strokes: 40 })
    };
    for (const [name, image] of Object.entries(patterns)) if (!map.hasImage(name)) map.addImage(name, image, { pixelRatio: 2 });
    for (let kind = 0; kind < TREE_KINDS; kind++) if (!map.hasImage(`tree-${kind}`)) map.addImage(`tree-${kind}`, treeImage(kind), { pixelRatio: 2 });
    for (let kind = 0; kind < DECOR_KINDS; kind++) if (!map.hasImage(`decor-${kind}`)) map.addImage(`decor-${kind}`, decorImage(kind), { pixelRatio: 2 });
    usePaintedTrees(map);
    usePaintedDecor(map);

    for (const layer of map.getStyle().layers) {
        try {
            restyle(map, layer);
        } catch (error) {
            // A layer the base style changed: leave it as it is rather than lose the whole map.
            console.warn(`map layer ${layer.id}:`, error);
        }
    }

    // Outlines make the world solid, like a drawn game map: shores, wood edges and house walls.
    const firstRoad = map.getStyle().layers.find((layer) => layer['source-layer'] === 'transportation')?.id;
    const outline = (id, sourceLayer, color, width, filter) => {
        if (map.getLayer(id)) return;
        const layer = { id, type: 'line', source: 'openmaptiles', 'source-layer': sourceLayer, paint: { 'line-color': color, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, width * 0.5, 17, width * 1.6], 'line-opacity': 0.75 }, layout: { 'line-join': 'round' } };
        if (filter) layer.filter = filter;
        map.addLayer(layer, firstRoad);
    };
    if (map.getSource('openmaptiles')) {
        outline('shore', 'water', shade(COLORS.water, -0.42), 1.6);
        outline('wood-edge', 'landcover', shade(COLORS.wood, -0.38), 1.3, ['==', ['get', 'class'], 'wood']);
        outline('house-edge', 'building', shade(COLORS.wall, -0.45), 0.9);
    }

    // Hills and valleys: soft relief shading from an open terrain model, under the roads.
    map.addSource('relief', {
        type: 'raster-dem',
        tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'],
        tileSize: 512,
        encoding: 'terrarium',
        maxzoom: 12, // detail that exists everywhere; finer tiles are missing outside a few countries
        attribution: '<a href="https://mapterhorn.com/attribution">© Mapterhorn</a>'
    });
    map.addLayer({
        id: 'relief',
        type: 'hillshade',
        source: 'relief',
        paint: {
            'hillshade-shadow-color': '#5b4a2e',
            'hillshade-highlight-color': '#fff6d6',
            'hillshade-accent-color': '#7a6a45',
            'hillshade-exaggeration': 0.38,
            'hillshade-illumination-direction': 315
        }
    }, firstRoad);

    // The land survey's data exists for Bavaria only: elsewhere it is neither asked for nor credited.
    const at = map.getCenter();
    const bavaria = inBavaria(at.lat, at.lng);

    // Property lines (Bavaria): the land survey's open parcel map, drawn faintly when zoomed in close.
    // The service only answers from zoom 16 on.
    if (bavaria) map.addSource('parcels', {
        type: 'raster',
        tiles: ['https://geoservices.bayern.de/od/wms/alkis/v1/parzellarkarte?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=by_alkis_parzellarkarte_umr_schwarz&STYLES=&CRS=EPSG:3857&BBOX={bbox-epsg-3857}&WIDTH=512&HEIGHT=512&FORMAT=image/png&TRANSPARENT=true'],
        tileSize: 512,
        minzoom: 16,
        bounds: [8.8, 47.2, 14, 50.6],
        attribution: BAVARIA_CREDIT
    });
    if (bavaria) map.addLayer({ id: 'parcels', type: 'raster', source: 'parcels', minzoom: 16, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 16, 0, 16.7, 0.28] } }, firstRoad); // fades in, does not pop

    // Where the land survey has counted the trees (Bavaria), every real tree stands at its real place
    // and is as tall as it really is. Elsewhere the scattered trees below fill woods and parks.
    if (bavaria) map.addSource('real-trees', {
        type: 'vector',
        tiles: ['https://vtod1.bayernwolke.de/tiles/web_vektor_by_baeume/{z}/{x}/{y}.pbf'],
        minzoom: 15,
        maxzoom: 15,
        bounds: [8.8, 47.2, 14, 50.6],
        attribution: BAVARIA_CREDIT
    });

    map.addSource('trees', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({
        id: 'trees',
        type: 'symbol',
        source: 'trees',
        layout: {
            'icon-image': ['get', 'icon'],
            'icon-anchor': 'bottom',
            'icon-allow-overlap': true,
            'icon-ignore-placement': true,
            'icon-pitch-alignment': 'viewport',
            'icon-size': ['interpolate', ['exponential', 2], ['zoom'], 14, 0.2, 15.5, 0.55, 17, 1.5, 19, 5],
            'symbol-sort-key': ['get', 'order']
        }
    });

    // Green garden plots with a hedge around every small house, under the houses and the roads.
    const underRoads = map.getStyle().layers.find((layer) => layer['source-layer'] === 'transportation')?.id;
    map.addSource('gardens', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    map.addLayer({ id: 'gardens', type: 'fill', source: 'gardens', paint: { 'fill-pattern': 'paint-garden' } }, underRoads);
    map.addLayer({ id: 'garden-hedges', type: 'line', source: 'gardens', paint: { 'line-color': COLORS.hedge, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.6, 17, 2.5], 'line-opacity': 0.8 } }, underRoads);
    const gardens = [];
    const houseLayers = ['building-3d'].filter((id) => map.getLayer(id));

    // Real roof planes on the houses (skeletonRoof.js works them out, roofLayer.js draws them).
    // The layer is created with the first house; all roofs are measured from that place.
    let roofLayer = null, roofAnchor = null;
    const roofTones = [COLORS.roof, '#c4623f', '#a8553a', '#8c6a55', '#7d8590'].map(rgbOf); // tiles, and a little slate
    const wallTone = rgbOf(COLORS.wall);
    /** House key -> roof vertices [east, north, up, r, g, b, …] or null for a flat roof. Each house is looked at once. */
    const roofs = new Map();

    function houseRoof(ring, height) {
        if (!(height > 0) || height > HOUSE_MAX_HEIGHT_M) return null;
        const mPerLon = 111_320 * Math.cos((roofAnchor.lat * Math.PI) / 180);
        const points = ring.map(([lon, lat]) => [(lon - roofAnchor.lon) * mPerLon, (lat - roofAnchor.lat) * 111_320]);
        let area = 0;
        for (let i = 0; i < points.length - 1; i++) area += points[i][0] * points[i + 1][1] - points[i + 1][0] * points[i][1];
        area = Math.abs(area) / 2;
        if (area < HOUSE_MIN_AREA_M2 || area > HOUSE_MAX_AREA_M2) return null;
        const pick = hash(Math.round(ring[0][0] * 1e5), Math.round(ring[0][1] * 1e5), 31);
        const mesh = roofMesh(points, { kind: pick % 100 < 70 ? 'gabled' : 'hipped', pitch: 38, maxRise: Math.min(6, Math.max(2.2, height * 0.6)) });
        if (!mesh) return null;
        const tone = roofTones[(pick >>> 8) % roofTones.length];
        const vertices = [];
        for (const triangle of mesh.triangles) {
            const light = shadeOf(triangle.points);
            const [r, g, b] = (triangle.kind === 'gable' ? wallTone : tone).map((c) => Math.min(1, c * light));
            for (const [x, y, z] of triangle.points) vertices.push(x, y, height + z, r, g, b);
        }
        return vertices;
    }

    function raiseRoofs(center) {
        if (!houseLayers.length) return;
        if (!roofLayer) {
            roofAnchor = { lat: center.lat, lon: center.lon };
            roofLayer = createRoofLayer('roof-planes', roofAnchor);
            map.addLayer(roofLayer, 'trees');
        }
        let looked = 0, changed = false, gardensChanged = false;
        // The map tiles pack the houses of a tile into a few multi-polygons: look at every single house.
        houses: for (const feature of map.queryRenderedFeatures({ layers: houseLayers })) {
            const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates]
                : feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [];
            const base = Number(feature.properties.render_min_height) || 0;
            const height = Number(feature.properties.render_height) || 0;
            for (const [ring, hole] of polygons) {
                if (!ring || ring.length < 4) continue;
                const key = `${ring[0][0].toFixed(6)}:${ring[0][1].toFixed(6)}:${ring.length}`;
                if (roofs.has(key)) continue;
                if (distanceMeters(center, { lon: ring[0][0], lat: ring[0][1] }) > ROOF_RADIUS_M) continue;
                // A part standing on another part (base above ground) and a house with a courtyard keep a flat top.
                const single = base === 0 && !hole;
                const roof = single ? houseRoof(ring, height) : null;
                const plot = single ? gardenFor(ring, height) : null;
                if (plot) {
                    gardens.push({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [plot] }, properties: {} });
                    gardensChanged = true;
                }
                roofs.set(key, roof);
                changed ||= Boolean(roof);
                if (++looked >= ROOFS_PER_PASS) break houses;
            }
        }
        if (gardensChanged) map.getSource('gardens').setData({ type: 'FeatureCollection', features: gardens });
        if (changed) roofLayer.setTriangles(new Float32Array([...roofs.values()].filter(Boolean).flat()));
    }

    // The water shimmers: its brush strokes are swapped between a few variants.
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        const ripples = [4, 41, 42, 43].map((seed) => brushPattern(COLORS.water, seed, { angle: 0, spread: 0.25, strength: 0.16, length: 18, strokes: 34 }));
        let step = 0;
        setInterval(() => {
            if (document.hidden || topScreen() || !map.hasImage('paint-water')) return;
            step = (step + 1) % ripples.length;
            map.updateImage('paint-water', ripples[step]);
        }, 650);
    }

    const height = ['to-number', ['get', 'hoehe'], 10];
    // A tree is drawn about three times as wide as it stands, so only one tree in KEEP is drawn or they would close
    // into a wall. Which one is told by its measured height, so it is the same tree every time.
    const oneIn = (keep) => ['==', ['%', ['round', ['*', height, 7.3]], keep], 0];
    /** The trees to draw; times 2 or 4 leaves a half or a quarter of them (a slow phone), always a part of the same set. */
    const treeFilter = (times) => ['all',
        ['!=', ['get', 'im_wasser'], 'ja'],
        ['any', ['all', ['==', ['get', 'nicht_im_wald'], 'ja'], oneIn(TREES_ONE_IN.open * times)], ['all', ['>=', height, 14], oneIn(TREES_ONE_IN.wood * times)]]];
    if (bavaria) map.addLayer({
        id: 'real-trees',
        type: 'symbol',
        source: 'real-trees',
        'source-layer': 'Baeume',
        minzoom: 14.5,
        // Inside a wood only the taller trees are drawn: the ground and the paths show between them, and a forest
        // costs a phone half as much. The same trees at every zoom – nothing appears or vanishes while zooming.
        // Outside a wood (parks, streets, gardens) one in nine is drawn.
        filter: treeFilter(1),
        layout: {
            // small ones blossom, tall ones are firs, the rest leaf trees
            'icon-image': ['step', height, 'tree-3', 7, 'tree-0', 14, 'tree-1', 24, 'tree-2'],
            'icon-anchor': 'bottom',
            // No thinning by the map itself: with ignore-placement the trees never push each other out, and without it
            // they collide with the map's other signs and nearly all vanish. The filter above does the thinning.
            'icon-allow-overlap': false,
            'icon-ignore-placement': true,
            'icon-padding': 0,
            'icon-pitch-alignment': 'viewport',
            'icon-size': ['interpolate', ['exponential', 2], ['zoom'],
                14, ['*', 0.2, ['/', ['max', 5, ['min', height, 34]], 14]],
                15.5, ['*', 0.55, ['/', ['max', 5, ['min', height, 34]], 14]],
                17, ['*', 1.5, ['/', ['max', 5, ['min', height, 34]], 14]],
                19, ['*', 5, ['/', ['max', 5, ['min', height, 34]], 14]]]
        }
    }, 'trees');
    /** True once real trees have been seen here: then no trees are scattered. */
    let surveyed = false;

    const groundLayers = ['landcover_wood', 'park'].filter((id) => map.getLayer(id));
    const meadowLayers = ['landcover_grass', 'park', 'landcover_wood'].filter((id) => map.getLayer(id));
    /** Spot key -> feature, or null when the spot stays empty. Each spot is looked at once. */
    const known = new Map();

    /** A slow phone draws fewer of the surveyed trees: times 2 or 4. */
    decorate.thin = (times) => { if (map.getLayer('real-trees')) map.setFilter('real-trees', treeFilter(times)); };
    return decorate;

    function decorate(center) {
        if (!map.areTilesLoaded()) return;
        raiseRoofs(center);
        if (!groundLayers.length) return;
        const bounds = map.getBounds();
        let changed = false;
        if (bavaria && !surveyed && map.querySourceFeatures('real-trees', { sourceLayer: 'Baeume' }).length > 0) {
            surveyed = true;
            // Scattered trees give way to the real ones; tufts and flowers stay.
            for (const [key, feature] of known) if (feature?.properties.icon.startsWith('tree-')) known.set(key, null);
            changed = true;
        }
        for (const spot of surveyed ? [] : treeSpots(center, TREE_RADIUS_M, TREE_SPACING_M)) {
            if (known.has(spot.key) || !bounds.contains([spot.lon, spot.lat])) continue;
            const ground = treeGround(map, spot, groundLayers);
            const grows = growsTree(spot, ground);
            // A blossom tree belongs in a park; in a wood it is a rare sight, the rest are leaf trees.
            const kind = ground === 'wood' && spot.kind === 3 && spot.roll > 0.06 ? 1 : spot.kind;
            known.set(spot.key, grows ? {
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [spot.lon, spot.lat] },
                // Trees further south are drawn later, so they overlap the ones behind them.
                properties: { icon: `tree-${kind}`, order: -spot.lat }
            } : null);
            changed ||= grows;
        }
        // Tufts, flowers and bushes on meadows and parks, closer around the player.
        for (const spot of treeSpots(center, DECOR_RADIUS_M, DECOR_SPACING_M)) {
            const key = `d${spot.key}`;
            if (known.has(key) || !bounds.contains([spot.lon, spot.lat])) continue;
            const hits = meadowLayers.length ? map.queryRenderedFeatures(map.project([spot.lon, spot.lat]), { layers: meadowLayers }) : [];
            const grows = hits.length > 0 && !hits.some((f) => f.layer.id === 'landcover_wood') && spot.roll < DECOR_DENSITY;
            known.set(key, grows ? {
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [spot.lon, spot.lat] },
                properties: { icon: `decor-${spot.kind}`, order: -spot.lat }
            } : null);
            changed ||= grows;
        }
        if (changed) map.getSource('trees').setData({ type: 'FeatureCollection', features: [...known.values()].filter(Boolean) });
    };
}
