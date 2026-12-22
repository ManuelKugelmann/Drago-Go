// Meeting a dragon: it asks tasks in its favourite subject. After enough right answers it comes
// along by its own choice. Wrong answers only mean "try again".
import './encounter.css';
import { ABILITIES } from '../data/abilities.js';
import { CATEGORIES } from '../data/dragons.js';
import { mountDragon } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { asked, likes, closed } from '../storage/learned.js';
import { load, save } from '../storage/storage.js';
import { cameraBackdrop, hasCamera } from '../ar/camera.js';
import { PHOTO_TEXT } from '../data/photo.js';
import { EXPLORE_TEXT, exploreLine } from '../data/explore.js';
import { check, newTask, remembered } from '../tasks/tasks.js';
import { pause, READ_MISSED } from '../pause.js';
import { NEEDED, applyAnswer, startProgress } from './progress.js';
import { buildScene, standOn } from './scene.js';
import { kitMark } from '../kit/kit.js';
import { buildScene3d } from './scene3d.js';

const MAX_DIGITS = 5;
const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Toll gemacht!'];

/**
 * Opens the encounter over the map. Resolves with { joined } when it closes.
 * returning: one of the child's own dragons, met on its trip – it comes home, it does not join anew.
 * scene: id from src/data/scenes.js – the surroundings on the map; without it the dragon's own home is shown.
 */
/** Trial: the place as a real 3D stage (scene3d.js). */
const SCENE_3D = new URLSearchParams(location.search).has('scene3d');

export async function startEncounter(dragon, { first = false, scene = dragon.category, returning = false, flat = false } = {}) {
    const grade = await load('grade', 1);
    // the child's choice from last time: the camera picture instead of the painted place
    const cameraWanted = await load('encounterCamera', false);
    return new Promise((done) => {
        let progress = startProgress();
        let task = null;
        let recent = [];
        let entry = '';
        let locked = false;

        const sheet = document.createElement('div');
        sheet.className = 'encounter';
        sheet.setAttribute('role', 'dialog');
        sheet.setAttribute('aria-modal', 'true');
        sheet.innerHTML = `
            <div class="encounter-card">
                <div class="encounter-top">
                    <div class="encounter-who">
                        <h2></h2>
                        <p class="encounter-category"></p>
                    </div>
                    <div class="encounter-buttons">
                        <button type="button" class="encounter-camera secondary" aria-pressed="false" aria-label="Kamera als Hintergrund" hidden>📷</button>
                        <button type="button" class="encounter-close secondary">Später</button>
                    </div>
                </div>
                <div class="encounter-picture"></div>
                <p class="encounter-say kit-bubble" role="status"></p>
                <div class="encounter-stars" aria-hidden="true"></div>
                <div class="encounter-task">
                    <p class="encounter-question"></p>
                    <output class="encounter-entry" aria-label="Deine Antwort"></output>
                    <div class="encounter-choices" hidden></div>
                    <div class="encounter-pad">
                        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join('')}
                        <button type="button" data-key="back" class="secondary" aria-label="Löschen">⌫</button>
                        <button type="button" data-key="0">0</button>
                        <button type="button" data-key="ok" aria-label="Fertig">✓</button>
                    </div>
                </div>
                <button type="button" class="encounter-done" hidden>Juhu!</button>
            </div>`;
        // Behind everything: the place where the two meet.
        const place = SCENE_3D ? buildScene3d(scene, { flat }) : buildScene(scene);
        sheet.prepend(place);
        /** Puts the picture's ground under the dragon's feet; the feet move when the layout changes. */
        const stand = () => requestAnimationFrame(() => {
            const picture = $('.encounter-picture');
            if (!picture?.isConnected) return;
            const box = picture.getBoundingClientRect();
            // the rig says where the floor is in its canvas (ground: true); the canvas is 1.5 times as wide as high
            const share = parseFloat(getComputedStyle(picture).getPropertyValue('--dragon-floor')) / 100 || 0.8;
            standOn(place, box.top + (box.width / 1.5) * share);
            place.follow?.(picture);
        });
        const $ = (selector) => sheet.querySelector(selector);
        /** The dragon speaks in a speech bubble; every new line pops up. */
        const say = (text) => {
            const bubble = $('.encounter-say');
            bubble.textContent = text;
            bubble.classList.remove('pop');
            void bubble.offsetWidth; // restart the animation
            bubble.classList.add('pop');
        };

        $('h2').textContent = dragon.name;
        $('.encounter-category').textContent = `${CATEGORIES[dragon.category]?.name ?? ''} · ${returning ? EXPLORE_TEXT.awayShort : likes(dragon.subject)}`;

        // Live animated dragon; the drawn picture is the fallback if the canvas rig fails.
        let live = null;

        // The camera picture as the place where the two meet: an option, off until the child turns it on. The
        // picture is only shown, never kept; the camera goes off when the meeting ends or the app is put away.
        let camera = null;
        let explained = cameraWanted;
        const cameraButton = $('.encounter-camera');
        cameraButton.hidden = !hasCamera();
        function cameraOff() {
            camera?.stop();
            camera = null;
            place.classList.remove('with-camera');
            cameraButton.setAttribute('aria-pressed', 'false');
        }
        async function cameraOn({ quiet = false } = {}) {
            try {
                camera = await cameraBackdrop(place);
                if (!sheet.isConnected) return cameraOff(); // closed while the browser was asking
                place.classList.add('with-camera');
                cameraButton.setAttribute('aria-pressed', 'true');
                if (!quiet) say('Schau, da bin ich!');
            } catch (error) {
                if (!quiet) say(error?.name === 'NotAllowedError' ? PHOTO_TEXT.denied : PHOTO_TEXT.missing);
            }
        }
        cameraButton.addEventListener('click', async () => {
            if (camera) {
                cameraOff();
                save('encounterCamera', false);
                return;
            }
            // the first tap only explains and sends the child to an adult; the second asks the browser
            if (!explained) {
                explained = true;
                say('Für die Kamera frag einen Erwachsenen. Dann tippe nochmal.');
                return;
            }
            await cameraOn();
            if (camera) save('encounterCamera', true);
        });
        const awayFromApp = () => { if (document.hidden) cameraOff(); };
        document.addEventListener('visibilitychange', awayFromApp);

        function close(joined) {
            document.removeEventListener('visibilitychange', awayFromApp);
            cameraOff();
            live?.destroy();
            place.leave?.();
            sheet.remove();
            done({ joined });
        }

        function showStars() {
            $('.encounter-stars').innerHTML = kitMark('star', '★').repeat(progress.solved) + kitMark('star-empty', '☆').repeat(NEEDED - progress.solved);
        }

        function showEntry(right = false) {
            $('.encounter-entry').textContent = entry || ' ';
            $('.encounter-entry').classList.toggle('right', right);
        }
        const choice = (text) => [...$('.encounter-choices').children].find((button) => button.textContent === text);

        // the right answer, where the child looks: the choice lit, or the number in the entry
        function showRight() {
            choice(task.answer)?.classList.add('right');
            if (task.input === 'choice') return;
            entry = task.answer;
            showEntry(true);
        }

        function nextTask() {
            // the last few tasks are remembered, so the same one does not come twice in a row
            task = newTask({ subject: asked(dragon.subject), grade, random: Math.random, recent, closed: closed() });
            recent = remembered(recent, task);
            entry = '';
            const isChoice = task.input === 'choice';
            // Choice tasks bring a full question; arithmetic is just the term.
            $('.encounter-question').textContent = isChoice ? task.question : `${task.question} = ?`;
            // big type only for a short sum; a sentence to read – tapped or typed – is set smaller
            $('.encounter-question').classList.toggle('long', isChoice || task.question.length > 14);
            // a whole sentence to read: smaller type and a smaller dragon, so all three answers stay on a short phone
            $('.encounter-card').classList.toggle('wordy', task.question.length > 36);
            const choices = $('.encounter-choices');
            choices.hidden = !isChoice;
            $('.encounter-pad').hidden = isChoice;
            $('.encounter-entry').hidden = isChoice;
            choices.replaceChildren(...(isChoice ? task.choices : []).map((choice) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.textContent = choice;
                button.addEventListener('click', () => answer(choice));
                return button;
            }));
            showEntry();
            stand();
        }

        function hop(className) {
            const picture = $('.encounter-picture');
            picture.classList.remove('happy', 'unsure');
            void picture.offsetWidth; // restart the animation
            picture.classList.add(className);
            if (className === 'happy') live?.action('happy');
        }

        function answer(input) {
            if (locked || input === '') return;
            const correct = check(task, input);
            // Every right answer is worth a star for the garden.
            if (correct) {
                earnStars('task');
                emit('task:solved', { friendId: null });
            }
            const result = applyAnswer(progress, correct);
            progress = result.progress;
            showStars();
            if (result.step === 'joined') {
                hop('happy');
                $('.encounter-task').hidden = true;
                $('.encounter-pad').hidden = true; // the pad is done; the dragon gets its room back
                $('.encounter-close').hidden = true;
                $('.encounter-done').hidden = false;
                // what this kind of dragon is good at in the adventure – a reason to take it along
                // (not for the very first friend: the child has not seen an adventure yet)
                const can = first ? null : ABILITIES[dragon.category]?.can;
                say(returning ? exploreLine('found', dragon.name) : `${dragon.name} mag dich und kommt mit!${can ? ` ${can}` : ''}`);
                $('.encounter-done').focus();
                stand();
                return;
            }
            if (result.step === 'next') {
                hop('happy');
                say(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
                // Short pause so the child sees the right answer before the next task.
                locked = true;
                setTimeout(() => { locked = false; nextTask(); }, 700);
                return;
            }
            hop('unsure');
            if (result.step === 'swap') {
                // the right answer is seen before another task comes
                showRight();
                say('Die war knifflig. Schau, das ist richtig.');
                locked = true;
                pause(sheet, READ_MISSED, () => { locked = false; say('Probier diese hier!'); nextTask(); });
            } else {
                const tapped = choice(input);
                if (tapped) tapped.disabled = true; // this one it is not
                entry = '';
                showEntry();
                say('Fast! Versuch es nochmal.');
            }
        }

        $('.encounter-pad').addEventListener('click', (event) => {
            const key = event.target.closest('[data-key]')?.dataset.key;
            if (!key || locked) return;
            if (key === 'ok') return answer(entry);
            entry = key === 'back' ? entry.slice(0, -1) : (entry + key).slice(0, MAX_DIGITS);
            showEntry();
        });
        $('.encounter-close').addEventListener('click', () => close(false));
        $('.encounter-done').addEventListener('click', () => close(true));

        say(returning ? `Ich habe so viel entdeckt! Löse ${NEEDED} Aufgaben, dann komme ich heim.` : `Löse ${NEEDED} Aufgaben, dann komme ich mit!`);
        showStars();
        nextTask();
        document.body.append(sheet);
        try {
            live = mountDragon($('.encounter-picture'), dragon, { mood: 'curious', growth: 0, ground: true, onPaint: place.painted });
            stand();
            if (cameraWanted && hasCamera()) cameraOn({ quiet: true });
        } catch (error) {
            console.warn(error);
            $('.encounter-picture').innerHTML = dragonSvg(dragon, 200);
        }
    });
}
