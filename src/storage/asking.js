// What is asked before the map opens (name, class, subjects, topics) is asked by a dragon on a hill in the meadow: it says the question in its bubble, and
// the answers are things that lie there: stones of the way up, or what hangs and stands on a wooden wall. One question follows the other in the same
// place. The place has depth (meadow.js); where that cannot be shown everything is flat. Head and world have fixed shares of the window.
import './asking.css';
import { artPath, setArt } from '../art.js';
import { calm } from '../calm.js';
import { hourColour } from '../base/ambience.js';
import { LIGHTS } from '../data/light.js';
import { BOARD_Z } from '../data/schoolway.js';
import { fitWords } from '../fit-words.js';
import { greeter } from '../greeter.js';
import { signsFor } from '../kit/grounded.js';
import { speaks } from '../kit/speaks.js';
import { blend } from '../map/three/sunlit.js';
import { hangLights } from '../parallax/light.js';
import { createMeadow } from './meadow.js';
import { asSignpost } from '../signpost.js';
import { darkNow } from '../sunset.js';

const HOP_MS = 800, BACK_MS = 500, PLACE_RESTS = 33; // the last: from picture to picture while the dragon only breathes
const TUFT_Z = 3; // the grass at the foot of the wall stands nearer than the wall itself
const LOW = '(min-width: 480px) and (max-height: 480px)'; // a phone held sideways, as in asking.css

/** The wooden wall in the meadow with something on it; nearer grass covers its foot. */
export const wall = (html, look = '') => `<div class="asking-wall ${look}"><div class="asking-planks">${html}</div></div>
    <div class="asking-tufts" aria-hidden="true">${['encounter/grass', 'sprites/flowers-blue', 'sprites/grass-tall'].map((name) => `<img src="${artPath(name)}" alt="">`).join('')}</div>`;

/**
 * -> { ask({ title, hint, world: html of the things, stones: those of the way (meadow.js), if they are the answers, back(): what the way out does, if there is one }) -> the element of the world, which lasts
 *      until the next question; say(hint): another line under the question; hop(element): the dragon hops onto a thing, resolves when it is there; close() }
 */
export function openAsking() {
    const panel = document.createElement('div');
    panel.className = 'asking waits';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'asking-title');
    panel.innerHTML = `
        <canvas class="asking-place" aria-hidden="true"></canvas>
        <div class="asking-dragon" aria-hidden="true"></div>
        <div class="asking-world"></div>
        <div class="asking-head"><div class="asking-say"><h2 id="asking-title"></h2><p role="status"></p></div></div>`;
    setArt(panel, 'encounter-meadow');
    const dark = darkNow(), light = blend(dark, (name) => LIGHTS[name]);
    hangLights(panel, { signs: signsFor('meadow', light), place: light.place, dragon: light.dragon });
    panel.style.setProperty('--hour', hourColour(dark));
    const spot = panel.querySelector('.asking-dragon'), bubble = panel.querySelector('.asking-say'), $world = () => panel.querySelector('.asking-world');
    const refit = new ResizeObserver(() => fitWords(bubble));
    refit.observe(bubble);
    let live = null, place = null, stones = null, away = null; // away: in the flat picture, the hop that took it from its place
    document.body.append(panel);

    /** Where the dragon stands while it asks: beside the way, or on top of the wall. px of its feet, its height, and what it stands on. */
    function home() {
        const { clientWidth: wide, clientHeight: high } = panel, world = $world(), left = world.offsetLeft, across = world.offsetWidth;
        if (matchMedia(LOW).matches) return [{ x: wide * 0.17, y: high * 0.93, tall: high * 0.36 }, 'ground'];
        if (stones) return [{ x: left + across * 0.2, y: high * 0.425, tall: high * 0.155 }, 'ground'];
        return [{ x: left + across * 0.18, y: world.offsetTop + 5, tall: high * 0.125 }, BOARD_Z];
    }

    /** The balloon's tail points at its mouth: [x, y] px from the upper left corner of the bubble. */
    const balloon = speaks(bubble, () => {
        const { offsetLeft: left, offsetTop: top } = bubble.parentElement;
        if (!panel.classList.contains('deep')) return [spot.offsetLeft + spot.offsetWidth * 0.62 - left, spot.offsetTop + spot.offsetHeight * 0.42 - top];
        const [{ x, y, tall }] = home();
        return [x + tall * 0.12 - left, y - tall * 0.62 - top];
    });

    function goFlat() { place = null; panel.classList.remove('deep', 'waits'); for (const thing of panel.querySelectorAll('.asking-wall, .asking-tufts')) thing.style.translate = ''; }
    createMeadow(panel.querySelector('.asking-place'), { light, column: () => { const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = $world(); return { left, top, width, height }; }, lost: goFlat, turned: () => place?.stand(...home()) }).then((made) => {
        if (!made) return goFlat();
        if (!panel.isConnected) return made.leave();
        place = made;
        if (stones) place.stones(stones);
        place.stand(...home());
        place.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
        place.painted();
        panel.classList.add('deep');
        panel.classList.remove('waits');
        balloon.again();
    }).catch((error) => { console.warn(error); goFlat(); });

    /** Draws the place; the things that lie over it move with the eye like everything at their distance. -> for how many ms it wants no new picture */
    function painted(now) {
        const shift = place?.painted(now);
        if (shift) for (const [selector, z] of [['.asking-wall', BOARD_Z], ['.asking-tufts', TUFT_Z]]) { const thing = panel.querySelector(selector); if (thing) thing.style.translate = `${shift(z).toFixed(1)}px`; }
        return PLACE_RESTS;
    }
    // the question can be answered without the dragon, too
    Promise.all([greeter(), import('../dragons/canvas.js')]).then(([{ dragon, growth }, { mountDragon }]) => {
        if (!panel.isConnected) return;
        live = mountDragon(spot, dragon, { mood: 'happy', growth, ground: true, look: 'child', place: { name: 'meadow', much: light.thrown }, onPaint: painted });
        live.action('talk', { seconds: 2 });
    }).catch((error) => console.warn(error));

    const say = (hint) => {
        bubble.querySelector('p').textContent = hint;
        fitWords(bubble);
        live?.action('talk', { seconds: 1.5 });
    };
    return {
        say,
        ask({ title, hint = '', world, stones: next = null, back = null }) {
            const fresh = document.createElement('div');
            fresh.className = 'asking-world';
            fresh.innerHTML = world;
            if (back) {
                const way = Object.assign(document.createElement('button'), { type: 'button', className: 'asking-back', textContent: 'Zurück' });
                way.dataset.wayOut = '';
                way.addEventListener('click', (event) => { event.stopPropagation(); back(); });
                asSignpost(way);
                fresh.append(way);
            }
            $world().replaceWith(fresh);
            panel.classList.toggle('on-way', Boolean(next));
            bubble.querySelector('h2').textContent = title;
            say(hint);
            const moves = Boolean(next) !== Boolean(stones);
            stones = next;
            balloon.again();
            if (place && moves) {
                place.stones(stones);
                if (calm()) place.stand(...home()); else place.hop(...home());
            }
            if (away) {
                const from = getComputedStyle(spot).transform;
                away.cancel();
                away = null;
                if (!calm()) spot.animate([{ transform: from }, { transform: 'none' }], { duration: BACK_MS, easing: 'ease-in-out' });
            }
            return fresh;
        },
        async hop(element) {
            if (!live || calm()) return;
            const to = element.getBoundingClientRect(), x = to.x + to.width / 2;
            live.action('happy');
            if (place) return place.hop({ x, y: to.y + to.height * 0.5, tall: panel.clientHeight * 0.14 });
            const from = spot.getBoundingClientRect(), floor = parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91;
            const right = x - (from.x + from.width / 2), down = to.y + to.height * 0.45 - (from.y + from.height * floor);
            away = spot.animate([{ transform: 'none' }, { transform: `translate(${right * 0.5}px, ${Math.min(0, down) - from.height * 0.45}px) scale(0.92)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${right}px, ${down}px) scale(0.8)` }], { duration: HOP_MS, easing: 'ease-out', fill: 'forwards' });
            await away.finished;
        },
        close() {
            refit.disconnect();
            live?.destroy();
            place?.leave();
            panel.remove();
        },
    };
}
