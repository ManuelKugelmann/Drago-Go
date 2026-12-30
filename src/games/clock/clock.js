// "Uhrenturm" screen: a big clock. Either the child sets the hands (by pulling them or with the buttons)
// to the time asked for and taps "Fertig", or reads the clock and taps one of three times.
import './clock.css';
import { fitWords } from '../../fit-words.js';
import { lights } from '../../kit/lights.js';
import { reply } from '../../kit/reply.js';
import { again, arrive, fly, hop, right as cheer } from '../../motion.js';
import { pause } from '../../pause.js';
import { createFace } from './face.js';
import { goOver, tapOn } from '../hand.js';
import { answered as counted } from '../counted.js';
import { GOAL_LINE, chapterOf, handAt, isRead, isSet, isWon, lostLine, moved, newRound, pulled, readMissLine, setMissLine, snapped, withHourAt, withMinuteAt } from './rules.js';

const PAUSE = 1600; // ms to look at the right time before the next clock
const MISSED = 6000; // ms after a miss: the hands turn and two sentences want to be read; a tap goes on earlier

export const options = { strips: true };

const held = (text) => text?.replace(/(\d) (?=Uhr|h\b|min\b|km)/g, '$1\u00a0').replace(/(\d\u00a0h) (?=\d)/g, '$1\u00a0'); // no line ends between a number and its unit, nor within "1 h 40 min"

export function start(stage, { friend, random, say, nod, grade, finish, count: inBubble, teach }) {
    const round = newRound({ grade, random });
    let current = 0, right = 0, dial = 0, locked = false;
    let pull = null; // while a hand is pulled: { hand, angle: where the finger was, minutes: unsnapped time }

    const board = document.createElement('div');
    board.className = 'clock';
    board.innerHTML = `
        <p class="clock-ask sheet"></p>
        <p class="clock-why sheet" aria-live="polite"></p>
        <div class="clock-set">
            <button type="button" class="secondary" data-move="-60" aria-label="Eine Stunde zurück">− Stunde</button>
            <button type="button" class="secondary" data-move="60" aria-label="Eine Stunde vor">+ Stunde</button>
            <button type="button" class="secondary" data-move="-1" aria-label="Minuten zurück">− Minuten</button>
            <button type="button" class="secondary" data-move="1" aria-label="Minuten vor">+ Minuten</button>
            <button type="button" class="clock-done act">Fertig</button>
        </div>
        <div class="clock-choices"></div>`;
    board.classList.toggle('clock-reckons', round.some(({ ask }) => ask)); // long questions: they get a sheet of one height
    const $ = (selector) => board.querySelector(selector), slip = $('.clock-ask');
    reply($('.clock-done'));
    new ResizeObserver(() => fitWords(slip)).observe(slip); // the phone is turned: the slip has another size, its words are fitted to that one
    const way = lights(round.length); // a lamp for every clock
    way.node.classList.add('clock-dots');
    inBubble(way.node); // in the bubble's lower edge
    const clock = createFace(), face = clock.element, why = $('.clock-why');
    why.before(face);

    const draw = () => clock.show(dial);

    function show() {
        const item = round[current];
        way.now(current);
        dial = item.mode === 'set' ? item.start : item.time % 720;
        board.classList.toggle('clock-setting', item.mode === 'set');
        slip.textContent = held(item.ask) ?? (item.mode === 'set' ? `Stelle die Uhr auf: ${item.shown}` : item.shown);
        fitWords(slip); // where it has a fixed height (held sideways) a long line is written smaller
        $('.clock-choices').replaceChildren(...(item.choices ?? []).map((text) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'clock-choice';
            button.textContent = text;
            return button;
        }));
        $('.clock-choices').dataset.many = item.choices?.length ?? 0;
        arrive([...$('.clock-choices').children]);
        const count = `Uhr ${current + 1} von ${round.length}`;
        say(current === 0 ? `${count}. ${GOAL_LINE}` : count);
        why.textContent = '';
        const turn = goOver(face, [0, 30, 60, 90].map((angle) => [0.5 + 0.34 * Math.sin(((dial % 60) * 6 + angle) * (Math.PI / 180)), 0.5 - 0.34 * Math.cos(((dial % 60) * 6 + angle) * (Math.PI / 180))])); // the long hand, a quarter of the way round
        teach.steps(() => (item.mode === 'set' ? [
            { on: slip, line: item.ask ? 'Rechne: Welche Uhrzeit kommt heraus?' : 'Auf dem Zettel steht eine Uhrzeit.' },
            { on: face, line: 'Dreh den langen Zeiger, bis die Uhr sie zeigt.', way: turn },
            { on: $('.clock-done'), line: 'Stimmt die Uhr? Dann tippe auf Fertig.', way: tapOn($('.clock-done')) },
        ] : [
            { on: face, line: item.ask ? 'Lies die Uhr ab und rechne von da aus.' : 'Schau auf die Uhr: Wie spät ist es?' },
            { line: item.ask ? 'Tippe die Zeit an, die herauskommt.' : 'Tippe die Zeit an, die sie zeigt.', way: tapOn(...$('.clock-choices').children) }, // one of them
        ]));
        draw();
    }

    function next() {
        locked = false;
        current += 1;
        if (current < round.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : lostLine(right, friend.name));
    }

    // miss: what to say about a wrong answer. The clock shows the right time, whatever was answered.
    // touched: what the child answered with (a time, or "Fertig"); it hops and sends a star to the row, or shakes its head.
    function answered(correct, miss, touched) {
        const item = round[current];
        if (correct && item.mode === 'set') teach.done();
        if (correct) right += 1;
        counted(chapterOf(item, grade), correct); // every clock has one go
        if (item.end !== undefined) clock.turnTo(item.end % 720);
        else if (!correct && item.mode === 'set') clock.turnTo(item.time % 720);
        way.set(current, correct ? 'lit' : 'low');
        if (correct) { cheer(touched); fly(item.mode === 'set' ? face : touched, way.lamp(current)); nod(); } else again(touched); // after the lamp is lit: the star hides it until it lands
        slip.textContent = item.answer;
        fitWords(slip);
        why.textContent = correct ? '' : held(miss);
        say(correct ? 'Richtig!' : 'Fast! Tippe, dann geht es weiter.');
        locked = true;
        pause(board, correct ? PAUSE : MISSED, next);
    }

    // Where a touch is on the face: its direction from the middle (degrees from twelve) and how far out (0..1).
    function touchOf(event) {
        const box = face.getBoundingClientRect();
        const x = event.clientX - (box.left + box.width / 2), y = event.clientY - (box.top + box.height / 2);
        return { angle: (Math.atan2(x, -y) * 180) / Math.PI, reach: Math.hypot(x, y) / (box.width / 2) };
    }
    // A touch takes the hand it points at and puts it there; moving on pulls that hand round.
    face.addEventListener('pointerdown', (event) => {
        if (locked || round[current].mode !== 'set') return;
        try { face.setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
        const { angle, reach } = touchOf(event);
        const hand = handAt(dial, angle, reach);
        dial = hand === 'hour' ? withHourAt(dial, angle) : withMinuteAt(dial, angle, round[current].step);
        pull = { hand, angle, minutes: dial };
        draw();
    });
    face.addEventListener('pointermove', (event) => {
        if (!pull || locked) return;
        const { angle } = touchOf(event);
        if (pull.hand === 'hour') dial = withHourAt(dial, angle);
        else {
            pull.minutes = pulled(pull.minutes, pull.angle, angle);
            dial = snapped(pull.minutes, round[current].step);
        }
        pull.angle = angle;
        draw();
    });
    for (const end of ['pointerup', 'pointercancel']) face.addEventListener(end, () => { pull = null; });

    board.addEventListener('click', (event) => {
        if (locked) return;
        const item = round[current];
        const move = event.target.closest('[data-move]');
        if (move) {
            const minutes = Number(move.dataset.move);
            dial = moved(dial, Math.abs(minutes) === 1 ? minutes * item.step : minutes);
            draw();
        } else if (event.target.closest('.clock-done')) {
            answered(isSet(item, dial), setMissLine(item, dial), $('.clock-done'));
        } else if (event.target.closest('.clock-choice')) {
            const choice = event.target.closest('.clock-choice');
            choice.classList.add('picked');
            const home = [...$('.clock-choices').children].find((each) => each.textContent === item.answer);
            home.classList.add('right');
            if (home !== choice) hop(home, { delay: 250 });
            answered(isRead(item, choice.textContent), readMissLine(item, choice.textContent), choice);
        }
    });

    stage.append(board);
    show();
}
