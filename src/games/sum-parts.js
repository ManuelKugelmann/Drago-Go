// Which texts on a card are sums, and where a sum may be broken. Pure.
const SIGNS = new Set(['+', '−', '-', '·', ':', '×', '÷', '=']);
const UNIT = 3; // letters a unit has at most (cm, kg, min); a longer word makes it a sentence
const letters = (word) => word.replace(/[^\p{L}]/gu, '').length;

/**
 * text: what stands on a card. -> the parts a sum may be broken into, every sign with what follows it:
 * "750 + 168" -> ["750", "+ 168"], "1 m − 30 cm = ?" -> ["1 m", "− 30 cm", "= ?"]. null: no sum, but words,
 * also a sentence with a sum in it ("Wie viel ist 3 · 4?").
 */
export function sumParts(text) {
    const words = text.split(' ').filter(Boolean);
    if (!words.some((word) => SIGNS.has(word)) || !words.some((word) => /\d/.test(word)) || words.some((word) => letters(word) > UNIT)) return null;
    const parts = [];
    for (const word of words) {
        if (SIGNS.has(word) || !parts.length) parts.push([word]);
        else parts[parts.length - 1].push(word);
    }
    return parts.map((part) => part.join(' '));
}
