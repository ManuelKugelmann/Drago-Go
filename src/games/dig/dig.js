// "Steinschatz" screen: the ground cut open, a flag at a depth, and the dragon's line that says how far from the flag a find
// lies. The child sets the marker to the depth (a drag or a tap on the cut, the two fine buttons, the arrow keys) and digs.
// Whatever the depth, the find comes up with its name and one true sentence (read at the child's own pace, then "Weiter"),
// so every find is seen; only a find dug at its own depth counts for the round. The last two were there before: then the dragon asks for the name,
// of the very last by its sentence, while earth still sticks to it. That costs nothing.
import './dig.css';
import { tapOn } from '../hand.js';
import { again, arrive, hop, land, right as cheer } from '../../motion.js';
import { emit } from '../../events.js';
import { judged, reply } from '../../kit/reply.js';
import { pause, READ_MISSED, READ_RIGHT } from '../../pause.js';
import { pick as oneOf } from '../../tasks/chance.js';
import { closed } from '../../storage/learned.js';
import { load, update } from '../../storage/storage.js';
import { DIG_FINDS, DIG_TEXT as TEXT } from '../../data/dig.js';
import { drawCut } from './cut.js';
import { findSvg } from './finds.js';
import { paintPit } from './pit.js';
import { openShelf } from './shelf.js';
import { isWinter } from '../../kit/winter.js';
import { skyInside } from '../../map/outdoors.js';
import { boxOf } from '../zoom.js';
import { fidelity } from '../../fidelity.js';
import { answered as counted } from '../counted.js';
import { CLUES, chapterOf, factFor, isRiddle, isRight, isWon, keptWith, knownOf, namesFor, newRound, said, snapped, told } from './rules.js';

const KEPT = 'finds'; // storage key: { [find id]: true }, only ever added to
const DIG = 450; // ms the shaft takes
const FETCH = 900; // ms to see where the find lay, before its card comes

const ARMED = 400; // ms before "Weiter" and the names take a tap: the tap before may come twice
const HOLD = [380, 70]; // ms until a held fine button repeats, and between repeats
const STILL = 300; // ms the line has to rest after a finger moved it, before "Graben!" takes a tap: a slip beside the button digs nothing
const KEYS = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 };
const NO_TEACH = { active: false, point() {}, done() {} };

const SHARP = [2, 2, 1.5, 1.25]; // px of the screen per px of the page in the painting, at most, for each step of detail (fidelity.js)

const HILL_AT = 100, HILL_UP = 12; // px: the hill on the left has its top so far from the window's edge, and so high over the ground
export const options = { confirmLeave: true, quiet: true }; // it paints its own place (pit.js)

export function start(stage, { friend, grade, random, fresh, say, nod, finish, teach = NO_TEACH, time, hour }) {
    const round = newRound({ grade, random, fresh, closed: closed() }), { band } = round;
    const nameOf = (id) => DIG_FINDS.find((find) => find.id === id);
    let index = 0, right = 0, depth = 0, moved = false, busy = false, known = [];
    load(KEPT, {}).then((kept) => { known = [...new Set([...knownOf(kept), ...known])]; count(); }).catch(() => {});

    const screen = document.createElement('div');
    screen.className = 'dig';
    screen.innerHTML = `
        <canvas class="dig-pit" aria-hidden="true"></canvas>
        <div class="dig-cut${band.top < 0 ? ' high' : ''}" tabindex="0" role="slider"></div>
        <div class="dig-card" hidden></div>
        <div class="dig-foot">
            <div class="dig-tools">
                <button type="button" class="secondary dig-fine" data-way="-1" aria-label="${TEXT.up}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-8 7 8"/></svg></button>
                <button type="button" class="secondary dig-fine" data-way="1" aria-label="${TEXT.down}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 8 7-8"/></svg></button>
                <button type="button" class="dig-go act" disabled>${TEXT.dig}</button>
            </div>
            <div class="dig-after" hidden><button type="button" class="secondary act dig-open"></button><button type="button" class="dig-on act">${TEXT.on}</button></div>
            <div class="dig-names" tabindex="-1" hidden></div>
        </div>`;
    const $ = (selector) => screen.querySelector(selector);
    const [area, card, tools, afterwards, names, go, open] = [$('.dig-cut'), $('.dig-card'), $('.dig-tools'), $('.dig-after'), $('.dig-names'), $('.dig-go'), $('.dig-open')];
    for (const button of [go, open, $('.dig-on')]) reply(button);
    const cut = drawCut(area, round);
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms); // the game may be closed meanwhile
    const count = () => { open.textContent = TEXT.shelf(known.length); };
    const armed = (element) => { element.classList.add('waiting'); after(ARMED, () => element.classList.remove('waiting')); };

    let resting = null;
    /** A finger moved the line: "Graben!" waits a moment. */
    function touched() {
        clearTimeout(resting);
        go.classList.add('waiting');
        resting = after(STILL, () => go.classList.remove('waiting'));
    }

    function set(to) {
        if (busy) return;
        const next = snapped(band, to);
        if (next === depth && moved) return;
        depth = next;
        cut.mark(depth);
        if (!moved) { moved = true; go.disabled = false; teach.point(go); }
    }

    function clue() {
        const now = round.clues[index];
        [depth, moved, busy] = [0, false, false];
        go.disabled = true;
        [area.hidden, card.hidden, tools.hidden, afterwards.hidden, names.hidden] = [false, true, false, true, true];
        cut.clear();
        cut.flag(now.flags, now.kind === 'row' ? now.sum[1] : 0);
        cut.mark(0);
        say(said(band, now));
        // the first step is the task itself: the dragon's line stays to be read
        teach.steps(() => (area.hidden || busy ? [] : [
            { on: area, line: said(band, now) },
            { on: area, line: 'Zieh die Linie in die Tiefe, in der der Schatz liegt.', way: () => cut.pull() },
            { on: go, line: 'Dann tippe auf „Graben!“', way: tapOn(go) },
        ]));
        area.focus({ preventScroll: true });
    }

    function dig(event) {
        if (busy || !moved || holding || (event?.detail > 0 && go.classList.contains('waiting'))) return; // event.detail 0: Enter or space
        busy = true;
        go.disabled = true;
        const now = round.clues[index], hit = isRight(now, depth), find = nameOf(now.find);
        emit('dig:dig');
        screen.classList.toggle('earthy', index === CLUES - 1 && now.again && isRiddle(find, grade));
        cut.dig(depth, hit ? find.id : null);
        after(DIG, () => {
            if (hit) { right += 1; teach.done(); } else teach.point(null);
            counted(chapterOf(band, now), hit); // every find has one dig
            emit(hit ? 'dig:right' : 'dig:off');
            if (hit) nod(); else again(go);
            say(hit ? oneOf(random, TEXT.right) : told(band, now));
            if (!hit) { cut.mark(now.at); cut.dig(now.at, find.id); } // the dragon fetches it from where it lay
            after(hit ? FETCH : FETCH + READ_RIGHT, () => (now.again ? ask(find) : show(find)));
        });
    }

    /** The find itself, large, with its tag: name and one sentence. It is kept on the device at once. */
    function show(find) {
        known = [...known.filter((id) => id !== find.id), find.id]; // the newest last: the shelf reads its tag first
        count();
        update(KEPT, {}, (kept) => keptWith(kept, find.id)).catch(() => {});
        [area.hidden, card.hidden, tools.hidden, afterwards.hidden] = [true, false, true, false];
        card.dataset.find = find.id;
        card.innerHTML = `${findSvg(find.id)}<div class="dig-tag"><b>${find.name}</b><p>${factFor(find, grade)}</p></div>`;
        land(card.firstElementChild); // the find is laid down
        say('');
        armed(afterwards);
        $('.dig-on').focus({ preventScroll: true });
    }

    /** "Wie heißt dieser Fund?" – one the child has seen, three names. Right or not, the round goes on. */
    function ask(find) {
        const choices = namesFor(random, find.id, known), riddle = screen.classList.contains('earthy');
        [area.hidden, card.hidden, tools.hidden] = [true, false, true];
        card.dataset.find = find.id;
        card.innerHTML = `${findSvg(find.id)}${riddle ? `<div class="dig-tag"><b>?</b><p>${factFor(find, grade)}</p></div>` : ''}`;
        land(card.firstElementChild);
        say(riddle ? TEXT.riddle : TEXT.ask);
        [afterwards.hidden, names.hidden] = [true, false];
        armed(names);
        names.focus({ preventScroll: true }); // "Weiter" is gone: the keys 1, 2, 3 need a place inside the game
        names.replaceChildren(...choices.map((id) => {
            const button = Object.assign(document.createElement('button'), { type: 'button', textContent: nameOf(id).name });
            button.addEventListener('click', () => {
                if (names.classList.contains('waiting') || button.disabled) return;
                const named = names.children[choices.indexOf(find.id)];
                judged(names.children, named, button);
                screen.classList.remove('earthy');
                if (riddle) card.querySelector('b').textContent = find.name;
                if (id === find.id) { cheer(button); nod(); } else { again(button); hop(named, { delay: 250 }); }
                emit(id === find.id ? 'dig:right' : 'dig:off');
                say(id === find.id ? TEXT.named(find.name) : TEXT.misnamed(find.name));
                pause(screen, id === find.id ? READ_RIGHT : READ_MISSED, onward);
            });
            reply(button);
            return button;
        }));
        arrive([...names.children]);
    }

    function onward() {
        index += 1;
        if (index === CLUES) return finish(isWon(right), isWon(right) ? undefined : TEXT.lost(right, CLUES, friend.name));
        clue();
    }

    // the marker: a drag or a tap on the cut sets it where the finger is; the fine buttons and the keys move it by one step
    let dragging = false;
    // (not on the free edge above and below the ground: a thumb on its way to "Graben!" grazes that)
    area.addEventListener('pointerdown', (event) => {
        const ground = cut.ground.getBoundingClientRect();
        if (event.clientY < ground.top - 2 || event.clientY > ground.bottom + 2) return;
        dragging = true;
        area.setPointerCapture?.(event.pointerId);
        set(cut.depthAt(event.clientY));
        touched();
    });
    area.addEventListener('pointermove', (event) => { if (dragging) { set(cut.depthAt(event.clientY)); touched(); } });
    for (const end of ['pointerup', 'pointercancel']) area.addEventListener(end, () => { dragging = false; });
    let holding = null;
    const release = () => { clearTimeout(holding); clearInterval(holding); holding = null; };
    for (const button of screen.querySelectorAll('.dig-fine')) {
        const step = () => set(depth + Number(button.dataset.way) * band.step);
        button.addEventListener('pointerdown', () => { release(); step(); touched(); holding = setTimeout(() => { holding = setInterval(() => (screen.isConnected ? (step(), touched()) : release()), HOLD[1]); }, HOLD[0]); });
        for (const end of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(end, release);
        button.addEventListener('click', (event) => { if (event.detail === 0) step(); }); // Enter or space; a finger has stepped already
    }
    go.addEventListener('click', dig);
    open.addEventListener('click', () => { if (!afterwards.classList.contains('waiting')) openShelf(screen, { known, grade }, () => $('.dig-on').focus({ preventScroll: true })); });
    $('.dig-on').addEventListener('click', () => { if (!afterwards.classList.contains('waiting')) onward(); });
    screen.addEventListener('keydown', (event) => {
        if (screen.classList.contains('shelved')) return;
        if (!names.hidden) return void names.children[Number(event.key) - 1]?.click(); // the keys 1, 2, 3
        if (event.target !== area) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); return dig(); }
        if (!KEYS[event.key]) return;
        event.preventDefault();
        screen.classList.add('keys');
        set(depth + KEYS[event.key] * band.step);
    });

    /** Paints the pit anew where the window or the cut has another size than in the last picture. */
    let painted = '';
    async function paint() {
        const frame = stage.closest('.game'), reach = cut.reach();
        if (!frame || !reach) return;
        const all = boxOf(frame), hill = Math.min(HILL_AT, all.width * 0.2);
        const place = { width: all.width, height: all.height, ground: reach.ground - all.top, foot: reach.foot - all.top, top: [hill, reach.ground - all.top - HILL_UP] };
        const now = JSON.stringify(place);
        if (now === painted) return;
        painted = now;
        await paintPit($('.dig-pit'), place, cut.layers, { time, hour, white: isWinter(skyInside()), most: SHARP[fidelity()] });
    }

    stage.append(screen);
    count();
    clue();
    const resized = new ResizeObserver(() => { if (screen.isConnected) paint(); else resized.disconnect(); });
    resized.observe(area);
    return paint(); // the game comes into sight with its place
}
