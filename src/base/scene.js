// The dragons' home: a rock in the meadow, cut open from the side, in layers from far to near. Pure strings and places;
// base.js puts the painted pictures between them and moves them.
import { SCENE } from '../data/base.js';
import { hangingLantern, ladder } from './painted.js';

const ROCK = '#8d6f58', ROCK_LIGHT = '#a98a70', GRASS = '#8cc36c';
const H = SCENE.height, ROOM_TOP = (floor) => floor - SCENE.roomHeight;

// ---------- shapes of the rock ----------

const round1 = (n) => Math.round(n * 10) / 10;
// A steady "random" number from 0 to 1 for a place, so the rock looks the same every time.
const bump = (n) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
// A soft line through points (after an "M" or "L" to the first one).
function soft(points) {
    return points.slice(1).map((p, i) => {
        const before = points[i - 1] ?? points[i], from = points[i], after = points[i + 2] ?? p;
        return `C${round1(from[0] + (p[0] - before[0]) / 6)} ${round1(from[1] + (p[1] - before[1]) / 6)} ${round1(p[0] - (after[0] - from[0]) / 6)} ${round1(p[1] - (after[1] - from[1]) / 6)} ${round1(p[0])} ${round1(p[1])}`;
    }).join(' ');
}

/** The box round a cavern; the cave mouth reaches out of the rock's left side. */
export function hollowBox(room) {
    const x = room.id === 'mouth' ? -60 : room.x;
    return { x, y: ROOM_TOP(room.floor), width: room.x + room.width - x, height: SCENE.roomHeight + LEDGE };
}

const LEDGE = 6; // things stand this much below the floor line
/** A cavern as the opening in the rock: a flat floor, bulging walls and an uneven ceiling, inside its hollowBox. */
export function hollowPath(room) {
    const { x, y, width, height } = hollowBox(room), low = y + height, seed = room.x + room.level * 31;
    const across = Math.max(3, Math.round(width / 85));
    const ceiling = Array.from({ length: across }, (_, i) => {
        const t = (i + 0.5) / across;
        return [x + 34 + t * (width - 68), y + 3 + (1 - Math.sin(t * Math.PI)) * 26 + bump(seed + i) * 11];
    });
    const points = [[x + 9, low], [x + 3 + bump(seed + 20) * 9, low - 58], [x + 1 + bump(seed + 21) * 7, low - 118], [x + 14, y + 52], ...ceiling,
        [x + width - 14, y + 52], [x + width - 1 - bump(seed + 22) * 7, low - 118], [x + width - 3 - bump(seed + 23) * 9, low - 58], [x + width - 9, low]];
    return `M${round1(points[0][0])} ${round1(points[0][1])} ${soft(points)} Z`;
}

/** The outline of the rock as an SVG path, for a scene W units wide. open: without its top, where the grass grows. */
export function rockOutline(W, open = false) {
    // it stands in the meadow: its foot spreads a little and goes on below the edge of the grass
    const right = [[W - 20, 70], [W - 9, 190], [W - 18, 330], [W - 13, 450], [W - 16, H - 70], [W - 4, H + 8]];
    const left = [[4, H + 8], [16, H - 70], [13, 450], [18, 330], [10, 190], [20, 70]];
    const round = `${soft(right)} L${left[0][0]} ${left[0][1]} ${soft(left)}`;
    return open ? `M${W - 20} 70 ${round}` : `M20 70 Q${W / 2} 30 ${W - 20} 70 ${round} Z`;
}

// Two caverns of a level that lie far apart: a ledge leads along the rock from one to the other, for whoever walks there.
const paths = ({ rooms }) => [0, 1].flatMap((level) => rooms.filter((room) => room.level === level).sort((a, b) => a.x - b.x)
    .flatMap((room, i, row) => { const from = row[i - 1] && row[i - 1].x + row[i - 1].width, wide = room.x - from; return wide > 60 ? [`M${from} ${room.floor + LEDGE} q${round1(wide / 2)} 5 ${round1(wide)} 0`] : []; }));

/** Where the rock is open between caverns: passages on a level and ladder shafts (ladder: true) between the levels, as boxes. */
export function rockOpenings(layout) {
    const level = (n) => layout.rooms.filter((room) => room.level === n).sort((a, b) => a.x - b.x);
    const upper = level(0), lower = level(1);
    const passages = [upper, lower].flatMap((rooms) => rooms.slice(1).map((room, i) => ({ x: (rooms[i].x + rooms[i].width + room.x) / 2 - 26, y: room.floor - 96, width: 52, height: 96 + LEDGE, round: 22 })));
    const from = SCENE.upperFloor - 14, to = SCENE.lowerFloor - SCENE.roomHeight + 54;
    const shafts = [upper[0].x + upper[0].width - 40, ...(upper.length > 2 ? [upper[2].x + upper[2].width - 30] : [])].map((x) => ({ x: x - 24, y: from, width: 48, height: to - from, round: 14 }));
    return [...passages, ...shafts.map((shaft) => ({ ...shaft, ladder: true }))];
}

// ---------- the layers of the rock, back to front; the painted cavern walls lie between them (base.js) ----------

const sheet = (W, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;

/** The ladders between the levels, in front of the dark inside of the rock. They stand behind its face. */
export function laddersSvg(layout) {
    return sheet(layout.width, rockOpenings(layout).filter((one) => one.ladder).map(({ x, y, width, height }) => {
        const middle = x + width / 2, rungs = Array.from({ length: Math.floor((height - 12) / 15) }, (_, i) => `M${middle - 13} ${y + 12 + i * 15} h26`).join(' ');
        const dark = `<rect x="${x - 2}" y="${y}" width="${width + 4}" height="${SCENE.lowerFloor - SCENE.roomHeight + 20 - y}" fill="#3a2a27"/>`, bars = `<path d="M${middle - 13} ${y + 2} V${y + height} M${middle + 13} ${y + 2} V${y + height} ${rungs}" fill="none" stroke-linecap="round"`;
        return dark + (ladder(middle, y, height) ?? `${bars} stroke="#3a2418" stroke-width="7"/>${bars} stroke="#c1894f" stroke-width="4"/>`);
    }).join(''));
}

/** A cavern's back wall drawn by code, for when the painted one is missing. */
export const wallSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="base-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a2c"/><stop offset="1" stop-color="#6a4a38"/></linearGradient>
    <radialGradient id="base-lit"><stop offset="0" stop-color="#ffd58a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#base-wall)"/><ellipse cx="50" cy="38" rx="46" ry="52" fill="url(#base-lit)"/><rect y="84" width="100" height="16" fill="#8a6850"/></svg>`;

// The painted rock as a fill; the picture is made to repeat without a seam (scripts/cut-layers.py).
const TILE = 290;
const rockPattern = (address) => `<pattern id="base-rock-art" patternUnits="userSpaceOnUse" width="${TILE}" height="${TILE}"><image href="${address}" width="${TILE}" height="${TILE}" preserveAspectRatio="none"/></pattern>`;

function lantern(room, light = '#ffd66b') {
    const top = ROOM_TOP(room.floor), middle = room.x + room.width / 2;
    const painted = hangingLantern(middle, top + 14);
    if (painted) return `<path d="M${middle} ${top + 4} v14" stroke="#3a2418" stroke-width="3"/>${painted}<ellipse cx="${middle}" cy="${top + 52}" rx="9" ry="11" fill="${light}" opacity="0.4" data-lantern=""/>`;
    return `<path d="M${middle} ${top + 4} v24" stroke="#3a2418" stroke-width="3"/>
        <rect x="${middle - 9}" y="${top + 28}" width="18" height="24" rx="5" fill="${light}" stroke="#3a2418" stroke-width="2.5" data-lantern=""/>
        <rect x="${middle - 11}" y="${top + 24}" width="22" height="6" rx="2" fill="#6e4726"/>`;
}

/**
 * The face of the rock with an opening for every cavern and ladder shaft; what lies behind shows through. The rock
 * between two caverns stands like a pillar: whoever walks from one to the other passes in front of it.
 * layout: from baseLayout(). lights: { [roomId]: lantern colour } where the child chose one.
 * art: address of the painted rock; without it the drawn rock shows alone. turf: addresses of painted pieces of grass, laid along
 * the top over the drawn one.
 */
export function faceSvg(layout, lights = {}, art = '', turf = []) {
    const W = layout.width, outline = rockOutline(W), hollows = layout.rooms.map(hollowPath);
    const tufts = Array.from({ length: Math.round(W / 46) }, (_, i) => `M${26 + i * 46} 52 l5 -14 l4 14 l6 -10 l3 10`).join(' ');
    const waves = Math.round(W / 27), edge = Array.from({ length: waves + 1 }, (_, i) => { const t = i / waves; return [20 + t * (W - 40), 84 - Math.sin(t * Math.PI) * 18 + bump(i + 90) * 13]; }).reverse();
    const lawn = turf.length ? Array.from({ length: Math.ceil((W - 60) / 108) }, (_, i) => { const x = Math.min(4 + i * 108, W - 164), t = (x + 60) / (W - 40); return `<image href="${turf[i % turf.length]}" x="${x}" y="${round1(50 - 80 * t * (1 - t))}" width="160" height="64"/>`; }).join('') : '';
    const ledges = layout.rooms.map((room) => { const box = hollowBox(room), y = box.y + box.height; return `M${box.x + 7} ${y} q${box.width / 2 - 7} ${3 + bump(room.x) * 3} ${box.width - 14} 0`; }).concat(paths(layout)).join(' ');
    return sheet(W, `<defs>
            ${art ? rockPattern(art) : ''}
            <filter id="base-soft" filterUnits="userSpaceOnUse" x="-80" y="0" width="${W + 160}" height="${H}"><feGaussianBlur stdDeviation="7"/></filter>
            <clipPath id="base-outline"><path d="${outline}"/></clipPath>
            <mask id="base-open" maskUnits="userSpaceOnUse" x="-80" y="0" width="${W + 160}" height="${H}"><rect x="-80" width="${W + 160}" height="${H}" fill="#fff"/>
                <path d="${hollows.join(' ')}" fill="#000"/>${rockOpenings(layout).filter((one) => one.ladder).map((one) => `<rect x="${one.x}" y="${one.y}" width="${one.width}" height="${one.height}" rx="${one.round}" fill="#000"/>`).join('')}</mask>
        </defs>
        <path class="base-shade" d="${outline}" fill="#10183c"/>
        <g mask="url(#base-open)">
            <path d="${outline}" fill="${ROCK}"/>
            ${art ? `<path d="${outline}" fill="url(#base-rock-art)"/>` : ''}
            <g clip-path="url(#base-outline)"><path d="${hollows.join(' ')}" fill="none" stroke="#2c1c14" stroke-opacity="0.75" stroke-width="22" filter="url(#base-soft)"/></g>
            <path class="base-shade" d="${outline}" fill="#10183c"/>
            <path d="${rockOutline(W, lawn !== '')}" fill="none" stroke="#3a2418" stroke-width="4" stroke-linejoin="round"/>
        </g>
        <g clip-path="url(#base-outline)" fill="none" stroke-linecap="round"><path d="${hollows.join(' ')}" stroke="#3a2418" stroke-width="3.5"/>
            <path d="${ledges}" stroke="#3a2418" stroke-width="10"/><path d="${ledges}" stroke="${ROCK_LIGHT}" stroke-width="6"/></g>
        <g class="base-turf"><path d="M20 70 Q${W / 2} 30 ${W - 20} 70 L${edge[0][0]} ${round1(edge[0][1])} ${soft(edge)} Z" fill="${GRASS}"${lawn ? '' : ' stroke="#3a2418" stroke-width="3" stroke-linejoin="round"'}/>
        ${lawn || `<path d="${tufts}" fill="none" stroke="#5c9a4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 12)"/>`}</g>
        ${layout.rooms.filter((room) => !room.closed).map((room) => lantern(room, lights[room.id])).join('')}`);
}

/** Painted plants on the rock's grass: [{ art, x, y: of the foot, size }] in scene units. */
export const topPlants = (W) => Array.from({ length: Math.floor((W - 120) / 118) }, (_, i) => {
    const x = 132 + i * 118 + bump(i + 7) * 44, t = (x - 20) / (W - 40);
    return { art: `sprites/${['grass', 'flowers', 'grass', 'bush'][i % 4]}`, x, y: 72 - Math.sin(t * Math.PI) * 18, size: 34 + bump(i + 3) * 14 };
});

/** What grows at the cave mouth, where the wall ends in the daylight: [{ art, x, y: of the top edge, long }] in scene units, long: its height. */
export const MOUTH_PLANTS = [
    { art: 'base/hang-1', x: 24, y: 86, long: 168 }, { art: 'base/hang-5', x: 45, y: 84, long: 112 },
    { art: 'base/hang-1', x: 64, y: 84, long: 74 }, { art: 'sprites/grass', x: 34, y: 268, long: 36 },
];

/** A painted stone or crystal at the right end of the index-th cavern, behind its things: { art, x, size }; the floor is its foot. */
export const cornerPiece = (room, index) => ({ art: `adventure/${['cave-stalagmite', 'cave-crystal-violet', 'cave-stalagmite', 'cave-crystal-blue'][index % 4]}`, x: room.x + room.width - 32, size: 46 });

// ---------- far and near layers ----------

/** Where the clouds of the farthest layer float: [{ x, y, art }] in scene units, for a layer `width` wide. */
export const cloudSpots = (width) => Array.from({ length: Math.ceil(width / 300) }, (_, i) => ({ x: 60 + i * 300, y: -22 + bump(i) * 26, art: `base/cloud-${1 + (i % 2)}` }));

/** One cloud drawn by code, 160 x 64 units. */
export const CLOUD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 64" aria-hidden="true"><g fill="#ffffff" opacity="0.8"><ellipse cx="78" cy="40" rx="78" ry="24"/><ellipse cx="110" cy="24" rx="50" ry="22"/></g></svg>';

export const ISLETS_TOP = 540; // where their layer begins
/** Small rocks that float far away, nearer than the clouds: [{ x, y, size, art }]; x, y: the middle of the top edge. */
export const isletSpots = (width) => Array.from({ length: Math.ceil(width / 310) }, (_, i) => ({ x: 120 + i * 310, y: 556 + bump(i + 11) * 16, size: 84 + bump(i) * 34, art: `base/islet-${1 + (i % 2)}` }));

/** One of them drawn by code, 120 x 100 units. */
export const ISLET_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" aria-hidden="true"><path d="M0 24 Q60 8 120 24 L94 58 L70 94 L42 64 Z" fill="#9db0bf"/><path d="M0 24 Q60 8 120 24 Q60 34 0 24 Z" fill="#a9cf9a"/></svg>';

/** The plants of the near layer, hanging from the grass, short enough to leave the signs below free: [{ x, long, art }] in scene units, for a layer `width` wide. aside: so much sky lies on each side of the rock. */
export const vineSpots = (width, aside = 0) => Array.from({ length: Math.ceil(width / 330) }, (_, i) => ({ x: 150 + i * 330, long: 40 + ((i * 53) % 3) * 9, art: `base/hang-${1 + ((i * 2) % 5)}` })).filter(({ x }) => !aside || (x > aside + 60 && x < width - aside - 60));

/** One vine drawn by code, 40 units wide and `long` units high, hanging from the middle of its top edge. */
export function vineSvg(long) {
    const leaves = Array.from({ length: Math.floor(long / 22) }, (_, k) => `<ellipse cx="${k % 2 ? 29 : 11}" cy="${18 + k * 22}" rx="9" ry="5" fill="#6fa85a"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 ${long}" aria-hidden="true"><path d="M20 0 q10 ${long / 2} 0 ${long - 4}" fill="none" stroke="#4f8a45" stroke-width="4" stroke-linecap="round"/>${leaves}</svg>`;
}

/** Nearest of all: plants that grow up from behind the ledge, below the caverns: [{ x, height, art, turned }]. */
export const ledgePlants = (width) => Array.from({ length: Math.ceil(width / 236) }, (_, i) => ({ x: 30 + i * 236 + bump(i + 5) * 60, height: 62 + bump(i + 2) * 26, art: `garden/plant-${1 + ((i * 3) % 4)}`, turned: i % 2 === 1 }));

/**
 * Where water drips from a cavern's ceiling: one drop per open cavern, away from its walls, each with its own
 * rhythm. -> [{ x, top, fall: units down to the floor, seconds: one drip takes, wait: seconds before the first }]
 */
export function dripSpots(layout) {
    return layout.rooms.filter((room) => !room.closed).map((room, index) => ({
        x: room.x + 50 + ((room.x * 7 + index * 131) % Math.max(1, room.width - 100)),
        top: room.floor - SCENE.roomHeight + 14,
        fall: SCENE.roomHeight - 24,
        seconds: 5 + ((room.x + index * 3) % 4),
        wait: (index * 1.7) % 5,
    }));
}
