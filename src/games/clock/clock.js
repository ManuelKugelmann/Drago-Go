// "Uhrenturm" screen: a big clock. Either the child sets the hands (by pulling them or with the buttons)
// to the time asked for and taps "Fertig", or reads the clock and taps one of three times.
import './clock.css';
import { CLOCKS, NEEDED, handAngles, handAt, inDigits, isRead, isSet, isWon, moved, newRound, pulled, snapped, withHourAt, withMinuteAt } from './rules.js';

const PAUSE = 1600; // ms to look at the right time before the next clock

const FACE = `<svg class="clock-face" viewBox="-110 -110 220 220" role="img">
    <circle r="106" fill="#6e4726"/><circle r="98" fill="#fff7e2"/>
    ${Array.from({ length: 60 }, (_, i) => `<line y1="-96" y2="${i % 5 ? -91 : -86}" stroke="#3a2418" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6})"/>`).join('')}
    ${Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 * Math.PI) / 180; return `<text x="${(Math.sin(a) * 72).toFixed(1)}" y="${(-Math.cos(a) * 72 + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="700" fill="#3a2418">${i + 1}</text>`; }).join('')}
    <line class="clock-hour" y1="10" y2="-48" stroke="#3a2418" stroke-width="9" stroke-linecap="round"/>
    <line class="clock-minute" y1="14" y2="-82" stroke="#c53a2c" stroke-width="6" stroke-linecap="round"/>
    <circle r="7" fill="#3a2418"/></svg>`;

export function start(stage, { friend, random, say, grade, finish, teach }) {
    const round = newRound({ grade, random });
    let current = 0, right = 0, dial = 0, locked = false;
    let pull = null; // while a hand is pulled: { hand, angle: where the finger was, minutes: unsnapped time }

    const board = document.createElement('div');
    board.className = 'clock';
    board.innerHTML = `
        <div class="clock-dots" aria-hidden="true"></div>
        <p class="clock-ask"></p>
        ${FACE}
        <div class="clock-set">
            <button type="button" class="secondary" data-move="-60" aria-label="Eine Stunde zurück">− Stunde</button>
            <button type="button" class="secondary" data-move="60" aria-label="Eine Stunde vor">+ Stunde</button>
            <button type="button" class="secondary" data-move="-1" aria-label="Minuten zurück">− Minuten</button>
            <button type="button" class="secondary" data-move="1" aria-label="Minuten vor">+ Minuten</button>
            <button type="button" class="clock-done">Fertig</button>
        </div>
        <div class="clock-choices"></div>`;
    const $ = (selector) => board.querySelector(selector);
    const dots = Array.from({ length: round.length }, () => $('.clock-dots').appendChild(document.createElement('span')));
    const face = $('.clock-face');

    function draw() {
        const angles = handAngles(dial);
        $('.clock-hour').setAttribute('transform', `rotate(${angles.hour})`);
        $('.clock-minute').setAttribute('transform', `rotate(${angles.minute})`);
        face.setAttribute('aria-label', `Die Uhr zeigt ${inDigits(dial < 60 ? dial + 720 : dial)}`);
    }

    function show() {
        const item = round[current];
        dial = item.mode === 'set' ? item.start : item.time % 720;
        board.classList.toggle('clock-setting', item.mode === 'set');
        $('.clock-ask').textContent = item.mode === 'set' ? `Stelle die Uhr auf: ${item.shown}` : item.shown;
        $('.clock-choices').replaceChildren(...(item.choices ?? []).map((text) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'clock-choice';
            button.textContent = text;
            return button;
        }));
        say(`Uhr ${current + 1} von ${round.length}`);
        if (item.mode === 'set') teach.point(face, 'Zieh die Zeiger mit dem Finger. Dann tippe „Fertig“.');
        else teach.point(null);
        draw();
    }

    function answered(correct, text) {
        const item = round[current];
        if (correct && item.mode === 'set') teach.done();
        if (correct) right += 1;
        dots[current].className = correct ? 'right' : 'wrong';
        dial = item.time % 720; // the clock shows the right time, whatever was answered
        draw();
        $('.clock-ask').textContent = item.answer;
        say(correct ? 'Richtig!' : text);
        locked = true;
        setTimeout(() => {
            if (!board.isConnected) return; // the game was closed during the pause
            locked = false;
            current += 1;
            if (current < round.length) return show();
            const won = isWon(right);
            finish(won, won ? undefined : `${right} von ${CLOCKS} Uhren richtig. Ab ${NEEDED} freut sich ${friend.name}. Nochmal?`);
        }, PAUSE);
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
            answered(isSet(item, dial), `Schau: So sieht ${item.shown} aus.`);
        } else if (event.target.closest('.clock-choice')) {
            const choice = event.target.closest('.clock-choice');
            choice.classList.add('picked');
            [...$('.clock-choices').children].find((each) => each.textContent === item.answer).classList.add('right');
            answered(isRead(item, choice.textContent), `Schau: Es ist ${item.answer}.`);
        }
    });

    stage.append(board);
    show();
}
