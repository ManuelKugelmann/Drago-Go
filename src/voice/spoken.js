// What is written in a question as it is said aloud: signs become words, a gap a short silence, and words of another language are told apart, so each is read by a voice that knows it. Pure.

const TAGS = { english: 'en', italian: 'it' };
const SHARES = ['', '', 'Halbe', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel'];
const shares = (under) => SHARES[under] || `${under}${under > 19 ? 'stel' : 'tel'}`;
/** Signs of maths, in the order they are looked for. A colon is „geteilt durch“ only where air is on both sides of it. */
const SIGNS = [
    [/[\u00a0\u202f\u2060]/g, ' '], [/(\d) (?=\d{3}(?!\d))/g, '$1'], [/‑mal/g, ' mal'],
    [/f′\((.+?)\)/g, 'f Strich von $1'], [/\b([fg])\((.+?)\)/g, '$1 von $2'],
    [/²/g, ' hoch 2'], [/³/g, ' hoch 3'], [/⁴/g, ' hoch 4'], [/⁵/g, ' hoch 5'], [/⁶/g, ' hoch 6'], [/√/g, ' Wurzel aus '],
    [/(\d)¼/g, '$1 ein Viertel'], [/(\d)½/g, '$1 einhalb'], [/(\d)¾/g, '$1 drei Viertel'], [/¼/g, 'ein Viertel'], [/½/g, 'ein Halb'], [/¾/g, 'drei Viertel'],
    [/= \?\/(\d+)/g, (_, under) => `= wie viele ${shares(under)}`], [/(\d+)\/(\d+)/g, (_, over, under) => `${over === '1' ? 'ein' : over} ${shares(under)}`], [/ ?· ?/g, ' mal '], [/ : /g, ' geteilt durch '], [/(^|[\s(])[−–-](?=[\dxyz])/g, '$1minus '], [/ [−–] /g, ' minus '], [/ \+ /g, ' plus '],
    [/ = \?/g, ' ist gleich?'], [/ = /g, ' ist '], [/ < /g, ' ist kleiner als '], [/ > /g, ' ist größer als '], [/ %/g, ' Prozent'], [/π/g, 'Pi'], [/°/g, ' Grad'], [/α/g, 'Alpha'], [/β/g, 'Beta'], [/γ/g, 'Gamma'],
    [/\bct\b/g, 'Cent'], [/(\d) €/g, '$1 Euro'], [/\bcm\b/g, 'Zentimeter'], [/\bmm\b/g, 'Millimeter'], [/\bdm\b/g, 'Dezimeter'], [/\bkm\b/g, 'Kilometer'], [/(\d) m\b/g, '$1 Meter'], [/\bkg\b/g, 'Kilogramm'], [/(\d) g\b/g, '$1 Gramm'], [/\bml\b/g, 'Milliliter'], [/(\d) l\b/g, '$1 Liter'],
    [/(\d) \? |(^|\s)\?(?= [^\s?])/g, (_, digit, before) => (digit ? `${digit} wie viel ` : `${before}wie viel`)]
];
/** Nothing but a sum: „Wie viel ist …?“ */
const SUM = /^([\d\s().,·:+−–%/²³]+(?: ?(?:€|ct|m|cm|mm|dm|km|g|kg|l|ml))?(?: [·:+−] [\d.,]+ (?:€|ct|m|cm|mm|dm|km|g|kg|l|ml))*) = \?$/;
const plain = (text) => SIGNS.reduce((said, [sign, word]) => said.replace(sign, word), text.replace(/\u00a0/g, ' ').replace(SUM, 'Wie viel ist $1?')).replace(/[[\]]/g, '').replace(/_{2,}/g, ' … ').replace(/ {2,}/g, ' ').replace(/ ([.?!,])/g, '$1').trim();

/** text: a question as it stands in the balloon, lines and all. subject: what it is about. -> [{ words, tag }]: what is said one after the other; tag: 'de', 'en', 'it' */
export function spoken(text, subject) {
    const foreign = TAGS[subject], lines = text.split('\n').map((line) => line.trim()).filter(Boolean), said = [];
    const say = (words, tag, line) => { if (/[\p{L}\d]/u.test(words)) said.push({ words: tag === 'de' ? plain(words) : words.replace(/_{2,}/g, ' … ').replace(/ {2,}/g, ' ').trim(), tag, line }); };
    lines.forEach((line, i) => {
        if (!foreign) return say(line, 'de', i);
        if (i) return say(line.replace(/[„“”]/g, ''), foreign, i);
        // „Was heißt ‚X‘ auf Englisch?“ has a German word between the marks, all others one of the other language
        const own = /auf (Englisch|Italienisch)/.test(line);
        line.split(/(„[^“”]*[“”])/).forEach((part) => (part.startsWith('„') ? say(part.slice(1, -1), own ? 'de' : foreign, i) : say(part, /^[\x20-\x7e’–]*$/.test(part) && subject === 'english' && /\b(the|what|which|is|are|do|does)\b/i.test(part) ? 'en' : 'de', i)));
    });
    // what one voice says in one line stays one sentence
    return said.reduce((all, one) => { const last = all.at(-1); if (last && last.line === one.line && last.tag === one.tag) last.words += ` ${one.words}`; else all.push({ ...one }); return all; }, []).map(({ words, tag }) => ({ words: words.replace(/ ([.?!,])/g, '$1'), tag }));
}
