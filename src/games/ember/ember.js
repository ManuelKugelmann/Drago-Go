// "Funkenfluss" screen: the child bends a river of sparks with a finger, against the grey or into the gate with the right
// answer. Rules in rules.js, the course of a round in sim.js, the picture in scene.js with gl.js (flat.js without WebGL).
import './ember.css';
import { CATEGORIES } from '../../data/dragons.js';
import { EMBER_POWERS, EMBER_TEXT, POWER_NEEDS, SPARK_SHAPES } from '../../data/ember.js';
import { POWERS } from '../../data/powers.js';
import { closed } from '../../storage/learned.js';
import { emit } from '../../events.js';
import { pick } from '../../tasks/chance.js';
import { showFitted } from '../fit.js';
import { ASKED, GATE_PLACES, advance, createRound, feed, usePower } from './sim.js';
import { keptOnScreen, layoutOf, screenY, valleyY } from './layout.js';
import { attachInput } from './input.js';
import { placeDragon } from './dragon.js';
import { RATIOS, createPacer } from '../pace.js';
import { createDevicePace } from '../device-pace.js';
import { createPainter } from './gl.js';
import { createPlainPainter } from './flat.js';
import { MOST_SPARKS, burst, createScene, strew, tintsFor } from './scene.js';
import { ACROSS, CELL, SHAPE, drawSprites } from './sprites.js';
import { paintLand } from './around.js';

export const options = { ownDragon: true };

const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const MAX_FRAME = 0.05; // a longer gap (the tab was hidden) counts as this many seconds
const VALLEY_RATIO = 1.5, WIDE = 960; // the painted valley is soft anyway; a window wider than so many px gets its land at 1
const ASK_HIGH = 66, ASK_LOW = 50; // px kept free for the task, on a low window, see ember.css
const LOW_WINDOW = '(min-width: 560px) and (max-height: 480px)'; // a phone held sideways: the same words as in ember.css
const FADED = 44; // px at both sides where the picture fades out on a wide window, see ember.css
const LONG_QUESTION = 16; // letters; longer ones are written smaller
const GIFT_GROWS = 1.2; // the word over a gate swells to this (ember-rise in ember.css)
const DANCE = 2.9, SIGH = 1; // seconds the end is shown: the star rises, or the dragon looks at what they reached

export function start(stage, { friend, grade, random, say, finish, memory = {}, teach = NO_TEACH }) {
    const root = document.createElement('div');
    root.className = 'ember';
    root.innerHTML = `
        <canvas class="ember-view" tabindex="0" aria-label="Funkenfluss: Lenke die Funken"></canvas>
        <div class="ember-veil" aria-hidden="true"></div>
        <p class="ember-ask" hidden></p>
        ${GATE_PLACES.map(() => '<button type="button" class="ember-gate" tabindex="-1" hidden><span class="ember-ring"></span><span class="ember-sign"></span></button>').join('')}
        <p class="ember-gift" aria-hidden="true"></p>
        <button type="button" class="ember-power" tabindex="-1" aria-disabled="true" hidden><span class="ember-power-ring"></span><canvas class="ember-power-sign" width="${CELL}" height="${CELL}"></canvas></button>
        <p class="ember-gift ember-word" aria-hidden="true"></p>
        <div class="ember-dragon"></div>
        <span class="ember-hand" aria-hidden="true" hidden></span>
        <p class="ember-lamps" aria-hidden="true">${'<i></i>'.repeat(ASKED)}</p>`;
    stage.append(root);
    const game = root.closest('.game');
    const $ = (selector) => root.querySelector(selector);
    const ask = $('.ember-ask'), gates = [...root.querySelectorAll('.ember-gate')], lamps = [...root.querySelectorAll('.ember-lamps i')], gift = $('.ember-gift'), hand = $('.ember-hand');
    const power = $('.ember-power'), word = $('.ember-word');

    const round = createRound({ subject: friend.subject, grade, random, closed: closed(), hold: teach.active, power: friend.category });
    const mine = POWERS[round.power.kind]; // the power of this dragon; a kind without one has no button
    const scene = createScene(), pace = createDevicePace('ember');
    scene.level = pace.level;
    const sheet = drawSprites(SPARK_SHAPES[friend.category] ?? 'star'), tints = tintsFor(CATEGORIES[friend.category]?.color ?? '#ffcf66');
    root.style.setProperty('--ember', CATEGORIES[friend.category]?.color ?? '#ffcf66');
    const dragon = placeDragon($('.ember-dragon'), friend);
    let canvas = $('.ember-view'), painter = null, layout = null, valley = null, around = null, across = 0, ending = 0, cloudCaught = false, clouds = 0, tiredSaid = 0;
    const gifts = {};
    let readySaid = 0, powerSaid = 0, shownPower = null, shownFill = -1, askHigh = ASK_HIGH;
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
        painter.resize(layout, ratio(), valley);
    }

    const ratio = () => Math.min(window.devicePixelRatio || 1, RATIOS[pace.level]);
    function hangValley() {
        const land = paintLand(layout, across > WIDE ? 1 : VALLEY_RATIO, across);
        valley = land.valley;
        around?.remove();
        around = land.around;
        if (around) {
            around.className = 'ember-around';
            root.before(around); // under the valley, which fades into it
        }
        painter.resize(layout, ratio(), valley);
    }
    function resize() {
        const { clientWidth: width, clientHeight: height } = root;
        const wide = game.clientWidth;
        if (!width || (layout?.width === width && layout.height === height && across === wide)) return;
        across = wide;
        const top = stage.getBoundingClientRect().top - root.getBoundingClientRect().top;
        askHigh = matchMedia(LOW_WINDOW).matches ? ASK_LOW : ASK_HIGH;
        layout = layoutOf(width, height, top + askHigh, getComputedStyle(root).maskImage === 'none' ? 0 : FADED);
        if (painter) hangValley();
        root.style.setProperty('--ask-top', `${top}px`);
        layout.boxes.forEach((box, i) => {
            for (const side of ['left', 'top', 'width', 'height']) gates[i].style[side] = `${box[side]}px`;
            Object.assign(round.places[i], { x: (box.left + box.width / 2) / width, y: valleyY(layout, box.top + box.height / 2) }); // the sparks fly to where it hangs
        });
        for (const side of ['left', 'top', 'width', 'height']) power.style[side] = `${layout.power[side]}px`;
        root.style.setProperty('--low-y', `${layout.lowY}px`);
        hand.style.top = `${(layout.lowY + screenY(layout, 0.7)) / 2}px`;
        if (round.gates) round.gates.texts.forEach((text, i) => writeSign(gates[i], text));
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

    function writeSign(gate, text) {
        const sign = gate.lastElementChild;
        sign.classList.remove('two');
        showFitted(sign, text);
        if (sign.scrollHeight <= sign.clientHeight) return;
        sign.classList.add('two'); // two lines need smaller letters
        showFitted(sign, text);
    }

    // What the round has to tell: words, sounds and what the gates look like.
    const TELL = {
        gates() {
            const { question, texts } = round.gates;
            ask.textContent = question.replace('  ', '\n'); // what is asked, and the line with the gap
            ask.classList.toggle('long', question.length > LONG_QUESTION);
            ask.classList.remove('tight');
            ask.hidden = false;
            ask.classList.toggle('tight', ask.offsetHeight > askHigh);
            gates.forEach((gate, i) => {
                gate.className = 'ember-gate';
                gate.style.setProperty('--full', 0);
                gate.hidden = false;
                writeSign(gate, texts[i]);
            });
            say(pick(random, EMBER_TEXT.ask));
            teach.point(ask, EMBER_TEXT.feed);
        },
        right({ picked, streak, gift: found }) {
            closeGates();
            gates[picked].classList.add('right');
            burst(scene, ...gatePlace(picked), 26, 190);
            call(gift, found.label, ...gatePlace(picked));
            dragon.cheer();
            gifts[found.id] = (gifts[found.id] ?? 0) + 1; // what the river does now is said the first two times
            say(gifts[found.id] <= 2 ? EMBER_TEXT.gift[found.id] : streak > 1 && streak % 2 === 0 ? EMBER_TEXT.streak(streak) : pick(random, EMBER_TEXT.right));
            emit('gate:right');
            teach.done();
        },
        wrong({ picked, solution }) {
            closeGates();
            gates[picked].classList.add('wrong');
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.wrong(solution));
            emit('gate:wrong');
        },
        skipped({ solution }) {
            closeGates();
            gates[round.shown.right].classList.add('answer');
            say(EMBER_TEXT.skipped(solution));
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
    function closeGates() {
        ask.hidden = true;
        gates.forEach((gate) => { gate.className = 'ember-gate shut'; });
        lamps[round.asked - 1]?.classList.add(round.streak ? 'lit' : 'dim');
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
    const making = [() => { painter = openPainter(); }, () => { if (layout) hangValley(); }];
    const pacer = createPacer(MAX_FRAME);
    let fed = -1;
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
        const dt = pacer.due(ms);
        if (dt === null) return requestAnimationFrame(frame); // the screen offers more pictures than the game needs
        if (pace.add(pacer.gap)) {
            scene.level = pace.level;
            painter.resize(layout, ratio(), valley);
        }
        advance(round, dt);
        if (round.notes.length) for (const note of round.notes.splice(0)) TELL[note.type](note);
        if (round.gates) {
            if (fed !== round.feeding) {
                fed = round.feeding;
                gates.forEach((gate, i) => gate.classList.toggle('fed', i === fed));
            }
            if (fed >= 0) gates[fed].style.setProperty('--full', Math.min(1, round.gates.charge[fed] / round.gates.takes).toFixed(3));
        } else fed = -1;
        if (mine) showPower();
        strew(scene, round, layout, dt);
        painter.draw(scene, round.flow);
        if (round.done) {
            ending -= dt;
            if (ending <= 0) {
                memory.played = true;
                return finish(round.won, EMBER_TEXT[round.ending](friend.name)), requestAnimationFrame(frame);
            }
        }
        requestAnimationFrame(frame);
    }

    attachInput(root, round, () => { const { left, top } = root.getBoundingClientRect(); return { layout, left, top }; }, () => { hand.hidden = true; }, tapPower);
    gates.forEach((gate, i) => gate.addEventListener('click', () => feed(round, i))); // a screen reader presses the button itself
    power.addEventListener('click', tapPower); // the same; after a finger's tap there is nothing left to set off
    const sizes = new ResizeObserver(resize);
    sizes.observe(root);
    sizes.observe(game); // the valley keeps its width while a wide window changes
    resize();
    canvas.focus({ preventScroll: true });
    say(memory.played ? EMBER_TEXT.goal : EMBER_TEXT.start);
    if (teach.active) {
        hand.hidden = false;
        teach.point(null, EMBER_TEXT.steer);
    }
    requestAnimationFrame(frame);
}
