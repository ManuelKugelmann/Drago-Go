// "Steinschatz": the shelf with all finds. They stand on boards, a board for every place the child digs at; what is not
// found yet is an empty spot. A tap on a find reads its tag: name and sentence. It stands in the game's place until
// "Weiter graben"; on a small phone the boards scroll.
import { DIG_FINDS, DIG_PLACES, DIG_TEXT as TEXT } from '../../data/dig.js';
import { findSvg } from './finds.js';

/** Opens the shelf inside `screen`; known: ids of the finds the child has, the newest last; `shut` is called when it goes. */
export function openShelf(screen, known, shut) {
    const shelf = document.createElement('div');
    shelf.className = 'dig-shelf';
    const piece = (find) => (known.includes(find.id)
        ? `<li><button type="button" class="dig-piece" data-find="${find.id}" aria-pressed="false" aria-label="${find.name}">${findSvg(find.id)}</button></li>`
        : `<li><button type="button" class="dig-piece free" data-find="${find.id}" aria-pressed="false" aria-label="${TEXT.unknown}"></button></li>`);
    shelf.innerHTML = `
        <h3>${TEXT.shelfTitle(known.length, DIG_FINDS.length)}</h3>
        <div class="dig-rack">${DIG_PLACES.map((place) => `
            <section aria-label="${place.name}"><h4>${place.name}</h4><ul>${DIG_FINDS.filter((find) => find.place === place.id).map(piece).join('')}</ul></section>`).join('')}
        </div>
        <p class="dig-tag" role="status"></p>
        <button type="button" class="dig-shelf-shut">${TEXT.shelfShut}</button>`;
    const tag = shelf.querySelector('.dig-tag');
    function read(id) {
        const find = DIG_FINDS.find((each) => each.id === id), has = find && known.includes(id);
        for (const button of shelf.querySelectorAll('.dig-piece')) button.setAttribute('aria-pressed', String(button.dataset.find === id));
        tag.innerHTML = has ? `<b>${find.name}</b> ${find.fact}` : find ? TEXT.unknown : TEXT.shelfEmpty;
        tag.classList.toggle('free', !has);
    }
    shelf.querySelector('.dig-rack').addEventListener('click', (event) => {
        const button = event.target.closest('.dig-piece');
        if (button) read(button.dataset.find);
    });
    shelf.querySelector('.dig-shelf-shut').addEventListener('click', () => { shelf.remove(); screen.classList.remove('shelved'); shut(); });
    screen.classList.add('shelved');
    screen.append(shelf);
    read(known.at(-1)); // the newest find's tag is read first
    shelf.querySelector(`.dig-piece[aria-pressed="true"]`)?.scrollIntoView({ block: 'nearest' });
    shelf.querySelector('.dig-shelf-shut').focus({ preventScroll: true });
}
