// Today's goals: three lanterns on a string over the evening hill, and the child's own dragons below them. A lantern glows
// the brighter the nearer its goal is, the little lights below it are the steps, and every day with all goals is a star in the
// sky. A tap on a lantern goes where its goal is reached. It only shows; counting happens in watch.js from app start.
import './quests.css';
import { drawFunkel } from '../adventure/funkel.js';
import { artPath, setArt } from '../art.js';
import { awayId } from '../care/exploring.js';
import { growthOf } from '../care/growth.js';
import { SPECIES } from '../data/dragons.js';
import { AFTERGLOW, LIGHTS } from '../data/light.js';
import { FIRST_DAY, FLAME_TEXT, QUEST_BERRIES, QUEST_TEXT as TEXT } from '../data/quests.js';
import { dragonImage, mountDragon } from '../dragons/canvas.js';
import { playTogether } from '../dragons/together/play.js';
import { on } from '../events.js';
import { detail } from '../fidelity.js';
import { starsFor } from '../garden/stars.js';
import { homeCards } from '../home/view.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { sayTo } from '../storage/players.js';
import { load } from '../storage/storage.js';
import { appear, pictures } from '../kit/appear.js';
import { lights } from '../kit/lights.js';
import { hangLantern } from './lantern.js';
import { dayOf, glowOf, lightsOf, starsAt } from './rules.js';
import { createFlame } from './flame-view.js';
import { flame, questKeeper } from './watch.js';

const LIGHT_UP = [500, 450]; // ms until the first lantern takes its light, and from one to the next
const COMPANY = 3; // so many dragons come along
const COMPANY_GAP = [45, 45, 83, 83]; // ms from picture to picture at each step of detail: three live dragons at once, and small ones
const FUNKEL = 96, SHADOW = 96; // px of Funkel's picture, and of the dragon in a lantern

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

/** What is seen in a lantern. friends: the child's dragons. */
function pictureOf({ picture }, friends) {
    if (picture !== 'dragon') return Object.assign(new Image(), { src: artPath(picture), alt: '' });
    const strangers = SPECIES.filter(({ id }) => !friends.some((friend) => friend.species === id)), { id, category } = (strangers.length ? strangers : SPECIES)[dayOf(Date.now()) % (strangers.length || SPECIES.length)];
    const shadow = dragonImage({ species: id, category, seed: 1 }, SHADOW, { compact: true });
    shadow.classList.add('quests-shadow');
    shadow.style.width = shadow.style.height = ''; // as large as its lantern
    return shadow;
}

/** A goal's lantern, still dark. -> { node, show(goal) } */
function lantern(goal, which, friends) {
    const node = element('button', 'quests-lantern');
    node.type = 'button';
    node.dataset.goal = goal.id;
    node.innerHTML = `<span class="quests-paper"><span class="quests-glow"></span></span><span class="quests-tag"></span>`;
    hangLantern(node.firstElementChild, which);
    const way = lights(lightsOf(goal).many);
    node.append(way.node);
    const picture = pictureOf(goal, friends);
    picture.addEventListener('error', () => picture.remove(), { once: true }); // the words say it, too
    node.querySelector('.quests-paper').append(picture);
    node.querySelector('.quests-tag').textContent = goal.text;
    return {
        node,
        show(now) {
            const { many, lit } = lightsOf(now);
            way.all(Array.from({ length: many }, (_, n) => (n < lit ? 'lit' : '')));
            node.style.setProperty('--light', glowOf(now));
            node.classList.toggle('quests-done', now.done);
            node.setAttribute('aria-label', `${goal.text.replaceAll('\u00ad', '')}: ${now.done ? 'Geschafft!' : `${now.count} von ${now.target}`}`);
        },
    };
}

const EVENING = [0.62, 0.62, 0.8, 0.3]; // the light on the painted hill: what stands on it is seen in it (quests.css: .quests-dragon)

/** The dragons that are at home, a few of them; without any there is Funkel, the little star. -> { node, stop(), cheer(), any: is there one? } */
async function company() {
    const node = element('div', 'quests-company'), lives = [], mates = [];
    let game = null;
    const [friends, records, book, gone] = await Promise.all([load('friends', []), load('care', {}), load('growth', {}), awayId().catch(() => null)]);
    const here = homeCards(friends, records, Date.now()).filter(({ friend }) => friend.id !== gone).slice(0, COMPANY);
    return {
        node,
        any: here.length > 0,
        /** Only once it lies on the page: a dragon is painted as large as its place. */
        start() {
            for (const [index, { friend, mood }] of here.entries()) {
                const stand = element('div', 'quests-dragon');
                node.append(stand);
                try {
                    const { growth } = growthOf(book[friend.id]), sick = mood === 'sick', pose = index === 1 ? 'sit' : 'stand', facing = index === here.length - 1 && index > 0 ? 'left' : 'right';
                    const live = mountDragon(stand, friend, { growth, mood: sick ? 'tired' : 'happy', pose, facing, ground: true, gap: COMPANY_GAP[detail('scene')], place: { name: 'start', much: LIGHTS.dusk.thrown } });
                    lives.push(live);
                    if (!sick) mates.push({ live, node: stand, friend, growth, facing, pose });
                } catch (error) { console.warn(error); }
            }
            if (here.length) { game = playTogether(() => mates); return; }
            const funkel = Object.assign(element('canvas', 'quests-funkel'), { width: FUNKEL * 2, height: FUNKEL * 2 });
            drawFunkel(funkel.getContext('2d'), FUNKEL, FUNKEL, FUNKEL * 0.48);
            node.append(funkel);
        },
        cheer: () => lives.forEach((live) => live.action('happy')),
        stop: () => { game?.stop(); lives.splice(0).forEach((live) => live.destroy()); },
    };
}

/** Opens the evening hill over the current screen. Resolves when the child leaves: 'map' if it wants to go out for a goal, else null. */
export function openQuests() {
    return new Promise((done) => {
        const screen = element('div', 'quests');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'quests-title');
        setArt(screen, 'start-dusk');
        const header = element('header', 'quests-header top-signs'), title = element('h2', 'hanging-sign', TEXT.title), close = element('button', 'quests-close secondary', 'Zurück');
        title.id = 'quests-title';
        close.type = 'button';
        header.append(title, close);
        asSignpost(close);
        lightSigns(header, 'night'); // it is evening there at every hour
        hangLights(screen, { dragon: AFTERGLOW });
        const sky = element('div', 'quests-sky'), string = element('div', 'quests-string'), camp = element('div', 'quests-camp'), says = element('p', 'quests-says');
        sky.setAttribute('aria-hidden', 'true');
        says.setAttribute('role', 'status');
        string.innerHTML = '<svg class="quests-rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 1 Q50 27 102 1"/></svg>';
        camp.append(says);
        screen.append(sky, header, string, camp);
        appear(screen, pictures(['start-dusk']));

        const hearth = element('button', 'quests-hearth'), fire = createFlame(Math.round(Math.max(72, Math.min(132, window.innerHeight * 0.15))), { light: EVENING });
        let burns = null;
        hearth.type = 'button';
        hearth.append(fire.node);
        hearth.addEventListener('click', (event) => {
            event.stopPropagation(); // the place itself says its own lines
            const { days, ice, today } = burns ?? {};
            says.textContent = !days ? FLAME_TEXT.none : ice ? FLAME_TEXT.frozen(ice) : today ? FLAME_TEXT.days(days) : FLAME_TEXT.waits(days);
        });

        let lanterns = [], goals = [], friends = null, open = true;
        const after = (ms, work) => setTimeout(() => { if (open) work(); }, ms);
        const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        function leave(to) {
            open = false;
            stop();
            fire.stop();
            friends?.stop();
            screen.remove();
            done(to);
        }
        function tapped(goal) {
            if (goal.done) { says.textContent = TEXT.done; return friends?.cheer(); }
            leave(goal.at === 'map' ? 'map' : null);
        }
        async function show() {
            const [view, own, burning] = await Promise.all([questKeeper.view(), load('friends', []), flame()]);
            if (!open) return;
            fire.show(burns = burning);
            camp.style.setProperty('--fire', burns.size && !burns.ice ? (0.4 + burns.size / 10).toFixed(2) : 0); // so far its light reaches
            hearth.setAttribute('aria-label', `${FLAME_TEXT.name}: ${burning.days}`);
            const first = !lanterns.length;
            goals = view.goals;
            if (first) {
                lanterns = goals.map((goal, index) => lantern(goal, index, own));
                lanterns.forEach(({ node, show: light }, index) => {
                    light({ ...goals[index], count: 0, done: false });
                    node.addEventListener('click', () => tapped(goals[index]));
                    string.append(node);
                });
            }
            // they take their light one after the other
            lanterns.forEach((one, index) => {
                const light = () => { one.show(goals[index]); if (goals[index].done && index === lanterns.length - 1) friends?.cheer(); };
                if (first && !calm) after(LIGHT_UP[0] + index * LIGHT_UP[1], light); else light();
            });
            sky.replaceChildren(...starsAt(view.fullDays).map(({ x, y, size }) => {
                const star = element('i', '');
                star.style.cssText = `left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%;--size:${size}`;
                return star;
            }));
            const lines = view.full ? [TEXT.full] : view.first ? [sayTo(FIRST_DAY.welcome)] : [TEXT.gives(starsFor('quest'), QUEST_BERRIES), TEXT.more];
            if (view.fullDays > 0) lines.push(TEXT.nights(view.fullDays));
            let line = 0;
            says.textContent = lines[0];
            camp.onclick = () => { says.textContent = lines[line = (line + 1) % lines.length]; friends?.cheer(); };
        }
        const stop = on('quests:changed', () => show().catch((error) => console.warn(error)));
        close.addEventListener('click', () => leave(null));
        document.body.append(screen);
        camp.append(hearth);
        fire.start();
        show().catch((error) => console.warn(error));
        company().then((here) => {
            if (!open) return;
            friends = here;
            hearth.before(here.node);
            here.start();
        }).catch((error) => console.warn(error));
    });
}
