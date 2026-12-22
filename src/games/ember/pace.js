// Looks how long the pictures take and says when to paint fewer sparks. It only ever steps down. Pure.
const LOOKED_AT = 50; // pictures in one look
const WARMING_UP = 1500; // ms at the start that say nothing: everything is being loaded and painted
const TOO_SLOW = 19.5; // ms a picture may take in the middle: a little over sixty a second
export const LAST_LEVEL = 3;

/** -> { level, add(ms) }: add returns true when the level went down one step. */
export function createPace() {
    let times = [], warm = 0;
    return {
        level: 0,
        add(ms) {
            if (this.level === LAST_LEVEL || !(ms > 0) || ms > 400) return false; // longer: the game was out of sight
            warm += ms;
            if (warm < WARMING_UP) return false;
            times.push(ms);
            if (times.length < LOOKED_AT) return false;
            const middle = times.sort((a, b) => a - b)[LOOKED_AT >> 1];
            times = [];
            if (middle <= TOO_SLOW) return false;
            this.level += 1;
            return true;
        },
    };
}
