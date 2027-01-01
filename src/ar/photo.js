// "Drachenfoto": an own dragon poses on a backdrop as large as the window – a painted picture, or the camera picture once the child
// turns the camera on. The child places the dragon, picks a look and presses the shutter.
// Privacy: the camera is off until asked for, off again when the screen closes or the page is hidden;
// a photo exists only after the shutter and leaves the game only through the phone's own save or share.
import './photo.css';
import { artPath } from '../art.js';
import { PHOTO_LOOKS, PHOTO_TEXT, photoBackdrop } from '../data/photo.js';
import { dragonImage, mountDragon } from '../dragons/canvas.js';
import { createHand, goOver } from '../games/hand.js';
import { zoomOf } from '../games/zoom.js';
import { kitMark } from '../kit/kit.js';
import { reply } from '../kit/reply.js';
import { asSignpost } from '../signpost.js';
import { cameraBackdrop, FRONT, hasCamera } from './camera.js';
import { moved, pinched, START_PLACE, startPlace, turnedOver } from './frame.js';
import { takePhoto } from './snapshot.js';

const FILE_NAME = 'drachenfoto.jpg';
const SMALL = 66; // px, a dragon on the shelf
const WHEEL = 800; // px turned until the dragon is e times as large
const BESIDE = '(orientation: landscape) and (max-height: 480px)'; // what is tapped lies at the right side (photo.css)

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};
const button = (className, text) => {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
};

/** Opens the photo screen for one of the child's dragons. Resolves when it is closed. */
export function openPhoto(dragon, { growth = 1 } = {}) {
    return new Promise((done) => {
        const screen = element('div', 'photo');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', PHOTO_TEXT.title);
        const header = element('header', 'photo-header');
        const back = button('photo-close secondary', 'Zurück');
        header.classList.add('top-signs');
        header.append(element('h2', 'hanging-sign', PHOTO_TEXT.title), back);

        const stage = element('div', 'photo-stage');
        const painted = new Image();
        painted.className = 'photo-painted';
        painted.alt = '';
        painted.addEventListener('error', () => painted.remove()); // the stage's own colours stay
        painted.src = artPath(photoBackdrop(dragon.category));
        const holder = element('div', 'photo-dragon');
        const other = button('photo-other secondary', 'Andere Kamera');
        other.hidden = true;
        stage.append(painted, holder);

        const say = element('p', 'photo-say sheet', PHOTO_TEXT.hint);
        say.setAttribute('role', 'status');
        const tell = (text) => { say.textContent = text; say.classList.remove('read'); };
        const tools = element('div', 'photo-tools'), controls = element('div', 'photo-controls');
        const cameraButton = button('photo-camera secondary', 'Kamera an');
        cameraButton.hidden = !hasCamera();
        const shutter = button('photo-shutter', '');
        shutter.setAttribute('aria-label', 'Foto machen');
        const thing = Object.assign(new Image(), { alt: '', src: artPath('things/camera') });
        thing.addEventListener('error', () => { shutter.innerHTML = kitMark('camera', '📷'); });
        shutter.append(thing);
        const turn = button('photo-turn secondary', 'Dreh dich!');
        controls.append(cameraButton, shutter, turn);
        tools.append(other, controls);
        screen.append(stage, header, say, tools);
        asSignpost(back);
        for (const each of [other, cameraButton, turn]) reply(each);

        let place = { ...START_PLACE }, own = null /* where the child has put it, and in how large a window */, camera = null, shown = null, facing = 'right';
        const live = mountDragon(holder, dragon, { mood: PHOTO_LOOKS[0].mood, pose: PHOTO_LOOKS[0].pose, facing, growth, patient: true }); // looked at closely: never first with the face of another age

        function layout() {
            holder.style.left = `${place.x * 100}%`;
            holder.style.top = `${place.y * 100}%`;
            holder.style.width = `${place.size * 100}%`;
        }
        layout();
        function put(next, { width, height }) {
            place = next;
            own = { place, width, height };
            layout();
        }

        document.body.append(screen);
        // the looks: the same dragon in small, in a row on a shelf
        const shelf = element('div', 'photo-shelf');
        const looks = PHOTO_LOOKS.map(({ label, pose, mood }, index) => {
            const look = button('photo-look', '');
            look.append(dragonImage(dragon, SMALL, { pose, mood, growth, compact: true, patient: true, larger: zoomOf(tools) }), element('span', '', label));
            look.setAttribute('aria-pressed', String(index === 0));
            look.addEventListener('click', () => {
                live.set({ pose, mood });
                for (const each of looks) each.setAttribute('aria-pressed', String(each === look));
            });
            return look;
        });
        shelf.append(...looks);
        controls.before(shelf);
        turn.addEventListener('click', () => {
            facing = facing === 'right' ? 'left' : 'right';
            live.set({ facing }); // the dragon turns round on its spot
        });

        // one finger moves the dragon, two (or the wheel of a mouse) change its size; a hand shows the first until the child has done it
        const hand = createHand(screen), drag = goOver(holder, [[0.5, 0.6], [1, 0.52], [0.5, 0.6]]);
        const fingers = new Map();
        const spread = () => {
            const [a, b] = [...fingers.values()];
            return Math.hypot(a.x - b.x, a.y - b.y);
        };
        stage.addEventListener('pointerdown', (event) => {
            say.classList.add('read'); // it has made room; the next words bring it back
            stage.setPointerCapture(event.pointerId);
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        });
        stage.addEventListener('pointermove', (event) => {
            const before = fingers.get(event.pointerId);
            if (!before) return;
            const box = stage.getBoundingClientRect();
            const far = fingers.size === 2 ? spread() : 0;
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (fingers.size === 1) { put(moved(place, (event.clientX - before.x) / box.width, (event.clientY - before.y) / box.height), box); hand.stop(); }
            else if (far > 0) put(pinched(place, spread() / far), box);
        });
        const lift = (event) => fingers.delete(event.pointerId);
        stage.addEventListener('pointerup', lift);
        stage.addEventListener('pointercancel', lift);
        stage.addEventListener('wheel', (event) => { event.preventDefault(); put(pinched(place, Math.exp(-event.deltaY / WHEEL)), stage.getBoundingClientRect()); }, { passive: false });

        function cameraOff() {
            camera?.stop();
            camera = null;
            other.hidden = true;
            cameraButton.textContent = 'Kamera an';
        }
        async function cameraOn() {
            cameraButton.disabled = true;
            try {
                camera = await cameraBackdrop(stage);
                if (!screen.isConnected || document.hidden) return cameraOff();
                other.hidden = false;
                cameraButton.textContent = 'Kamera aus';
                tell(PHOTO_TEXT.hint);
            } catch (error) {
                cameraOff();
                tell(error?.name === 'NotAllowedError' ? PHOTO_TEXT.denied : PHOTO_TEXT.missing);
            } finally {
                cameraButton.disabled = false;
            }
        }
        // The first tap explains and sends the child to an adult; the second one turns the camera on.
        let asked = false;
        cameraButton.addEventListener('click', () => {
            if (camera) return cameraOff();
            if (asked) return cameraOn();
            asked = true;
            tell(PHOTO_TEXT.ask);
            cameraButton.textContent = 'Ja, gefragt!';
        });
        other.addEventListener('click', () => {
            other.disabled = true;
            camera?.turn().catch(() => tell(PHOTO_TEXT.missing)).finally(() => { other.disabled = false; });
        });
        const hidden = () => { if (document.hidden) cameraOff(); };
        document.addEventListener('visibilitychange', hidden);

        function forget() {
            if (!shown) return;
            URL.revokeObjectURL(shown.url);
            shown.panel.remove();
            shown = null;
        }
        // The finished photo with what can be done with it. Nothing is kept once the panel closes.
        function show(blob) {
            const file = new File([blob], FILE_NAME, { type: 'image/jpeg' });
            const url = URL.createObjectURL(blob);
            const panel = element('div', 'photo-result');
            const picture = new Image();
            picture.alt = 'Dein Drachenfoto';
            picture.src = url;
            const row = element('div', 'photo-result-row');
            const save = element('a', 'photo-save button', 'Speichern');
            save.href = url;
            save.download = FILE_NAME;
            save.addEventListener('click', () => { note.textContent = PHOTO_TEXT.saved; });
            const again = button('photo-again secondary', 'Noch eins');
            again.addEventListener('click', forget);
            row.append(save);
            if (navigator.canShare?.({ files: [file] })) {
                const share = button('secondary', 'Teilen');
                share.addEventListener('click', () => navigator.share({ files: [file] }).catch(() => {})); // closing the sheet is no error
                row.append(share);
            }
            row.append(again);
            for (const each of row.children) reply(each);
            const note = element('p', 'photo-result-note sheet', PHOTO_TEXT.taken);
            note.setAttribute('role', 'status');
            panel.append(picture, note, row);
            screen.append(panel);
            shown = { url, panel };
            save.focus();
        }
        shutter.addEventListener('click', async () => {
            const canvas = holder.querySelector('canvas');
            if (!canvas || shown) return;
            shutter.disabled = true;
            try {
                const box = stage.getBoundingClientRect();
                const backdrop = camera ? { video: camera.video, mirrored: camera.facing() === FRONT } : { image: painted };
                show(await takePhoto({ stage: { width: box.width, height: box.height }, backdrop, dragon: canvas, place }));
            } catch (error) {
                console.warn(error);
                tell(PHOTO_TEXT.failed);
            } finally {
                shutter.disabled = false;
            }
        });

        back.addEventListener('click', () => {
            document.removeEventListener('visibilitychange', hidden);
            window.removeEventListener('resize', settle);
            hand.stop();
            cameraOff();
            forget();
            live.destroy();
            screen.remove();
            done();
        });
        // where nothing lies on it, or where the child has put it; the same when the phone is turned over
        function settle() {
            const beside = window.matchMedia(BESIDE).matches, box = tools.getBoundingClientRect(), width = stage.clientWidth, height = stage.clientHeight;
            place = own ? turnedOver(own.place, own, { width, height }) : startPlace(width, height, {
                top: beside ? 0 : say.offsetTop + say.offsetHeight,
                right: beside ? width - box.left : 0,
                bottom: beside ? 0 : height - box.top,
            });
            layout();
        }
        settle();
        window.addEventListener('resize', settle);
        hand.show(() => (shown || (asked && !camera) ? null : drag())); // not while something else is to be read
        back.focus({ preventScroll: true });
    });
}
