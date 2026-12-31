// How the dragon of "Wörter sortieren" goes to a sign: along the way, from bend to bend, and it stops a little before the sign, so it covers none of the words. Pure.
// meadow: one shape of src/data/forkMeadow.js; places are shares of its picture.

const FAR = 0.6; // so small it would be seen at the far sign, as the way is drawn; at the fork it is 1
export const LEGS = 3; // pieces every walk has, in both shapes of window: the page moves the dragon in one beat for both

const far = ([x, y], [toX, toY]) => Math.hypot(toX - x, toY - y);

/** -> [{ at: [x, y] where its feet stand, small: how many times its size at the fork it is seen there }], LEGS of them, the last one where it stops before the sign */
export function walkTo(meadow, index) {
    const places = [meadow.start, ...meadow.walks[index]];
    while (places.length <= LEGS) { // a way with fewer bends: its longest piece is walked in two
        const long = places.slice(1).reduce((best, place, at) => (far(places[at], place) > far(places[best], places[best + 1]) ? at : best), 0);
        places.splice(long + 1, 0, [(places[long][0] + places[long + 1][0]) / 2, (places[long][1] + places[long + 1][1]) / 2]);
    }
    const farY = Math.min(...meadow.ends.map(([, y]) => y));
    return places.slice(1).map((at) => ({ at, small: FAR + (1 - FAR) * (at[1] - farY) / (meadow.start[1] - farY) }));
}

/** -> the same way back to the fork: LEGS places, the last one the start */
export const walkBack = (meadow, index) => [...walkTo(meadow, index).slice(0, -1).reverse(), { at: meadow.start, small: 1 }];
