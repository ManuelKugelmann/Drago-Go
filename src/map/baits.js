// The berries and other foods that lie on the map to lure dragons (rules: bait.js). Each stands there like the bushes do; a tap takes it back into the basket.
import { artPath } from '../art.js';
import { middleOf, showHearts } from '../base/feeding.js';
import { calm } from '../calm.js';
import { FOODS } from '../data/foods.js';
import { landsAt } from './bait.js';

const PX = 128, EDGE = 0.04, HEARTS_MS = 2600; // points of its picture, and how much of it stays free all round

/** What is thrown as a picture: the painted one, or drawn where that did not arrive. */
function pictureOf(food, painted) {
    const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), pen = canvas.getContext('2d'), room = PX * (1 - 2 * EDGE);
    if (painted) {
        const scale = room / Math.max(painted.naturalWidth, painted.naturalHeight), wide = painted.naturalWidth * scale, high = painted.naturalHeight * scale;
        pen.drawImage(painted, (PX - wide) / 2, PX * (1 - EDGE) - high, wide, high);
        return canvas;
    }
    pen.fillStyle = FOODS[food]?.colour ?? '#b5483f';
    pen.beginPath();
    pen.arc(PX / 2, PX * (0.94 - 0.38), PX * 0.38, 0, 2 * Math.PI);
    pen.fill();
    return canvas;
}

/**
 * view: the drawn map. screen: over it the berry flies and hearts rise. lies(): one has landed. taken(from, food): the child has tapped one, there on the page.
 * -> { all: [{ place, food }] that lie there, lay(me, to, from, food) -> whether it stays there; to: a place, from: the point of the page where the finger let it go,
 *      eaten(bait, by): by: the element of the dragon, forget(gone): those of whose place gone(place) says so }
 */
export function createBaits(view, { screen, lies, taken }) {
    const all = [], painted = new Map();
    for (const food of ['berry', ...Object.keys(FOODS)]) {
        const image = Object.assign(new Image(), { src: artPath(`things/${food === 'berry' ? '' : 'food-'}${food}`) });
        image.decode().then(() => painted.set(food, image), () => {}); // it stays drawn
    }
    function drop(bait) {
        const at = all.indexOf(bait);
        if (at < 0) return false;
        all.splice(at, 1);
        bait.stood.remove();
        return true;
    }
    function put(place, from, food) {
        const element = Object.assign(document.createElement('button'), { type: 'button', className: 'place-marker' }), bait = { place, food };
        element.setAttribute('aria-label', `${food === 'berry' ? 'Deine Beere' : FOODS[food].many}. Tippe, um das zurückzunehmen.`);
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            const from = middleOf(element);
            if (drop(bait)) taken(from, food);
        });
        bait.stood = view.stand(element, place, { kind: 'bait', canvas: pictureOf(food, painted.get(food)), from, then() { all.push(bait); lies(); } });
    }
    return {
        all,
        lay(me, to, from, food = 'berry') {
            const place = landsAt(view, me, to);
            if (place) put(place, from, food);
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
