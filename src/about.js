// "Über das Spiel": what the game is, what happens with the location, and whose work it is built on.
import { ABOUT, CREDITS } from './data/credits.js';
import { diaryEntries } from './diary.js';

/** For adults: what went wrong lately, to pass on. Nothing when all went well. */
function faults() {
    const entries = diaryEntries();
    if (!entries.length) return [];
    const heading = document.createElement('h3');
    heading.textContent = 'Fehlerbuch (für Erwachsene)';
    const hello = document.createElement('p');
    hello.textContent = 'Das ist zuletzt schiefgegangen. Es steht nur auf diesem Gerät, ohne Orte und Namen.';
    const lines = [`Drago-Go ${__VERSION__} (${__BUILD__})`, ...entries.map((one) => `${one.at}  ${one.what}`)].join('\n');
    const text = document.createElement('pre');
    text.className = 'about-faults';
    text.textContent = lines;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'secondary';
    copy.textContent = 'Kopieren';
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(lines);
            copy.textContent = 'Kopiert';
        } catch {
            copy.textContent = 'Das ging nicht. Bitte markieren und kopieren.';
        }
    });
    return [heading, hello, text, copy];
}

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
        back.className = 'about-close secondary';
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
        sheet.append(heading, list, ...faults());
        back.addEventListener('click', () => {
            sheet.remove();
            done();
        });
        document.body.append(sheet);
        back.focus();
    });
}
