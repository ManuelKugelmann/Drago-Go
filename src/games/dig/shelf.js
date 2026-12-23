// "Steinschatz": the shelf with all finds. What the child has dug up shows its picture, name and sentence; the rest waits
// as a grey stone. It stands in the game's place until "Weiter graben"; its list scrolls.
import { DIG_FINDS, DIG_TEXT as TEXT } from '../../data/dig.js';
import { findSvg } from './finds.js';

/** Opens the shelf inside `screen`; `shut` is called when it goes. */
export function openShelf(screen, known, shut) {
    const shelf = document.createElement('div');
    shelf.className = 'dig-shelf';
    shelf.innerHTML = `
        <h3>${TEXT.shelfTitle(known.length, DIG_FINDS.length)}</h3>
        <ul>${DIG_FINDS.map((find) => (known.includes(find.id)
            ? `<li>${findSvg(find.id)}<b>${find.name}</b><span>${find.fact}</span></li>`
            : `<li class="unknown">${findSvg(null)}<b>?</b><span>${TEXT.unknown}</span></li>`)).join('')}</ul>
        <button type="button" class="dig-shelf-shut">${TEXT.shelfShut}</button>`;
    shelf.querySelector('button').addEventListener('click', () => { shelf.remove(); screen.classList.remove('shelved'); shut(); });
    screen.classList.add('shelved');
    screen.append(shelf);
    shelf.querySelector('button').focus({ preventScroll: true });
}
