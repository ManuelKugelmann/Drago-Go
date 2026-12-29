// For whoever checks the content: every question of the game with its right and its wrong answers, by subject and class, with a search. What is worked
// out anew each time is shown in samples. A row that is wrong is noted by a tap; all noted ones are copied as text. Opened by ?questions in the address,
// or from the page of all games (lineup.js). Nothing here is linked for children.
import './lineup.css';
import './questions.css';
import { SUBJECTS } from '../data/dragons.js';
import { figureOf } from '../kit/figure.js';
import { seenOf } from '../kit/seen.js';
import { pictureOf } from '../kit/task-picture.js';
import { load, save } from '../storage/storage.js';
import { GRADES, LISTS } from './question-lists.js';
import { BOARDS, SAMPLES } from './question-samples.js';

const NOTED = 'questionsNoted'; // what is noted stays on the device
const SHOWN = 300; // rows of a list shown at once
const NAMES = { ...Object.fromEntries(Object.entries(SUBJECTS).map(([id, { name }]) => [id, name])), nature: 'Natur' };
const ALL = [...LISTS, ...SAMPLES];

const make = (tag, className, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};
/** A choice of one: [[value, name], ...]. */
const chooser = (label, options, run) => {
    const select = document.createElement('select');
    select.setAttribute('aria-label', label);
    select.append(...options.map(([value, name]) => new Option(name, value)));
    select.addEventListener('change', () => run(select.value));
    return select;
};
const key = (text, run, className = 'secondary') => {
    const button = make('button', className, text);
    button.type = 'button';
    button.addEventListener('click', run);
    return button;
};
/** [1, 2, 3, 5] -> "1–3, 5" */
const spans = (grades) => grades.reduce((all, grade) => {
    if (all.at(-1)?.[1] === grade - 1) all.at(-1)[1] = grade; else all.push([grade, grade]);
    return all;
}, []).map(([from, to]) => (from === to ? from : `${from}–${to}`)).join(', ');
const asText = (row) => [`${row.ref} (Klasse ${spans(row.grades)})`, `  Frage: ${row.question}`, `  Richtig: ${row.right}`, ...(row.wrong.length ? [`  Falsch: ${row.wrong.join(' | ')}`] : [])].join('\n');

export async function openQuestions() {
    let subject = null, grade = 0, words = '', seed = 1;
    const noted = new Map(await load(NOTED, [])), made = new Map(), open = new Set();
    const page = make('div', 'lineup questions');
    page.setAttribute('role', 'dialog');
    page.setAttribute('aria-modal', 'true');
    page.setAttribute('aria-label', 'Alle Fragen');

    const rowsOf = (list) => {
        if (!made.has(list)) made.set(list, list.rows(seed));
        return made.get(list);
    };
    const holds = (row) => !words || [row.ref, row.question, row.right, ...row.wrong, ...row.also].some((text) => text.toLowerCase().includes(words));
    const found = (list) => rowsOf(list).filter((row) => (!grade || row.grades.includes(grade)) && holds(row));

    // ---- one question ----
    function line(row) {
        const item = make('li', ''), about = make('div', ''), note = key('', () => {
            if (noted.has(row.ref)) noted.delete(row.ref); else noted.set(row.ref, asText(row));
            mark();
            keep();
        });
        const mark = () => { note.textContent = noted.has(row.ref) ? 'An\u00adge\u00admerkt' : 'Stimmt nicht'; note.setAttribute('aria-pressed', String(noted.has(row.ref))); };
        mark();
        if (row.text) about.append(make('p', 'questions-text', row.text));
        about.append(make('p', 'questions-ask', row.question), ...(row.picture ? [pictureOf(row.picture)] : []), ...(row.seen ? [seenOf(row.seen, true)] : []), make('p', 'questions-right', row.right));
        if (row.also.length) about.append(make('p', 'questions-right', `auch richtig: ${row.also.join(' | ')}`));
        if (row.wrong.length) about.append(make('p', 'questions-wrong', row.wrong.join(' | ')));
        if (row.hint) about.append(make('p', 'questions-why', `Nach dem ersten Fehler: ${row.hint}`));
        if (row.why) about.append(make('p', 'questions-why', row.why));
        if (row.figure) about.append(figureOf(row.figure));
        about.append(make('small', '', `Klasse ${spans(row.grades)}`));
        item.append(about, note);
        return item;
    }

    // ---- one list: it is filled when it is opened ----
    function section(list) {
        const box = make('details', ''), head = make('summary', ''), rows = list.whole || words ? found(list) : null;
        head.append(make('strong', '', list.name), make('span', '', `${NAMES[list.subject]} · ${list.whole ? rows.length : 'Beispiele'}`));
        box.append(head);
        const fill = () => {
            if (box.childElementCount > 1) return;
            const all = rows ?? found(list), lines = make('ul', '');
            lines.append(...all.slice(0, SHOWN).map(line));
            if (list.note) box.append(make('p', 'questions-note', list.note));
            if (list.source) box.append(make('p', 'questions-note', `Quelle: ${list.source}`));
            box.append(lines);
            if (all.length > SHOWN) {
                const more = key(`Alle ${all.length} zeigen`, () => { more.remove(); lines.append(...all.slice(SHOWN).map(line)); });
                box.append(more);
            }
        };
        box.addEventListener('toggle', () => { if (box.open) { open.add(list.id); fill(); } else open.delete(list.id); });
        if (open.has(list.id) || (words && rows.length)) { fill(); box.open = true; }
        return box;
    }
    const fits = (list) => (!subject || list.subject === subject) && (list.whole || words ? found(list).length > 0 : !grade || list.grades.includes(grade));

    // ---- the page ----
    const head = make('header', ''), choice = make('div', 'questions-choice'), sum = make('p', 'questions-note'), body = make('div', ''), foot = make('div', 'questions-foot');
    const leave = key('Zurück', () => page.remove(), 'secondary lineup-close');
    head.append(make('h2', '', 'Alle Fragen'), leave);
    const search = document.createElement('input');
    Object.assign(search, { type: 'search', placeholder: 'Suchen', autocomplete: 'off' });
    search.setAttribute('aria-label', 'Suchen');
    let waiting = 0;
    search.addEventListener('input', () => {
        clearTimeout(waiting);
        waiting = setTimeout(() => { const typed = search.value.trim().toLowerCase(); words = typed.length > 1 ? typed : ''; show(); }, 250);
    });
    choice.append(
        chooser('Fach', [['', 'Alle Fächer'], ...Object.entries(NAMES)], (value) => { subject = value || null; show(); }),
        chooser('Klasse', [[0, 'Alle Klassen'], ...GRADES.map((each) => [each, `${each}. Klasse`])], (value) => { grade = Number(value); show(); }),
        search, key('Andere Beispiele', () => { seed += 1; for (const one of SAMPLES) made.delete(one); show(); }),
    );

    function keep() {
        save(NOTED, [...noted]);
        const copy = key('Kopieren', async () => {
            try {
                await navigator.clipboard.writeText([`Drago-Go ${__VERSION__} (${__BUILD__}), Fragen, die nicht stimmen:`, ...noted.values()].join('\n'));
                copy.textContent = 'Kopiert';
            } catch { copy.textContent = 'Das ging nicht'; }
        }, '');
        foot.hidden = !noted.size;
        foot.replaceChildren(make('strong', '', `${noted.size} angemerkt`), copy, key('Leeren', () => { noted.clear(); keep(); show(); }));
    }
    function show() {
        const lists = ALL.filter(fits), whole = lists.filter((one) => one.whole), samples = lists.length - whole.length;
        const fixed = whole.reduce((all, one) => all + found(one).length, 0);
        sum.textContent = [fixed || !samples ? `${fixed} feste Fragen, alle aufgelistet.` : '', samples ? `${fixed ? 'Dazu ' : ''}${samples} Gruppen mit gerechneten Fragen, davon Beispiele.` : ''].filter(Boolean).join(' ');
        body.replaceChildren(...lists.map(section));
        if (!words && (!subject || subject === 'math')) {
            const boards = make('details', ''), top = make('summary', ''), lines = make('ul', '');
            top.append(make('strong', '', 'Spiele ohne Fragen in Worten'), make('span', '', 'Was dort richtig ist'));
            lines.append(...BOARDS.map(([name, rule]) => { const item = make('li', ''), about = make('div', ''); about.append(make('p', 'questions-ask', name), make('p', '', rule)); item.append(about); return item; }));
            boards.append(top, lines);
            body.append(boards);
        }
    }
    page.append(head, choice, sum, body, foot);
    keep();
    show();
    document.body.append(page);
}
