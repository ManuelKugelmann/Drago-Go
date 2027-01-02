// What there is to do today: three lanterns on a string over the evening hill, and the child's own dragons below them. A lantern glows
// the brighter the nearer its goal is, and in its light the drawing under it gets its colours (drawing.js); where that cannot be made
// little lights are the steps. Every day with all goals is a star in the sky. A tap on a lantern goes where its goal is reached. It only shows; counting happens in watch.js from app start.
import './quests.css';
import { artPath, setArt } from '../art.js';
import { eveningWords, sleepinessNow } from '../care/evening.js';
import { awayId } from '../care/exploring.js';
import { growthOf } from '../care/growth.js';
import { helper } from '../greeter.js';
import { SPECIES } from '../data/dragons.js';
import { AFTERGLOW, LIGHTS } from '../data/light.js';
import { CRYSTAL_TEXT, FIRST_DAY, QUEST_TEXT as TEXT } from '../data/quests.js';
import { dragonImage, mountDragon, stillPainted } from '../dragons/canvas.js';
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
import { glanceAt } from '../kit/glances.js';
import { lights } from '../kit/lights.js';
import { mouthIn, speaks } from '../kit/speaks.js';
import { showSleep } from '../kit/zzz.js';
import { drawing } from './drawing.js';
import { hangLantern } from './lantern.js';
import { atTheFire, colourOf, dayOf, glowOf, lightsOf, starsAt } from './rules.js';
import { createCrystal } from './crystal-view.js';
import { learningCrystal, questKeeper } from './watch.js';

const LIGHT_UP = [500, 450]; // ms until the first lantern takes its light, and from one to the next
const COMPANY = 3; // so many dragons come along
const COMPANY_GAP = [45, 45, 83, 83]; // ms from picture to picture at each step of detail: three live dragons at once, and small ones
const SHADOW = 96, STRANGER = 230; // px of the dragon in a lantern, and of the one in a drawing

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

/** A dragon the child has not met, today's one. friends: the child's dragons. */
function stranger(friends, size) {
    const strangers = SPECIES.filter(({ id }) => !friends.some((friend) => friend.species === id)), { id, category } = (strangers.length ? strangers : SPECIES)[dayOf(Date.now()) % (strangers.length || SPECIES.length)];
    return dragonImage({ species: id, category, seed: 1 }, size, { compact: true });
}
/** What is seen in a lantern. */
function pictureOf({ picture }, friends) {
    if (picture !== 'dragon') return Object.assign(new Image(), { src: artPath(picture), alt: '' });
    const shadow = stranger(friends, SHADOW);
    shadow.classList.add('quests-shadow');
    shadow.style.width = shadow.style.height = ''; // as large as its lantern
    return shadow;
}

/** What stands in the goal's drawing: the thing, or the shadow of a dragon nobody knows yet. */
async function thingOf({ picture, page }, friends) {
    if (picture !== 'dragon') { const image = Object.assign(new Image(), { src: artPath(page.thing ?? picture) }); await image.decode(); return image; }
    const dragon = stranger(friends, STRANGER);
    await stillPainted(dragon);
    const shadow = Object.assign(document.createElement('canvas'), { width: dragon.width, height: dragon.height }), ctx = shadow.getContext('2d');
    ctx.drawImage(dragon, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = 'rgb(28 30 34 / 0.78)';
    ctx.fillRect(0, 0, shadow.width, shadow.height);
    return shadow;
}

/** A goal's lantern, still dark, and its drawing without colours. -> { node, ready: once the drawing stands there or cannot, show(goal), stop() } */
function lantern(goal, which, many, friends) {
    const node = element('button', 'quests-lantern');
    node.type = 'button';
    node.dataset.goal = goal.id;
    node.innerHTML = `<span class="quests-paper"><span class="quests-glow"></span></span><span class="quests-tag"></span><small class="quests-way"></small>`;
    hangLantern(node.firstElementChild, which);
    const way = lights(lightsOf(goal).many);
    node.append(way.node);
    const picture = pictureOf(goal, friends);
    picture.addEventListener('error', () => picture.remove(), { once: true }); // the words say it, too
    node.querySelector('.quests-paper').append(picture);
    node.querySelector('.quests-tag').textContent = goal.text;
    const page = drawing(goal.page, thingOf(goal, friends), which, many), count = node.querySelector('.quests-way');
    node.firstElementChild.after(page.node);
    return {
        node,
        ready: page.ready.then(() => node.classList.add('quests-paged'), () => page.node.remove()),
        stop: page.stop,
        show(now, calm) {
            page.show(colourOf(now), calm);
            count.textContent = goal.target > 1 && !now.done ? TEXT.way(now.count, now.target) : '';
            const { many, lit } = lightsOf(now);
            way.all(Array.from({ length: many }, (_, n) => (n < lit ? 'lit' : '')));
            node.style.setProperty('--light', glowOf(now));
            node.classList.toggle('quests-done', now.done);
            node.setAttribute('aria-label', `${goal.text.replaceAll('\u00ad', '')}: ${now.done ? 'Geschafft!' : `${now.count} von ${now.target}`}`);
        },
    };
}

const EVENING = [0.62, 0.62, 0.8, 0.3]; // the light on the painted hill: what stands on it is seen in it (quests.css: .quests-dragon)

/** Who sits at the fire: a few of the dragons that are at home, who sleeps lies there; without any that is up another one is there first (greeter.js). -> { here: [{ friend, growth, mood, late }], allAsleep } */
async function atHome() {
    const [friends, records, book, grade, gone] = await Promise.all([load('friends', []), load('care', {}), load('growth', {}), load('grade', null), awayId().catch(() => null)]);
    const growthNow = ({ id }) => growthOf(book[id]).growth, home = homeCards(friends, records, Date.now()).filter(({ friend }) => friend.id !== gone);
    const { visit, here } = atTheFire(home, (friend) => sleepinessNow(grade, growthNow(friend)), COMPANY), own = here.map((one) => ({ ...one, growth: growthNow(one.friend) }));
    if (!visit) return { here: own, allAsleep: false };
    const visitor = await helper();
    return { here: [{ friend: visitor, growth: visitor.growth, mood: 'happy', late: 'awake' }, ...own], allAsleep: own.length > 0 };
}

/** here: of atHome(). -> { node, start(), sees(things): what they glance at, stop(), cheer() } */
function company(here) {
    const node = element('div', 'quests-company'), lives = [], mates = [];
    let game = null;
    return {
        node,
        /** Only once it lies on the page: a dragon is painted as large as its place. */
        start() {
            for (const [index, { friend, growth, mood, late }] of here.entries()) {
                const stand = element('div', 'quests-dragon');
                node.append(stand);
                try {
                    const asleep = late === 'asleep', well = mood !== 'sick' && late === 'awake', pose = asleep ? 'lie' : index === 1 ? 'sit' : 'stand', facing = index > 0 && (asleep || index === here.length - 1) ? 'left' : 'right'; // who sleeps in the middle too: else the letters over two heads run into each other
                    const live = mountDragon(stand, friend, { growth, mood: asleep ? 'sleepy' : well ? 'happy' : 'tired', pose, facing, look: 'child', ground: true, gap: COMPANY_GAP[detail('scene')], place: { name: 'start', much: LIGHTS.dusk.thrown } });
                    showSleep(stand, asleep, facing === 'left');
                    lives.push(live);
                    if (well) mates.push({ live, node: stand, friend, growth, facing, pose, look: 'child' });
                } catch (error) { console.warn(error); }
            }
            game = playTogether(() => mates);
        },
        sees(things) { for (const { live, node: stand } of mates) glanceAt(live, stand, things); },
        cheer: () => mates.forEach(({ live }) => live.action('happy')),
        stop: () => { game?.stop(); lives.splice(0).forEach((live) => live.destroy()); },
    };
}

/** Opens the evening hill over the current screen. Resolves when the child leaves: 'map' if it wants to go out for a goal, the `go` of one at home (data/quests.js), else null. */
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
        const sky = element('div', 'quests-sky'), string = element('div', 'quests-string'), camp = element('div', 'quests-camp'), bubble = element('p', 'quests-says'), says = element('span', '');
        sky.setAttribute('aria-hidden', 'true');
        bubble.setAttribute('role', 'status');
        bubble.append(says);
        const balloon = speaks(bubble, () => mouthIn(camp.querySelector('.quests-dragon'), bubble));
        string.innerHTML = '<svg class="quests-rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 1 Q50 27 102 1"/></svg>';
        camp.append(bubble);
        screen.append(sky, header, string, camp);
        let hung;
        appear(screen, Promise.all([pictures(['start-dusk']), new Promise((go) => { hung = go; })]));

        const hearth = element('button', 'quests-hearth'), crystal = createCrystal(Math.round(Math.max(72, Math.min(132, window.innerHeight * 0.15))), { light: EVENING });
        let grown = null;
        hearth.type = 'button';
        hearth.append(crystal.node);
        hearth.addEventListener('click', (event) => {
            event.stopPropagation(); // the place itself says its own lines
            const { days, ice, today, charge } = grown ?? {};
            says.textContent = !days ? CRYSTAL_TEXT.none : ice ? CRYSTAL_TEXT.frozen(ice) : !today ? CRYSTAL_TEXT.waits(days) : charge < 1 ? CRYSTAL_TEXT.days(days) : CRYSTAL_TEXT.full(days);
        });

        let lanterns = [], goals = [], friends = null, open = true;
        const fire = atHome();
        const after = (ms, work) => setTimeout(() => { if (open) work(); }, ms), look = () => friends?.sees([hearth, ...lanterns.map(({ node }) => node)]);
        const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        function leave(to) {
            open = false;
            stop();
            crystal.stop();
            balloon.stop();
            for (const one of lanterns) one.stop();
            friends?.stop();
            screen.remove();
            done(to);
        }
        function tapped(goal) {
            if (goal.done) { says.textContent = TEXT.done; return friends?.cheer(); }
            leave(goal.at === 'map' ? 'map' : goal.go);
        }
        async function show() {
            const [view, own, now, quiet] = await Promise.all([questKeeper.view(), load('friends', []), learningCrystal(), fire.then(({ allAsleep }) => allAsleep, () => false)]);
            if (!open) return;
            crystal.show(grown = now);
            camp.style.setProperty('--fire', now.charge ? ((0.4 + now.size / 10) * (0.5 + now.charge / 2)).toFixed(2) : 0); // so far its light reaches
            hearth.setAttribute('aria-label', `${CRYSTAL_TEXT.name}: ${now.days}`);
            const first = !lanterns.length;
            goals = view.goals;
            if (first) {
                lanterns = goals.map((goal, index) => lantern(goal, index, goals.length, own));
                lanterns.forEach(({ node, show: light }, index) => {
                    light({ ...goals[index], count: 0, done: false }, true);
                    node.addEventListener('click', () => tapped(goals[index]));
                    string.append(node);
                });
                Promise.all(lanterns.map(({ ready }) => ready)).then(hung);
                look();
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
            const lines = view.full ? [TEXT.full] : view.first ? [sayTo(FIRST_DAY.welcome)] : [TEXT.gives(starsFor('quest')), TEXT.more];
            if (view.fullDays > 0) lines.push(TEXT.nights(view.fullDays));
            if (quiet && !view.full) lines.unshift(eveningWords().garden);
            let line = 0;
            says.textContent = lines[0];
            camp.onclick = () => { says.textContent = lines[line = (line + 1) % lines.length]; friends?.cheer(); };
        }
        const stop = on('quests:changed', () => show().catch((error) => console.warn(error)));
        close.addEventListener('click', () => leave(null));
        document.body.append(screen);
        camp.append(hearth);
        crystal.start();
        show().catch((error) => { console.warn(error); hung(); });
        fire.then(({ here }) => {
            if (!open) return;
            friends = company(here);
            hearth.before(friends.node);
            friends.start();
            look();
            balloon.again();
        }).catch((error) => console.warn(error));
    });
}
