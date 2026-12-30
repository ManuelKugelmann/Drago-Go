// The egg in the nests: it lies on embers in one of them, a dragon that is awake comes to it and asks about stones, and for every right answer an ember goes out of a crystal into the egg.
// How it looks: src/hatch/; its rules: src/care/egg.js; what is stored is up to the caller (base.js). It stands in for the rubble (clearing.js) and answers to the same calls.
import { createAsk } from '../../clear/ask.js';
import { createPurse } from '../../clear/purse.js';
import { DARKEST, EGG_PLACE, EGG_TEXT } from '../../data/egg.js';
import { gift, opening, rocking, stirring, swelling } from '../../hatch/motion.js';
import { FIGURE, INNER, TALLER, VIEW, createShell } from '../../hatch/shell.js';
import { upright } from '../../space/solids.js';
import { calm } from '../../calm.js';
import { pause, toRead } from '../../pause.js';
import { element } from '../dom.js';
import { createDigger } from './digger.js';
import { INSIDE } from './flight.js';
import { createHatchling } from './hatchling.js';
import { METRE } from './room.js';

const ID = 'egg', LEAST = 64, STEP = 6; // px: what a finger finds; in such steps the button follows when somebody leans
const SHAPE = 0.77, IN_NEST = 0.7, CRYSTAL = 0.5; // the egg's width by its height, its height by that of a grown dragon that fits into the nest; how high the crystal, in metres
const BEFORE_RIM = 0.2; // units: so much nearer than the egg is what lies before the rim of the nest
const MIST = { from: 0.8, goes: 1.8 }; // how thick the void lies round an egg that has lost nothing yet but is not warm; seconds in which it draws back

/**
 * node, stage, homes, name, head, watch(home or null): the camera comes near or goes back, who, grade, materials: as in clearing.js; who is null when all sleep: then the egg is only looked at, and onQuiet() says so. land: the category its shell shows; dragon: who is in it.
 * warmth(): of care/egg.js, now. question(): a question about stones as createAsk wants it. give(): the child was right -> { materials }, stored already. missed(): it was wrong.
 * onPlay(): the child wants to win embers in the game. onHatched(at): the hatchling is out and at rest there.
 */
export function createEgg({ node, stage, homes, name, head, watch, who, grade, materials, land, dragon, warmth, question, give, missed, onPlay, onQuiet, onHatched }) {
    const holder = element('div', 'world-homes world-rubble'), button = element('button', 'world-home world-piece world-egg'), nest = stage.brood, high = IN_NEST * nest.tall, spot = { at: nest.at, width: high * SHAPE };
    const [asks, gives, lands] = ['asks', 'gives', 'lands'].map((what) => stage.pieceIn(EGG_PLACE[what], 1, 1).at); // on the ground
    button.type = 'button';
    button.setAttribute('aria-label', EGG_TEXT.name);
    button.addEventListener('click', () => pick());
    holder.append(button);
    node.append(holder);
    const purse = createPurse({ host: node, sign: name });
    let have = materials, shell = null, digger = null, hatchling = null, over = false, wanted = false, told = false, news = null, rest = null, off = '';
    let gave = -99, mistFrom = 0, mistGone = -99, opened = null, near = false, painted = '', dark = 0;
    const now = () => performance.now() / 1000, state = () => warmth() ?? { embers: 0, step: 0, glow: 0, missing: 1, lost: 0 };
    purse.show(have);
    mistFrom = state().missing ? Math.min(1, MIST.from + 0.1 * state().lost) : 0;
    dark = Math.min(1, state().lost / DARKEST);
    createShell(land, { seed: dragon.seed }).then((made) => { if (over) made.drop(); else { shell = made; place(); } }).catch((error) => console.warn(error));

    const ask = createAsk({
        host: node, subject: who?.friend.subject ?? 'maths', grade, own: question,
        async onAnswer(_, right) {
            if (!right) { digger?.think(); missed(); return; }
            digger?.leap();
            const before = state().step, given = await give();
            if (over) return;
            have = given.materials;
            purse.show(have);
            gave = now();
            if (mistFrom && mistGone < 0) mistGone = now();
            if (state().step > before && state().missing) news = EGG_TEXT.steps[state().step];
        },
        done: () => again(),
    });
    /** Where the dragon is that asks; the egg beside it stays in sight. */
    const beside = () => { const egg = place.box(), half = (egg.height * SHAPE) / 2, { x, y, height } = digger?.box() ?? egg; return { x, y, height: Math.max(height, y - egg.y + egg.height), keep: [egg.x - half, egg.x + half] }; };
    const offer = (text, ways = []) => ask.offer(text, ways, { ...beside(), top: head() });

    function come() {
        if (digger) return digger;
        const home = homes.placeOf(who.friend.id);
        digger = createDigger({ node, stage, friend: who.friend, look: who.look, from: home });
        if (digger && home) stage.hide(who.friend.id);
        return digger;
    }
    async function pick() {
        if (wanted || opened !== null) return;
        if (!who) { onQuiet(); return; }
        wanted = true;
        if (state().lost && !told) { told = true; news = EGG_TEXT.lost; }
        await come()?.goAt(asks, asks[0] > spot.at[0] ? 1 : -1);
        if (wanted && !over) again();
    }
    function again() {
        if (!wanted || over) return;
        if (news) { offer(news); pause(node, toRead(news), again); news = null; return; } // a new crack is looked at first
        if (!state().missing) { hatch(); return; }
        if (have.crystal >= 1) { ask.open(ID); ask.place(beside(), head()); return; }
        offer(EGG_TEXT.none, [{ text: EGG_TEXT.game, act: () => { rests(); onPlay(); } }, { text: EGG_TEXT.later, act: rests }]);
    }
    function hatch() {
        if (opened !== null) return;
        ask.close();
        opened = now();
        button.hidden = true;
        mistGone = mistGone < 0 ? now() : mistGone;
        hatchling = createHatchling({ node, stage, dragon });
        near = true;
        watch(nest);
    }
    function rests() {
        wanted = false;
        ask.close();
        digger?.drop();
        if (digger) stage.hide(null);
        digger = null;
    }

    function place() {
        rest = place.box();
        const width = Math.max(LEAST, rest.height * SHAPE * 1.2), tall = Math.max(LEAST, rest.height * 1.1);
        button.style.cssText = `left:${rest.x - width / 2}px;top:${rest.y - tall}px;width:${width}px;height:${tall}px;translate:none;border-radius:46%`;
        off = '';
        if (ask.at() !== null) ask.place(beside(), head());
    }
    place.box = () => { const { x, y, height } = stage.seen({ at: spot.at, tall: high }, INSIDE); return { x, y, height }; };

    /** The picture of the egg stands with the egg's foot at its place. */
    const stands = (key, picture, nearer) => stage.stand(key, picture, { at: [spot.at[0], spot.at[1], spot.at[2] + nearer], width: (VIEW.wide / VIEW.egg) * high, height: (VIEW.high / VIEW.egg) * high, below: 1 - VIEW.foot[1] / VIEW.high, live: true });
    function paint(ms) {
        digger?.paint(ms);
        if (!shell) return;
        const seconds = ms / 1000, { glow, step } = state(), open = opened === null ? null : opening(seconds - opened), since = seconds - gave;
        const mist = mistGone > 0 ? mistFrom * Math.max(0, 1 - (seconds - mistGone) / MIST.goes) : mistFrom;
        const lies = calm() ? 0 : seconds, look = { warmth: glow, step, open, since: open ? seconds - opened : 0, mist, dark: mistFrom ? (dark * mist) / mistFrom : 0, light: Math.max(open?.light ?? 0, swelling(since - 0.8)), turn: open ? open.turn : rocking(lies, glow) + stirring(since - 0.8) };
        const child = open?.holed ? hatchling.picture() : null, floor = child && hatchling.floor();
        if (child && !open.out) look.who = { picture: child, floor, up: open.up, push: open.push };
        if (open?.out > 0) {
            hatchling.turn();
            if (near) { near = false; watch(null); }
            const from = spot.at[1] + INNER * high, tall = (TALLER * high + (METRE - TALLER * high) * open.out) / FIGURE, [x, , z] = spot.at.map((value, i) => value + (lands[i] - value) * open.out);
            if (child) stage.stand('hatchling', child, { at: [x, from + (lands[1] - from) * open.out + open.high * high, z + 0.05], width: (tall * child.width) / child.height, height: tall, below: 1 - floor, live: true, shade: open.out === 1 });
        }
        if (open?.out === 1) hatchling.greet();
        const key = calm() && !open ? JSON.stringify(look) : null;
        if (key === null || key !== painted) { shell.paint(look, lies); painted = key; stands('egg-back', shell.back, 0); if (mist) stands('egg-front', shell.front, BEFORE_RIM); else stage.away('egg-front'); }

        // the crystal that is laid beside it, and the ember on its way
        const { on, glow: light } = shell.crystal, way = gift(since), by = gives, size = CRYSTAL * METRE, wide = (one) => (size * one.width) / one.height;
        if (ask.at() === ID || way) stage.stand('egg-crystal', on, { at: by, width: wide(on), height: size, shade: true }); else stage.away('egg-crystal');
        if (ask.at() === ID && !way) stage.stand('egg-ember', light, { at: [by[0], by[1], by[2] + 0.02], width: wide(light), height: size * (0.96 + 0.04 * Math.sin(lies * 2.3)), glow: 1 });
        else if (way) {
            const small = size * 0.5, x = by[0] + (spot.at[0] - by[0]) * way.along, y = by[1] + size * 0.3 + way.up * high + (spot.at[1] + high * 0.35 - by[1] - size * 0.3) * way.along;
            stage.stand('egg-ember', light, { at: [x, y, by[2] + (spot.at[2] + BEFORE_RIM - by[2]) * way.along + 0.05], width: small * way.seen, height: small * way.seen, glow: 1 });
        } else stage.away('egg-ember');
        if (open?.over && opened > 0) { opened = -1e9; onHatched(lands); }
    }

    return {
        show() {},
        place,
        paint,
        follow() {
            if (!rest) return;
            const { x, y } = stage.seen({ at: spot.at, tall: high }, null), next = [x - rest.x, y - rest.y].map((px) => `${Math.round(px / STEP) * STEP}px`).join(' ');
            if (next !== off) button.style.translate = off = next;
        },
        rest: rests,
        asks: () => wanted || (opened !== null && opened > 0),
        come() { pick(); },
        solids: () => [upright(spot.at, (high * SHAPE) / 2, high)],
        first: () => (wanted ? null : button),
        pause(on) { digger?.pause(on); hatchling?.pause(on); },
        drop() {
            over = true;
            rests();
            ask.drop();
            purse.drop();
            hatchling?.drop();
            for (const key of ['egg-back', 'egg-front', 'egg-crystal', 'egg-ember', 'hatchling']) stage.away(key);
            shell?.drop();
            holder.remove();
        },
    };
}
