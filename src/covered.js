// Marks the screens that lie under another one, for style.css: "covered" holds everything in them still, "unseen" takes them out of the picture altogether.
// (CSS could tell by itself with :has(), but then the browser works out the style of the whole screen anew each time
// anything in it comes or goes, be it a little heart. "covered" has it work out everything in the screen as well, once, "unseen" nothing:
// so a screen that opens comes sooner, and the graphics chip does not draw two on top of each other.)

const isDialog = (element) => element.getAttribute?.('role') === 'dialog';
const comes = ({ classList }) => Boolean(classList?.contains('arriving') || classList?.contains('arrived')); // kit/appear.js: what lies under it is still to be seen

/** Of the page's children: covered: those that lie under a screen that is there; unseen: those of them that nothing is seen of, as it fills the window. The page itself keeps its size and is never unseen. */
export function coveredOf(children, fills = () => false) {
    const last = children.findLastIndex((child) => isDialog(child) && !comes(child)), full = children.findLastIndex((child) => fills(child) && !comes(child));
    const unseen = children.filter((child, i) => i < full && isDialog(child));
    return { unseen, covered: children.filter((child, i) => i < last && (child.id === 'app' || isDialog(child)) && !unseen.includes(child)) };
}

const FITS_MS = 1500; // a screen gets so long to fit itself to a window of another size
const filling = new WeakSet(); // the screens that do
let mark = () => {};

/** This screen has come into sight and fills the window. */
export function fillsWindow(screen) {
    filling.add(screen);
    mark();
}

/** Keeps the marks right from now on: looks when a screen opens or closes. */
export function markCovered(page = document.body) {
    let fitting = 0;
    mark = () => {
        const children = [...page.children], { covered, unseen } = coveredOf(children, (child) => !fitting && filling.has(child));
        for (const child of children) {
            child.classList.toggle('covered', covered.includes(child));
            child.classList.toggle('unseen', unseen.includes(child));
        }
    };
    new MutationObserver(mark).observe(page, { childList: true });
    // the phone is turned: what lies below fits itself to that now, and not only when the child comes back to it
    window.addEventListener('resize', () => {
        clearTimeout(fitting);
        fitting = setTimeout(() => { fitting = 0; mark(); }, FITS_MS);
        mark();
    });
    mark();
}
