// How numbers are written for the player: German notation.
export const MINUS = '−';
const GAP = '\u00a0'; // non-breaking space between groups of three digits

// 340000 -> '340 000', -24 -> '−24'
export function whole(number) {
    const digits = String(Math.abs(number)).replace(/\B(?=(\d{3})+$)/g, GAP);
    return number < 0 ? MINUS + digits : digits;
}

// Hundredths as a decimal with comma: 365 -> '3,65', 340 -> '3,4', 5 -> '0,05'
export function decimal(hundredths) {
    const text = (hundredths / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return text.replace('.', ',');
}

// A negative number in brackets when it follows an operator: -3 -> '(−3)'
export function bracketed(number) {
    return number < 0 ? `(${whole(number)})` : whole(number);
}

// An ending keeps its stroke when the line breaks: 'auf -heit' with a hyphen that does not break
export const endings = (text) => text.replace(/(^|[ (])-(?=[a-zäöüß])/g, '$1\u2011');
/** An answer that is one sign only: < = > . ? */
export const isSign = (text) => /^[^\p{L}\d]$/u.test(text);
