// How the dragon of "Wörter sortieren" goes to a sign: along the way and round its bends, at an even pace, and it stops a little before the sign, so it covers none of the words. Pure.
// meadow: one shape of src/data/forkMeadow.js; places are shares of its picture.

const FAR = 0.6; // so small it would be seen at the far sign, as the way is drawn; at the fork it is 1
export const LEGS = 6; // equally long pieces every walk has, in both shapes of window: the page moves the dragon in one beat for both

/** -> [{ at: [x, y] where its feet stand, small: how many times its size at the fork it is seen there }], LEGS of them, the last one where it stops before the sign */
export function walkTo(meadow, index) {
    const bends = [meadow.start, ...meadow.walks[index]], far = ([x, y], [toX, toY]) => Math.hypot((toX - x) * meadow.wide, (toY - y) * meadow.high); // in dots of the picture: a share of its height is longer than one of its width
    const pieces = bends.slice(1).map((bend, at) => far(bends[at], bend)), whole = pieces.reduce((sum, piece) => sum + piece, 0);
    const farY = Math.min(...meadow.ends.map(([, y]) => y));
    return Array.from({ length: LEGS }, (_, leg) => {
        let rest = (whole * (leg + 1)) / LEGS, piece = 0;
        while (piece < pieces.length - 1 && rest > pieces[piece]) { rest -= pieces[piece]; piece += 1; }
        const [x, y] = bends[piece], [toX, toY] = bends[piece + 1], t = Math.min(1, rest / pieces[piece]), at = leg === LEGS - 1 ? bends.at(-1) : [x + (toX - x) * t, y + (toY - y) * t];
        return { at, small: FAR + (1 - FAR) * (at[1] - farY) / (meadow.start[1] - farY) };
    });
}

/** -> the same way back to the fork: LEGS places, the last one the start */
export const walkBack = (meadow, index) => [...walkTo(meadow, index).slice(0, -1).reverse(), { at: meadow.start, small: 1 }];
