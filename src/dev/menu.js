// What the pages for developing share: small keys, a menu that folds away so the dragon has the window, and groups in it that fold one by one.
import './menu.css';

const WIDE = 900; // px: from here on a menu has room beside the picture and is open at first

export const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });

export function key(text, run, pressed) {
    const button = Object.assign(make('button', 'secondary', text), { type: 'button' });
    if (pressed !== undefined) button.setAttribute('aria-pressed', String(pressed));
    button.addEventListener('click', run);
    return button;
}

/** The key that folds the menu of a page. label() -> what it says. -> the button, with fold(whether it is open): without a word it stays and says anew */
export function foldKey(page, menu, label = () => 'Menü') {
    let open = window.innerWidth >= WIDE;
    const button = key('', () => fold(!open));
    function fold(next = open) {
        open = next;
        menu.hidden = !open;
        page.classList.toggle('dev-folded', !open);
        button.textContent = `${label()} ${open ? '▴' : '▾'}`;
        button.setAttribute('aria-expanded', String(open));
    }
    fold();
    return Object.assign(button, { fold });
}

/** Groups that stay open or shut when the menu is made anew. first: names of those that are open at first. -> group(name, ...nodes) -> an element */
export function createGroups(first) {
    const open = new Set(first);
    return (name, ...nodes) => {
        const group = make('details', 'dev-group');
        group.open = open.has(name);
        group.append(make('summary', '', name), ...nodes);
        group.addEventListener('toggle', () => { if (group.open) open.add(name); else open.delete(name); });
        return group;
    };
}
