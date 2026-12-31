// "Drachengeschichten" screen: an open book. The child reads a page, aloud to the dragon if it likes, then the page asks for what stands in it: the answer is
// tapped under the text, or the sentence itself in the text. Where it stands is marked afterwards, whether the answer was right or not.
import './story.css';
import { artUrl } from '../../art.js';
import { calm } from '../../calm.js';
import { READING } from '../../data/reading.js';
import { earnStars } from '../../garden/earn.js';
import { lights } from '../../kit/lights.js';
import { reply } from '../../kit/reply.js';
import { again, arrive, fly, gather, hop, right as cheer } from '../../motion.js';
import { pause, READ_MISSED, READ_RIGHT } from '../../pause.js';
import { canListen, startListening } from '../../voice/listen.js';
import { countWords, createFollower } from '../../voice/follow.js';
import { bonusOf, listenTo } from '../../voice/reading.js';
import { answered } from '../counted.js';
import { tapOn } from '../hand.js';
import { paintingFor } from '../place.js';
import { EACH, isRight, isWon, newRound } from './rules.js';

const TONGUE = { german: 'de', english: 'en', italian: 'it' };
const SIZES = [24, 14]; // px of the writing: a short page is written large, a long one smaller, down to the smallest a child reads well
const VIEW_LEAST = 64; // px: a smaller picture over the text is none
const FOR_VIEW = [0.84, 17]; // so small, of its largest size, the writing gets to leave room for the picture, and never smaller than so many px
const ROOMY = 440; // px of width: a page of a tablet, written larger
const FINISHED = 700; // ms a page stays after its last answer

/** What the dragon says to a page read aloud: always about something that was fine. */
function praise(heard) {
    if (!heard.whole) return 'Ich höre dir gern zu. Lies ruhig etwas lauter!';
    if (heard.lively && heard.fluent) return 'Du liest so lebendig, ich sehe alles vor mir!';
    if (heard.lively) return 'Deine Stimme malt richtige Bilder!';
    if (heard.fluent) return 'Wie flüssig du liest!';
    return heard.breath ? 'Schöne Pausen! So kann ich gut folgen.' : 'Danke! Das habe ich gern gehört.';
}

export function start(stage, { friend, grade, random, fresh, say, glad, nod, finish, teach, memory }) {
    const story = newRound({ subject: friend.subject, grade, random, fresh }), many = story.pages.length * EACH;
    const book = document.createElement('div'), way = lights(many);
    book.className = 'story';
    stage.append(book);
    let right = 0, asked = 0, ear = null, locked = false;

    const plank = (text, name, act) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = name;
        button.textContent = text;
        button.addEventListener('click', act);
        return button;
    };
    const part = (name, ...inside) => { const node = document.createElement('div'); node.className = name; node.append(...inside); return node; };

    /** A page of the book: its picture, its text, and under it one field that first holds the buttons and then the questions. */
    function pageOf(page, number) {
        const text = document.createElement('p'), title = document.createElement('h3'), view = part('story-view');
        // the picture lies across the page: it shows the wide painting of the place, unless the story points at a spot in the upright one
        const place = [story.place].flat()[number] ?? story.place, { art, near } = story.at === undefined ? paintingFor(place, 2, 1) : { art: place, near: null };
        view.style.background = [near, art].filter(Boolean).map((name) => `${artUrl(name)} 50% ${[story.at].flat()[number] ?? story.at ?? 50}% / cover no-repeat`).join();
        view.dataset.sky = story.sky?.[number] ?? '';
        title.textContent = story.title;
        text.className = 'story-text';
        text.lang = TONGUE[story.subject];
        text.append(...page.say.flatMap((words, i) => { const one = document.createElement('span'); one.append(...words.split(' ').flatMap((word, k) => { const node = document.createElement('i'); node.textContent = word; return k ? [' ', node] : [node]; })); return i ? [' ', one] : [one]; }));
        const sentences = [...text.children];
        const questions = page.asks.map((ask) => {
            const words = document.createElement('p'), answers = part('story-answers'), node = part('story-field', words, answers), one = { ...ask, node, answers };
            words.className = 'story-question';
            words.textContent = ask.ask;
            if (!ask.tap) answers.append(...ask.answers.map((answer) => plank(answer, 'story-answer', (event) => settle(one, answer, event.currentTarget))));
            node.inert = true;
            return one;
        });
        const begin = part('story-field story-begin open'), wave = part('story-wave', ...Array.from({ length: 7 }, () => document.createElement('i')));
        const node = part('story-page', part('story-read', view, title, text), part('story-asks', begin, ...questions.map((one) => one.node)));
        const read = plank('Gelesen', 'act', () => ask(0)), aloud = plank('Ich lese vor', 'act secondary', listen);
        begin.append(wave, read);
        if (canListen() && !memory.deaf) begin.append(aloud);
        for (const answer of [read, aloud]) reply(answer);
        return { ...page, number, node, text, sentences, questions, begin, read, aloud, wave };
    }

    let open = null; // the page that is open
    function turn(number) {
        const before = open;
        open = pageOf(story.pages[number], number);
        way.now(number * EACH);
        open.node.querySelector('.story-read').append(way.node);
        if (before) before.node.replaceWith(open.node); else book.append(open.node);
        fit();
        if (before && !calm()) leaf(before.node);
        say(!open.aloud.isConnected ? 'Lies die Seite. Ich bin gespannt!' : number ? 'Und wie geht es weiter?' : 'Liest du mir vor?');
        teach.steps(() => [
            { on: open.text, line: 'Lies die Seite in Ruhe.' },
            { on: open.read, line: 'Fertig? Dann tippe auf „Gelesen“.', way: tapOn(open.read) },
        ]);
    }

    /** The old page goes over to the left, as a leaf of the book does. */
    function leaf(node) {
        const sheet = part('story-leaf', node);
        sheet.inert = true;
        sheet.setAttribute('aria-hidden', 'true');
        book.append(sheet);
        sheet.addEventListener('animationend', () => sheet.remove(), { once: true });
        setTimeout(() => sheet.remove(), 900);
    }

    /** As large as the page allows; the writing gets a little smaller for the picture, the picture gives way before it gets small. */
    function fit() {
        if (!open) return;
        const read = open.node.querySelector('.story-read'), text = open.text, over = () => read.scrollHeight > read.clientHeight + 1 || text.scrollHeight > text.clientHeight + 1, hidden = () => over() || read.firstChild.clientHeight < VIEW_LEAST;
        const largest = Math.min(SIZES[0], 15 + Math.max(0, 260 - open.say.join(' ').length) / 14 + (grade <= 4 ? 4 : 3)) * (read.clientWidth > ROOMY ? 1.25 : 1);
        let size = largest;
        read.classList.remove('story-blind');
        open.node.classList.remove('story-tight');
        const write = () => { text.style.fontSize = `${size}px`; };
        write();
        while ((over() && size > SIZES[1] + 3) || (hidden() && size > Math.max(largest * FOR_VIEW[0], FOR_VIEW[1]))) { size -= 0.5; write(); }
        if (hidden()) {
            read.classList.add('story-blind');
            size = largest;
            write();
            const asks = read.nextElementSibling;
            while (asks.scrollHeight > asks.clientHeight + 1 && fewer());
            while (over() && (size > SIZES[1] || fewer())) { size = Math.max(SIZES[1], size - 0.5); write(); }
            open.node.classList.toggle('story-tight', over());
        }
    }

    /** On a very small window the text comes first: the tallest question gives up a wrong answer. */
    function fewer() {
        const long = open.questions.filter((one) => one.answers.children.length > 2).sort((a, b) => b.node.offsetHeight - a.node.offsetHeight)[0];
        if (!long || !open.begin.classList.contains('open')) return false; // never while they are asked
        [...long.answers.children].findLast((one) => one.textContent !== long.right).remove();
        return true;
    }

    /** What has been read takes on colour with the voice, syllable by syllable. -> hear(measure) */
    function tint(page) {
        const words = [...page.text.querySelectorAll('i')], counted = countWords(words.map((word) => word.textContent), story.subject), follower = createFollower(counted);
        let shown = 0;
        return (measure) => {
            const at = follower.hear(measure);
            if (at === shown) return;
            for (const [i, { from, many }] of counted.entries()) if (from < at && from + many > shown - 1) words[i].style.setProperty('--read', `${Math.round(Math.min(1, (at - from) / many) * 100)}%`);
            shown = at;
        };
    }

    async function listen() {
        const page = open, hear = tint(page);
        page.aloud.disabled = true;
        try {
            ear = await startListening((loud, measure) => { page.wave.style.setProperty('--loud', loud.toFixed(2)); if (measure) hear(measure); });
        } catch { // no microphone, or the answer was no: it is read without
            memory.deaf = true;
            page.aloud.remove();
            say('Dann lies leise für dich. Ich warte.');
            return;
        }
        if (page !== open || !book.isConnected) { ear.stop(); ear = null; return; } // turned over or closed meanwhile
        page.begin.classList.add('story-listening');
        page.text.classList.add('story-voice');
        page.aloud.remove();
        page.read.textContent = 'Fertig';
        say('Ich bin ganz Ohr.');
    }
    function heardOut() {
        const measures = ear.stop(), heard = listenTo(measures, { text: open.say.join(' '), subject: story.subject, grade }), bonus = bonusOf(heard);
        ear = null;
        open.begin.classList.remove('story-listening');
        open.text.classList.remove('story-voice');
        if (bonus) {
            glad();
            gather(document.querySelector('.game-say'), { stars: bonus });
            earnStars('read').catch(() => {});
            if (heard.lively) earnStars('lively').catch(() => {});
        }
        return praise(heard);
    }

    function ask(number) {
        const line = ear ? heardOut() : null, question = open.questions[number];
        locked = false;
        way.now(asked);
        for (const one of [{ node: open.begin }, ...open.questions]) { one.node.classList.toggle('open', one === question); one.node.inert = one !== question; }
        open.sentences.forEach((one) => { one.className = ''; });
        open.text.classList.toggle('story-choose', Boolean(question.tap));
        if (question.tap) {
            open.sentences.forEach((one, i) => {
                Object.assign(one, { tabIndex: 0, role: 'button', onclick: () => settle(question, i, one), onkeydown: (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); one.click(); } } });
            });
        } else arrive([...question.answers.children]);
        say(line ?? (question.tap ? 'Such den Satz auf der Seite!' : 'Weißt du es?'));
        teach.steps(() => [question.tap
            ? { on: open.text, line: 'Tippe den Satz auf der Seite an, in dem die Antwort steht.', way: tapOn(...open.sentences) } // one of them
            : { on: question.answers, line: 'Tippe die Antwort an, die stimmt.', way: tapOn(...question.answers.children) }]);
    }

    function settle(question, answer, thing) {
        if (locked) return;
        locked = true;
        teach.done();
        const good = isRight(question, answer), number = open.questions.indexOf(question);
        right += good ? 1 : 0;
        if (good) answered(`${story.subject}:${READING}`, true); // a miss is not told: no dragon asks tasks of that chapter
        way.set(asked, good ? 'lit' : 'low');
        open.text.classList.remove('story-choose');
        for (const one of open.sentences) { one.onclick = one.onkeydown = null; one.removeAttribute('role'); one.removeAttribute('tabindex'); }
        for (const place of question.proof) open.sentences[place].classList.add('story-proof');
        const proof = open.sentences[question.proof[0]]; // on a page that is longer than its place it may be out of sight
        open.text.scrollTo({ top: proof.offsetTop - open.text.offsetTop - 6, behavior: calm() ? 'auto' : 'smooth' });
        if (!question.tap) {
            const home = [...question.answers.children].find((one) => one.textContent === question.right);
            question.node.classList.add('settled');
            home.classList.add('right');
            if (!good) hop(home, { delay: 250 });
        }
        if (good) { cheer(thing); fly(thing, way.lamp(asked)); nod(); } else again(thing);
        say(good ? 'Genau!' : 'Schau, hier steht es.');
        asked += 1;
        pause(book, good ? READ_RIGHT : READ_MISSED, () => {
            if (number + 1 < open.questions.length) return ask(number + 1);
            if (open.number + 1 < story.pages.length) return turn(open.number + 1);
            const won = isWon(right);
            setTimeout(() => finish(won, won ? `Das war eine schöne Geschichte! ${friend.name} freut sich.` : `${right} von ${many} gewusst. Lesen wir noch eine?`), calm() ? 0 : FINISHED);
        });
    }

    const sizes = new ResizeObserver(fit);
    sizes.observe(book);
    // the shell empties the stage when the game is closed: a microphone that is still on goes off
    const watch = new MutationObserver(() => { if (!book.isConnected) { ear?.stop(); ear = null; watch.disconnect(); sizes.disconnect(); } });
    watch.observe(document.body, { childList: true, subtree: true });
    turn(0);
}
