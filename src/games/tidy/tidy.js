// "Aufräumhöhle" screen: a shelf with gaps, crates on the floor. The child works out which crate fits and puts it into its gap; there it shows how wide it is.
// A shelf that is full gets wiped.
import { openRoom } from '../../ar/room/room.js';
import './tidy.css';
import { artPath } from '../../art.js';
import { TIDY_TEXT as TEXT, TIDY_THINGS, tidyChapter } from '../../data/tidy.js';
import { emit } from '../../events.js';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly, hop, land, right as cheer } from '../../motion.js';
import { pause, READ_MISSED, READ_RIGHT } from '../../pause.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { chapterOf } from '../../tasks/chapters.js';
import { answered } from '../counted.js';
import { dragOver, goOver } from '../hand.js';
import { boxOf } from '../zoom.js';
import { draggable } from './drag.js';
import { wipeDust } from './dust.js';
import { ALL, NEEDED, awayFrom, isWon, newRound, put, sizeOf, written } from './rules.js';

const BETWEEN = 13, REACH = 34, ROOM = 46; // px: a board is so thick; so near to a gap a crate still falls into it; what the plates and posts take beside the boards
const TOO_OLD = 6; // grade: from here on a room is nobody's business
const SMALL = 11; // px a place: narrower, the things in a crate are not drawn one by one
const element = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text != null) node.textContent = text; return node; };

export const options = { stands: [
    { on: '.tidy-shelf', x: 0.2, y: 0.03, high: 170 },
    { painted: [2048, 1344], x: 0.4, y: 0.735, high: 150, part: 0.25, clear: '.tidy-floor' }, // in the light of the lantern, beside the shelf (game-tidy-wide)
] };

export function start(stage, { friend, grade, random, fresh, say, glad, nod, watch, finish, count, teach }) {
    const round = newRound({ grade, random, closed: closed() }), things = fresh.take(random, TIDY_THINGS, round.length), way = lights(ALL);
    const root = element('div', 'tidy'), wall = element('div', 'tidy-wall'), floor = element('div', 'tidy-floor');
    count(way.node); // in the bubble's lower edge
    root.append(wall, floor);
    stage.append(root);
    let current = 0, done = 0, right = 0, busy = false, chosen = null, gaps = [], frame = null;
    const shelf = () => round[current], chapter = () => tidyChapter(shelf(), (id) => chapterOf(id, grade));

    const crate = (value, className, tag = 'div') => { const node = element(tag, `tidy-crate ${className}`); node.append(element('b', '', written(value, shelf().form))); return node; };

    /** The shelf in its gaps: every board a row of crates, the empty places between them are what is tapped. */
    function build() {
        frame = Object.assign(element('div', `tidy-shelf tidy-${shelf().kind}`), { shelf: shelf() });
        frame.style.setProperty('--thing', `url(${artPath(`things/${things[current]}`)})`);
        gaps = [];
        shelf().boards.forEach((board, index) => {
            const line = element('div', 'tidy-board'), plate = element('span', 'tidy-plate', shelf().kind === 'rows' ? board.rows : written(board.whole, shelf().form));
            line.append(plate);
            board.crates.forEach((one, place) => {
                if (!one.gap) { line.append(crate(one.value, 'stands')); return; }
                const node = element('button', 'tidy-gap', shelf().kind === 'rows' ? one.places : '?'), gap = shelf().gaps.find((each) => each.board === index && each.crate === place);
                node.type = 'button';
                node.setAttribute('aria-label', shelf().kind === 'rows' ? `Lücke: ${board.rows} Reihen, ${one.places} Plätze` : `Lücke im Brett bis ${written(board.whole, shelf().form)}`);
                node.addEventListener('click', () => { if (!busy && chosen) settle(chosen, state); });
                const state = { ...gap, node, line, missed: false, full: false };
                gaps.push(state);
                line.append(node);
            });
            frame.append(line);
        });
        frame.classList.toggle('tidy-long', [...frame.querySelectorAll('.tidy-plate')].some((plate) => plate.textContent.length > 2));
        wall.replaceChildren(frame);
        floor.replaceChildren(...shelf().loose.map(({ value }) => {
            const node = crate(value, 'loose', 'button');
            node.type = 'button';
            node.dataset.value = value;
            draggable(node, root, {
                may: () => !busy, tap: () => choose(node === chosen ? null : node),
                over: (x, y) => { choose(node); light(nearest(x, y)); },
                drop: (x, y) => { const gap = nearest(x, y); light(null); if (gap) settle(node, gap); },
            });
            return node;
        }));
        lay();
        arrive([...frame.querySelectorAll('.stands')]);
        arrive([...floor.children], undefined, { after: 200 });
    }
    /** As large as the wall allows. Crates in rows are true to size: a place is as wide as it is high. */
    function lay() {
        if (!frame) return;
        const { boards } = frame.shelf, room = ROOM + (frame.classList.contains('tidy-long') ? 22 : 0), { unit, high } = sizeOf(frame.shelf, wall.clientWidth - room, wall.clientHeight - 9, BETWEEN);
        frame.style.setProperty('--unit', `${unit}px`);
        frame.classList.toggle('tidy-small', unit < SMALL);
        frame.querySelectorAll('.tidy-board').forEach((line, i) => { // while it is wiped the dust lies there, too
            const { crates } = boards[i];
            line.style.cssText = `width:${unit * crates.reduce((sum, one) => sum + one.places, 0)}px;height:${high[i]}px;--rows:${boards[i].rows}`;
            [...line.children].slice(1, crates.length + 1).forEach((node, k) => { node.style.width = `${unit * crates[k].places}px`; });
        });
    }

    const choose = (node) => { if (node === chosen) return; chosen?.classList.remove('chosen'); chosen = node; node?.classList.add('chosen'); if (node) watch(node); };
    const light = (gap) => { for (const one of gaps) one.node.classList.toggle('lit', one === gap); };
    /** The gap a crate falls into when it is let go at a point of the game. */
    function nearest(x, y) {
        const at = boxOf(root), away = gaps.filter((one) => !one.full).map((gap) => { const { left, top, right: end, bottom } = boxOf(gap.node); return { gap, far: awayFrom({ left: left - at.left, top: top - at.top, right: end - at.left, bottom: bottom - at.top }, x, y) }; });
        const best = away.sort((a, b) => a.far - b.far)[0];
        return best && best.far < REACH ? best.gap : null;
    }

    /** A crate goes into a gap and opens: now one sees how wide it is. */
    function settle(node, gap) {
        busy = true;
        choose(null);
        const value = Number(node.dataset.value), it = put(shelf(), gap, value), { kind } = shelf(), stands = crate(value, 'stands');
        stands.style.width = `calc(var(--unit) * ${it.places})`;
        node.classList.add('away');
        gap.node.replaceWith(stands);
        gap.full = true;
        land(stands);
        emit(it.right ? 'tidy:right' : 'tidy:off');
        if (it.right) {
            teach.done();
            way.set(done, gap.missed ? 'low' : 'lit');
            if (!gap.missed) { right += 1; answered(chapter(), true); }
            say(`${pick(random, TEXT.right)} ${TEXT.fits[kind](it.says)}`);
            cheer(stands);
            fly(stands, way.lamp(done));
            nod();
            done += 1;
            if (gaps.every((one) => one.full)) { pause(root, READ_RIGHT, clean); return; }
            way.now(done);
            busy = false;
            return;
        }
        if (!gap.missed) answered(chapter(), false);
        gap.missed = true;
        const { places } = shelf().boards[gap.board].crates[gap.crate];
        stands.classList.add(it.places > places ? 'wide' : 'narrow');
        // what is too wide stands before its neighbours, and its board keeps its places; its number stays over the gap (tidy.css)
        stands.style.marginRight = `calc(var(--unit) * ${places - it.places})`;
        stands.style.setProperty('--gap', places);
        say(kind === 'rows' ? TEXT.offRows(it.says) : TEXT.offWhole(it.says));
        again(stands, { delay: 260 });
        pause(root, READ_MISSED, () => {
            stands.replaceWith(gap.node);
            gap.full = false;
            node.classList.remove('away');
            arrive([node]);
            hop(gap.node);
            busy = false;
        });
    }

    async function clean() {
        floor.replaceChildren();
        const { width, height } = boxOf(frame);
        emit('tidy:shelf');
        [...frame.querySelectorAll('.stands')].forEach((one, i) => hop(one, { delay: i * 40, high: 5 }));
        say(TEXT.wipe);
        teachWipe();
        await wipeDust(frame, width, height);
        if (!root.isConnected) return;
        glad();
        current += 1;
        if (current < round.length) { show(); return; }
        const won = isWon(right);
        // the child's own room: who is older finds it in the dragon book and is not asked
        if (won && grade < TOO_OLD) finish(won, TEXT.room, { label: TEXT.toRoom, run: () => openRoom(friend, { growth: friend.growth }) });
        else finish(won, won ? TEXT.won(friend.name, right, ALL) : TEXT.lost(friend.name, right, ALL, NEEDED));
    }
    const teachWipe = () => teach.point(null, undefined, goOver(frame, [[0.15, 0.3], [0.85, 0.3], [0.15, 0.7], [0.85, 0.7]]));

    function show() {
        busy = false;
        chosen = null;
        build();
        say(current ? pick(random, TEXT.next) : TEXT.start);
        way.now(done);
        teach.steps(() => {
            const gap = gaps.find((one) => !one.full), node = gap && [...floor.children].find((one) => Number(one.dataset.value) === gap.value && !one.classList.contains('away'));
            return node ? [
                { on: gap.node, line: 'Im Regal ist eine Lücke.' },
                { on: floor, line: 'Rechne aus, welche Kiste genau passt, und zieh sie hinein.', way: dragOver(node, gap.node) },
            ] : [];
        });
    }

    const sizes = new ResizeObserver(() => { if (root.isConnected) lay(); else sizes.disconnect(); });
    sizes.observe(wall);
    show();
}
