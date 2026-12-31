// "Schulheft": the exercise book in the library. A book of the shelf opens the chapters of its subject, every line with five lamps that light up with the right answers;
// a line opens its chapter: how it is done in a few steps, two tasks that are worked out, or the words of a list. "Zeig es mir" teaches it step by step on the same page (lesson.js), "Üben" asks tasks of just this chapter.
import '../storage/page.css';
import '../storage/subjects.css';
import './lessons.css';
import { hangAmbient } from '../ambient/hang.js';
import { element } from '../base/dom.js';
import { SUBJECTS } from '../data/dragons.js';
import { HELP } from '../data/growing.js';
import { LESSON_TEXT } from '../data/lessonText.js';
import { NATURE_SUBJECT } from '../data/natureLessons.js';
import { mountDragon } from '../dragons/canvas.js';
import { emit } from '../events.js';
import { appear, pictures } from '../kit/appear.js';
import { figureOf } from '../kit/figure.js';
import { glanceAt } from '../kit/glances.js';
import { lights } from '../kit/lights.js';
import { seenOf } from '../kit/seen.js';
import { fetchSome, pictureOf } from '../kit/task-picture.js';
import { arrive } from '../motion.js';
import { cornersOf, leaves, runOn, turnPage, wipeToTurn } from '../page-turn.js';
import { asSignpost } from '../signpost.js';
import { rightIn } from '../storage/chapters.js';
import { openGrowing, openedGrowing } from '../storage/growing.js';
import { asked, closed, practice } from '../storage/learned.js';
import { className } from '../storage/grade-value.js';
import { stagesNow } from '../storage/topics.js';
import { LAMPS } from '../tasks/chapters.js';
import { TABLE } from '../tasks/known.js';
import { schoolNow } from '../tasks/school.js';
import { newTask } from '../tasks/tasks.js';
import { picturesFor } from '../tasks/language.js';
import { drawable } from '../tasks/nature.js';
import { teach } from './lesson.js';
import { SAYS, examplesOf, isQuiet, isReading, linesOf, natureName, nextNew, openingQuestion, quietLines, quietQuestions, readExamples, stepsOf, wordsOf } from './lines.js';
import { createTurns, lessonOf } from './plan.js';
import { askQuietly } from './quiet.js';
import { scriptsOf } from './scripts/index.js';
import { timesTable } from './times-table.js';

const TABLED = ['math:times', 'math:divide']; // their sums are known by heart one after the other
const ROW_PX = 52, PLACE = 'deep/library-behind', PAINTED = [768, 1344];
const nextLesson = createTurns(Math.floor(Math.random() * 420)); // since the game was opened (420: every number of scripts up to 7 divides it)
const large = (name) => name[0].toUpperCase() + name.slice(1);

function lamps(number) {
    const row = lights(LAMPS);
    row.all(Array.from({ length: LAMPS }, (_, index) => (index < number ? 'lit' : '')));
    return row.node;
}

/** A task of just this chapter. */
const dealt = (chapter, grade) => () => newTask({ grade, random: Math.random, closed: closed(), only: drawable(chapter), shown: () => true });

/** The table of the times tables with all that the child knows by heart (times-table.js); fresh: what is written in just now. */
function tableOf(fresh) {
    const known = practice.known(), table = element('div', 'lessons-table');
    table.innerHTML = timesTable({ known, returning: practice.returns, fresh });
    table.setAttribute('role', 'img');
    table.setAttribute('aria-label', LESSON_TEXT.tableSaid(known.length, TABLE.length));
    return [table, element('p', 'lessons-step', known.some(practice.returns) ? LESSON_TEXT.tablePale : known.length === TABLE.length ? LESSON_TEXT.tableFull : LESSON_TEXT.table)];
}

/** What a chapter page says, as pieces that run on over pages. */
function piecesOf(chapter, grade, fresh = []) {
    const words = wordsOf(chapter);
    if (words.length) return words.map(({ de, other }) => { const row = element('p', 'lessons-word'); row.append(element('span', '', de), element('b', '', other)); return row; });
    const steps = [...(TABLED.includes(chapter.id) ? tableOf(fresh) : []), ...stepsOf(chapter, grade).map((text) => element('p', 'lessons-step', text))];
    if (isQuiet(chapter)) return steps;
    const examples = (isReading(chapter) ? readExamples(chapter, grade, Math.random) : examplesOf(dealt(chapter, grade))).map(({ text, answer, why, figure, picture, seen }) => {
        const piece = element('div', 'lessons-example'), sum = element('p', '', text);
        if (answer) sum.append(' ', element('b', '', answer));
        piece.append(...(picture ? [pictureOf(picture)] : []), ...(seen ? [seenOf(seen, true)] : []), sum, element('small', '', why), ...(figure ? [figureOf(figure)] : []));
        return piece;
    });
    return [...steps, element('h4', '', 'Zum Beispiel'), ...examples];
}

/** friend: the dragon that learns along. practise(chapter): asks tasks of it, resolves when the child has enough. fresh: the book falls open at what is new for the child. taught: the id of a chapter that is shown at once; from its page the way out leads straight out of the book. Resolves when the book is closed. */
export async function openLessons({ friend, grade, practise, fresh = false, taught = null }) {
    for (const subject of Object.keys(SUBJECTS)) fetchSome(picturesFor(subject, grade));
    let stageOf = await stagesNow(grade), opened = await openedGrowing();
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
                <div class="lessons-ways" hidden><button type="button" class="lessons-do lessons-show">${LESSON_TEXT.show}</button><button type="button" class="lessons-do lessons-practise"></button></div></div>`;
        screen.style.setProperty('--many', subjects.length);
        const $ = (selector) => screen.querySelector(selector), page = $('.page'), text = $('.lessons-text'), title = $('.page h3');
        let subject = subjects.includes(taught?.split(':')[0]) ? taught.split(':')[0] : subjects.includes(asked(friend.subject)) ? asked(friend.subject) : subjects[0], chapter = null, at = 0, pages = [], lines = [], pieces = [], room = 0, listAt = 0, busy = false, lesson = null;
        const seen = [], isShut = (one) => lines.find((line) => line.chapter.id === one?.id)?.state === 'shut';

        function row({ chapter: { id, name }, lamps: lit, state }) {
            const line = element('button', 'lessons-line'), says = element('span', '', large(name));
            line.type = 'button';
            line.dataset.chapter = id;
            line.dataset.state = state;
            says.append(element('small', '', SAYS[state]));
            line.append(says, ...(lit === null ? [] : [lamps(lit)]));
            line.setAttribute('aria-label', [large(name), SAYS[state], ...(lit === null ? [] : [`${lit} von ${LAMPS} Lampen`])].join(', '));
            return line;
        }
        function head() {
            title.replaceChildren(chapter ? large(chapter.name) : `${nameOf(subject)}, ${className(schoolNow(), grade)}`);
            if (chapter && !isQuiet(chapter)) title.append(lamps(lines.find((line) => line.chapter.id === chapter.id).lamps));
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
            if (lesson) { lesson.fit(); return; }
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
            glanceAt(live, $('.lessons-dragon'), [text]);
        }
        function read() { lines = [...linesOf(subject, grade, { rightIn, stageOf, closed: closed(), isWeak: practice.isWeak }), ...(subject === NATURE_SUBJECT ? quietLines(grade, opened) : [])]; }
        function shelf() {
            for (const book of screen.querySelectorAll('.lessons-shelf .school-book')) { book.hidden = Boolean(chapter); book.setAttribute('aria-pressed', String(book.dataset.book === subject)); }
            $('.lessons-ways').hidden = !chapter;
            $('.lessons-show').hidden = isQuiet(chapter);
            $('.lessons-practise').textContent = isShut(chapter) ? LESSON_TEXT.quietOpen : isQuiet(chapter) ? LESSON_TEXT.quiet : LESSON_TEXT.practise;
            screen.classList.toggle('quiet', isQuiet(chapter));
        }
        /** Another page of the book: forward, or back to the one before. */
        function open(next, forward) {
            turnPage(page, forward, () => {
                if (next && !chapter) listAt = at;
                [chapter, at] = [next, next ? 0 : listAt];
                fill();
                shelf();
                measure();
            });
            if (next) { arrive([...screen.querySelectorAll('.lessons-do')]); if (!isQuiet(next)) live.action('talk', { seconds: 2 }); }
        }
        function turn(forward) {
            if (!lesson && pages[at + (forward ? 1 : -1)]) turnPage(page, forward, () => { at += forward ? 1 : -1; write(); });
        }
        /** The dragon shows how it is done; every other time in another way, with other numbers and words. */
        function show() {
            if (lesson || busy) return;
            const language = SUBJECTS[subject]?.name;
            begin(teach({
                steps: lessonOf({ kind: chapter.kind, grade, random: Math.random, scripts: nextLesson(chapter.id, scriptsOf(chapter, grade), !rightIn(chapter.id)), steps: stepsOf(chapter, grade), words: wordsOf(chapter), language, deal: dealt(chapter, grade) }),
                live, root: screen,
                onStep: (done, all) => { $('.page-number').textContent = LESSON_TEXT.progress(done, all); },
                onAlone: () => { emit('task:right', { chapter: chapter.id }); emit('lesson:done'); read(); head(); },
                onDone: () => shut().then(ask),
            }));
        }
        /** What stands on the page of the open chapter. */
        function fill() { pieces = !chapter ? [] : isShut(chapter) ? [element('p', 'lessons-step', LESSON_TEXT.quietShut)] : piecesOf(chapter, grade); }
        /** One question opens a chapter on growing up, for good; with a wrong answer another one waits. */
        function askToOpen() {
            if (lesson) return;
            begin(askQuietly({ questions: [openingQuestion(chapter, grade, Math.random, seen)], tries: 1, missed: LESSON_TEXT.quietNext, async onDone(right) {
                if (right) opened = await openGrowing(chapter.kind);
                read();
                fill();
                shelf();
                shut();
            } }));
        }
        /** The questions of a chapter on growing up. */
        function askQuiet() {
            if (lesson) return;
            begin(askQuietly({ questions: quietQuestions(chapter, grade, Math.random), last: HELP, onStep: (which, all) => { $('.page-number').textContent = LESSON_TEXT.quietProgress(which, all); }, onDone: shut }));
        }
        function begin(next) {
            lesson = next;
            turnPage(page, true, () => {
                screen.classList.add('teaching');
                screen.append(...lesson.parts);
                text.classList.remove('list');
                text.style.gridTemplateRows = '';
                text.replaceChildren(lesson.board);
                corners(0, 1);
                lesson.start();
            });
        }
        /** Back from the lesson to the page of its chapter. */
        const shut = () => new Promise((there) => {
            lesson.leave();
            turnPage(page, false, () => {
                for (const part of lesson.parts) part.remove();
                lesson = null;
                screen.classList.remove('teaching');
                measure();
                there();
            });
        });
        async function ask() {
            if (busy) return;
            busy = true;
            const known = practice.known();
            await practise(drawable(chapter));
            busy = false;
            if (!screen.isConnected) return;
            stageOf = await stagesNow(grade);
            read();
            const fresh = practice.known().filter((fact) => !known.includes(fact));
            if (TABLED.includes(chapter?.id)) { pieces = piecesOf(chapter, grade, fresh); at = fresh.length ? 0 : at; measure(); } else write();
        }
        function close() {
            if (lesson) { if (lesson.board.isConnected) shut(); return; }
            if (chapter && !straight) { open(null, false); return; }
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
            } else if (hit.matches('.lessons-show')) show();
            else if (hit.matches('.lessons-do')) { if (isShut(chapter)) askToOpen(); else if (isQuiet(chapter)) askQuiet(); else ask(); }
            else close();
        });
        screen.addEventListener('keydown', (event) => { if (/^Arrow(Left|Right)$/.test(event.key)) turn(event.key === 'ArrowRight'); });
        const corners = cornersOf(page, turn);
        wipeToTurn(page, turn);
        asSignpost($('.lessons-close'));
        const still = hangAmbient($('.lessons-place'), PLACE, { size: PAINTED });
        document.body.append(screen);
        appear(screen, pictures(['deep/library-behind']));
        const live = mountDragon($('.lessons-dragon'), friend, { mood: 'curious', growth: friend.growth, ground: true, look: 'child', place: { name: 'library', much: 1 } });
        live.feel($('.lessons-dragon'), undefined, { quiet: () => busy || Boolean($('.page-turning')) }); // poked and stroked
        read();
        shelf();
        measure();
        const straight = taught && lines.find((line) => line.chapter.id === taught), next = fresh && nextNew(lines);
        if (straight) {
            chapter = straight.chapter;
            fill();
            shelf();
            measure();
            show();
        } else if (next) open(next.chapter, true);
        const sizes = new ResizeObserver(measure);
        sizes.observe(text);
        $('.lessons-close').focus({ preventScroll: true });
    });
}
