// "Drachenacker": the small farm behind the garden. In the beds the child sows, waters, weeds and harvests together with a dragon; at every work the dragon asks what
// belongs to it (data/nature.js) or something of its own subject. What a bed wants is seen in the bed itself. Rules: care/crops.js; the place: place.js.
import './farm.css';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { build, buildsShown, lacks } from '../care/builds.js';
import { bedAt, comesAway, fetched, harvested, hasRoom, nextBed, piecesOn, soonest, thirsty, validFarm, work, yieldOf } from '../care/crops.js';
import { START_FOOD } from '../care/food.js';
import { gather, spend, validMaterials } from '../care/materials.js';
import { createAsk } from '../clear/ask.js';
import { thingPicture } from '../clear/material.js';
import { BEDS, CROPS, SEED_PAGES } from '../data/crops.js';
import { BUILDS } from '../data/farmBuilds.js';
import { FARM, growsLine } from '../data/farmWords.js';
import { LIGHTS } from '../data/light.js';
import { mountDragon } from '../dragons/canvas.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { appear } from '../kit/appear.js';
import { speaks, tallIn } from '../kit/speaks.js';
import { helper } from '../greeter.js';
import { createLoop } from '../loop.js';
import { blendLight, nameOf } from '../map/three/sunlit.js';
import { cornersOf, turnPage } from '../page-turn.js';
import { darkNow } from '../sunset.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { load, update } from '../storage/storage.js';
import { natureQuestion } from '../tasks/nature.js';
import { heldNumbers } from '../tasks/question.js';
import { basketLine, mostFirst } from './basket.js';
import { showWork } from './effects.js';
import { flatBed } from './flat.js';
import { bubbleAt, loweredTo, MOUTH } from './bubble.js';
import { signsApart } from './layout.js';
import { createFarmPlace } from './place.js';
import { canvasWide } from '../scene3d/hillside.js';
import { lackLine, priceLabel, priceSign } from './prices.js';
import { openWell } from './well.js';

const LOOK_AGAIN = 5000, STILL_MS = 66, QUICK_MS = 33;
const UNDER = 16; // so far below the dragon's feet a bubble begins that hangs below it, px
const NAMES = { sow: 'hier säen', water: 'gießen', weed: 'Unkraut zupfen', harvest: 'ernten', clear: 'wegräumen' };
const isSite = (id) => Object.hasOwn(BUILDS, id);

/** friend: the dragon that helps, with its `growth`, or null: then another one does (greeter.js), and nothing is counted for it; grade: the child's. Resolves when the child goes back. */
export async function openFarm({ friend, grade }) {
    const now = () => Date.now(), [stored, gathered, keeper, helps] = await Promise.all([load('farm', null), load('materials', null), createKeeper({ load, update, earnStars, emit }), friend ?? helper()]);
    let farm = validFarm(stored, now()), purse = validMaterials(gathered), seedPage = 0;

    return new Promise((done) => {
        const screen = element('div', 'farm'), canvas = element('canvas', 'farm-place'), spot = element('div', 'farm-dragon'), beds = element('div', 'farm-beds'), yard = element('div', 'farm-yard'), header = element('header', 'farm-header top-signs');
        const title = element('h2', 'hanging-sign', FARM.name), back = element('button', 'farm-close secondary', 'Zurück'), says = element('button', 'world-bubble farm-says'), seeds = element('div', 'world-bubble clear-ask farm-seeds');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'farm-title');
        title.id = 'farm-title';
        back.type = says.type = 'button';
        says.setAttribute('aria-live', 'polite');
        const balloon = speaks(says, () => { if (!place) return undefined; const { x, y, tall } = dragonNow(); return [x + MOUTH[0] * tall - says.offsetLeft, y - MOUTH[1] * tall - says.offsetTop]; }), dragonNow = () => { const at = place.dragonAt(here); return { ...at, tall: at.tall * tallIn(spot) }; }; // its feet and how tall it is itself: a young one is smaller than the room a grown one has here
        header.append(title, back);
        asSignpost(back);
        const dark = darkNow(), time = nameOf(dark), light = blendLight(dark, (name) => LIGHTS[name]);
        lightSigns(screen, dark);
        hangLights(screen, { place: light.place, dragon: light.dragon });
        const buttons = new Map(BEDS.map((id) => {
            const button = element('button', 'farm-bed');
            button.type = 'button';
            button.dataset.bed = id;
            button.addEventListener('click', () => tapped(id));
            beds.append(button);
            return [id, button];
        }));
        const things = new Map(Object.entries({ well: ['Brunnen', toWell], basket: ['Korb', tellBasket] }).map(([id, [name, act]]) => {
            const button = Object.assign(element('button', 'farm-bed'), { type: 'button', hidden: true });
            button.setAttribute('aria-label', name);
            button.addEventListener('click', act);
            beds.prepend(button); // under the beds
            return [id, button];
        }));
        const sites = new Map(Object.keys(BUILDS).map((id) => {
            const button = Object.assign(element('button', 'farm-site'), { type: 'button', hidden: true });
            button.addEventListener('click', () => tapped(id));
            yard.append(button);
            return [id, button];
        }));
        screen.append(canvas, beds, yard, spot, header, seeds, says);
        seeds.hidden = says.hidden = true;
        document.body.append(screen);

        let place = null, live = null, loop = null, here = null, chosen = null, raised = null, drawing = false, over = false; // here: the bed or thing the dragon stands at; chosen: what is worked at; raised: what has just been built; drawing: the pump is open
        const crops = new Map(), shown = new Map(); // bed -> what is to be sown there; bed -> what is seen there
        const ask = createAsk({
            host: screen, subject: friend?.subject ?? 'maths', grade, own: questionOf,
            onAnswer: (id, right) => { if (right) doWork(id); else live?.action('think'); },
            done: (id) => {
                if (isSite(id)) { if (raised === id) { raised = chosen = null; say(BUILDS[id].line); } else goOn(id); return; }
                const { wants } = bedAt(farm, id, now()); if (wants === 'clear' || (wants && farm.beds[id])) open(id); else goOn(id);
            },
        });
        const hand = createHand(screen);

        /** The question that belongs to the work a bed wants; null: one of the dragon's subject. */
        function questionOf(id) {
            const { asks } = isSite(id) ? BUILDS[id] : bedAt(farm, id, now());
            if (!asks) return null;
            const { question, answer, choices, why, chapter } = natureQuestion({ work: asks, grade, random: Math.random, seen: farm.seen }), { seen } = farm;
            update('farm', null, (all) => ({ ...validFarm(all, now()), seen })).catch((error) => console.warn(error));
            return { text: question, answers: choices, right: choices.indexOf(answer), key: question, why, chapter };
        }

        const lookOf = (id) => {
            const bed = farm.beds[id], { stage, wants, grown } = bedAt(farm, id, now());
            return { crop: bed?.crop ?? null, stage, wants, grown: Math.round(grown * 12) / 12, dry: ['sow', 'water', 'clear'].includes(wants), weeds: wants === 'weed', pieces: piecesOn(farm, id) };
        };
        /** The beds as they are now; fresh: the one that has just been worked at. */
        function show(fresh = null) {
            for (const [id, button] of buttons) {
                const look = lookOf(id), key = JSON.stringify(look);
                if (shown.get(id) === key && id !== fresh) continue;
                shown.set(id, key);
                button.setAttribute('aria-label', `${look.crop ? CROPS[look.crop].name : look.stage === 'stones' ? 'Steine' : 'Leeres Beet'}: ${NAMES[look.wants] ?? 'wächst'}`);
                if (place) { place.bed(id, look, id === fresh); continue; }
                button.innerHTML = flatBed(look);
                if (look.crop) button.append(thingPicture(CROPS[look.crop].sign ?? CROPS[look.crop].fruit));
            }
        }
        /** What stands beside the beds or could be built there; fresh: what has just been built. */
        function showSites(fresh = null) {
            const shown = buildsShown(farm, purse);
            yard.hidden = !shown;
            if (!shown) return;
            for (const [id, button] of sites) {
                const built = farm.built.includes(id);
                button.hidden = false;
                button.classList.toggle('built', built);
                button.setAttribute('aria-label', built ? BUILDS[id].name : priceLabel(id));
                button.replaceChildren(...(place ? [] : [thingPicture(BUILDS[id].art, 'farm-thing')]), ...(built ? [] : [priceSign(id, purse)]));
                place?.site(id, built ? 'built' : 'open', id === fresh);
            }
            hangPrices();
        }
        /** The price signs keep apart and inside the window. */
        function hangPrices() {
            const signs = [...sites.values()].map((button) => button.querySelector('.farm-price')).filter((sign) => sign?.offsetWidth);
            const boxes = signs.map((sign) => { const site = sign.parentElement; return { x: site.offsetLeft + site.offsetWidth / 2, y: site.offsetTop + sign.offsetTop, wide: sign.offsetWidth, tall: sign.offsetHeight }; });
            signsApart(boxes, screen.clientWidth).forEach((aside, i) => signs[i].style.setProperty('--aside', `${aside}px`));
        }
        function lay() {
            if (!place) return;
            for (const [id, button] of [...buttons, ...(yard.hidden ? [] : sites)]) { const { x, y, width, height } = place.boxOf(id); button.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`; }
            for (const [id, button] of things) { const { x, y, width, height } = place.thingBox(id); button.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`; button.hidden = false; }
            place.stand(place.dragonAt(here));
            spot.style.width = `${canvasWide(Math.max(...[...BEDS, ...sites.keys()].map((id) => place.dragonAt(id).tall)))}px`; // as large as it is anywhere here: it stays the same when it walks
            point();
            hangPrices();
        }
        /** How wide what the dragon says is in one line, px. */
        function wordsWide() {
            says.style.width = 'max-content';
            const width = says.offsetWidth + 1;
            says.style.width = '';
            return width;
        }
        /** The bubble hangs where its tip points at the dragon. */
        function point() {
            const wide = screen.clientWidth, bubble = parseFloat(getComputedStyle(screen).getPropertyValue('--bubble')), site = isSite(here);
            const told = wide > screen.clientHeight && !says.hidden, aside = told && !yard.hidden; // told: only said, in a wide window: no wider than its words, or they hang far from the dragon in the middle of an empty width
            const at = bubbleAt({ wide, high: screen.clientHeight, bubble: told ? Math.min(bubble, wordsWide()) : bubble, aside, dragon: place ? dragonNow() : { x: wide / 2, y: 0, tall: 0 }, box: place?.boxOf(here ?? BEDS[0]) ?? { x: 0, width: wide } });
            screen.classList.toggle('behind', Boolean(place?.rear(here))); // what stands at the back would lie under the bubble
            if (place) screen.style.setProperty('--under', `${place.dragonAt(here).y + UNDER}px`);
            for (const [id, button] of sites) button.classList.toggle('quiet', (site || Boolean(place?.rear(here))) && id !== here); // the dragon stands before its sign
            yard.classList.toggle('front', place?.behind() === false);
            screen.classList.toggle('beside', Boolean(at.side));
            screen.classList.toggle('beside-left', at.side === 'left');
            screen.style.setProperty('--bubble-left', `${at.left}px`);
            screen.style.setProperty('--bubble-wide', `${at.width}px`);
            screen.style.setProperty(at.side ? '--mouth' : '--tail', `${at.side ? at.mouth : at.tail}px`);
            says.style.top = '';
            if (place && !says.hidden && !at.side && !place.rear(here)) { const { y, tall } = dragonNow(); const hidden = BEDS.map((id) => place.boxOf(id)).filter((bed) => bed.x < at.left + at.width && bed.x + bed.width > at.left); says.style.top = `${loweredTo(says.offsetTop, y - MOUTH[1] * tall, says.offsetHeight, hidden)}px`; }
            says.classList.toggle('above', Boolean(at.side) && at.mouth > says.offsetTop + says.offsetHeight); // one short line ends higher than the mouth: its tip points down to it
            balloon.again();
        }
        async function goTo(id) {
            if (here === id) return;
            const from = here;
            here = id;
            point();
            if (!place) live?.action('happy');
            await place?.go(from, id, { heads: (way) => live?.set({ way }), went: (far, leaps) => live?.went(far, leaps) });
        }
        function say(text) { says.textContent = heldNumbers(text); says.hidden = false; seeds.hidden = true; ask.close(); point(); live?.action('talk', { seconds: 1.6 }); }
        const quiet = () => { says.hidden = seeds.hidden = true; ask.close(); point(); };

        async function tapped(id) {
            hand.stop();
            if (chosen === id && (ask.at() === id || !seeds.hidden)) return;
            chosen = id;
            quiet();
            await goTo(id);
            if (chosen === id && !over) open(id);
        }
        /** Somebody touches the well: it goes to the bed that is thirsty, where water is drawn first. */
        function toWell() {
            const [dry] = thirsty(farm, now());
            if (dry) return tapped(dry);
            hand.stop();
            chosen = null;
            say(FARM.well);
        }
        const inBasket = () => Promise.all([load('food', START_FOOD), load('treats', {})]);
        async function tellBasket() {
            hand.stop();
            chosen = null;
            const [food, treats] = await inBasket();
            if (chosen === null && !over) say(basketLine(food, treats));
        }
        async function fillBasket() {
            const [food, treats] = await inBasket();
            if (!over) place?.fill(food, mostFirst(treats));
        }
        /** What there is to do at this bed. */
        async function open(id) {
            if (isSite(id)) { chosen = id; if (!farm.built.includes(id) && Object.keys(lacks(id, purse)).length) return say(lackLine(id, purse)); quiet(); return ask.open(id); }
            const { wants, left } = bedAt(farm, id, now());
            chosen = id;
            if (!wants) return say(growsLine(left));
            if (wants === 'harvest') {
                const [food, treats] = await inBasket();
                if (chosen !== id || over) return;
                if (!hasRoom(farm.beds[id].crop, { food, treats })) return say(FARM.full);
            }
            quiet();
            if (wants === 'water' && !farm.water) return fetchWater(id);
            if (wants === 'sow' && !crops.has(id)) return offerSeeds(id);
            ask.open(id);
        }
        /** Nothing is watered before water has been drawn from the well, for as many beds as are thirsty; that is a sum of its own. */
        async function fetchWater(id) {
            if (drawing) return;
            drawing = true;
            const beds = await openWell({ friend, grade, thirsty: thirsty(farm, now()).length }).finally(() => { drawing = false; });
            if (over) return;
            if (!beds) { chosen = null; return say(FARM.wants.water); }
            farm = fetched(farm, beds);
            update('farm', null, (all) => ({ ...fetched(validFarm(all, now()), beds), seen: farm.seen })).catch((error) => console.warn(error));
            learned(now());
            emit('farm:water');
            open(id);
        }
        function offerSeeds(id) {
            const row = element('div', 'farm-seed-row');
            const fill = () => row.replaceChildren(...SEED_PAGES[seedPage].map((crop) => {
                const { name, fruit, sign = fruit } = CROPS[crop], choice = element('button', 'farm-choice');
                choice.type = 'button';
                choice.append(thingPicture(sign), element('span', '', name));
                choice.addEventListener('click', () => { crops.set(id, crop); seeds.hidden = true; ask.open(id); });
                return choice;
            }));
            const asks = element('p', 'clear-question');
            asks.append(element('span', '', FARM.seeds));
            seeds.replaceChildren(asks, row); // not those of the bed before
            const corners = cornersOf(seeds, turn);
            function turn(forward) {
                const next = seedPage + (forward ? 1 : -1);
                if (SEED_PAGES[next]) turnPage(row, forward, () => { seedPage = next; fill(); corners(seedPage, SEED_PAGES.length); });
            }
            fill();
            corners(seedPage, SEED_PAGES.length);
            seeds.hidden = false;
        }
        /** The answer was right: what the bed wanted is done. */
        async function doWork(id) {
            if (isSite(id)) { learned(now()); return farm.built.includes(id) ? live?.action('happy') : raise(id); }
            const { wants } = bedAt(farm, id, now()), crop = farm.beds[id]?.crop ?? crops.get(id), at = now(), box = boxOf(id), away = comesAway(farm, id);
            farm = work(farm, id, at, crop);
            crops.delete(id);
            live?.action('happy');
            update('farm', null, (all) => ({ ...work(validFarm(all, at), id, at, crop), seen: farm.seen })).catch((error) => console.warn(error));
            learned(at);
            if (wants === 'clear') {
                if (away) { store((materials) => gather(materials, away)); emit('clear:away'); }
                for (const [kind, many] of Object.entries(away ?? {})) showWork(screen, 'harvest', box, { art: `things/material-${kind}`, many, to: basket() });
                show(id);
                return;
            }
            if (wants !== 'harvest') { if (place && wants !== 'weed') place.pour(id, wants); else showWork(screen, wants, box); show(id); return; }
            emit('farm:harvest');
            const gives = yieldOf(crop, farm.built);
            const kept = gives.berries ? update('food', START_FOOD, (food) => harvested(crop, { food }, farm.built).food) : gives.treat ? update('treats', {}, (treats) => harvested(crop, { treats }, farm.built).treats)
                : store((materials) => harvested(crop, { materials }, farm.built).materials);
            Promise.all([kept, showWork(screen, 'harvest', box, { art: CROPS[crop].fruit, many: gives.berries ?? gives.many, to: basket() })]).then(fillBasket).catch((error) => console.warn(error)); // it is seen there when it has flown in
            show(id);
        }
        const basket = () => place?.basket() ?? { x: screen.clientWidth - 40, y: screen.clientHeight - 40 };
        function learned(at) { if (friend) keeper.learned(friend.id, 'task', at).catch((error) => console.warn(error)); else { earnStars('task'); emit('task:solved', { friendId: null }); } }
        /** The purse changes, here and in the store. */
        function store(change) {
            purse = change(purse);
            showSites();
            lay();
            return update('materials', null, change).catch((error) => console.warn(error));
        }
        /** The answer was right, and all that is needed is there: it is built. First the thing is kept, then it is paid: whoever goes in between loses nothing. */
        async function raise(id) {
            const { price } = BUILDS[id], from = basket(), { x, y, width, height } = boxOf(id), to = { x: x + width / 2, y: y + height / 2 };
            farm = build(farm, id, purse);
            raised = id;
            emit('farm:built');
            purse = spend(purse, price);
            live?.action('happy');
            for (const [kind, many] of Object.entries(price)) showWork(screen, 'harvest', { x: from.x - 30, y: from.y - 20, width: 60, height: 40 }, { art: `things/material-${kind}`, many, to });
            showSites(id);
            await update('farm', null, (all) => ({ ...validFarm(all, now()), built: farm.built, seen: farm.seen })).catch((error) => console.warn(error));
            update('materials', null, (materials) => spend(materials, price)).catch((error) => console.warn(error));
        }
        function boxOf(id) { const box = (buttons.get(id) ?? sites.get(id)).getBoundingClientRect(), all = screen.getBoundingClientRect(); return { x: box.x - all.x, y: box.y - all.y, width: box.width, height: box.height }; }
        /** To the next bed that wants something: the dragon says what is the matter there. */
        async function goOn(from) {
            const next = nextBed(farm, now(), from);
            chosen = null;
            quiet();
            if (!next) return say(growsLine(soonest(farm, now())));
            await goTo(next);
            if (!chosen && !over) say(FARM.wants[bedAt(farm, next, now()).wants] ?? '');
        }

        /** The dragon paints the place along with itself; where none could be mounted the place goes on alone. */
        function alone() {
            spot.append(element('canvas'));
            loop = createLoop((at) => { place?.painted(at); return place?.moves() ? QUICK_MS : STILL_MS; }, () => topScreenLately() !== screen);
            loop.start();
        }
        const goFlat = () => { place = null; shown.clear(); screen.classList.remove('deep'); spot.style.width = ''; for (const button of buttons.values()) button.style.cssText = ''; for (const button of sites.values()) button.style.cssText = ''; show(); showSites(); };
        const ready = createFarmPlace(canvas, { light, lost: goFlat, turned: () => lay(), bees: time !== 'night', rubble: BEDS.flatMap((id) => piecesOn(farm, id)).filter(({ state }) => state !== 'gone').map(({ kind }) => kind) }).then((made) => {
            if (over) return made?.leave();
            place = made;
            screen.classList.toggle('deep', Boolean(place));
            if (place) { shown.clear(); for (const button of buttons.values()) button.replaceChildren(); } // it came late: the clock has had the beds drawn flat meanwhile
            show();
            showSites();
            lay();
            place?.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
            place?.painted();
            return fillBasket().catch((error) => console.warn(error));
        }).catch((error) => { console.warn(error); goFlat(); });
        here = nextBed(farm, now()) ?? BEDS[0];
        try { live = mountDragon(spot, helps, { mood: 'happy', growth: helps.growth, ground: true, look: 'child', above: () => place?.seenFrom(), place: { name: 'meadow', much: light.thrown }, onPaint: (at) => { place?.painted(at); return place?.moves() ? 0 : QUICK_MS; } }); } catch (error) { console.warn(error); }
        if (!live) alone();
        appear(screen, ready).then(() => { if (!over) goOn(null); });

        const watcher = new ResizeObserver(() => lay()), clock = setInterval(() => show(), LOOK_AGAIN);
        watcher.observe(screen);
        says.addEventListener('click', () => { if (isSite(here) && nextBed(farm, now())) goOn(here); else if (!isSite(here) && bedAt(farm, here, now()).wants) tapped(here); else says.hidden = true; });
        if (!Object.keys(farm.beds).length) hand.show(() => { const box = buttons.get(here).getBoundingClientRect(); return ask.at() || !seeds.hidden ? null : { points: [[box.x + box.width / 2, box.y + box.height * 0.6]], taps: true }; });
        back.addEventListener('click', () => {
            over = true;
            clearInterval(clock);
            watcher.disconnect();
            hand.stop();
            loop?.stop();
            ask.drop();
            live?.destroy();
            place?.leave();
            screen.remove();
            done();
        });
    });
}
