// Before the market: a landscape in which the ways to it lie, the stepping stones, the cart track with its bridge, the halt of the train. The child taps on the one it wants, the dragon walks off to it,
// and what waits there comes (trip.js). The picture stays below all that; who turns back on the way stands before it again. Its painting lies in depth as the hill of the start screen does.
import '../base/world/bubbles.css';
import '../market/market.css';
import './ways.css';
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { LIGHTS } from '../data/light.js';
import { WAYS, WAY_PAINTINGS } from '../data/ways.js';
import { mountDragon } from '../dragons/canvas.js';
import { emit } from '../events.js';
import { appear } from '../kit/appear.js';
import { glanceAt } from '../kit/glances.js';
import { gripPicture } from '../kit/grip.js';
import { createNearer } from '../kit/nearer.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { blendLight } from '../map/three/sunlit.js';
import { darkNow } from '../sunset.js';
import { arrive } from '../motion.js';
import { hangLights } from '../parallax/light.js';
import { pieceOf, sunlight } from '../parallax/valleySun.js';
import { headingOf } from '../scene3d/facing.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { createHill } from '../start/hill.js';
import { alongWay, paintingIn, placeIn } from './ways-place.js';

const WALK_MS = 1700, AHEAD = 0.04, DEEP = 2.5; // where it goes is seen by so much of the way; up on the screen is so much further on the ground
const HIGHER = 1 / 0.85; // of the dragon's picture beside the dragon itself

/** friend: the dragon that goes along, with its `growth`; travel(way) -> { there, dealt }: what is done on it and at its end. Resolves with { dealt } when the child has been there, or goes back. */
export function openWays({ friend, travel }) {
    return new Promise((done) => {
        const screen = element('div', 'market ways'), header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', WAYS.name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' });
        const says = element('p', 'world-bubble market-says', WAYS.ask), flat = Object.assign(element('img', 'ways-painting'), { alt: '' }), world = element('div', 'ways-world'), sun = element('div', 'ways-sun'), spot = element('div', 'ways-dragon');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'ways-title');
        title.id = 'ways-title';
        header.append(title, back);
        const words = speaks(says, () => mouthIn(spot, says));
        asSignpost(back);
        const dark = darkNow(), light = blendLight(dark, (name) => LIGHTS[name]);
        lightSigns(screen, dark);
        hangLights(screen, { place: light.place, dragon: light.dragon });

        const places = ['foot', 'cart', 'train'].map((id) => {
            const place = Object.assign(element('button', 'ways-place'), { type: 'button' });
            place.append(element('span', '', WAYS[id].name));
            place.addEventListener('click', () => take(id));
            world.append(place);
            return { id, place };
        });
        let painting = null, view = null, hill = null, live = null, hung = 0, walks = 0, over = false, dealt = 0;

        function stand([u, v]) {
            const { x, y } = view.at([u, v]), tall = view.tall(v) * HIGHER, floor = parseFloat(spot.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
            spot.style.transform = `translate(${x}px, ${y}px) scale(${tall / 200}) translate(-50%, ${-floor * 100}%)`;
        }
        /** By night the sun over the valley keeps the light of the day. It hangs on a spot of the painting and goes along with that. */
        async function shine() {
            const { sun: here, art } = painting, picture = Object.assign(new Image(), { src: artPath(`deep/${art}-behind`) });
            await picture.decode();
            if (art === painting.art && !over) sun.replaceChildren(sunlight(picture, here, light.magic));
        }
        /** Another shape of window has another painting. */
        async function hang() {
            const { clientWidth: width, clientHeight: height } = screen, next = WAY_PAINTINGS[width > height ? 'wide' : 'tall'];
            if (!width || over) return;
            screen.classList.toggle('across', width > height);
            const anew = next !== painting;
            painting = next;
            scene.rest();
            view = paintingIn(painting, painting.wide / painting.high, width, height);
            Object.assign(flat.style, Object.fromEntries(Object.entries(view.box).map(([side, px]) => [side, `${px}px`])));
            const { width: across, height: down } = pieceOf(painting.sun), { x, y } = view.at(painting.sun.at);
            sun.style.cssText = `left:${x}px;top:${y}px;--across:${across * view.box.width}px;--down:${down * view.box.height}px`;
            for (const { id, place } of places) Object.assign(place.style, Object.fromEntries(Object.entries(placeIn(view, painting.places[id], width, height)).map(([side, px]) => [side, `${px}px`])));
            const at = view.at(painting.stand), tall = view.tall(painting.stand[1]);
            for (const [name, px] of [['--who-x', at.x], ['--who-top', at.y - tall], ['--who-tall', tall]]) says.style.setProperty(name, `${px}px`); // it hangs beside the dragon that asks (ways.css)
            if (!walks) { stand(painting.stand); words.again(); glanceAt(live, spot, places.map(({ place }) => place)); }
            if (!anew) return;
            flat.src = artPath(`deep/${painting.art}-behind`);
            sun.replaceChildren();
            if (light.magic) shine().catch((error) => console.warn(error));
            hill?.leave();
            hill = null;
            const mine = ++hung, made = await createHill(world, { art: painting.art, top: painting.top * 100, dragon: spot, things: [sun, ...places.map(({ place }) => place)] }).catch((error) => { console.warn(error); return null; });
            if (mine !== hung || over) made?.leave(); else hill = made;
        }

        async function take(id) {
            if (walks || over) return;
            says.hidden = true;
            scene.rest();
            emit('dragon:follows', { friendId: friend.id });
            const way = [painting.stand, ...painting.places[id].way], turns = way.at(-1)[0] < way[0][0] ? 'left' : 'right', from = performance.now();
            let heads = null;
            live?.set({ facing: turns });
            live?.action('walk');
            await new Promise((there) => {
                const step = (now) => {
                    const share = Math.min(1, (now - from) / WALK_MS);
                    const here = alongWay(way, share), next = alongWay(way, share + AHEAD), goes = share + AHEAD < 1 ? { x: ((next[0] - here[0]) * painting.wide) / painting.high, z: (next[1] - here[1]) * DEEP } : null;
                    stand(here);
                    if (goes && headingOf(goes) !== heads) { heads = headingOf(goes); live?.set({ way: goes }); }
                    if (share < 1 && !over) walks = requestAnimationFrame(step); else there();
                };
                walks = requestAnimationFrame(step);
            });
            live?.action('stand');
            if (over) return;
            const went = await travel(id).catch((error) => { console.warn(error); return { there: false, dealt: 0 }; });
            dealt += went.dealt;
            if (went.there) return leave();
            walks = 0; // it has turned back: another way can be taken
            live?.set({ way: null });
            stand(painting.stand);
            says.hidden = false;
        }
        function leave() {
            if (over) return;
            over = true;
            cancelAnimationFrame(walks);
            watcher.disconnect();
            letGrip();
            hill?.leave();
            live?.destroy();
            screen.remove();
            done({ dealt });
        }

        back.addEventListener('click', leave);
        world.prepend(flat, sun, spot);
        const scene = createNearer(world), letGrip = gripPicture(scene.node, { may: () => !walks && !over, move: scene.move });
        screen.append(scene.node, header, says);
        document.body.append(screen);
        try { live = mountDragon(spot, friend, { mood: 'happy', growth: friend.growth, ground: true, lively: true, facing: 'right', look: 'child', place: { name: 'meadow', much: light.thrown } }); } catch (error) { console.warn(error); }
        const watcher = new ResizeObserver(() => { hang().catch((error) => console.warn(error)); });
        watcher.observe(screen);
        appear(screen, flat.decode().catch(() => {}));
        arrive([...places.map(({ place }) => place), says]);
        back.focus();
    });
}
