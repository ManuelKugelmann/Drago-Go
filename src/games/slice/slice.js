// "Obstsalat" screen: fruit flies up, the finger draws a cut through what fits the sign. Orders in rules.js, the flight in sim.js, the picture in scene.js.
import { spotAt } from '../spot.js';
import './slice.css';
import { BOWLS, MISSED_LETTERS, NEEDED, createOrders, isWon, missedWords } from './rules.js';
import { advance, beginStroke, createRun, crosses, cut } from './sim.js';
import { dropPictures, fetchPictures } from './pictures.js';
import { createScene, drawScene, fitScene, inSight, lanesFor, nextBowl, roomOn, seenAt, signOf, splash, spotOf, trace, warm } from './scene.js';
import { again, right as cheer } from '../../motion.js';
import { emit } from '../../events.js';
import { answered as counted } from '../counted.js';
import { createLoop } from '../../loop.js';
import { covered } from '../../dragons/painted/canvas.js';
import { closed } from '../../storage/learned.js';
import { lights } from '../../kit/lights.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';
import { goOver } from '../hand.js';
import { zoomOf } from '../zoom.js';

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const TAP_ANGLE = -0.45; // a tap cuts, too: along this line
const MOVED = 7;         // px a finger goes before it cuts; less is a tap
const CHEERS = ['', '', 'Zwei auf einen Schnitt!', 'Drei auf einen Schnitt!', 'Was für ein Schnitt!'];
const ON_BRANCH = 0.24, ROOM = 104; // where on its branch the dragon stands, a share of the width; with less room over it, px, it stands there only at the end

const ON_FLOOR = { on: '.slice:not(.slice-hangs) > .slice-view', y: 0.8, high: 105, part: 0.24, slow: true };

export const options = { strips: true, flies: true, stands: [
    { on: '.slice-room:not([hidden])', x: ON_BRANCH, y: 1, high: 0, part: 0.86 }, // where nothing flies: on the lower branch
    { ...ON_FLOOR, painted: false, x: 0.26 },
    { ...ON_FLOOR, painted: [2048, 1344], x: 0.386 }, // on the stones beside the fire (deep/cave-pantry-wide-behind)
] };

export function start(stage, { friend, grade, random, fresh, say, glad = () => {}, nod = () => {}, watch = () => {}, finish, count, teach = NO_TEACH, fruits = null }) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.createElement('div');
    root.className = 'slice';
    root.innerHTML = `
        <canvas class="slice-view" tabindex="0" aria-label="Obst mit Zahlen und Wörtern. Wisch durch das richtige, oder drücke 1 bis 6: von links gezählt."></canvas>
        <div class="slice-top"><b class="slice-sign sheet"></b></div>`;
    stage.append(root);
    const $ = (selector) => root.querySelector(selector), canvas = $('canvas'), sign = $('.slice-sign');
    const way = lights(BOWLS); // a lamp for every bowl
    way.node.classList.add('slice-bowls');
    count(way.node); // in the bubble's lower edge
    const room = Object.assign(document.createElement('i'), { className: 'slice-room', hidden: true });
    if (calm) { root.classList.add('slice-hangs'); root.append(room); }
    const scene = createScene(canvas), pacer = createPacer(), pace = createDevicePace('slice');
    const run = createRun({ orders: createOrders({ subject: friend.subject, grade, random, fresh, closed: closed() }), grade, random, calm, fruits }); // fruits: the child's own harvest flies along (sim.js: kindsFor)

    function fit() {
        const width = canvas.clientWidth, height = canvas.clientHeight, box = canvas.getBoundingClientRect(), under = $('.slice-top').getBoundingClientRect(), zoom = box.width / width || 1;
        if (!width || !height) return;
        run.lanes = Math.max(lanesFor(width, height), 1 + Math.max(-1, ...run.calm ? [] : run.fruit.map((one) => one.lane)));
        fitScene(scene, { width, height, top: (under.bottom - box.top) / zoom, level: pace.level, ratio: Math.min(RATIOS[pace.level], (window.devicePixelRatio || 1) * zoomOf(canvas)) });
        if (!calm) return;
        const { top, bottom } = roomOn(scene, run, ON_BRANCH);
        room.hidden = bottom - top < ROOM;
        room.style.cssText = `top:${top}px;height:${bottom - top}px`;
    }

    let off = -1; // the bowl a wrong fruit was cut for last
    function hear(note) {
        if (note.kind === 'order') {
            sign.textContent = signOf(run);
            way.now(run.index);
            if (run.index) nextBowl(scene);
            say(run.orders[run.index].ask);
            teach.steps(() => [
                { on: sign, line: ['Hier steht, welches Obst in die Schale soll.', 'Hier steht, was in die Schale soll.'] },
                { line: 'Wisch mit dem Finger durch das richtige Obst.', way: goOver(canvas, [[0.2, 0.66], [0.5, 0.52], [0.82, 0.44]]) },
            ]);
        }
        if (note.kind === 'right') {
            teach.done();
            emit('slice:right');
            if (note.inStroke > 1) say(CHEERS[Math.min(note.inStroke, CHEERS.length - 1)]);
            if (note.full) glad(); else nod();
        }
        if (note.kind === 'wrong') {
            emit('slice:off'); say(note.item.why); again(sign);
            if (off !== run.index) counted(run.orders[off = run.index].chapter ?? null, false); // the first wrong fruit of a bowl: the dragons ask that chapter next
        }
        if (note.kind === 'bowl') {
            way.set(run.index, note.made ? 'lit' : 'low');
            if (note.made) { emit('slice:bowl'); counted(run.orders[run.index].chapter ?? null, true); cheer(way.lamp(run.index)); }
            if (note.missed.length) say(MISSED_LETTERS.map((most) => missedWords(note.missed, most)));
        }
        if (note.kind !== 'end') return;
        rest();
        const won = isWon(run.made), of = `${run.made} von ${BOWLS} Schüsseln voll`;
        finish(won, won ? `${of}. Das gibt Obstsalat! ${friend.name} freut sich.` : `${of}. Mit ${NEEDED} gibt es Obstsalat. Nochmal?`, null, { bowl: run.pieces }); // bowl: the pieces in the bowls that were made, for who makes a meal of it
    }

    function picture(ms, anew) {
        if (!canvas.isConnected) { rest(); return; } // the game was closed
        const dt = pacer.due(ms);
        if (dt === null) return;
        if (!anew && pace.add(pacer.gap)) fit();
        advance(run, anew ? 0 : dt);
        warm(scene, run);
        for (const note of run.notes.splice(0)) hear(note);
        if (!run.done) drawScene(scene, run, dt);
    }
    const loop = createLoop(picture, () => covered(canvas)), sizes = new ResizeObserver(fit);

    function rest() {
        loop.stop();
        sizes.disconnect();
        dropPictures(scene.art);
        scene.art = {};
    }

    // ---- the finger ----
    let last = null, moved = 0;
    const at = (event) => { const box = canvas.getBoundingClientRect(); return { x: ((event.clientX - box.left) / box.width) * canvas.clientWidth, y: ((event.clientY - box.top) / box.height) * canvas.clientHeight }; };
    function through(a, b, angle) {
        const met = run.fruit.map((one) => ({ one, spot: spotOf(scene, run, one) })).filter(({ spot }) => crosses(a, b, spot, spot.r));
        met.sort((p, q) => Math.hypot(p.spot.x - a.x, p.spot.y - a.y) - Math.hypot(q.spot.x - a.x, q.spot.y - a.y));
        for (const { one } of a === b ? met.slice(-1) : met) if (cut(run, one.id, angle)) splash(scene, run, one.id);
    }
    canvas.addEventListener('pointerdown', (event) => {
        if (last || event.button) return;
        canvas.setPointerCapture?.(event.pointerId);
        last = { ...at(event), id: event.pointerId };
        moved = 0;
        watch(spotAt(event)); // the dragon looks where the finger comes down
        beginStroke(run);
        trace(scene, last.x, last.y, true);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (last?.id !== event.pointerId) return;
        for (const each of event.getCoalescedEvents?.() ?? [event]) trace(scene, at(each).x, at(each).y);
        const now = at(event), far = Math.hypot(now.x - last.x, now.y - last.y);
        if (moved + far < MOVED) return; // the way so far still counts from where the finger came down
        moved += far;
        through(last, now, Math.atan2(now.y - last.y, now.x - last.x));
        Object.assign(last, now);
    });
    for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (event) => {
        if (last?.id !== event.pointerId) return;
        const down = last;
        last = null;
        if (end === 'pointerup' && moved === 0) through(down, down, TAP_ANGLE);
    });
    canvas.addEventListener('keydown', (event) => {
        const one = inSight(run)[Number(event.key) - 1];
        if (!one || event.repeat) return;
        beginStroke(run);
        if (cut(run, one.id, TAP_ANGLE)) splash(scene, run, one.id);
    });

    sizes.observe(canvas);
    fit();
    fetchPictures(seenAt(scene), run.pool).then((pictures) => {
        if (run.done || !canvas.isConnected) { dropPictures(pictures); return; }
        scene.art = pictures;
        fit();
    });
    canvas.focus({ preventScroll: true });
    loop.start();
}
