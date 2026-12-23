// "Rechenhöhle": where things stand in the cave, pure. The cave is laid out on a sheet 360 wide and 480 high (maze.css makes
// it as large as the screen allows): the dragon starts at the bottom, the trail winds up past the signs to three openings
// in the rock. What stands farther up is farther away and smaller.
export const SHEET = { wide: 360, high: 480 };
export const ROCK = 172; // where the rock meets the ground
export const START = [88, 442]; // the dragon's feet
export const DOORS = [[62, 196], [180, 186], [298, 196]]; // the thresholds
const FORK = [180, 226]; // here the trail parts
const SIGNS = { 1: [[238, 330]], 2: [[262, 368], [118, 288]], 3: [[272, 386], [116, 318], [240, 262]] };

/** The middles of the signs, in the order they are reckoned. */
export const signsAt = (count) => SIGNS[count];

/** How large a thing looks that stands at this height of the sheet: 1 where the dragon starts, half of it at the rock. */
export const sizeAt = (y) => Math.round((0.5 + 0.5 * Math.max(0, y - ROCK) / (START[1] - ROCK)) * 100) / 100;

/** Where the dragon stops at each sign, then the fork: beside the sign, on the side the trail comes along. */
export const stopsAt = (count) => [...signsAt(count).map(([x, y]) => [x + (x > 180 ? -74 : 74), y + 26]), FORK];

/** The trail as SVG path data: from the dragon through under all signs to the fork, and from there to every opening. */
export function trail(count) {
    const [first, ...rest] = [START, ...stopsAt(count)];
    let line = `M${first.join(' ')}`, [x, y] = first;
    for (const [toX, toY] of rest) {
        const half = (y + toY) / 2;
        line += ` C${x} ${half} ${toX} ${half} ${toX} ${toY}`;
        [x, y] = [toX, toY];
    }
    return { line, forks: DOORS.map(([toX, toY]) => `M${FORK.join(' ')} Q${toX} ${FORK[1] - 4} ${toX} ${toY}`) };
}
