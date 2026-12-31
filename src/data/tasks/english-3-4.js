// English task kinds that start in the Grundschule (grades 3–4). See index.js for the shapes.
// Source: LehrplanPLUS Grundschule Englisch 3/4 (zweistündig), read in December 2026. It names four topic areas with
// their speech acts – 4.1 Familie und Freunde (about oneself, pets), 4.2 Schule (greeting, introducing, feelings,
// school and subjects, the time, asking, thanking, saying sorry), 4.3 Freizeit und Feste (inviting, festivals,
// congratulating, hobbies), 4.4 Einkaufen (shopping, quantities, money, likes and dislikes) – and that known words are
// read and simple structures are used. The binding word list is not part of the plan page (it is in the service
// area), so which single words are asked is our choice within those topics. Rows are our own wording.
import { nextNumbers, sumsInWords, timesInWords } from './counting.js';
import { colourDayBack, nextAndBefore, numbersBack } from './turned.js';
import { PICTURES_ENGLISH, SENTENCES_ENGLISH } from '../pictures.js';
import { NOUNS, VERBS, ADJECTIVES } from '../words.js';

const FROM_PROFILE = 'GS Englisch 3/4, 4 Themengebiete: Familie und Freunde, Schule, Freizeit und Feste, Einkaufen (the choice of words is ours)';
// also: groups that are right for a word, too – a birthday is a party and a family thing. They are never dealt as wrong ones.
const FROM_4 = 'hedgehog squirrel butterfly crocodile kangaroo husband wife twins blackboard lesson pupil scissors glue hiking chess costume fireworks carnival wedding customer cheap expensive biscuit sausage'.split(' ');
const topic = (group, words, also = {}) => words.split(' ').map((text) => ({ text, group, ...(also[text] ? { also: also[text] } : {}), ...(FROM_4.includes(text) ? { from: 4 } : {}) }));
const pick = (rows) => rows.map(([word, ...forms]) => ({ word, forms }));
const COLOURS_DAYS = pick([
    ['rot', 'red', 'green', 'blue'], ['blau', 'blue', 'black', 'brown'], ['grün', 'green', 'grey', 'yellow'],
    ['gelb', 'yellow', 'white', 'pink'], ['schwarz', 'black', 'blue', 'brown'], ['weiß', 'white', 'yellow', 'red'],
    ['braun', 'brown', 'black', 'orange'], ['rosa', 'pink', 'purple', 'red'], ['lila', 'purple', 'pink', 'blue'],
    ['grau', 'grey', 'green', 'white'], ['Montag', 'Monday', 'Sunday', 'Friday'], ['Dienstag', 'Tuesday', 'Thursday', 'Sunday'],
    ['Mittwoch', 'Wednesday', 'Monday', 'Saturday'], ['Donnerstag', 'Thursday', 'Tuesday', 'Friday'],
    ['Freitag', 'Friday', 'Monday', 'Thursday'], ['Samstag', 'Saturday', 'Sunday', 'Tuesday'],
    ['Sonntag', 'Sunday', 'Saturday', 'Monday'], ['Frühling', 'spring', 'summer', 'winter'],
    ['Sommer', 'summer', 'autumn', 'spring'], ['Herbst', 'autumn', 'winter', 'summer'], ['Winter', 'winter', 'spring', 'autumn'],
]);
const NUMBERS = pick([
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
]).map((row) => ({ ...row, from: 4 })));
const LATER = 'schief schmal rechnen feiern atmen flüstern pfeifen'.split(' '); // everyday words in German whose English comes in grade 5
const inTime = (list) => list.map((word) => (LATER.includes(word.de) ? { ...word, from: 5 } : word));
const gap = (rows) => rows.map(([text, ...forms]) => ({ text, forms }));

export const KINDS = {
    words: { shape: 'translate', question: 'Was heißt „{de}“ auf Englisch?', field: 'en', lists: [NOUNS, VERBS, ADJECTIVES].map(inTime), source: FROM_PROFILE },
    englishPicture: { shape: 'picture', question: 'What is this?', items: PICTURES_ENGLISH, source: FROM_PROFILE },
    englishSentence: { shape: 'picture', question: 'What is true?  {text}', items: SENTENCES_ENGLISH, source: FROM_PROFILE },
    topic: {
        shape: 'sort', question: 'Wozu gehört „{text}“?', turned: 'Welches Wort gehört zu „{group}“?', groups: ['Familie', 'Tiere', 'Schule', 'Freizeit', 'Feste', 'Einkaufen'], even: true,
        items: [
            ...topic('Tiere', 'dog cat bird fish horse mouse cow duck sheep pig frog bee lion monkey snake rabbit hen goat donkey elephant tiger bear wolf fox hedgehog squirrel butterfly spider penguin crocodile giraffe kangaroo', { spider: ['Feste'], dog: ['Familie'], cat: ['Familie'], fish: ['Einkaufen', 'Freizeit'], horse: ['Freizeit'] }),
            ...topic('Familie', 'mother father brother sister grandma grandpa baby aunt uncle cousin parents grandparents mum dad son daughter husband wife twins'),
            ...topic('Schule', 'book pen pencil ruler desk teacher schoolbag rubber classroom blackboard homework lesson pupil scissors glue playground', {
                homework: ['Familie'], scissors: ['Einkaufen'], glue: ['Einkaufen'], playground: ['Freizeit', 'Familie'],
                book: ['Freizeit', 'Einkaufen'], pen: ['Einkaufen'], pencil: ['Einkaufen'], ruler: ['Einkaufen'], schoolbag: ['Einkaufen'], rubber: ['Einkaufen']
            }),
            ...topic('Freizeit', 'football swimming reading dancing riding painting skating music cinema hobby bike tennis skiing fishing camping hiking basketball chess guitar picnic', {
                skiing: ['Schule'], fishing: ['Tiere'], camping: ['Familie'], hiking: ['Familie', 'Schule'], basketball: ['Schule'], chess: ['Schule'], guitar: ['Schule', 'Einkaufen'], picnic: ['Familie', 'Feste'],
                football: ['Schule'], swimming: ['Schule'], reading: ['Schule'], dancing: ['Feste', 'Schule'], painting: ['Schule'], music: ['Feste', 'Schule'], hobby: ['Familie'], riding: ['Tiere'], tennis: ['Schule']
            }),
            ...topic('Feste', 'birthday Christmas Easter Halloween present party candle balloon invitation pumpkin costume fireworks carnival wedding cake ghost witch', {
                pumpkin: ['Einkaufen'], costume: ['Einkaufen', 'Freizeit'], fireworks: ['Einkaufen', 'Freizeit'], carnival: ['Freizeit', 'Schule', 'Familie'], wedding: ['Familie'], cake: ['Einkaufen', 'Familie'],
                birthday: ['Familie', 'Freizeit'], Christmas: ['Familie', 'Freizeit'], Easter: ['Familie', 'Freizeit'], Halloween: ['Freizeit'], present: ['Einkaufen', 'Familie'],
                party: ['Familie', 'Freizeit'], candle: ['Einkaufen'], balloon: ['Einkaufen', 'Freizeit'], invitation: ['Familie', 'Freizeit']
            }),
            ...topic('Einkaufen', 'shop money pound price basket supermarket apple bread milk cheese egg banana juice butter rice customer cheap expensive tomato potato sugar biscuit sausage carrot honey', { honey: ['Tiere'], basket: ['Feste', 'Freizeit'], egg: ['Tiere', 'Feste'], milk: ['Tiere'] }),
        ],
        source: FROM_PROFILE,
    },
    colourDay: {
        shape: 'pick', question: 'Was heißt „{word}“ auf Englisch?',
        items: [...COLOURS_DAYS, ...colourDayBack(COLOURS_DAYS, { orange: 'orange' }), ...nextAndBefore('english')],
        source: FROM_PROFILE,
    },
    numberWord: {
        shape: 'pick', question: 'Welche Zahl ist „{word}“?',
        items: [...NUMBERS, ...numbersBack('english', NUMBERS), ...nextNumbers('english', 4), ...sumsInWords('english'), ...timesInWords('english', 4)],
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
            ['It is hot ___ summer.', 'in', 'on', 'at'], ['The fish is ___ the water.', 'in', 'at', 'to'], ['I ___ up at six o’clock.', 'get', 'gets', 'getting'],
            ['My dad ___ tall.', 'is', 'are', 'am'], ['They ___ my grandparents.', 'are', 'is', 'am'], ['___ I go to the toilet, please?', 'Can', 'Is', 'Am'],
            ['She ___ to school by bus.', 'goes', 'go', 'going'], ['He ___ swim very fast.', 'can', 'cans', 'is'], ['How many dogs ___ you got?', 'have', 'has', 'are'],
            ['I’d ___ an ice cream, please.', 'like', 'likes', 'liking'], ['It’s cold. Put ___ your jacket.', 'on', 'up', 'to'], ['Have you got a brother? – No, I ___.', 'haven’t', 'don’t', 'isn’t'],
            ['Can you ride a bike? – Yes, I ___.', 'can', 'do', 'am'], ['Is this your bag? – Yes, it ___.', 'is', 'does', 'has'], ['Are you tired? – No, I’m ___.', 'not', 'no', 'don’t'],
            ['One mouse, two ___.', 'mice', 'mouses', 'mouse'], ['One foot, two ___.', 'feet', 'foots', 'foot'], ['One child, three ___.', 'children', 'childs', 'child'],
            ['One box, two ___.', 'boxes', 'boxs', 'box'], ['Good night, sleep ___!', 'well', 'good', 'nice'], ['It’s ___. Take your umbrella!', 'raining', 'rain', 'rains'],
            ['I’m hungry. I’d like a ___.', 'sandwich', 'pencil', 'jacket'], ['I’m thirsty. I’d like some ___.', 'water', 'bread', 'shoes'], ['My eyes ___ brown.', 'are', 'is', 'am'],
            ['I ___ happy today.', 'am', 'is', 'are'], ['My dog ___ hungry.', 'is', 'are', 'am'], ['Are you sad? – Yes, I ___.', 'am', 'do', 'have'], ['What’s the ___? – It’s ten o’clock.', 'time', 'clock', 'day'],
            ['School starts ___ eight o’clock.', 'at', 'on', 'in'], ['Can you ___ me, please? – Yes, of course.', 'help', 'helps', 'helping'], ['Please be ___. The baby is sleeping.', 'quiet', 'loud', 'angry'], ['Close the ___, please. It’s cold.', 'door', 'book', 'pen'],
            ['Write your name ___ the paper.', 'on', 'at', 'of'], ['Which ___ do you like? – I like Maths.', 'subject', 'colour', 'animal'], ['Let’s ___ a song.', 'sing', 'sings', 'singing'], ['It’s your ___. Roll the dice!', 'turn', 'hand', 'name'],
            ['Wash your ___ before you eat.', 'hands', 'books', 'shoes'], ['I brush my ___ every evening.', 'teeth', 'tooth', 'eyes'], ['I go to ___ at eight o’clock.', 'bed', 'chair', 'table'], ['My grandma lives ___ Munich.', 'in', 'on', 'to'],
            ['My birthday is ___ May.', 'in', 'on', 'at'], ['How ___ sisters have you got?', 'many', 'much', 'old'], ['Can I have a ___ of tea, please?', 'cup', 'plate', 'fork'], ['She ___ got long hair.', 'has', 'have', 'is'],
            ['My favourite animal is the ___. It’s very tall.', 'giraffe', 'mouse', 'ant'], ['A bird has got two ___.', 'wings', 'wing', 'arms'], ['I’ve got a new bike. ___ is red.', 'It', 'He', 'She'], ['This is Ben. ___ is nine.', 'He', 'She', 'It'],
            ['Come ___! The door is open.', 'in', 'at', 'of'], ['Here is a present ___ you.', 'for', 'at', 'of'], ['We look for eggs at ___.', 'Easter', 'Halloween', 'Christmas'], ['I ___ my bike every day.', 'ride', 'drive', 'rides'],
            ['The cat is ___ the table.', 'under', 'of', 'to'], ['It’s windy. Let’s fly a ___!', 'kite', 'bike', 'ball'], ['What’s the ___ like today? – It’s cloudy.', 'weather', 'clock', 'time'], ['December, January, ___.', 'February', 'March', 'August'],
            ['Ten, ___, twelve.', 'eleven', 'nine', 'twenty'], ['One tooth, two ___.', 'teeth', 'tooths', 'tooth'], ['One sheep, two ___.', 'sheep', 'sheeps', 'ship'], ['One baby, two ___.', 'babies', 'babys', 'baby'],
            ['One man, two ___.', 'men', 'mans', 'man'], ['Nice to ___ you.', 'meet', 'meets', 'meeting'], ['Bye! Have a nice ___!', 'day', 'sorry', 'please'], ['Ready, steady, ___!', 'go', 'no', 'goes'],
        ]).concat(gap([
            ['Don’t be ___! It’s only a mouse.', 'afraid', 'hungry', 'happy'], ['It’s a quarter ___ four.', 'to', 'on', 'at'], ['Excuse ___, where is the shop?', 'me', 'you', 'my'], ['I don’t ___. Can you say it again?', 'understand', 'understands', 'stand'],
            ['Can you ___ that word, please?', 'spell', 'spells', 'spelling'], ['How do you ___ that in English?', 'say', 'says', 'speak'], ['We have got PE ___ Fridays.', 'on', 'in', 'at'], ['Well ___! That’s right.', 'done', 'do', 'does'],
            ['My birthday is ___ the third of May.', 'on', 'in', 'at'], ['How much ___ the shoes?', 'are', 'is', 'am'], ['How much is it? – It’s five ___.', 'pounds', 'pound', 'apples'], ['I’d like two ___ of milk, please.', 'bottles', 'bottle', 'bread'],
            ['Anything ___? – No, thank you.', 'else', 'other', 'all'], ['That’s ___ expensive. I’ve only got five pounds.', 'too', 'to', 'two'], ['I like apples, ___ I don’t like pears.', 'but', 'or', 'because'], ['Would you like milk ___ tea?', 'or', 'but', 'because'],
            ['I ___ got any money.', 'haven’t', 'don’t', 'not'], ['He ___ like fish.', 'doesn’t', 'don’t', 'isn’t'], ['Does she like cheese? – Yes, she ___.', 'does', 'do', 'is'], ['This is my mum. ___ name is Anna.', 'Her', 'His', 'She'],
            ['This is my brother. ___ name is Max.', 'His', 'Her', 'He'], ['Would you like to ___ with us?', 'play', 'plays', 'playing'], ['Sorry, I ___ come. I’m ill.', 'can’t', 'don’t', 'isn’t'], ['Trick or ___!', 'treat', 'sweet', 'three'],
            ['I’m good ___ drawing.', 'at', 'in', 'on'], ['Today is Monday. Tomorrow is ___.', 'Tuesday', 'Thursday', 'Sunday'], ['Today is Friday. Yesterday was ___.', 'Thursday', 'Tuesday', 'Saturday'], ['Spring comes after ___.', 'winter', 'summer', 'autumn'],
            ['One woman, two ___.', 'women', 'womans', 'woman'], ['One knife, two ___.', 'knives', 'knifes', 'knife'], ['Once ___ a time there was a king.', 'upon', 'on', 'up'], ['Ouch! My leg ___.', 'hurts', 'is', 'has'],
            ['I’ve got a cold. I feel ___.', 'ill', 'fun', 'red'], ['Get well ___!', 'soon', 'now', 'good'],
        ]).map((row) => ({ ...row, from: 4 }))),
        source: FROM_PROFILE,
    },
};
