// "Drachenflug" screen: the child's own dragon glides over a winding way and through the gate with the right answer.
// Rules in rules.js, the flight in sim.js, the picture in scene.js.
import './race.css';
import { lights } from '../../kit/lights.js';
import { createGates, gateAgain, gatesAcross, isWon, levelFor, signText } from './rules.js';
import { grouped } from '../../tasks/question.js';
import { createRun, advance, board, place } from './sim.js';
import { allPainted, boardWide, ownHere, createScene, resizeScene, drawScene, react, easeQuality, EASED, LEAST, QUESTION, questionTall } from './scene.js';
import { readable } from './gates.js';
import { attachInput } from './input.js';
import { createPacer } from '../pace.js';
import { closed, practice } from '../../storage/learned.js';
import { dayOf } from '../../quests/rules.js';
import { emit } from '../../events.js';
import { detail, lower } from '../../fidelity.js';
import { goOver } from '../hand.js';
import { boxOf } from '../zoom.js';
import { watchSpeed } from '../../speed.js';

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05;             // a longer gap (the tab was hidden) counts as this many seconds
const SLOW_FRAME = 0.0235, WATCH = 45; // when this many frames take longer than that on average, fewer pixels are drawn
const WARMING_UP = 1.5;             // seconds at the start that say nothing: the dragons are still being painted
const TAIL = 14;                    // px of the game under the speech bubble's box before the room of the question begins: its point reaches 20 at the most (0.62 of its 32, kit/balloon.js), and the question keeps 6 from that room's edge (QUESTION.gap)
const HOVER = 3000;                 // ms at most that they hover at the start while the dragons are painted: a slowed phone takes 1 to 1.8 s for it the first time, now and then 3
const LETTERS = [34, 29, 25, 22, 19, 17]; // px: the question is written as large as its box allows
const SAMPLE = 'Welches Wort? 1234567890 + − · : = äöüß'; // signs the questions are made of
const PLACES = ['', 'Erster', 'Zweiter', 'Dritter', 'Vierter'];
const CHEERS = ['Rückenwind! Huiii!', 'Juhu, genau!', 'Jaaa! Wir sind schnell!', 'Richtig! Festhalten!'];
const CLOUDS = ['Hihi, eine weiche Wolke!', 'Puh, Wolkenwatte!', 'Macht nichts, weiter!'];

export const options = { ownDragon: true, quiet: true, homeLand: true };

export function start(stage, { friend, grade, random, fresh, say, finish, count, teach = NO_TEACH, time = 'day' }) {
    const root = document.createElement('div');
    root.className = 'race';
    root.innerHTML = `
        <canvas class="race-view" tabindex="0" aria-label="Flug"></canvas>
        <p class="race-question" role="status"></p>`;
    stage.append(root);
    // the picture fills the window: as many gates side by side as their boards have room there
    // what was hard lately comes back: about every third question is of such a chapter, and after a wrong gate the next one is of its kind (tasks/practice.js)
    const again = () => practice.take(friend.subject, grade, { random, closed: closed() });
    const across = root.clientWidth || window.innerWidth, legible = (gate) => readable(gate, boardWide(across, gate.choices.length)); // no letters under 14 px on a board
    const gates = createGates({ subject: friend.subject, grade, random, fresh, closed: closed(), most: gatesAcross(across), again, readable: legible });
    const run = createRun({ gates, grade, random }), { needed } = levelFor(grade);
    const $ = (selector) => root.querySelector(selector);
    const canvas = $('canvas'), ctx = canvas.getContext('2d', { alpha: false }), question = $('.race-question');
    const way = lights(gates.length); // a lamp for every gate
    const standingAt = document.createElement('span');
    way.node.classList.add('race-gates');
    standingAt.className = 'race-place';
    count(way.node, standingAt); // both hang under the bubble
    say('Gleich geht es los!');

    let seen = null; // called with the first picture of the flight
    const there = new Promise((go) => { seen = go; });
    let hovering = 0; // until when, ms
    let scene = null, shown = '', standing = 0, slow = 0, frames = 0, warm = 0;
    const box = { wide: 0, left: -1, top: -1, clear: 0 }; // the question's box as it stands; clear: px at the left it keeps free
    const pacer = createPacer(MAX_FRAME), noteGap = watchSpeed('race');
    const measure = () => { box.wide = question.offsetWidth; if (scene) scene.ask.tall = question.offsetHeight; };
    const fit = () => {
        root.style.setProperty('--race-question', `${questionTall(root.clientWidth, root.clientHeight)}px`);
        shown = ''; // the question is written anew, as large as its box allows now
        if (!scene) return;
        measure();
        // the question hangs under the point of the bubble
        const game = root.closest('.game'), bubble = game?.querySelector('.game-say'), here = boxOf(root); // px of the game, as the scene and the style sheet reckon: in a large window the glass has more
        const under = bubble ? boxOf(bubble).bottom + TAIL : here.top;
        // where the phone is held sideways the sign with the "?" hangs lower than the bubble: a long question stays beside it
        const sign = game?.querySelector('.game-help'), help = sign && boxOf(sign), clear = help && help.bottom > under ? Math.max(0, Math.round(help.right - here.left)) : 0;
        if (clear !== box.clear) { box.clear = clear; root.style.setProperty('--race-clear', `${clear}px`); measure(); }
        resizeScene(scene, canvas, Math.round(under - here.top));
    };

    // The question stands right over the boards, wherever the picture has them (scene.ask).
    function placeQuestion() {
        const { ask, view } = scene;
        const left = Math.round(Math.max(QUESTION.gap + box.clear, Math.min(view.width - QUESTION.gap - box.wide, ask.x - box.wide / 2))), top = Math.round(ask.bottom - ask.tall);
        if (left === box.left && top === box.top) return;
        Object.assign(box, { left, top });
        question.style.transform = `translate(${left}px, ${top}px)`;
    }
    // The first letters of each size take a slow phone some time: that is spent before the flight, not at a gate.
    function warmLetters() {
        question.textContent = SAMPLE;
        for (const size of LETTERS) { question.style.fontSize = `${size}px`; question.getBoundingClientRect(); }
    }
    const sizes = new ResizeObserver(fit);

    function showBoard() {
        const now = board(run), key = now ? `${now.index}|${Boolean(now.result)}` : 'end';
        if (key !== shown) {
            shown = key;
            question.classList.toggle('right', now?.result?.right === true);
            question.classList.toggle('wrong', now?.result?.right === false);
            question.textContent = !now ? 'Ab ins Ziel!' : !now.result ? signText(now.gate.question, questionTall(root.clientWidth, root.clientHeight) >= QUESTION.tall, now.gate.chapter) : `${now.result.right ? 'Ja!' : 'Richtig ist:'} ${grouped(now.gate, now.gate.answer)}`;
            for (const size of LETTERS) { question.style.fontSize = `${size}px`; if (question.scrollHeight <= question.clientHeight && question.scrollWidth <= question.clientWidth) break; }
            measure();
            way.now(now && !now.result ? now.index : -1);
        }
        if (place(run) !== standing) { standing = place(run); standingAt.textContent = `Platz ${standing}`; }
    }

    // After a wrong gate the dragon says how one gets to the answer: nothing else is said while the board still shows what was right.
    const reading = () => board(run)?.result?.right === false;
    function hear(note) {
        react(scene, note, run);
        if (note.kind === 'spark') emit('race:spark');
        if (note.kind === 'row') { emit('race:row'); if (!reading()) say('Alle Funken! Schwupp!'); }
        if (note.kind === 'right') {
            teach.done();
            way.set(run.passed - 1, 'lit');
            emit('race:right');
            emit('task:right', { chapter: note.gate.chapter });
            if (note.gate.chapter) practice.right(note.gate.chapter, { first: true, day: dayOf(Date.now()), fact: note.gate.task?.fact }); // fact: a sum to know by heart that came back right
            say(run.good === 1 ? `${note.overtook ? 'Überholt' : 'Juhu, genau'}! Mit ${needed} Toren seid ihr Erster.` : note.overtook ? (note.place === 1 ? 'Wir sind Erster! Weiter so!' : `Überholt! Jetzt sind wir ${PLACES[note.place]}.`) : CHEERS[run.good % CHEERS.length]);
        }
        if (note.kind === 'wrong') {
            way.set(run.passed - 1, 'low');
            emit('race:wrong');
            practice.missed(note.gate.chapter, dayOf(Date.now()), note.gate.task); // the next one has the same rule behind it, or is of the same sort
            const only = again(), next = run.passed; // the gate ahead shows no words yet: its question may still become one of the kind that was missed
            const other = only && next < gates.length ? gateAgain({ subject: friend.subject, grade, random, recent: fresh.seen, closed: closed(), only, like: gates[next], readable: legible }) : null;
            if (other) gates[next] = other;
            say(note.gate.why ?? CLOUDS[run.bad % CLOUDS.length]);
        }
        if (note.kind === 'finish') say('Im Ziel!');
    }

    // A phone that cannot keep up gets a picture with fewer pixels; the flight itself stays the same. Every step is
    // kept (fidelity.js): the next flight begins with as many pixels as this one ended with.
    function watch(dt) {
        if ((warm += dt) < WARMING_UP) return;
        slow += dt;
        if (++frames < WATCH) return;
        if (slow / frames > SLOW_FRAME && easeQuality(scene, canvas)) lower('race');
        slow = frames = 0;
    }

    function frame(ms) {
        if (!canvas.isConnected) { sizes.disconnect(); return scene.surface?.drop(); } // the game was closed
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the flight needs
        hovering ||= ms + HOVER;
        if (!ownHere(scene) || (ms < hovering && !allPainted(scene))) { // the own dragon flies in first (scene.js); unpacking the others' pictures takes a slow phone long moments: not in full flight
            drawScene(ctx, scene, run, dt);
            showBoard();
            placeQuestion();
            return requestAnimationFrame(frame);
        }
        hovering = 1; // they are off
        advance(run, dt);
        drawScene(ctx, scene, run, dt);
        for (const note of run.notes.splice(0)) hear(note);
        showBoard();
        placeQuestion();
        watch(dt);
        noteGap(pacer.gap);
        if (!run.done) return requestAnimationFrame(frame);
        sizes.disconnect();
        scene.surface?.drop();
        const won = isWon(run.good, grade), of = `${run.good} von ${gates.length} Toren richtig`;
        finish(won, won
            ? `Erster! ${of}. ${friend.name} freut sich.`
            : `${PLACES[place(run)]} im Ziel! ${of}. Mit ${needed} seid ihr Erster. Nochmal?`);
    }

    createScene(friend, random, Math.max(LEAST, EASED ** detail('race')), time, gates.map((gate) => gate.choices.length)).then((made) => {
        if (!canvas.isConnected) return made.surface?.drop();
        scene = made;
        warmLetters();
        showBoard();
        sizes.observe(canvas);
        fit();
        attachInput(canvas, run, () => scene.seen);
        canvas.focus({ preventScroll: true });
        say(`Flieg durchs richtige Tor! Mit ${needed} von ${gates.length} seid ihr Erster.`);
        teach.steps(() => [
            { line: 'Über den Toren steht die Aufgabe.' }, // the question's class is the game's own, so no ring
            { line: 'Flieg durch das Tor mit der richtigen Antwort!', way: goOver(root, [[0.5, 0.78], [0.2, 0.78], [0.8, 0.78]]) },
        ]);
        requestAnimationFrame((ms) => { frame(ms); seen(); });
    });
    return there;
}
