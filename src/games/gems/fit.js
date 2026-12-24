// Fits the writing of a board of "Drachensteine" to its stones: phones set type in their own fonts, so the
// room is measured in the page, not assumed.
import { textsOf } from './stones.js';

const FLOOR = 14; // px: smaller writing is not read outdoors
const STEP = 0.5;
const PROBE = 100; // px the probe is set in; widths scale with the size

/**
 * Measures all writings of a board against a stone that lies in the page (the stones must be laid out, without a fitted size).
 * They are put into the page together: one by one, each would make the browser lay out the page once more.
 * -> { fits(text): at the smallest size, size(board): px for this board's writing or a part of it, or null for the usual size }
 */
export function measureStones(stone, whole) {
    const style = getComputedStyle(stone);
    const usual = parseFloat(style.fontSize);
    const room = stone.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight); // the stone without its rim
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-family:${style.fontFamily};font-weight:${style.fontWeight};font-size:${PROBE}px;letter-spacing:${parseFloat(style.letterSpacing) / usual || 0}em`;
    const rows = new Map(whole.classes.flatMap(textsOf).map((text) => [text, document.createElement('span')]));
    for (const [text, row] of rows) row.textContent = text;
    probe.append(...[...rows.values()].flatMap((row) => [row, document.createElement('br')]));
    document.body.append(probe);
    const widths = new Map([...rows].map(([text, row]) => [text, row.getBoundingClientRect().width]));
    probe.remove();
    const widthAt = (text, size) => widths.get(text) * size / PROBE;
    return {
        fits: (text) => widthAt(text, Math.min(usual, FLOOR)) <= room,
        size(board) {
            const texts = board.classes.flatMap(textsOf);
            for (let size = usual; size > FLOOR; size = Math.max(FLOOR, Math.floor((size - 0.01) / STEP) * STEP)) {
                if (texts.every((text) => widthAt(text, size) <= room)) return size === usual ? null : size;
            }
            return Math.min(usual, FLOOR);
        },
    };
}
