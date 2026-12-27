// "Funkenfluss" screen: the child leads a river of sparks with a finger, against the grey or into the gate with the right
// answer. Rules in rules.js, the course of a round in sim.js, the picture in scene.js with gl.js (flat.js without WebGL).
import './ember.css';
import { lights } from '../../kit/lights.js';
import { CATEGORIES } from '../../data/dragons.js';
import { EMBER_POWERS, EMBER_TEXT, POWER_NEEDS, SPARK_SHAPES } from '../../data/ember.js';
import { POWERS } from '../../data/powers.js';
import { closed } from '../../storage/learned.js';
import { emit } from '../../events.js';
import { pick } from '../../tasks/chance.js';
import { showFitted } from '../fit.js';
import { MOST } from '../how-many.js';
import { ASKED, advance, createRound, sluiceX, steer, usePower } from './sim.js';
import { gatesAcross, keptOnScreen, layoutOf, rowOf, sluiceBoxes } from './layout.js';
import { attachInput } from './input.js';
import { placeDragon } from './dragon.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';
import { boxOf, sharpnessOf } from '../zoom.js';
import { createPainter } from './gl.js';
import { createPlainPainter } from './flat.js';
import { MOST_SPARKS, burst, createScene, strew, tintsFor } from './scene.js';
import { ACROSS, CELL, SHAPE, drawSprites } from './sprites.js';
import { goOver } from '../hand.js';
import { paintValley } from './valley.js';
import { artPath } from '../../art.js';
import { forQuickEyes } from '../hour-colour.js';

export const options = { ownDragon: true };

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const SIDES = ['left', 'top', 'width', 'height'];
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const VALLEY_RATIO = 1.5, WIDE = 960; // the painted valley is soft anyway; a window wider than so many px gets its land at 1
const LONG_QUESTION = 16; // letters; longer ones are written smaller
const WORDS = /\p{L}{3}/u; // a sign with a word on it may be written in two lines
const GIFT_OVER = 20; // px over the beam the word of a right gate begins to rise
const GIFT_GROWS = 1.2; // the word over a gate swells to this (ember-rise in ember.css)
const DANCE = 2.9, SIGH = 1; // seconds the end is shown: the star rises, or the dragon looks at what they reached

export function start(stage, { friend, grade, random, fresh, say, finish, teach = NO_TEACH, time = 'day', hour: lit = null }) {
    const root = document.createElement('div');
    root.className = 'ember';
    root.innerHTML = `
        <canvas class="ember-view" tabindex="0" aria-label="Funkenfluss: Lenke die Funken"></canvas>
        <div class="ember-veil" aria-hidden="true"></div>
        <p class="ember-ask" hidden></p>
        ${Array.from({ length: MOST }, () => '<button type="button" class="ember-gate" tabindex="-1" hidden><span class="ember-board"></span><span class="ember-sign"></span></button>').join('')}
        <p class="ember-gift" aria-hidden="true"></p>
        <button type="button" class="ember-power" tabindex="-1" aria-disabled="true" hidden><span class="ember-power-ring"></span><canvas class="ember-power-sign" width="${CELL}" height="${CELL}"></canvas></button>
        <p class="ember-gift ember-word" aria-hidden="true"></p>
        <div class="ember-dragon"></div>
`;
    stage.append(root);
    const game = root.closest('.game');
    const $ = (selector) => root.querySelector(selector);
    const ask = $('.ember-ask'), gates = [...root.querySelectorAll('.ember-gate')], gift = $('.ember-gift');
    const power = $('.ember-power'), word = $('.ember-word');
    const way = lights(ASKED); // a lamp for every gate that asks
    way.node.classList.add('ember-lamps');
    root.append(way.node);

    const round = createRound({ subject: friend.subject, grade, random, fresh, closed: closed(), hold: teach.active, power: friend.category });
    const mine = POWERS[round.power.kind]; // the power of this dragon; a kind without one has no button
    const scene = createScene(), pace = createDevicePace('ember');
    scene.level = pace.level;
    const sheet = drawSprites(SPARK_SHAPES[friend.category] ?? 'star'), tints = tintsFor(CATEGORIES[friend.category]?.color ?? '#ffcf66');
    root.style.setProperty('--ember', CATEGORIES[friend.category]?.color ?? '#ffcf66');
    const dragon = placeDragon($('.ember-dragon'), friend);
    let canvas = $('.ember-view'), painter = null, layout = null, valley = null, ending = 0, cloudCaught = false, clouds = 0, tiredSaid = 0;
    let hill = null, hillKnown = false; // the painted hill, and whether it has come or will not come
    const hour = forQuickEyes(lit, time) ?? [1, 1, 1, 0]; // the light of the hour on the painted hill
    const gifts = {};
    let readySaid = 0, powerSaid = 0, shownPower = null, shownFill = -1;
    const shownFull = new Array(MOST).fill(-1); // how full each gate is painted
    if (mine) {
        power.hidden = false;
        power.setAttribute('aria-label', `${mine.word}: ${mine.can}`);
        power.firstElementChild.nextElementSibling.getContext('2d').drawImage(sheet, (SHAPE % ACROSS) * CELL, Math.floor(SHAPE / ACROSS) * CELL, CELL, CELL, 0, 0, CELL, CELL);
    }
    /** A tap on the button, or its key. -> whether the tap was for the button: it is, as long as the button is lit */
    function tapPower() {
        if (!round.power.ready) return false;
        if (!usePower(round)) return true; // in its first moment it takes no tap: nothing happens, and the river stays
        power.className = 'ember-power waits'; // until the gates have gone, if there are any
        power.setAttribute('aria-disabled', 'true');
        return true;
    }

    function openPainter() {
        try {
            const found = createPainter(canvas, sheet, tints, MOST_SPARKS);
            if (found) {
                canvas.addEventListener('webglcontextlost', plain, { once: true });
                return found;
            }
        } catch {
            renewCanvas(); // a canvas that once had WebGL gives no other picture
        }
        return createPlainPainter(canvas, sheet, tints);
    }
    function renewCanvas() {
        const next = canvas.cloneNode(), steers = document.activeElement === canvas;
        canvas.replaceWith(next);
        if (steers) next.focus({ preventScroll: true });
        canvas = next;
    }
    function plain() { // the phone took the graphics away: go on with the simple picture
        if (!root.isConnected) return;
        renewCanvas();
        painter = createPlainPainter(canvas, sheet, tints);
        if (valley) show();
    }

    const ratio = () => sharpnessOf(root, RATIOS[pace.level]);
    const show = () => painter.resize(layout, ratio(), valley, hill ? hour : undefined); // the valley drawn in code has its own evening
    function hangValley() {
        valley = paintValley({ ...layout, width: layout.across, sunX: layout.across / 2 }, layout.across > WIDE ? 1 : VALLEY_RATIO, hill); // the land fills the window
        show();
    }
    function resize() {
        const { clientWidth: width, clientHeight: height } = root;
        const across = game.clientWidth;
        if (!width || (layout?.width === width && layout.height === height && layout.across === across)) return;
        const top = boxOf(stage).top - boxOf(root).top;
        layout = layoutOf(width, height, top, across);
        if (painter && hillKnown) hangValley();
        Object.assign(round.row, rowOf(layout)); // the sparks fly to where the gates stand
        round.most = gatesAcross(layout, MOST); // so many of them have room there
        root.style.setProperty('--ask-top', `${top}px`); // the veil of a power begins under the game's head
        for (const side of SIDES) {
            ask.style[side] = `${layout.beam[side]}px`;
            power.style[side] = `${layout.power[side]}px`;
        }
        root.style.setProperty('--low-y', `${layout.lowY}px`);
        const standing = (round.gates ?? round.shown)?.texts;
        if (standing) placeGates(standing.length, (round.gates ?? round.shown).lane);
        if (round.gates) round.gates.texts.forEach((text, i) => writeSign(gates[i], text));
    }
    /** Puts `many` gates into the row, around the opening in `lane`. */
    function placeGates(many, lane) {
        layout.boxes = sluiceBoxes(layout, many, lane);
        layout.boxes.forEach((box, i) => { for (const side of SIDES) gates[i].style[side] = `${box[side]}px`; });
    }

    /** Whether the child is reading: a task, or the right answer after a wrong gate. */
    const busy = () => round.gates || (round.shown && round.shown.picked !== round.shown.right);
    const gatePlace = (gate) => { const box = layout.boxes[gate]; return [box.left + box.width / 2, box.top + 14]; };
    /** Lets a word rise from a place: what a gate gave, or the dragon's power. */
    function call(label, text, over, high) {
        label.textContent = text;
        // the word grows to GIFT_GROWS of its size while it rises: near the edge it would leave the screen
        label.style.left = `${keptOnScreen(over, label.offsetWidth * GIFT_GROWS + 8, layout.width)}px`;
        label.style.top = `${high}px`;
        label.classList.remove('rise');
        void label.offsetWidth; // starts the movement anew
        label.classList.add('rise');
    }

    function writeSign(gate, written) {
        const sign = gate.lastElementChild, text = WORDS.test(written) ? written : written.replaceAll(' ', '\u00a0'); // '+ 21' and '1 550 g' are never broken
        sign.classList.remove('two');
        showFitted(sign, text);
        if (sign.scrollHeight <= sign.clientHeight) return;
        sign.classList.add('two'); // two lines need smaller letters
        showFitted(sign, text);
    }

    // What the round has to tell: words, sounds and what the gates look like.
    // The game explains itself: how the river is led, and with gates in the valley what they are for (toGates: the hand's way to them).
    function explain(toGates) {
        teach.steps(() => (round.gates && toGates ? [
            { on: ask, line: 'Über den Toren steht eine Aufgabe.' },
            { line: 'Lenk die Funken in das Tor mit der richtigen Antwort und halte sie dort.', way: toGates },
        ] : round.gates ? [] : [
            { line: 'Die Funken der Sonne fließen nach oben. Zieh den Finger zur Seite: Sie kommen mit.', way: goOver(root, [[0.5, 0.7], [0.2, 0.7], [0.8, 0.7]]) },
            { line: EMBER_TEXT.goal },
        ]));
    }
    const TELL = {
        gates() {
            const { question, texts } = round.gates;
            ask.hidden = false;
            ask.className = question.length > LONG_QUESTION ? 'ember-ask long' : 'ember-ask';
            showFitted(ask, question.replace('  ', ' ')); // what is asked, and the line with the gap
            // on a narrow phone a short question may still be too wide for one large line: then it is written smaller as well
            if (ask.scrollHeight > ask.clientHeight + 1 && !ask.classList.contains('long')) { ask.classList.add('long'); showFitted(ask, question.replace('  ', ' ')); }
            placeGates(texts.length, round.gates.lane);
            shownFull.fill(-1);
            gates.forEach((gate, i) => {
                gate.className = 'ember-gate';
                gate.style.setProperty('--full', 0);
                gate.hidden = i >= texts.length;
                if (!gate.hidden) writeSign(gate, texts[i]);
            });
            say(pick(random, EMBER_TEXT.ask));
            // the hand leads the river from the sun up to the row and along it: into which gate is the child's own choice
            const { row, sunY, sunX, width, height } = layout, y = (row.top + row.height / 2) / height;
            explain(goOver(root, [[sunX / width, sunY / height], [(row.left + row.width * 0.2) / width, y], [(row.left + row.width * 0.8) / width, y]]));
        },
        right({ picked, streak, gift: found, chapter }) {
            closeGates();
            ask.classList.add('gone'); // the beam leaves with the gate that opened
            gates[picked].classList.add('right');
            burst(scene, ...gatePlace(picked), 26, 190);
            call(gift, found.label, gatePlace(picked)[0], layout.beam.top - GIFT_OVER);
            dragon.cheer();
            gifts[found.id] = (gifts[found.id] ?? 0) + 1; // what the river does now is said the first two times
            say(gifts[found.id] <= 2 ? EMBER_TEXT.gift[found.id] : streak > 1 && streak % 2 === 0 ? EMBER_TEXT.streak(streak) : pick(random, EMBER_TEXT.right));
            emit('gate:right');
            emit('task:right', { chapter });
            teach.done();
        },
        wrong({ picked, solution, why }) {
            closeGates();
            gates[picked].classList.add('wrong');
            gates[round.shown.right].classList.add('answer');
            say(why ? EMBER_TEXT.why(why) : EMBER_TEXT.wrong(solution));
            emit('gate:wrong');
        },
        skipped({ solution, why }) {
            closeGates();
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.skipped(why ?? solution));
        },
        ready() { // the dragon's power: the button lights up; what it is for is said the first two times
            power.className = 'ember-power ready';
            power.setAttribute('aria-disabled', 'false');
            readySaid += 1;
            if (readySaid <= 2) say(EMBER_TEXT.power.ready(mine.word));
        },
        power({ kind, lane }) {
            const { left, top, width } = layout.power;
            power.className = 'ember-power runs';
            root.style.setProperty('--power-lane', lane);
            call(word, `${mine.word}!`, left + width / 2, top - 6);
            burst(scene, left + width / 2, top + width / 2, 22, 170);
            dragon.cheer();
            powerSaid += 1;
            if (powerSaid <= 2 && !busy()) say(EMBER_TEXT.power[kind]);
            emit('power:used');
        },
        spent() {
            power.className = 'ember-power';
        },
        cloud() {
            cloudCaught = false;
            clouds += 1;
            if (clouds <= 2 && !busy()) say(EMBER_TEXT.cloud);
        },
        caught() {
            if (cloudCaught) return; // a cloud is several packets
            cloudCaught = true;
            emit('cloud:light');
            if (clouds <= 2 && !busy()) say(EMBER_TEXT.caught);
        },
        dent() {},
        tired() {
            tiredSaid += 1;
            if (tiredSaid <= 3 && !busy()) say(EMBER_TEXT.tired);
        },
        rested() {
            if (tiredSaid <= 3 && !busy()) say(EMBER_TEXT.rested);
        },
        woke({ thirds }) {
            burst(scene, layout.sunX, layout.topY, 16, 150);
            if (!busy()) say(EMBER_TEXT.woke[thirds - 1]);
        },
        end({ won }) {
            closeGates();
            ask.hidden = true;
            gates.forEach((gate) => { gate.hidden = true; });
            power.hidden = true;
            ending = won ? DANCE : SIGH;
            if (!won) return;
            scene.won = 0.001;
            burst(scene, layout.sunX, layout.topY, 60, 320);
            dragon.cheer(2);
            say(EMBER_TEXT.star);
            emit('star:born');
        },
    };
    /** The gates shut; the beam stays with its task as long as a gate shows the answer. */
    function closeGates() {
        gates.forEach((gate) => { gate.className = 'ember-gate shut'; });
        if (round.asked <= ASKED) way.set(round.asked - 1, round.streak ? 'lit' : 'low');
    }

    // The veil of the power that works just now, and the ring of the button: how much is earned, or how much is left.
    function showPower() {
        const { now, left, ready, wanted, earned, kind } = round.power;
        if (now !== shownPower) {
            shownPower = now;
            root.dataset.power = now ?? '';
        }
        const fill = Math.round((left > 0 ? left / EMBER_POWERS[kind].seconds : ready || wanted ? 1 : earned / POWER_NEEDS) * 50) / 50;
        if (fill === shownFill) return;
        shownFill = fill;
        power.style.setProperty('--fill', fill);
    }

    // What takes long is made one after the other, so that the page never stands still for all of it.
    const making = [() => { painter = openPainter(); }, () => { if (layout && hillKnown) hangValley(); }];
    const painting = Object.assign(new Image(), { src: artPath('ember/hill') });
    painting.decode().then(() => { hill = painting; }, () => {}).then(() => { // without it the valley is drawn in code
        hillKnown = true;
        if (painter && layout && root.isConnected) hangValley();
    });
    const pacer = createPacer(MAX_FRAME);
    let fed = -1, seen = null; // seen: called with the first picture of the valley
    const there = new Promise((done) => { seen = done; });
    function frame(ms) {
        if (!root.isConnected) { // the game was closed
            sizes.disconnect();
            dragon.destroy();
            return painter?.free();
        }
        if (making.length) {
            making.shift()();
            return requestAnimationFrame(frame);
        }
        if (!valley) return requestAnimationFrame(frame); // the picture of the hill is on its way
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the game needs
        if (pace.add(pacer.gap)) {
            scene.level = pace.level;
            show();
        }
        advance(round, dt);
        if (round.notes.length) for (const note of round.notes.splice(0)) TELL[note.type](note);
        if (round.gates) {
            if (fed !== round.feeding) {
                fed = round.feeding;
                gates.forEach((gate, i) => gate.classList.toggle('fed', i === fed));
            }
            for (let i = 0; i < round.gates.texts.length; i++) { // the one the river fills, and those that run empty again
                const full = Math.round(Math.min(1, round.gates.charge[i] / round.gates.takes) * 50) / 50;
                if (full === shownFull[i]) continue;
                shownFull[i] = full;
                gates[i].style.setProperty('--full', full);
            }
        } else fed = -1;
        if (mine) showPower();
        strew(scene, round, layout, dt);
        painter.draw(scene, round.flow);
        if (valley) seen();
        if (round.done) {
            ending -= dt;
            if (ending <= 0) {
                return finish(round.won, EMBER_TEXT[round.ending](friend.name)), requestAnimationFrame(frame);
            }
        }
        requestAnimationFrame(frame);
    }

    attachInput(root, round, () => layout, tapPower);
    // a screen reader presses the button itself: the river goes into that gate
    gates.forEach((gate, i) => gate.addEventListener('click', (event) => { if (!event.detail && round.gates) steer(round, sluiceX(round, i), true); }));
    power.addEventListener('click', tapPower); // the same; after a finger's tap there is nothing left to set off
    const sizes = new ResizeObserver(resize);
    sizes.observe(root);
    sizes.observe(game); // the valley keeps its width while a wide window changes
    resize();
    canvas.focus({ preventScroll: true });
    say(EMBER_TEXT.goal);
    explain();
    requestAnimationFrame(frame);
    return there;
}
