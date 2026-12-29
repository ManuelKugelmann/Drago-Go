// "Schulheft": the exercise book in the library. A book of the shelf opens the chapters of its subject, every line with five lamps that light up with the right answers;
// a line opens its chapter: how it is done in a few steps, two tasks that are worked out, or the words of a list. "Üben" asks tasks of just this chapter.
import '../storage/topics.css';
import '../storage/subjects.css';
import './lessons.css';
import { hangAmbient } from '../ambient/hang.js';
import { element } from '../base/dom.js';
import { SUBJECTS } from '../data/dragons.js';
import { NATURE_SUBJECT } from '../data/natureLessons.js';
import { mountDragon } from '../dragons/canvas.js';
import { figureOf } from '../kit/figure.js';
import { lights } from '../kit/lights.js';
import { seenOf } from '../kit/seen.js';
import { fetchSome, pictureOf } from '../kit/task-picture.js';
import { arrive } from '../motion.js';
import { cornersOf, leaves, runOn, turnPage, wipeToTurn } from '../page-turn.js';
import { asSignpost } from '../signpost.js';
import { rightIn } from '../storage/chapters.js';
import { asked, closed, practice } from '../storage/learned.js';
import { stagesNow } from '../storage/topics.js';
import { LAMPS } from '../tasks/chapters.js';
import { newTask } from '../tasks/tasks.js';
import { picturesFor } from '../tasks/language.js';
import { drawable } from '../tasks/nature.js';
import { SAYS, examplesOf, linesOf, natureName, stepsOf, wordsOf } from './lines.js';

const ROW_PX = 52, PLACE = 'deep/library-behind', PAINTED = [768, 1344];
const large = (name) => name[0].toUpperCase() + name.slice(1);

function lamps(number) {
    const row = lights(LAMPS);
    row.all(Array.from({ length: LAMPS }, (_, index) => (index < number ? 'lit' : '')));
    return row.node;
}

/** What a chapter page says, as pieces that run on over pages. */
function piecesOf(chapter, grade) {
    const words = wordsOf(chapter);
    if (words.length) return words.map(({ de, other }) => { const row = element('p', 'lessons-word'); row.append(element('span', '', de), element('b', '', other)); return row; });
    const steps = stepsOf(chapter, grade).map((text) => element('p', 'lessons-step', text));
    const examples = examplesOf(() => newTask({ grade, random: Math.random, closed: closed(), only: drawable(chapter), shown: () => true })).map(({ text, answer, why, figure, picture, seen }) => {
        const piece = element('div', 'lessons-example'), sum = element('p', '', text);
        if (answer) sum.append(' ', element('b', '', answer));
        piece.append(...(picture ? [pictureOf(picture)] : []), ...(seen ? [seenOf(seen, true)] : []), sum, element('small', '', why), ...(figure ? [figureOf(figure)] : []));
        return piece;
    });
    return [...steps, element('h4', '', 'Zum Beispiel'), ...examples];
}

/** friend: the dragon that learns along. practise(chapter): asks tasks of it, resolves when the child has enough. Resolves when the book is closed. */
export async function openLessons({ friend, grade, practise }) {
    for (const subject of Object.keys(SUBJECTS)) fetchSome(picturesFor(subject, grade));
    let stageOf = await stagesNow(grade);
    const subjects = Object.keys(SUBJECTS).filter((id) => asked(id) === id && linesOf(id, grade, { rightIn, stageOf, closed: closed(), isWeak: practice.isWeak }).length).concat(NATURE_SUBJECT);
    const nameOf = (id) => SUBJECTS[id]?.name ?? natureName(grade);

    return new Promise((done) => {
        const screen = element('div', 'lessons moves');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', 'Schulheft');
        screen.innerHTML = `
            <div class="lessons-place" aria-hidden="true"></div>
            <header class="top-signs"><h2 class="hanging-sign">Schulheft</h2><button type="button" class="lessons-close secondary">Zurück</button></header>
            <div class="lessons-book"><div class="page"><h3></h3><div class="lessons-text"></div></div><p class="page-number" role="status"></p></div>
            <div class="lessons-dragon" aria-hidden="true"></div>
            <div class="lessons-shelf">${subjects.map((id) => `<button type="button" class="school-book" data-book="${id}" aria-label="${nameOf(id)}"></button>`).join('')}
                <button type="button" class="lessons-do" hidden>Üben</button></div>`;
        screen.style.setProperty('--many', subjects.length);
        const $ = (selector) => screen.querySelector(selector), page = $('.page'), text = $('.lessons-text'), title = $('.page h3');
        let subject = subjects.includes(asked(friend.subject)) ? asked(friend.subject) : subjects[0], chapter = null, at = 0, pages = [], lines = [], pieces = [], room = 0, listAt = 0, busy = false;

        function row({ chapter: { id, name }, lamps: lit, state }) {
            const line = element('button', 'lessons-line'), says = element('span', '', large(name));
            line.type = 'button';
            line.dataset.chapter = id;
            line.dataset.state = state;
            says.append(element('small', '', SAYS[state]));
            line.append(says, lamps(lit));
            line.setAttribute('aria-label', `${large(name)}, ${SAYS[state]}, ${lit} von ${LAMPS} Lampen`);
            return line;
        }
        function head() {
            title.replaceChildren(chapter ? large(chapter.name) : `${nameOf(subject)}, ${grade}. Klasse`);
            if (chapter) title.append(lamps(lines.find((line) => line.chapter.id === chapter.id).lamps));
        }
        function write() {
            head();
            text.classList.toggle('list', !chapter);
            text.style.gridTemplateRows = chapter ? '' : `repeat(${room}, 1fr)`;
            text.replaceChildren(...(chapter ? pieces.slice(...pages[at]) : pages[at].items.map(row)));
            $('.page-number').textContent = pages.length > 1 ? `Seite ${at + 1} von ${pages.length}` : '';
            corners(at, pages.length);
        }
        /** How much fits on a page; the page that is open stays open as far as it is there. */
        function measure() {
            text.classList.toggle('list', !chapter);
            text.style.gridTemplateRows = '';
            head();
            if (chapter) {
                text.replaceChildren(...pieces);
                const tops = pieces.map((piece) => piece.offsetTop), end = pieces.at(-1).offsetTop + pieces.at(-1).offsetHeight;
                pages = runOn(tops.map((top, index) => (tops[index + 1] ?? end) - top), text.clientHeight, pieces.map((piece) => piece.tagName === 'H4'));
            } else {
                text.replaceChildren(...lines.map(row)); // all of them, to see how high the longest name gets
                const highest = Math.max(ROW_PX, ...[...text.children].map((line) => line.offsetHeight));
                room = Math.max(1, Math.floor(text.clientHeight / highest));
                pages = leaves([lines], room);
            }
            at = Math.min(at, pages.length - 1);
            write();
        }
        function read() { lines = linesOf(subject, grade, { rightIn, stageOf, closed: closed(), isWeak: practice.isWeak }); }
        function shelf() {
            for (const book of screen.querySelectorAll('.lessons-shelf .school-book')) { book.hidden = Boolean(chapter); book.setAttribute('aria-pressed', String(book.dataset.book === subject)); }
            $('.lessons-do').hidden = !chapter;
        }
        /** Another page of the book: forward, or back to the one before. */
        function open(next, forward) {
            turnPage(page, forward, () => {
                if (next && !chapter) listAt = at;
                [chapter, at] = [next, next ? 0 : listAt];
                pieces = next ? piecesOf(next, grade) : [];
                shelf();
                measure();
            });
            if (next) { arrive([$('.lessons-do')]); live.action('talk', { seconds: 2 }); }
        }
        function turn(forward) {
            if (pages[at + (forward ? 1 : -1)]) turnPage(page, forward, () => { at += forward ? 1 : -1; write(); });
        }
        async function ask() {
            if (busy) return;
            busy = true;
            await practise(drawable(chapter));
            busy = false;
            if (!screen.isConnected) return;
            stageOf = await stagesNow(grade);
            read();
            write();
        }
        function close() {
            if (chapter) { open(null, false); return; }
            sizes.disconnect();
            still();
            live.destroy();
            screen.remove();
            done();
        }

        screen.addEventListener('click', (event) => {
            const hit = event.target.closest('[data-chapter], [data-book], .lessons-do, .lessons-close');
            if (!hit) return;
            if (hit.dataset.chapter) open(lines.find((line) => line.chapter.id === hit.dataset.chapter).chapter, true);
            else if (hit.dataset.book) {
                if (hit.dataset.book === subject) return;
                const forward = subjects.indexOf(hit.dataset.book) > subjects.indexOf(subject);
                turnPage(page, forward, () => { [subject, at] = [hit.dataset.book, 0]; read(); shelf(); measure(); });
            } else if (hit.matches('.lessons-do')) ask();
            else close();
        });
        screen.addEventListener('keydown', (event) => { if (/^Arrow(Left|Right)$/.test(event.key)) turn(event.key === 'ArrowRight'); });
        const corners = cornersOf(page, turn);
        wipeToTurn(page, turn);
        asSignpost($('.lessons-close'));
        const still = hangAmbient($('.lessons-place'), PLACE, { size: PAINTED });
        document.body.append(screen);
        const live = mountDragon($('.lessons-dragon'), friend, { mood: 'curious', growth: friend.growth, ground: true, look: 'child', place: { name: 'library', much: 1 } });
        live.feel($('.lessons-dragon'), undefined, { quiet: () => busy || Boolean($('.page-turning')) }); // poked and stroked
        read();
        shelf();
        measure();
        const sizes = new ResizeObserver(measure);
        sizes.observe(text);
        $('.lessons-close').focus({ preventScroll: true });
    });
}
