// "Drachenküche", the shopping: what the slate names lies in the basket. Pure: words in, places out.
import { GOOD_ART } from '../../data/kitchen.js';

// Where the pieces lie, the hindmost first: [right of the middle, up (hundredths of the box), turned (degrees)]. Of one kind there are three, of two kinds two each.
const THREE = [[1, 11, 6], [-13, 3, -17], [13, 2, 16]], PAIR = [[4, 8, 12], [-4, 1, -13]], SINGLE = [[0, 0, -4]];

/** Which of the goods a text names, in its order, two at most. */
export function goodsIn(ask) {
    return Object.keys(GOOD_ART).map((word) => [ask.indexOf(word), word]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, word]) => GOOD_ART[word]);
}

/** What looks out of the basket: { art, x: its middle, y: how far up, wide: hundredths, turn: degrees }. Nothing where the text names nothing that is painted. */
export function basketOf(ask) {
    const goods = goodsIn(ask);
    return goods.flatMap(({ art, wide, single }, k) => {
        const two = goods.length > 1, middle = two ? [-13, 13][k] : 0;
        return (single ? SINGLE : two ? PAIR : THREE).map(([x, y, turn]) => ({ art, x: middle + x, y, wide: Math.round(wide * (two ? 0.8 : 1)), turn: k ? -turn : turn }));
    });
}
