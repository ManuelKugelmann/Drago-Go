// What is asked before the map opens (name, class, subjects, topics) is asked by a dragon on a meadow: it says the question in its bubble, and
// the answers are things that lie in the world below. One question follows the other in the same place. Head and world have fixed shares of the window.
import './asking.css';
import { setArt } from '../art.js';
import { fitWords } from '../fit-words.js';
import { greeter } from '../greeter.js';

const HOP_MS = 800, BACK_MS = 500;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * -> { ask({ title, hint, world: html of the things, look: class of the world }) -> the element of the world, which lasts until the next question;
 *      say(hint): another line under the question; hop(element): the dragon hops onto a thing, resolves when it is there; close() }
 */
export function openAsking() {
    const panel = document.createElement('div');
    panel.className = 'asking';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'asking-title');
    panel.innerHTML = `
        <div class="asking-head"><div class="asking-say"><h2 id="asking-title"></h2><p role="status"></p></div></div>
        <div class="asking-world"></div>
        <div class="asking-dragon" aria-hidden="true"></div>`;
    setArt(panel, 'encounter-meadow');
    const spot = panel.querySelector('.asking-dragon'), bubble = panel.querySelector('.asking-say');
    const refit = new ResizeObserver(() => fitWords(bubble));
    refit.observe(bubble);
    let live = null, away = null; // away: the hop that took it from its place
    // the question can be answered without the dragon, too
    Promise.all([greeter(), import('../dragons/canvas.js')]).then(([{ dragon, growth }, { mountDragon }]) => {
        if (!panel.isConnected) return;
        live = mountDragon(spot, dragon, { mood: 'happy', growth, ground: true });
        live.action('talk', { seconds: 2 });
    }).catch((error) => console.warn(error));
    document.body.append(panel);

    const say = (hint) => {
        bubble.querySelector('p').textContent = hint;
        fitWords(bubble);
        live?.action('talk', { seconds: 1.5 });
    };
    return {
        say,
        ask({ title, hint = '', world, look = '' }) {
            const fresh = document.createElement('div');
            fresh.className = `asking-world ${look}`;
            fresh.innerHTML = world;
            panel.querySelector('.asking-world').replaceWith(fresh);
            bubble.querySelector('h2').textContent = title;
            say(hint);
            if (away) {
                const from = getComputedStyle(spot).transform;
                away.cancel();
                away = null;
                if (!still()) spot.animate([{ transform: from }, { transform: 'none' }], { duration: BACK_MS, easing: 'ease-in-out' });
            }
            return fresh;
        },
        async hop(element) {
            if (!live || still()) return;
            const from = spot.getBoundingClientRect(), to = element.getBoundingClientRect(), floor = parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91;
            const x = to.x + to.width / 2 - (from.x + from.width / 2), y = to.y + to.height * 0.45 - (from.y + from.height * floor);
            live.action('happy');
            away = spot.animate([{ transform: 'none' }, { transform: `translate(${x * 0.5}px, ${Math.min(0, y) - from.height * 0.45}px) scale(0.92)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${x}px, ${y}px) scale(0.8)` }], { duration: HOP_MS, easing: 'ease-out', fill: 'forwards' });
            await away.finished;
        },
        close() {
            refit.disconnect();
            live?.destroy();
            panel.remove();
        },
    };
}
