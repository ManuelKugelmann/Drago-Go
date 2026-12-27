// Something that shows itself for a while now and then.

/**
 * first, stays, apart: seconds until it shows itself for the first time, how long it stays, how long it is away after that.
 * show(turn) -> whether there was something to show (or a promise of that); if not, it tries again after `first`. hide(): it goes.
 * -> { over(): it goes now, e.g. because it was tapped, now(): it comes now, stop() }
 */
export function nowAndThen({ first, stays, apart, show, hide }) {
    let timer = 0, turn = 0, stopped = false;
    const later = (act, seconds) => { clearTimeout(timer); if (!stopped) timer = setTimeout(act, seconds * 1000); };
    const over = () => { hide(); later(come, apart); };
    async function come() {
        if (await show(turn)) { turn += 1; if (stopped) hide(); else later(over, stays); } else later(come, first);
    }
    later(come, first);
    return { over, now: come, stop() { stopped = true; clearTimeout(timer); hide(); } };
}
