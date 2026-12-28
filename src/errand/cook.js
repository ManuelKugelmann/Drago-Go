// Before a meal it is cooked, in the kitchen of the errand (pantry.js): as many logs as the soup needs are laid into the fire, then as many jugs of water are poured into the pot. What is laid there is the answer; a tap on it takes one back.
import './cook.css';
import { element } from '../base/dom.js';
import { thingPicture } from '../clear/material.js';
import { createSettle, lines } from '../clear/settle.js';
import { COOKING, MOST_LAID } from '../data/cooking.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { arrive } from '../motion.js';
import { pause } from '../pause.js';
import { closed } from '../storage/learned.js';
import { fireSum, soupSum } from '../tasks/cooking.js';
import { cookIn } from './layout.js';

const PIECE = { fire: 'things/log', water: 'goods/jug' };
const SEEN_MS = 1500; // the soup is looked at so long
const STEPS = { fire: 'wood', water: 'water' }; // what it is taken from

/** pantry: the scene, with place(): of layoutOf(); guests: how many eat; onAnswer(right). -> { lay(): the window has another size, done: a promise, true when the soup is ready, stop() } */
export function createCooking({ screen, place, guests, grade, onAnswer }) {
    const stage = element('div', 'cook'), pot = element('div', 'cook-pot'), laid = element('button', 'cook-laid'), says = element('p', 'world-bubble market-says cook-says'), go = element('button', 'cook-go'), sources = {};
    const flames = element('div', 'cook-flames');
    let step = null, many = 0, settle = null, over = false, finish = null;
    const about = { grade, closed: closed(), random: Math.random }, sums = { fire: fireSum(about), water: soupSum({ ...about, guests }) };

    for (const button of [laid, go]) button.type = 'button';
    flames.append(...Array.from({ length: 3 }, () => thingPicture('things/flame')));
    pot.append(flames, thingPicture('things/embers', 'cook-embers'), thingPicture('things/pot-empty', 'cook-kettle'), element('i', 'cook-water'), thingPicture('things/pot', 'cook-soup'));
    for (const [id, art] of [['wood', 'things/material-wood'], ['water', 'things/supply-water']]) {
        const source = Object.assign(element('button', 'cook-source'), { type: 'button' });
        source.append(thingPicture(art));
        source.addEventListener('click', add);
        sources[id] = source;
    }
    says.setAttribute('role', 'status');
    stage.append(pot, sources.wood, sources.water, laid);
    screen.append(stage, says, go);
    const hand = createHand(screen), told = (...said) => { says.replaceChildren(said.slice(0, -1).map((line) => `${line}\n`).join(''), element('b', '', said.at(-1))); };

    function lay() {
        const { pot: kettle, spots, piece, ...from } = cookIn(screen.clientWidth, screen.clientHeight, place());
        const put = (node, { x, foot, width }) => { node.style.cssText += `;left:${x - width / 2}px;bottom:${screen.clientHeight - foot}px;width:${width}px`; };
        put(pot, kettle);
        put(sources.wood, from.wood);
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
        emit('kitchen:drop');
        show(true);
    }
    function begin(next) {
        step = next;
        many = 0;
        laid.replaceChildren();
        const words = COOKING[step], sum = sums[step], source = sources[STEPS[step]];
        stage.dataset.step = screen.dataset.cooks = step;
        sources.wood.disabled = step !== 'fire';
        sources.water.disabled = step !== 'water';
        source.setAttribute('aria-label', words.add);
        laid.setAttribute('aria-label', words.back);
        go.textContent = words.done;
        told(...lines(sum.text), words.ask);
        settle = createSettle({ screen, sum, many: sum.many, words, go, add: source, told, onAnswer, done: ready });
        show();
        hand.show(() => { const box = source.getBoundingClientRect(); return many || over ? null : { points: [[box.x + box.width / 2, box.y + box.height / 2]], taps: true }; });
    }
    function ready() {
        if (over) return;
        if (step === 'fire') { stage.classList.add('burns'); begin('water'); return; }
        stage.classList.add('cooked');
        says.hidden = go.hidden = true;
        laid.replaceChildren();
        step = null;
        delete screen.dataset.cooks;
        emit('meal:cooked');
        pause(screen, SEEN_MS, () => { if (!over) stop(true); });
    }
    /** ready: the soup may be eaten; else the child has gone before. */
    function stop(ready) {
        if (over) return;
        over = true;
        hand.stop();
        delete screen.dataset.cooks;
        for (const node of [stage, says, go]) node.remove();
        finish(ready);
    }
    laid.addEventListener('click', () => { if (over || !step || settle.locked() || !many) return; many--; emit('kitchen:drop'); show(); });
    go.addEventListener('click', () => { if (!over && step) settle.check(many); });
    return {
        lay,
        done: new Promise((resolve) => { finish = resolve; begin('fire'); }),
        stop: () => stop(false),
    };
}
