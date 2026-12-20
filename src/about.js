// "Über das Spiel": what the game is, what happens with the location, and whose work it is built on.
import { ABOUT, CREDITS } from './data/credits.js';

/** Opens the page over the start screen. Resolves when it is closed. */
export function openAbout() {
    return new Promise((done) => {
        const sheet = document.createElement('div');
        sheet.className = 'about';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-labelledby', 'about-title');
        const header = document.createElement('header');
        const title = document.createElement('h2');
        title.id = 'about-title';
        title.textContent = 'Über das Spiel';
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'secondary';
        back.textContent = 'Zurück';
        header.append(title, back);
        sheet.append(header);
        for (const line of ABOUT) {
            const p = document.createElement('p');
            p.textContent = line;
            sheet.append(p);
        }
        const heading = document.createElement('h3');
        heading.textContent = 'Danke an';
        const list = document.createElement('ul');
        for (const credit of CREDITS) {
            const item = document.createElement('li');
            const what = document.createElement('strong');
            what.textContent = `${credit.what}: `;
            const link = document.createElement('a');
            link.href = credit.link;
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = credit.who;
            item.append(what, link, ` (${credit.licence})`);
            list.append(item);
        }
        sheet.append(heading, list);
        back.addEventListener('click', () => {
            sheet.remove();
            done();
        });
        document.body.append(sheet);
        back.focus();
    });
}
