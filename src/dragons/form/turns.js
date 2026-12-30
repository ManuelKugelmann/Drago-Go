// Bodies are made one after another, and between two of them the screen has time to move: each takes some hundredths of a second, on a slow phone some tenths.
const REST_MS = 16;
const rest = () => new Promise((done) => setTimeout(done, REST_MS));
const waiting = []; // [{ place, run }]
let given = 0, busy = false;

/** A place in the row. What is made in several steps takes one for all of them: then it is finished before those that were asked for later, instead of all of them at the very end. */
export const takePlace = () => given++;

async function work() {
    busy = true;
    await null; // who asks in the same moment stands in the row, too
    while (waiting.length) {
        const next = waiting.reduce((first, one) => (one.place < first.place ? one : first));
        waiting.splice(waiting.indexOf(next), 1);
        await next.run();
        await rest();
    }
    busy = false;
}

/** make: () -> something. -> Promise of it, as soon as all is made that was asked for before, or has a place farther ahead */
export function inTurn(make, place = takePlace()) {
    return new Promise((done, failed) => {
        waiting.push({ place, run: async () => { try { done(await make()); } catch (error) { failed(error); } } });
        if (!busy) work();
    });
}
