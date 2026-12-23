// Asks the browser to keep the saves for good. They live on this device only, and a browser that was not asked may clear
// a page nobody opened for a while when the device runs out of room. Chrome, Samsung Internet and Safari decide on their
// own, without a word (an installed game has the best chance), so asking again later is worth it. Firefox would put a
// question in front of the child; there it stays as it is.
const asksTheChild = (userAgent = '') => /firefox\//i.test(userAgent);

let kept = null;

/** Call it when there is something to lose. browser: for tests. -> whether the saves are kept for good; null when it cannot be asked. */
export async function makeLasting(browser = navigator) {
    const { storage, userAgent } = browser;
    if (!storage?.persist || !storage.persisted || asksTheChild(userAgent)) return kept;
    try {
        kept = (await storage.persisted()) || (await storage.persist());
    } catch {
        // the browser does not say: everything goes on as before
    }
    return kept;
}

/** What came of it: true, false, or null when nobody has asked. */
export const isLasting = () => kept;
