// The camera picture as a backdrop. The picture is only shown on this phone: nothing is recorded, stored or sent.
import './camera.css';

export const BACK = 'environment';
export const FRONT = 'user';

/** Whether this browser can show a camera picture at all. */
export const hasCamera = () => !!navigator.mediaDevices?.getUserMedia;

/**
 * Puts the live camera picture into `container` (it fills it, behind everything else in it).
 * The browser asks for the camera the first time; a "no" rejects with the browser's error (name NotAllowedError).
 * Without a camera, or when it is not allowed, the promise rejects at once – the caller keeps its own backdrop.
 * -> { video, facing(), turn(), stop() } – turn() switches between back and front camera, stop() turns the camera
 * off and may be called more than once.
 */
export async function cameraBackdrop(container, { facing = BACK } = {}) {
    const video = document.createElement('video');
    video.className = 'camera-backdrop';
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    let stream = null, side = facing;

    const off = () => {
        stream?.getTracks().forEach((track) => track.stop());
        stream = null;
        video.srcObject = null;
    };
    async function on(wanted) {
        // `ideal`: a phone with one camera still gives its picture instead of an error
        const next = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: wanted } }, audio: false });
        off();
        stream = next;
        side = wanted;
        video.classList.toggle('camera-mirrored', side === FRONT); // a front camera reads like a mirror
        video.srcObject = stream;
        await video.play();
    }

    await on(side);
    container.prepend(video);
    return {
        video,
        facing: () => side,
        turn: () => on(side === BACK ? FRONT : BACK),
        stop() {
            off();
            video.remove();
        },
    };
}
