// The dragons' home drawn by code: a floating rock cut open from the side. Pure strings.
import { SCENE } from '../data/base.js';

const ROCK = '#8d6f58', ROCK_DARK = '#6d5343', ROCK_LIGHT = '#a98a70', GRASS = '#8cc36c';
const H = SCENE.height, ROOM_TOP = (floor) => floor - SCENE.roomHeight;

// A painted cavern picture inside the hollow. The picture's floor line (FLOOR_IN_PICTURE of its height) lies on the
// cavern's floor; what hangs over is cut off by the round hollow. It lies over the drawn hollow, which stays as fallback.
const FLOOR_IN_PICTURE = 0.8;
function hollowArt(id, address, x, top, width) {
    if (!address) return '';
    return `<clipPath id="base-hollow-${id}"><rect x="${x}" y="${top}" width="${width}" height="${SCENE.roomHeight}" rx="44"/></clipPath>
        <image href="${address}" x="${x}" y="${top}" width="${width}" height="${SCENE.roomHeight / FLOOR_IN_PICTURE}" preserveAspectRatio="none" clip-path="url(#base-hollow-${id})"/>`;
}

// A cavern nobody has been in yet: dark, without a lantern.
function darkCavern(room, art) {
    const top = ROOM_TOP(room.floor);
    return `<rect x="${room.x}" y="${top}" width="${room.width}" height="${SCENE.roomHeight}" rx="44" fill="#2c2124"/>
        ${hollowArt(room.id, art.closed, room.x, top, room.width)}
        <rect x="${room.x + 6}" y="${room.floor - 6}" width="${room.width - 12}" height="16" rx="8" fill="#5a473c"/>`;
}

// The painted rock as a fill that repeats without a seam: four copies, mirrored against each other.
const TILE = 230;
function rockPattern(address) {
    const copy = (flipX, flipY) => `<image href="${address}" width="${TILE}" height="${TILE}" preserveAspectRatio="none" transform="translate(${flipX ? TILE * 2 : 0} ${flipY ? TILE * 2 : 0}) scale(${flipX ? -1 : 1} ${flipY ? -1 : 1})"/>`;
    return `<pattern id="base-rock-art" patternUnits="userSpaceOnUse" width="${TILE * 2}" height="${TILE * 2}">${copy(false, false)}${copy(true, false)}${copy(false, true)}${copy(true, true)}</pattern>`;
}

// One cavern: the hollow, its lit back wall, a ledge to stand on and a lantern shining in `light`.
function cavern(room, light = '#ffd66b', art = {}) {
    if (room.closed) return darkCavern(room, art);
    const top = ROOM_TOP(room.floor), left = room.id === 'mouth' ? -60 : room.x, width = room.x + room.width - left;
    const middle = room.x + room.width / 2;
    return `<rect x="${left}" y="${top}" width="${width}" height="${SCENE.roomHeight}" rx="44" fill="url(#base-wall)"/>
        ${hollowArt(room.id, art.cavern, left, top, width)}
        ${room.id === 'mouth' ? `<rect x="-60" y="${top}" width="170" height="${SCENE.roomHeight}" fill="url(#base-day)"/>` : ''}
        <ellipse cx="${middle}" cy="${top + 62}" rx="${room.width * 0.42}" ry="120" fill="url(#base-light)"/>
        <rect x="${left + 6}" y="${room.floor - 6}" width="${width - 12}" height="16" rx="8" fill="${ROCK_LIGHT}"/>
        <path d="M${middle} ${top} v26" stroke="#3a2418" stroke-width="3"/>
        <rect x="${middle - 9}" y="${top + 26}" width="18" height="24" rx="5" fill="${light}" stroke="#3a2418" stroke-width="2.5" data-lantern=""/>
        <rect x="${middle - 11}" y="${top + 22}" width="22" height="6" rx="2" fill="#6e4726"/>`;
}

// A passage between two rooms on one level, and ladders between the levels.
const passage = (x, floor) => `<rect x="${x - 26}" y="${floor - 96}" width="52" height="96" rx="22" fill="#4a352f"/>`;
function ladder(x) {
    const from = SCENE.upperFloor - 14, to = SCENE.lowerFloor - SCENE.roomHeight + 30;
    const rungs = Array.from({ length: 6 }, (_, i) => `<path d="M${x - 13} ${from + 12 + i * 15} h26"/>`).join('');
    return `<rect x="${x - 24}" y="${from}" width="48" height="${to - from}" rx="14" fill="#4a352f"/>
        <g stroke="#c1894f" stroke-width="4" stroke-linecap="round"><path d="M${x - 13} ${from + 4} V${to + 40} M${x + 13} ${from + 4} V${to + 40}"/>${rungs}</g>`;
}

/**
 * The rock with its caverns. layout: from baseLayout(). lights: { [roomId]: lantern colour } where the child chose one.
 * The sky shows around it and through the cave mouth.
 */
// The light that falls in through the cave mouth; the page sets --base-day for dusk and night.
const DAYLIGHT = 'var(--base-day, #bfe6f7)';

// art: addresses of painted pictures { rock, cavern, closed } (each optional); without them the drawn rock shows alone.
/** The outline of the rock as an SVG path, for a scene W units wide. */
export function rockOutline(W) {
    // the underside hangs down in points, like a rock that was pulled out of the ground
    const points = Math.max(4, Math.round(W / 150));
    const under = Array.from({ length: points }, (_, i) => {
        const x = W - 20 - ((i + 0.5) / points) * (W - 40), deep = i % 2 ? 22 : 44;
        return `L${x + (W - 40) / points / 2} ${H - 62} L${x} ${H - 62 + deep}`;
    }).join(' ');
    return `M20 70 Q${W / 2} 30 ${W - 20} 70 L${W - 12} ${H - 110} ${under} L12 ${H - 110} Z`;
}

/** Where the rock is open between caverns: passages on a level and ladder shafts (ladder: true) between the levels, as boxes. */
export function rockOpenings(layout) {
    const level = (n) => layout.rooms.filter((room) => room.level === n).sort((a, b) => a.x - b.x);
    const upper = level(0), lower = level(1);
    const passages = [upper, lower].flatMap((rooms) => rooms.slice(1).map((room, i) => ({ x: (rooms[i].x + rooms[i].width + room.x) / 2 - 26, y: room.floor - 96, width: 52, height: 96, round: 22 })));
    const from = SCENE.upperFloor - 14, to = SCENE.lowerFloor - SCENE.roomHeight + 30;
    const shafts = [upper[0].x + upper[0].width - 40, ...(upper.length > 2 ? [upper[2].x + upper[2].width - 30] : [])].map((x) => ({ x: x - 24, y: from, width: 48, height: to - from, round: 14 }));
    return [...passages, ...shafts.map((shaft) => ({ ...shaft, ladder: true }))];
}

export function rockSvg(layout, lights = {}, art = {}) {
    const W = layout.width;
    const upper = layout.rooms.filter((room) => room.level === 0).sort((a, b) => a.x - b.x);
    const lower = layout.rooms.filter((room) => room.level === 1).sort((a, b) => a.x - b.x);
    const gaps = (rooms) => rooms.slice(1).map((room, i) => passage((rooms[i].x + rooms[i].width + room.x) / 2, room.floor)).join('');
    const outline = rockOutline(W);
    const tufts = Array.from({ length: Math.round(W / 46) }, (_, i) => `<path d="M${26 + i * 46} 52 l5 -14 l4 14 l6 -10 l3 10"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
            <linearGradient id="base-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a2c"/><stop offset="1" stop-color="#6a4a38"/></linearGradient>
            <linearGradient id="base-day" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:${DAYLIGHT}"/><stop offset="0.6" style="stop-color:${DAYLIGHT}" stop-opacity="0.9"/><stop offset="1" style="stop-color:${DAYLIGHT}" stop-opacity="0"/></linearGradient>
            <radialGradient id="base-light"><stop offset="0" stop-color="#ffd58a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
            ${art.rock ? rockPattern(art.rock) : ''}
        </defs>
        <path d="${outline}" fill="${ROCK}" stroke="#3a2418" stroke-width="4" stroke-linejoin="round"/>
        ${art.rock ? `<path d="${outline}" fill="url(#base-rock-art)" stroke="#3a2418" stroke-width="4" stroke-linejoin="round"/>` : ''}
        <path d="M30 ${SCENE.upperFloor + 28} Q${W / 2} ${SCENE.upperFloor + 44} ${W - 30} ${SCENE.upperFloor + 26}" fill="none" stroke="${ROCK_DARK}" stroke-width="5" opacity="0.6"/>
        <path d="M20 70 Q${W / 2} 30 ${W - 20} 70 L${W - 20} 86 Q${W / 2} 52 20 86 Z" fill="${GRASS}" stroke="#3a2418" stroke-width="3" stroke-linejoin="round"/>
        <g fill="none" stroke="#5c9a4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 12)">${tufts}</g>
        ${ladder(upper[0].x + upper[0].width - 40)}${upper.length > 2 ? ladder(upper[2].x + upper[2].width - 30) : ''}
        ${gaps(upper)}${gaps(lower)}
        ${layout.rooms.map((room) => cavern(room, lights[room.id], art)).join('')}
        <path d="M-10 ${SCENE.upperFloor + 4} q26 60 6 150 q-14 60 8 130" fill="none" stroke="#b98a4a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>
    </svg>`;
}

/** Where the clouds of the far layer float: [{ x, y }] in scene units, for a sky `width` wide. */
export const cloudSpots = (width) => Array.from({ length: Math.ceil(width / 260) }, (_, i) => ({ x: 90 + i * 260, y: 70 + ((i * 97) % 5) * 96 }));

/** One cloud, 160 x 64 units. */
export const CLOUD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 64" aria-hidden="true"><g fill="#ffffff" opacity="0.8"><ellipse cx="78" cy="40" rx="78" ry="24"/><ellipse cx="110" cy="24" rx="50" ry="22"/></g></svg>';

/** The far layer behind the rock: two small rocks floating far away. `width` in scene units. */
export function skySvg(width) {
    const islet = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0 Q0 -16 60 0 L34 34 L10 70 L-18 40 Z" fill="#9db0bf"/><path d="M-60 0 Q0 -16 60 0 Q0 10 -60 0 Z" fill="#a9cf9a"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" preserveAspectRatio="none" aria-hidden="true">
        ${islet(width * 0.22, 470, 1)}${islet(width * 0.7, 250, 0.7)}</svg>`;
}

/** The vines of the near layer, hanging from the grass: [{ x, long }] in scene units, for a layer `width` wide. */
export const vineSpots = (width) => Array.from({ length: Math.ceil(width / 330) }, (_, i) => ({ x: 150 + i * 330, long: 90 + ((i * 53) % 3) * 40 }));

/** One vine, 40 units wide and `long` units high, hanging from the middle of its top edge. */
export function vineSvg(long) {
    const leaves = Array.from({ length: Math.floor(long / 22) }, (_, k) => `<ellipse cx="${k % 2 ? 29 : 11}" cy="${18 + k * 22}" rx="9" ry="5" fill="#6fa85a"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 ${long}" aria-hidden="true"><path d="M20 0 q10 ${long / 2} 0 ${long - 4}" fill="none" stroke="#4f8a45" stroke-width="4" stroke-linecap="round"/>${leaves}</svg>`;
}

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
