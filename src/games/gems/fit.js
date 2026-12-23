// Fits the writing of a board of "Drachensteine" to its stones: phones set type in their own fonts, so the
// room is measured in the page, not assumed.
import { textsOf } from './stones.js';

const FLOOR = 14; // px: smaller writing is not read outdoors
const STEP = 0.5;
const PROBE = 100; // px the probe is set in; widths scale with the size

/**
 * Measures against a stone that lies in the page (the stones must be laid out, without a fitted size).
 * -> { fits(text): at the smallest size, size(board): px for this board's writing, or null for the usual size }
 */
export function measureStones(stone) {
    const style = getComputedStyle(stone);
    const usual = parseFloat(style.fontSize);
    const room = stone.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight); // the stone without its rim
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font-family:${style.fontFamily};font-weight:${style.fontWeight};font-size:${PROBE}px;letter-spacing:${parseFloat(style.letterSpacing) / usual || 0}em`;
    const widths = new Map();
    const widthAt = (text, size) => {
        if (!widths.has(text)) {
            probe.textContent = text;
            document.body.append(probe);
            widths.set(text, probe.getBoundingClientRect().width);
            probe.remove();
        }
        return widths.get(text) * size / PROBE;
    };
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
