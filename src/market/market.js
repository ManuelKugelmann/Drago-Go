// "Markt": the dragons' market on the painted square. At the fruit stall the child sells what it has grown and found, helps at the till and pays for what it takes along, every time with a sum of its
// grade (deals.js). There is no money of the game's own: what is left when the child goes becomes stars. The place: layout.js, stall.js, till.js.
import './market.css';
import { hangAmbient } from '../ambient/hang.js';
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { START_FOOD, addFood } from '../care/food.js';
import { MOST_TREATS, addTreat, treatsOf, useTreat } from '../care/treats.js';
import { createAsk } from '../clear/ask.js';
import { thingPicture } from '../clear/material.js';
import { pickSpecies } from '../data/dragons.js';
import { LIGHTS } from '../data/light.js';
import { GOODS, MARKET } from '../data/market.js';
import { mountDragon } from '../dragons/canvas.js';
import { createLean } from '../encounter/lean.js';
import { letFall } from '../encounter/falling.js';
import { weathered } from '../encounter/light.js';
import { emit } from '../events.js';
import { topScreenLately } from '../back.js';
import { addStars, earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { appear, pictures } from '../kit/appear.js';
import { isWinter, winterLight } from '../kit/winter.js';
import { createLoop } from '../loop.js';
import { daytime } from '../map/life.js';
import { skyOutside } from '../map/outdoors.js';
import { hangLights } from '../parallax/light.js';
import { gather } from '../motion.js';
import { READ_MISSED, READ_RIGHT, pause } from '../pause.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { load, update } from '../storage/storage.js';
import { pick } from '../tasks/chance.js';
import { euros, laidWith } from '../tasks/money.js';
import { AT_ONCE, counted, help, levelOf, priceHow, pricesOf, roomFor, sale, sellable, settle, starsLeft } from './deals.js';
import { flyGoods } from './flying.js';
import { ASIDE, EYE, SQUARE, layoutOf } from './layout.js';
import { createStall } from './stall.js';
import { createTill } from './till.js';

const DAY = 864e5, TRIES = 3, LAY_MS = 420, BYE_MS = 2200, STILL_MS = 66; // tries until a way to pay is shown; from coin to coin then
const px = (node, { x, y, width, height }) => { node.style.cssText += `;left:${x}px;top:${y}px;width:${width}px;height:${height}px`; };

/** friend: the dragon that came along, with its `growth`, or null; grade: the child's. Resolves when the child goes back, with { dealt: how often something was sold, bought or counted }. */
export async function openMarket({ friend, grade }) {
    const [storedFood, storedTreats, keeper] = await Promise.all([load('food', START_FOOD), load('treats', {}), createKeeper({ load, update, earnStars, emit })]);
    const random = Math.random, level = levelOf(grade, closed()), prices = pricesOf(random, level), day = Math.floor(Date.now() / DAY), species = pickSpecies((day * 0.381966) % 1); // another one sells every day
    let basket = { food: storedFood, treats: treatsOf(storedTreats) }, money = 0;

    return new Promise((done) => {
        const screen = element('div', 'market'), square = element('div', 'market-square'), spot = element('div', 'market-friend'), says = Object.assign(element('button', 'world-bubble market-says'), { type: 'button', hidden: true });
        const header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', MARKET.name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' });
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'market-title');
        title.id = 'market-title';
        says.setAttribute('aria-live', 'polite');
        header.append(title, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyOutside(), light = weathered(isWinter(sky) ? winterLight(time) : LIGHTS[time], sky);
        lightSigns(screen, time);
        hangLights(screen, { place: light.place, dragon: light.dragon, things: light.things });

        let over = false, deal = null, tried = 0, turn = 0, last = '', dealt = 0; // dealt: right answers and things paid; deal: { good, many } that is being bought, or { question }; turn: so many deals so far, one id for each question
        const stall = createStall({ seller: { dragon: { id: 'market', seed: day, species: species.id, category: species.category }, growth: 0.5 }, onCrate: take });
        const till = createTill({ kinds: level.till, onSell: sell, onHelp: lend, onPay: pay, onBack: putBack });
        screen.append(square, stall.node, spot, till.node, header, says);
        document.body.append(screen);
        const ask = createAsk({ host: screen, subject: 'maths', grade, own: () => { show(); return deal.question; }, onAnswer: answered, done: () => rest() });
        const live = friend ? mountDragon(spot, friend, { mood: 'happy', growth: friend.growth, ground: true, facing: 'left', look: 'child' }) : null;

        // ---------- what is said and done ----------
        function say(text) { says.textContent = text; says.hidden = false; stall.live.action('talk', { seconds: 1.6 }); }
        /** Nothing is being dealt: the basket stands on the table. */
        function rest(line = null) {
            deal = null;
            tried = 0;
            ask.close();
            till.clear();
            stall.price(null);
            const have = sellable(basket);
            till.basket(have, money);
            say(line ?? (Object.keys(have).length || money ? MARKET.hello : MARKET.empty));
        }
        /** make() -> a question. What is sold, if anything: { good, many } */
        function put(make, sold = {}) {
            deal = { ...sold, make };
            says.hidden = true;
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
                flyGoods(screen, GOODS[good].art, many, till.goodsBox(), stall.crate(good).getBoundingClientRect());
            }
        }
        function sell(good) {
            const many = sellable(basket)[good];
            let first = true;
            put(() => { const pays = first ? prices[good].pays : pick(random, level.pays(good)); first = false; return sale(random, { id: good, many, pays }, level); }, { good, many });
        }
        function lend() { put(() => help(random, level)); }

        /** A crate is tapped: one piece more is taken out of it. */
        function take(good) {
            if (over || ask.at()) return;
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
                if (tried < TRIES) learned();
                store(good, many);
                stall.live.action('happy');
                live?.action('happy');
                say(`${pick(random, MARKET.paid)} ${priceHow(many, prices[good].asks)}`);
                flyGoods(screen, GOODS[good].art, many, till.goodsBox(), spot.getBoundingClientRect());
                return pause(screen, READ_RIGHT * 1.6, () => { if (!over) rest(MARKET.hello); });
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
        function learned() { dealt += 1; if (friend) keeper.learned(friend.id, 'task', Date.now()).catch((error) => console.warn(error)); else { earnStars('task'); emit('task:solved', { friendId: null }); } }
        /** So many of a good more (or less) are in the basket, here and in the store. */
        function store(good, many) {
            if (good === 'berry') {
                const change = (food) => (many > 0 ? addFood(food, many) : Math.max(0, food + many));
                basket = { ...basket, food: change(basket.food) };
                return update('food', START_FOOD, change).catch((error) => console.warn(error));
            }
            const change = (treats) => { let next = treatsOf(treats); for (let i = 0; i < Math.min(MOST_TREATS, Math.abs(many)); i++) next = (many > 0 ? addTreat : useTreat)(next, good); return next; };
            basket = { ...basket, treats: change(basket.treats) };
            return update('treats', {}, change).catch((error) => console.warn(error));
        }

        // ---------- the place ----------
        let place = null, stopMoving = () => {};
        const layers = [];
        function lay() {
            const next = layoutOf(screen.clientWidth, screen.clientHeight), first = place?.across !== next.across;
            place = next;
            screen.classList.toggle('across', place.across);
            if (first) {
                stopMoving();
                layers.splice(0, layers.length, ...place.square.arts.map((art) => Object.assign(element('img', 'market-layer'), { src: artPath(art), alt: '' })));
                square.replaceChildren(...layers);
                const { wide, high } = place.across ? SQUARE.across : SQUARE.upright;
                stopMoving = hangAmbient(square, place.across ? 'game-market-wide' : 'game-market', { size: [wide, high] });
            }
            px(square, place.square);
            px(stall.node, place.stall);
            px(till.node, place.table);
            stall.node.style.setProperty('--scale', place.scale);
            const { x, foot, tall } = place.friend, high = tall / 0.85, wide = high * 1.5, floor = parseFloat(spot.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
            px(spot, { x: x - wide / 2, y: foot - high * floor, width: wide, height: high });
        }
        const lean = createLean(), nearer = [];
        let was = performance.now();
        const loop = createLoop((at) => {
            const eye = -lean.at(Math.min(0.1, (at - was) / 1000)) * ASIDE;
            was = at;
            if (Math.abs(eye - (nearer[0] ?? 9)) < 0.0004) return STILL_MS;
            nearer[0] = eye;
            for (const [node, unit] of [[square, place.unit * 0.18], [stall.node, place.unit], [spot, place.unit * 1.12], [till.node, place.unit * 1.7]]) node.style.translate = `${(eye * unit).toFixed(1)}px 0`;
            return 0;
        }, () => topScreenLately() !== screen);
        const watcher = new ResizeObserver(lay), dry = letFall(till.node, sky, () => topScreenLately() !== screen);
        lay();
        watcher.observe(screen);
        rest();
        appear(screen, Promise.all([stall.ready, pictures(place.square.arts)])).then(() => { if (!over) loop.start(); });
        says.addEventListener('click', () => { if (!deal) says.hidden = true; });

        function leave() {
            dry();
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
            const stars = starsLeft(money);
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
