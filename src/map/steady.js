// Fixes of the location tremble, and the compass of a phone does, too: what the map follows is made steady here. Pure; times in ms, nothing is kept.
import { distanceMeters, offset, towards } from './geo.js';

/** m/s: slower than this nobody walks, the fix only trembles; and so fast is a child for whom the device tells no speed: whether it walks is seen from the way it made in the last seconds. */
const WALKS = 0.5, UNKNOWN_PACE = { walks: 1.2, stands: 0.3 }, LATELY_MS = 14000;
/** So far the place may have gone from where it was thought to be, metres in a second: while it stands, and as a share of its speed. */
const DRIFT = 0.12, DRIFT_SHARE = 0.4;
/** A device says how vague a fix is for two of three of them; one after the other they lie closer together. */
const VAGUE = 0.6, FINEST_M = 3;
/** Who stands keeps its place on the map until it is farther than this from it, and than so much of how vague the fix is; who walks is moved in small steps. */
const STANDS_M = 3, STANDS_SHARE = 0.5, STEP_M = 0.4;
/** For whom no speed is told walks when it went at least so much of how vague the fix is in the last seconds. */
const WENT_SHARE = 0.85;
/** A fix that lies so much farther off than it could is not believed before the next ones say the same. */
const FAR_M = 25, OFF = 3, BELIEVED = 3;
/** Fixes that go on lying so much farther off than they should: it walks, whatever the device says of its speed. */
const SURPRISES = 1.5, SURPRISED = 0.2;

/** How far it came between the older and the newer half of the last fixes, metres: the middle of several trembles less than each. */
function cameBy(lately, now) {
    const middle = (list) => ({ lat: list.reduce((sum, { at }) => sum + at.lat, 0) / list.length, lon: list.reduce((sum, { at }) => sum + at.lon, 0) / list.length });
    const older = lately.filter((one) => now - one.now > LATELY_MS / 2), newer = lately.filter((one) => now - one.now <= LATELY_MS / 2);
    return older.length && newer.length ? distanceMeters(middle(older), middle(newer)) : 0;
}

/**
 * -> (fix: { lat, lon, accuracy, speed?, heading? } as the device tells it, now) => { lat, lon, accuracy, walks: it is on its way }, or null when the child is to stay
 * where it is on the map. How much a new fix counts depends on how vague it is and on how far one could have come (a Kalman filter for one place).
 */
export function createSteadyPlace() {
    let at = null, spread = 0, last = 0, shown = null, doubts = 0, surprise = 0, lately = [], went = true;
    const begin = (fix, now) => {
        at = { lat: fix.lat, lon: fix.lon };
        spread = Math.max(FINEST_M, fix.accuracy || 0) ** 2;
        [last, doubts, shown, surprise, lately] = [now, 0, at, 0, [{ at, now }]];
        return { ...at, accuracy: fix.accuracy, walks: true };
    };
    return (fix, now) => {
        if (!at) return begin(fix, now);
        const seconds = Math.min(30, Math.max(0, (now - last) / 1000)), surprised = surprise >= SURPRISES, told = Number.isFinite(fix.speed) && !surprised, pace = told ? fix.speed : UNKNOWN_PACE[went || surprised ? 'walks' : 'stands'];
        const noise = (Math.max(FINEST_M, fix.accuracy || 0) * VAGUE) ** 2, wide = spread + ((told ? DRIFT + (pace >= WALKS ? pace * DRIFT_SHARE : 0) : pace) * seconds) ** 2;
        // where it should be by now, when the device tells where it goes
        const guess = told && pace >= WALKS && Number.isFinite(fix.heading) ? offset(at, pace * seconds, fix.heading) : at, away = distanceMeters(guess, fix);
        if (away > FAR_M && away > OFF * Math.sqrt(wide + noise)) return (doubts += 1) < BELIEVED ? null : begin(fix, now);
        surprise += (away / Math.sqrt(wide + noise) - surprise) * SURPRISED;
        const counts = wide / (wide + noise);
        at = towards(guess, fix, away * (1 - counts));
        spread = wide * (1 - counts);
        [last, doubts] = [now, 0];
        lately = [...lately.filter((one) => now - one.now <= LATELY_MS), { at: { lat: fix.lat, lon: fix.lon }, now }];
        const walks = told ? pace >= WALKS : cameBy(lately, now) >= Math.max((WALKS * LATELY_MS) / 2000, WENT_SHARE * (fix.accuracy || 0));
        went = walks;
        if (distanceMeters(shown, at) < (walks ? STEP_M : Math.max(STANDS_M, STANDS_SHARE * (fix.accuracy || 0)))) return null;
        shown = at;
        return { ...at, accuracy: fix.accuracy, walks };
    };
}

/** How much of a new value counts after so many seconds, when what trembles faster than so many times a second shall go. */
const share = (hertz, seconds) => 1 - Math.exp(-2 * Math.PI * hertz * seconds);
/**
 * Calms a trembling value and yet follows a quick one at once (the "1 euro filter", Casiez and others 2012). calm: Hz let through while it rests; quick: Hz more for every
 * unit a second it changes. apart(from, to): how far it is from one to the other. -> (value, ms) => the calm value
 */
export function createCalm({ calm, quick, apart = (from, to) => to - from }) {
    let value = null, rate = 0, last = 0;
    return (next, now) => {
        const seconds = (now - last) / 1000;
        last = now;
        if (value === null || seconds > 2) { rate = 0; return (value = next); }
        if (seconds <= 0) return value;
        const way = apart(value, next);
        rate += (way / seconds - rate) * share(0.4, seconds);
        value += way * share(calm + quick * Math.abs(rate), seconds);
        return value;
    };
}

/** What turns by itself rests until it is so far from where it should be (degrees), then it goes all the way. step(away, seconds): what it turns now, 0 when it is there. */
export function createRest(step, holds) {
    let rests = true;
    return (away, seconds) => {
        if (rests && Math.abs(away) < holds) return 0;
        const turn = step(away, seconds);
        rests = turn === 0;
        return turn;
    };
}

/** Follows a point that moves on in jerks, without one: { x, y, vx, vy } after so many seconds, about `lag` seconds behind it (a critically damped spring). It never goes beyond a point that rests. */
export function follow({ x, y, vx, vy }, [tx, ty], lag, seconds) {
    const w = 2 / lag, fades = Math.exp(-w * seconds);
    const along = (at, to, speed) => { const off = at - to, push = (speed + w * off) * seconds; return [to + (off + push) * fades, (speed - w * push) * fades]; };
    const [nx, nvx] = along(x, tx, vx), [ny, nvy] = along(y, ty, vy);
    return { x: nx, y: ny, vx: nvx, vy: nvy };
}
