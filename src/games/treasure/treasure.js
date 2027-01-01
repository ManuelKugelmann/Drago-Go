// "Schatzkarte" screen: a slip of paper says where the treasure lies, the child puts its mark on the map (a tap, a slide,
// or the arrow keys) and digs with the button. After the dig the right way is drawn; then the next slip comes.
// Some clues go the other way: the map shows the treasure and the child names its point with one of the buttons that then
// stand in the dig button's place (or with the keys 1, 2, 3).
import { tapOn } from '../hand.js';
import './treasure.css';
import { lights } from '../../kit/lights.js';
import { judged, reply } from '../../kit/reply.js';
import { again, arrive, fly, hop, right as cheer } from '../../motion.js';
import { pause, READ_MISSED, READ_RIGHT, toRead } from '../../pause.js';
import { pick as oneOf } from '../../tasks/chance.js';
import { closed } from '../../storage/learned.js';
import { explained } from '../../tasks/question.js';
import { TREASURE_FLAG, TREASURE_TEXT as TEXT } from '../../data/treasure.js';
import { answered as counted } from '../counted.js';
import { boxOf } from '../zoom.js';
import { CLUES, NEEDED, bandFor, chapterOf, isRight, isWon, newRound, slip } from './rules.js';
import { createBoard, fitOf } from './board.js';
import { drawWhatFails, iconImage } from './icons.js';

const KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

export function start(stage, { friend, grade, random, say, nod, finish, count, teach }) {
    const screen = document.createElement('div');
    screen.className = 'treasure';
    screen.innerHTML = `
        <div class="treasure-note sheet"><p class="treasure-title"></p><ol class="treasure-steps"></ol></div>
        <div class="treasure-map" tabindex="0"></div>
        <div class="treasure-choices" hidden></div>
        <button type="button" class="treasure-dig act" disabled>${TEXT.dig}</button>`;
    drawWhatFails(screen);
    const $ = (selector) => screen.querySelector(selector);
    reply($('.treasure-dig'));
    const way = lights(CLUES); // a lamp for every treasure
    count(way.node); // in the bubble's lower edge
    const [title, steps, map, dig, choices] = [$('.treasure-title'), $('.treasure-steps'), $('.treasure-map'), $('.treasure-dig'), $('.treasure-choices')];
    const lined = (lines) => steps.replaceChildren(...lines.map((line) => Object.assign(document.createElement('li'), { textContent: line })));

    // the slip is as high as its longest clue and the dragon's line stands, before the map is measured: so the map keeps its
    // size through the round
    const band = bandFor(grade, closed());
    screen.classList.toggle('treasure-points', band.kind !== 'way');
    title.innerHTML = `${band.kind === 'way' ? iconImage(TREASURE_FLAG.id) : ''}<span>\u00a0</span>`;
    lined(Array(band.kind === 'way' ? Math.max(...band.legs) : band.lines > 0 ? 2 : 1).fill('\u00a0'));
    stage.append(screen);
    say(TEXT.first(NEEDED, CLUES));
    $('.treasure-note').style.minHeight = `${boxOf($('.treasure-note')).height}px`; // not offsetHeight: that one is rounded, and the slip of the longest clue would be a part of a px higher than the others
    map.focus({ preventScroll: true }); // the arrow keys work at once
    const round = newRound({ grade, random, closed: closed(), fit: fitOf({ width: map.clientWidth, height: map.clientHeight }) });

    let current = 0, found = 0, picked = null, locked = false;
    const coins = [];
    const reading = () => Boolean(round.clues[current].choices);
    const board = createBoard(map, round.grid, round.marks, (spot) => {
        if (locked || reading()) return;
        picked = spot;
        board.show({ pick: spot });
        dig.disabled = false;
        teach.point(dig);
    });

    function show() {
        const clue = round.clues[current];
        way.now(current);
        [picked, locked, dig.disabled] = [null, false, true];
        [dig.hidden, choices.hidden] = [reading(), !reading()];
        if (choices.contains(document.activeElement)) map.focus({ preventScroll: true }); // the answer that was clicked goes: the keys stay with the map
        choices.replaceChildren(...(clue.choices ?? []).map((place) => {
            const button = Object.assign(document.createElement('button'), { type: 'button', textContent: TEXT.point(place.x, place.y) });
            button.addEventListener('click', () => settle(place));
            reply(button);
            return button;
        }));
        arrive([...choices.children]);
        title.innerHTML = clue.mark ? `${iconImage(clue.mark)}<span></span>` : '<span></span>';
        title.lastChild.textContent = clue.note.title;
        lined(clue.note.lines);
        board.show({ pick: null, holes: [], trace: null, coins: [...coins], flag: clue.mark === 'flag' ? clue.start : null, cross: reading() ? clue.at : null });
        say(current === 0 ? TEXT.first(NEEDED, CLUES) : reading() ? TEXT.read(current + 1, CLUES) : TEXT.next(current + 1, CLUES));
        // the first steps of the way, not all of it: the place is for the child to find
        teach.steps(() => (reading() ? [
            { on: map, line: 'Auf der Karte siehst du, wo der Schatz liegt.' },
            { on: choices, line: 'Tippe an, wie dieser Punkt heißt.', way: tapOn(...choices.children) }, // one of them
        ] : [
            { on: $('.treasure-note'), line: 'Auf dem Zettel steht, wo der Schatz liegt.' },
            { on: map, line: 'Setz dein Zeichen auf der Karte genau dorthin.', way: () => ({ points: clue.way.slice(0, 2).map(board.pointOf) }) },
            { on: dig, line: 'Dann tippe auf „Hier graben!“', way: tapOn(dig) },
        ]));
    }

    /** The child's answer: the place it digs at, or the point it read off the map. */
    function settle(spot) {
        if (locked) return;
        const clue = round.clues[current], right = isRight(clue, spot);
        [locked, dig.disabled] = [true, true];
        if (right) found += 1;
        counted(chapterOf(clue), right); // every clue has one dig
        if (right && !clue.choices) teach.done(); // a lucky answer among three does not end the hints for the mark and the dig
        else teach.point(null);
        way.set(current, right ? 'lit' : 'low');
        coins.push(clue.at);
        // what the child answered with (a point to tap, or the spade) hops and sends a star to the row, or shakes its head
        const touched = clue.choices ? choices.children[clue.choices.indexOf(spot)] : dig;
        const home = clue.choices && choices.children[clue.choices.findIndex((place) => isRight(clue, place))];
        judged(choices.children, home, touched);
        if (right) { cheer(touched); fly(touched, way.lamp(current)); nod(); } else {
            again(touched);
            if (home) hop(home, { delay: 250 });
        }
        if (clue.note.solved) lined(clue.note.solved);
        if (clue.choices) lined([TEXT.point(clue.at.x, clue.at.y)]);
        board.show({ pick: null, cross: null, holes: right ? [] : [spot], trace: clue.way, coins: [...coins] });
        const hint = TEXT[slip(clue, spot)];
        const words = right ? oneOf(random, TEXT.found) : hint ?? clue.why ?? (clue.note.solved ? TEXT.miscounted : TEXT.missed);
        say(right || hint ? words : explained(words)); // no sum is cut in two
        pause(screen, right ? READ_RIGHT : Math.max(READ_MISSED, toRead(words)), next);
    }

    const digHere = () => { if (picked && !reading()) settle(picked); };

    function next() {
        current += 1;
        if (current < CLUES) return show();
        const won = isWon(found);
        finish(won, won ? undefined : TEXT.lost(found, CLUES, friend.name, NEEDED));
    }

    dig.addEventListener('click', digHere);
    map.addEventListener('keydown', (event) => {
        if (locked) return;
        if (reading()) return void choices.children[Number(event.key) - 1]?.click(); // the keys 1, 2, 3
        if (event.key === 'Enter') return digHere();
        const step = KEYS[event.key];
        if (!step) return;
        event.preventDefault();
        picked = board.beside(picked ?? round.clues[current].start ?? { x: 0, y: 0 }, ...step);
        board.show({ pick: picked });
        dig.disabled = false;
    });

    show();
}
