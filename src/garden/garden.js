// "Drachengarten": the child's dragons live in an overgrown garden that is restored step by step with stars. Everything happens in the
// garden itself: what can be done stands there as a shadow with a sign (offers.js), and a dragon says and asks (guide.js). At what is finished it knows riddles about nature.
import './garden.css';
import { hangAmbient } from '../ambient/hang.js';
import { pictureOf } from '../ambient/kinds.js';
import { shineNow } from '../ambient/now.js';
import { artPath } from '../art.js';
import { topScreenLately } from '../back.js';
import { spentOnBase, validBase } from '../base/rules.js';
import { validFarm } from '../care/crops.js';
import { createAsk } from '../clear/ask.js';
import { AMBIENT_GARDEN } from '../data/ambientGarden.js';
import { EVENING } from '../data/evening.js';
import { POSTS, SCENE, STEPS } from '../data/garden.js';
import { LIGHTS } from '../data/light.js';
import { WAYS } from '../data/station.js';
import { letFall } from '../encounter/falling.js';
import { weathered } from '../encounter/light.js';
import { emit, on } from '../events.js';
import { openFarm } from '../farm/farm.js';
import { company } from '../farm/visit.js';
import { createKeeper } from '../home/keeper.js';
import { appear, pictures } from '../kit/appear.js';
import { kitMark } from '../kit/kit.js';
import { isWinter, winterLight } from '../kit/winter.js';
import { openLand } from '../land/land.js';
import { dayOf } from '../quests/rules.js';
import { legOf } from '../station/journey.js';
import { goToMarket } from '../station/trip.js';
import { daytime } from '../map/life.js';
import { skyOutside } from '../map/outdoors.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost, lightSigns, titleSign } from '../signpost.js';
import { load, update } from '../storage/storage.js';
import { natureQuestion } from '../tasks/nature.js';
import { DRAGON_SPOTS, addDragons } from './dragons.js';
import { earnStars, earnedStars } from './earn.js';
import { helper } from '../greeter.js';
import { createGuide } from './guide.js';
import { BEHIND } from './landscape.js';
import { createOffer, lookPicture } from './offers.js';
import { fetchThings, thingArt } from './painted.js';
import { change, finish, lookOf, validGarden } from './rules.js';
import { WILD_PLANTS, sceneSvg, shiningSvg, wildPath } from './scene.js';
import { createStage } from './stage.js';
import { beyond, gardenView, guideSpot, missingText, signSpot, touchBoxes } from './view.js';
import { WITHERED, snowed, winterArt } from './winter.js';

const BUILT_MS = 900;
const EDGE = { wide: 126, high: 140 }; // px: so far from the lower corners a sign with a price would lie under the signpost that points there
const WELCOME = 'Der Garten ist ganz zugewachsen. Hilfst du uns, ihn wieder schön zu machen?';
const NEXT = 'Was machen wir als Nächstes?';
const COMPLETE = 'Der Garten ist fertig und wunderschön. Danke!';
const CHANGE = 'Tipp etwas Fertiges an, ich weiß ein Rätsel dazu!';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};
const button = (className, text) => Object.assign(element('button', className, text), { type: 'button' });

// The stars the garden can spend: what was earned, minus what discoveries in the dragons' home have cost.
const gardenStars = async () => Math.max(0, await earnedStars() - spentOnBase(validBase(await load('base', null))));

/** The questions about nature that came lately, on the farm or here: none comes again too soon. */
const askedLately = async () => validFarm(await load('farm', null), Date.now()).seen;

/** Opens the garden over the map. Resolves when the child closes it. */
export async function openGarden() {
    // when all have gone to bed, or none is there yet, another one shows the way (greeter.js)
    const { grade, friends, up, here: awake } = await company(), [leader = null, ...others] = awake.slice(0, DRAGON_SPOTS.length + 1), quiet = friends.length && !up.length ? `${EVENING.garden} ` : '';
    const shows = leader ?? await helper();
    let stars = await gardenStars();
    let garden = validGarden(await load('garden', null)), seen = await askedLately();
    const keeper = await createKeeper({ load, update, earnStars, emit });

    return new Promise((done) => {
        const screen = element('div', 'garden');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'garden-title');
        const header = element('header', 'garden-header top-signs'), { node: sign, name: title, stars: count } = titleSign('Drachengarten'), back = button('garden-close secondary', 'Zurück');
        title.id = 'garden-title';
        header.append(sign, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyOutside(), winter = isWinter(sky), hour = winter ? winterLight(time) : LIGHTS[time], light = weathered(hour, sky);
        lightSigns(screen, time);
        screen.classList.toggle('garden-snowy', winter);
        const picture = element('div', 'garden-picture'), shining = element('div', 'garden-shining'), things = element('div', 'garden-things');
        let guide = null, offers = new Map(), open = [], choosing = null, here = null; // here: the step whose place the guide stands at
        const land = createStage(() => { if (here) guide.place(); else begin(); showEdges(); if (riddles.at()) followGuide(); }, winter), { stage, viewport, scene } = land, paintings = ['garden/lawn', ...BEHIND.map((layer) => layer.art)].map((art) => (winter ? winterArt(art) : art));
        const air = element('div', 'garden-air');
        const arrow = () => {
            const board = Object.assign(new Image(), { src: artPath('sprites/signpost'), alt: '' });
            if (winter) board.decode().then(() => snowed(board)).then((address) => { board.src = address; }, () => {});
            return board;
        };
        const go = async (way, options = {}) => {
            await way({ friend: leader, grade, ...options });
            [stars, seen] = await Promise.all([gardenStars(), askedLately()]);
            if (screen.isConnected) showSteps();
        };
        const ways = { farm: openFarm, land: openLand, market: goToMarket }, posts = Object.entries(POSTS).map(([id, { at: [x, y], short, name, left }]) => {
            const post = button(`garden-post${left ? ' garden-points-left' : ''}`, '');
            post.append(arrow(), element('span', '', short));
            post.setAttribute('aria-label', name);
            post.style.cssText = `left:${(x / SCENE.width) * 100}%;top:${(y / SCENE.height) * 100}%`;
            post.addEventListener('click', async (event) => {
                event.stopPropagation();
                if (id === 'market' && leader) askWay(); else go(ways[id]);
            });
            return post;
        });
        scene.append(picture, shining, things, air, ...posts);
        const edges = Object.fromEntries(['left', 'right'].map((side) => {
            const edge = button(`garden-post garden-edge garden-${side}${side === 'left' ? ' garden-points-left' : ''}`, ''), star = element('span', '');
            star.innerHTML = kitMark('star', '⭐');
            edge.append(arrow(), star);
            edge.setAttribute('aria-label', side === 'left' ? 'Weiter links gibt es etwas zu tun' : 'Weiter rechts gibt es etwas zu tun');
            edge.hidden = true;
            edge.addEventListener('click', () => showPlace(Number(edge.dataset.x)));
            return [side, edge];
        }));
        stage.append(edges.left, edges.right);
        screen.append(stage, header);
        if (light !== LIGHTS.day) hangLights(screen, { place: light.place, things: light.things, mates: light.mates });
        const stopPlaying = addDragons(land, others, { awake: time !== 'night', thrown: light.thrown });
        const sight = () => [viewport.scrollLeft, viewport.scrollLeft + viewport.clientWidth].map((x) => x / scene.clientWidth); // from where to where the garden is seen, in shares
        const stopAir = hangAmbient(air, winter ? [] : AMBIENT_GARDEN[time], { size: [SCENE.width, SCENE.height], sight });

        const dry = letFall(viewport, sky, () => topScreenLately() !== screen);

        // the wild places are drawn until the painted plants are there
        let wildArt;
        const growing = Promise.all(WILD_PLANTS.map(async (name) => {
            const image = Object.assign(new Image(), { src: artPath(wildPath(name)) });
            await image.decode();
            return [name, !winter ? image.src : WITHERED.includes(name) ? null : await snowed(image, true)];
        })).then((plants) => { const all = new Map(plants); wildArt = (name) => all.get(name); drawScene(); }, () => {});
        const builtArt = (stepId, lookId) => thingArt(stepId, lookId, winter), fetchBuilt = (built) => fetchThings(built, winter);
        const shine = shineNow({ outside: true });
        const drawScene = () => {
            if (hour !== LIGHTS.day && garden.done.lantern) shine.round = pictureOf({ kind: 'shine', hangs: true, thick: shine.thick, tint: lookOf(garden, 'lantern').colors[0] }, 192).toDataURL(); picture.innerHTML = sceneSvg(garden, wildArt, builtArt); shining.innerHTML = shiningSvg(garden, hour !== LIGHTS.day, shine); };

        /** Brings a place of the scene into the middle of the screen. */
        const showPlace = (x, behavior = 'smooth') => viewport.scrollTo({ left: x * land.unit() - viewport.clientWidth / 2, behavior });
        function showEdges() {
            const unit = land.unit(), from = viewport.scrollLeft / unit, next = beyond(open.map(({ step }) => signSpot(step)), from, from + viewport.clientWidth / unit, { wide: EDGE.wide / unit, top: SCENE.height - EDGE.high / unit, posts: Object.values(POSTS).map(({ at }) => at) });
            for (const [side, edge] of Object.entries(edges)) { edge.hidden = next[side] === null; edge.dataset.x = next[side] ?? ''; }
        }
        /** The guide goes to the place of a step (or to a signpost), and the screen shows both. */
        function lead(step, behavior) {
            const spot = guideSpot(step, others.map((_, i) => DRAGON_SPOTS[i]), [...open.filter((one) => one.step !== step).map((one) => signSpot(one.step)), ...Object.values(POSTS).map(({ at: [x, y] }) => [x, y - 70])], land.unit());
            here = step;
            riddles.close();
            guide.stand(spot, step.at[0]);
            showPlace((spot[0] + step.at[0]) / 2, behavior);
        }

        function showSteps() {
            const view = gardenView(stars, garden);
            choosing = null;
            open = view.steps;
            count.innerHTML = `${kitMark('star', '⭐')} ${view.balance}`;
            count.setAttribute('aria-label', `${view.balance} Sterne`);
            title.setAttribute('aria-label', `Drachengarten, ${view.done} von ${view.total} geschafft`);
            drawScene();
            fetchBuilt(Object.entries(garden.done)).then((arrived) => { if (arrived) drawScene(); });
            showThings();
            offers.forEach(({ node }) => node.remove());
            offers = new Map(open.map((offer) => [offer.step.id, createOffer(offer, () => tapped(offer), winter)]));
            scene.append(...[...offers.values()].map(({ node }) => node));
            showEdges();
            return view;
        }
        function tapped({ step, affordable, missing }) {
            lead(step);
            choosing = affordable ? step : null;
            if (!affordable) return guide.say(missingText(missing));
            guide.say(`${step.name}: Wie soll es aussehen?`, looksOf(step, (look) => build(step, look)));
        }
        /** By train or on foot? The picture on foot is of what lies in the way today. */
        function askWay() {
            const choices = element('div', 'garden-looks');
            for (const [{ name, art }, onFoot] of [[WAYS.train, false], [{ ...WAYS.foot, art: `things/toy-${legOf(dayOf(Date.now()), grade)}` }, true]]) {
                const choice = button('garden-look', ''), picture = element('span', 'garden-look-picture garden-way');
                picture.append(Object.assign(new Image(), { src: artPath(art), alt: '' }));
                choice.append(picture, element('span', '', name));
                choice.addEventListener('click', (event) => { event.stopPropagation(); if (choosing === WAYS) { notNow(); go(goToMarket, { onFoot }); } });
                choices.append(choice);
            }
            lead(POSTS.market);
            choosing = WAYS;
            guide.say(WAYS.ask, choices);
        }
        /** The looks of a step to choose from. chosen: the one it has now; riddle(): there is a riddle, too. */
        function looksOf(step, choose, chosen = null, riddle = null) {
            const looks = element('div', 'garden-looks');
            let taken = false; // one choice is one choice, even for a quick finger
            for (const look of step.looks) {
                const choice = button('garden-look', '');
                choice.append(lookPicture(step, look), element('span', '', look.name));
                if (chosen) choice.setAttribute('aria-pressed', String(look.id === chosen));
                choice.addEventListener('click', (event) => { event.stopPropagation(); if (!taken) { taken = true; choose(look); } });
                looks.append(choice);
            }
            if (riddle) {
                const choice = button('garden-look', '');
                choice.append(element('span', 'garden-look-picture garden-riddle', '?'), element('span', '', 'Rätsel'));
                choice.addEventListener('click', (event) => { event.stopPropagation(); riddle(); });
                looks.append(choice);
            }
            return looks;
        }
        /** What is finished can be touched, for a riddle or to look different. */
        function showThings() {
            things.replaceChildren(...touchBoxes(garden).map(({ step, box: [x, y, width, height] }) => {
                const thing = button('garden-thing', '');
                thing.setAttribute('aria-label', `${step.name}: Rätsel oder anderes Aussehen`);
                thing.style.cssText = `left:${(x / SCENE.width) * 100}%;top:${(y / SCENE.height) * 100}%;width:${(width / SCENE.width) * 100}%;height:${(height / SCENE.height) * 100}%`;
                thing.addEventListener('click', (event) => { event.stopPropagation(); lead(step); ask(step); });
                return thing;
            }));
        }
        /** Another look for a finished thing: it changes at once, and the others can still be tried. */
        function ask(step) {
            choosing = step;
            guide.say('Wie soll es aussehen?', looksOf(step, async (look) => {
                garden = validGarden(await update('garden', null, (stored) => change(validGarden(stored), step.id, look.id)));
                if (choosing !== step || !screen.isConnected) return;
                drawScene();
                if (await fetchBuilt([[step.id, look.id]])) drawScene();
                guide.cheer();
                if (choosing === step) ask(step);
            }, garden.done[step.id], () => { guide.quiet(); riddles.open(step.id); followGuide(); }));
        }
        const riddles = createAsk({
            host: screen, subject: 'maths', grade,
            own(id) {
                const { question, answer, choices, why, chapter } = natureQuestion({ work: STEPS.find((step) => step.id === id).asks, grade, random: Math.random, seen });
                update('farm', null, (all) => ({ ...validFarm(all, Date.now()), seen })).catch((error) => console.warn(error));
                return { text: question, answers: choices, right: choices.indexOf(answer), key: question, why, chapter };
            },
            onAnswer(id, right) { if (right) { guide.cheer(); solved().catch((error) => console.warn(error)); } else guide.think(); },
            done: () => { if (choosing) ask(choosing); },
        });
        const followGuide = () => riddles.place(guide.feet(), header.offsetHeight);
        /** A right answer earns what a task earns, and with more stars more can be done. */
        async function solved() {
            if (leader) await keeper.learned(leader.id, 'task', Date.now()); else { await earnStars('task'); emit('task:solved', { friendId: null }); }
            stars = await gardenStars();
            if (!screen.isConnected) return;
            const step = choosing;
            showSteps();
            choosing = step;
        }
        async function build(step, look) {
            choosing = null;
            stars = await gardenStars();
            garden = validGarden(await update('garden', null, (stored) => finish(validGarden(stored), stars, step.id, look.id)));
            if (!garden.done[step.id]) { showSteps(); return guide.say(NEXT); }
            offers.get(step.id)?.build(look);
            guide.say(step.line);
            guide.cheer();
            setTimeout(() => {
                if (!screen.isConnected) return;
                if (showSteps().complete) guide.say(`${COMPLETE} ${CHANGE}`);
                if (here === step) lead(step); // out of the way of the new signs
            }, BUILT_MS);
        }
        const idle = (view) => (view.complete ? `${quiet || `${COMPLETE} `}${CHANGE}` : quiet ? `${quiet}${NEXT}` : view.done ? `${NEXT} ${CHANGE}` : WELCOME);
        const notNow = () => { choosing = null; riddles.close(); guide.say(idle(gardenView(stars, garden))); };

        viewport.addEventListener('scroll', () => { if (viewport.scrollTop) viewport.scrollTop = 0; showEdges(); if (riddles.at()) followGuide(); }, { passive: true });
        viewport.addEventListener('click', () => { if (choosing) notNow(); });
        // "back" first leaves the question, then the garden
        const unhear = on('between:done', async () => { stars = await gardenStars(); if (screen.isConnected && !choosing) showSteps(); }); // tasks in between earn stars, too
        back.addEventListener('click', () => {
            if (choosing) return notNow();
            unhear();
            riddles.drop();
            land.leave();
            guide.stop();
            stopPlaying();
            stopAir();
            dry();
            screen.remove();
            done();
        });
        document.body.append(screen);
        appear(screen, Promise.all([pictures(paintings), growing, fetchBuilt(Object.entries(garden.done))]));
        guide = createGuide(land, shows, () => header.offsetHeight, light.thrown, others.map((_, i) => DRAGON_SPOTS[i]));
        showSteps();
        /** As soon as the garden has its size. */
        function begin() {
            const view = gardenView(stars, garden), first = view.steps[0]?.step ?? STEPS[0];
            guide.say(idle(view));
            lead(first, 'instant');
        }
    });
}
