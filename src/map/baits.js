// The berries that lie on the map to lure dragons (rules: bait.js). Each stands there like the bushes do; a tap takes it back into the basket.
import { artPath } from '../art.js';
import { flyBerry, middleOf, showHearts } from '../base/feeding.js';
import { calm } from '../calm.js';
import { landsAt } from './bait.js';

const PX = 128, FOOT = 0.06; // points of its picture; its foot stands so far above the lower edge
const HEARTS_MS = 2600, SMALL = 0.45; // SMALL: on the ground it is that much smaller than in the hand

/** The berry as a picture: the painted one, or drawn where that did not arrive. */
function berryPicture(painted) {
    const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), pen = canvas.getContext('2d'), high = PX * (1 - 2 * FOOT);
    if (painted) {
        const wide = high * (painted.naturalWidth / painted.naturalHeight);
        pen.drawImage(painted, (PX - wide) / 2, PX * FOOT, wide, high);
        return canvas;
    }
    pen.fillStyle = '#b5483f';
    pen.beginPath();
    pen.arc(PX / 2, PX * (0.94 - 0.38), PX * 0.38, 0, 2 * Math.PI);
    pen.fill();
    pen.fillStyle = '#5f8a4c';
    pen.beginPath();
    pen.ellipse(PX * 0.62, PX * 0.14, PX * 0.14, PX * 0.07, -0.4, 0, 2 * Math.PI);
    pen.fill();
    return canvas;
}

/**
 * view: the drawn map. screen: over it the berry flies and hearts rise. lies(): one has landed. taken(from): the child has tapped one, there on the page.
 * -> { all: [{ place }] that lie there, lay(me, to, from) -> whether it stays there; to: a place, from: the point of the page where the finger let it go,
 *      eaten(bait, by): by: the element of the dragon, forget(gone): those of whose place gone(place) says so }
 */
export function createBaits(view, { screen, lies, taken }) {
    const all = [], image = Object.assign(new Image(), { src: artPath('things/berry') });
    let painted = null;
    image.decode().then(() => { painted = image; }, () => {}); // it stays drawn
    function drop(bait) {
        const at = all.indexOf(bait);
        if (at < 0) return false;
        all.splice(at, 1);
        bait.stood.remove();
        return true;
    }
    function put(place) {
        const element = Object.assign(document.createElement('button'), { type: 'button', className: 'place-marker' }), bait = { place };
        element.setAttribute('aria-label', 'Deine Beere. Tippe, um sie zurückzunehmen.');
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            const from = middleOf(element);
            if (drop(bait)) taken(from);
        });
        bait.stood = view.stand(element, place, { kind: 'bait', canvas: berryPicture(painted), foot: FOOT });
        all.push(bait);
        lies();
    }
    return {
        all,
        lay(me, to, from) {
            const place = landsAt(view, me, to);
            if (place) flyBerry(screen, from, view.pointOf(place), { small: SMALL }).then(() => put(place));
            return Boolean(place);
        },
        eaten(bait, by) {
            if (!drop(bait) || calm()) return;
            const { left, top, width, height } = by.getBoundingClientRect(), stand = document.createElement('div');
            stand.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;pointer-events:none`;
            screen.append(stand);
            showHearts(stand);
            setTimeout(() => stand.remove(), HEARTS_MS);
        },
        forget(gone) { for (const bait of all.filter(({ place }) => gone(place))) drop(bait); }
    };
}
