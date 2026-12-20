// English task kinds that start in the Grundschule (grades 3–4). See index.js for the shapes.
// Source: the LehrplanPLUS subject profile (Fachprofil Englisch Grundschule) and the grade profile 3/4 only –
// the plan "Englisch 3/4" itself could not be read in December 2026 (its pages return the start page), so the
// topics, the number range and the sentence patterns are NOT checked against it. The profiles say: listening
// and speaking first, known words are recognised when read, a small word stock per topic, simple sentence
// patterns, short answers about oneself (name, age, family, free time). Rows are our own wording.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';

const FROM_PROFILE = 'GS Englisch 3/4, subject and grade profile only; details of the plan not retrieved';
const topic = (group, words) => words.split(' ').map((text) => ({ text, group }));
const pick = (rows) => rows.map(([word, ...forms]) => ({ word, forms }));
const gap = (rows) => rows.map(([text, ...forms]) => ({ text, forms }));

export const KINDS = {
    words: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: [NOUNS, VERBS, ADJECTIVES], source: FROM_PROFILE },
    topic: {
        shape: 'sort', question: 'Wozu gehört „{text}“?', groups: ['Tiere', 'Essen', 'Familie', 'Schule', 'Körper', 'Kleidung'], even: true,
        items: [
            ...topic('Tiere', 'dog cat bird fish horse mouse cow duck sheep pig frog bee lion monkey snake rabbit'),
            ...topic('Essen', 'apple bread milk cheese egg cake soup banana pizza rice juice butter'),
            ...topic('Familie', 'mother father brother sister grandma grandpa baby aunt uncle'),
            ...topic('Schule', 'book pen pencil ruler desk teacher schoolbag rubber classroom'),
            ...topic('Körper', 'hand eye nose ear mouth foot leg head arm tooth hair finger'),
            ...topic('Kleidung', 'shoe jacket cap dress shirt trousers sock hat skirt scarf'),
        ],
        source: FROM_PROFILE,
    },
    colourDay: {
        shape: 'pick', question: 'Was heißt „{word}“ auf Englisch?',
        items: pick([
            ['rot', 'red', 'green', 'blue'], ['blau', 'blue', 'black', 'brown'], ['grün', 'green', 'grey', 'yellow'],
            ['gelb', 'yellow', 'white', 'pink'], ['schwarz', 'black', 'blue', 'brown'], ['weiß', 'white', 'yellow', 'red'],
            ['braun', 'brown', 'black', 'orange'], ['rosa', 'pink', 'purple', 'red'], ['lila', 'purple', 'pink', 'blue'],
            ['grau', 'grey', 'green', 'white'], ['Montag', 'Monday', 'Sunday', 'Friday'], ['Dienstag', 'Tuesday', 'Thursday', 'Sunday'],
            ['Mittwoch', 'Wednesday', 'Monday', 'Saturday'], ['Donnerstag', 'Thursday', 'Tuesday', 'Friday'],
            ['Freitag', 'Friday', 'Monday', 'Thursday'], ['Samstag', 'Saturday', 'Sunday', 'Tuesday'],
            ['Sonntag', 'Sunday', 'Saturday', 'Monday'], ['Frühling', 'spring', 'summer', 'winter'],
            ['Sommer', 'summer', 'autumn', 'spring'], ['Herbst', 'autumn', 'winter', 'summer'], ['Winter', 'winter', 'spring', 'autumn'],
        ]),
        source: FROM_PROFILE,
    },
    numberWord: {
        shape: 'pick', question: 'Welche Zahl ist „{word}“?',
        items: pick([
            ['one', '1', '11', '10'], ['two', '2', '12', '20'], ['three', '3', '13', '8'], ['four', '4', '14', '5'], ['five', '5', '15', '4'],
            ['six', '6', '16', '7'], ['seven', '7', '17', '6'], ['eight', '8', '18', '3'], ['nine', '9', '19', '5'], ['ten', '10', '2', '20'],
            ['eleven', '11', '7', '12'], ['twelve', '12', '20', '2'], ['thirteen', '13', '3', '14'], ['fourteen', '14', '4', '15'],
            ['fifteen', '15', '5', '16'], ['sixteen', '16', '6', '17'], ['seventeen', '17', '7', '18'], ['eighteen', '18', '8', '19'],
            ['nineteen', '19', '9', '18'], ['twenty', '20', '12', '2'],
        ]),
        source: FROM_PROFILE,
    },
    phrase: {
        shape: 'gap', question: 'Was passt?  {text}',
        items: gap([
            ['My name ___ Tom.', 'is', 'am', 'are'], ['How ___ you?', 'are', 'is', 'am'], ['I ___ nine years old.', 'am', 'is', 'are'],
            ['What ___ your name?', 'is', 'are', 'am'], ['I ___ got a dog.', 'have', 'has', 'am'], ['This ___ my sister.', 'is', 'are', 'am'],
            ['I ___ from Germany.', 'am', 'is', 'are'], ['Good ___, class!', 'morning', 'thanks', 'please'], ['Thank ___!', 'you', 'your', 'me'],
            ['I ___ football.', 'like', 'likes', 'am'], ['Can I ___ a pen, please?', 'have', 'has', 'am'], ['Here you ___.', 'are', 'is', 'am'],
            ['Sit ___, please.', 'down', 'in', 'of'], ['Stand ___, please.', 'up', 'on', 'of'], ['Open your ___, please.', 'book', 'dog', 'apple'],
            ['Happy ___!', 'birthday', 'morning', 'thanks'], ['See you ___.', 'tomorrow', 'yesterday', 'please'],
            ['I live ___ a small house.', 'in', 'on', 'at'], ['My favourite colour ___ blue.', 'is', 'are', 'am'], ['I can ___.', 'swim', 'swims', 'swimming'],
            ['Let’s ___ a game.', 'play', 'plays', 'playing'], ['It ___ sunny today.', 'is', 'are', 'am'], ['There ___ two cats.', 'are', 'is', 'am'],
            ['I have got two ___.', 'brothers', 'brother', 'brotheres'], ['What time ___ it?', 'is', 'are', 'am'],
            ['___ you like pizza?', 'Do', 'Does', 'Is'], ['How old ___ you?', 'are', 'is', 'am'], ['Where ___ you from?', 'are', 'is', 'am'],
            ['She ___ my friend.', 'is', 'are', 'am'], ['We ___ friends.', 'are', 'is', 'am'], ['He ___ got a cat.', 'has', 'have', 'is'],
        ]),
        source: FROM_PROFILE,
    },
};
