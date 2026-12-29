// How a word is put together: two nouns, a word and its family, a number (the lines: data/tasks/word-tips.js). Pure.
import { COMPOUND_TIPS, FAMILY_TIPS, NUMBER_TIPS } from '../data/tasks/word-tips.js';
import { ROUNDED, filled, plain } from './noun-why.js';

/** two: 'Schwein + Stall', made: 'Schweinestall' */
export function compoundTip(two, made) {
    const [first, last] = two.split(' + '), head = made.slice(0, made.length - last.length), says = (kind, letters) => filled(COMPOUND_TIPS[kind], { made, letters, many: head });
    if (head === first) return says('same');
    if (head.startsWith(first)) return says('more', head.slice(first.length));
    return first.startsWith(head) ? says('less', first.slice(head.length)) : says('many');
}

/** What „{other}“ has from „{word}“. */
export function familyTip(word, other) {
    const isVerb = /^[a-zäöüß].*e[rl]?n$/.test(word), stem = isVerb ? word.replace(/e?n$/, '') : word.replace(/([^e])e$/, '$1'), low = other.toLowerCase(), says = (kind, more) => filled(FAMILY_TIPS[kind], { word, other, ...more });
    if (low.includes(stem.toLowerCase())) return stem === word ? says('whole') : says('inside', { stem: stem.toLowerCase() });
    const at = plain(other).indexOf(plain(stem)), there = low.slice(at, at + stem.length);
    const change = at < 0 ? null : ROUNDED.find(([after, before]) => there.replace(after, before) === stem.toLowerCase());
    return change ? says('vowel', { after: change[0], before: change[1] }) : says('changed');
}

/** named: Map from a number to its word. -> '' where the word shows nothing */
export function numberTip(word, value, named) {
    const ones = value % 10, tens = value - ones;
    if (word.endsWith('teen')) return filled(NUMBER_TIPS.teen, { ones });
    if (word.endsWith('ty') && tens > 20) return filled(NUMBER_TIPS.tens, { ones: tens / 10 });
    return ones && tens >= 20 && tens < 100 ? filled(NUMBER_TIPS.both, { tens, ones, tensWord: named.get(tens), onesWord: named.get(ones) }) : '';
}
