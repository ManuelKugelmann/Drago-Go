// "Über das Spiel": what the game is, what happens with the location, and whose work it is built on. Pages that are turned, nothing scrolls.
import { ABOUT, CREDITS } from './data/credits.js';
import { diaryEntries } from './diary.js';
import { deviceNote } from './device.js';
import { runOn, turnPage, wipeToTurn } from './page-turn.js';
import { asSignpost } from './signpost.js';
import { speedNote } from './speed.js';
import { isLasting } from './storage/lasting.js';

function piece(tag, text, name = '') {
    const node = document.createElement(tag);
    node.className = name;
    node.textContent = text;
    return node;
}

/** For adults: something this device has noted down, to pass on by hand. Nothing when there is nothing to tell. */
function toPassOn(name, about, notes) {
    if (!notes.length) return [];
    const lines = [`Drago-Go ${__VERSION__} (${__BUILD__})`, ...notes], copy = piece('button', 'Kopieren', 'about-copy secondary');
    copy.type = 'button';
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            copy.textContent = 'Kopiert';
        } catch {
            copy.textContent = 'Das ging nicht. Bitte markieren.';
        }
    });
    return [piece('h3', `${name} (für Erwachsene)`), piece('p', about), copy, ...lines.join('\n').split('\n').map((line) => piece('p', line, 'about-note'))];
}

const faults = () => toPassOn('Fehlerbuch', 'Das ist zuletzt schiefgegangen. Es steht nur auf diesem Gerät, ohne Orte und Namen.',
    diaryEntries().map((one) => `${one.at}  ${one.what}`));

function speed() {
    const lines = speedNote();
    if (lines.length && isLasting() !== null) lines.unshift(`Spielstand: ${isLasting() ? 'bleibt immer auf dem Gerät' : 'der Browser kann ihn löschen, wenn der Speicher voll ist'}`);
    if (lines.length) lines.unshift(...deviceNote());
    return toPassOn('So flüssig läuft das Spiel', 'Gezählt wird nur auf diesem Gerät, seit der letzten neuen Version.', lines);
}

/** A paragraph that is higher than a page: its sentences, each one a paragraph. */
const sentences = (node) => node.textContent.split(/(?<=[.!?;]) /).map((text) => piece('p', text, node.className));

function thanks({ what, who, link, licence }) {
    const node = piece('a', '', 'about-thanks');
    Object.assign(node, { href: link, target: '_blank', rel: 'noopener' });
    node.append(piece('strong', what), ` (${licence}) `, piece('u', who));
    return node;
}

/** Opens the pages over the start screen. Resolves when they are closed. */
export function openAbout() {
    return new Promise((done) => {
        const sheet = document.createElement('div');
        sheet.className = 'about moves';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-labelledby', 'about-title');
        sheet.innerHTML = `
            <header class="top-signs"><h2 id="about-title" class="hanging-sign">Über das Spiel</h2><button type="button" class="about-close secondary">Zurück</button></header>
            <div class="about-book"><div class="about-page"></div><p class="about-number" role="status"></p></div>
            <footer>
                <button type="button" class="about-turn secondary" data-turn="back" aria-label="Eine Seite zurück">‹</button>
                <button type="button" class="about-turn secondary" data-turn="on" aria-label="Nächste Seite">›</button>
            </footer>`;
        const $ = (selector) => sheet.querySelector(selector), page = $('.about-page');
        const whole = [...ABOUT.map((line) => piece('p', line)), piece('h3', 'Danke an'), ...CREDITS.map(thanks), ...speed(), ...faults()];
        let pieces = [], pages = [], at = 0; // pieces: { node, of: which one of `whole` it is or belongs to }

        function write() {
            page.replaceChildren(...pieces.slice(...pages[at]).map(({ node }) => node));
            $('.about-number').textContent = `Seite ${at + 1} von ${pages.length}`;
            $('[data-turn="back"]').style.visibility = at ? '' : 'hidden';
            $('[data-turn="on"]').style.visibility = at < pages.length - 1 ? '' : 'hidden';
        }
        function heightsOf(nodes) {
            page.replaceChildren(...nodes);
            const from = nodes.map((node) => node.offsetTop), end = nodes.at(-1).offsetTop + nodes.at(-1).offsetHeight;
            return from.map((y, index) => (from[index + 1] ?? end) - y);
        }
        /** Finds out how much fits on a page; what stood at the top stays on the page that is open. */
        function measure() {
            const top = pieces[pages[at]?.[0]]?.of ?? 0, room = page.clientHeight, high = heightsOf(whole);
            pieces = whole.flatMap((node, of) => (high[of] > room && !node.children.length ? sentences(node) : [node]).map((one) => ({ node: one, of })));
            const nodes = pieces.map(({ node }) => node);
            pages = runOn(heightsOf(nodes), room, nodes.map((node) => node.tagName === 'H3'));
            at = pages.findIndex(([first, after]) => pieces.slice(first, after).some(({ of }) => of >= top));
            write();
        }
        function turn(forward) {
            if (!pages[at + (forward ? 1 : -1)]) return;
            turnPage(page, forward, () => { at += forward ? 1 : -1; write(); });
        }
        const sizes = new ResizeObserver(measure);

        sheet.addEventListener('click', (event) => {
            const way = event.target.closest('[data-turn]')?.dataset.turn;
            if (way) turn(way === 'on');
        });
        sheet.addEventListener('keydown', (event) => { if (/^Arrow(Left|Right)$/.test(event.key)) turn(event.key === 'ArrowRight'); });
        wipeToTurn(page, (forward) => { if (!String(getSelection())) turn(forward); }); // who marks words with the mouse does not turn the page
        asSignpost($('.about-close'));
        $('.about-close').addEventListener('click', () => {
            sizes.disconnect();
            sheet.remove();
            done();
        });
        document.body.append(sheet);
        sizes.observe(page);
        $('.about-close').focus();
    });
}
