// Money in tasks: how an amount is written, and how it is laid with coins and notes. Amounts are whole numbers of cents. Pure.
const GAP = '\u00a0'; // number and unit stay on one line

/** 21 €, 40 ct, 2,10 €. */
export function euros(cents) {
    if (cents % 100 === 0) return `${cents / 100}${GAP}€`;
    return cents < 100 ? `${cents}${GAP}ct` : `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}${GAP}€`;
}

/** An amount as an answer that is written (tasks/entry.js): only the number, its unit stands behind it. */
export function moneyEntry(cents) {
    const [number, unit] = euros(cents).split(GAP);
    return { between: ['', `${GAP}${unit}`], numbers: [number], signs: number.includes(',') ? [','] : [] };
}

const SHARES = { 10: ['ein Zehntel', 10], 20: ['ein Fünftel', 5], 25: ['ein Viertel', 4], 50: ['die Hälfte', 2] };
/** How a share of a price is worked out. off: per cent, one of SHARES or 75 */
export function shareWhy(cents, off) {
    const whole = off === 75 ? 25 : off, [name, by] = SHARES[whole], one = cents / by, part = `${whole}${GAP}% sind ${name}: ${euros(cents)} : ${by} = ${euros(one)}.`;
    return whole === off ? part : `${part} ${off}${GAP}% sind 3 · ${euros(one)} = ${euros(3 * one)}.`;
}

/** The coins and notes one lays for an amount, the largest first; kinds: those there are. Our money is made so that this takes the fewest. null where it cannot be laid with them. */
export function laidWith(kinds, cents) {
    const way = [];
    let left = cents;
    for (const kind of [...kinds].sort((a, b) => b - a)) for (; left >= kind; left -= kind) way.push(kind);
    return left ? null : way;
}
