// "Über das Spiel": what the game is, what happens with the location, and whose work it is built on.
import { ABOUT, CREDITS } from './data/credits.js';
import { diaryEntries } from './diary.js';
import { fidelity } from './fidelity.js';
import { speedNote } from './speed.js';
import { isLasting } from './storage/lasting.js';

/** For adults: something this device has noted down, to pass on by hand. Nothing when there is nothing to tell. */
function toPassOn(name, about, notes) {
    if (!notes.length) return [];
    const heading = document.createElement('h3');
    heading.textContent = `${name} (für Erwachsene)`;
    const hello = document.createElement('p');
    hello.textContent = about;
    const lines = [`Drago-Go ${__VERSION__} (${__BUILD__})`, ...notes].join('\n');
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

const faults = () => toPassOn('Fehlerbuch', 'Das ist zuletzt schiefgegangen. Es steht nur auf diesem Gerät, ohne Orte und Namen.',
    diaryEntries().map((one) => `${one.at}  ${one.what}`));

function speed() {
    const lines = speedNote();
    if (lines.length && isLasting() !== null) lines.unshift(`Spielstand: ${isLasting() ? 'bleibt immer auf dem Gerät' : 'der Browser kann ihn löschen, wenn der Speicher voll ist'}`);
    if (lines.length) lines.unshift(`Grafik: ${fidelity() === 'light' ? 'sparsam' : 'voll'}`);
    return toPassOn('So flüssig läuft das Spiel', 'Gezählt wird nur auf diesem Gerät, seit der letzten neuen Version.', lines);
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
        sheet.append(heading, list, ...speed(), ...faults());
        back.addEventListener('click', () => {
            sheet.remove();
            done();
        });
        document.body.append(sheet);
        back.focus();
    });
}
