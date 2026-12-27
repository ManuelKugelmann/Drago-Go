// A question whose answers are numbers on stones: a path that winds up the hill, the lowest number at the child's feet (the age, the class).
import './path.css';
import { pathLine, stonePath } from './path-value.js';
import { asSignpost } from '../signpost.js';

/**
 * scene: see asking.js; stones: [{ value, text, name: for those who do not see it }]; now: the value that was chosen before;
 * back: there is a way back; keep(value): stores it while the dragon hops there. -> the value; null: the child went back
 */
export function askStone(scene, { title, hint, stones, now = null, back = false, keep }) {
    const places = stonePath(stones.length), line = pathLine(places);
    const world = scene.ask({
        title, hint,
        stones: places.map((place, i) => ({ ...place, text: stones[i].text, lit: stones[i].value === now })),
        world: `<svg class="path-way" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${line}"/><path d="${line}"/></svg>
            ${stones.map(({ value, text, name }, i) => `<button type="button" class="path-stone${value === now ? ' now' : ''}" data-value="${value}" aria-label="${name}" style="left: ${places[i].x.toFixed(1)}%; top: ${places[i].y.toFixed(1)}%; --size: ${places[i].size.toFixed(2)}">${text}</button>`).join('')}`,
    });
    if (back) {
        world.insertAdjacentHTML('beforeend', '<button type="button" class="path-back" data-way-out>Zurück</button>');
        asSignpost(world.querySelector('.path-back'), { stands: true });
    }
    world.querySelector('button').focus({ preventScroll: true });
    return new Promise((resolve) => {
        world.addEventListener('click', async (event) => {
            if (event.target.closest('.path-back')) return resolve(null);
            const stone = event.target.closest('[data-value]');
            if (!stone || world.dataset.chosen) return;
            world.dataset.chosen = 'yes'; // a second tap while the dragon hops must not ask twice
            world.querySelector('.now')?.classList.remove('now');
            stone.classList.add('now');
            const value = Number(stone.dataset.value);
            await Promise.all([keep(value), scene.hop(stone)]);
            resolve(value);
        });
    });
}
