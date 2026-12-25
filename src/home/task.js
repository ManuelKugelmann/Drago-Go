// One task for a befriended dragon, asked over the home or the adventure: the dragon stands in the place it comes from
// and asks in its bubble. Wrong answers only mean "try again"; after two misses the right answer is shown and another task comes.
import '../base/world/bubbles.css';
import '../encounter/encounter.css';
import './home.css';
import { CATEGORIES } from '../data/dragons.js';
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { TALL, frameFor, isWide } from '../encounter/frame.js';
import { TAIL, hangBubble, standLive } from '../encounter/lay.js';
import { lightOf } from '../encounter/light.js';
import { daytime } from '../map/life.js';
import { buildScene, standOn } from '../encounter/scene.js';
import { createTaskPanel } from '../encounter/taskPanel.js';
import { pause, READ_MISSED } from '../pause.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { likes } from '../storage/learned.js';

const TRIES_PER_TASK = 2;
const RIGHT_SHOWN = 900; // ms the right answer is seen before the sheet closes

/** Resolves true when the child solved a task, false when it was put away before. */
export function askTask(friend, grade) {
    return new Promise((done) => {
        let misses = 0, solved = false, gone = false;
        let speech = 0; // px of the bubble; it only grows during a task, so the dragon does not jump with every word

        const sheet = document.createElement('div');
        sheet.className = 'encounter encounter-here encounter-asking home-task';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-label', friend.name);
        sheet.innerHTML = `
            <div class="encounter-picture"></div>
            <div class="encounter-top">
                <div class="encounter-who"><h2 class="hanging-sign"></h2><p class="encounter-category"></p></div>
                <button type="button" class="encounter-close secondary">Zurück</button>
            </div>
            <div class="world-bubble encounter-bubble"><p class="world-says" role="status"></p></div>`;
        const $ = (selector) => sheet.querySelector(selector);
        const place = buildScene(friend.category, lightOf(friend.category, daytime(new Date().getHours())));
        const holder = $('.encounter-picture'), bubble = $('.encounter-bubble');
        const panel = createTaskPanel({ subject: friend.subject, grade, onAnswer: answered, onClose: () => close() });
        sheet.prepend(place);
        sheet.append(panel.node);
        bubble.append(panel.question);
        panel.node.hidden = false;
        panel.node.querySelector('.encounter-away').remove(); // there is only this task: the way out is the wooden sign, as everywhere
        asSignpost($('.encounter-close'));
        lightSigns(sheet, daytime(new Date().getHours()));
        $('.encounter-close').addEventListener('click', () => close());
        $('h2').textContent = friend.name;
        $('.encounter-category').textContent = `${CATEGORIES[friend.category]?.name ?? ''}\u00a0· ${likes(friend.subject)}`;

        const say = (text) => { $('.world-says').textContent = text; speak(live, text); };
        function measure() {
            const width = sheet.clientWidth, height = sheet.clientHeight, top = $('.encounter-who').offsetTop + $('.encounter-who').offsetHeight + 6;
            if (!width || !height) return;
            const beside = panel.node.offsetLeft;
            speech = Math.max(speech, bubble.offsetHeight + TAIL);
            const frame = frameFor({ width, height, panel: { width: width - beside, height: panel.node.offsetHeight }, speech, top });
            standLive(holder, frame);
            standOn(place, frame.y);
            hangBubble(bubble, { x: frame.x, y: frame.y, height: frame.unit * TALL, top, right: isWide(width, height) ? beside : width });
        }
        const sizes = new ResizeObserver(measure);

        function next(words) {
            misses = 0;
            speech = 0;
            panel.ask();
            say(words);
            measure();
        }
        function answered(correct, input) {
            if (correct) {
                solved = true;
                panel.lock(true);
                panel.showRight();
                live.action('happy');
                say('Richtig!');
                setTimeout(close, RIGHT_SHOWN);
                return;
            }
            misses += 1;
            if (misses < TRIES_PER_TASK) {
                panel.again(input);
                say('Fast! Versuch es nochmal.');
                return;
            }
            panel.lock(true);
            panel.showRight();
            say('Die war knifflig. Schau, das ist richtig.');
            pause(sheet, READ_MISSED, () => next('Probier diese hier!'));
        }
        function close() {
            if (gone) return;
            gone = true;
            sizes.disconnect();
            panel.leave();
            live.destroy();
            sheet.remove();
            done(solved); // a task just solved stays solved
        }

        document.body.append(sheet);
        const live = mountDragon(holder, friend, { mood: 'curious', growth: friend.growth, fed: friend.fed, ground: true, look: 'child' });
        next('Lernst du mit mir?');
        for (const each of [sheet, bubble, panel.node]) sizes.observe(each);
        panel.node.focus({ preventScroll: true });
    });
}
