// "Markt": the dragons' market on the painted square, with a stall for fruit, one for building material and one where things are weighed. There the child sells what it has grown and found, helps at the till and at the scales and pays for what it takes along, every time with a sum of its
// grade (deals.js). There is no money of the game's own: what is left when the child goes becomes stars. The place: layout.js, stall.js, till.js.
import './market.css';
import { hangAmbient } from '../ambient/hang.js';
import { element } from '../base/dom.js';
import { START_FOOD, addFood } from '../care/food.js';
import { gather as putIn, spend, validMaterials } from '../care/materials.js';
import { MOST_TREATS, addTreat, treatsOf, useTreat } from '../care/treats.js';
import { createAsk } from '../clear/ask.js';
import { thingPicture } from '../clear/material.js';
import { pickSpecies } from '../data/dragons.js';
import { LIGHTS } from '../data/light.js';
import { GOODS, MARKET, STALLS } from '../data/market.js';
import { mountDragon } from '../dragons/canvas.js';
import { createLean } from '../encounter/lean.js';
import { letFall } from '../encounter/falling.js';
import { weathered } from '../encounter/light.js';
import { emit } from '../events.js';
import { ERRAND } from '../data/errand.js';
import { bought, missing, purseFor } from '../errand/list.js';
import { createSheet } from '../errand/sheet.js';
import { topScreenLately } from '../back.js';
import { addStars } from '../garden/earn.js';
import { createLearner } from '../home/learner.js';
import { appear, pictures } from '../kit/appear.js';
import { gripPicture } from '../kit/grip.js';
import { hazeOver } from '../kit/haze.js';
import { gripped, shiftOf } from '../kit/pan.js';
import { SCALES_ART } from '../kit/scales.js';
import { hangUp } from '../kit/snowy.js';
import { isWinter, winterLight } from '../kit/winter.js';
import { createLoop } from '../loop.js';
import { daytime } from '../map/life.js';
import { skyInside } from '../map/outdoors.js';
import { hangLights } from '../parallax/light.js';
import { gather } from '../motion.js';
import { READ_MISSED, READ_RIGHT, pause } from '../pause.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { load, update } from '../storage/storage.js';
import { pick } from '../tasks/chance.js';
import { euros, laidWith } from '../tasks/money.js';
import { AT_ONCE, MONEY, counted, help, levelOf, priceHow, pricesOf, roomFor, sale, sellable, settle, starsLeft } from './deals.js';
import { flyGoods } from './flying.js';
import { ASIDE, EYE, ROW, SQUARE, layoutOf } from './layout.js';
import { artOf, createStall } from './stall.js';
import { besideOf, drawn, letGo, setOut, walked, wayTo } from './stroll.js';
import { createTill } from './till.js';
import { createWeighing } from './weighing.js';

const DAY = 864e5, AN_ORDER = 500, TRIES = 3, LAY_MS = 420, BYE_MS = 2200, STILL_MS = 66, NEAREST = 1.8, HOLDS = 0.2, FAR = 0.18; // cents for what was weighed; tries until a way to pay is shown; from coin to coin then; so near the place comes by hand; seconds a finger holds still until the dragon stands; how much of a step the square moves
const px = (node, { x, y, width, height }) => { node.style.cssText += `;left:${x}px;top:${y}px;width:${width}px;height:${height}px`; };

/** friend: the dragon that came along, with its `growth`, or null; grade: the child's; list: what is to be bought (errand/list.js), or null: then money for it comes along, and what is had of it is stored.
 *  Resolves when the child goes back, with { dealt: how often something was sold, bought or counted }. */
export async function openMarket({ friend, grade, list = null }) {
    const [storedFood, storedTreats, storedMaterials, learn] = await Promise.all([load('food', START_FOOD), load('treats', {}), load('materials', {}), createLearner(friend)]);
    const random = Math.random, level = levelOf(grade, closed()), prices = pricesOf(random, level), day = Math.floor(Date.now() / DAY), names = Object.keys(STALLS);
    let basket = { food: storedFood, treats: treatsOf(storedTreats), materials: validMaterials(storedMaterials) }, wanted = missing(list) ? list : null, purse = wanted ? purseFor(wanted, prices) : 0, money = purse; // wanted: the list; purse: money that came along for it, it does not become stars

    return new Promise((done) => {
        const screen = element('div', 'market'), scene = element('div', 'market-scene'), row = element('div', 'market-row'), square = element('div', 'market-square'), spot = element('div', 'market-friend'), says = Object.assign(element('button', 'world-bubble market-says'), { type: 'button', hidden: true });
        const header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', MARKET.name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' });
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'market-title');
        title.id = 'market-title';
        says.setAttribute('aria-live', 'polite');
        header.append(title, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyInside(), light = weathered(isWinter(sky) ? winterLight(time) : LIGHTS[time], sky);
        lightSigns(screen, time);
        hangLights(screen, { place: light.place, dragon: light.dragon, things: light.things });

        let over = false, deal = null, tried = 0, turn = 0, last = '', dealt = 0; // dealt: right answers and things paid; deal: { good, many } that is being bought, or { question }; turn: so many deals so far, one id for each question
        let name = 'fruit', stall = setUp(name); // where the child stands
        /** Another dragon sells there every day. */
        function setUp(which) {
            const species = pickSpecies((day * 0.381966 + names.indexOf(which) / names.length) % 1);
            return createStall({ name: which, seller: { dragon: { id: `market-${which}`, seed: day, species: species.id, category: species.category }, growth: 0.5 }, place: { name: 'town', much: LIGHTS[time].thrown }, onTake: take, onWalk: walkOver, snowy: isWinter(sky) });
        }
        const till = createTill({ kinds: level.till, onSell: sell, onHelp: lend, onPay: pay, onBack: putBack });
        const weighing = createWeighing({
            screen, random, grade, closed: closed(), say, rest, put, action: (name) => { stall.live.action(name); live?.action(name); }, gone: () => over,
            earn(chapter) { learned(); money += AN_ORDER; if (chapter) emit('task:right', { chapter }); },
        });
        till.node.append(weighing.node);
        row.append(square, stall.node, spot);
        scene.append(row);
        screen.append(scene, till.node, header, says);
        const sheet = wanted && createSheet({ brief: true });
        if (sheet) { sheet.show(wanted.rows); screen.classList.add('errands'); header.after(sheet.node); }
        document.body.append(screen);
        const ask = createAsk({ host: screen, subject: 'maths', grade, own: () => { show(); return deal.question; }, onAnswer: answered, done: () => rest() });
        const toStall = () => (ROW[name].friend > 0.5 ? 'left' : 'right');
        const live = friend ? mountDragon(spot, friend, { mood: 'happy', growth: friend.growth, ground: true, facing: toStall(), look: 'child', place: { name: 'town', much: LIGHTS[time].thrown } }) : null;

        // ---------- what is said and done ----------
        function say(text) { says.textContent = text; says.hidden = false; stall.live.action('talk', { seconds: 1.6 }); }
        /** Nothing is being dealt: the basket stands on the table. */
        function rest(line = null) {
            deal = null;
            tried = 0;
            ask.close();
            till.clear();
            stall.price(null);
            if (STALLS[name].scales) {
                till.weigh(money);
                weighing.rest();
                return say(line ?? MARKET.choose);
            }
            const have = sellable(basket, STALLS[name].goods);
            till.basket(have, money);
            say(line ?? (purse && !dealt ? ERRAND.purse(euros(purse)) : Object.keys(have).length || money ? MARKET.hello : MARKET.empty));
        }
        /** make() -> a question. What is sold, if anything: { good, many } */
        function put(make, sold = {}) {
            deal = { ...sold, make };
            says.hidden = true;
            lookAt(null);
            anew();
            ask.open((turn += 1));
        }
        /** Another question, never the last one once more. */
        function anew() {
            for (let i = 0; i < 6; i++) { deal.question = deal.make(); if (deal.question.key !== last) break; }
            last = deal.question.key;
        }
        /** What the question is about lies on the table. */
        function show() {
            const { question, good, many } = deal;
            if (question.lies) return till.count(question.lies);
            if (question.laid) return weighing.show(question.laid);
            till.clear();
            if (good) till.sell(good, many); else till.wait();
        }
        function answered(_, right) {
            const { question, good, many } = deal;
            stall.live.action(right ? 'happy' : 'think');
            if (!right) return anew();
            learned();
            money += question.gives;
            if (good) {
                store(good, -many);
                flyGoods(screen, GOODS[good].art, many, till.goodsBox(), stall.heap(good).getBoundingClientRect());
            }
        }
        function sell(good) {
            if (walk) return;
            const many = sellable(basket, STALLS[name].goods)[good];
            let first = true;
            put(() => { const pays = first ? prices[good].pays : pick(random, level.pays(good)); first = false; return sale(random, { id: good, many, pays }, level); }, { good, many });
        }
        function lend() { if (!walk) put(() => help(random, level, STALLS[name].goods)); }

        /** What lies on the counter is tapped: one piece more is taken. */
        function take(good) {
            if (over || walk || ask.at()) return;
            if (STALLS[name].scales) return weighing.start(good);
            const many = deal?.good === good ? deal.many + 1 : 1, { asks } = prices[good];
            stall.price(`je\u00a0${euros(asks)}`);
            if (roomFor(good, basket) < many) return say(MARKET.full);
            if (many * asks > money) return say(MARKET.dear);
            if (many > (level.rows ? AT_ONCE : 1)) return;
            if (deal?.good !== good) { till.clear(); tried = 0; }
            order(good, many);
        }
        function putBack() { if (deal.many > 1) order(deal.good, deal.many - 1); else rest(); }
        function order(good, many) {
            deal = { good, many };
            till.pay(good, many);
            say((many > 1 ? MARKET.lay : MARKET.layOne)(counted(good, many), euros(prices[good].asks)));
        }
        function pay(laid) {
            const { good, many } = deal, price = many * prices[good].asks, { right, off } = settle(laid, price);
            tried += 1;
            till.lock(true);
            if (right) {
                money -= price;
                emit('kitchen:right');
                if (tried < TRIES) {
                    learned();
                    emit('task:right', { chapter: MONEY });
                }
                store(good, many);
                stall.live.action('happy');
                live?.action('happy');
                say(`${pick(random, MARKET.paid)} ${priceHow(many, prices[good].asks)}`);
                flyGoods(screen, GOODS[good].art, many, till.goodsBox(), spot.getBoundingClientRect());
                const done = tick(good, many, price);
                return pause(screen, READ_RIGHT * 1.6, () => { if (!over) rest(done ? ERRAND.bought : MARKET.hello); });
            }
            emit('kitchen:off');
            const have = euros(price + off), by = euros(Math.abs(off));
            say(`${(off > 0 ? MARKET.much : MARKET.little)(have, by)}`);
            if (tried < TRIES) return till.lock(false);
            pause(screen, READ_MISSED, () => showWay(price, many, prices[good].asks));
        }
        /** The third time it is shown how to lay it; then it only has to be paid. */
        function showWay(price, many, asks) {
            if (over) return;
            say(`${MARKET.shown} ${priceHow(many, asks)}`);
            till.clear();
            till.lock(true);
            const way = laidWith(level.till, price);
            way.forEach((cents, i) => setTimeout(() => { if (!over) till.lay(cents); }, (i + 1) * LAY_MS));
            setTimeout(() => { if (!over) till.lock(false); }, (way.length + 1) * LAY_MS);
        }
        function learned() { dealt += 1; learn(); }
        /** What stood on the list is ticked. -> whether that was the last of it */
        function tick(good, many, price) {
            const row = wanted?.rows.find((one) => one.good === good && one.got < one.buy);
            if (!row) return false;
            purse = Math.max(0, purse - price);
            wanted = bought(wanted, good, many);
            sheet.show(wanted.rows);
            update('errand', null, (stored) => stored && bought(stored, good, many)).catch((error) => console.warn(error));
            return !missing(wanted);
        }
        /** So many of a good more (or less) are in the basket, here and in the store. */
        function store(good, many) {
            if (good === 'berry') {
                const change = (food) => (many > 0 ? addFood(food, many) : Math.max(0, food + many));
                basket = { ...basket, food: change(basket.food) };
                return update('food', START_FOOD, change).catch((error) => console.warn(error));
            }
            if (GOODS[good].material) {
                const change = (purse) => (many > 0 ? putIn(purse, { [good]: many }) : spend(purse, { [good]: -many }));
                basket = { ...basket, materials: change(basket.materials) };
                return update('materials', {}, change).catch((error) => console.warn(error));
            }
            const change = (treats) => { let next = treatsOf(treats); for (let i = 0; i < Math.min(MOST_TREATS, Math.abs(many)); i++) next = (many > 0 ? addTreat : useTreat)(next, good); return next; };
            basket = { ...basket, treats: change(basket.treats) };
            return update('treats', {}, change).catch((error) => console.warn(error));
        }

        // ---------- the place ----------
        let place = null, stopMoving = () => {}, at = ROW[name].at, walk = null, look = null; // at: metres along the row, where the eye is; walk: of stroll.js, with { to, stall } on the way to the neighbour; look: a camera of kit/pan.js while the child looks nearer
        const free = () => !over && !ask.at() && !deal && !weighing.busy();
        function walkOver(to) {
            if (!free() || walk) return;
            startFor(to);
            till.wait();
        }
        /** To a stall beside this one: both stand there until the child has arrived. */
        function startFor(to) {
            const next = setUp(to);
            lookAt(null);
            walk = { ...setOut(), to, stall: next, held: 0 };
            says.hidden = true;
            stall.node.after(next.node);
            px(next.node, place.stall);
            next.node.style.setProperty('--scale', place.scale);
            next.node.style.translate = `${(ROW[to].at - at) * place.unit}px 0`;
            live?.set({ facing: ROW[to].at < at ? 'left' : 'right' });
            live?.action('walk');
        }
        function arrive() {
            stall.stop();
            ({ to: name, stall } = walk);
            at = ROW[name].at;
            walk = null;
            lay();
            live?.action('stand');
            live?.set({ facing: toStall() });
            rest();
        }
        /** The finger went back past where it began: only the first stall stands there. */
        function turnBack() {
            walk.stall.stop();
            at = ROW[name].at;
            walk = null;
            spot.style.marginLeft = '';
            live?.action('stand');
            live?.set({ facing: toStall() });
            says.hidden = !says.textContent;
        }
        function lookAt(next) {
            row.classList.toggle('glides', !next);
            look = next?.zoom > 1.001 ? next : null;
            row.style.transform = look ? shiftOf(look, screen.clientWidth, screen.clientHeight) : '';
        }
        const letGrip = gripPicture(scene, {
            may: free,
            move(from, to, times) {
                const wide = screen.clientWidth, high = screen.clientHeight, rest = { x: wide / 2, y: high / 2, zoom: 1 };
                if (!walk && (look || times !== 1)) return lookAt(gripped({ unit: 1, middle: [rest.x, rest.y], size: [wide, high], sides: 0, most: NEAREST }, look ?? rest, from, to, times, wide, high));
                const moved = (to[0] - from[0]) / place.unit, beside = walk || !moved ? null : besideOf(name, -Math.sign(moved));
                if (beside) startFor(beside);
                if (!walk) return;
                const next = drawn(walk, moved, wayTo(name, walk.to));
                if (next.share < 0) return turnBack();
                if (walk.held > HOLDS) live?.action('walk');
                walk = { ...next, held: 0 };
            },
            released(speed) { if (walk?.hand) walk = { ...walk, ...letGo(walk, (speed[0] * 1000) / place.unit, wayTo(name, walk.to)) }; },
        });
        const layers = [];
        let painted = null; // a promise: the square can be seen
        function lay() {
            const next = layoutOf(screen.clientWidth, screen.clientHeight, name), first = place?.across !== next.across;
            place = next;
            if (look) lookAt(null);
            screen.classList.toggle('across', place.across);
            if (first) {
                stopMoving();
                const { arts, wide, high, horizon } = place.across ? SQUARE.across : SQUARE.upright, haze = hazeOver(sky, horizon / high, 0.45);
                layers.splice(0, layers.length, ...arts.map(() => Object.assign(element('img', 'market-layer'), { alt: '' })));
                square.replaceChildren(...layers, ...(haze ? [haze] : []));
                painted = Promise.all(layers.map((layer, i) => hangUp(layer, arts[i], isWinter(sky) && 'place')));
                stopMoving = hangAmbient(square, place.across ? 'game-market-wide' : 'game-market', { size: [wide, high] });
            }
            px(square, place.square);
            px(stall.node, place.stall);
            px(till.node, place.table);
            stall.node.style.setProperty('--scale', place.scale);
            const { x, foot, tall } = place.friend, high = tall / 0.85, wide = high * 1.5, floor = parseFloat(spot.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
            px(spot, { x: x - wide / 2, y: foot - high * floor, width: wide, height: high });
        }
        /** On the way: the eye goes along the row, and the own dragon to its side of the next stall. */
        function go(passed) {
            walk = { ...walked(walk, passed), held: walk.held + passed };
            const a = place.friend.x, b = layoutOf(screen.clientWidth, screen.clientHeight, walk.to).friend.x;
            at = ROW[name].at + wayTo(name, walk.to) * walk.share;
            spot.style.marginLeft = `${(b - a) * walk.share}px`;
            if (walk.hand) { if (walk.held > HOLDS && walk.held - passed <= HOLDS) live?.action('stand'); } else if (walk.gone < 1) return;
            if (walk.share === 1) { spot.style.marginLeft = ''; arrive(); } else if (!walk.hand) turnBack();
        }
        const lean = createLean();
        let nearer = 9;
        let was = performance.now();
        const loop = createLoop((time) => {
            const passed = Math.min(0.1, (time - was) / 1000), eye = -lean.at(passed) * ASIDE;
            was = time;
            if (walk) go(passed);
            if (!walk && Math.abs(eye - nearer) < 0.0004) return STILL_MS;
            nearer = walk ? 9 : eye;
            const shift = (node, metres, unit) => { node.style.translate = `${(metres * unit).toFixed(1)}px 0`; }, ends = names.map((one) => ROW[one].at), middle = (Math.min(...ends) + Math.max(...ends)) / 2, half = Math.max(...ends) - middle;
            shift(square, eye * FAR + (middle - at) * Math.min(FAR, (place.square.spare * 0.45) / (half * place.unit)), place.unit);
            shift(stall.node, eye + ROW[name].at - at, place.unit);
            if (walk) shift(walk.stall.node, eye + ROW[walk.to].at - at, place.unit);
            shift(spot, eye, place.unit * 1.12);
            shift(till.node, eye, place.unit * 1.7);
            return 0;
        }, () => topScreenLately() !== screen);
        const watcher = new ResizeObserver(lay), dry = letFall(till.node, sky, () => topScreenLately() !== screen);
        lay();
        watcher.observe(screen);
        rest();
        appear(screen, Promise.all([stall.ready, painted, pictures(['market/table'])])).then(() => {
            if (over) return;
            loop.start();
            pictures([...SCALES_ART, ...names.filter((one) => one !== name).flatMap(artOf)]); // what the other stalls show is there before the child comes to them
        });
        says.addEventListener('click', () => { if (!deal) says.hidden = true; });

        function leave() {
            dry();
            letGrip();
            watcher.disconnect();
            stopMoving();
            loop.stop();
            lean.stop();
            ask.drop();
            stall.stop();
            live?.destroy();
            screen.remove();
            done({ dealt });
        }
        back.addEventListener('click', () => {
            if (over) return leave();
            const stars = starsLeft(Math.max(0, money - purse));
            over = true;
            if (!stars) return leave();
            ask.close();
            till.wait();
            say(MARKET.bye(stars));
            gather(says, { stars });
            addStars(stars).catch((error) => console.warn(error));
            money = 0;
            pause(screen, BYE_MS, () => { if (screen.isConnected) leave(); });
        });
    });
}
