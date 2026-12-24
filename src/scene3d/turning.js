// A dragon that looks another way does not at once become its own mirror image: it shows the picture in between (facing.js), one after
// the other. This keeps what it shows now and what is still to come. Pure: the clock is handed in.
import { turnThrough } from './facing.js';

const EARLY = 1; // ms: a clock that wakes a touch too soon still gets the next picture

/**
 * each: seconds a picture on the turn is shown (as long as the dragon needs to change its picture). -> {
 *   to(next, now, { away, direct })   it is to look that way; away: it walks off, so it turns past its back; direct: at once, with nothing in between
 *   step(now)                         -> the way to show now, null: nothing new
 *   turning                           more is to come
 *   reset(facing)                     it simply looks that way
 * }
 */
export function createTurning(each) {
    let showing = 'right', sideways = 'right', coming = [], due = 0;
    return {
        to(next, now, { away = false, direct = false } = {}) {
            const via = direct ? [] : turnThrough(showing, next, { away, before: sideways });
            if (next === 'right' || next === 'left') sideways = next;
            coming = [...via, next];
            due = now;
        },
        step(now) {
            if (!coming.length || now < due - EARLY) return null;
            due = now + each * 1000;
            return (showing = coming.shift());
        },
        get turning() { return coming.length > 0; },
        reset(facing = 'right') { coming = []; showing = sideways = facing; },
    };
}