// What classes 1 and 2 hear in words: the first and the last sound of a painted thing, its syllables and what rhymes with it, for children who hardly read yet; and vowels and syllables asked the other
// way round ("In welchem Wort hörst du ein a?"). Each item has its own question (`asks`), hint and words after a miss, as in turned.js.
import { PICTURES } from '../pictures.js';

// thing (../pictures.js) | as it is clapped | two letters it does not begin with | two it does not end with | a word that rhymes, two that do not. A "-" where it is not asked: Sch, St and Pf are no single
// letter, Ei and Eu sound like none, a d at the end sounds like t, an r like a; or one could say another word for the thing with other syllables. Never beside it: letters that sound nearly the same (b and p).
const HEARD = `Apfel | Ap-fel | O E | n t | -
    Brot | Brot | M F | l n | rot Brief Brett
    Butter | But-ter | K L | - | Mutter Becher Bauer
    Kirschen | Kir-schen | B M | l t | -
    Ei | Ei | - | - | drei Eis Eule
    Saft | - | M K | l n | Kraft Salz Suppe
    Zitrone | Zi-tro-ne | L N | i o | Krone Zirkus Zucker
    Pilz | Pilz | M L | - | Filz Pinsel Pelz
    Zwiebel | Zwie-bel | M K | n t | -
    Pfanne | - | - | i o | Kanne Pfote Pfeife
    Birne | Bir-ne | M F | o i | -
    Waage | Waa-ge | M L | i o | Frage Wagen Wiese
    Korb | Korb | M L | - | -
    Glocke | Glo-cke | N R | o i | Socke Gurke Glas
    Karte | - | N T | i o | -
    Nest | Nest | L K | l n | Fest Netz Nase
    Löffel | Löf-fel | R B | t n | -
    Ball | Ball | T N | n t | Knall Bild Bett
    Käse | Kä-se | T M | o i | -
    Honig | Ho-nig | N L | - | -
    Kürbis | Kür-bis | T R | l n | -
    Rad | - | M K | - | Bad Rand Rose
    Tafel | - | L N | t n | -
    Kaktus | Kak-tus | N B | n l | -
    Blumen | - | - | l t | -
    Wolke | Wol-ke | M N | i o | -
    Bank | - | M R | - | Schrank Bein Band
    Brücke | Brü-cke | N T | o i | Mücke Brille Becher
    Haus | Haus | M T | n l | Maus Hose Hut
    Leiter | Lei-ter | N K | - | Reiter Laterne Leine
    Schaukel | Schau-kel | - | n t | -
    Baum | Baum | K R | l t | Traum Blume Bauch
    Zaun | Zaun | L M | l t | braun Zahn Zebra
    Uhr | Uhr | O A | - | Schnur Ohr Ufer
    Erdbeere | Erd-bee-re | A O | i o | -
    Himbeere | Him-bee-re | N T | o i | -
    Kartoffel | Kar-tof-fel | M R | n t | Pantoffel Kamel Karussell
    Tomate | To-ma-te | F L | i o | -
    Kiwi | Ki-wi | L M | e o | -
    Schürze | Schür-ze | - | o i | -
    Bücher | - | M K | - | Tücher Becher Bäcker
    Rutsche | Rut-sche | K M | o i | Kutsche Rakete Ritter
    Gras | Gras | N M | n l | Glas Grund Gurke
    Palme | Pal-me | K N | i o | -
    Pfeil | Pfeil | - | t n | Seil Pfote Pfanne
    Gießkanne | Gieß-kan-ne | M L | o i | -
    Eiszapfen | Eis-zap-fen | - | l t | -
    Sanduhr | Sand-uhr | N L | - | -
    Leuchtturm | Leucht-turm | K R | l t | -
    Sonnenblumen | Son-nen-blu-men | - | l t | -`;

const MANY = [[2, 3], [1, 3], [2, 4], [3, 5]]; // syllables that stand beside 1, 2, 3 and 4
// asks | hint | why | the answers. What is asked first has its hint and its words in hints.js and why.js, as any kind.
const SETS = [
    ['Womit fängt das Wort an?', null, null, ([, letters], word) => letters !== '-' && [word[0], ...letters.split(' ')]],
    ['Womit hört das Wort auf?', 'Sprich es ganz langsam. Was hörst du zuletzt?', '„{word}“ hört mit {answer} auf.', ([, , letters], word) => letters !== '-' && [word.at(-1), ...letters.split(' ')]],
    ['Wie viele Silben hat das Wort?', 'Klatsch mit: {parts}!', '{clapped}', ([parts]) => { const many = parts.split('-').length; return parts !== '-' && [many, ...MANY[many - 1]].map(String); }],
    ['Was reimt sich darauf?', 'Welches Wort klingt hinten genauso?', '„{word}“ und „{answer}“ klingen hinten gleich.', ([, , , rhyme]) => rhyme !== '-' && rhyme.split(' ')],
];
/** Items of the shape `picture`: a painted thing, and a question about how its word sounds. */
export const PICTURE_SOUNDS = HEARD.split('\n').flatMap((row) => {
    const [name, ...cells] = row.split('|').map((cell) => cell.trim()), { picture, word, says } = PICTURES.find((one) => one.word === name);
    return SETS.map(([asks, hint, why, formsOf]) => ({ picture, word, says, text: word, parts: cells[0], asks, forms: formsOf(cells, word), ...(why ? { hint: `${says} ${hint}`, why: `${says} ${why}` } : {}) })).filter(({ forms }) => forms);
});

// How much two words look like each other: the first letter counts double.
const near = (one, other) => (one[0] === other[0] ? 2 : 0) + [...one.toLowerCase()].filter((letter) => other.toLowerCase().includes(letter)).length - Math.abs(one.length - other.length);
/** rows: { word: 'Hand', forms: ['a', …] } -> "In welchem Wort hörst du ein a?", beside words that look like it but have other vowels: Hand, Hund, Hemd. */
export function vowelsBack(rows) {
    return rows.map(({ word, forms: [vowel] }) => {
        const others = rows.filter(({ forms: [other] }) => other !== vowel).sort((a, b) => near(word, b.word) - near(word, a.word)), [first] = others, second = others.find(({ forms: [other] }) => other !== first.forms[0]);
        return {
            word, vowel, forms: [word, first.word, second.word], set: word, asks: 'In welchem Wort hörst du ein {vowel}?', hint: 'Sprich alle drei Wörter ganz langsam. Zieh sie lang!',
            why: `In „${word}“ hörst du ein ${vowel}, in „${first.word}“ ein ${first.forms[0]} und in „${second.word}“ ein ${second.forms[0]}.`,
        };
    });
}

const STEP = 7; // through a list, so that neighbours do not stand beside each other
/** rows: { word: 'Banane', parts: 'Ba-na-ne', forms: ['3', …] } -> "Welches Wort hat 3 Silben?" */
export function syllablesBack(rows) {
    const having = (many) => rows.filter(({ forms }) => Number(forms[0]) === many), says = (many) => (many === 1 ? '1 Silbe' : `${many} Silben`);
    return [1, 2, 3, 4].flatMap((many) => having(many).map(({ word, parts }, at) => {
        const beside = [many - 1, many + 1].map((other) => (other < 1 ? 3 : other > 4 ? 2 : other)).map((other) => having(other)).map((list) => list[(at * STEP) % list.length]);
        return {
            word, many: says(many), forms: [word, ...beside.map((other) => other.word)], set: word, asks: 'Welches Wort hat {many}?', hint: 'Klatsch bei jedem der drei Wörter mit. Wie oft klatschst du?',
            why: `„${word}“ hat ${says(many)}${many > 1 ? `: ${parts}` : ''}. Die anderen: ${beside.map((other) => other.parts).join(', ')}.`,
        };
    }));
}
