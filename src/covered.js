// Marks the screens that lie under another one with the class "covered": style.css holds everything in them still.
// (CSS could tell by itself with :has(), but then the browser works out the style of the whole screen anew each time
// anything in it comes or goes, be it a little heart.)

const isDialog = (element) => element.getAttribute?.('role') === 'dialog';

/** Of the page's children, those that lie under the screen opened last. */
export function coveredOf(children) {
    const last = children.findLastIndex(isDialog);
    return children.filter((child, i) => i < last && (child.id === 'app' || isDialog(child)));
}

/** Keeps the marks right from now on: looks when a screen opens or closes. */
export function markCovered(page = document.body) {
    const mark = () => {
        const children = [...page.children], under = new Set(coveredOf(children));
        for (const child of children) child.classList.toggle('covered', under.has(child));
    };
    new MutationObserver(mark).observe(page, { childList: true });
    mark();
}
