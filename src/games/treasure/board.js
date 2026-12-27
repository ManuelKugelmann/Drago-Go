// "Schatzkarte": the map. A grid of crossings drawn as SVG in real px, so the numbers keep their size on every window;
// landmarks, the flag, treasures and the mark of the child on it; and which crossing a finger means.
import { icon } from './icons.js';
import { island } from './island.js';
import { boxOf } from '../zoom.js';

const NS = 'http://www.w3.org/2000/svg';
const PAD = 28; // px around the outermost crossings: room for the numbers, the flag and half a landmark
const TIGHT = 30, WIDE = 58; // px between two crossings, at least (when the map is fitted to the window) and at most
const SMALLEST = 20; // px between two crossings when the window shrinks under a map that is already drawn
const clamp = (value, from, to) => Math.min(to, Math.max(from, value));

/** How many crossings a box of this size shows across and up. */
export const fitOf = ({ width, height }) => ({ across: Math.floor((width - 2 * PAD) / TIGHT) + 1, up: Math.floor((height - 2 * PAD) / TIGHT) + 1 });

/**
 * Draws the map of `grid` into `holder` and keeps it fitted. picked(spot) is called when the child points at a crossing.
 * show({ pick, flag, cross, coins, holes, trace }) changes what lies on it: places as { x, y }, `trace` the corners of a way;
 * `cross` is a treasure the map itself shows, for the child to read its point.
 */
export function createBoard(holder, grid, marks, picked) {
    const columns = grid.toX - grid.fromX, rows = grid.toY - grid.fromY;
    const state = { pick: null, flag: null, cross: null, coins: [], holes: [], trace: null };
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add('treasure-svg');
    holder.append(svg);
    const layers = Object.fromEntries(['land', 'marks', 'found', 'numbers', 'pick'].map((name) => [name, { group: svg.appendChild(document.createElementNS(NS, 'g')), markup: '' }]));
    /** Writes a layer only when it changed: the land stays while the child's mark moves over it. */
    const put = (name, markup) => {
        const layer = layers[name];
        if (layer.markup !== markup) layer.group.innerHTML = layer.markup = markup;
    };
    let pitch = TIGHT;
    const px = (x) => PAD + (x - grid.fromX) * pitch, py = (y) => PAD + (grid.toY - y) * pitch;
    const at = (id, place, name = id) => `<g class="treasure-${name}" data-icon="${id}" data-x="${place.x}" data-y="${place.y}" transform="translate(${px(place.x)} ${py(place.y)})">${icon(id)}</g>`;

    /** The lines and crossings, and the axes' numbers: those lie above chests and ways, so they can always be read. */
    function ground() {
        const [left, right, top, bottom] = [px(grid.fromX), px(grid.toX), py(grid.toY), py(grid.fromY)];
        let lines = '', dots = '', numbers = '';
        for (let x = grid.fromX; x <= grid.toX; x++) lines += `M${px(x)} ${top}V${bottom}`;
        for (let y = grid.fromY; y <= grid.toY; y++) lines += `M${left} ${py(y)}H${right}`;
        for (let x = grid.fromX; x <= grid.toX; x++) for (let y = grid.fromY; y <= grid.toY; y++) dots += `<circle cx="${px(x)}" cy="${py(y)}" r="3"/>`;
        if (!grid.axes) return { land: `<path class="treasure-lines" d="${lines}"/><g class="treasure-spots">${dots}</g>`, numbers: '' };
        const [zeroX, zeroY, out] = [px(0), py(0), PAD * 0.6];
        const axes = `M${left - 6} ${zeroY}H${right + out}m-7-5l7 5l-7 5M${zeroX} ${bottom + 6}V${top - out}m-5 7l5-7l5 7`;
        const minus = (value) => `${value}`.replace('-', '−');
        for (let x = grid.fromX; x <= grid.toX; x++) if (x !== 0) numbers += `<text x="${px(x)}" y="${zeroY + 19}" text-anchor="middle">${minus(x)}</text>`;
        for (let y = grid.fromY; y <= grid.toY; y++) if (y !== 0) numbers += `<text x="${zeroX - 9}" y="${py(y) + 5}" text-anchor="end">${minus(y)}</text>`;
        numbers += `<text x="${zeroX - 9}" y="${zeroY + 19}" text-anchor="end">0</text>`;
        numbers += `<text class="treasure-axis" x="${right + out - 2}" y="${zeroY - 9}" text-anchor="end">x</text><text class="treasure-axis" x="${zeroX + 9}" y="${top - out + 12}">y</text>`;
        return { land: `<path class="treasure-lines" d="${lines}"/><g class="treasure-spots">${dots}</g><path class="treasure-axes" d="${axes}"/>`, numbers: `<g class="treasure-numbers">${numbers}</g>` };
    }

    function draw() {
        const free = Math.min((holder.clientWidth - 2 * PAD) / columns, (holder.clientHeight - 2 * PAD) / rows);
        pitch = clamp(Math.floor(free), SMALLEST, WIDE);
        const width = columns * pitch + 2 * PAD, height = rows * pitch + 2 * PAD;
        for (const [name, value] of Object.entries({ width, height, viewBox: `0 0 ${width} ${height}` })) svg.setAttribute(name, value);
        for (const [name, value] of Object.entries({ '--sheet-wide': width, '--sheet-high': height })) holder.style.setProperty(name, `${value}px`); // the hint's ring lies round the sheet (treasure.css)
        Object.assign(svg.dataset, { pad: PAD, pitch, fromX: grid.fromX, toY: grid.toY });
        const trace = state.trace ? `<polyline class="treasure-trace" points="${state.trace.map((corner) => `${px(corner.x)},${py(corner.y)}`).join(' ')}"/>` : '';
        const { land, numbers } = ground();
        const bare = (column, row) => !grid.axes || (grid.toY - row !== 0 && grid.fromX + column !== -1); // the squares with the numbers of the axes stay clear
        put('land', island(width, height, { pad: PAD, pitch, columns, rows, free: bare }) + land);
        put('numbers', numbers);
        put('marks', marks.map((mark) => at(mark.id, mark, 'mark')).join(''));
        put('found', state.holes.map((place) => at('hole', place)).join('') + trace + state.coins.map((place) => at('coin', place)).join('')
            + (state.flag ? at('flag', state.flag) : '') + (state.cross ? at('cross', state.cross) : ''));
        put('pick', state.pick ? at('pick', state.pick) : '');
    }

    /** The crossing nearest to a place on the screen. */
    function spotAt(clientX, clientY) {
        const box = svg.getBoundingClientRect(), wide = Number(svg.getAttribute('width')), high = Number(svg.getAttribute('height'));
        const x = ((clientX - box.left) / box.width) * wide, y = ((clientY - box.top) / box.height) * high; // right however the game is enlarged
        return { x: clamp(Math.round((x - PAD) / pitch), 0, columns) + grid.fromX, y: grid.toY - clamp(Math.round((y - PAD) / pitch), 0, rows) };
    }

    let down = false;
    const point = (event) => picked(spotAt(event.clientX, event.clientY));
    holder.addEventListener('pointerdown', (event) => {
        down = true;
        holder.setPointerCapture?.(event.pointerId);
        point(event);
    });
    holder.addEventListener('pointermove', (event) => down && point(event));
    for (const over of ['pointerup', 'pointercancel']) holder.addEventListener(over, () => { down = false; });
    new ResizeObserver(draw).observe(holder);
    draw();

    return {
        show(changes) {
            Object.assign(state, changes);
            draw();
        },
        /** Where a crossing lies on the page, [x, y] in the px the game is laid out in. */
        pointOf: (spot) => { const { left, top } = boxOf(svg); return [left + px(spot.x), top + py(spot.y)]; },
        /** The place one step from `spot`, kept on the map. */
        beside: (spot, dx, dy) => ({ x: clamp(spot.x + dx, grid.fromX, grid.toX), y: clamp(spot.y + dy, grid.fromY, grid.toY) }),
    };
}
