// The dragons' home: a floating rock with caverns, seen from the side. The child pans through the rooms,
// taps a dragon to bring it to the front and looks after it with the things that stand around.
import './base.css';
import { openBook } from '../book/book.js';
import { openAdventure } from '../adventure/adventure.js';
import { DISCOVERIES, SCENE, SIGNS, TEXTS, growthText, keepsakeText } from '../data/base.js';
import { STORY } from '../data/story.js';
import { ISLANDS } from '../data/islands.js';
import { mountDragon } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { emit, on } from '../events.js';
import { gamesFor, playGame } from '../games/games.js';
import { sayGameMissing } from '../games/missing.js';
import { earnStars, earnedStars } from '../garden/earn.js';
import { openGarden } from '../garden/garden.js';
import { spent as spentOnGarden, validGarden } from '../garden/rules.js';
import { missingText } from '../garden/view.js';
import { NO_FRIENDS_TEXT, RESTED_TEXT, basketText, createKeeper } from '../home/keeper.js';
import { askTask } from '../home/task.js';
import { load, update } from '../storage/storage.js';
import { baseLayout, nearestPlace } from './layout.js';
import { isCured, needSigns, wantsBerry } from './needs.js';
import { baseBalance, closedRooms, dig, discover, isOpen, keepsakes, roomLights, tasksLeft, validBase } from './rules.js';
import { placeDrips, restWhenHidden, showTime, timeOfDay } from './ambience.js';
import { carryBerries } from './carry.js';
import { element } from './dom.js';
import { middleOf, showHearts, throwBerry } from './feeding.js';
import { createPainter } from './pictures.js';
import { artPath } from '../art.js';
import { awayId } from '../care/exploring.js';
import { exploreLine } from '../data/explore.js';
import { followPan, paintedLayer, paintedPiece } from '../parallax/layers.js';
import { hollowShift, layerShift, layerWidth } from '../parallax/maths.js';
import { CLOUD_SVG, ISLET_SVG, cloudSpots, cornerPiece, faceSvg, hollowBox, ISLETS_TOP, isletSpots, laddersSvg, ledgePlants, topPlants, vineSpots, vineSvg, wallSvg } from './scene.js';
import { createHomeStage } from './stage3d.js';
import { kitMark } from '../kit/kit.js';
import { THINGS, thingSvg } from './things.js';
import { isWalking, startWalks, stopWalk } from './walks.js';
import { nextWalk, stillAway } from './wander.js';

const FRONT_HEIGHT = 216; // px of the ledge in front, where the chosen dragon stands
const HOME_3D = new URLSearchParams(location.search).has('scene3d'); // trial: the rock and its caverns as a 3D scene (stage3d.js)
const SPEED = { clouds: 0.12, islets: 0.35, vines: 1.2, plants: 1.42 }; // how much the layers behind and in front move with the rooms
const WALL_DEPTH = 0.17; // how far a cavern's back wall lies behind the rock's face
const EAT_SECONDS = 3.4; // the live dragon takes about this long for a berry; a change of its size would interrupt it
const SIGN_SECONDS = 2.6, WELCOME_SECONDS = 4, CHEER_SECONDS = 2.4;
/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };
const boxOf = (growth) => 130 + growth * 50;
const FOOT = 0.14; // share of a picture below the dragon's feet
const LEVELS = ISLANDS.map((island) => island.id);
const DROP_REACH = 95; // scene units around a dragon where a dropped berry is its own

// A thing of the world that can be tapped: its picture, a name for screen readers and a wooden sign.
function thingButton(id, label, state) {
    const button = element('button', `base-thing base-${id}`);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.innerHTML = thingSvg(id, state);
    return button;
}

// The rock with its caverns. Only the painted back walls of open caverns move while the child pans; everything in
// front of them (arches, ladders, the rock's face, plants) is one still sheet, so the graphics memory stays small.
// -> the parts that move, for followPan()
function drawRock(rock, layout, { unit, view, wide, lights }) {
    const moving = [], sheet = element('div', 'base-face');
    const boxOf = (room, className) => {
        const box = hollowBox(room), node = element('div', `${className} ${className}-${room.id}${room.closed ? ` ${className}-closed` : ''}`);
        node.style.cssText = `left:${box.x * unit}px;top:${box.y * unit}px;width:${box.width * unit}px;height:${box.height * unit}px`;
        return { box, node };
    };
    const svg = (text) => { const node = element('div', 'base-sheet'); node.innerHTML = text; return node; };
    const rooms = layout.rooms.map((room) => {
        const { box, node } = boxOf(room, 'base-room');
        const wall = paintedLayer(element('div', 'base-wall'), 'base-cavern', wallSvg());
        node.append(wall);
        if (room.closed) { sheet.append(node); return null; } // nothing moves in there: it belongs to the still sheet
        const { from, to, reach } = hollowShift({ x: box.x * unit, width: box.width * unit, view, scene: wide, depth: WALL_DEPTH });
        wall.style.left = wall.style.right = `${-reach}px`;
        moving.push({ node: wall, from, to });
        return node;
    }).filter(Boolean);
    const arches = layout.rooms.map((room, index) => {
        const { box, node } = boxOf(room, 'base-arch');
        paintedLayer(node, 'base/arch', '');
        const corner = cornerPiece(room, index), stone = paintedPiece('base-corner', corner.art);
        stone.style.cssText = `left:${(corner.x - box.x) * unit}px;width:${corner.size * unit}px`;
        node.append(stone);
        return node;
    });
    const plants = topPlants(layout.width).map((spot) => {
        const plant = paintedPiece('base-top-plant', spot.art);
        plant.style.cssText = `left:${spot.x * unit}px;top:${(spot.y - spot.size) * unit}px;width:${spot.size * unit}px`;
        return plant;
    });
    sheet.append(...arches, svg(laddersSvg(layout)), svg(faceSvg(layout, lights, artPath('base-rock'))), ...plants);
    rock.replaceChildren(...rooms, sheet);
    return moving;
}

/**
 * Opens the home over the map. Resolves when the child leaves through the cave mouth.
 * berry: the child comes from the basket on the map and has a berry in its hand for the dragon it taps.
 */
export async function openBase({ berry = false } = {}) {
    const keeper = await createKeeper({ load, update, earnStars, emit });
    const [earnedAtOpen, gardenAtOpen, homeAtOpen, adventureAtOpen, keptAtOpen] = await Promise.all([earnedStars(), load('garden', null), load('base', null), load('adventure', null), load('keepsakes', null)]);

    return new Promise((done) => {
        const screen = element('div', 'base');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', 'Drachenhöhle');
        screen.style.setProperty('--front', `${FRONT_HEIGHT}px`);
        const clouds = element('div', 'base-far base-clouds');
        const islets = element('div', 'base-far base-islets');
        const scroller = element('div', 'base-scroll');
        const world = element('div', 'base-world');
        const rock = element('div', 'base-rock');
        const near = element('div', 'base-near base-vines');
        const plants = element('div', 'base-near base-plants');
        const stageCanvas = element('canvas', 'base-stage');
        stageCanvas.hidden = true;
        const stage3d = HOME_3D ? createHomeStage(stageCanvas) : null;
        const purse = element('p', 'base-stars');
        const board = element('p', 'base-board');
        board.setAttribute('role', 'status');
        const front = element('div', 'base-front');
        const way = thingButton('exit', SIGNS.exit); // the way out stays in reach wherever the child has panned
        way.classList.add('base-way');
        world.append(stageCanvas, rock);
        scroller.append(world);
        screen.append(clouds, islets, scroller, near, plants, way, purse, board, front);
        const pan = followPan(scroller);

        let unit = 1; // px per scene unit
        let layout = null, drawn = '';
        let residents = [];
        const cured = new Set(); // dragons that became well a moment ago
        let home = validBase(homeAtOpen); // what is discovered
        let stars = Math.max(0, earnedAtOpen - spentOnGarden(validGarden(gardenAtOpen))); // earned stars that the garden has not spent
        let chosen = null; // id of the dragon at the front
        let armed = false; // a berry is in the child's hand
        let rig = null;
        let chestTurn = 0;
        let time = 'day'; // 'day', 'dusk' or 'night': at night the lanterns glow and whoever needs nothing sleeps
        let crystals = keepsakes(adventureAtOpen, LEVELS); // the glitter crystals found in the adventures
        let starLantern = keptAtOpen?.[STORY.keepsake] === true; // the keepsake of the adventure's last place hangs in the pantry
        let strolling = new Map(); // friend id -> where a dragon went on a walk, away from its place (see wander.js)
        let boardTimer = 0, closed = false, busy = false;
        const things = new Map(); // thing id -> button (the tappable ones)
        const dragons = new Map(); // friend id -> { button, picture, look }

        const now = () => Date.now();
        const residentOf = (id) => residents.find((one) => one.friend.id === id);
        // The one dragon that has gone exploring (care/exploring.js): its place shows footprints instead of the dragon.
        let gone = null;
        const goneLine = () => exploreLine('away', residentOf(gone).friend.name);
        async function lookWhoIsAway() {
            const id = await awayId();
            if (id === gone || closed) return;
            gone = id;
            if (chosen === gone) chosen = null;
            settle();
            showFront();
        }

        // Stars are shared with the garden, which may have spent some since we last looked.
        async function readPurse() {
            const [earned, garden, stored] = await Promise.all([earnedStars(), load('garden', null), load('base', null)]);
            stars = Math.max(0, earned - spentOnGarden(validGarden(garden)));
            home = validBase(stored);
            const left = baseBalance(stars, home);
            purse.innerHTML = `${kitMark('star', '⭐')} ${left}`;
            purse.setAttribute('aria-label', `${left} Sterne`);
            purse.setAttribute('aria-label', `${left} Sterne`);
        }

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

        const sizeOf = (friend) => Math.max(48, Math.round(boxOf(friend.growth) * unit));
        // At night a dragon that needs nothing sleeps – unless the child has called it to the front.
        const asleep = (resident) => time === 'night' && resident.friend.id !== chosen && (resident.mood === 'happy' || resident.mood === 'curious');
        const optionsOf = (resident) => ({ growth: resident.friend.growth, mood: asleep(resident) ? 'sleepy' : RIG_MOOD[resident.mood] });

        const painter = createPainter({ root: scroller, sizeOf, optionsOf, isCurrent: (entry) => dragons.get(entry.resident.friend.id) === entry });

        const lookOf = (resident) => `${asleep(resident) ? 'asleep' : resident.mood}/${resident.level}/${Math.round(boxOf(resident.friend.growth) * unit)}`;

        function placeDragons() {
            for (const [id, entry] of dragons) {
                if (!residentOf(id)) { painter.unwatch(entry); entry.button.remove(); dragons.delete(id); }
            }
            for (const place of layout.places) {
                const resident = residentOf(place.id);
                let entry = dragons.get(place.id);
                if (!entry) {
                    const button = element('button', 'base-dragon');
                    button.type = 'button';
                    const picture = element('span', 'base-picture');
                    const blanket = element('span', 'base-blanket'), need = element('span', 'base-need');
                    blanket.innerHTML = thingSvg('blanket');
                    need.hidden = true;
                    button.append(picture, blanket, need);
                    button.addEventListener('click', (event) => { event.stopPropagation(); tapDragon(place.id); });
                    entry = { button, picture, need, signs: '', look: '', resident: null, seen: false, moving: false, waiting: false };
                    dragons.set(place.id, entry);
                    world.append(button);
                    painter.watch(entry);
                }
                const isGone = place.id === gone;
                entry.button.setAttribute('aria-label', isGone ? goneLine() : `${resident.friend.name}: ${resident.says}`);
                entry.button.classList.toggle('base-gone', isGone);
                // a dragon on a walk stands where it went; one that is sent somewhere else goes there at once
                const x = strolling.get(place.id)?.x ?? place.x;
                if (entry.x !== x) {
                    stopWalk(entry);
                    entry.x = x;
                }
                entry.button.style.left = `${x * unit}px`;
                entry.button.style.bottom = `${(SCENE.height - place.floor - 6 - boxOf(resident.friend.growth) * FOOT) * unit}px`;
                entry.button.classList.toggle('base-chosen', place.id === chosen);
                entry.button.classList.toggle('base-asleep', asleep(resident));
                const signs = needSigns(resident), shown = `${signs.berry ? 'berry ' : ''}${signs.slate ? 'task' : ''}`.trim();
                entry.button.dataset.mood = resident.mood;
                entry.button.classList.toggle('base-resting-dragon', signs.resting);
                if (entry.signs !== shown) {
                    entry.signs = shown;
                    entry.need.innerHTML = shown.split(' ').filter(Boolean).map((id) => thingSvg(id)).join('');
                    entry.need.hidden = !shown;
                }
                if (entry.look !== lookOf(resident)) {
                    entry.look = lookOf(resident);
                    painter.paint(entry, resident);
                }
            }
        }

        function placeThings() {
            for (const button of world.querySelectorAll('.base-thing, .base-decor')) button.remove();
            things.clear();
            for (const room of layout.rooms) {
                for (const { id, x, lift = 0 } of room.things) {
                    if (id === 'starlamp' && !starLantern) continue;
                    // rubble closes a cavern: it names the work, what it costs, and shrinks with every solved task
                    const work = id === 'rubble' ? DISCOVERIES.find((one) => one.room === room.id) : null;
                    const name = work ? `${work.name} · ${work.cost} ⭐` : SIGNS[id];
                    const tappable = name != null;
                    const node = tappable ? thingButton(id, name, { food: keeper.food(), found: crystals, left: work ? tasksLeft(home, work.id) / work.tasks : 1 }) : element('span', `base-decor base-${id}`);
                    if (tappable) {
                        node.append(element('span', 'base-sign', name));
                        if (work) node.classList.toggle('base-ready', isOpen(home, work.id));
                        if (id === 'basket') carryBerries(node, { screen, canCarry: () => !busy && keeper.food() > 0 && residents.length > 0, dropped: berryDropped }); // first, so the end of a carry is not taken for a tap
                        node.addEventListener('click', (event) => { event.stopPropagation(); showSign(node); if (work) explore(work); else tapThing(id); });
                        things.set(work ? `rubble/${work.id}` : id, node);
                    } else {
                        node.innerHTML = thingSvg(id);
                    }
                    node.style.left = `${x * unit}px`;
                    node.style.bottom = `${(SCENE.height - room.floor - 6 + lift) * unit}px`;
                    node.style.width = `${THINGS[id].width * unit}px`;
                    world.append(node);
                }
            }
        }

        function drawWorld() {
            const wide = layout.width * unit;
            world.style.width = `${wide}px`;
            const view = scroller.clientWidth, moving = [];
            world.classList.toggle('base-pans', wide > view);
            moving.push(...drawRock(rock, layout, { unit, view, wide, lights: roomLights(home) }));
            for (const [node, speed] of [[clouds, SPEED.clouds], [islets, SPEED.islets], [near, SPEED.vines], [plants, SPEED.plants]]) {
                node.style.width = `${layerWidth(view, wide, speed)}px`;
                moving.push({ node, ...layerShift(view, wide, speed) });
            }
            islets.style.top = `${ISLETS_TOP * unit}px`;
            near.style.top = `${58 * unit}px`;
            const across = (speed) => layerWidth(view, wide, speed) / unit;
            const image = (node, address) => { const picture = new Image(); picture.alt = ''; picture.src = address; node.append(picture); };
            clouds.replaceChildren(...cloudSpots(across(SPEED.clouds)).map((spot, index) => {
                const cloud = paintedLayer(element('span', 'base-cloud'), spot.art, CLOUD_SVG, image);
                cloud.style.cssText = `left:${spot.x * unit}px;top:${spot.y * unit}px;width:${130 * unit}px;animation-delay:${-index * 7}s`;
                return cloud;
            }));
            islets.replaceChildren(...isletSpots(across(SPEED.islets)).map((spot) => {
                const islet = paintedLayer(element('span', 'base-islet'), spot.art, ISLET_SVG, image);
                islet.style.cssText = `left:${(spot.x - spot.size / 2) * unit}px;top:${(spot.y - ISLETS_TOP) * unit}px;width:${spot.size * unit}px`;
                return islet;
            }));
            near.replaceChildren(...vineSpots(across(SPEED.vines)).map((spot, index) => {
                const vine = paintedLayer(element('span', 'base-vine'), spot.art, vineSvg(spot.long), image);
                vine.style.cssText = `left:${spot.x * unit}px;height:${spot.long * unit}px;animation-delay:${-index * 1.3}s`;
                return vine;
            }));
            plants.replaceChildren(...ledgePlants(across(SPEED.plants)).map((spot) => {
                const plant = paintedPiece('base-plant', spot.art);
                plant.style.cssText = `left:${spot.x * unit}px;height:${spot.height * unit}px;transform:translateX(-50%)${spot.turned ? ' scaleX(-1)' : ''}`;
                return plant;
            }));
            pan.set(moving);
            placeDrips(world, layout, unit);
            for (const old of world.querySelectorAll('.base-light')) old.remove();
            for (const room of layout.rooms) {
                if (room.closed) continue;
                const light = element('span', 'base-light');
                light.style.cssText = `--light:${roomLights(home)[room.id] ?? '#ffe28c'};left:${(room.x + room.width / 2) * unit}px;top:${(room.floor - SCENE.roomHeight + 40) * unit}px;width:${90 * unit}px;animation-delay:${-(room.x % 7) * 0.4}s`;
                world.append(light);
            }
            placeThings();
            for (const entry of dragons.values()) world.append(entry.button); // dragons stand in front of the things
            if (stage3d) {
                // the daylight that falls in through the cave mouth lies over the 3D scene as the drawn rock has it
                world.querySelector('.base-daylight')?.remove();
                const day = element('span', 'base-daylight');
                day.style.cssText = `left:${-60 * unit}px;top:${(SCENE.upperFloor - SCENE.roomHeight) * unit}px;width:${170 * unit}px;height:${SCENE.roomHeight * unit}px`;
                stageCanvas.after(day);
            }
            stage3d?.show(layout, { unit, viewWidth: scroller.clientWidth, viewHeight: scroller.clientHeight, lights: roomLights(home) });
        }

        // Reads who lives here and how they feel, and puts everybody where they belong.
        function settle() {
            const before = new Map(residents.map((one) => [one.friend.id, one.mood]));
            residents = keeper.residents(now());
            for (const one of residents) if (isCured(before.get(one.friend.id), one.mood)) cured.add(one.friend.id);
            time = timeOfDay();
            showTime(screen, time);
            layout = baseLayout(residents, closedRooms(home));
            strolling = stillAway(layout, strolling);
            const state = `${layout.rooms.length}/${JSON.stringify(home)}/${crystals.join()}/${starLantern}`;
            if (drawn !== state) { drawn = state; drawWorld(); }
            things.get('basket').firstElementChild.outerHTML = thingSvg('basket', { food: keeper.food() });
            things.get('basket').classList.toggle('base-armed', armed);
            // an empty basket and a dragon that waits for a berry: the way to the map shows itself
            things.get('exit')?.classList.toggle('base-ready', keeper.food() <= 0 && !!wantsBerry(residents));
            placeDragons();
            for (const id of cured) celebrate(id);
        }

        // A dragon that is well again jumps for joy where it stands; the one at the front says so too.
        function celebrate(id) {
            const button = dragons.get(id)?.button;
            if (!button || button.classList.contains('base-cured')) return;
            button.classList.add('base-cured');
            // it may move to another nest now: the one at the front stays in sight
            if (id === chosen) scroller.scrollTo({ left: dragons.get(id).x * unit - scroller.clientWidth / 2, behavior: 'smooth' });
            setTimeout(() => { button.classList.remove('base-cured'); cured.delete(id); }, CHEER_SECONDS * 1000);
        }

        function measure() {
            const next = Math.max(0.4, (screen.clientHeight - FRONT_HEIGHT) / SCENE.height);
            if (next === unit && layout) return;
            unit = next;
            screen.style.setProperty('--unit', `${unit}px`);
            if (layout) { drawWorld(); placeDragons(); }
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
                lookWhoIsAway();
            }
        }

        // One thing at a time: a second tap while a berry is on its way or a panel opens does nothing.
        async function once(act) {
            if (busy) return;
            busy = true;
            try { await act(); } finally { busy = false; }
        }

        // from: where the berry comes from on the screen – the finger that let it go, the basket or the bowl.
        const feedDragon = (id, from) => once(async () => {
            armed = false;
            if (chosen !== id) { chosen = id; showFront(); }
            const { fed, says } = await keeper.feed(id, now());
            const stand = frontParts?.stand;
            if (!fed || !stand) {
                settle();
                refreshFront(says);
                stand?.classList.add('base-full');
                setTimeout(() => stand?.classList.remove('base-full'), 600);
                return;
            }
            await throwBerry(screen, from ?? middleOf(frontParts.bowl), stand);
            showHearts(stand);
            const eater = rig;
            eater?.action('eat');
            frontParts?.says.replaceChildren(says);
            settle();
            // it eats in peace; then it may have grown or become well
            setTimeout(() => { if (rig === eater && chosen === id) refreshFront(says); }, EAT_SECONDS * 1000);
        });

        const learnWith = (id) => once(async () => {
            const resident = residentOf(id);
            const solved = await away(() => askTask(resident.friend, keeper.grade));
            if (solved) await cheer(await keeper.learned(id, 'task', now()));
        });

        const playWith = (id, game) => once(async () => {
            const resident = residentOf(id);
            const { won, missing } = await away(() => playGame(game.id, { friend: resident.friend, grade: keeper.grade }));
            if (missing) sayGameMissing();
            if (won) await cheer(await keeper.learned(id, 'game', now(), game.id));
        });

        // The long game: an island to explore together. It pays its own stars and growth.
        // level: where a passage leads; without one the adventure takes the level that is next for this dragon.
        const adventureWith = (id, level) => once(async () => {
            const resident = residentOf(id);
            await away(async () => {
                await openAdventure({ friend: resident.friend, grade: keeper.grade, level });
                crystals = keepsakes(await load('adventure', null), LEVELS);
                await keeper.reload();
                await readPurse();
            });
        });

        // ---------- discovering the home ----------

        // The dragon digs while the child solves tasks; the stars are paid when the work is done.
        const explore = (work) => once(async () => {
            await readPurse();
            if (!isOpen(home, work.id)) { tell(TEXTS.notYet); return; }
            const missing = work.cost - baseBalance(stars, home);
            if (missing > 0) { tell(missingText(missing)); return; }
            const helper = residentOf(chosen) ?? residents.find((one) => one.friend.id !== gone); // never the dragon that is away exploring
            if (!helper) { tell(NO_FRIENDS_TEXT); return; }
            await away(async () => {
                while (tasksLeft(home, work.id) > 0) {
                    if (!(await askTask(helper.friend, keeper.grade))) break;
                    await keeper.learned(helper.friend.id, 'task', now());
                    home = validBase(await update('base', null, (stored) => dig(validBase(stored), work.id)));
                }
                await readPurse();
            });
            if (tasksLeft(home, work.id) > 0) tell(TEXTS.digLater);
            else if (work.looks.length) showLooks(work, helper);
            else await finishWork(work, true, helper);
        });

        async function finishWork(work, look, helper) {
            await readPurse();
            home = validBase(await update('base', null, (stored) => discover(validBase(stored), stars, work.id, look)));
            await readPurse();
            settle();
            showFront();
            if (home.done[work.id]) tell(`${helper.friend.name}: ${work.line}`);
        }

        // The child chooses how the lantern of the new room shines.
        function showLooks(work, helper) {
            dropRig();
            frontParts = null;
            const row = element('div', 'base-shelf base-looks');
            for (const look of work.looks) {
                const choice = thingButton('lantern', look.name, { color: look.color });
                choice.append(element('span', 'base-tag', look.name));
                choice.addEventListener('click', () => once(() => finishWork(work, look.id, helper)));
                row.append(choice);
            }
            front.replaceChildren(element('p', 'base-hint', TEXTS.chooseLight), row);
        }

        async function cheer(says) {
            await readPurse();
            settle();
            refreshFront(says);
            rig?.action('happy');
        }

        let frontParts = null;

        // Updates what the things at the front show, without taking the live dragon away.
        function refreshFront(reply) {
            const resident = residentOf(chosen);
            if (!resident || !frontParts) return;
            const { says, bowl, slate, growth, stand } = frontParts;
            const well = cured.has(chosen);
            stand.classList.toggle('base-resting-dragon', needSigns(resident).resting);
            says.textContent = (well ? TEXTS.cured : reply) ?? (resident.rested && resident.mood === 'happy' ? RESTED_TEXT : resident.says);
            bowl.firstElementChild.outerHTML = thingSvg('bowl', { food: resident.food / 100 });
            bowl.setAttribute('aria-label', `Füttern. Futter: ${resident.food} %`);
            slate.firstElementChild.outerHTML = thingSvg('slate', { learning: resident.learning / 100 });
            slate.setAttribute('aria-label', `Aufgabe lösen. Lernen: ${resident.learning} %`);
            growth.show(resident);
            rig?.set({ mood: RIG_MOOD[resident.mood], growth: resident.friend.growth });
            if (well) rig?.action('happy');
        }

        // How the dragon grows: from this level, along the bar, to the next one. Tapped, the dragon says what is missing.
        function growthBar(tell) {
            const node = element('button', 'base-growth');
            node.type = 'button';
            const from = element('span'), bar = element('span', 'base-bar'), fill = element('span'), to = element('span');
            bar.append(fill);
            node.append(from, bar, to);
            let line = '';
            node.addEventListener('click', () => tell(line));
            return {
                node,
                show({ level, progress, tasksLeft }) {
                    line = growthText(level, tasksLeft);
                    from.textContent = `Stufe ${level}`;
                    to.textContent = tasksLeft ? `${level + 1}` : '★';
                    fill.style.width = `${Math.round(progress * 100)}%`;
                    node.setAttribute('aria-label', `Stufe ${level}. ${line}`);
                },
            };
        }

        function showFront(reply) {
            dropRig();
            frontParts = null;
            for (const [id, entry] of dragons) entry.button.classList.toggle('base-chosen', id === chosen);
            const resident = residentOf(chosen);
            if (!resident) {
                chosen = null;
                const waiting = keeper.food() <= 0 && wantsBerry(residents);
                front.replaceChildren(element('p', 'base-hint', waiting ? TEXTS.berriesOutside : residents.length ? 'Tippe einen Drachen an!' : NO_FRIENDS_TEXT));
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
            const cover = element('span', 'base-blanket');
            cover.innerHTML = thingSvg('blanket');
            stand.append(cover);
            const bubble = element('div', 'base-bubble');
            const says = element('p', 'base-says');
            says.setAttribute('role', 'status');
            const name = element('h3', '', friend.name);
            name.append(' ', element('small', '', resident.kind));
            const growth = growthBar((text) => { says.textContent = text; });
            bubble.append(name, element('p', 'base-about', resident.about), growth.node, says);

            const shelf = element('div', 'base-shelf');
            const tagged = (button, text) => { button.append(element('span', 'base-tag', text)); return button; };
            const bowl = tagged(thingButton('bowl', ''), 'Füttern');
            bowl.addEventListener('click', () => feedDragon(friend.id));
            const slate = tagged(thingButton('slate', ''), 'Aufgabe');
            slate.addEventListener('click', () => learnWith(friend.id));
            shelf.append(bowl, slate);
            for (const game of gamesFor(friend, keeper.grade)) {
                const toy = tagged(thingButton('toy', game.name, { game: game.id }), game.name);
                toy.addEventListener('click', () => playWith(friend.id, game));
                shelf.append(toy);
            }

            const map = tagged(thingButton('map', 'Abenteuer'), 'Abenteuer');
            map.addEventListener('click', () => adventureWith(friend.id));
            shelf.append(map);

            const top = element('div', 'base-top');
            top.append(stand, bubble);
            // more toys than fit: an arrow at the edge where the row goes on, which also moves it along
            const row = element('div', 'base-row');
            const arrow = (way, label) => {
                const button = element('button', 'base-arrow', way < 0 ? '‹' : '›');
                button.type = 'button';
                button.setAttribute('aria-label', label);
                button.addEventListener('click', () => shelf.scrollBy({ left: way * shelf.clientWidth * 0.7, behavior: 'smooth' }));
                return button;
            };
            const back = arrow(-1, 'Zurück blättern'), on = arrow(1, 'Mehr Spielsachen');
            row.append(back, shelf, on);
            front.replaceChildren(top, row);
            const cue = () => {
                back.hidden = shelf.scrollLeft < 4;
                on.hidden = shelf.scrollLeft + shelf.clientWidth > shelf.scrollWidth - 4;
            };
            shelf.addEventListener('scroll', cue, { passive: true });
            cue();
            frontParts = { says, bowl, slate, growth, stand };
            refreshFront(reply);
        }

        // ---------- taps ----------

        function tapDragon(id) {
            tell('');
            if (id === gone) { tell(goneLine()); return; }
            if (armed) { feedDragon(id, middleOf(things.get('basket'))); return; }
            chosen = chosen === id ? null : id;
            settle();
            showFront();
        }

        // Now and then a dragon walks over to another cavern, or back home.
        const stopWalks = startWalks({
            pick() {
                if (closed || busy || !layout || time === 'night') return null;
                // who needs something waits where it is looked after; the dragon at the front stays where it stands
                const staying = new Set(residents.filter((one) => one.mood === 'sick' || one.mood === 'hungry' || one.friend.id === chosen || one.friend.id === gone
                    || (dragons.has(one.friend.id) && isWalking(dragons.get(one.friend.id)))).map((one) => one.friend.id));
                return nextWalk(layout, strolling, staying, Math.random);
            },
            entryOf: (id) => dragons.get(id),
            unitOf: () => unit,
            went(walk) { if (walk.home) strolling.delete(walk.id); else strolling.set(walk.id, walk); },
        });

        // A daily goal finished while the home is open pays stars and berries: show them at once.
        // given while an adventure lies over the home: the next settle() hangs it up
        const stopKeepsakes = on('keepsake:earned', ({ id }) => { if (id === STORY.keepsake) starLantern = true; });
        const stopListening = on('quest:done', async () => {
            if (closed) return;
            await keeper.reload();
            await readPurse();
            if (!closed && !busy) settle();
        });

        // Coming back to the page may be at another time of day.
        const stopResting = restWhenHidden(screen, () => { if (!closed && !busy) settle(); });

        function leave() {
            closed = true;
            stopResting();
            stopListening();
            stopKeepsakes();
            stopWalks();
            dropRig();
            painter.stop();
            clearTimeout(boardTimer);
            watcher.disconnect();
            pan.stop();
            stage3d?.leave();
            screen.remove();
            done();
        }

        function tapThing(id) {
            const resident = residentOf(chosen);
            if (id === 'exit') leave();
            else if (id === 'gate') once(() => away(async () => { await openGarden(); await readPurse(); }));
            else if (id === 'tunnel') {
                if (resident) adventureWith(chosen, DISCOVERIES.find((one) => one.room === 'sea').level); else tell(residents.length ? TEXTS.pickDragonToExplore : NO_FRIENDS_TEXT);
            }
            else if (id === 'lectern') once(() => away(() => openBook()));
            else if (id === 'starlamp') tell(TEXTS.starLantern);
            else if (id === 'crystals') tell(keepsakeText(crystals.filter(Boolean).length, crystals.length));
            else if (id === 'basket') {
                if (keeper.food() <= 0 || residents.length === 0) tell(residents.length ? basketText(0) : `${basketText(keeper.food())} ${NO_FRIENDS_TEXT}`);
                else if (resident) feedDragon(chosen, middleOf(things.get('basket')));
                else { armed = true; settle(); tell(`${basketText(keeper.food())}. ${TEXTS.pickDragonToFeed}`); }
            } else if (id === 'slate') {
                if (resident) learnWith(chosen); else tell(residents.length ? TEXTS.pickDragonToLearn : NO_FRIENDS_TEXT);
            } else if (id === 'chest') {
                const games = resident ? gamesFor(resident.friend, keeper.grade) : [];
                if (games.length) playWith(chosen, games[chestTurn++ % games.length]);
                else tell(residents.length ? TEXTS.pickDragonToPlay : NO_FRIENDS_TEXT);
            }
        }

        // Where every dragon is on the screen right now (a walker may be on its way), in scene units.
        const standing = (box) => layout.places.map((place) => {
            const at = dragons.get(place.id).button.getBoundingClientRect();
            return { ...place, x: (at.left + at.width / 2 - box.left) / unit };
        });

        // A berry carried from the basket and let go on a dragon feeds it.
        function berryDropped(x, y) {
            const box = world.getBoundingClientRect();
            const place = nearestPlace(standing(box), (x - box.left) / unit, (y - box.top) / unit, DROP_REACH, (one) => boxOf(residentOf(one.id).friend.growth) * 0.6);
            if (place?.id === gone) tell(goneLine()); else if (place) feedDragon(place.id, { x, y }); else tell(TEXTS.pickDragonToFeed);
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
        if (stage3d) scroller.addEventListener('scroll', () => stage3d.look(scroller.scrollLeft), { passive: true });
        const watcher = new ResizeObserver(measure);

        purse.innerHTML = `${kitMark('star', '⭐')} ${baseBalance(stars, home)}`;
        purse.setAttribute('aria-label', `${baseBalance(stars, home)} Sterne`);
        document.body.append(screen);
        measure();
        settle();
        showFront();
        lookWhoIsAway();
        // on a tall screen the scene is wide: start where the dragon that needs most can be seen whole
        const first = layout.places.find((place) => place.id === residents[0]?.friend.id);
        if (first && first.x * unit + sizeOf(residents[0].friend) / 2 > scroller.clientWidth - 8) {
            scroller.scrollLeft = first.x * unit - scroller.clientWidth / 2;
        }
        watcher.observe(screen);
        for (const button of things.values()) showSign(button, WELCOME_SECONDS);
        if (berry) tapThing('basket');
        screen.tabIndex = -1;
        screen.focus({ preventScroll: true });
    });
}
