// What is asked before the map opens (name, class, subjects, topics) is asked by a dragon on a hill in the meadow: it says the question in its bubble, and
// the answers are things there: what hangs and stands on a wooden wall. One question follows the other in the same
// place. The place has depth (meadow.js); where that cannot be shown everything is flat. Head and world have fixed shares of the window.
import './asking.css';
import { artPath, setArt } from '../art.js';
import { hourColour } from '../base/ambience.js';
import { LIGHTS } from '../data/light.js';
import { BOARD_Z } from '../data/schoolway.js';
import { fitWords } from '../fit-words.js';
import { greeter } from '../greeter.js';
import { appear, pictures } from '../kit/appear.js';
import { signsFor } from '../kit/grounded.js';
import { addressIn } from '../kit/snowy.js';
import { winterLight } from '../kit/winter.js';
import { mouthAt } from '../kit/balloon.js';
import { speaks, tallIn } from '../kit/speaks.js';
import { seasonMix } from '../map/three/seasons.js';
import { blendLight } from '../map/three/sunlit.js';
import { hangLights } from '../parallax/light.js';
import { canvasWide } from '../scene3d/hillside.js';
import { seasonsNow } from '../season.js';
import { createMeadow } from './meadow.js';
import { pastBloom, snowLies } from './meadow-season.js';
import { asSignpost } from '../signpost.js';
import { darkNow } from '../sunset.js';

const FLAT = 'encounter-meadow', FLAT_IN_SNOW = 'deep/meadow-behind'; // the painting where the place cannot be shown in depth; the other one has no flowers in front
const PATIENCE_MS = 2500; // for the place and the dragon, before the question comes without them
const PLACE_RESTS = 33; // ms from picture to picture while the dragon only breathes
const TUFT_Z = 3; // the grass at the foot of the wall stands nearer than the wall itself
const BESIDE = '(min-width: 480px) and (max-height: 480px), (min-aspect-ratio: 5/4) and (min-height: 481px)'; // wider than high, as in asking.css

/** The wooden wall in the meadow with something on it; nearer grass covers its foot. */
export const wall = (html, look = '') => `<div class="asking-wall ${look}"><div class="asking-planks">${html}</div></div>
    <div class="asking-tufts" aria-hidden="true">${['encounter/grass', 'sprites/flowers-blue', 'sprites/grass-tall'].map((name) => `<img src="${artPath(name)}" alt="">`).join('')}</div>`;

/**
 * -> { ask({ title, hint, world: html of the things, back(): what the way out does, if there is one }) -> the element of the world, which lasts
 *      until the next question; say(hint): another line under the question; close() }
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
    const season = seasonMix(seasonsNow()), snow = snowLies(season), dark = darkNow(), light = blendLight(dark, (name) => (snow ? winterLight(name) : LIGHTS[name]));
    panel.classList.toggle('past-bloom', pastBloom(season));
    panel.classList.toggle('in-snow', snow);
    /** The flat painting. With snow it is worked out only where it is needed: until then nothing green is to be seen. */
    const layFlat = () => { if (!snow) setArt(panel, FLAT); else if (!place) addressIn(FLAT_IN_SNOW, 'land').then((src) => panel.style.setProperty('--art', `url("${src}")`)); };
    if (!snow) layFlat();
    hangLights(panel, { signs: signsFor('meadow', light), place: light.place, dragon: light.dragon });
    panel.style.setProperty('--hour', hourColour(dark));
    const spot = panel.querySelector('.asking-dragon'), bubble = panel.querySelector('.asking-say'), $world = () => panel.querySelector('.asking-world');
    const refit = new ResizeObserver(() => fitWords(bubble));
    refit.observe(bubble);
    let live = null, place = null, placed;
    const lies = new Promise((go) => { placed = go; }); // how the place can be shown is known
    document.body.append(panel);

    /** Where the dragon stands while it asks: on top of the wall, or beside it where the window is wider than high. px of its feet, its height, and what it stands on. */
    function home() {
        const { clientWidth: wide, clientHeight: high } = panel, world = $world(), left = world.offsetLeft, across = world.offsetWidth;
        if (matchMedia(BESIDE).matches) return [{ x: wide * 0.17, y: high * 0.93, tall: high * 0.36 }, 'ground'];
        return [{ x: left + across * 0.18, y: world.offsetTop + 5, tall: high * 0.125 }, BOARD_Z];
    }

    /** The balloon's tail points at its mouth: [x, y] px from the upper left corner of the bubble. */
    const balloon = speaks(bubble, () => {
        const { offsetLeft: left, offsetTop: top } = bubble.parentElement, share = tallIn(spot);
        if (!panel.classList.contains('deep')) { const [x, y] = mouthAt(share); return [spot.offsetLeft + spot.offsetWidth * x - left, spot.offsetTop + spot.offsetHeight * y - top]; }
        const [{ x, y, tall }] = home();
        return [x + tall * 0.12 * share - left, y - tall * 0.62 * share - top];
    });

    /** It stands there, painted as large as it is seen. */
    function stand() { const [feet, on] = home(); place.stand(feet, on); spot.style.width = `${canvasWide(feet.tall)}px`; }
    function goFlat() { place = null; layFlat(); placed(); spot.style.width = ''; panel.classList.remove('deep', 'waits'); for (const thing of panel.querySelectorAll('.asking-wall, .asking-tufts')) thing.style.translate = ''; }
    createMeadow(panel.querySelector('.asking-place'), { light, season, column: () => { const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = $world(); return { left, top, width, height }; }, lost: goFlat, turned: () => { if (place) stand(); } }).then((made) => {
        if (!made) return goFlat();
        if (!panel.isConnected) return made.leave();
        place = made;
        stand();
        place.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
        place.painted();
        panel.classList.add('deep');
        panel.classList.remove('waits');
        balloon.again();
        placed();
    }).catch((error) => { console.warn(error); goFlat(); });

    /** Draws the place; the things that lie over it move with the eye like everything at their distance. -> for how many ms it wants no new picture */
    function painted(now) {
        const shift = place?.painted(now);
        if (shift) for (const [selector, z] of [['.asking-wall', BOARD_Z], ['.asking-tufts', TUFT_Z]]) { const thing = panel.querySelector(selector); if (thing) thing.style.translate = `${shift(z).toFixed(1)}px`; }
        return PLACE_RESTS;
    }
    // the question can be answered without the dragon, too
    const comes = Promise.all([greeter(), import('../dragons/canvas.js')]).then(([{ dragon, growth }, { mountDragon }]) => {
        if (!panel.isConnected) return;
        live = mountDragon(spot, dragon, { mood: 'happy', growth, ground: true, look: 'child', above: () => place?.seenFrom(), place: { name: snow ? 'ice' : 'meadow', much: light.thrown }, onPaint: painted });
        live.action('talk', { seconds: 2 });
        balloon.again(); // only now it is known where its mouth is
    }).catch((error) => console.warn(error));
    // what was seen before stays until all is there; when that takes too long, the answers are there without the place, which comes under them later
    appear(panel, Promise.race([Promise.all([lies, comes, pictures(['school/boards'])]), new Promise((go) => { setTimeout(() => { if (panel.isConnected) layFlat(); go(); }, PATIENCE_MS); })]).then(() => panel.classList.remove('waits')));

    const say = (hint) => {
        bubble.querySelector('p').textContent = hint;
        fitWords(bubble);
        live?.action('talk', { seconds: 1.5 });
    };
    return {
        say,
        ask({ title, hint = '', world, back = null }) {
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
            bubble.querySelector('h2').textContent = title;
            say(hint);
            balloon.again();
            return fresh;
        },
        close() {
            refit.disconnect();
            live?.destroy();
            place?.leave();
            panel.remove();
        },
    };
}
