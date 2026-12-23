// "Drachengarten": the child's dragons live in an overgrown garden that is restored step by step with stars.
import './garden.css';
import { artPath } from '../art.js';
import { kitMark } from '../kit/kit.js';
import { SCENE, STEPS } from '../data/garden.js';
import { LIGHTS } from '../data/light.js';
import { dragonImage } from '../dragons/canvas.js';
import { daytime } from '../map/life.js';
import { followPan, paintedLayer, paintedPiece } from '../parallax/layers.js';
import { hangLights } from '../parallax/light.js';
import { layerShift, layerWidth } from '../parallax/maths.js';
import { load, update } from '../storage/storage.js';
import { spentOnBase, validBase } from '../base/rules.js';
import { earnedStars } from './earn.js';
import { BEHIND, FRONT_SPEED, PLANTS, PLANT_SUNK, drawnLayers } from './landscape.js';
import { finish, validGarden } from './rules.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { fetchThings, thingArt } from './painted.js';
import { WILD_PLANTS, sceneSvg, shiningSvg, thingSvg } from './scene.js';
import { gardenView, missingText } from './view.js';

const DRAGON_SPOTS = [[330, 610], [770, 615], [1160, 605], [1480, 500], [70, 470]]; // scene places for up to five friends
const DRAGON_SIZE = 84;
const WELCOME = 'Der Garten ist ganz zugewachsen. Hilfst du uns, ihn wieder schön zu machen?';
const COMPLETE = 'Der Garten ist fertig und wunderschön. Danke!';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};
const button = (className, text) => Object.assign(element('button', className, text), { type: 'button' });

// One look of a step as a small picture.
function lookPicture(step, look) {
    const picture = element('span', 'garden-look-picture');
    const [x, y, width, height] = GARDEN_ART[step.id], air = 0.08 * Math.max(width, height);
    picture.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - air} ${y - air} ${width + 2 * air} ${height + 2 * air}" aria-hidden="true">${thingSvg(step, look, thingArt(step.id, look.id))}</svg>`;
    return picture;
}

// The stars the garden can spend: what was earned, minus what discoveries in the dragons' home have cost.
const gardenStars = async () => Math.max(0, await earnedStars() - spentOnBase(validBase(await load('base', null))));

// Puts the painted landscape round the scrolling lawn: sky and trees behind it, plants in front. -> { leave() }
function createLandscape(stage, viewport, lawn) {
    const drawn = drawnLayers();
    paintedLayer(lawn, 'garden/lawn', drawn.lawn);
    const layers = BEHIND.map(({ id, art, speed, top, height }) => {
        const node = paintedLayer(element('div', `garden-layer garden-${id}`), art, drawn[id]);
        node.style.top = `${(top / SCENE.height) * 100}%`;
        node.style.height = `${(height / SCENE.height) * 100}%`;
        return { node, speed };
    });
    const front = element('div', 'garden-layer garden-front'), low = SCENE.height * 0.3; // the layer is only as high as its plants
    const plants = PLANTS.map((plant) => {
        const node = paintedPiece('garden-plant', plant.art);
        const whole = plant.height / (1 - PLANT_SUNK);
        node.style.height = `${(whole / low) * 100}%`;
        node.style.bottom = `${((plant.height - whole) / low) * 100}%`;
        node.style.transform = `translateX(-50%)${plant.turned ? ' scaleX(-1)' : ''}`;
        front.append(node);
        return { node, x: plant.x };
    });
    stage.append(...layers.map((layer) => layer.node), viewport, front);
    layers.push({ node: front, speed: FRONT_SPEED });

    const pan = followPan(viewport);
    const watcher = new ResizeObserver(() => {
        stage.style.maxWidth = `${viewport.clientHeight * SCENE.width / SCENE.height}px`; // a window wider than the garden shows all of it in the middle
        const view = viewport.clientWidth, unit = viewport.clientHeight / SCENE.height, wide = SCENE.width * unit;
        for (const { node, speed } of layers) node.style.width = `${layerWidth(view, wide, speed)}px`;
        for (const { node, x } of plants) node.style.left = `${x * unit}px`;
        pan.set(layers.map(({ node, speed }) => ({ node, ...layerShift(view, wide, speed) })));
    });
    watcher.observe(viewport);
    return { leave() { watcher.disconnect(); pan.stop(); } };
}

/** Opens the garden over the map. Resolves when the child closes it. */
export async function openGarden() {
    const friends = (await load('friends', [])).slice(0, DRAGON_SPOTS.length);
    let stars = await gardenStars();
    let garden = validGarden(await load('garden', null));

    return new Promise((done) => {
        const screen = element('div', 'garden');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'garden-title');
        const header = element('header', 'garden-header');
        const title = element('h2', '', 'Drachengarten');
        title.id = 'garden-title';
        const count = element('p', 'garden-stars');
        const back = button('garden-close secondary', 'Zurück');
        header.append(title, count, back);
        const light = LIGHTS[daytime(new Date().getHours())];
        const stage = element('div', 'garden-stage');
        const viewport = element('div', 'garden-viewport');
        const scene = element('div', 'garden-scene');
        scene.style.aspectRatio = `${SCENE.width} / ${SCENE.height}`;
        const picture = element('div', 'garden-picture');
        const lawn = element('div', 'garden-lawn');
        const shining = element('div', 'garden-shining');
        scene.append(lawn, picture, shining);
        viewport.append(scene);
        const landscape = createLandscape(stage, viewport, lawn);
        const say = element('p', 'garden-say');
        say.setAttribute('role', 'status');
        const panel = element('div', 'garden-panel');
        screen.append(header, stage, say, panel);
        if (light !== LIGHTS.day) hangLights(screen, { place: light.place, dragon: light.dragon });

        friends.forEach((friend, index) => {
            const spot = element('div', 'garden-dragon');
            spot.style.left = `${(DRAGON_SPOTS[index][0] / SCENE.width) * 100}%`;
            spot.style.top = `${(DRAGON_SPOTS[index][1] / SCENE.height) * 100}%`;
            try {
                spot.append(dragonImage(friend, DRAGON_SIZE, { compact: true, growth: friend.growth }));
                scene.append(spot);
            } catch {
                // no canvas: the garden simply shows no dragons
            }
        });
        // the wild places are drawn until the painted plants are there
        let wildArt;
        const plantArt = (name) => artPath(`sprites/${name}`);
        Promise.all(WILD_PLANTS.map((name) => Object.assign(new Image(), { src: plantArt(name) }).decode()))
            .then(() => { wildArt = plantArt; drawScene(); }, () => {});
        const drawScene = () => { picture.innerHTML = sceneSvg(garden, wildArt, thingArt); shining.innerHTML = shiningSvg(garden, light !== LIGHTS.day); };
        const speaker = () => (friends.length ? `${friends[Math.floor(Math.random() * friends.length)].name}: ` : '');

        // Brings a scene place into the middle of the screen.
        const showPlace = (x) => viewport.scrollTo({ left: (x / SCENE.width) * scene.offsetWidth - viewport.clientWidth / 2, behavior: 'smooth' });

        function showSteps() {
            const view = gardenView(stars, garden);
            count.innerHTML = `${kitMark('star', '⭐')} ${view.balance}`;
            count.setAttribute('aria-label', `${view.balance} Sterne`);
            drawScene();
            fetchThings(Object.entries(garden.done)).then((arrived) => { if (arrived) drawScene(); });
            panel.replaceChildren();
            panel.append(element('p', 'garden-progress', `${view.done} von ${view.total} geschafft`));
            if (view.complete) say.textContent = COMPLETE;
            for (const { step, affordable, missing } of view.steps) {
                const choice = button(affordable ? 'garden-step' : 'garden-step secondary', `${step.name} · ${step.cost} `);
                choice.insertAdjacentHTML('beforeend', kitMark('star', '⭐'));
                choice.addEventListener('click', () => {
                    showPlace(step.at[0]);
                    if (affordable) showLooks(step); else say.textContent = missingText(missing);
                });
                panel.append(choice);
            }
        }

        function showLooks(step) {
            say.textContent = `${step.name}: Wie soll es aussehen?`;
            panel.replaceChildren();
            const looks = element('div', 'garden-looks');
            for (const look of step.looks) {
                const choice = button('garden-look secondary', '');
                choice.append(lookPicture(step, look), element('span', '', look.name));
                fetchThings([[step.id, look.id]]).then((arrived) => { if (arrived) choice.firstChild.replaceWith(lookPicture(step, look)); });
                choice.addEventListener('click', async () => {
                    stars = await gardenStars();
                    garden = validGarden(await update('garden', null, (stored) => finish(validGarden(stored), stars, step.id, look.id)));
                    showSteps();
                    if (garden.done[step.id]) say.textContent = `${speaker()}${step.line}`;
                });
                looks.append(choice);
            }
            const other = button('garden-other secondary', 'Zurück');
            other.addEventListener('click', () => { say.textContent = ''; showSteps(); });
            panel.append(looks, other);
        }

        back.addEventListener('click', () => { landscape.leave(); screen.remove(); done(); });
        document.body.append(screen);
        showSteps();
        if (!garden.done[STEPS[0].id]) say.textContent = WELCOME;
        const first = gardenView(stars, garden).steps[0];
        if (first) viewport.scrollLeft = (first.step.at[0] / SCENE.width) * scene.offsetWidth - viewport.clientWidth / 2;
    });
}
