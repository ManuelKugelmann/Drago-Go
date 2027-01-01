// The camera picture as the place where the two meet: an option, off until the child turns it on. The picture is only
// shown, never kept; the camera goes off when the meeting ends or the app is put away.
import { cameraBackdrop, hasCamera } from '../ar/camera.js';
import { cameraThing } from '../ar/camera-thing.js';
import { PHOTO_TEXT } from '../data/photo.js';
import { save } from '../storage/storage.js';

/**
 * button: the switch. place: the scene that takes the picture. wanted: the child's choice from last time.
 * say(text), changed(on): called when the picture comes or goes. -> { start(), leave() }
 */
export function cameraSwitch({ button, place, wanted, say, changed }) {
    let camera = null, explained = wanted, gone = false;
    button.hidden = !hasCamera();
    button.append(cameraThing());
    function off() {
        const was = !!camera;
        camera?.stop();
        camera = null;
        place.classList.remove('with-camera');
        button.setAttribute('aria-pressed', 'false');
        if (was) changed(false);
    }
    async function on({ quiet = false } = {}) {
        try {
            camera = await cameraBackdrop(place);
            if (gone) { off(); return; } // closed while the browser was asking
            place.classList.add('with-camera');
            button.setAttribute('aria-pressed', 'true');
            changed(true);
            if (!quiet) say('Schau, da bin ich!');
        } catch (error) {
            if (!quiet) say(error?.name === 'NotAllowedError' ? PHOTO_TEXT.denied : PHOTO_TEXT.missing);
        }
    }
    button.addEventListener('click', async () => {
        if (camera) {
            off();
            save('encounterCamera', false);
            return;
        }
        // the first tap only explains and sends the child to an adult; the second asks the browser
        if (!explained) {
            explained = true;
            say('Für die Kamera frag einen Erwachsenen. Dann tippe nochmal.');
            return;
        }
        await on();
        if (camera) save('encounterCamera', true);
    });
    const awayFromApp = () => { if (document.hidden) off(); };
    document.addEventListener('visibilitychange', awayFromApp);
    return {
        start() { if (wanted && hasCamera()) on({ quiet: true }); },
        leave() {
            gone = true;
            document.removeEventListener('visibilitychange', awayFromApp);
            off();
        },
    };
}
