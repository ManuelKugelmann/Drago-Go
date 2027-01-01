// What a German noun shows about its article, its plural and its syllables: the second half of an explanation (data/tasks/why.js). Pure.
import { ARTICLE_TIPS, LAST_PART, PEOPLE, PLURAL_TIPS } from '../data/tasks/nouns.js';

export const filled = (line, what) => line.replace(/\{(\w+)\}/g, (_, field) => what[field]);

/** '' where the noun is not made of two. */
export const lastPartTip = (noun) => (LAST_PART[noun] ? filled(ARTICLE_TIPS.lastPart, { last: LAST_PART[noun] }) : '');

/** Why this noun has this article, or how to keep it in mind. */
export function articleTip(noun, article) {
    const last = LAST_PART[noun];
    if (last) return filled(ARTICLE_TIPS.last, { article, last, noun });
    if (PEOPLE[article]?.includes(noun)) return ARTICLE_TIPS.people[article];
    const [end, usual, line] = ARTICLE_TIPS.endings.find(([letters]) => noun.endsWith(letters)) ?? [];
    return usual === article ? line : end === 'e' ? ARTICLE_TIPS.exception : ARTICLE_TIPS.none;
}

export const ROUNDED = [['äu', 'au'], ['ä', 'a'], ['ö', 'o'], ['ü', 'u']];
/** Without the dots over its vowels, as long as before. */
export const plain = (text) => ROUNDED.reduce((all, [after, before]) => all.replaceAll(after, before), text.toLowerCase());

/** What changes from one to many. */
export function pluralTip(one, many) {
    const end = many.slice(one.length), head = many.slice(0, one.length).toLowerCase(), changed = head !== one.toLowerCase();
    if (many === one) return PLURAL_TIPS.same;
    if (!changed && end === 's') return PLURAL_TIPS.s;
    if (!changed && end === 'n' && one.endsWith('e')) return PLURAL_TIPS.n;
    if (!changed && end === 'se') return PLURAL_TIPS.twice;
    if (!changed) return filled(PLURAL_TIPS.end, { end });
    const [after, before] = ROUNDED.find(([letters, from]) => head.includes(letters) && head.replace(letters, from) === plain(head));
    return filled(end ? PLURAL_TIPS.both : PLURAL_TIPS.vowel, { before, after, end });
}

/** parts: 'Scho-ko-la-de' */
export function syllablesTip(parts) {
    const { length } = parts.split('-');
    return length > 1 ? `${parts}. Das sind ${length} Silben.` : `${parts}. Das ist nur 1 Silbe.`;
}
