// "Steinschatz": the shelf with all finds. They stand on boards, a board for every place the child digs at; what is not
// found yet is an empty spot. A tap on a find reads its tag: name and sentence. It stands in the game's place until
// "Weiter graben", in the store in the rock where Aufräumhöhle is played, too. Nothing scrolls: the shelf shows as many boards as fit, the others are a page further.
import { calm } from '../../calm.js';
import { DIG_FINDS, DIG_PLACES, DIG_TEXT as TEXT } from '../../data/dig.js';
import { fitWords } from '../../fit-words.js';
import { brushArrow } from '../../kit/brush-arrow.js';
import { reply } from '../../kit/reply.js';
import { leaves, turnPage, wipeToTurn } from '../../page-turn.js';
import { hangPainting } from '../place.js';
import { findSvg } from './finds.js';
import { factFor, leafOf } from './rules.js';

const findsAt = (place) => DIG_FINDS.filter((find) => find.place === place.id);
// a page with fewer boards than fit is as high as a full one: the room of a board, with nothing on it
const SPARE = `<section class="spare" aria-hidden="true"><h4>&nbsp;</h4><ul>${'<li><button type="button" class="dig-piece" disabled></button></li>'.repeat(Math.max(...DIG_PLACES.map((place) => findsAt(place).length)))}</ul></section>`;

/** Opens the shelf inside `screen`; known: ids of the finds the child has, the newest last; grade: the child's, for what the tags say; `shut` is called when it goes. */
export function openShelf(screen, { known, grade }, shut) {
    const shelf = document.createElement('div');
    shelf.className = 'dig-shelf';
    const piece = (find) => (known.includes(find.id)
        ? `<li><button type="button" class="dig-piece" data-find="${find.id}" aria-pressed="false" aria-label="${find.name}">${findSvg(find.id)}</button></li>`
        : `<li><button type="button" class="dig-piece free" data-find="${find.id}" aria-pressed="false" aria-label="${TEXT.unknown}"></button></li>`);
    const board = (place) => `<section aria-label="${place.name}"><h4>${place.name}</h4><ul>${findsAt(place).map(piece).join('')}</ul></section>`;
    shelf.innerHTML = `
        <div class="dig-store" aria-hidden="true"></div>
        <h3>${TEXT.shelfTitle(known.length, DIG_FINDS.length)}</h3>
        <div class="dig-rack"><div class="dig-boards"></div></div>
        <p class="dig-tag" role="status"></p>
        <div class="dig-shelf-foot">
            <button type="button" class="brush-step painted dig-leaf dig-leaf-back" aria-label="${TEXT.leafBack}">${brushArrow('left')}</button>
            <button type="button" class="dig-shelf-shut act">${TEXT.shelfShut}</button>
            <button type="button" class="brush-step painted dig-leaf dig-leaf-on" aria-label="${TEXT.leafOn}">${brushArrow('right')}</button>
        </div>`;
    const $ = (selector) => shelf.querySelector(selector);
    const frame = screen.closest('.game') ?? screen; // what must not get higher than it is
    const rack = $('.dig-rack'), page = $('.dig-boards'), tag = $('.dig-tag'), back = $('.dig-leaf-back'), on = $('.dig-leaf-on');
    let pages = [], at = 0, fit = 0, folded = '', read = known.at(-1); // the newest find's tag is read first
    let sight = DIG_FINDS.find((find) => find.id === read)?.place ?? DIG_PLACES[0].id; // the board that stays in sight when the pages change

    function write() {
        const { items } = pages[at];
        page.innerHTML = items.map(board).join('') + SPARE.repeat(fit - items.length);
        for (const button of page.querySelectorAll('.dig-piece[data-find]')) button.setAttribute('aria-pressed', String(button.dataset.find === read));
        for (const arrow of [back, on]) arrow.hidden = pages.length < 2;
        back.style.visibility = at ? '' : 'hidden';
        on.style.visibility = at < pages.length - 1 ? '' : 'hidden';
    }
    function tell(id) {
        const find = DIG_FINDS.find((each) => each.id === id), has = find && known.includes(id);
        read = id;
        for (const button of page.querySelectorAll('.dig-piece[data-find]')) button.setAttribute('aria-pressed', String(button.dataset.find === id));
        tag.innerHTML = has ? `<b>${find.name}</b> ${factFor(find, grade)}` : find ? TEXT.unknown : TEXT.shelfEmpty;
        tag.classList.toggle('free', !has);
        fitWords(tag);
    }
    /** As many boards as the game has room for, however the css lays the shelf out: tried from all of them down to one. */
    function fold() {
        const size = `${frame.offsetWidth}x${frame.offsetHeight}`, held = page.contains(document.activeElement);
        if (size === folded) return;
        folded = size;
        frame.style.overflow = 'hidden'; // no bar at the side while trying: it would make the shelf narrower
        for (fit = DIG_PLACES.length; fit > 0; fit--) {
            pages = leaves([DIG_PLACES], fit);
            at = leafOf(pages, sight);
            write();
            if (frame.scrollHeight <= frame.clientHeight + 1) break;
        }
        fit ||= 1; // not even one fits: one it is
        frame.style.overflow = '';
        if (held) page.querySelector('.dig-piece[data-find]')?.focus({ preventScroll: true });
    }
    function turn(forward) {
        if (forward ? at === pages.length - 1 : !at) return;
        const held = page.contains(document.activeElement);
        turnPage(page, forward, () => {
            at += forward ? 1 : -1;
            sight = pages[at].items[0].id;
            write();
            if (held) page.querySelector('.dig-piece[data-find]')?.focus({ preventScroll: true });
            // an arrow that has nowhere to turn to is no longer seen: the keys go on from the other one
            if (document.activeElement === (forward ? on : back) && document.activeElement.style.visibility) (forward ? back : on).focus({ preventScroll: true });
        });
    }

    rack.addEventListener('click', (event) => {
        const button = event.target.closest('.dig-piece[data-find]');
        if (!button) return;
        sight = DIG_FINDS.find((find) => find.id === button.dataset.find).place;
        tell(button.dataset.find);
    });
    back.addEventListener('click', () => turn(false));
    on.addEventListener('click', () => turn(true));
    wipeToTurn(page, turn);
    const watcher = new ResizeObserver(fold), store = hangPainting($('.dig-store'), 'game-tidy', calm());
    store.ready?.finally(() => $('.dig-store').classList.add('seen'));
    reply($('.dig-shelf-shut'));
    $('.dig-shelf-shut').addEventListener('click', () => { watcher.disconnect(); store.stop(); shelf.remove(); screen.classList.remove('shelved'); frame.classList.remove('game-strips'); shut(); });
    screen.classList.add('shelved');
    frame.classList.add('game-strips'); // held sideways the shelf has strips at top and bottom (dig.css), the digging keeps its column
    screen.append(shelf);
    tell(read);
    fold();
    watcher.observe(frame);
    $('.dig-shelf-shut').focus({ preventScroll: true });
}
