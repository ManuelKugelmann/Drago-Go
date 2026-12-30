// "Drachenfoto": the looks a dragon can put on for a photo, and the words of the screen.

/** Pose and mood of mountDragon (src/dragons/canvas.js). Only what can be told apart in small: a tired dragon lies down anyway, a grumpy one sits. */
export const PHOTO_LOOKS = [
    { label: 'Fröhlich', pose: 'stand', mood: 'happy' },
    { label: 'Stolz', pose: 'stand', mood: 'proud' },
    { label: 'Sitzen', pose: 'sit', mood: 'calm' },
    { label: 'Brummig', pose: 'sit', mood: 'grumpy' },
    { label: 'Schlafen', pose: 'lie', mood: 'calm' }, // curled up with closed eyes
];

/** The painted picture behind the dragon while the camera is off, by category. */
export const photoBackdrop = (category) => `encounter-${category}`;

export const PHOTO_TEXT = {
    title: 'Drachenfoto',
    hint: 'Mit zwei Fingern wird dein Drache groß oder klein.', // that one finger moves it is shown by a hand
    ask: 'Mit der Kamera steht dein Drache bei dir im Zimmer oder im Garten. Frag zuerst einen Erwachsenen! Das Kamerabild bleibt auf diesem Handy.',
    denied: 'Die Kamera ist nicht erlaubt. Ein Erwachsener kann sie in den Einstellungen einschalten.',
    missing: 'Die Kamera geht gerade nicht. Dein Drache steht dafür in seiner Welt.',
    taken: 'Dein Foto ist fertig!',
    saved: 'Gespeichert! Du findest das Foto bei den Downloads.',
    failed: 'Das hat nicht geklappt. Probier es noch einmal.',
};
