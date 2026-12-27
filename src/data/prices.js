// What things cost at the dragons' market, by grade: one list for the stalls and for whoever builds with what is bought there. In cents. For every good the stall asks more than it pays, on every day.
// There is no money of the game's own: what is laid down in a visit is only reckoned with (docs/briefing.md, "Economy of the market").
// from: the grade; pays, asks: what one piece brings and what it costs; which of both lists belong together is drawn for the day (market/deals.js).
// small: the same for what is cheap (GOODS of data/market.js), where the grade reckons with cents already, or in whole euros.
// building: what a piece of wood, rope or steel costs a cell of its length (Brückenbauer): so a beam is a task of the times table. Steel is always the dearest, rope the cheapest.
// Placed after LehrplanPLUS: whole euros, one price after the other in grade 1; the rows of 2, 5 and 10 in 2; all rows, cents and the comma in 3 and 4 (Mathematik 1/2 and 3/4, "Größen und Messen"); any price from 5.
const row = (from, to, step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
export const PRICES = [
    { from: 1, pays: row(200, 900, 100), asks: row(300, 1000, 100), small: { whole: true, pays: [100, 200], asks: [200, 300] }, building: { wood: 100, rope: 100, steel: 300 } },
    { from: 2, pays: [200, 500], asks: [500, 1000], small: { whole: true, pays: [200], asks: [500] }, building: { wood: 200, rope: 100, steel: 500 } },
    { from: 3, pays: row(300, 800, 100), asks: row(400, 900, 100), small: { pays: row(20, 80, 10), asks: row(30, 90, 10) }, building: { wood: 400, rope: 300, steel: 900 } },
    { from: 5, pays: row(110, 240, 5), asks: row(135, 290, 5), small: { pays: row(15, 85, 5), asks: row(25, 95, 5) }, building: { wood: 350, rope: 225, steel: 850 } },
];
