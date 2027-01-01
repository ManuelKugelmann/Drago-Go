// Irregular English verbs, one table for the simple past (from grade 5) and the third form in a sentence (from grade 6).
// A row: word, with -s, with -ing, simple past, third form, a wrong form or two | a sentence for the third form, which is left out there.
// By the grade from which it is asked; how common the verbs are is the game's own order, not from a plan.
import { TOLD_OF } from './irregularTold.js';
import { ALSO_OF, DONE_OF } from './irregularThird.js';

const TABLE = {
    5: `go goes going went gone goed | She has ___ home.
        see sees seeing saw seen seed | I have ___ this film before.
        eat eats eating ate eaten eated | We have ___ all the cake.
        come comes coming came come comed camed | My friends have ___ to help.
        take takes taking took taken taked | Who has ___ my pen?
        give gives giving gave given gived | He has ___ me a present.
        write writes writing wrote written writed | She has ___ a long letter.
        run runs running ran run runned runed | He has ___ five miles today.
        swim swims swimming swam swum swimmed | I have never ___ in the sea.
        buy buys buying bought bought buyed boughted | Mum has ___ a new car.
        make makes making made made maked maden | We have ___ a big cake.
        have has having had had haved hadded | I have ___ a great day.
        do does doing did done doed | Have you ___ your homework?
        say says saying said said sayed sayd | He has ___ sorry.
        know knows knowing knew known knowed | I have ___ her for years.
        find finds finding found found finded fand | They have ___ the key.
        think thinks thinking thought thought thinked thinkt | I have ___ about it a lot.
        sing sings singing sang sung singed | She has ___ this song before.
        drink drinks drinking drank drunk drinked | Who has ___ my juice?
        fly flies flying flew flown flied | Have you ever ___ to Italy?
        sleep sleeps sleeping slept slept sleeped slepped | The baby has ___ all day.
        tell tells telling told told telled tolded | He has ___ us a story.
        meet meets meeting met met meeted meted | Have you ever ___ a star?
        leave leaves leaving left left leaved lefted | The train has just ___.
        bring brings bringing brought brought bringed brang | I have ___ my guitar.
        teach teaches teaching taught taught teached teacht | She has ___ here for years.
        speak speaks speaking spoke spoken speaked | I have ___ to the teacher.
        break breaks breaking broke broken breaked | Someone has ___ the window.
        drive drives driving drove driven drived | Dad has ___ to work.
        sit sits sitting sat sat sitted sitten | We have ___ here all day.
        stand stands standing stood stood standed stooded | He has ___ there for an hour.
        catch catches catching caught caught catched caughted | The cat has ___ a mouse.
        fall falls falling fell fallen falled | A tree has ___ on the road.
        wear wears wearing wore worn weared | I have never ___ this hat.
        feel feels feeling felt felt feeled feelt | I have never ___ better.
        begin begins beginning began begun beginned | The film has just ___.
        build builds building built built builded builden | They have ___ a new bridge.
        choose chooses choosing chose chosen choosed | Have you ___ a colour?
        draw draws drawing drew drawn drawed | She has ___ a horse.
        forget forgets forgetting forgot forgotten forgetted | I have ___ her name.
        grow grows growing grew grown growed | You have ___ so much!
        keep keeps keeping kept kept keeped kepped | He has ___ his promise.
        lose loses losing lost lost losed losted | I have ___ my keys.
        ride rides riding rode ridden rided | Have you ever ___ a horse?
        send sends sending sent sent sended sented | I have ___ you a card.
        spend spends spending spent spent spended spented | We have ___ all our money.
        throw throws throwing threw thrown throwed | He has ___ the ball away.
        win wins winning won won winned wan | We have ___ the match!
        understand understands understanding understood understood understanded understanden | Have you ___ the question?
        hold holds holding held held holded holden | I have never ___ a snake.
        sell sells selling sold sold selled solded | They have ___ their house.`,
    6: `get gets getting got got getted gat | It has ___ very cold.
        read reads reading read read readed red | Have you ___ this book?
        put puts putting put put putted putten | Where have you ___ my bag?
        cut cuts cutting cut cut cutted cutten | I have ___ my finger.
        hit hits hitting hit hit hitted hitten | The ball has ___ the wall.
        hurt hurts hurting hurt hurt hurted hurten | I have ___ my knee.
        let lets letting let let letted letten | Mum has ___ us stay up.
        pay pays paying paid paid payed payd | Have you ___ the bill?
        hear hears hearing heard heard heared hearded | Have you ___ the news?
        become becomes becoming became become becomed becamed | She has ___ a doctor.
        hide hides hiding hid hidden hided | Where have you ___ my shoe?`,
    7: `ring rings ringing rang rung rangen | The phone has ___ twice.
        lend lends lending lent lent lended lented | He has ___ me his bike.
        wake wakes waking woke woken woked | The noise has ___ the baby.
        steal steals stealing stole stolen stealed | Someone has ___ my bike.
        shake shakes shaking shook shaken shaked | He has ___ my hand.
        bite bites biting bit bitten bited | The dog has ___ me.
        feed feeds feeding fed fed feeded fedded | Have you ___ the cat?
        fight fights fighting fought fought fighted foughted | They have ___ for hours.
        stick sticks sticking stuck stuck sticked stucked | The stamp has ___ to my hand.
        blow blows blowing blew blown blowed | The wind has ___ it away.`,
    8: `mean means meaning meant meant meaned meanted | I have never ___ to hurt you.
        lay lays laying laid laid layed laied | She has ___ the table.
        rise rises rising rose risen rised | The sun has ___.
        tear tears tearing tore torn tored | I have ___ my jeans.
        freeze freezes freezing froze frozen freezed | The lake has ___.
        lead leads leading led led leaded ledden | The path has ___ us home.
        swing swings swinging swung swung swinged swang | The door has ___ open.
        dig digs digging dug dug digged dugged | The dog has ___ a hole.
        deal deals dealing dealt dealt dealed dealted | I have ___ with it.
        forgive forgives forgiving forgave forgiven forgived | She has ___ me.`,
    9: `swear swears swearing swore sworn sweared | He has ___ to help.
        flee flees fleeing fled fled fleed fledded | They have ___ the city.
        seek seeks seeking sought sought seeked soughted | We have ___ help.
        spread spreads spreading spread spread spreaded spred | The news has ___ fast.`,
    10: `overcome overcomes overcoming overcame overcome overcomed overcamed | She has ___ her fear.
        withdraw withdraws withdrawing withdrew withdrawn withdrawed | They have ___ the offer.
        mislead misleads misleading misled misled misleaded misledded | The ad has ___ many people.`,
    11: `undergo undergoes undergoing underwent undergone undergoed | It has ___ many changes.
        arise arises arising arose arisen arised | A new problem has ___.
        foresee foresees foreseeing foresaw foreseen foreseed | Nobody has ___ this.
        withstand withstands withstanding withstood withstood withstanded withstooded | It has ___ the storm.`
};

const PARTICIPLE_FROM = 6, DONE_FROM = 9, YEARS = 5; // a verb is asked for so many more grades
const lastOf = (from) => Math.min(from + YEARS, 13);

/** What the third form is like: which rule explains it (data/tasks/rules.js). */
const ruleOf = (word, past, third) => (third !== past ? (third === word ? 'verbBack' : 'verbOwn') : third === word ? 'verbStill' : 'verbSame');

const VERBS = Object.entries(TABLE).flatMap(([from, rows]) => rows.split('\n').map((row) => {
    const [forms, sentence] = row.split('|').map((part) => part.trim()), [word, withS, withIng, past, third, ...wrong] = forms.split(' ');
    return { from: Number(from), word, withS, withIng, past, third, wrong, sentence: `${sentence} (${word})`, series: `${word}, ${past}, ${third}` };
}));

// A past with an ending too many, as learners say it. Beside the other wrong forms only the past has its own vowel, and could be told by that alone. None of them is a word (sawed and founded are).
const OVERDONE = new Map('go wented, eat ated, come camed, take tooked, give gaved, write wroted, run ranned, know knewed, think thoughted, tell tolded, bring broughted, teach taughted, stand stooded, catch caughted, grow grewed, throw threwed, win wonned, understand understooded, sell solded, get gotted, become becamed, shake shooked, blow blewed, forgive forgaved, overcome overcamed, withdraw withdrewed, withstand withstooded, keep kepted, sleep slepted, sit satted, hold helded, fly flewed, buy boughted'.split(', ').map((pair) => pair.split(' ')));

export const IRREGULAR_PASTS = VERBS.map(({ from, word, past, third, wrong, series }) => ({ from, to: lastOf(from), word, forms: [past, wrong[0], OVERDONE.get(word) ?? wrong[1] ?? third], series }));

// The other way round: which verb a past belongs to. Not where the past looks like a verb itself (read, cut); beside it stand the verbs of the same classes that look most like it.
const looksLike = (past, verb) => [...new Set(verb)].filter((letter) => past.includes(letter)).length + (verb[0] === past[0] ? 2 : 0);
const BACK = VERBS.filter(({ past }) => !VERBS.some(({ word }) => word === past) && VERBS.filter((one) => one.past === past).length === 1).map(({ from, word, past, series }) => {
    const near = VERBS.filter((one) => one.from <= from && one.word !== word).map((one) => [looksLike(past, one.word), one.word]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, verb]) => verb);
    return { from, to: lastOf(from), word: past, forms: [word, near[0], near[1]], more: near.slice(2), series };
});
export const IRREGULAR_BACK = BACK.map(({ more, ...item }) => ({
    ...item, asks: 'Zu welchem Verb gehört „{word}“?', hint: 'Gestern und heute: Yesterday I {word}, today I …', why: '„{word}“ kommt von „{answer}“. Merk dir die Reihe: {series}.', set: 'back',
}));

// In a sentence: beside the past stand the third form and the verb itself, or a wrong form where these are no others.
export const IRREGULAR_TOLD = VERBS.map(({ from, word, past, third, wrong, withS, series }) => ({
    from, to: lastOf(from), word, text: `${TOLD_OF.get(word)} (${word})`, forms: [past, ...[...new Set([...(OVERDONE.has(word) ? [OVERDONE.get(word)] : []), third, word, ...wrong, withS])].filter((form) => form !== past).slice(0, 2)], series, set: 'told',
    asks: 'Welches Wort passt?  {text}', hint: 'Es ist schon vorbei. Sprich die Reihe: {begins}, …, …', why: '„{full}“ Merk dir die Reihe: {series}.',
}));

// Their simple past is heard as the third form, too, above all in America: it is never offered as a wrong one. With one more wrong form.
const PAST_TOO = { drink: 'dranken', forget: 'forgotted', hide: 'hidded', bite: 'bitted', wake: 'wokened' };
const inGap = (sentence, word) => `${sentence} (${word})`;
export const PARTICIPLES = VERBS.flatMap(({ from: first, word, past, third, wrong, sentence, series }) => {
    const from = Math.max(first, PARTICIPLE_FROM), forms = [third, ...(past === third ? wrong : [PAST_TOO[word] ? word : past, wrong[0]])], had = { from, to: lastOf(from), forms, series, rule: ruleOf(word, past, third) };
    return [
        { ...had, text: sentence }, { ...had, text: inGap(ALSO_OF.get(word), word) },
        // something is done to it: all verbs of the lower classes come once more here
        ...(DONE_OF.has(word) ? [{ from: Math.max(from, DONE_FROM), text: inGap(DONE_OF.get(word), word), forms, series, rule: 'verbDone', hint: 'Hier wird etwas getan. Nach be steht die dritte Form.' }] : [])
    ];
});

/** The fourth and fifth answers (data/tasks/more.js). */
export const MORE_PASTS = new Map([...VERBS.map(({ word, withS, withIng }) => [word, [withS, withIng]]), ...BACK.map(({ word, more }) => [word, more])]);
export const MORE_PARTICIPLES = new Map(VERBS.flatMap(({ word, third, withS, withIng, sentence }) => [
    ...[sentence, inGap(ALSO_OF.get(word), word)].map((text) => [text, [third === word || PAST_TOO[word] ? withS : word, withIng]]),
    ...(DONE_OF.has(word) ? [[inGap(DONE_OF.get(word), word), third === word ? [withS, withIng] : [PAST_TOO[word] ?? word, withS]]] : []) // no form with -ing where it can be helped: rice is growing in warm countries, too
]));
