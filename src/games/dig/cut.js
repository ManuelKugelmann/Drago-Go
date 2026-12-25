// "Steinschatz": the cut through the ground as a picture. The scale on the left, the layers with their names, flags, the
// marker with the depth written at it (on the scale, where it hides the number under it), and the shaft that is dug. Depths become places by share of the cut's height.
import { boxOf } from '../zoom.js';
import { findSvg, loadFinds } from './finds.js';
import { seen, shown } from './rules.js';

// the colour of a layer until its picture (dig.css) is there
const TINTS = { soil: '#6b4a32', gravel: '#b9b3a6', pudding: '#c9b58a', flinz: '#b9b793', seasand: '#e6d7a8', deeplime: '#cfd3d6', slab: '#efe2c2', lime: '#d8d2bd', sandstone: '#b5723f', clay: '#5d6470', grus: '#d8c6b4', granite: '#c9aaa4' };

/** Builds the cut for a round into `root` and returns what moves in it. */
export function drawCut(root, { band, layers, clues }) {
    loadFinds(clues.map((clue) => clue.find));
    const share = (depth) => `${(100 * (depth - band.top)) / (band.bottom - band.top)}%`;
    const marks = [];
    for (let depth = band.top; depth <= band.bottom; depth += band.tick) {
        const label = depth % band.label === 0;
        marks.push(`<i class="${label ? `dig-mark long${(depth / band.label) % 2 ? ' alt' : ''}` : 'dig-mark'}" style="top:${share(depth)}">${label ? `<b data-at="${depth}">${shown(band, depth).replace(/\u00a0m$/, '')}</b>` : ''}</i>`);
    }
    root.innerHTML = `<div class="dig-inner">
        <div class="dig-scale">${marks.join('')}</div>
        <div class="dig-ground">
            ${band.top < 0 ? `<div class="dig-sky" style="height:${share(0)}"><i class="dig-hill"></i></div>` : ''}
            ${layers.map((layer, index) => `<div class="dig-layer${index === layers.length - 1 ? ' last' : ''}" data-layer="${layer.id}" style="top:${share(layer.from)};height:calc(${share(layer.to)} - ${share(layer.from)});--tint:${TINTS[layer.id] ?? '#b9b3a6'}"><span>${layer.name}</span></div>`).join('')}
            <i class="dig-turf" style="top:${share(0)}"></i>
            <div class="dig-shaft"></div>
            <div class="dig-found" hidden></div>
        </div>
        <div class="dig-flags"></div><i class="dig-ladder" hidden></i>
        <div class="dig-marker"><b></b></div></div>`;
    const $ = (selector) => root.querySelector(selector);
    const [ground, shaft, flags, found, marker, ladder] = [$('.dig-ground'), $('.dig-shaft'), $('.dig-flags'), $('.dig-found'), $('.dig-marker'), $('.dig-ladder')];
    const labels = [...root.querySelectorAll('.dig-mark b')];
    const ends = [seen(band, band.top), seen(band, band.bottom)];
    root.setAttribute('aria-valuemin', Math.min(...ends));
    root.setAttribute('aria-valuemax', Math.max(...ends));
    root.setAttribute('aria-orientation', 'vertical');
    return {
        ground,
        /** The depth under a point of the screen (clientY), not yet on the marker's steps. */
        depthAt(clientY) {
            const box = ground.getBoundingClientRect();
            return band.top + ((clientY - box.top) / box.height) * (band.bottom - band.top);
        },
        mark(depth) {
            marker.style.top = share(depth);
            marker.firstElementChild.textContent = shown(band, depth);
            const near = (16 * (band.bottom - band.top)) / (ground.clientHeight || 200); // metres that the written depth covers on the scale
            for (const label of labels) label.style.visibility = Math.abs(Number(label.dataset.at) - depth) < near ? 'hidden' : '';
            root.setAttribute('aria-valuenow', seen(band, depth));
            root.setAttribute('aria-valuetext', shown(band, depth));
        },
        /** The flags of a clue; one that is to be read shows "?" where its number would stand. long: a ladder of that length stands in the ground, or 0. */
        flag(list, long = 0) {
            ladder.hidden = !long;
            ladder.style.top = share(0);
            ladder.style.height = `calc(${share(long)} - ${share(0)})`;
            flags.innerHTML = list.map((flag) => `<i class="dig-flag${flag.read ? ' read' : ''}" style="top:${share(flag.at)}"><b>${flag.read ? '?' : shown(band, flag.at)}</b></i>`).join('');
        },
        /** Digs from the ground to `depth`; shows the find there, or nothing. */
        dig(depth, find = null) {
            shaft.style.top = share(Math.min(0, depth));
            shaft.style.height = `calc(${share(Math.max(0, depth))} - ${share(Math.min(0, depth))})`;
            found.hidden = !find;
            if (find) { found.style.setProperty('--at', share(depth)); found.innerHTML = findSvg(find); }
        },
        /** Where a finger takes the line and pulls it down and up, for the hand that shows it (games/hand.js). */
        pull() {
            const line = boxOf(marker), all = boxOf(ground), x = line.left + line.width / 2, y = Math.max(all.top, line.top), low = Math.min(all.bottom - 20, y + all.height * 0.3);
            return { points: [[x, y], [x, low], [x, (y + low) / 2]] };
        },
        clear() {
            shaft.style.height = '0';
            found.hidden = true;
        },
    };
}
