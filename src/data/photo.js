// "Drachenfoto": the looks a dragon can put on for a photo – moods (src/dragons/rig/shapes.js) and poses
// (mountDragon in src/dragons/canvas.js) – and the words of the screen.

export const PHOTO_POSES = [
    { pose: 'stand', label: 'Stehen' },
    { pose: 'sit', label: 'Sitzen' },
    { pose: 'lie', label: 'Schlafen' }, // curled up with closed eyes
];

export const PHOTO_MOODS = [
    { mood: 'happy', label: 'Fröhlich' },
    { mood: 'calm', label: 'Ruhig' },
    { mood: 'curious', label: 'Neugierig' },
    { mood: 'sleepy', label: 'Müde' },
    { mood: 'grumpy', label: 'Brummig' },
];

/** The painted picture behind the dragon while the camera is off, by category. */
export const photoBackdrop = (category) => `encounter-${category}`;

export const PHOTO_TEXT = {
    title: 'Drachenfoto',
    hint: 'Schieb deinen Drachen mit dem Finger. Mit zwei Fingern wird er groß oder klein.',
    ask: 'Mit der Kamera steht dein Drache bei dir im Zimmer oder im Garten. Frag zuerst einen Erwachsenen! Das Kamerabild bleibt auf diesem Handy.',
    denied: 'Die Kamera ist nicht erlaubt. Ein Erwachsener kann sie in den Einstellungen einschalten.',
    missing: 'Die Kamera geht gerade nicht. Dein Drache steht dafür in seiner Welt.',
    taken: 'Dein Foto ist fertig!',
    saved: 'Gespeichert! Du findest das Foto bei den Downloads.',
    failed: 'Das hat nicht geklappt. Probier es noch einmal.',
};
