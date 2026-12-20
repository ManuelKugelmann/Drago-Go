// The dragons' home: a floating rock with caverns, seen from the side. The child pans through the rooms,
// taps a dragon to bring it to the front and looks after it with the things that stand around.
import './base.css';
import { openBook } from '../book/book.js';
import { openAdventure } from '../adventure/adventure.js';
import { SCENE, SIGNS, TEXTS } from '../data/base.js';
import { dragonImage, dragonStripSteps, mountDragon } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { emit } from '../events.js';
import { gamesFor, playGame } from '../games/games.js';
import { earnStars } from '../garden/earn.js';
import { openGarden } from '../garden/garden.js';
import { NO_FRIENDS_TEXT, RESTED_TEXT, basketText, createKeeper } from '../home/keeper.js';
import { askTask } from '../home/task.js';
import { load, update } from '../storage/storage.js';
import { baseLayout, nearestPlace } from './layout.js';
import { CLOUD_SVG, cloudSpots, rockSvg, skySvg, vineSpots, vineSvg } from './scene.js';
import { THINGS, thingSvg } from './things.js';

const FRONT_HEIGHT = 200; // px of the ledge in front, where the chosen dragon stands
const FAR = 0.35, NEAR = 1.2; // how much the layers behind and in front move with the rooms
const SIGN_SECONDS = 2.6, WELCOME_SECONDS = 4;
/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };
const boxOf = (growth) => 130 + growth * 50;
const FOOT = 0.14; // share of a picture below the dragon's feet
const BODY = 0.56; // share of a picture's width that can be tapped, so neighbours and things stay reachable
const STRIP_MAX = 128; // px: a moving picture is painted no larger than this and stretched
const STRIPS_KEPT = 24;
const DRAG_START = 10; // px a finger moves before a tap on the basket becomes carrying a berry
const DROP_REACH = 95; // scene units around a dragon where a dropped berry is its own

// Moving pictures that are already painted, by friend and look: opening the home again costs nothing.
const strips = new Map(); // scene units of a dragon's picture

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
    const keeper = await createKeeper({ load, update, earnStars, emit });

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
        const way = thingButton('exit', SIGNS.exit); // the way out stays in reach wherever the child has panned
        way.classList.add('base-way');
        world.append(rock);
        scroller.append(world);
        screen.append(far, scroller, near, way, board, front);

        let unit = 1; // px per scene unit
        let layout = null;
        let residents = [];
        let chosen = null; // id of the dragon at the front
        let armed = false; // a berry is in the child's hand
        let rig = null;
        let chestTurn = 0;
        let boardTimer = 0, pump = 0, closed = false, busy = false;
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

        const sizeOf = (friend) => Math.max(48, Math.round(boxOf(friend.growth) * unit));
        const optionsOf = (resident) => ({ growth: resident.friend.growth, mood: RIG_MOOD[resident.mood] });

        // A dragon's picture: at once a still. One picture is painted per frame.
        function paintDragon(entry, resident) {
            const { friend } = resident;
            const size = sizeOf(friend), look = entry.look;
            entry.resident = resident;
            entry.button.style.width = `${Math.max(48, size * BODY)}px`;
            entry.button.style.height = `${size}px`;
            entry.picture.style.width = entry.picture.style.height = `${size}px`;
            entry.moving = false;
            jobs.push(() => {
                if (closed || dragons.get(friend.id) !== entry || entry.look !== look) return;
                try {
                    entry.picture.replaceChildren(dragonImage(friend, size, optionsOf(resident)));
                } catch (error) {
                    console.warn(error);
                    entry.picture.innerHTML = dragonSvg(friend, size);
                    entry.moving = true; // nothing more to paint
                    return;
                }
                if (entry.seen) animate(entry);
            });
            runJobs();
        }

        // The still becomes a moving strip, but only for dragons the child can see; one picture of it per frame.
        function animate(entry) {
            if (entry.moving || entry.waiting) return;
            entry.waiting = true;
            const { friend } = entry.resident, look = entry.look;
            const key = `${friend.id}/${look}`, size = sizeOf(friend);
            let painting = null;
            const step = () => {
                if (closed || dragons.get(friend.id) !== entry || entry.look !== look) { entry.waiting = false; return; }
                let strip = strips.get(key);
                try {
                    if (!strip) {
                        painting = painting ?? dragonStripSteps(friend, Math.min(size, STRIP_MAX), optionsOf(entry.resident));
                        if (painting.next()) { jobs.push(step); return; }
                        strip = painting;
                        strips.set(key, strip);
                        if (strips.size > STRIPS_KEPT) strips.delete(strips.keys().next().value);
                    }
                } catch (error) {
                    console.warn(error);
                    entry.waiting = false;
                    entry.moving = true;
                    return;
                }
                entry.waiting = false;
                strip.canvas.style.width = `${size * strip.frames}px`;
                strip.canvas.style.height = `${size}px`;
                strip.canvas.style.animation = `base-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
                strip.canvas.style.animationDelay = `${-((friend.seed ?? 0) % 24) / 10}s`;
                entry.picture.replaceChildren(strip.canvas);
                entry.moving = true;
            };
            jobs.push(step);
            runJobs();
        }

        const inView = new IntersectionObserver((seen) => {
            for (const one of seen) {
                const entry = [...dragons.values()].find((dragon) => dragon.button === one.target);
                if (!entry) continue;
                entry.seen = one.isIntersecting;
                if (entry.seen && entry.resident && entry.picture.firstChild) animate(entry);
            }
        }, { root: scroller });

        const lookOf = (resident) => `${resident.mood}/${resident.level}/${Math.round(boxOf(resident.friend.growth) * unit)}`;

        function placeDragons() {
            for (const [id, entry] of dragons) {
                if (!residentOf(id)) { inView.unobserve(entry.button); entry.button.remove(); dragons.delete(id); }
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
                    entry = { button, picture, look: '', resident: null, seen: false, moving: false, waiting: false };
                    dragons.set(place.id, entry);
                    world.append(button);
                    inView.observe(button);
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
                        if (id === 'basket') carryBerries(node); // first, so the end of a carry is not taken for a tap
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
            for (const [index, spot] of cloudSpots(layout.width).entries()) {
                const cloud = element('span', 'base-cloud');
                cloud.innerHTML = CLOUD_SVG;
                cloud.style.cssText = `left:${spot.x * unit}px;top:${spot.y * unit}px;width:${160 * unit}px;animation-delay:${-index * 7}s`;
                far.append(cloud);
            }
            near.style.width = `${wide * NEAR}px`;
            near.replaceChildren(...vineSpots(layout.width * NEAR).map((spot, index) => {
                const vine = element('span', 'base-vine');
                vine.innerHTML = vineSvg(spot.long);
                vine.style.cssText = `left:${spot.x * unit}px;top:${60 * unit}px;width:${40 * unit}px;animation-delay:${-index * 1.3}s`;
                return vine;
            }));
            for (const light of world.querySelectorAll('.base-light')) light.remove();
            for (const room of layout.rooms) {
                const light = element('span', 'base-light');
                light.style.cssText = `left:${(room.x + room.width / 2) * unit}px;top:${(room.floor - SCENE.roomHeight + 40) * unit}px;width:${90 * unit}px;animation-delay:${-(room.x % 7) * 0.4}s`;
                world.append(light);
            }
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

        // One thing at a time: a second tap while a berry is on its way or a panel opens does nothing.
        async function once(act) {
            if (busy) return;
            busy = true;
            try { await act(); } finally { busy = false; }
        }

        const feedDragon = (id) => once(async () => {
            armed = false;
            const { fed, says } = await keeper.feed(id, now());
            settle();
            if (chosen !== id) { chosen = id; showFront(says); } else refreshFront(says);
            if (fed) rig?.action('eat');
        });

        const learnWith = (id) => once(async () => {
            const resident = residentOf(id);
            const solved = await away(() => askTask(resident.friend, keeper.grade));
            if (solved) cheer(await keeper.learned(id, 'task', now()));
        });

        const playWith = (id, game) => once(async () => {
            const resident = residentOf(id);
            const { won } = await away(() => playGame(game.id, { friend: resident.friend, grade: keeper.grade }));
            if (won) cheer(await keeper.learned(id, 'game', now(), game.id));
        });

        // The long game: an island to explore together. It pays its own stars and growth.
        const adventureWith = (id) => once(async () => {
            const resident = residentOf(id);
            await away(async () => {
                await openAdventure({ friend: resident.friend, grade: keeper.grade });
                await keeper.reload();
            });
        });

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
            const growth = element('div', 'base-growth');
            const post = element('span', 'base-post');
            const level = element('span', 'base-tag');
            growth.append(element('h3', '', friend.name), level, post);
            bubble.append(growth, element('p', 'base-about', resident.about), says);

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

            const map = tagged(thingButton('map', 'Abenteuer'), 'Abenteuer');
            map.addEventListener('click', () => adventureWith(friend.id));
            shelf.append(map);

            const top = element('div', 'base-top');
            top.append(stand, bubble);
            front.replaceChildren(top, shelf);
            // more toys than fit: the row fades out at the edge where it goes on
            const fade = () => shelf.classList.toggle('base-more', shelf.scrollLeft + shelf.clientWidth < shelf.scrollWidth - 4);
            shelf.addEventListener('scroll', fade, { passive: true });
            fade();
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
            inView.disconnect();
            screen.remove();
            done();
        }

        function tapThing(id) {
            const resident = residentOf(chosen);
            if (id === 'exit') leave();
            else if (id === 'gate') once(() => away(() => openGarden()));
            else if (id === 'lectern') once(() => away(() => openBook()));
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

        // A berry can be carried from the basket and dropped on a dragon.
        function carryBerries(basket) {
            let from = null, berry = null, carried = false;
            const follow = (event) => { berry.style.left = `${event.clientX}px`; berry.style.top = `${event.clientY}px`; };
            basket.addEventListener('pointerdown', (event) => {
                if (busy || keeper.food() <= 0 || residents.length === 0) return;
                from = { x: event.clientX, y: event.clientY };
                basket.setPointerCapture(event.pointerId);
            });
            basket.addEventListener('pointermove', (event) => {
                if (!from) return;
                if (!berry && Math.hypot(event.clientX - from.x, event.clientY - from.y) > DRAG_START) {
                    berry = element('span', 'base-carried');
                    berry.innerHTML = thingSvg('berry');
                    screen.append(berry);
                }
                if (berry) follow(event);
            });
            const drop = (event) => {
                if (berry) {
                    const box = world.getBoundingClientRect();
                    const place = event.type === 'pointerup' ? nearestPlace(layout.places, (event.clientX - box.left) / unit, (event.clientY - box.top) / unit,
                        DROP_REACH, (one) => boxOf(residentOf(one.id).friend.growth) * 0.6) : null;
                    berry.remove();
                    carried = true;
                    if (place) feedDragon(place.id); else tell(TEXTS.pickDragonToFeed);
                }
                from = berry = null;
            };
            basket.addEventListener('pointerup', drop);
            basket.addEventListener('pointercancel', drop);
            // the click that ends a carry is not a tap on the basket
            basket.addEventListener('click', (event) => { if (carried) { carried = false; event.stopImmediatePropagation(); } }, true);
        }

        world.addEventListener('click', () => {
            tell('');
            if (!armed && chosen == null) return;
            armed = false;
            chosen = null;
            settle();
            showFront();
        });
        way.addEventListener('click', leave);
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
