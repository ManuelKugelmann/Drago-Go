// "Drachenküche" screen: a slate with the recipe, the dragon at its pot, and a table with four things that are put together, a bowl to take one
// back, and what settles it. A meal has three steps: the shopping is paid with coins, two things are measured into the pot and stirred in, and
// hourglasses say how long it cooks. All three go alike: the child taps until the amount is right, and then settles it. When it does not fit,
// it is told how that is worked out (how.js), the second time how much is there and how much is missing or too much, and goes on from there; at the third time a way to do it is shown.
import './kitchen.css';
import '../coins.css';
import { artPath, artUrl } from '../../art.js';
import { emit } from '../../events.js';
import { answered } from '../counted.js';
import { mountDragon } from '../../dragons/canvas.js';
import { DRINKS, KITCHEN_TEXT as TEXT, SOUPS, orderChapter } from '../../data/kitchen.js';
import { sightsOf } from '../../motion-steps.js';
import { READ_MISSED, READ_RIGHT, pause } from '../../pause.js';
import { closed } from '../../storage/learned.js';
import { chapterOf } from '../../tasks/chapters.js';
import { pick } from '../../tasks/chance.js';
import { basketOf } from './basket.js';
import { TAPS, amount, inSmall } from './orders.js';
import { drawn, pictures } from '../../kit/appear.js';
import { lights } from '../../kit/lights.js';
import { FULL, NEEDED, ORDERS, PER_MEAL, isWon, newRound, stir, worked } from './rules.js';
import { tapOn } from '../hand.js';
import { hangPainting } from '../place.js';
import { boxOf } from '../zoom.js';
import { SCOOP_ARTS, goodThing, scoopThing } from './scoops.js';

const STIR = 700; // ms the spoon goes round
const FLIGHT = 340; // ms a scoop flies into the pot
const SHOWN = 520; // ms from scoop to scoop when a way is shown
const MEAL = 2800; // ms the dragon eats
const TRIES = 3; // tries until a way is shown
const NO_TEACH = { active: false, point() {}, done() {} };

export const options = { ownDragon: true, quiet: true }; // the painting hangs here, larger than the window: what moves in it, too

export function start(stage, { friend, grade, random, fresh, say, finish, teach = NO_TEACH, speaker, around }) {
    const { meals, orders } = newRound({ grade, random, fresh, closed: closed() }), has = (id) => chapterOf(id, grade);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const goal = TEXT.goal(NEEDED, ORDERS);
    let current = 0, right = 0, stirred = 0, pot = [], busy = false;

    const root = document.createElement('div');
    root.className = 'kitchen';
    for (const [name, thing] of [['full', 'pot'], ['empty', 'pot-empty'], ['bowl', 'bowl'], ['spoon', 'spoon'], ['embers', 'embers'], ['basket', 'basket'], ['basket-front', 'basket-front'], ['purse', 'scoop-sack-2'], ['soup', 'pot-soup']]) root.style.setProperty(`--${name}`, artUrl(`things/${thing}`));
    root.innerHTML = `
        <div class="kitchen-slate"><p class="kitchen-meal"><span></span></p><p class="kitchen-ask"></p><p class="kitchen-in" aria-live="polite"></p></div>
        <div class="kitchen-hearth"><div class="kitchen-dragon"></div><div class="kitchen-pot"><b></b><div class="kitchen-goods"></div><div class="kitchen-laid"></div></div></div>
        <div class="kitchen-table">
            <div class="kitchen-top"><i></i></div>
            <div class="kitchen-scoops"></div>
            <div class="kitchen-foot">
                <button type="button" class="kitchen-back"><i></i><span>${TEXT.back}</span></button>
                <button type="button" class="kitchen-stir"><i></i><span></span></button>
            </div>
        </div>
        <div hidden>${SCOOP_ARTS.map((art) => `<img src="${artPath(art)}" alt="">`).join('')}</div>`; // the next things are there already when the table changes
    const $ = (selector) => root.querySelector(selector);
    const scoops = $('.kitchen-scoops'), potView = $('.kitchen-pot'), way = lights(PER_MEAL);
    $('.kitchen-meal').append(way.node);

    const live = mountDragon($('.kitchen-dragon'), friend, { mood: 'curious', growth: friend.growth, ground: true, look: 'child', place: around });
    speaker?.(live); // what the bubble says, this dragon says
    // The shell throws the stage away when the game is left or the round ends; the dragon has to be told.
    const view = document.createElement('div');
    view.className = 'kitchen-view';
    const painting = hangPainting(view, 'cave-pantry');
    const watch = new MutationObserver(() => { if (!root.isConnected) { live.destroy(); painting.stop(); watch.disconnect(); } });
    const after = (ms, work) => setTimeout(() => { if (root.isConnected) work(); }, ms); // the game may be closed meanwhile
    const order = () => orders[current];
    const glances = () => live.set({ sights: sightsOf(boxOf($('.kitchen-dragon')), [potView, scoops].map(boxOf)) }); // at the pot and at what lies on the table

    function showPot() {
        const { unit, step, scoops: ready, there } = order();
        // what goes into the soup is gone; money lies in the bowl, and the hourglasses stand by the fire
        $('.kitchen-laid').replaceChildren(...(step === 'measure' ? [] : pot.map((scoop) => scoopThing(unit, ready.indexOf(scoop), scoop))));
        $('.kitchen-laid').style.setProperty('--many', pot.length);
        $('.kitchen-in').textContent = pot.length ? pot.map((scoop) => amount(unit, scoop)).join(' + ') : there ? TEXT.nothingMore : TEXT.empty[step];
        $('.kitchen-in').classList.toggle('none', !pot.length);
        potView.classList.toggle('filled', pot.length > 0);
        $('.kitchen-back').disabled = $('.kitchen-stir').disabled = busy || !pot.length;
        after(50, glances); // once everything lies where it belongs
    }

    /** The colour of what is poured or cooked; without one it is as painted. */
    function paint(what, tone) {
        if (tone) root.style.setProperty(what, tone);
        else root.style.removeProperty(what);
    }

    function show() {
        const { unit, ask, food, step, scoops: ready } = order(), at = current % PER_MEAL, came = step !== root.dataset.step;
        pot = [];
        stirred = 0;
        busy = false;
        potView.classList.remove('good');
        paint('--drink-tone', DRINKS[food]);
        paint('--soup-tone', SOUPS[meals[Math.floor(current / PER_MEAL)]]);
        root.classList.remove('eats');
        root.dataset.step = step;
        $('.kitchen-stir span').textContent = TEXT.done[step];
        const heading = $('.kitchen-meal span');
        heading.textContent = step === 'measure' ? meals[Math.floor(current / PER_MEAL)] : food; // on the slate's first line: what is cooked, or that it is about money or time
        heading.classList.toggle('kitchen-about', step !== 'measure');
        if (at === 0) way.all(Array(PER_MEAL).fill(''));
        way.now(at);
        const line = $('.kitchen-ask');
        line.innerHTML = '<span></span> <strong></strong> <em></em>';
        line.querySelector('span').textContent = step === 'measure' ? `${food}:` : '';
        line.querySelector('strong').textContent = ask;
        $('.kitchen-goods').replaceChildren(...(step === 'buy' ? basketOf(ask) : []).map(goodThing));
        // what the order comes to is written from the start and only shown once it has been stirred: its room is kept, so nothing on the slate moves then
        const result = worked(order());
        if (result) Object.assign(line.querySelector('em'), { textContent: result, className: 'soon' });
        const { length } = line.querySelector('span').textContent + ask;
        line.dataset.long = ask.includes('\n') ? 3 : length > 28 ? 2 : length > 19 ? 1 : 0; // how many lines it takes (kitchen.css)
        scoops.replaceChildren(...ready.map((scoop, rank) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'kitchen-scoop';
            button.dataset.scoop = scoop;
            button.append(scoopThing(unit, rank, scoop), Object.assign(document.createElement('b'), { textContent: amount(unit, scoop) }));
            return button;
        }));
        // money lies side by side, each piece with the room it takes: a note is wider than a coin
        scoops.style.gridTemplateColumns = unit === 'ct' ? [...scoops.querySelectorAll('.money')].map((piece) => `${piece.style.getPropertyValue('--wide')}fr`).join(' ') : '';
        showPot();
        if (current === 0) say(`${TEXT.start(meals[0])} ${goal}`);
        else if (came) say(TEXT.ask[step]);
        const lines = TEXT.steps[step];
        teach.steps(() => [
            { on: $('.kitchen-slate'), line: lines[0] },
            { on: scoops, line: lines[1], way: tapOn(scoops.firstElementChild, scoops.children[1] ?? scoops.firstElementChild) },
            { on: $('.kitchen-stir'), line: lines[2], way: tapOn($('.kitchen-stir')) },
        ]);
    }

    /** A picture of the scoop flies from its place into the pot. */
    function fly(button) {
        if (still || !button?.animate) return;
        const from = button.querySelector('.kitchen-thing').getBoundingClientRect(), to = potView.getBoundingClientRect(), own = root.getBoundingClientRect(), grown = root.currentCSSZoom ?? 1;
        const picture = button.querySelector('.kitchen-thing').cloneNode(true);
        picture.classList.add('kitchen-flying');
        picture.style.cssText += `;width:${from.width / grown}px;left:${(from.x - own.x) / grown}px;top:${(from.y - own.y) / grown}px;height:${from.height / grown}px`;
        root.append(picture);
        const x = (to.x + to.width / 2 - from.x - from.width / 2) / grown, y = (to.y + to.height * 0.2 - from.y - from.height / 2) / grown;
        picture.animate([{ translate: '0 0', scale: 1 }, { translate: `${x * 0.6}px ${y - 46}px`, scale: 0.95, offset: 0.6 }, { translate: `${x}px ${y}px`, scale: 0.35 }], { duration: FLIGHT, easing: 'ease-in' }).finished
            .catch(() => {}).then(() => { picture.remove(); potView.animate([{ scale: '1 1' }, { scale: '1.05 0.94' }, { scale: '1 1' }], 220); });
    }

    function add(scoop) {
        if (pot.length >= FULL) return say(TEXT.full);
        pot.push(scoop);
        fly(scoops.querySelector(`[data-scoop="${scoop}"]`));
        emit('kitchen:drop');
        showPot();
    }

    // What the order comes to stands on the slate once it has been stirred.
    function tell() {
        $('.kitchen-ask em').classList.remove('soon');
    }

    function next() {
        current += 1;
        if (current < orders.length) return show();
        const won = isWon(right);
        finish(won, won ? TEXT.won(right, ORDERS, friend.name) : TEXT.lost(right, ORDERS, friend.name, NEEDED));
    }

    /** An order is done: on to the next one, or the meal is eaten first. */
    function done(first, wait) {
        way.now(-1);
        way.set(current % PER_MEAL, first ? 'lit' : 'low');
        pause(root, wait, () => {
            if ((current + 1) % PER_MEAL) return next();
            root.classList.add('eats');
            live.action('eat');
            say(TEXT.ready(meals[Math.floor(current / PER_MEAL)], friend.name));
            pause(root, MEAL, next);
        });
    }

    function showWay() {
        const { way } = order(), { length } = way;
        say(TEXT.shown);
        pot = [];
        showPot();
        way.toReversed().forEach((scoop, index) => after((index + 1) * SHOWN, () => add(scoop)));
        after((length + 1) * SHOWN, () => { potView.classList.add('good'); done(false, READ_MISSED); });
    }

    function check() {
        const { right: fits, off } = stir(order(), pot), { unit, step } = order();
        tell();
        if (fits) {
            const first = stirred === 1;
            if (first) {
                right += 1;
                answered(orderChapter(order().kind, has), true);
            }
            teach.done();
            potView.classList.add('good');
            emit('kitchen:right');
            live.action('happy');
            say(pick(random, TEXT.right[step]));
            return done(first, READ_RIGHT);
        }
        emit('kitchen:off');
        if (stirred === 1) answered(orderChapter(order().kind, has), false);
        const have = inSmall(unit, order().target + off), by = inSmall(unit, Math.abs(off));
        const { how } = order(), tooMuch = off > 0;
        say(stirred === 1 && how ? `${TEXT.first[tooMuch ? 'much' : 'little'][step]} ${how}` : (tooMuch ? TEXT.much : TEXT.little)[step](have, by));
        if (stirred >= TRIES) {
            return pause(root, READ_MISSED, showWay);
        }
        busy = false;
        showPot();
    }

    scoops.addEventListener('click', (event) => {
        const button = event.target.closest('.kitchen-scoop');
        if (!button || busy) return;
        add(Number(button.dataset.scoop));
        // no order is done with a single scoop
        if (pot.length === TAPS.least && teach.active) teach.point($('.kitchen-stir'), TEXT.enough[order().step]);
    });
    $('.kitchen-back').addEventListener('click', () => { if (!busy) { pot.pop(); showPot(); } });
    $('.kitchen-stir').addEventListener('click', () => {
        if (busy || !pot.length) return;
        busy = true;
        stirred += 1;
        teach.point(null);
        showPot();
        root.classList.add('stirs');
        after(still ? 0 : STIR, () => { root.classList.remove('stirs'); check(); });
    });

    stage.append(view, root);
    watch.observe(stage, { childList: true });
    watch.observe(document.body, { childList: true });
    show();
    return pictures([...painting.pictures, 'school/boards', 'things/basket', 'things/basket-front', 'things/bowl']).then(drawn); // kitchen and table are there when the game comes into sight
}
