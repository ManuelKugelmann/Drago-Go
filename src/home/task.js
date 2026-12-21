// One task for a befriended dragon, asked over the "Meine Drachen" screen.
// Wrong answers only mean "try again"; after two misses the dragon offers another task.
import { setArt } from '../art.js';
import { kitMark } from '../kit/kit.js';
import { dragonImage } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { asked, closed } from '../storage/learned.js';
import { check, newTask, remembered } from '../tasks/tasks.js';

const MAX_DIGITS = 5;
const TRIES_PER_TASK = 2;
const SHORT_TYPED = 14; // letters of a typed question that stay on one line in the large writing, above the number pad
const SHORT_QUESTION = 36; // letters that fit in the large writing without pushing the answers off a small phone
let recent = []; // the tasks asked a moment ago, with any dragon, so they do not come again at once

/** Resolves true when the child solved a task, false when the panel was closed before. */
export function askTask(friend, grade) {
    return new Promise((done) => {
        let task = null;
        let entry = '';
        let misses = 0;

        const sheet = document.createElement('div');
        sheet.className = 'home-task';
        setArt(sheet, 'home');
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.innerHTML = `
            <div class="home-task-card">
                <button type="button" class="home-task-close secondary">Später</button>
                <div class="home-task-picture"></div>
                <p class="home-task-say" role="status"></p>
                <p class="home-task-question"></p>
                <output class="home-task-entry" aria-label="Deine Antwort"></output>
                <div class="home-task-choices" hidden></div>
                <div class="home-task-pad">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
                    <button type="button" data-key="back" class="secondary" aria-label="Löschen">⌫</button>
                    <button type="button" data-key="0">0</button>
                    <button type="button" data-key="ok" aria-label="Fertig">${kitMark('tick', '✓')}</button>
                </div>
            </div>`;
        const $ = (selector) => sheet.querySelector(selector);
        // Same rigged look as the cards; the drawn head is the fallback.
        try {
            $('.home-task-picture').append(dragonImage(friend, 140, { growth: friend.growth }));
        } catch (error) {
            console.warn(error);
            $('.home-task-picture').innerHTML = dragonSvg(friend, 140);
        }
        const say = (text) => { $('.home-task-say').textContent = text; };
        const showEntry = () => { $('.home-task-entry').textContent = entry || ' '; };

        function close(solved) {
            sheet.remove();
            done(solved);
        }

        function nextTask() {
            task = newTask({ subject: asked(friend.subject), grade, random: Math.random, recent, closed: closed() });
            recent = remembered(recent, task);
            entry = '';
            misses = 0;
            const isChoice = task.input === 'choice';
            $('.home-task-question').textContent = isChoice ? task.question : `${task.question} = ?`;
            // a long question is set smaller, and the dragon makes room so the answers stay on a small phone
            const long = task.question.length > (isChoice ? SHORT_QUESTION : SHORT_TYPED);
            $('.home-task-question').classList.toggle('home-task-words', long);
            sheet.classList.toggle('home-task-long', long);
            $('.home-task-pad').hidden = isChoice;
            $('.home-task-entry').hidden = isChoice;
            const choices = $('.home-task-choices');
            choices.hidden = !isChoice;
            choices.replaceChildren(...(isChoice ? task.choices : []).map((choice) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = choice;
                button.addEventListener('click', () => answer(choice));
                return button;
            }));
            showEntry();
        }

        function answer(input) {
            if (input === '') return;
            if (check(task, input)) return close(true);
            misses += 1;
            if (misses >= TRIES_PER_TASK) {
                say('Die war knifflig. Probier diese hier!');
                nextTask();
            } else {
                say('Fast! Versuch es nochmal.');
                entry = '';
                showEntry();
            }
        }

        $('.home-task-pad').addEventListener('click', (event) => {
            const key = event.target.closest('[data-key]')?.dataset.key;
            if (!key) return;
            if (key === 'ok') return answer(entry);
            entry = key === 'back' ? entry.slice(0, -1) : (entry + key).slice(0, MAX_DIGITS);
            showEntry();
        });
        $('.home-task-close').addEventListener('click', () => close(false));

        say(`${friend.name} möchte mit dir lernen.`);
        nextTask();
        document.body.append(sheet);
    });
}
