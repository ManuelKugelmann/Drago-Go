// English task kinds that start in the Grundschule (grades 3–4). See index.js for the shapes.
// Source: LehrplanPLUS Grundschule Englisch 3/4 (zweistündig), read in December 2026. It names four topic areas with
// their speech acts – 4.1 Familie und Freunde (about oneself, pets), 4.2 Schule (greeting, introducing, feelings,
// school and subjects, the time, asking, thanking, saying sorry), 4.3 Freizeit und Feste (inviting, festivals,
// congratulating, hobbies), 4.4 Einkaufen (shopping, quantities, money, likes and dislikes) – and that known words are
// read and simple structures are used. The binding word list is not part of the plan page (it is in the service
// area), so which single words are asked is our choice within those topics. Rows are our own wording.
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';

const FROM_PROFILE = 'GS Englisch 3/4, 4 Themengebiete: Familie und Freunde, Schule, Freizeit und Feste, Einkaufen (the choice of words is ours)';
// also: groups that are right for a word, too – a birthday is a party and a family thing. They are never dealt as wrong ones.
const topic = (group, words, also = {}) => words.split(' ').map((text) => ({ text, group, ...(also[text] ? { also: also[text] } : {}) }));
const pick = (rows) => rows.map(([word, ...forms]) => ({ word, forms }));
const LATER = 'schief schmal rechnen feiern atmen flüstern pfeifen'.split(' '); // everyday words in German whose English comes in grade 5
const inTime = (list) => list.map((word) => (LATER.includes(word.de) ? { ...word, from: 5 } : word));
const gap = (rows) => rows.map(([text, ...forms]) => ({ text, forms }));

export const KINDS = {
    words: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: [NOUNS, VERBS, ADJECTIVES].map(inTime), source: FROM_PROFILE },
    topic: {
        shape: 'sort', question: 'Wozu gehört „{text}“?', groups: ['Familie', 'Tiere', 'Schule', 'Freizeit', 'Feste', 'Einkaufen'], even: true,
        items: [
            ...topic('Tiere', 'dog cat bird fish horse mouse cow duck sheep pig frog bee lion monkey snake rabbit', { dog: ['Familie'], cat: ['Familie'], fish: ['Einkaufen', 'Freizeit'], horse: ['Freizeit'] }),
            ...topic('Familie', 'mother father brother sister grandma grandpa baby aunt uncle cousin parents'),
            ...topic('Schule', 'book pen pencil ruler desk teacher schoolbag rubber classroom', {
                book: ['Freizeit', 'Einkaufen'], pen: ['Einkaufen'], pencil: ['Einkaufen'], ruler: ['Einkaufen'], schoolbag: ['Einkaufen'], rubber: ['Einkaufen']
            }),
            ...topic('Freizeit', 'football swimming reading dancing riding painting skating music cinema hobby bike tennis', {
                football: ['Schule'], swimming: ['Schule'], reading: ['Schule'], dancing: ['Feste', 'Schule'], painting: ['Schule'], music: ['Feste', 'Schule'], hobby: ['Familie'], riding: ['Tiere'], tennis: ['Schule']
            }),
            ...topic('Feste', 'birthday Christmas Easter Halloween present party candle balloon invitation', {
                birthday: ['Familie', 'Freizeit'], Christmas: ['Familie', 'Freizeit'], Easter: ['Familie', 'Freizeit'], Halloween: ['Freizeit'], present: ['Einkaufen', 'Familie'],
                party: ['Familie', 'Freizeit'], candle: ['Einkaufen'], balloon: ['Einkaufen', 'Freizeit'], invitation: ['Familie', 'Freizeit']
            }),
            ...topic('Einkaufen', 'shop money pound price basket supermarket apple bread milk cheese egg banana juice butter rice', { basket: ['Feste', 'Freizeit'], egg: ['Tiere', 'Feste'], milk: ['Tiere'] }),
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
        ]).concat(pick([
            ['thirty', '30', '13', '3'], ['forty', '40', '14', '4'], ['fifty', '50', '15', '5'], ['sixty', '60', '16', '6'],
            ['seventy', '70', '17', '7'], ['eighty', '80', '18', '8'], ['ninety', '90', '19', '9'], ['a hundred', '100', '10', '1 000'],
            ['twenty-one', '21', '12', '31'], ['twenty-five', '25', '52', '15'], ['thirty-six', '36', '63', '16'], ['forty-two', '42', '24', '14'],
            ['fifty-eight', '58', '85', '18'], ['sixty-four', '64', '46', '14'], ['seventy-three', '73', '37', '13'], ['eighty-nine', '89', '98', '19'],
            ['ninety-seven', '97', '79', '17'],
        ]).map((row) => ({ ...row, from: 4 }))),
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
            ['It’s three ___.', 'o’clock', 'clock', 'time'], ['Half ___ three.', 'past', 'after', 'over'], ['I’m ___. – That’s okay.', 'sorry', 'fine', 'welcome'],
            ['Thank you! – You’re ___.', 'welcome', 'sorry', 'please'], ['Can you ___ to my party?', 'come', 'comes', 'coming'], ['Merry ___!', 'Christmas', 'birthday', 'morning'],
            ['Happy ___ Year!', 'New', 'Old', 'Good'], ['How ___ is the apple?', 'much', 'many', 'more'], ['Can I ___ you? – Yes, an apple, please.', 'help', 'have', 'like'],
            ['I don’t ___ spinach.', 'like', 'likes', 'liking'], ['Do you like tea? – Yes, I ___.', 'do', 'am', 'like'], ['How are you? – I’m ___, thanks.', 'fine', 'nine', 'sorry'],
            ['What’s your hobby? – I like ___.', 'riding', 'ride', 'rides'], ['My favourite subject ___ Art.', 'is', 'are', 'am'], ['___ is your teacher? – Mrs Hill.', 'Who', 'What', 'How'],
            ['Good___, see you tomorrow!', 'bye', 'morning', 'please'], ['I have got a ___. It’s a hamster.', 'pet', 'pen', 'pear'],
            ['What’s this? – It’s ___ apple.', 'an', 'a', 'two'], ['What colour ___ your bike?', 'is', 'are', 'do'], ['I can’t ___ my pencil.', 'find', 'finds', 'found'],
            ['Please ___ the window.', 'open', 'up', 'opens'], ['Listen ___ the story.', 'to', 'at', 'on'], ['Look ___ the board, please.', 'at', 'of', 'in'],
            ['Raise your ___, please.', 'hand', 'nose', 'shoe'], ['I get up ___ seven o’clock.', 'at', 'on', 'in'], ['We have English ___ Monday.', 'on', 'at', 'in'],
            ['It is hot ___ summer.', 'in', 'on', 'at'], ['The fish is ___ the water.', 'in', 'at', 'to'], ['I ___ up at six o’clock.', 'get', 'gets', 'am'],
            ['My dad ___ tall.', 'is', 'are', 'am'], ['They ___ my grandparents.', 'are', 'is', 'am'], ['___ I go to the toilet, please?', 'Can', 'Is', 'Am'],
            ['She ___ to school by bus.', 'goes', 'go', 'going'], ['He ___ swim very fast.', 'can', 'cans', 'is'], ['How many dogs ___ you got?', 'have', 'has', 'are'],
            ['I’d ___ an ice cream, please.', 'like', 'likes', 'liking'], ['It’s cold. Put ___ your jacket.', 'on', 'up', 'to'], ['Have you got a brother? – No, I ___.', 'haven’t', 'don’t', 'isn’t'],
            ['Can you ride a bike? – Yes, I ___.', 'can', 'do', 'am'], ['Is this your bag? – Yes, it ___.', 'is', 'does', 'has'], ['Are you tired? – No, I’m ___.', 'not', 'no', 'don’t'],
            ['One mouse, two ___.', 'mice', 'mouses', 'mouse'], ['One foot, two ___.', 'feet', 'foots', 'foot'], ['One child, three ___.', 'children', 'childs', 'child'],
            ['One box, two ___.', 'boxes', 'boxs', 'box'], ['Good night, sleep ___!', 'well', 'good', 'nice'], ['It’s ___. Take your umbrella!', 'raining', 'rain', 'rains'],
            ['I’m hungry. I’d like a ___.', 'sandwich', 'pencil', 'jacket'], ['I’m thirsty. I’d like some ___.', 'water', 'bread', 'shoes'], ['My eyes ___ brown.', 'are', 'is', 'am'],
        ]),
        source: FROM_PROFILE,
    },
};
