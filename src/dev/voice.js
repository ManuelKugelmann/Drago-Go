// For the people who build the game: what it sounds like when a dragon reads aloud with a voice this device has built in. Opened by ?voice in the address; nothing is stored or sent, and only voices that speak on
// the device itself are offered (src/voice/aloud.js).
import './voice.css';
import { everyVoice, hush, readAloud, voicesFor, whenVoicesCome } from '../voice/aloud.js';
import { spoken } from '../voice/spoken.js';
import { key, make } from './menu.js';

/** [what the key says, the words as they stand in a balloon, the subject] */
const LINES = [
    ['Begrüßung', 'Hallo du! Magst du mit mir rechnen?', 'math'],
    ['Aufgabe', '7 · 8 = ?', 'math'],
    ['Aufgabe', 'Ein Apfel kostet 35 ct. Du kaufst 3 Äpfel.\nWas zahlst du?', 'math'],
    ['Erklärung', 'Fast! 7 · 7 = 49. Noch 7 dazu, dann hast du es.', 'math'],
    ['Deutsch', 'Was passt?\nIm Winter ___ der Drache lange.', 'german'],
    ['Englisch', 'Was heißt „butterfly“ auf Deutsch?', 'english'],
    ['Italienisch', 'Was heißt „buonanotte“ auf Deutsch?', 'italian'],
    ['Geschichte', 'Es war einmal ein kleiner Drache, der hatte Angst vor der Dunkelheit. Jeden Abend, wenn die Glühwürmchen kamen, kroch er tief in sein Nest aus Moos.', 'german']
];
const TONGUES = [['de', 'Deutsch'], ['en', 'Englisch'], ['it', 'Italienisch']];

export function openVoice() {
    const page = make('section', 'voice-page'), voices = {}, tuned = { pitch: 1, rate: 1 }, tells = make('p', 'voice-note', '');
    const count = () => { const all = everyVoice(); tells.textContent = window.speechSynthesis ? `${all.length} Stimmen im Browser, davon ${all.filter((voice) => voice.localService).length} auf diesem Gerät` : 'Dieser Browser kann nicht vorlesen'; };
    /** What was in the way stands under the lines, to be passed on. */
    const say = async (words, subject) => { count(); const wrong = await readAloud(spoken(words, subject), { voices, ...tuned }); if (wrong) tells.textContent += `. Zuletzt: ${wrong}`; };
    const chosen = TONGUES.map(([tag, name]) => {
        const label = make('label', '', `${name}: `), select = make('select', '');
        const fill = () => { const all = voicesFor(tag); select.replaceChildren(...(all.length ? all : [{ name: 'keine Stimme auf diesem Gerät' }]).map((voice) => make('option', '', voice.name))); delete voices[tag]; };
        fill();
        whenVoicesCome(fill);
        select.addEventListener('change', () => { voices[tag] = voicesFor(tag)[select.selectedIndex]; });
        label.append(select);
        return label;
    });
    const tune = (name, what, least, most) => {
        const label = make('label', '', `${name}: `), range = Object.assign(make('input', ''), { type: 'range', min: least, max: most, step: 0.05, value: 1 }), says = make('output', '', '1');
        range.addEventListener('input', () => { tuned[what] = Number(range.value); says.textContent = range.value; });
        label.append(range, says);
        return label;
    };
    const lines = LINES.map(([name, words, subject]) => {
        const row = make('p', 'voice-line', words);
        row.prepend(key(`▶ ${name}`, () => say(words, subject)));
        return row;
    });
    count();
    whenVoicesCome(count);
    page.append(make('h2', '', 'Vorlesen mit der Stimme dieses Geräts'), ...chosen, tune('Tonhöhe', 'pitch', 0.5, 2), tune('Tempo', 'rate', 0.6, 1.4), key('Stopp', hush), ...lines, tells);
    document.body.append(page);
}
