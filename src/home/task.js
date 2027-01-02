// Tasks for a befriended dragon, asked over the home, the map or the adventure: the dragon stands in the place it comes from and asks in its bubble. Several come in
// one run, the next one by itself. Wrong answers only mean "try again"; after two misses the dragon explains how it is worked out, and another task comes.
import '../base/world/bubbles.css';
import '../encounter/encounter.css';
import './home.css';
import { CATEGORIES } from '../data/dragons.js';
import { LESSON_TEXT } from '../data/lessonText.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { emit } from '../events.js';
import { TALL, frameFor, isWide } from '../encounter/frame.js';
import { TAIL, hangBubble, standLive } from '../encounter/lay.js';
import { lightOf, weathered } from '../encounter/light.js';
import { inHollow, placeOf } from '../encounter/place.js';
import { blendLight } from '../map/three/sunlit.js';
import { FAIR } from '../map/weather.js';
import { buildScene, dress, painted, standOn } from '../encounter/scene.js';
import { createTaskPanel } from '../encounter/taskPanel.js';
import { appear, drawn } from '../kit/appear.js';
import { glanceAt } from '../kit/glances.js';
import { lights } from '../kit/lights.js';
import { reply } from '../kit/reply.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { goalNews } from '../quests/telling-now.js';
import { asSignpost, lightSigns, signLine } from '../signpost.js';
import { likes } from '../storage/learned.js';
import { darkNow } from '../sunset.js';
import { inTurn } from '../tasks/chance.js';
import { chapterOf } from '../tasks/chapters.js';
import { heldNumbers } from '../tasks/question.js';

const TRIES_PER_TASK = 2;
const RIGHT_SHOWN = 900; // ms the right answer is seen before the next task comes
const UNDER = 10; // px of the room under the name (.encounter-top) on which a bubble may lie

/**
 * many: tasks in one run. onward: after a run the child may have another one. solved(), missed(): called for every right and every wrong answer; what solved gives back
 * (a promise of a line) the dragon says. content(): 0..1, how content the dragon is, for what it says after a run.
 * only: tasks of one chapter (tasks/chapters.js). own(run): a task of the place itself after so many right answers, or null for one of the dragon's subject. hello, praise: other words than usual. scene, time, weather, season: the place (encounter/place.js) and what it is like there, instead of the dragon's own.
 * teach(chapter id), with onward: after a run in which a chapter had to be explained the child may have it shown; the sheet is put away then, the lesson is up to the caller.
 * -> how many tasks were solved when the child goes: 0 when the sheet was put away before the first one
 */
export function askTask(friend, grade, { many = 1, onward = false, solved = null, missed = null, content = null, hello = TASK_TEXT.hello, praise = TASK_TEXT.praise, only = null, own = null, teach = null, scene = inHollow(friend.category), time = darkNow(), weather = FAIR, season = null } = {}) {
    return new Promise((done) => {
        let misses = 0, right = 0, run = 0, gone = false; // right: solved in all, run: in this run
        let hard = null; // the chapter that had to be explained last in this run
        let speech = 0; // px of the bubble; it only grows during a task, so the dragon does not jump with every word
        const one = inTurn(Math.random);

        const sheet = document.createElement('div');
        sheet.className = 'encounter encounter-here encounter-asking home-task';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.setAttribute('aria-label', friend.name);
        sheet.innerHTML = `
            <div class="encounter-picture"></div>
            <div class="encounter-top top-signs">
                <div class="hanging-sign sign-board"><h2 class="sign-name"></h2><p class="sign-row encounter-category"></p><p class="sign-row encounter-stars" role="img"></p></div>
                <button type="button" class="encounter-close secondary">Zurück</button>
            </div>
            <div class="world-bubble encounter-bubble"><p class="world-says" role="status"></p></div>`;
        const $ = (selector) => sheet.querySelector(selector);
        const { id, vaulted } = placeOf(scene), hour = blendLight(time, (name) => lightOf(id, name, weather)), light = weathered(hour, weather), place = buildScene(id, light, vaulted);
        if (season) dress(place, { light, season });
        const holder = $('.encounter-picture'), bubble = $('.encounter-bubble');
        const panel = createTaskPanel({ subject: friend.subject, grade, only, onAnswer: answered });
        const onwards = document.createElement('div'), more = document.createElement('button'), show = document.createElement('button');
        onwards.className = 'home-onward';
        onwards.hidden = true;
        onwards.append(show, more);
        more.type = show.type = 'button';
        more.textContent = TASK_TEXT.more(many);
        show.textContent = LESSON_TEXT.show;
        for (const each of [show, more]) reply(each);
        show.addEventListener('click', () => { teach(hard); close(); });
        more.addEventListener('click', () => { run = 0; hard = null; onwards.hidden = true; panel.node.hidden = panel.question.hidden = false; showLamps(); next(one(TASK_TEXT.onward)); });
        sheet.prepend(place);
        sheet.append(panel.node, onwards);
        bubble.append(panel.question);
        speaks(bubble, () => mouthIn(holder, bubble));
        panel.node.hidden = false;
        asSignpost($('.encounter-close'));
        lightSigns(sheet, time);
        $('.encounter-close').addEventListener('click', () => close());
        $('h2').textContent = friend.name;
        signLine($('.encounter-category'), CATEGORIES[friend.category]?.one ?? '', likes(friend.subject));

        const lamps = many > 1 ? lights(many) : null; // one for every task of the run
        if (lamps) $('.encounter-stars').append(lamps.node); else $('.encounter-stars').remove();
        function showLamps() {
            if (!lamps) return;
            lamps.all(Array.from({ length: many }, (_, index) => (index < run ? 'lit' : '')));
            $('.encounter-stars').setAttribute('aria-label', TASK_TEXT.runLabel(run, many));
        }

        const say = (text) => { $('.world-says').textContent = heldNumbers(text); speak(live, text); };
        function measure() {
            const width = sheet.clientWidth, height = sheet.clientHeight, top = $('.encounter-top').offsetHeight - UNDER;
            if (!width || !height) return;
            const under = panel.node.hidden ? onwards : panel.node, beside = under.offsetLeft;
            speech = Math.max(speech, bubble.offsetHeight + TAIL);
            const frame = frameFor({ width, height, panel: { width: width - beside, height: under.offsetHeight }, speech, top });
            standLive(holder, frame);
            standOn(place, frame);
            hangBubble(bubble, { x: frame.x, y: frame.y, height: frame.unit * TALL, top, right: isWide(width, height) ? beside : width });
            glanceAt(live, holder, [under, panel.question, ...(lamps ? [lamps.node] : [])]);
        }
        const sizes = new ResizeObserver(measure);

        function next(words) {
            misses = 0;
            speech = 0;
            panel.lock(false);
            panel.ask(own?.(run));
            say(words);
            measure();
        }
        function answered(correct, input, over) {
            if (correct) {
                right += 1;
                run += 1;
                panel.lock(true);
                panel.showRight();
                live.action('happy');
                say(over ? TASK_TEXT.over : one(praise));
                const told = Promise.resolve(solved?.()).catch((error) => console.warn(error)), shown = new Promise((go) => { setTimeout(go, RIGHT_SHOWN); });
                Promise.all([told, shown]).then(([line]) => { if (!gone) { showLamps(); follow(line); } });
                return;
            }
            Promise.resolve(missed?.()).catch((error) => console.warn(error));
            misses += 1;
            if (misses < TRIES_PER_TASK) {
                panel.again(input);
                say(TASK_TEXT.again);
                measure();
                return;
            }
            say(TASK_TEXT.shown);
            hard = panel.chapter() ?? hard;
            const anew = () => { speech = 0; measure(); };
            panel.explain((another) => next(another && !own ? TASK_TEXT.another : TASK_TEXT.other), (tip) => { say(''); speak(live, tip); anew(); });
            anew();
        }
        /** After a right answer: the next task, or the end of the run. line: what it has to tell, that it has grown. */
        function follow(line) {
            if (run < many) { next(line || goalNews() || one(TASK_TEXT.next)); return; }
            if (onward) emit('run:done');
            if (!onward) { close(); return; }
            panel.node.hidden = panel.question.hidden = true;
            const taught = teach && hard && chapterOf(hard, grade);
            show.hidden = !taught;
            onwards.hidden = false;
            speech = 0;
            say(taught ? TASK_TEXT.hard(taught.name) : line || goalNews() || (content?.() >= 0.99 ? TASK_TEXT.content : one(TASK_TEXT.done)));
            measure();
        }
        function close() {
            if (gone) return;
            gone = true;
            sizes.disconnect();
            panel.leave();
            live.destroy();
            sheet.remove();
            done(right);
        }

        document.body.append(sheet);
        const live = mountDragon(holder, friend, { mood: 'curious', growth: friend.growth, fed: friend.fed, ground: true, look: 'child', place: { name: id, much: hour.thrown } });
        showLamps();
        next(hello);
        appear(sheet, painted(place).then(drawn));
        for (const each of [sheet, bubble, panel.node]) sizes.observe(each);
        panel.node.focus({ preventScroll: true });
    });
}
