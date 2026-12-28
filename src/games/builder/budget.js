// A bridge within a budget, pure: what a strut costs (so much for every cell of its length, sawn from whole cells), how much money
// a bridge gets, and the bill the child works out before the drive. Money is counted in cents and written in euros.
import { BUILDER_BUDGET, BUILDER_TEXT } from '../../data/builder.js';
import { PRICES } from '../../data/prices.js';
import { brace } from './hint.js';
import { gradeNumber, numberText } from './planks.js';
import { WOOD, joints } from './site.js';

/** What every cell of a strut costs in this grade: { wood, rope } in cents. */
export const costsFor = (grade) => (PRICES.findLast((row) => row.from <= gradeNumber(grade)) ?? PRICES[0]).building;

/** How many struts a bridge within a budget has at the most, in this grade. */
export const piecesFor = (grade) => BUILDER_BUDGET.pieces.findLast((row) => row.from <= gradeNumber(grade)).most;

/** Whether this class can work out a bill: where a cell costs more than a euro it is one of products, else a sum to 20. closed: topics the class has not had yet. */
export function canBill(grade, closed = []) {
    const { wood, rope } = costsFor(grade);
    return wood === 100 && rope === 100 ? !BUILDER_BUDGET.sums.some((id) => closed.includes(id)) : !closed.includes(BUILDER_BUDGET.needs);
}

/** "4 €", "3,50 €": a number and its sign never part at the end of a line. */
export const money = (cents) => `${cents % 100 ? (cents / 100).toFixed(2).replace('.', ',') : numberText(cents / 100)}\u00a0€`;

/** The whole cells a strut between two joints is sawn from. */
export function cellsBetween(site, a, b) {
    const all = joints(site), p = all.find((joint) => joint.key === a), q = all.find((joint) => joint.key === b);
    return Math.ceil(Math.hypot(p.x - q.x, p.y - q.y) - 1e-9);
}

/** The struts of the bridge as they were set: [{ id, of, cells, each, cents }] */
export const piecesOf = (site, costs) => site.struts.map((strut) => {
    const of = strut.of ?? WOOD, cells = cellsBetween(site, strut.a, strut.b);
    return { id: strut.id, of, cells, each: costs[of], cents: cells * costs[of] };
});

export const spentOn = (site, costs) => piecesOf(site, costs).reduce((sum, piece) => sum + piece.cents, 0);

/** The money for this bridge, once its deck is closed: what the wooden struts of the hint cost, and a part more, as a round sum. */
export function budgetOf(site, costs) {
    const tried = { ...site, level: { ...site.level, room: undefined }, struts: [], used: 0 };
    brace(tried);
    const wooden = spentOn(tried, costs), { cents, top = Infinity } = BUILDER_BUDGET.round.findLast((row) => row.from * 100 <= costs.wood) ?? BUILDER_BUDGET.round[0];
    return Math.max(wooden, Math.min(top, Math.ceil((wooden * BUILDER_BUDGET.more) / cents - 1e-9) * cents));
}

/** What is written at a piece: "5 · 4 €"; where a cell costs one euro, what it costs: "5 €". */
export const pieceText = ({ cells, each }) => (each === 100 ? money(cells * each) : `${cells} · ${money(each)}`);

/**
 * The bill for the struts that stand: { key, sum: "5 · 4 € + 5 · 3 € = ?", answer: what is written, solved, how: how one gets there, a line
 * for every step, steps: how many there are to work out (none for one piece at a euro a cell: its price is its tag), total: cents } – or null
 * where nothing stands.
 */
export function billFor(site, costs) {
    const pieces = piecesOf(site, costs);
    if (!pieces.length) return null;
    const total = pieces.reduce((sum, piece) => sum + piece.cents, 0), terms = pieces.map(pieceText).join(' + ');
    const products = pieces.filter((piece) => piece.each !== 100).map((piece) => `${pieceText(piece)} = ${money(piece.cents)}`);
    const solved = `${terms} = ${money(total)}`;
    const added = pieces.length > 1 ? `${pieces.map((piece) => money(piece.cents)).join(' + ')} = ${money(total)}` : '';
    return {
        key: terms, total, steps: new Set(products).size + (added ? 1 : 0), sum: `${terms} = ?`, solved, answer: money(total).replace('\u00a0€', ''),
        how: BUILDER_TEXT.billHow([...new Set(products), added || (products.length ? '' : solved)].filter(Boolean)),
    };
}
