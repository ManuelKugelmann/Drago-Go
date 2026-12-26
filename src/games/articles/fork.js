// Where the dragon of "Wörter sortieren" stops when it goes to a sign: on the way, a little before the sign, so it covers none of the words. Pure.
// meadow: one shape of src/data/forkMeadow.js; places are shares of its picture.

const NEAR = 0.68; // so much of the straight line from the fork to a sign it goes
const FAR = 0.6; // so small it would be seen at the far sign, as the way is drawn; at the fork it is 1

/** -> { at: [x, y] where its feet stand, small: how many times its size at the fork it is seen there } */
export function stopBefore(meadow, index) {
    const [fromX, fromY] = meadow.start, [toX, toY] = meadow.ends[index];
    const at = [fromX + (toX - fromX) * NEAR, fromY + (toY - fromY) * NEAR];
    const farY = Math.min(...meadow.ends.map(([, y]) => y));
    return { at, small: FAR + (1 - FAR) * (at[1] - farY) / (fromY - farY) };
}

/** -> whether the sign with this index stands nearer to the eye than a dragon that has stopped at [x, y] */
export const standsBefore = (meadow, index, [, y]) => meadow.ends[index][1] > y;
