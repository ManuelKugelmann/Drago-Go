// Coins and notes for tasks about prices, as things to tap: one picture of a coin and one of a note for all of them, coloured by css: a game that uses them
// imports coins.css.
// Money is only ever part of a task: at the dragons' market (src/market/) what a visit brings is spent in it or becomes stars, nothing of it is kept.

const COPPER = '#d98f63', BRASS = '#edc261', SILVER = '#dcdcd6';
/** cents -> how large it is beside the others (mm), its colours; a coin of two metals has one for the middle and one for the rim. */
const COINS = {
    1: [16.3, COPPER], 2: [18.8, COPPER], 5: [21.3, COPPER], 10: [19.8, BRASS], 20: [22.3, BRASS], 50: [24.3, BRASS], 100: [23.3, SILVER, BRASS], 200: [25.8, BRASS, SILVER],
};
const NOTES = { 500: [24, '#c3c9bd'], 1000: [25, '#e6a493'], 2000: [26, '#9dbfdb'], 5000: [27, '#ecb574'], 10000: [28, '#abcf9b'] };
export const MONEY = [...Object.keys(COINS), ...Object.keys(NOTES)].map(Number);

/** One of MONEY, in cents. -> { element: span, wide, high: as shares of the largest coin }. Whoever puts it down sets its width and height. */
export function coinThing(cents) {
    const note = cents in NOTES, [size, middle, rim = middle] = note ? NOTES[cents] : COINS[cents], element = document.createElement('span'), number = document.createElement('i');
    element.className = note ? 'money note' : 'money coin';
    element.style.cssText = `--middle: ${middle}; --rim: ${rim}`;
    number.textContent = cents >= 100 ? cents / 100 : cents;
    element.append(number);
    const wide = size / COINS[200][0];
    return { element, wide, high: note ? (wide * 144) / 264 : wide };
}
