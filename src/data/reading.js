// The chapter "Texte verstehen" of the exercise book: how one finds in a text what is asked. No dragon asks tasks of it; its lamps light up with the right answers
// in the stories (games/story/), and "Üben" opens one of them. All texts are ours: two sentences, 60 letters at most, so they stand at the head of the page.
import { OLDER_FROM } from './natureLessons.js';

export const READING = 'reading', READING_NAME = 'Texte verstehen';
/** From which class on a language has stories for it (games/games.js, data/stories.js). */
export const READING_FROM = { german: 1, english: 3, italian: 3 };

const FIRST = ['Lies erst den ganzen Text. Dann lies die Frage.', 'Such den Satz, in dem die Antwort steckt. Lies ihn noch einmal.'];
/** What stands on the page of the chapter; a step has 120 letters at most. german: up to class 4, older: German after that */
export const READING_STEPS = {
    german: [...FIRST, 'Kleine Wörter wie „er“, „sie“ und „es“ stehen für etwas davor. Setz es ein, dann wird der Satz klar.'],
    english: [...FIRST, 'Kleine Wörter wie „he“, „she“ und „it“ stehen für etwas davor. Setz es ein, dann wird der Satz klar.'],
    italian: [...FIRST, 'Oft fehlt die Person: „Dorme“ heißt „er schläft“ oder „sie schläft“. Wer es ist, steht im Satz davor.'],
    older: ['Lies erst den ganzen Text. Dann lies die Frage und such die Stelle, die dazu passt.', 'Manches steht nicht da. Achte darauf, was jemand tut: Daran merkst du, was er fühlt oder meint.', 'Prüf am Ende: Welcher Satz beweist deine Antwort?'],
};

/** at: in which sentence it stands; seeks: what to look for; word, means: the small word in the second sentence and what it stands for;
    verb: Italian leaves the small word out, so the verb is asked for the one who does it. */
export const FOUND = {
    german: [
        { text: 'Mia sucht ihren Hut. Er hängt am Apfelbaum.', ask: 'Wo ist der Hut?', at: 'zweiten', seeks: 'ein Ort steht', word: 'Er', means: 'der Hut', others: ['Mia', 'der Baum'], answer: 'am Apfelbaum', wrong: ['auf Mias Kopf', 'im Schrank'] },
        { text: 'Oma backt Kuchen. Sie nimmt drei Eier dazu.', ask: 'Wie viele Eier braucht Oma?', at: 'zweiten', seeks: 'eine Zahl steht', word: 'Sie', means: 'Oma', others: ['der Kuchen', 'das Ei'], answer: 'drei', wrong: ['eins', 'sechs'] },
        { text: 'Lena hat ein Kaninchen. Es frisst gern Löwenzahn.', ask: 'Was frisst das Kaninchen?', at: 'zweiten', seeks: 'etwas zum Fressen steht', word: 'Es', means: 'das Kaninchen', others: ['Lena', 'der Löwenzahn'], answer: 'Löwenzahn', wrong: ['Kuchen', 'Fisch'] },
        { text: 'Die Katze liegt im Korb. Er steht am Ofen.', ask: 'Wo steht der Korb?', at: 'zweiten', seeks: 'der Ort des Korbs steht', word: 'Er', means: 'der Korb', others: ['die Katze', 'der Ofen'], answer: 'am Ofen', wrong: ['im Garten', 'unter dem Bett'] },
        { text: 'Am Montag war Ben krank. Heute lacht er wieder.', ask: 'Wann war Ben krank?', at: 'ersten', seeks: 'der Tag dazu steht', word: 'er', means: 'Ben', others: ['der Montag', 'der Arzt'], answer: 'am Montag', wrong: ['heute', 'am Freitag'] },
        { text: 'Opa pflanzt einen Baum. Er ist noch ganz klein.', ask: 'Was pflanzt Opa?', at: 'ersten', seeks: 'steht, was Opa tut', word: 'Er', means: 'der Baum', others: ['Opa', 'der Garten'], answer: 'einen Baum', wrong: ['eine Blume', 'einen Busch'] },
    ],
    english: [
        { text: 'Tom has a dog. It sleeps under his bed.', ask: 'Where does the dog sleep?', at: 'zweiten', seeks: 'ein Ort steht', word: 'It', means: 'the dog', others: ['Tom', 'the bed'], answer: 'under the bed', wrong: ['in the garden', 'on the sofa'] },
        { text: 'Anna is hungry. She eats two apples.', ask: 'What does Anna eat?', at: 'zweiten', seeks: 'etwas zum Essen steht', word: 'She', means: 'Anna', others: ['the apple', 'her mother'], answer: 'two apples', wrong: ['a banana', 'some bread'] },
        { text: 'My bike is old. It was a present from Grandpa.', ask: 'Who gave me the bike?', at: 'zweiten', seeks: 'jemand etwas schenkt', word: 'It', means: 'the bike', others: ['Grandpa', 'the school'], answer: 'Grandpa', wrong: ['my sister', 'a friend'] },
        { text: 'Ben lost his key. It was in his shoe.', ask: 'Where was the key?', at: 'zweiten', seeks: 'ein Ort steht', word: 'It', means: 'the key', others: ['the shoe', 'Ben'], answer: 'in his shoe', wrong: ['in the door', 'at school'] },
        { text: 'The cat saw a bird. It flew away quickly.', ask: 'What did the bird do?', at: 'zweiten', seeks: 'steht, was der Vogel tut', word: 'It', means: 'the bird', others: ['the cat', 'the tree'], answer: 'It flew away.', wrong: ['It slept.', 'It sang.'] },
        { text: 'On Monday Kim was ill. Today she can play again.', ask: 'When was Kim ill?', at: 'ersten', seeks: 'der Tag dazu steht', word: 'she', means: 'Kim', others: ['Monday', 'her doctor'], answer: 'on Monday', wrong: ['today', 'on Sunday'] },
    ],
    italian: [
        { text: 'Luca ha un gatto. Dorme sotto il letto.', ask: 'Dove dorme il gatto?', at: 'zweiten', seeks: 'ein Ort steht', word: 'Dorme', verb: true, means: 'il gatto', others: ['Luca', 'il letto'], answer: 'sotto il letto', wrong: ['in giardino', 'sul divano'] },
        { text: 'Anna ha fame. Mangia due mele.', ask: 'Che cosa mangia Anna?', at: 'zweiten', seeks: 'etwas zum Essen steht', word: 'Mangia', verb: true, means: 'Anna', others: ['la mela', 'sua madre'], answer: 'due mele', wrong: ['un panino', 'una banana'] },
        { text: 'Marco cerca la chiave. È nella sua scarpa.', ask: 'Dov’è la chiave?', at: 'zweiten', seeks: 'ein Ort steht', word: 'È', verb: true, means: 'la chiave', others: ['Marco', 'la scarpa'], answer: 'nella scarpa', wrong: ['sulla porta', 'a scuola'] },
        { text: 'Sofia compra una torta. La regala alla nonna.', ask: 'Chi riceve la torta?', at: 'zweiten', seeks: 'jemand etwas bekommt', word: 'La', means: 'la torta', others: ['Sofia', 'la nonna'], answer: 'la nonna', wrong: ['Sofia', 'il papà'] },
        { text: 'Lunedì Pietro era malato. Oggi gioca di nuovo.', ask: 'Quando era malato Pietro?', at: 'ersten', seeks: 'der Tag dazu steht', word: 'gioca', verb: true, means: 'Pietro', others: ['lunedì', 'il medico'], answer: 'lunedì', wrong: ['oggi', 'domenica'] },
        { text: 'Il nonno ha una bici. È vecchia ma bella.', ask: 'Com’è la bici?', at: 'zweiten', seeks: 'steht, wie etwas aussieht', word: 'È', verb: true, means: 'la bici', others: ['il nonno', 'la nonna'], answer: 'vecchia ma bella', wrong: ['nuova e rossa', 'piccola e blu'] },
    ],
};

/** German from class 5 on: what does not stand there. does: what one sees; ask: what it tells. */
export const BETWEEN = [
    { text: '„Na toll, Regen!“, rief Ben und warf den Schirm hin.', does: { ask: 'Was tut Ben mit dem Schirm?', answer: 'Er wirft ihn hin.', wrong: ['Er spannt ihn auf.', 'Er verleiht ihn.'] }, ask: 'Wie meint Ben „toll“?', answer: 'spöttisch', wrong: ['begeistert', 'ängstlich'], help: 'Wirft jemand, der sich freut, seinen Schirm hin?', why: 'Er wirft den Schirm hin, also freut er sich nicht. „Toll“ meint hier das Gegenteil.' },
    { text: 'Als die Tür knarrte, hielt Sara den Atem an.', does: { ask: 'Was tut Sara?', answer: 'Sie atmet nicht.', wrong: ['Sie singt.', 'Sie öffnet die Tür.'] }, ask: 'Wie geht es Sara?', answer: 'Sie hat Angst.', wrong: ['Sie ist müde.', 'Sie ist stolz.'], help: 'Wann hältst du selbst den Atem an?', why: 'Wer sich fürchtet, wird ganz still und hält den Atem an.' },
    { text: 'Opa las den Brief zweimal und steckte ihn in die Jacke.', does: { ask: 'Wie oft liest Opa den Brief?', answer: 'zweimal', wrong: ['gar nicht', 'einmal'] }, ask: 'Was bedeutet ihm der Brief?', answer: 'Er ist ihm wichtig.', wrong: ['Er stört ihn.', 'Er ist ihm egal.'], help: 'Was machst du mit einem Brief, den du behalten willst?', why: 'Er liest ihn noch einmal und trägt ihn bei sich. Das tut man nur mit etwas Wichtigem.' },
    { text: 'Das Handy klingelte. Mara drehte es um und aß weiter.', does: { ask: 'Was tut Mara mit dem Handy?', answer: 'Sie dreht es um.', wrong: ['Sie geht ran.', 'Sie lädt es auf.'] }, ask: 'Was will Mara?', answer: 'in Ruhe essen', wrong: ['gleich anrufen', 'das Handy suchen'], help: 'Sie hört das Klingeln. Was macht sie danach weiter?', why: 'Sie hört es, geht aber nicht ran und isst weiter. Sie will nicht gestört werden.' },
    { text: 'Leo gähnte: „Ich bin überhaupt nicht müde.“', does: { ask: 'Was tut Leo beim Reden?', answer: 'Er gähnt.', wrong: ['Er lacht.', 'Er hüpft.'] }, ask: 'Stimmt, was Leo sagt?', answer: 'nein, er ist müde', wrong: ['ja, er ist wach', 'ja, er will lernen'], help: 'Seine Worte sagen das eine. Was sagt das Gähnen?', why: 'Das Gähnen verrät ihn: Was jemand tut, zählt oft mehr als das, was er sagt.' },
    { text: 'Im Flur roch es verbrannt. Papa rannte in die Küche.', does: { ask: 'Wonach riecht es?', answer: 'nach Verbranntem', wrong: ['nach Blumen', 'nach Seife'] }, ask: 'Was ist wohl passiert?', answer: 'Essen brennt an.', wrong: ['Es gibt Eis.', 'Papa kommt zu spät.'], help: 'Der Geruch und die Küche gehören zusammen.', why: 'Es riecht verbrannt, und Papa läuft zum Herd. Da ist wohl etwas auf dem Herd vergessen worden.' },
];

const isOlder = (subject, grade) => subject === 'german' && grade >= OLDER_FROM;
/** The short texts of a class, and what its page says. */
export const readingRows = (subject, grade) => (isOlder(subject, grade) ? BETWEEN : FOUND[subject]);
export const readingSteps = (subject, grade) => READING_STEPS[isOlder(subject, grade) ? 'older' : subject];
