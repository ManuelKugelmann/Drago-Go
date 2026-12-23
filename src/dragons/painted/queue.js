// Pictures are painted one after the other: when many dragons are ready at once, the page can answer between two of them.
const rest = () => new Promise((go) => { setTimeout(go); });

/** -> inTurn(job): runs the job when all before it are done. A job that fails does not hold up the others. */
export function createQueue(pause = rest) {
    let last = Promise.resolve();
    return (job) => {
        const done = last.then(job);
        last = done.then(pause, pause);
        return done;
    };
}
