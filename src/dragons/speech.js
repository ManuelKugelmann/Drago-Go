// How long a dragon's mouth moves for the words in its bubble.
const LETTERS_PER_SECOND = 11, SHORTEST = 0.8, LONGEST = 4; // a long bubble is read, not listened to

export const speechSeconds = (text) => Math.min(LONGEST, Math.max(SHORTEST, text.length / LETTERS_PER_SECOND));

/** live: from mountDragon() (canvas.js), or null. After any other action: those shut its mouth. Only for what the dragon says itself, not for what is told about it. */
export function speak(live, text) {
    if (text) live?.action('talk', { seconds: speechSeconds(text) });
}
