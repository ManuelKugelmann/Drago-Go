// "Drachenacker": the small farm behind the garden. In the beds the child sows, waters, weeds and harvests together with a dragon; at every work the dragon asks what
// belongs to it (data/nature.js) or something of its own subject. What a bed wants is seen in the bed itself. Rules: care/crops.js; the place: place.js.
import './farm.css';
import { drawFunkel } from '../adventure/funkel.js';
import { artPath } from '../art.js';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { bedAt, comesAway, harvested, hasRoom, nextBed, piecesOn, rained, soonest, validFarm, work } from '../care/crops.js';
import { START_FOOD } from '../care/food.js';
import { gather } from '../care/materials.js';
import { createAsk } from '../clear/ask.js';
import { BEDS, CROPS } from '../data/crops.js';
import { FARM, growsLine } from '../data/farmWords.js';
import { LIGHTS } from '../data/light.js';
import { mountDragon } from '../dragons/canvas.js';
import { letFall } from '../encounter/falling.js';
import { weathered } from '../encounter/light.js';
import { emit } from '../events.js';
import { createHand } from '../games/hand.js';
import { earnStars } from '../garden/earn.js';
import { createKeeper } from '../home/keeper.js';
import { appear } from '../kit/appear.js';
import { createLoop } from '../loop.js';
import { daytime } from '../map/life.js';
import { skyOutside } from '../map/outdoors.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { load, update } from '../storage/storage.js';
import { natureQuestion } from '../tasks/nature.js';
import { showWork } from './effects.js';
import { flatBed } from './flat.js';
import { createFarmPlace } from './place.js';

const SOAK_MS = 600, RAIN_SAID = 2800, OF_THE_WEATHER = 0.25; // until rain has wetted a bed; how long it is said; so many questions are about the weather while it rains
const LOOK_AGAIN = 5000, FUNKEL = 150, STAR_MS = 66, QUICK_MS = 33;
const NAMES = { sow: 'hier säen', water: 'gießen', weed: 'Unkraut zupfen', harvest: 'ernten', clear: 'wegräumen' };

/** friend: the dragon that helps, with its `growth`, or null: then Funkel does; grade: the child's. Resolves when the child goes back. */
export async function openFarm({ friend, grade }) {
    const now = () => Date.now(), [stored, keeper] = await Promise.all([load('farm', null), createKeeper({ load, update, earnStars, emit })]);
    let farm = validFarm(stored, now());

    return new Promise((done) => {
        const screen = element('div', 'farm'), canvas = element('canvas', 'farm-place'), spot = element('div', 'farm-dragon'), beds = element('div', 'farm-beds'), header = element('header', 'farm-header');
        const title = element('h2', 'hanging-sign', FARM.name), back = element('button', 'farm-close secondary', 'Zurück'), says = element('button', 'world-bubble farm-says'), seeds = element('div', 'world-bubble clear-ask farm-seeds');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'farm-title');
        title.id = 'farm-title';
        back.type = says.type = 'button';
        says.setAttribute('aria-live', 'polite');
        header.append(title, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyOutside(), wet = sky.rain > 0, light = weathered(LIGHTS[time], sky);
        lightSigns(screen, time);
        hangLights(screen, { place: light.place, dragon: light.dragon });
        const buttons = new Map(BEDS.map((id) => {
            const button = element('button', 'farm-bed');
            button.type = 'button';
            button.dataset.bed = id;
            button.addEventListener('click', () => tapped(id));
            beds.append(button);
            return [id, button];
        }));
        screen.append(canvas, beds, spot, header, seeds, says);
        seeds.hidden = says.hidden = true;
        document.body.append(screen);

        let place = null, live = null, loop = null, here = null, chosen = null, over = false; // here: the bed the dragon stands at; chosen: the bed that is worked at
        const crops = new Map(), shown = new Map(); // bed -> what is to be sown there; bed -> what is seen there
        const ask = createAsk({
            host: screen, subject: friend?.subject ?? 'maths', grade, own: questionOf,
            onAnswer: (id, right) => { if (right) doWork(id); else live?.action('think'); },
            done: (id) => { const { wants } = bedAt(farm, id, now()); if (wants === 'clear' || (wants && farm.beds[id])) open(id); else goOn(id); },
        });
        const hand = createHand(screen);

        /** The question that belongs to the work a bed wants; null: one of the dragon's subject. */
        function questionOf(id) {
            const { asks } = bedAt(farm, id, now());
            if (!asks) return null;
            const { question, answer, choices, why } = natureQuestion({ work: wet && Math.random() < OF_THE_WEATHER ? 'weather' : asks, grade, random: Math.random, seen: farm.seen }), { seen } = farm;
            update('farm', null, (all) => ({ ...validFarm(all, now()), seen })).catch((error) => console.warn(error));
            return { text: question, answers: choices, right: choices.indexOf(answer), key: question, why };
        }

        const lookOf = (id) => {
            const bed = farm.beds[id], { stage, wants, grown } = bedAt(farm, id, now());
            return { crop: bed?.crop ?? null, stage, wants, grown: Math.round(grown * 12) / 12, dry: !wet && ['sow', 'water', 'clear'].includes(wants), weeds: wants === 'weed', pieces: piecesOn(farm, id) };
        };
        /** The beds as they are now; fresh: the one that has just been worked at. */
        function show(fresh = null) {
            for (const [id, button] of buttons) {
                const look = lookOf(id), key = JSON.stringify(look);
                if (shown.get(id) === key && id !== fresh) continue;
                shown.set(id, key);
                button.setAttribute('aria-label', `${look.crop ? CROPS[look.crop].name : look.stage === 'stones' ? 'Steine' : 'Leeres Beet'}: ${NAMES[look.wants] ?? 'wächst'}`);
                if (place) place.bed(id, look, id === fresh); else button.innerHTML = flatBed(look);
            }
        }
        function lay() {
            if (!place) return;
            for (const [id, button] of buttons) { const { x, y, width, height } = place.boxOf(id); button.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`; }
            place.stand(place.dragonAt(here));
            point();
        }
        /** The bubble hangs as near to the middle as its tip can still point at the dragon. */
        function point() {
            const wide = screen.clientWidth, bubble = Math.min(parseFloat(getComputedStyle(screen).getPropertyValue('--bubble')), wide - 16), at = place ? place.dragonAt(here).x : wide / 2;
            const left = Math.max(8, Math.min(wide - bubble - 8, Math.max(at - bubble + 60, Math.min((wide - bubble) / 2, at - 60))));
            screen.style.setProperty('--bubble-left', `${left}px`);
            screen.style.setProperty('--tail', `${Math.max(18, Math.min(bubble - 32, at - left - 7))}px`);
        }
        async function goTo(id) {
            if (here === id) return;
            here = id;
            point();
            live?.action('happy');
            await place?.hop(place.dragonAt(id));
        }
        function say(text) { says.textContent = text; says.hidden = false; seeds.hidden = true; ask.close(); live?.action('talk', { seconds: 1.6 }); }
        const quiet = () => { says.hidden = seeds.hidden = true; ask.close(); };

        async function tapped(id) {
            hand.stop();
            if (chosen === id && (ask.at() === id || !seeds.hidden)) return;
            chosen = id;
            quiet();
            await goTo(id);
            if (chosen === id && !over) open(id);
        }
        /** What there is to do at this bed. */
        async function open(id) {
            const { wants, left } = bedAt(farm, id, now());
            chosen = id;
            if (!wants) return say(growsLine(left));
            if (wants === 'harvest') {
                const [food, treats] = await Promise.all([load('food', START_FOOD), load('treats', {})]);
                if (chosen !== id || over) return;
                if (!hasRoom(farm.beds[id].crop, { food, treats })) return say(FARM.full);
            }
            quiet();
            if (wants === 'sow' && !crops.has(id)) return offerSeeds(id);
            ask.open(id);
        }
        function offerSeeds(id) {
            const row = element('div', 'farm-seed-row');
            row.append(...Object.entries(CROPS).map(([crop, { name, fruit }]) => {
                const choice = element('button', 'farm-choice');
                choice.type = 'button';
                choice.append(Object.assign(element('img'), { src: artPath(fruit), alt: '' }), element('span', '', name));
                choice.addEventListener('click', () => { crops.set(id, crop); seeds.hidden = true; ask.open(id); });
                return choice;
            }));
            seeds.replaceChildren(element('p', 'clear-question', FARM.seeds), row);
            seeds.hidden = false;
        }
        /** The answer was right: what the bed wanted is done. */
        async function doWork(id) {
            const { wants } = bedAt(farm, id, now()), crop = farm.beds[id]?.crop ?? crops.get(id), at = now(), box = boxOf(id), away = comesAway(farm, id);
            farm = work(farm, id, at, crop);
            crops.delete(id);
            live?.action('happy');
            update('farm', null, (all) => ({ ...work(validFarm(all, at), id, at, crop), seen: farm.seen })).catch((error) => console.warn(error));
            if (friend) keeper.learned(friend.id, 'task', at).catch((error) => console.warn(error)); else { earnStars('task'); emit('task:solved', { friendId: null }); }
            const basket = () => place?.basket() ?? { x: screen.clientWidth - 40, y: screen.clientHeight - 40 };
            if (wants === 'clear') {
                if (away) update('materials', null, (materials) => gather(materials, away));
                for (const [kind, many] of Object.entries(away ?? {})) showWork(screen, 'harvest', box, { art: `things/material-${kind}`, many, to: basket() });
                show(id);
                return;
            }
            if (wants !== 'harvest') { if (place && wants !== 'weed') place.pour(id, wants); else showWork(screen, wants, box); show(id); if (wet) setTimeout(soak, SOAK_MS); return; }
            const { gives } = CROPS[crop];
            if (gives.berries) update('food', START_FOOD, (food) => harvested(crop, { food }).food); else if (gives.treat) update('treats', {}, (treats) => harvested(crop, { treats }).treats);
            else update('materials', null, (materials) => harvested(crop, { materials }).materials);
            showWork(screen, 'harvest', box, { art: CROPS[crop].fruit, many: gives.berries ?? gives.many, to: basket() });
            show(id);
        }
        /** Rain waters every bed that is thirsty. -> whether there was one */
        function soak() {
            const at = now(), before = farm;
            farm = rained(farm, at);
            if (over || farm === before) return false;
            update('farm', null, (all) => ({ ...rained(validFarm(all, at), at), seen: farm.seen })).catch((error) => console.warn(error));
            for (const id of BEDS) if (farm.beds[id] !== before.beds[id]) show(id);
            return true;
        }
        function boxOf(id) { const box = buttons.get(id).getBoundingClientRect(), all = screen.getBoundingClientRect(); return { x: box.x - all.x, y: box.y - all.y, width: box.width, height: box.height }; }
        /** To the next bed that wants something: the dragon says what is the matter there. */
        async function goOn(from) {
            const next = nextBed(farm, now(), from);
            chosen = null;
            quiet();
            if (!next) return say(growsLine(soonest(farm, now())));
            await goTo(next);
            if (!chosen && !over) say(FARM.wants[bedAt(farm, next, now()).wants] ?? '');
        }

        function star() {
            const picture = Object.assign(element('canvas'), { width: FUNKEL * 3, height: FUNKEL * 2 });
            spot.append(picture);
            spot.style.setProperty('--dragon-floor', '80%'); // it hovers a little
            drawFunkel(picture.getContext('2d'), FUNKEL * 1.5, FUNKEL, FUNKEL * 0.48);
            loop = createLoop((at) => { place?.painted(at); return place?.moves() ? QUICK_MS : STAR_MS; }, () => topScreenLately() !== screen);
            loop.start();
        }
        const goFlat = () => { place = null; shown.clear(); screen.classList.remove('deep'); for (const button of buttons.values()) button.style.cssText = ''; show(); };
        const ready = createFarmPlace(canvas, { light, lost: goFlat, rubble: BEDS.flatMap((id) => piecesOn(farm, id)).filter(({ state }) => state !== 'gone').map(({ kind }) => kind) }).then((made) => {
            if (over) return made?.leave();
            place = made;
            screen.classList.toggle('deep', Boolean(place));
            show();
            lay();
            place?.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
            place?.painted();
        }).catch((error) => { console.warn(error); goFlat(); });
        here = nextBed(farm, now()) ?? BEDS[0];
        try { if (friend) live = mountDragon(spot, friend, { mood: 'happy', growth: friend.growth, ground: true, look: 'child', onPaint: (at) => place?.painted(at) }); } catch (error) { console.warn(error); }
        if (!live) star();
        const dry = letFall(canvas, sky, () => topScreenLately() !== screen);
        appear(screen, ready).then(() => {
            if (over) return;
            if (!wet || !soak()) { goOn(null); return; }
            say(FARM.rain);
            setTimeout(() => { if (!over && !chosen) goOn(null); }, RAIN_SAID);
        });

        const watcher = new ResizeObserver(() => lay()), clock = setInterval(() => show(), LOOK_AGAIN);
        watcher.observe(screen);
        says.addEventListener('click', () => { if (here && bedAt(farm, here, now()).wants) tapped(here); else says.hidden = true; });
        if (!Object.keys(farm.beds).length) hand.show(() => { const box = buttons.get(here).getBoundingClientRect(); return ask.at() || !seeds.hidden ? null : { points: [[box.x + box.width / 2, box.y + box.height * 0.6]], taps: true }; });
        back.addEventListener('click', () => {
            over = true;
            dry();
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
