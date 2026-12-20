// The dragons' home: a floating rock with caverns, seen from the side. The child pans through the rooms,
// taps a dragon to bring it to the front and looks after it with the things that stand around.
import './base.css';
import { openBook } from '../book/book.js';
import { SCENE, SIGNS, TEXTS } from '../data/base.js';
import { dragonImage, dragonStrip, mountDragon } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { gamesFor, playGame } from '../games/games.js';
import { earnStars } from '../garden/earn.js';
import { openGarden } from '../garden/garden.js';
import { NO_FRIENDS_TEXT, RESTED_TEXT, basketText, createKeeper } from '../home/keeper.js';
import { askTask } from '../home/task.js';
import { load, update } from '../storage/storage.js';
import { baseLayout } from './layout.js';
import { rockSvg, skySvg, vinesSvg } from './scene.js';
import { THINGS, thingSvg } from './things.js';

const FRONT_HEIGHT = 184; // px of the ledge in front, where the chosen dragon stands
const FAR = 0.35, NEAR = 1.2; // how much the layers behind and in front move with the rooms
const SIGN_SECONDS = 2.6, WELCOME_SECONDS = 4;
/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };
const boxOf = (growth) => 130 + growth * 50;
const FOOT = 0.14; // share of a picture below the dragon's feet // scene units of a dragon's picture

function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

// A thing of the world that can be tapped: its picture, a name for screen readers and a wooden sign.
function thingButton(id, label, state) {
    const button = element('button', `base-thing base-${id}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.innerHTML = thingSvg(id, state);
    return button;
}

/** Opens the home over the map. Resolves when the child leaves through the cave mouth. */
export async function openBase() {
    const keeper = await createKeeper({ load, update, earnStars });

    return new Promise((done) => {
        const screen = element('div', 'base');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', 'Drachenhöhle');
        screen.style.setProperty('--front', `${FRONT_HEIGHT}px`);
        const far = element('div', 'base-far');
        const scroller = element('div', 'base-scroll');
        const world = element('div', 'base-world');
        const rock = element('div', 'base-rock');
        const near = element('div', 'base-near');
        const board = element('p', 'base-board');
        board.setAttribute('role', 'status');
        const front = element('div', 'base-front');
        world.append(rock);
        scroller.append(world);
        screen.append(far, scroller, near, board, front);

        let unit = 1; // px per scene unit
        let layout = null;
        let residents = [];
        let chosen = null; // id of the dragon at the front
        let armed = false; // a berry is in the child's hand
        let rig = null;
        let chestTurn = 0;
        let boardTimer = 0, pump = 0, closed = false;
        const things = new Map(); // thing id -> button (the tappable ones)
        const dragons = new Map(); // friend id -> { button, picture, look }
        const jobs = []; // pictures still to paint, one per frame

        const now = () => Date.now();
        const residentOf = (id) => residents.find((one) => one.friend.id === id);

        function tell(text) {
            clearTimeout(boardTimer);
            board.textContent = text;
            board.classList.toggle('base-show', !!text);
            if (text) boardTimer = setTimeout(() => board.classList.remove('base-show'), 5000);
        }

        function showSign(button, seconds = SIGN_SECONDS) {
            button.classList.add('base-named');
            setTimeout(() => button.classList.remove('base-named'), seconds * 1000);
        }

        // ---------- the world ----------

        function runJobs() {
            if (pump || closed) return;
            pump = requestAnimationFrame(() => {
                pump = 0;
                jobs.shift()?.();
                if (jobs.length) runJobs();
            });
        }

        // A dragon's picture: at once a still, a moment later the moving strip. One picture is painted per frame.
        function paintDragon(entry, resident) {
            const { friend } = resident;
            const size = Math.max(48, Math.round(boxOf(friend.growth) * unit));
            const options = { growth: friend.growth, mood: RIG_MOOD[resident.mood] };
            entry.picture.style.width = entry.picture.style.height = `${size}px`;
            const isCurrent = () => !closed && dragons.get(friend.id) === entry && entry.look === lookOf(resident);
            jobs.push(() => {
                if (!isCurrent()) return;
                try {
                    entry.picture.replaceChildren(dragonImage(friend, size, options));
                } catch (error) {
                    console.warn(error);
                    entry.picture.innerHTML = dragonSvg(friend, size);
                    return;
                }
                jobs.push(() => {
                    if (!isCurrent()) return;
                    const strip = dragonStrip(friend, size, options);
                    strip.canvas.style.animation = `base-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
                    strip.canvas.style.animationDelay = `${-((friend.seed ?? 0) % 24) / 10}s`;
                    entry.picture.replaceChildren(strip.canvas);
                });
            });
            runJobs();
        }

        const lookOf = (resident) => `${resident.mood}/${resident.level}/${Math.round(boxOf(resident.friend.growth) * unit)}`;

        function placeDragons() {
            for (const [id, entry] of dragons) {
                if (!residentOf(id)) { entry.button.remove(); dragons.delete(id); }
            }
            for (const place of layout.places) {
                const resident = residentOf(place.id);
                let entry = dragons.get(place.id);
                if (!entry) {
                    const button = element('button', 'base-dragon');
                    button.type = 'button';
                    const picture = element('span', 'base-picture');
                    button.append(picture);
                    button.addEventListener('click', (event) => { event.stopPropagation(); tapDragon(place.id); });
                    entry = { button, picture, look: '' };
                    dragons.set(place.id, entry);
                    world.append(button);
                }
                entry.button.setAttribute('aria-label', `${resident.friend.name}: ${resident.says}`);
                entry.button.style.left = `${place.x * unit}px`;
                entry.button.style.bottom = `${(SCENE.height - place.floor - 6 - boxOf(resident.friend.growth) * FOOT) * unit}px`;
                entry.button.classList.toggle('base-chosen', place.id === chosen);
                if (entry.look !== lookOf(resident)) {
                    entry.look = lookOf(resident);
                    paintDragon(entry, resident);
                }
            }
        }

        function placeThings() {
            for (const button of world.querySelectorAll('.base-thing, .base-decor')) button.remove();
            things.clear();
            for (const room of layout.rooms) {
                for (const { id, x } of room.things) {
                    const tappable = SIGNS[id] != null;
                    const node = tappable ? thingButton(id, SIGNS[id], { food: keeper.food() }) : element('span', `base-decor base-${id}`);
                    if (tappable) {
                        node.append(element('span', 'base-sign', SIGNS[id]));
                        node.addEventListener('click', (event) => { event.stopPropagation(); showSign(node); tapThing(id); });
                        things.set(id, node);
                    } else {
                        node.innerHTML = thingSvg(id);
                    }
                    node.style.left = `${x * unit}px`;
                    node.style.bottom = `${(SCENE.height - room.floor - 6) * unit}px`;
                    node.style.width = `${THINGS[id].width * unit}px`;
                    world.append(node);
                }
            }
        }

        function drawWorld() {
            const wide = layout.width * unit;
            world.style.width = `${wide}px`;
            rock.innerHTML = rockSvg(layout);
            far.style.width = `${wide}px`;
            far.innerHTML = skySvg(layout.width);
            near.style.width = `${wide * NEAR}px`;
            near.innerHTML = vinesSvg(layout.width * NEAR);
            placeThings();
            for (const entry of dragons.values()) world.append(entry.button); // dragons stand in front of the things
        }

        // Reads who lives here and how they feel, and puts everybody where they belong.
        function settle() {
            residents = keeper.residents(now());
            const before = layout;
            layout = baseLayout(residents);
            if (!before || before.rooms.length !== layout.rooms.length) drawWorld();
            things.get('basket').firstElementChild.outerHTML = thingSvg('basket', { food: keeper.food() });
            things.get('basket').classList.toggle('base-armed', armed);
            placeDragons();
        }

        function measure() {
            const next = Math.max(0.4, (screen.clientHeight - FRONT_HEIGHT) / SCENE.height);
            if (next === unit && layout) return;
            unit = next;
            screen.style.setProperty('--unit', `${unit}px`);
            if (layout) { drawWorld(); placeDragons(); }
        }

        function parallax() {
            far.style.transform = `translateX(${-scroller.scrollLeft * FAR}px)`;
            near.style.transform = `translateX(${-scroller.scrollLeft * NEAR}px)`;
        }

        // ---------- the chosen dragon, at the front ----------

        function dropRig() {
            rig?.destroy();
            rig = null;
        }

        // Runs something that covers the home (a task, a game, the book, the garden) without the live dragon behind it.
        async function away(visit) {
            dropRig();
            front.replaceChildren();
            try {
                return await visit();
            } finally {
                settle();
                showFront();
            }
        }

        async function feedDragon(id) {
            armed = false;
            const { fed, says } = await keeper.feed(id, now());
            settle();
            if (chosen !== id) { chosen = id; showFront(says); } else refreshFront(says);
            if (fed) rig?.action('eat');
        }

        async function learnWith(id) {
            const resident = residentOf(id);
            const solved = await away(() => askTask(resident.friend, keeper.grade));
            if (solved) cheer(await keeper.learned(id, 'task', now()));
        }

        async function playWith(id, game) {
            const resident = residentOf(id);
            const { won } = await away(() => playGame(game.id, { friend: resident.friend, grade: keeper.grade }));
            if (won) cheer(await keeper.learned(id, 'game', now()));
        }

        function cheer(says) {
            settle();
            refreshFront(says);
            rig?.action('happy');
        }

        let frontParts = null;

        // Updates what the things at the front show, without taking the live dragon away.
        function refreshFront(reply) {
            const resident = residentOf(chosen);
            if (!resident || !frontParts) return;
            const { says, bowl, slate, post, level } = frontParts;
            says.textContent = reply ?? (resident.rested && resident.mood === 'happy' ? RESTED_TEXT : resident.says);
            bowl.firstElementChild.outerHTML = thingSvg('bowl', { food: resident.food / 100 });
            bowl.setAttribute('aria-label', `Füttern. Futter: ${resident.food} %`);
            slate.firstElementChild.outerHTML = thingSvg('slate', { learning: resident.learning / 100 });
            slate.setAttribute('aria-label', `Aufgabe lösen. Lernen: ${resident.learning} %`);
            post.innerHTML = thingSvg('post', resident);
            level.textContent = `Stufe ${resident.level}`;
            rig?.set({ mood: RIG_MOOD[resident.mood], growth: resident.friend.growth });
        }

        function showFront(reply) {
            dropRig();
            frontParts = null;
            for (const [id, entry] of dragons) entry.button.classList.toggle('base-chosen', id === chosen);
            const resident = residentOf(chosen);
            if (!resident) {
                chosen = null;
                front.replaceChildren(element('p', 'base-hint', residents.length ? 'Tippe einen Drachen an!' : NO_FRIENDS_TEXT));
                return;
            }
            const { friend } = resident;
            const stand = element('div', 'base-stand');
            try {
                rig = mountDragon(stand, friend, { mood: RIG_MOOD[resident.mood], growth: friend.growth });
            } catch (error) {
                console.warn(error);
                stand.innerHTML = dragonSvg(friend, 96);
            }
            const bubble = element('div', 'base-bubble');
            const says = element('p', 'base-says');
            says.setAttribute('role', 'status');
            bubble.append(element('h3', '', friend.name), element('p', 'base-about', resident.about), says);

            const shelf = element('div', 'base-shelf');
            const tagged = (button, text) => { button.append(element('span', 'base-tag', text)); return button; };
            const bowl = tagged(thingButton('bowl', ''), 'Füttern');
            bowl.addEventListener('click', () => feedDragon(friend.id));
            const slate = tagged(thingButton('slate', ''), 'Aufgabe');
            slate.addEventListener('click', () => learnWith(friend.id));
            shelf.append(bowl, slate);
            for (const [index, game] of gamesFor(friend, keeper.grade).entries()) {
                const toy = tagged(thingButton('ball', game.name, { turn: index }), game.name);
                toy.addEventListener('click', () => playWith(friend.id, game));
                shelf.append(toy);
            }
            const growth = element('div', 'base-growth');
            const post = element('span', 'base-post');
            const level = element('span', 'base-tag');
            growth.append(post, level);
            shelf.append(growth);

            const top = element('div', 'base-top');
            top.append(stand, bubble);
            front.replaceChildren(top, shelf);
            frontParts = { says, bowl, slate, post, level };
            refreshFront(reply);
        }

        // ---------- taps ----------

        function tapDragon(id) {
            tell('');
            if (armed) { feedDragon(id); return; }
            chosen = chosen === id ? null : id;
            settle();
            showFront();
        }

        function leave() {
            closed = true;
            dropRig();
            cancelAnimationFrame(pump);
            clearTimeout(boardTimer);
            watcher.disconnect();
            screen.remove();
            done();
        }

        function tapThing(id) {
            const resident = residentOf(chosen);
            if (id === 'exit') leave();
            else if (id === 'gate') away(() => openGarden());
            else if (id === 'lectern') away(() => openBook());
            else if (id === 'basket') {
                if (keeper.food() <= 0 || residents.length === 0) tell(residents.length ? basketText(0) : `${basketText(keeper.food())} ${NO_FRIENDS_TEXT}`);
                else if (resident) feedDragon(chosen);
                else { armed = true; settle(); tell(`${basketText(keeper.food())}. ${TEXTS.pickDragonToFeed}`); }
            } else if (id === 'slate') {
                if (resident) learnWith(chosen); else tell(residents.length ? TEXTS.pickDragonToLearn : NO_FRIENDS_TEXT);
            } else if (id === 'chest') {
                const games = resident ? gamesFor(resident.friend, keeper.grade) : [];
                if (games.length) playWith(chosen, games[chestTurn++ % games.length]);
                else tell(residents.length ? TEXTS.pickDragonToPlay : NO_FRIENDS_TEXT);
            }
        }

        world.addEventListener('click', () => {
            tell('');
            if (!armed && chosen == null) return;
            armed = false;
            chosen = null;
            settle();
            showFront();
        });
        scroller.addEventListener('scroll', parallax, { passive: true });
        const watcher = new ResizeObserver(measure);

        document.body.append(screen);
        measure();
        settle();
        showFront();
        watcher.observe(screen);
        for (const button of things.values()) showSign(button, WELCOME_SECONDS);
        screen.tabIndex = -1;
        screen.focus({ preventScroll: true });
    });
}
