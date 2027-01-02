// Before a meal it is cooked, in the kitchen of the errand (pantry.js): as many logs as the soup needs are laid into the fire, then as many jugs of water are drawn from the well, and what the garden gave goes in, if that is what is eaten. What is laid there is the answer; a tap on it takes one back.
import './cook.css';
import { artUrl } from '../art.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { thingPicture } from '../clear/material.js';
import { createSettle, lines, tellIn } from '../clear/settle.js';
import { COOKING, MOST_LAID } from '../data/cooking.js';
import { FOODS } from '../data/foods.js';
import { GOODS } from '../data/market.js';
import { emit } from '../events.js';
import { wellPictures } from '../farm/well-picture.js';
import { createHand } from '../games/hand.js';
import { reply } from '../kit/reply.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { arrive } from '../motion.js';
import { pause } from '../pause.js';
import { closed } from '../storage/learned.js';
import { fireSum, greensSum, soupSum } from '../tasks/cooking.js';
import { cookIn } from './layout.js';

const SEEN_MS = 1500, TURN_MS = 640; // the soup is looked at so long; so long a bucket takes to the top of the well
const STEPS = { fire: 'wood', water: 'water', greens: 'garden' }; // what it is taken from

/** pantry: the scene, with place(): of layoutOf(); guests: how many eat; speaker(): the box of the dragon that says it; good: what the meal is of, greens: a row of it whose vegetables go into the pot, or null; onAnswer(right). -> { lay(): the window has another size, done: a promise, true when the soup is ready, stop() } */
export function createCooking({ screen, place, guests, speaker, good, greens = null, grade, onAnswer }) {
    const stage = element('div', 'cook'), pot = element('div', 'cook-pot'), laid = element('button', 'cook-laid'), says = element('p', 'world-bubble market-says cook-says'), go = element('button', 'cook-go'), sources = {};
    const flames = element('div', 'cook-flames');
    let well = null, turned = null, wanted = 0; // the pictures of the well; when its crank began to turn, and how many more buckets are to come up
    let step = null, many = 0, settle = null, over = false, finish = null;
    const about = { grade, closed: closed(), random: Math.random }, sums = { fire: fireSum(about), water: soupSum({ ...about, guests }), ...(greens && { greens: greensSum({ ...about, good: greens.good, guests: greens.eaters.length, each: greens.each }) }) };
    const PIECE = { fire: 'things/log', water: 'goods/jug', greens: greens && GOODS[greens.good].art };

    for (const button of [laid, go]) button.type = 'button';
    flames.append(...Array.from({ length: 3 }, () => thingPicture('things/flame')));
    pot.append(flames, thingPicture('things/embers', 'cook-embers'), thingPicture('things/pot-empty', 'cook-kettle'), element('i', 'cook-water'), thingPicture('things/pot', 'cook-soup'));
    const tone = FOODS[greens?.good ?? good]?.inside; // berries have none: theirs is the soup that is painted
    if (tone) {
        const broth = pot.appendChild(element('i', 'cook-soup cook-broth'));
        broth.style.setProperty('--liquid', artUrl('things/pot-soup'));
        broth.style.setProperty('--tone', tone);
    }
    for (const id of ['wood', 'water', ...(greens ? ['garden'] : [])]) {
        sources[id] = Object.assign(element('button', `cook-source cook-${id}`), { type: 'button' });
        sources[id].addEventListener('click', add);
    }
    sources.wood.append(thingPicture('things/material-wood'));
    sources.garden?.append(thingPicture('things/basket'), ...Array.from({ length: 3 }, () => thingPicture(PIECE.greens, 'cook-green')), thingPicture('things/basket-front'));
    wellPictures({ roof: false }).then((made) => { if (over) { made.leave(); return; } well = made; sources.water.append(made.well); });
    says.setAttribute('role', 'status');
    speaks(says, () => mouthIn(speaker(), says));
    stage.append(pot, sources.wood, sources.water, ...(greens ? [sources.garden] : []), laid);
    screen.append(stage, says, go);
    const hand = createHand(screen), told = (...said) => tellIn(says, said);

    function lay() {
        const { pot: kettle, spots, piece, ...from } = cookIn(screen.clientWidth, screen.clientHeight, place());
        const put = (node, { x, foot, width }) => { node.style.cssText += `;left:${x - width / 2}px;bottom:${screen.clientHeight - foot}px;width:${width}px`; };
        put(pot, kettle);
        put(sources.wood, from.wood);
        if (greens) put(sources.garden, from.wood);
        put(sources.water, from.water);
        const left = Math.min(...spots.map(({ x }) => x)) - piece / 2, right = Math.max(...spots.map(({ x }) => x)) + piece / 2, [top, bottom] = [spots[0].foot - piece, spots.at(-1).foot];
        laid.style.cssText = `left:${left}px;top:${top}px;width:${right - left}px;height:${bottom - top}px;--piece:${piece}px`;
        [...laid.children].forEach((one, i) => { one.style.left = `${spots[i].x - left - piece / 2}px`; one.style.bottom = `${bottom - spots[i].foot}px`; });
    }
    function show(fresh = false) {
        while (laid.children.length > many) laid.lastElementChild.remove();
        while (laid.children.length < many) laid.append(thingPicture(PIECE[step]));
        stage.style.setProperty('--much', many / sums[step].many > 1 ? 1 : many / sums[step].many); // the fire grows, the water rises
        lay();
        if (fresh) arrive([laid.lastElementChild]);
    }
    function add() {
        if (over || !step || settle.locked() || many >= MOST_LAID) return;
        hand.stop();
        many++;
        if (step === 'water') draw(); else emit('kitchen:drop');
        show(true);
    }
    /** The crank turns, the bucket comes up. */
    function draw() {
        emit('well:up');
        wanted = Math.min(wanted + 1, 2);
        if (turned !== null || !well || calm()) return;
        turned = performance.now();
        requestAnimationFrame(wind);
    }
    function wind(now) {
        if (over) return;
        const t = (now - turned) / TURN_MS;
        if (t >= 1) { well.draw(0); turned = null; wanted--; if (wanted > 0) { turned = now; requestAnimationFrame(wind); } return; }
        well.draw(t <= 0 ? 0 : t * t * (3 - 2 * t));
        requestAnimationFrame(wind);
    }
    reply(go);
    function begin(next) {
        step = next;
        many = 0;
        laid.replaceChildren();
        const words = COOKING[step], sum = sums[step], source = sources[STEPS[step]];
        stage.dataset.step = screen.dataset.cooks = step;
        for (const [id, one] of Object.entries(sources)) one.disabled = STEPS[step] !== id;
        source.setAttribute('aria-label', words.add);
        laid.setAttribute('aria-label', words.back);
        go.textContent = words.done;
        const asks = step === 'greens' ? { ...words, ask: words.ask(GOODS[greens.good].many) } : words;
        told(...lines(sum.text), asks.ask);
        settle = createSettle({ screen, sum, many: sum.many, words: asks, go, add: source, told, onAnswer, done: ready });
        show();
        hand.show(() => { const box = source.getBoundingClientRect(); return many || over ? null : { points: [[box.x + box.width / 2, box.y + box.height / 2]], taps: true }; });
    }
    function ready() {
        if (over) return;
        if (step === 'fire') { stage.classList.add('burns'); begin('water'); return; }
        if (step === 'water' && greens) { stage.classList.add('filled'); begin('greens'); return; }
        stage.classList.add('cooked');
        says.hidden = go.hidden = true;
        laid.replaceChildren();
        step = null;
        emit('meal:cooked');
        pause(screen, SEEN_MS, () => { if (!over) stop(true); });
    }
    /** ready: the soup may be eaten, its pot stays until it is cleared away; else the child has gone before. */
    function stop(ready) {
        if (over) return;
        over = true;
        hand.stop();
        delete screen.dataset.cooks;
        for (const node of [ready ? laid : stage, ...(ready ? Object.values(sources) : []), says, go]) node.remove();
        well?.leave();
        finish(ready);
    }
    laid.addEventListener('click', () => { if (over || !step || settle.locked() || !many) return; many--; emit('kitchen:drop'); show(); });
    go.addEventListener('click', () => { if (!over && step) settle.check(many); });
    return {
        lay,
        done: new Promise((resolve) => { finish = resolve; begin('fire'); }),
        stop: () => stop(false),
        /** What is in the pot goes into the bowls. -> where it was, on the page */
        pour() { stage.classList.remove('cooked', 'filled'); return pot.getBoundingClientRect(); },
        tone, // the colour of the soup, or nothing for the one that is painted
        clear: () => stage.remove(),
    };
}
