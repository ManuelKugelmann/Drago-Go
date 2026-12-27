// Bodies are made one after another, and between two of them the screen has time to move: each takes some hundredths of a second, on a slow phone some tenths.
const REST_MS = 16;
const rest = () => new Promise((done) => setTimeout(done, REST_MS));
let last = Promise.resolve();

/** make: () -> something. -> Promise of it, as soon as all that was asked for before is made */
export function inTurn(make) {
    const made = last.then(make);
    last = made.then(rest, rest);
    return made;
}
