// "Drachengarten": the child's dragons live in an overgrown garden that is restored step by step with stars. Everything happens in the
// garden itself: what can be done stands there as a shadow with a sign (offers.js), and a dragon says and asks (guide.js).
import './garden.css';
import { artPath } from '../art.js';
import { spentOnBase, validBase } from '../base/rules.js';
import { growthOf } from '../care/growth.js';
import { SCENE, STEPS } from '../data/garden.js';
import { LIGHTS } from '../data/light.js';
import { dragonImage } from '../dragons/canvas.js';
import { kitMark } from '../kit/kit.js';
import { daytime } from '../map/life.js';
import { hangLights } from '../parallax/light.js';
import { asSignpost } from '../signpost.js';
import { load, update } from '../storage/storage.js';
import { earnedStars } from './earn.js';
import { createGuide } from './guide.js';
import { createOffer, lookPicture } from './offers.js';
import { fetchThings, thingArt } from './painted.js';
import { finish, validGarden } from './rules.js';
import { WILD_PLANTS, sceneSvg, shiningSvg } from './scene.js';
import { createStage } from './stage.js';
import { beyond, gardenView, guideSpot, missingText, signSpot } from './view.js';

const DRAGON_SPOTS = [[770, 615], [1160, 605], [1480, 500], [70, 470]]; // scene places for the friends beside the one that leads
const DRAGON_SIZE = 140, DRAGON_PX = 180; // in scene units, and painted with so many px
const BUILT_MS = 900;
const WELCOME = 'Der Garten ist ganz zugewachsen. Hilfst du uns, ihn wieder schön zu machen?';
const NEXT = 'Was machen wir als Nächstes?';
const COMPLETE = 'Der Garten ist fertig und wunderschön. Danke!';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};
const button = (className, text) => Object.assign(element('button', className, text), { type: 'button' });
const share = (n, whole) => `${(n / whole) * 100}%`;

// The stars the garden can spend: what was earned, minus what discoveries in the dragons' home have cost.
const gardenStars = async () => Math.max(0, await earnedStars() - spentOnBase(validBase(await load('base', null))));

/** The dragons that only live here. */
function addDragons(scene, friends) {
    friends.forEach((friend, index) => {
        const spot = element('div', 'garden-dragon'), [x, y] = DRAGON_SPOTS[index];
        Object.assign(spot.style, { left: share(x, SCENE.width), top: share(y, SCENE.height), width: share(DRAGON_SIZE, SCENE.width) });
        try {
            spot.append(dragonImage(friend, DRAGON_PX, { compact: true, growth: friend.growth }));
            scene.append(spot);
        } catch {
            // no canvas: the garden simply shows no dragons
        }
    });
}

/** Opens the garden over the map. Resolves when the child closes it. */
export async function openGarden() {
    const [friends, book] = await Promise.all([load('friends', []), load('growth', {})]);
    const [leader = null, ...others] = friends.slice(0, DRAGON_SPOTS.length + 1).map((friend) => ({ ...friend, growth: growthOf(book[friend.id]).growth }));
    let stars = await gardenStars();
    let garden = validGarden(await load('garden', null));

    return new Promise((done) => {
        const screen = element('div', 'garden');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'garden-title');
        const header = element('header', 'garden-header'), title = element('h2', '', 'Drachengarten'), count = element('p', 'garden-stars'), back = button('garden-close secondary', 'Zurück');
        title.id = 'garden-title';
        header.append(title, count, back);
        asSignpost(back);
        const light = LIGHTS[daytime(new Date().getHours())];
        const picture = element('div', 'garden-picture'), shining = element('div', 'garden-shining');
        let guide = null, offers = new Map(), open = [], choosing = null, here = null; // here: the step whose place the guide stands at
        const land = createStage(() => { if (here) guide.place(); else begin(); showEdges(); }), { stage, viewport, scene } = land;
        scene.append(picture, shining);
        const edges = Object.fromEntries(['left', 'right'].map((side) => {
            const edge = button(`garden-edge garden-${side}`, '');
            edge.innerHTML = kitMark('star', '⭐');
            edge.setAttribute('aria-label', side === 'left' ? 'Weiter links gibt es etwas zu tun' : 'Weiter rechts gibt es etwas zu tun');
            edge.hidden = true;
            edge.addEventListener('click', () => showPlace(Number(edge.dataset.x)));
            return [side, edge];
        }));
        stage.append(edges.left, edges.right);
        screen.append(stage, header);
        if (light !== LIGHTS.day) hangLights(screen, { place: light.place, dragon: light.dragon });
        addDragons(scene, others);

        // the wild places are drawn until the painted plants are there
        let wildArt;
        const plantArt = (name) => artPath(`sprites/${name}`);
        Promise.all(WILD_PLANTS.map((name) => Object.assign(new Image(), { src: plantArt(name) }).decode()))
            .then(() => { wildArt = plantArt; drawScene(); }, () => {});
        const drawScene = () => { picture.innerHTML = sceneSvg(garden, wildArt, thingArt); shining.innerHTML = shiningSvg(garden, light !== LIGHTS.day); };

        /** Brings a place of the scene into the middle of the screen. */
        const showPlace = (x, behavior = 'smooth') => viewport.scrollTo({ left: x * land.unit() - viewport.clientWidth / 2, behavior });
        function showEdges() {
            const unit = land.unit(), from = viewport.scrollLeft / unit, next = beyond(open.map(({ step }) => signSpot(step)[0]), from, from + viewport.clientWidth / unit);
            for (const [side, edge] of Object.entries(edges)) { edge.hidden = next[side] === null; edge.dataset.x = next[side] ?? ''; }
        }
        /** The guide goes to the place of a step, and the screen shows both. */
        function lead(step, behavior) {
            const spot = guideSpot(step, [...others.map((_, i) => DRAGON_SPOTS[i]), ...open.filter((one) => one.step !== step).map((one) => signSpot(one.step))]);
            here = step;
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
            fetchThings(Object.entries(garden.done)).then((arrived) => { if (arrived) drawScene(); });
            offers.forEach(({ node }) => node.remove());
            offers = new Map(open.map((offer) => [offer.step.id, createOffer(offer, () => tapped(offer))]));
            scene.append(...[...offers.values()].map(({ node }) => node));
            showEdges();
            return view;
        }
        function tapped({ step, affordable, missing }) {
            lead(step);
            choosing = affordable ? step : null;
            if (!affordable) return guide.say(missingText(missing));
            const looks = element('div', 'garden-looks');
            for (const look of step.looks) {
                const choice = button('garden-look', '');
                choice.append(lookPicture(step, look), element('span', '', look.name));
                choice.addEventListener('click', (event) => { event.stopPropagation(); build(step, look); }, { once: true });
                looks.append(choice);
            }
            guide.say(`${step.name}: Wie soll es aussehen?`, looks);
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
                if (showSteps().complete) guide.say(COMPLETE);
                if (here === step) lead(step); // out of the way of the new signs
            }, BUILT_MS);
        }
        const notNow = () => { choosing = null; guide.say(NEXT); };

        viewport.addEventListener('scroll', showEdges, { passive: true });
        viewport.addEventListener('click', () => { if (choosing) notNow(); });
        // "back" first leaves the question, then the garden
        back.addEventListener('click', () => {
            if (choosing) return notNow();
            land.leave();
            guide.stop();
            screen.remove();
            done();
        });
        document.body.append(screen);
        guide = createGuide(land, leader, () => header.offsetHeight);
        showSteps();
        /** As soon as the garden has its size. */
        function begin() {
            const view = gardenView(stars, garden), first = view.steps[0]?.step ?? STEPS[0];
            guide.say(view.complete ? COMPLETE : view.done ? NEXT : WELCOME);
            lead(first, 'instant');
        }
    });
}
