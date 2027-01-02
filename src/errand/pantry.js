// The kitchen before and after the shopping: the dragons that are hungry stand there, what they eat over their heads, the basket with what is left before them, and the list on which is written what has to be bought.
import '../market/market.css';
import './errand.css';
import { hangAmbient } from '../ambient/hang.js';
import { artPath } from '../art.js';
import { calm } from '../calm.js';
import { element } from '../base/dom.js';
import { loadThings } from '../base/painted.js';
import { thingSvg } from '../base/things.js';
import { createAsk } from '../clear/ask.js';
import { thingPicture } from '../clear/material.js';
import { ERRAND } from '../data/errand.js';
import { GOODS } from '../data/market.js';
import { mountDragon } from '../dragons/canvas.js';
import { emit } from '../events.js';
import { createLearner } from '../home/learner.js';
import { appear } from '../kit/appear.js';
import { glanceAt } from '../kit/glances.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { flyGoods } from '../market/flying.js';
import { arrive } from '../motion.js';
import { READ_RIGHT, pause } from '../pause.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { darkNow } from '../sunset.js';
import { heldNumbers } from '../tasks/question.js';
import { createCooking } from './cook.js';
import { layoutOf } from './layout.js';
import { haveOf, potOf, questionsOf, shareOf } from './list.js';
import { createSheet } from './sheet.js';

const MOST_GUESTS = 4, PIECE = 0.3, CREEL = 0.66, EAT_MS = 2600, FULL_MS = 900, BOWL_MS = 560, AFTER_MS = 150, PAINTED_MS = 1500, NEXT_MS = 60; // metres: a piece, the basket; how long they eat, and until the next ones come; how long at most one of them is waited for, and from one to the next
const px = (node, { x, y, width, height }) => { node.style.cssText += `;left:${x}px;top:${y}px;width:${width}px;height:${height}px`; };

/** friends: all that live here, each with its `growth`; friend: who came along; stock: what is in the basket. -> the place, see its end */
async function createPantry({ friends, friend, grade, stock, name = ERRAND.name }) {
    const learned = await createLearner(friend), names = Object.fromEntries(friends.map(({ id, name }) => [id, name]));
    loadThings(); // painted in their places as they come
    const screen = element('div', 'market errand'), room = element('div', 'errand-room'), painting = Object.assign(element('img', ''), { alt: '' }), basket = element('div', 'errand-basket'), has = element('div', 'errand-has'), sheet = createSheet();
    const header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' }), says = element('p', 'world-bubble market-says');
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    screen.setAttribute('aria-labelledby', 'errand-title');
    title.id = 'errand-title';
    says.hidden = true;
    says.setAttribute('role', 'status');
    header.append(title, back);
    asSignpost(back);
    lightSigns(screen, darkNow());
    room.append(painting);
    basket.innerHTML = thingSvg('basket', { food: 0, treats: [] });
    basket.append(has);
    screen.append(room, sheet.node, basket, header, says);
    speaks(says, () => mouthIn(guests.at(-1)?.spot, says));
    document.body.append(screen);
    let guests = [], place = null, stopMoving = () => {}, over = false, asked = [], turn = 0, onSolved = () => {}, cooking = null; // guests: [{ spot, live, eats }]; asked: the questions that are still to come
    const ask = createAsk({
        host: screen, subject: 'maths', grade, own: () => asked[0], speaker: () => guests.at(-1)?.spot, // what is in the basket lies before the others
        onAnswer(_, right) { for (const { live } of guests) live.action(right ? 'happy' : 'think'); if (right) learned(); },
        done() { asked.shift(); if (asked.length) ask.open((turn += 1)); else onSolved(); },
    });

    function lay() {
        const next = layoutOf(screen.clientWidth, screen.clientHeight, guests.length || 1), other = place?.room.art !== next.room.art;
        place = next;
        screen.classList.toggle('across', place.across);
        if (other) { stopMoving(); painting.src = artPath(place.room.art); stopMoving = hangAmbient(room, place.room.art, { size: place.room.size }); }
        px(room, place.room);
        px(sheet.node, { ...place.sheet, width: place.sheet.size, height: place.sheet.size });
        const wide = CREEL * place.basket.unit;
        basket.style.cssText += `;left:${Math.max(4, place.basket.x - wide / 2)}px;bottom:${screen.clientHeight - place.basket.foot}px;width:${wide}px;--piece:${PIECE * place.basket.unit}px;z-index:${Math.round(place.basket.foot)}`;
        guests.forEach(({ spot }, i) => {
            const { x, foot, tall } = place.spots[i], high = tall / 0.85, across = high * 1.5, floor = parseFloat(spot.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
            px(spot, { x: x - across / 2, y: foot - high * floor, width: across, height: high });
            spot.style.zIndex = Math.round(foot);
            spot.style.setProperty('--piece', `${PIECE * tall}px`);
        });
        cooking?.lay();
        for (const { live, spot } of guests) glanceAt(live, spot, [basket, sheet.node, ...guests.filter((one) => one.spot !== spot).map((one) => one.spot)]);
    }
    const pictures = (good, many) => Array.from({ length: many }, () => thingPicture(GOODS[good].art));
    /** One comes in with what it eats as soon as it is painted: food does not hang there alone. */
    function comeIn({ spot, live }, nth, since = performance.now()) {
        if (over || !spot.isConnected) return;
        if (!live.head() && performance.now() - since < PAINTED_MS) { requestAnimationFrame(() => comeIn({ spot, live }, nth, since)); return; }
        spot.classList.remove('awaited');
        arrive([spot], 1, { after: nth * NEXT_MS });
    }
    /** Those that eat this come in; the others have left. */
    function invite({ good, eaters, each }) {
        for (const { live, spot } of guests) { live.destroy(); spot.remove(); }
        guests = eaters.map((id, i) => {
            const spot = element('div', 'errand-dragon awaited'), eats = element('div', 'errand-eats'), dragon = friends.find((one) => one.id === id);
            eats.append(...pictures(good, each));
            spot.append(eats);
            screen.append(spot);
            const left = i < (eaters.length - 1) / 2;
            return { spot, eats, live: mountDragon(spot, dragon, { mood: 'curious', growth: dragon.growth, ground: true, facing: left ? 'right' : 'left', look: 'child', above: () => place?.spots[i]?.above, place: { name: 'cave-pantry', much: 0.8 } }) };
        });
        lay();
        guests.forEach((guest, nth) => comeIn(guest, nth));
    }
    const show = (good, many) => has.replaceChildren(...pictures(good, many));
    function say(text) { says.textContent = heldNumbers(text ?? ''); says.hidden = !text; if (text) guests.at(-1)?.live.action('talk', { seconds: 1.8 }); }
    const watcher = new ResizeObserver(lay);
    lay();
    watcher.observe(screen);
    appear(screen, painting.decode().catch(() => {}));

    return {
        screen, sheet, back, names, invite, show, say,
        gone: () => over,
        /** questions one after the other, then next() */
        ask(questions, next) { asked = [...questions]; onSolved = next; if (asked.length) ask.open((turn += 1)); else next(); },
        /** The soup is cooked, while up to four of those that will eat it stand there; greens: a row whose vegetables go into it, or null. -> whether it is ready: the child may go before */
        async cook(eaters, good, greens) {
            this.invite({ good, eaters: eaters.slice(0, MOST_GUESTS), each: 0 });
            cooking = createCooking({ screen, place: () => place, guests: Math.min(MOST_GUESTS, eaters.length), speaker: () => guests.at(-1)?.spot, good, greens, grade, onAnswer(right) { for (const { live } of guests) live.action(right ? 'happy' : 'think'); if (right) learned(); } });
            const ready = await cooking.done;
            if (!greens) this.cleared(); // what is shared out lies on the floor, where the pot stood
            return ready;
        },
        cleared() { cooking?.clear(); },
        /** Everybody gets a bowl out of the pot and eats it up. */
        soup(next) {
            const pot = cooking.pour(), bowls = guests.map(({ spot }, nth) => {
                const bowl = element('div', `errand-bowl${nth < (guests.length - 1) / 2 ? '' : ' left'}`);
                if (cooking.tone) bowl.style.setProperty('--soup', `color-mix(in srgb, ${cooking.tone} 82%, #000)`); // as dark as it was in the pot (things/pot-soup)
                bowl.append(thingPicture('things/bowl'), element('i', ''));
                spot.append(bowl);
                const to = bowl.getBoundingClientRect(), from = `${pot.x + pot.width / 2 - to.x - to.width / 2}px ${pot.y - to.y}px`;
                if (!calm()) bowl.animate([{ translate: from, scale: 0.5, opacity: 0 }, { opacity: 1, offset: 0.3 }, { translate: '0 0', scale: 1, opacity: 1 }], { duration: BOWL_MS, delay: nth * AFTER_MS, easing: 'ease-out', fill: 'backwards' });
                return bowl;
            });
            emit('kitchen:right');
            pause(screen, BOWL_MS + guests.length * AFTER_MS, () => {
                if (over) return;
                guests.forEach(({ live }, nth) => { bowls[nth].classList.add('empty'); live.action('bow'); });
                pause(screen, EAT_MS, () => { if (over) return; for (const { live } of guests) live.action('happy'); pause(screen, FULL_MS, () => { if (!over) next(); }); });
            });
        },
        /** Fruit is cut instead, by `cut` -> whether it was done. -> the same */
        async slice(eaters, good, cut) {
            this.invite({ good, eaters: eaters.slice(0, MOST_GUESTS), each: 0 });
            say(ERRAND.cuts);
            await new Promise((go) => { pause(screen, READ_RIGHT * 1.6, go); });
            if (over || !await cut()) return false;
            emit('meal:cooked');
            return true;
        },
        /** What was reckoned flies to every guest, and they eat it. */
        serve({ good, each }, next) {
            for (const { spot, eats, live } of guests) { flyGoods(screen, GOODS[good].art, each, basket.getBoundingClientRect(), spot.getBoundingClientRect()); eats.replaceChildren(); live.action('eat', { food: good }); }
            emit('kitchen:right');
            pause(screen, EAT_MS, () => { if (over) return; for (const { live } of guests) live.action('happy'); pause(screen, FULL_MS, () => { if (!over) next(); }); });
        },
        close() {
            over = true;
            watcher.disconnect();
            stopMoving();
            cooking?.stop();
            ask.drop();
            for (const { live } of guests) live.destroy();
            screen.remove();
        },
    };
}

/** plan: the rows of planOf() (list.js). The child reckons every row and writes it on the list. -> whether it is written and the way to the market may begin */
export async function writeList({ plan, closed, ...options }) {
    const pantry = await createPantry(options), { stock, grade } = options;
    return new Promise((done) => {
        const finish = (whether) => { if (pantry.gone()) return; pantry.close(); done(whether); };
        pantry.back.addEventListener('click', () => finish(false));
        let at = 0;
        function next() {
            const row = plan[at], questions = questionsOf(row, pantry.names, { grade, closed });
            pantry.invite(questions[0].hides ? { ...row, each: 0 } : row);
            pantry.show(row.good, haveOf(row.good, stock));
            pantry.ask(questions, () => {
                pantry.sheet.show(plan.slice(0, (at += 1)));
                if (at < plan.length) return pause(pantry.screen, READ_RIGHT, () => { if (!pantry.gone()) next(); });
                pantry.say(ERRAND.written);
                const go = Object.assign(element('button', 'errand-go', ERRAND.go), { type: 'button' });
                go.addEventListener('click', () => finish(true));
                pantry.screen.append(go);
                arrive([go]);
            });
        }
        next();
    });
}

/** rows: [{ good, eaters, each }], of a list or out of the basket. The soup is cooked first, or the fruit cut where there is a `cut` (a game -> whether it was played to its end); what was boiled is eaten out of bowls, then the rest is shared out and eaten, one good after the other. onServed(row): the guests of a row have eaten. -> nothing, when all are full or the child goes */
export async function eatTogether({ rows, closed, line, onServed, cut = null, ...options }) {
    const pantry = await createPantry({ ...options, name: cut ? ERRAND.salad : ERRAND.cook });
    return new Promise((done) => {
        const finish = () => { if (pantry.gone()) return; pantry.close(); done(); };
        pantry.back.addEventListener('click', finish);
        pantry.sheet.node.remove(); // there is nothing to be written down
        const boiled = cut ? null : potOf(rows), courses = boiled ? [boiled, ...rows.filter((row) => row !== boiled)] : rows; // everybody's share of it was reckoned at the pot
        let at = 0;
        function next() {
            const row = courses[at], soup = row === boiled, share = soup ? null : shareOf(row, { grade: options.grade, random: Math.random, closed });
            pantry.invite(share || soup ? { ...row, each: 0 } : row);
            if (!soup) { pantry.cleared(); pantry.show(row.good, row.eaters.length * row.each); }
            pantry.say(at ? null : ERRAND.meal);
            pause(pantry.screen, at ? 300 : READ_RIGHT, () => {
                if (pantry.gone()) return;
                pantry.say(null);
                pantry.ask(share ? [share] : [], () => {
                    pantry.show(row.good, 0);
                    onServed(row);
                    const eaten = () => {
                        if ((at += 1) < courses.length) return next();
                        pantry.say(line);
                        pause(pantry.screen, READ_RIGHT * 1.6, finish);
                    };
                    if (soup) pantry.soup(eaten); else pantry.serve(row, eaten);
                });
            });
        }
        const everybody = [...new Set(rows.flatMap(({ eaters }) => eaters))], [{ good }] = rows;
        (cut ? pantry.slice(everybody, good, cut) : pantry.cook(boiled?.eaters ?? everybody, boiled?.good ?? good, boiled)).then((ready) => { if (!ready) finish(); else if (!pantry.gone()) next(); });
    });
}
