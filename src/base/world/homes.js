// Who lives in a cavern: each dragon at its place in the painted world, and over it, on the page, what is tapped and what it needs.
import { dragonImage, stillPainted } from '../../dragons/canvas.js';
import { carryBerries, isOn } from '../carry.js';
import { element } from '../dom.js';
import { thingSvg } from '../things.js';
import { SIGNS } from '../../data/base.js';
import { INSIDE } from './flight.js';
import { bowOf, restingAt, thingsIn } from './room.js';
import { fitWords } from './bubbles.js';

const SHARP = 280; // px: a still dragon is painted no larger
const FIGURE = 0.8; // how much of its picture a dragon fills
const LEAST = 48, EDGE = 10, NEAR = 18; // px: what can be tapped, what stays free under the things, and how near to a dragon a berry still means it

/** -> { live(list, things), place(), placeOf(id), bowOf(id), buttonOf(id) } */
export function createHomes({ node, stage, world, onPick, onThing }) {
    const spots = stage.homes;
    const all = element('div', 'world-homes'), row = element('div', 'world-wishes world-things');
    node.append(all, row);
    const homes = new Map(); // friend id -> { button, need, spot, shown, picture }
    let turn = 0;

    function buttonOf(id) {
        const button = element('button', 'world-home'), need = element('span', 'base-need'), blanket = element('span', 'base-blanket');
        button.type = 'button';
        blanket.innerHTML = thingSvg('blanket');
        button.append(blanket, need);
        button.addEventListener('click', () => onPick(id));
        all.append(button);
        return { button, need, spot: 0, shown: '', picture: null };
    }

    function thingOf({ id, state }) {
        const button = element('button', `world-wish world-thing-${id}`);
        button.type = 'button';
        button.innerHTML = thingSvg(id, state);
        button.append(element('span', '', SIGNS[id]));
        if (id === 'basket') {
            const at = (x, y) => [...homes].find(([, one]) => isOn(one.button, x, y, NEAR))?.[0] ?? null;
            carryBerries(button, { screen: node, canCarry: () => state.food > 0, at, give: (who, from) => onThing(id, button, { who, from }) });
        }
        button.addEventListener('click', () => onThing(id, button));
        return button;
    }

    function place() {
        for (const { button, spot } of homes.values()) {
            const { x, y, height } = stage.seen(spots[spot], INSIDE), size = Math.max(LEAST, height * 0.95);
            button.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
        }
        fitWords(row);
        row.style.top = `${node.clientHeight - row.offsetHeight - EDGE}px`;
        stage.lay(row.children, INSIDE);
    }

    // Their pictures one after the other: all at once would hold the page up.
    async function paint(mine) {
        for (const one of homes.values()) {
            const { friend, look, key } = one.now;
            if (one.shown === key || one.now.gone) continue;
            const size = Math.min(SHARP, Math.ceil(stage.seen(spots[one.spot], INSIDE).height / FIGURE)), picture = dragonImage(friend, size, { ...look, growth: friend.growth, fed: friend.fed });
            await stillPainted(picture);
            if (mine !== turn) return;
            one.shown = key;
            one.picture = picture;
            show();
            await new Promise((next) => { setTimeout(next, 0); });
        }
    }
    const show = () => stage.live([...homes].filter(([, one]) => one.picture && !one.now.gone).map(([id, one]) => ({ id, home: spots[one.spot], picture: one.picture })));

    return {
        /**
         * list: [{ friend, look: { mood, pose }, label (for screen readers), needs: ids of things.js over its head, resting, asleep, gone (away exploring) }], six at most,
         * each keeps its place in the list; things: [{ id, state }], as in things.js
         */
        live(list, things) {
            turn += 1;
            for (const [id, one] of homes) if (!list.some(({ friend }) => friend.id === id)) { one.button.remove(); homes.delete(id); }
            for (const [index, one] of list.entries()) {
                const { friend, label, needs, resting, asleep, gone } = one, home = homes.get(friend.id) ?? buttonOf(friend.id);
                const look = { ...one.look, pose: spots[index].nest && one.look.pose === 'stand' ? 'sit' : one.look.pose }; // nobody stands in a nest
                homes.set(friend.id, home);
                if (home.spot !== index) home.shown = '';
                Object.assign(home, { spot: index, now: { ...one, look, key: `${look.mood}/${look.pose}/${friend.growth}/${friend.fed}` } });
                home.button.setAttribute('aria-label', label);
                home.button.classList.toggle('base-asleep', asleep);
                home.button.classList.toggle('base-resting-dragon', resting);
                home.button.classList.toggle('base-gone', gone);
                home.need.innerHTML = needs.map((id) => thingSvg(id)).join('');
                home.need.hidden = !needs.length;
            }
            row.replaceChildren(...things.map(thingOf));
            show();
            if (node.classList.contains('world-inside')) place();
            paint(turn).catch((error) => console.warn(error));
        },
        place,
        placeOf: (id) => (homes.has(id) ? spots[homes.get(id).spot] : null),
        /** How far aside it goes on its way to the front, round those who are there. */
        bowOf(id) {
            if (!homes.has(id)) return 0;
            const others = [...homes].filter(([other, one]) => other !== id && !one.now.gone).flatMap(([, one]) => restingAt(spots[one.spot], one.now.look.pose));
            return bowOf(spots[homes.get(id).spot], world.flight.front, [...others, ...thingsIn(world)]);
        },
        buttonOf: (id) => homes.get(id)?.button,
    };
}
