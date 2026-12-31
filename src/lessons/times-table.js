// The table of the times tables on the page of its chapter: an empty table such as hangs in every classroom, in which the dragon writes what the child knows by heart. Pure: it gives the text of a drawing.
import { TABLE } from '../tasks/known.js';
import { factOf } from '../tasks/facts.js';

const WIDE = 30, HIGH = 22, NUMBERS = Array.from({ length: 10 }, (_, n) => n + 1), EDGE = 3;
const INK = '#33291f', PENCIL = '#a08f74', HEAD = '#7a3d2a', RULE = '#b7a37e', SQUARE = '#ead9a8', GOLD = '#c9962e';
const across = WIDE * NUMBERS.length, down = HIGH * NUMBERS.length;

const written = (column, row, text, { color, bold = false, fresh = 0 }) =>
    `<text x="${(column - 0.5) * WIDE}" y="${(row - 0.5) * HIGH + 5.9}" fill="${color}"${bold ? ' font-weight="700"' : ''}${fresh ? ` class="fresh" style="--nth: ${fresh}"` : ''}>${text}</text>`;

/** known: keys (known.js); returning(fact): it was missed since and comes back, so it stands there in pencil; fresh: keys that are written just now. */
export function timesTable({ known, returning, fresh = [] }) {
    const field = (row, column) => {
        const fact = factOf('times', row, column);
        return known.includes(fact) ? written(column, row, row * column, { color: returning(fact) ? PENCIL : INK, fresh: fresh.indexOf(fact) + 1 }) : '';
    };
    const inner = NUMBERS.slice(1), full = TABLE.every((fact) => known.includes(fact));
    return `<svg viewBox="${-EDGE} ${-EDGE} ${across + 2 * EDGE} ${down + 2 * EDGE}" font-size="16.5" text-anchor="middle" aria-hidden="true">
        ${inner.map((n) => `<rect x="${(n - 1) * WIDE}" y="${(n - 1) * HIGH}" width="${WIDE}" height="${HIGH}" fill="${SQUARE}"/>`).join('')}
        <path d="${inner.map((n) => `M0 ${(n - 1) * HIGH}H${across}M${(n - 1) * WIDE} 0V${down}`).join('')}" stroke="${RULE}" stroke-width="0.8" fill="none"/>
        <path d="M0 ${HIGH}H${across}M${WIDE} 0V${down}" stroke="${HEAD}" stroke-width="1.6" fill="none"/>
        <rect width="${across}" height="${down}" rx="3" fill="none" stroke="${full ? GOLD : HEAD}" stroke-width="${full ? 5 : 1.6}"/>
        ${written(1, 1, '·', { color: HEAD, bold: true })}${inner.map((n) => written(n, 1, n, { color: HEAD, bold: true }) + written(1, n, n, { color: HEAD, bold: true })).join('')}
        ${inner.flatMap((row) => inner.map((column) => field(row, column))).join('')}
    </svg>`;
}
