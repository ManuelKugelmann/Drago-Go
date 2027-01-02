// Who lives in a cavern: each dragon at its place in the painted world, and over it, on the page, what is tapped and what it needs.
import { calm } from '../../calm.js';
import { dragonImage, soonestStill, stillPainted } from '../../dragons/canvas.js';
import { createLively } from '../../dragons/lively.js';
import { carryBerries, isOn } from '../carry.js';
import { element } from '../dom.js';
import { thinksOf } from '../../kit/thinks.js';
import { thingSvg } from '../things.js';
import { SIGNS } from '../../data/base.js';
import { PLAIN_FROM, detail } from '../../fidelity.js';
import { INSIDE } from './flight.js';
import { showSleep } from '../../kit/zzz.js';
import { bedsFirst, bowOf, looksFrom, restingAt, thingsIn } from './room.js';
import { SURROUNDINGS } from '../../data/surroundings.js';
import { fitWords } from './bubbles.js';

const SHARP = 280; // px: a still dragon is painted no larger
const FIGURE = 0.8; // how much of its picture a dragon fills
const SHADE = { from: 0.6, to: 0.86, much: 0.55, less: 3.2, dark: 30, rich: 3 }; // of a nest's rim on who lies in it: shares of the picture's height, how much there is at the rim, how much less for light from the ground, how dark, how much richer in colour than that light
const NEAREST = 300; // px: one that is so high is as near as they get
const LEAST = 48, EDGE = 18, NEAR = 18; // px: what can be tapped, what stays free under the things, and how near to a dragon a berry still means it
const SEEN_STEP = 0.5, BLIND_STEP = 6; // px in which a button follows its dragon: with something to be seen on it, and without. Every step has the page styled anew

/** Who lies in a nest lies in the shade of its rim: darker towards it, so that snout, paw and rim stand apart. picture: canvas with the still dragon; place: of SURROUNDINGS, what the ground there throws back. */
function shadeByRim(picture, { below, gives }) {
    const ctx = picture.getContext('2d'), { width, height } = picture, most = SHADE.much - (gives - 1) * SHADE.less, shade = ctx.createLinearGradient(0, SHADE.from * height, 0, SHADE.to * height);
    for (const [at, much] of [[0, 0], [0.45, 0.3 * most], [1, most]]) shade.addColorStop(at, `rgba(${below.map((one) => Math.round(one ** SHADE.rich * SHADE.dark)).join()},${much})`);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
}

/** level(work): work() is done while the page lies as at rest, however the child has moved the view. -> { live(list, things), place(), follow(), placeOf(id), solidsBut(id), matesOf(id), bowOf(id), buttonOf(id), at(x, y, from) } */
export function createHomes({ node, stage, world, level, onPick, onThing }) {
    const spots = stage.homes;
    const all = element('div', 'world-homes'), row = element('div', 'world-wishes world-things');
    // the things that have a place of their own in the cavern (stands of data/worlds.js) stand there; the others lie in a row before the child
    const placed = element('div', 'world-homes world-placed');
    node.append(all, placed, row);
    const homes = new Map(), lively = createLively(inSight); // friend id -> { button, need, spot, shown, picture }
    let turn = 0;

    function buttonOf(id) {
        const button = element('button', 'world-home unpainted'), need = element('span', 'base-need');
        button.type = 'button';
        button.append(need);
        button.addEventListener('click', () => onPick(id));
        all.append(button);
        return { button, need, spot: 0, shown: '', picture: null };
    }

    function thingOf({ id, state, name, key = id }) {
        const button = element('button', `world-wish world-thing-${id}`);
        button.type = 'button';
        button.innerHTML = thingSvg(id, state);
        button.append(element('span', '', name ?? SIGNS[id]));
        if (id === 'basket') {
            const at = (x, y) => [...homes].find(([, one]) => isOn(one.button, x, y, NEAR))?.[0] ?? null;
            button.addEventListener('pointerdown', (event) => { if (state.food > 0) event.stopPropagation(); }); // a berry is taken out, the view stays
            carryBerries(button, { screen: node, canCarry: () => state.food > 0, at, give: (who, from) => onThing(id, button, { who, from }) });
        }
        button.addEventListener('click', () => onThing(key, button));
        return button;
    }

    /** A thing at its place needs no word: what it is one sees. */
    function placedOf(thing) {
        const button = thingOf(thing), word = button.lastElementChild;
        button.classList.replace('world-wish', 'world-place');
        button.dataset.thing = thing.key ?? thing.id;
        button.classList.toggle('is-behind', Boolean(world.stands[button.dataset.thing]?.behind));
        button.setAttribute('aria-label', word.textContent);
        word.remove();
        return button;
    }

    function place() {
        for (const [id, { button, spot }] of homes) {
            const { x, y, height } = stage.seen(spots[spot], INSIDE), size = Math.max(LEAST, height * 0.95);
            button.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--zzz:${Math.max(11, Math.min(20, size * 0.13))}px`; // letters over a sleeper far away are smaller, as it is
            Object.assign(homes.get(id), { rest: { x, y }, off: '' });
        }
        const feet = new Map();
        for (const button of placed.children) {
            const spot = stage.stands[button.dataset.thing], { x, y, height } = stage.seen(spot, INSIDE), svg = button.querySelector('svg'), { y: over, width, height: high } = svg.viewBox.baseVal;
            const tall = height * (high / -over), wide = tall * (width / high); // what is drawn below the foot hangs under it
            svg.style.cssText = `width:${wide}px;height:${tall}px`;
            button.style.cssText = `left:${x}px;top:${y}px;padding:${Math.max(0, LEAST - tall) / 2}px ${Math.max(0, LEAST - wide) / 2}px`;
            button.style.setProperty('--foot', `${(tall * -over) / high + Math.max(0, LEAST - tall) / 2}px`);
            feet.set(button, spot);
        }
        level(() => {
            fitWords(row);
            row.style.top = `${node.clientHeight - row.offsetHeight - EDGE}px`;
            stage.lay([...placed.children, ...row.children], INSIDE, feet);
        });
    }

    /** What lies over the dragons goes along when somebody leans. Where nothing is seen over a dragon only a finger looks for it, and larger steps do. */
    function follow() {
        all.classList.toggle('still', detail('scene') >= PLAIN_FROM);
        for (const one of homes.values()) {
            if (!one.rest) continue;
            const { x, y } = stage.seen(spots[one.spot], null), step = one.now.needs.length || one.now.asleep || document.activeElement === one.button ? SEEN_STEP : BLIND_STEP;
            const by = [x - one.rest.x, y - one.rest.y].map((px) => Math.round(px / step) * step);
            const off = `calc(-50% + ${by[0]}px) calc(-94% + ${by[1]}px)`; // from the middle of its feet, as in world.css
            if (off !== one.off) one.button.style.translate = one.off = off;
        }
    }

    /** Whether who lives there is in the window. */
    function inSight(id) {
        const one = homes.get(id);
        if (!one?.rest || stage.hides(id)) return false;
        const { x, y, height } = stage.seen(spots[one.spot], null);
        return x > -height && x < node.clientWidth + height && y > 0 && y < node.clientHeight + height;
    }
    const highOf = ({ spot }) => stage.seen(spots[spot], INSIDE).height / FIGURE; // px of its picture
    const looksNow = ({ friend, look }) => ({ ...look, growth: friend.growth, fed: friend.fed, place: stage.place, sun: stage.sun });
    const shadedIn = ({ spot }) => (spots[spot].nest ? (shown) => shadeByRim(shown, SURROUNDINGS[stage.place.name] ?? { below: [1, 1, 1], gives: 1 }) : null);
    const enliven = () => lively.show([...homes].filter(([, one]) => !one.now.gone).map(([id, one]) => {
        const high = Math.ceil(highOf(one));
        return { id, dragon: one.now.friend, size: high, options: looksNow(one.now), key: `${one.now.key}/${high}/${one.spot}`, near: Math.min(1, high / NEAREST), asleep: one.now.asleep, ready: () => one.itself, after: shadedIn(one) }; // its body is made for its still picture first, and is there then
    }));

    // Their pictures one after the other: all at once would hold the page up.
    async function paint(mine) {
        for (const one of homes.values()) {
            const { friend, key } = one.now;
            if (one.shown === key || one.now.gone) continue;
            const picture = dragonImage(friend, Math.min(SHARP, Math.ceil(highOf(one))), { ...looksNow(one.now), broad: true }), shaded = shadedIn(one);
            one.itself = false;
            stillPainted(picture).finally(() => { one.itself = true; });
            const first = await soonestStill(picture);
            const seen = (shown) => {
                shaded?.(shown);
                one.picture = shown;
                show();
            };
            if (mine !== turn) return;
            one.shown = key;
            one.button.classList.remove('unpainted');
            seen(first);
            if (first !== picture) stillPainted(picture).then(() => { if (one.shown === key && homes.get(friend.id) === one) seen(picture); });
            await new Promise((next) => { setTimeout(next, 0); });
        }
    }
    const show = () => stage.live([...homes].filter(([, one]) => one.picture && !one.now.gone).map(([id, one]) => ({ id, home: spots[one.spot], picture: one.picture, lies: one.now.look.pose === 'lie' })));

    return {
        /**
         * list: [{ friend, look: { mood, pose }, label (for screen readers), needs: what it needs (data/condition.js) over its head, resting, asleep, gone (away exploring) }], six at most,
         * each keeps its place in the list, but who lies down does so in a nest as long as one is free; things: [{ id, state, name: its word, if not that of SIGNS, key: what onThing() is told, if not the id }], as in things.js
         */
        live(list, things) {
            turn += 1;
            for (const [id, one] of homes) if (!list.some(({ friend }) => friend.id === id)) { one.button.remove(); homes.delete(id); }
            for (const [index, one] of bedsFirst(list, spots)) {
                const { friend, label, needs, asleep, gone } = one, home = homes.get(friend.id) ?? buttonOf(friend.id);
                const look = { ...one.look, pose: spots[index].nest && one.look.pose === 'stand' ? 'sit' : one.look.pose }; // nobody stands in a nest
                homes.set(friend.id, home);
                if (home.spot !== index) home.shown = '';
                Object.assign(home, { spot: index, now: { ...one, look, key: `${look.mood}/${look.pose}/${friend.growth}/${friend.fed}/${friend.ribbon ?? ''}` } });
                home.button.setAttribute('aria-label', label);
                home.button.classList.toggle('base-asleep', asleep);
                home.button.classList.toggle('lies', look.pose === 'lie');
                home.button.classList.toggle('on-floor', asleep && !spots[index].nest);
                showSleep(home.button, asleep && !gone, looksFrom(spots[index]) === 'left');
                home.button.classList.toggle('base-gone', gone);
                home.need.innerHTML = thinksOf(needs);
                home.need.hidden = !needs.length;
            }
            const own = ({ id, key = id }) => stage.stands[key];
            placed.replaceChildren(...things.filter(own).map((thing) => placedOf(thing)));
            row.replaceChildren(...things.filter((thing) => !own(thing)).map(thingOf));
            show();
            if (node.classList.contains('world-inside')) place();
            enliven();
            paint(turn).catch((error) => { console.warn(error); for (const one of homes.values()) one.button.classList.remove('unpainted'); });
        },
        /** Before the picture of the cavern is drawn: those who are awake move. */
        stir(now) { if (!calm()) stage.alive(lively.pictureOf, lively.round(now)); },
        leave: lively.leave,
        place,
        follow,
        placeOf: (id) => (homes.has(id) ? spots[homes.get(id).spot] : null),
        /** Those who are there, all but one. */
        solidsBut: (id) => [...homes].filter(([other, one]) => other !== id && !one.now.gone).flatMap(([, one]) => restingAt(spots[one.spot], one.now.look.pose)),
        /** The others that stand on the ground: { at, tall } each. */
        matesOf: (id) => [...homes].filter(([other, one]) => other !== id && !one.now.gone && !spots[one.spot].nest).map(([, one]) => spots[one.spot]),
        /** How far aside it goes on its way to the front, round those who are there. */
        bowOf(id, more = [], from = spots[homes.get(id)?.spot]) {
            if (!homes.has(id)) return 0;
            return bowOf(from, world.flight.front, [...this.solidsBut(id), ...more, ...thingsIn(world)]);
        },
        buttonOf: (id) => homes.get(id)?.button,
        /** Who is there at that place of the window (px), seen from `from` (flight.js), or null; the nearest one first. */
        at(x, y, from) {
            const meant = [...homes].filter(([, one]) => one.picture && !one.now.gone).map(([id, one]) => ({ id, away: -spots[one.spot].at[2], ...stage.seen(spots[one.spot], from) }))
                .filter((one) => Math.abs(x - one.x) < Math.max(LEAST, one.height) / 2 && y < one.y + NEAR / 2 && y > one.y - Math.max(LEAST, one.height));
            return meant.sort((a, b) => a.away - b.away)[0]?.id ?? null;
        },
    };
}
