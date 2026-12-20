// Keeps the screen on while the map is open: a child walking with the phone in the hand does not touch
// it for minutes, and a dark, locked screen would end the walk. Where the browser cannot do it, nothing happens.

/** Starts holding the screen awake. -> stop() */
export function keepAwake() {
    if (!('wakeLock' in navigator)) return () => {};
    let lock = null;
    let stopped = false;
    const ask = async () => {
        if (stopped || lock || document.visibilityState !== 'visible') return;
        try {
            lock = await navigator.wakeLock.request('screen');
            lock.addEventListener('release', () => { lock = null; });
            if (stopped) lock.release();
        } catch {
            // refused, e.g. battery saver: the screen then dims as usual
        }
    };
    // The browser lets go of the lock whenever the page is hidden; take it again on return.
    document.addEventListener('visibilitychange', ask);
    ask();
    return () => {
        stopped = true;
        document.removeEventListener('visibilitychange', ask);
        lock?.release();
    };
}
