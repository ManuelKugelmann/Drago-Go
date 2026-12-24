// The dragons' home: a rock with caverns, seen from the side. The child pans through the rooms and taps a
// dragon: the camera flies into its cavern's world, and the dragon comes and says what it would like (world/).
import './base.css';
import { openBook } from '../book/book.js';
import { openAdventure } from '../adventure/adventure.js';
import { DISCOVERIES, KIN, SCENE, SIGNS, TEXTS, keepsakeText, kinText } from '../data/base.js';
import { CATEGORIES } from '../data/dragons.js';
import { calm } from '../calm.js';
import { count, fly } from '../motion.js';
import { STORY } from '../data/story.js';
import { ISLANDS } from '../data/islands.js';
import { WORLDS } from '../data/worlds.js';
import { natureOf } from '../dragons/canvas.js';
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
import { baseLayout, homeSize, nearestPlace } from './layout.js';
import { isCured, needSigns, wantsBerry } from './needs.js';
import { baseBalance, closedRooms, dig, discover, isOpen, keepsakes, roomLights, tasksLeft, validBase } from './rules.js';
import { placeDrips, restWhenHidden, showTime, timeOfDay } from './ambience.js';
import { carryBerries } from './carry.js';
import { element } from './dom.js';
import { middleOf, showHearts, throwBerry } from './feeding.js';
import { loadThings } from './painted.js';
import { createPainter } from './pictures.js';
import { artPath, setArt } from '../art.js';
import { awayId } from '../care/exploring.js';
import { exploreLine } from '../data/explore.js';
import { paintedLayer, paintedPiece } from '../parallax/layers.js';
import { layerWidth } from '../parallax/maths.js';
import { CLOUD_SVG, ISLET_SVG, cloudSpots, cornerPiece, faceSvg, hollowBox, ISLETS_TOP, isletSpots, laddersSvg, ledgePlants, MOUTH_PLANTS, topPlants, vineSpots, vineSvg, wallSvg } from './scene.js';
import { meetOnLedge } from './ledge.js';
import { kitMark } from '../kit/kit.js';
import { placeSigns, shiftInto } from './signs.js';
import { THINGS, thingSvg } from './things.js';
import { createHomeView } from './view.js';
import { startPlaying } from './playmates.js';
import { isWalking, startWalks, stopWalk } from './walks.js';
import { nextWalk, stillAway } from './wander.js';
import { wishes } from './wishes.js';
import { visitDragon } from './world/visit.js';

const TURF = [1, 2, 3].map((i) => artPath(`base/turf-${i}`)); // painted grass along the top of the rock
const SPEED = { clouds: 0.12, islets: 0.35, vines: 1.2, plants: 1.42 }; // how much the layers behind and in front move with the rooms
const WALL_DEPTH = 0.17, VIEW_DEPTH = 0.2; // how far behind the rock's face a cavern's back wall lies, and the world one sees through its opening
const EAT_SECONDS = 3.4; // the live dragon takes about this long for a berry; a change of its size would interrupt it
const SIGN_SECONDS = 2.6, WELCOME_SECONDS = 4, CHEER_SECONDS = 2.4;
/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };
const boxOf = (growth) => 130 + growth * 50;
const FOOT = 0.14; // share of a picture below the dragon's feet
/** The day where the child is, as a number: the wishes change with it. */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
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
// -> the back walls that move, for the view
function drawRock(rock, layout, { unit, lights }) {
    const hollows = [], sheet = element('div', 'base-face');
    const boxOf = (room, className) => {
        const box = hollowBox(room), node = element('div', `${className} ${className}-${room.id}${room.closed ? ` ${className}-closed` : ''}`);
        node.style.cssText = `left:${box.x * unit}px;top:${box.y * unit}px;width:${box.width * unit}px;height:${box.height * unit}px`;
        return { box, node };
    };
    const svg = (text) => { const node = element('div', 'base-sheet'); node.innerHTML = text; return node; };
    const rooms = layout.rooms.map((room) => {
        const { box, node } = boxOf(room, 'base-room');
        const world = room.closed ? null : room.view, wall = paintedLayer(element('div', `base-wall${world ? ' base-view' : ''}`), world ? `base/view-${world}` : 'base-cavern', wallSvg());
        node.append(wall);
        if (world) node.append(paintedLayer(element('div', 'base-floor'), 'base/floor', '')); // the cavern's own ground, before that world
        if (room.closed) { sheet.append(node); return null; } // nothing moves in there: it belongs to the still sheet
        hollows.push({ node: wall, x: box.x * unit, width: box.width * unit, depth: world ? VIEW_DEPTH : WALL_DEPTH });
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
    const mouth = MOUTH_PLANTS.map((spot) => {
        const plant = paintedPiece('base-mouth-plant', spot.art);
        plant.style.cssText = `left:${spot.x * unit}px;top:${spot.y * unit}px;height:${spot.long * unit}px`;
        return plant;
    });
    sheet.append(...arches, svg(laddersSvg(layout)), ...mouth, svg(faceSvg(layout, lights, artPath('base-rock'), TURF)), ...plants);
    rock.replaceChildren(...rooms, sheet);
    return hollows;
}

/**
 * Opens the home over the map. Resolves when the child leaves through the cave mouth.
 * berry: the child comes from the basket on the map: the way leads straight to the dragon that wants a berry most.
 */
export async function openBase({ berry = false } = {}) {
    const keeper = await createKeeper({ load, update, earnStars, emit });
    const [earnedAtOpen, gardenAtOpen, homeAtOpen, adventureAtOpen, keptAtOpen, cavesAtOpen] = await Promise.all([earnedStars(), load('garden', null), load('base', null), load('adventure', null), load('keepsakes', null), load('caves', []), loadThings()]);

    return new Promise((done) => {
        const screen = element('div', 'base moves');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', 'Drachenhöhle');
        const clouds = element('div', 'base-far base-clouds');
        const islets = element('div', 'base-far base-islets');
        const scroller = element('div', 'base-scroll');
        const world = element('div', 'base-world');
        const rock = element('div', 'base-rock');
        const near = element('div', 'base-near base-vines');
        const plants = element('div', 'base-near base-plants');
        const purse = element('p', 'base-stars');
        const board = element('p', 'base-board');
        board.setAttribute('role', 'status');
        const front = element('div', 'base-front');
        setArt(front, 'base/soil');
        const way = thingButton('exit', SIGNS.exit); // the way out stays in reach wherever the child has panned
        way.classList.add('base-way');
        world.append(rock);
        scroller.append(world);
        screen.append(clouds, islets, scroller, near, plants, way, purse, board, front);
        const view = createHomeView({ scroller, world }); // pans, and can fly up to a cavern: view.setCamera()

        let unit = 1; // px per scene unit
        let layout = null, drawn = '', furnished = ''; // the last two: for which state the rock is drawn, and the things stand in it
        let residents = [];
        const cured = new Set(); // dragons that became well a moment ago
        let home = validBase(homeAtOpen); // what is discovered
        let stars = Math.max(0, earnedAtOpen - spentOnGarden(validGarden(gardenAtOpen))); // earned stars that the garden has not spent
        let chosen = null; // id of the dragon the child is with
        let partner = null; // that dragon close up: world/visit.js, or ledge.js where no world can be drawn
        let wantsOut = false; // the child asked to go back while something was going on
        let asked = null; // id of the thing that was tapped first and waits for a dragon
        let chestTurn = 0;
        let time = 'day'; // 'day', 'dusk' or 'night': at night the lanterns glow and whoever needs nothing sleeps
        let crystals = keepsakes(adventureAtOpen, LEVELS); // the glitter crystals found in the adventures
        let starLantern = keptAtOpen?.[STORY.keepsake] === true; // the keepsake of the adventure's last place hangs in the pantry
        let strolling = new Map(); // friend id -> where a dragon went on a walk, away from its place (see wander.js)
        let mates = null; // the dragons that play with each other (playmates.js)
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
            settle();
            if (gone != null && chosen === gone) part();
        }

        // Stars are shared with the garden, which may have spent some since we last looked.
        async function readPurse(from) {
            const [earned, garden, stored] = await Promise.all([earnedStars(), load('garden', null), load('base', null)]);
            stars = Math.max(0, earned - spentOnGarden(validGarden(garden)));
            home = validBase(stored);
            showPurse(from);
        }
        // from: what has earned new stars; one of them flies from there to the others.
        function showPurse(from = null) {
            const left = baseBalance(stars, home), number = purse.querySelector('.base-stars-count');
            purse.setAttribute('aria-label', `${left} Sterne`);
            if (!number) { purse.innerHTML = `${kitMark('star', '⭐')} <span class="base-stars-count">${left}</span>`; return; }
            if (from && left > Number(number.textContent)) fly(from, purse.firstElementChild);
            count(number, left);
        }

        function tell(text) {
            clearTimeout(boardTimer);
            board.textContent = text;
            board.classList.toggle('base-show', !!text);
            if (text) boardTimer = setTimeout(() => board.classList.remove('base-show'), 5000);
        }

        const placeInView = (node) => {
            const box = node.getBoundingClientRect(), view = scroller.getBoundingClientRect();
            return { x: box.left - view.left, y: box.top - view.top, width: box.width, height: box.height };
        };
        /** Where the sign of a thing would hang by itself, in the view (signs.js). */
        function signBox(button) {
            const sign = button.querySelector('.base-sign'), { x, y, width } = placeInView(button);
            return { x: x + sign.offsetLeft - sign.offsetWidth / 2, y: y + sign.offsetTop, width: sign.offsetWidth, height: sign.offsetHeight, middle: x + width / 2 };
        }
        function showSign(button, seconds = SIGN_SECONDS, shift = shiftInto(signBox(button), scroller.clientWidth)) {
            button.style.setProperty('--shift', `${shift}px`);
            button.classList.add('base-named');
            screen.classList.add('base-naming');
            setTimeout(() => {
                button.classList.remove('base-named');
                screen.classList.toggle('base-naming', Boolean(screen.querySelector('.base-named')));
            }, seconds * 1000);
        }

        /** The names of all things in sight, as far as there is room for them. */
        function showSigns(seconds) {
            const buttons = [...things.values()], shifts = placeSigns(buttons.map(signBox), scroller.clientWidth, [placeInView(way), placeInView(purse)]);
            buttons.forEach((button, i) => { if (shifts[i] !== null) showSign(button, seconds, shifts[i]); });
        }

        // ---------- the world ----------

        const sizeOf = (friend) => Math.max(48, Math.round(boxOf(friend.growth) * unit));
        // At night a dragon that needs nothing sleeps – unless the child has called it to the front.
        const asleep = (resident) => time === 'night' && resident.friend.id !== chosen && (resident.mood === 'happy' || resident.mood === 'curious');
        // A dragon that needs nothing is as it is by nature: proud, shy, curious ...
        const optionsOf = (resident) => ({ growth: resident.friend.growth, fed: resident.friend.fed, mood: asleep(resident) ? 'sleepy' : resident.mood === 'happy' ? natureOf(resident.friend) : RIG_MOOD[resident.mood] });

        const painter = createPainter({ root: scroller, sizeOf, optionsOf, isCurrent: (entry) => dragons.get(entry.resident.friend.id) === entry });

        const lookOf = (resident) => `${asleep(resident) ? 'asleep' : resident.mood}/${resident.level}/${resident.friend.fed}/${Math.round(boxOf(resident.friend.growth) * unit)}`;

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
                    const name = work ? `${work.name} · ${work.cost} Sterne` : SIGNS[id];
                    const tappable = name != null;
                    const node = tappable ? thingButton(id, name, { food: keeper.food(), found: crystals, left: work ? tasksLeft(home, work.id) / work.tasks : 1 }) : element('span', `base-decor base-${id}`);
                    if (tappable) {
                        const sign = element('span', 'base-sign', work ? `${work.name} · ${work.cost} ` : name);
                        if (work) sign.insertAdjacentHTML('beforeend', kitMark('star', '⭐'));
                        node.append(sign);
                        if (work) node.classList.toggle('base-ready', isOpen(home, work.id));
                        if (id === 'basket') carryBerries(node, { screen, canCarry: () => !busy && keeper.food() > 0 && residents.length > 0, at: berryAt, give: (place, from) => { if (place.id === gone) tell(goneLine()); else feedDragon(place.id, from); }, missed: () => tell(TEXTS.pickDragonToFeed) }); // first, so the end of a carry is not taken for a tap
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
            for (const entry of dragons.values()) world.append(entry.button); // dragons stand in front of the things
        }

        // The rock with its caverns and all that hangs and floats around it, still without the things.
        function drawWorld() {
            const wide = layout.width * unit;
            world.style.width = `${wide}px`;
            const shown = scroller.clientWidth;
            world.classList.toggle('base-pans', wide > shown);
            const hollows = drawRock(rock, layout, { unit, lights: roomLights(home) });
            const layers = [[clouds, SPEED.clouds], [islets, SPEED.islets], [near, SPEED.vines], [plants, SPEED.plants]].map(([node, speed]) => ({ node, speed }));
            for (const { node, speed } of layers) node.style.width = `${layerWidth(shown, wide, speed)}px`;
            islets.style.top = `${ISLETS_TOP * unit}px`;
            near.style.top = `${76 * unit}px`; // among the tips of the turf, so they grow out from under it
            const across = (speed) => layerWidth(shown, wide, speed) / unit;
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
            near.replaceChildren(...vineSpots(across(SPEED.vines), Math.max(0, shown - wide) / 2 / unit).map((spot, index) => {
                const vine = paintedLayer(element('span', 'base-vine'), spot.art, vineSvg(spot.long), image);
                vine.style.cssText = `left:${spot.x * unit}px;height:${spot.long * unit}px;animation-delay:${-index * 1.3}s`;
                return vine;
            }));
            plants.replaceChildren(...ledgePlants(across(SPEED.plants)).map((spot) => {
                const plant = paintedPiece('base-plant', spot.art);
                plant.style.cssText = `left:${spot.x * unit}px;height:${spot.height * unit}px;transform:translateX(-50%)${spot.turned ? ' scaleX(-1)' : ''}`;
                return plant;
            }));
            view.show({ unit, wide, layers, hollows });
            placeDrips(world, layout, unit);
            for (const old of world.querySelectorAll('.base-light')) old.remove();
            for (const room of layout.rooms) {
                if (room.closed) continue;
                const light = element('span', 'base-light');
                light.style.cssText = `--light:${roomLights(home)[room.id] ?? '#ffe28c'};left:${(room.x + room.width / 2) * unit}px;top:${(room.floor - SCENE.roomHeight + 40) * unit}px;width:${90 * unit}px;animation-delay:${-(room.x % 7) * 0.4}s`;
                world.append(light);
            }
        }

        // Reads who lives here and how they feel; the rock is drawn anew only when it has changed.
        function arrange() {
            const before = new Map(residents.map((one) => [one.friend.id, one.mood]));
            residents = keeper.residents(now());
            for (const one of residents) if (isCured(before.get(one.friend.id), one.mood)) cured.add(one.friend.id);
            time = timeOfDay();
            showTime(screen, time);
            layout = baseLayout(residents, closedRooms(home));
            strolling = stillAway(layout, strolling);
            const state = `${layout.rooms.map((room) => room.id).join()}/${JSON.stringify(home)}/${crystals.join()}/${starLantern}`;
            if (drawn !== state) { drawn = state; drawWorld(); }
        }

        // Puts everybody and everything where it belongs.
        function settle() {
            mates?.breakOff();
            arrange();
            if (furnished !== drawn) { furnished = drawn; placeThings(); }
            things.get('basket').firstElementChild.outerHTML = thingSvg('basket', { food: keeper.food() });
            for (const [id, node] of things) node.classList.toggle('base-armed', id === asked);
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
            setTimeout(() => { button.classList.remove('base-cured'); cured.delete(id); }, CHEER_SECONDS * 1000);
        }

        function measure() {
            const size = homeSize(screen.clientWidth, screen.clientHeight);
            screen.style.setProperty('--front', `${size.front}px`);
            if (size.unit === unit && layout) return;
            unit = size.unit;
            screen.style.setProperty('--unit', `${unit}px`);
            if (layout) { drawWorld(); placeThings(); placeDragons(); }
        }

        // ---------- together with one dragon ----------

        // Runs something that covers the home (a task, a game, the book, the garden); nothing moves behind it.
        async function away(visit) {
            partner?.pause(true);
            try {
                return await visit();
            } finally {
                settle();
                partner?.pause(false);
                showPartner();
                lookWhoIsAway();
            }
        }

        // One thing at a time: a second tap while a berry is on its way or a panel opens does nothing.
        async function once(act) {
            if (busy) return;
            busy = true;
            try { await act(); } finally { busy = false; }
            if (wantsOut) part();
        }

        // Tapped: the camera flies to the dragon, and it comes to meet the child.
        const meet = (id) => once(async () => {
            partner?.drop();
            partner = null;
            chosen = id;
            way.hidden = true; // the way out of the world takes its place, also for the phone's back button
            settle();
            const { friend, kind } = residentOf(id), roomId = layout.places.find((place) => place.id === id).room;
            const others = layout.places.filter((place) => place.room === roomId && place.id !== id && place.id !== gone).map((place) => residentOf(place.id).friend);
            const shared = { friend, kind, look: optionsOf(residentOf(id)), onWish: grant };
            partner = await visitDragon({
                ...shared, host: screen, view, others, time, onLeave: part,
                world: WORLDS[layout.rooms.find((room) => room.id === roomId).view] ?? WORLDS.nests,
                room: layout.rooms.find((room) => room.id === roomId),
                sizes: () => ({ wide: scroller.clientWidth / unit, high: scroller.clientHeight / unit, whole: layout.width }),
            });
            if (!partner) {
                partner = meetOnLedge({ ...shared, front });
                way.hidden = false;
            }
            showPartner();
        });

        // Back to the overview; asked for while something is going on, it waits until that is over.
        function part() {
            wantsOut = busy;
            if (busy || !partner) return;
            once(async () => {
                const place = layout.places.find((one) => one.id === chosen);
                await partner.leave(layout.rooms.find((room) => room.id === place?.room));
                const { button } = dragons.get(chosen);
                partner = null;
                chosen = null;
                way.hidden = false;
                settle();
                showHint();
                button.focus({ preventScroll: true }); // who plays with the keyboard goes on from here
            });
        }

        const grant = ({ kind, id }, button, from = middleOf(button)) => {
            if (kind === 'basket') { if (keeper.food() > 0) feedDragon(chosen, from); else showPartner(TEXTS.berriesOutside); }
            else if (kind === 'task') learnWith(chosen);
            else if (kind === 'adventure') adventureWith(chosen);
            else playWith(chosen, gamesFor(residentOf(chosen).friend, keeper.grade).find((game) => game.id === id));
        };

        // What the dragon says and would like now.
        function showPartner(reply) {
            const resident = residentOf(chosen);
            if (!resident || !partner) return;
            const well = cured.has(chosen), games = gamesFor(resident.friend, keeper.grade);
            if (well) partner.action('happy');
            partner.show({
                resident, time,
                line: (well ? TEXTS.cured : reply) ?? (resident.rested && resident.mood === 'happy' ? RESTED_TEXT : resident.says),
                look: optionsOf(resident),
                resting: needSigns(resident).resting,
                wishes: wishes(resident, games.map((game) => game.id), today()).map((wish) => ({ ...wish, food: keeper.food(), name: games.find((game) => game.id === wish.id)?.name })),
            });
        }

        // The dragon answers: close up, or from its place in the cavern.
        function answer(id, says) {
            if (partner && id === chosen) showPartner(says);
            else tell(`${residentOf(id).friend.name}: ${cured.has(id) ? TEXTS.cured : says}`);
        }

        const showHint = () => front.replaceChildren(element('p', 'base-hint', keeper.food() <= 0 && wantsBerry(residents) ? TEXTS.berriesOutside : residents.length ? 'Tippe einen Drachen an!' : NO_FRIENDS_TEXT));


        // from: where the berry comes from on the screen – the finger that let it go, the basket or the wish.
        const feedDragon = (id, from) => once(async () => {
            const near = id === chosen ? partner : null, stand = near?.stand ?? dragons.get(id).button;
            const { fed, says } = await keeper.feed(id, now());
            if (!fed) {
                settle();
                answer(id, says);
                return;
            }
            await throwBerry(near?.node ?? screen, from, stand);
            showHearts(stand);
            settle();
            if (!near) { answer(id, says); return; }
            near.action('eat');
            near.say(says);
            // it eats in peace; then it may have grown or become well
            setTimeout(() => { if (partner === near) showPartner(says); }, EAT_SECONDS * 1000);
        });

        const learnWith = (id) => once(async () => {
            const resident = residentOf(id);
            const solved = await away(() => askTask(resident.friend, keeper.grade));
            if (solved) await cheer(id, await keeper.learned(id, 'task', now()));
        });

        const playWith = (id, game) => once(async () => {
            const resident = residentOf(id);
            const { won, missing } = await away(() => playGame(game.id, { friend: resident.friend, grade: keeper.grade }));
            if (missing) sayGameMissing();
            if (won) await cheer(id, await keeper.learned(id, 'game', now(), game.id));
        });

        // The long game: an island to explore together. It pays its own stars and growth.
        // level: where a passage leads; without one the adventure takes the level that is next for this dragon.
        const adventureWith = (id, level) => once(async () => {
            const resident = residentOf(id);
            const says = await away(async () => {
                const { finished } = await openAdventure({ friend: resident.friend, grade: keeper.grade, level });
                crystals = keepsakes(await load('adventure', null), LEVELS);
                await readPurse();
                return keeper.returned(id, resident.level, finished);
            });
            if (says) await cheer(id, says);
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
            partner?.drop(); // on the ledge: it is needed for the light
            partner = null;
            chosen = null;
            showHint();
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
            showHint();
            if (home.done[work.id]) tell(`${helper.friend.name}: ${work.line}`);
        }

        // The child chooses how the lantern of the new room shines.
        function showLooks(work, helper) {
            const row = element('div', 'base-shelf base-looks');
            for (const look of work.looks) {
                const choice = thingButton('lantern', look.name, { color: look.color });
                choice.append(element('span', 'base-tag', look.name));
                choice.addEventListener('click', () => once(() => finishWork(work, look.id, helper)));
                row.append(choice);
            }
            front.replaceChildren(element('p', 'base-hint', TEXTS.chooseLight), row);
        }

        async function cheer(id, says) {
            await readPurse(partner && id === chosen ? partner.stand : dragons.get(id).button);
            settle();
            if (partner && id === chosen) partner.action('happy'); else showHearts(dragons.get(id).button);
            answer(id, says);
        }

        // ---------- taps ----------

        // A thing that was tapped first waits for the dragon it is meant for.
        const WITH = {
            basket: (id) => feedDragon(id, middleOf(things.get('basket'))),
            slate: (id) => learnWith(id),
            chest(id) {
                const games = gamesFor(residentOf(id).friend, keeper.grade);
                playWith(id, games[chestTurn++ % games.length]);
            },
            tunnel: (id) => adventureWith(id, DISCOVERIES.find((one) => one.room === 'sea').level),
        };

        function ask(thing, text) {
            if (!residents.length) { tell(NO_FRIENDS_TEXT); return; }
            if (chosen != null) { WITH[thing](chosen); return; }
            asked = thing;
            settle();
            tell(text);
        }

        function tapDragon(id) {
            mates?.breakOff();
            tell('');
            if (id === gone) { tell(goneLine()); return; }
            const thing = asked;
            asked = null;
            if (thing) { settle(); WITH[thing](id); } else if (id === chosen) part(); else meet(id);
        }

        /** It needs nothing, is there and stands still. */
        const atLeisure = (id) => { const { mood } = residentOf(id), entry = dragons.get(id); return !['sick', 'hungry'].includes(mood) && id !== chosen && id !== gone && !(entry && isWalking(entry)); };
        // Now and then two in one cavern play with each other.
        mates = startPlaying({
            spots: () => (closed || busy || partner || !layout || time === 'night' ? [] : layout.places.map((place) => ({ id: place.id, room: place.room, x: place.x, ...strolling.get(place.id) }))),
            ready: (id) => dragons.get(id)?.seen && atLeisure(id),
            entryOf: (id) => dragons.get(id),
            unitOf: () => unit,
        });

        // Now and then a dragon walks over to another cavern, or back home.
        const stopWalks = startWalks({
            pick() {
                if (closed || busy || partner || !layout || time === 'night') return null;
                // who needs something waits where it is looked after; the dragon at the front stays where it stands
                const staying = new Set(residents.map((one) => one.friend.id).filter((id) => !atLeisure(id) || mates.playing(id)));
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
            mates.stop();
            partner?.drop();
            painter.stop();
            clearTimeout(boardTimer);
            watcher.disconnect();
            view.stop();
            screen.remove();
            done();
        }

        // A cavern that one kind of dragons has dug since the child was here last shows itself.
        const newCave = () => layout.rooms.find((room) => room.kind && !cavesAtOpen.includes(room.kind));
        function showCave(cave) {
            scroller.scrollTo({ left: (cave.x + cave.width / 2) * unit - scroller.clientWidth / 2, behavior: calm() ? 'instant' : 'smooth' });
            update('caves', [], (known) => [...new Set([...known, cave.kind])]).catch((error) => console.warn(error));
        }

        function tapThing(id) {
            if (id === 'exit') leave();
            else if (id === 'gate') once(() => away(async () => { await openGarden(); await readPurse(); }));
            else if (id === 'tunnel') ask(id, TEXTS.pickDragonToExplore);
            else if (id === 'lectern') once(() => away(() => openBook()));
            else if (id === 'starlamp') tell(TEXTS.starLantern);
            else if (id === 'crystals') tell(keepsakeText(crystals.filter(Boolean).length, crystals.length));
            else if (id === 'slate') ask(id, TEXTS.pickDragonToLearn);
            else if (id === 'chest') ask(id, TEXTS.pickDragonToPlay);
            else if (id === 'basket') {
                if (keeper.food() <= 0 || !residents.length) tell(residents.length ? basketText(0) : `${basketText(keeper.food())} ${NO_FRIENDS_TEXT}`);
                else ask(id, `${basketText(keeper.food())}. ${TEXTS.pickDragonToFeed}`);
            }
        }

        // Where every dragon is on the screen right now (a walker may be on its way), in scene units.
        const standing = (box) => layout.places.map((place) => {
            const at = dragons.get(place.id).button.getBoundingClientRect();
            return { ...place, x: (at.left + at.width / 2 - box.left) / unit };
        });

        // A berry carried from the basket and let go on a dragon, or thrown to it, feeds it.
        function berryAt(x, y) {
            const box = world.getBoundingClientRect();
            return nearestPlace(standing(box), (x - box.left) / unit, (y - box.top) / unit, DROP_REACH, (one) => boxOf(residentOf(one.id).friend.growth) * 0.6);
        }

        world.addEventListener('click', () => {
            tell('');
            if (asked) { asked = null; settle(); }
            part();
        });
        way.addEventListener('click', leave);
        const watcher = new ResizeObserver(measure);

        // Things and dragons come into the rock, and the child is greeted.
        function moveIn() {
            settle();
            showHint();
            lookWhoIsAway();
            const cave = !berry && newCave();
            if (cave) tell(kinText(CATEGORIES[cave.kind].name, KIN.names[cave.kind]));
            watcher.observe(screen);
            if (cave) showCave(cave);
            else showSigns(WELCOME_SECONDS);
            const hungry = berry && keeper.food() > 0 && [wantsBerry(residents), ...residents].find((one) => one && one.friend.id !== gone);
            if (hungry) meet(hungry.friend.id);
        }

        showPurse();
        document.body.append(screen);
        screen.tabIndex = -1;
        screen.focus({ preventScroll: true });
        measure();
        arrange();
        // on a tall screen the scene is wide: start where the dragon that needs most can be seen whole
        const first = layout.places.find((place) => place.id === residents[0]?.friend.id);
        if (first && first.x * unit + sizeOf(residents[0].friend) / 2 > scroller.clientWidth - 8) {
            scroller.scrollLeft = first.x * unit - scroller.clientWidth / 2;
        }
        // The rock is seen first, the rest a picture later: both at once held a slow phone up for a quarter of a second.
        requestAnimationFrame(() => setTimeout(() => { if (!closed) moveIn(); }));
    });
}
