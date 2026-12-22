// The map screen: shows where the player is, lets dragons appear around them, and starts an
// encounter when a nearby dragon is tapped.
import { Map as GlMap, Marker, setWorkerUrl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre 6 ships its worker as a separate file; the bundler has to emit it and tell MapLibre where.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { pickSpecies } from '../data/dragons.js';
import { dragonImage, dragonStripSteps } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { createCamp } from './camp.js';
import { pin } from './pin.js';
import { WALKABLE_WAYS, isPrivateGround, nearestOnWays } from './publicLand.js';
import { startEncounter } from '../encounter/encounter.js';
import { sceneFor } from '../encounter/place.js';
import { SCENES } from '../data/scenes.js';
// Loaded with the map, not on demand: after an app update mid-game an on-demand chunk would be gone.
import { openHome } from '../home/home.js';
import { topScreen } from '../back.js';
import { emit, on } from '../events.js';
import { earnStars } from '../garden/earn.js';
// Loaded with the map, like the home screen (see there).
import { openGarden } from '../garden/garden.js';
import { openQuests } from '../quests/quests.js';
import { openAdventure } from '../adventure/adventure.js';
import { growthOf } from '../care/growth.js';
import { load, save, update } from '../storage/storage.js';
import { keepAwake } from './awake.js';
import { basketSvg } from './basket.js';
import { circlePolygon, distanceMeters, offset, towards, wanderAround } from './geo.js';
import { awayNow, cameBack } from '../care/exploring.js';
import { exploreLine } from '../data/explore.js';
import { startLife } from './life.js';
import { TEST_START, watchLocation } from './location.js';
import { paintMap } from './paint.js';
import { createPlaceMarkers } from './placeMarkers.js';
import { watchFrameRate } from './quality.js';
import { spawnsAtLure } from './places.js';
import { spawnsAround } from './spawn.js';
import { needLine, needing } from './needs.js';
import { isTag, mixSeed, saltFor, tagOf } from './tag.js';
import { categoryFromTerrain, followsTerrain } from './terrain.js';
import { reachFor, nextSpeed, REACH_WALK_M } from './reach.js';
import { orbit, ORBIT_START_PX } from './orbit.js';
import { STRETCH_M, addStep, movesOn } from './walk.js';
import { START_FOOD, addFood } from '../care/food.js';

setWorkerUrl(workerUrl);

const STYLE_URL ='https://tiles.openfreemap.org/styles/liberty';
/** Dragons are shown up to this distance. */
const VIEW_RADIUS_M = 350;
const REFRESH_MS = 15000;
/** The most device pixels per CSS pixel the map is drawn with. */
const MAP_PIXEL_RATIO = 2;
/** How long the map may take to arrive before the child is told that it does not load. */
const MAP_PATIENCE_MS = 12000;
const MARKER_PX = 76;
/** The animated strip draws the dragon at about three quarters of its box, so the box is larger. */
const STRIP_PX = 100;

/** A location that takes longer than this does not hold up the game: it starts without one meanwhile. */
const LOCATION_PATIENCE_MS = 9000;
/** The map keeps this share of the reach between the child and a thing it walks to by a tap. */
const WALK_UP_TO = 0.5;

const NO_LOCATION_TEXT = {
    denied: 'Ich darf deinen Standort nicht sehen. Du kannst trotzdem spielen: Tippe auf die Karte, um zu laufen!',
    unsupported: 'Dieses Gerät kann mir keinen Standort sagen. Tippe auf die Karte, um zu laufen!',
    unavailable: 'Ich finde deinen Standort gerade nicht. Draußen klappt es am besten. Bis dahin: Tippe auf die Karte!',
    timeout: 'Ich finde deinen Standort gerade nicht. Draußen klappt es am besten. Bis dahin: Tippe auf die Karte!'
};
/** The child asked for the location, but the browser still holds a no from before and does not ask again. */
const BLOCKED_TEXT = 'Der Standort ist für diese Seite gesperrt. Frag einen Erwachsenen: in den Einstellungen der Seite den Standort erlauben, dann nochmal tippen.';

/** Opens the map inside root. test: no GPS, start in a park (or at test = { lat, lon }) and walk by tapping the map. */
export async function openMap(root, { test = false } = {}) {
    root.innerHTML = `
        <div class="map-screen">
            <div class="map-gl"></div>
            <p class="map-hint kit-panel" hidden></p>
            <div class="map-bar">
                <button type="button" class="map-food" hidden></button>
                <button type="button" class="map-locate secondary" hidden>Standort einschalten</button>
            </div>
            <p class="map-toast kit-panel" role="status" hidden></p>
            <div class="map-wait">
                <p class="map-wait-text">Ich suche deinen Standort …</p>
            </div>
        </div>`;
    const $ = (selector) => root.querySelector(selector);
    const hint = $('.map-hint');
    const wait = $('.map-wait');

    let friends = await load('friends', []);
    // A random string that stays on this device and is replaced every day. Spawn ids, bush keys and spawn seeds
    // are worked out from map coordinates, so they are only ever stored mixed with it (see tag.js). Once the
    // day's salt is gone, nothing that is still stored can be traced back to a place.
    const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    const fresh = Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('');
    const clock = new Date();
    const kept = await update('salt', null, (old) => saltFor(old, today, fresh, clock.getHours() * 60 + clock.getMinutes()));
    const salt = kept.value;
    const tag = (id) => tagOf(id, salt);
    /** Was this spot remembered? Just after midnight also under yesterday's salt – a spawn lives up to half an hour. */
    const wasMet = (id) => metIds.has(tag(id)) || (kept.before ? metIds.has(tagOf(id, kept.before)) : false);
    // Tags of spawns that already joined. Pruned on expiry; entries from before tags existed are dropped.
    const met = await update('met', [], (list) => list.filter((m) => isTag(m.id) && m.until > Date.now()));
    const metIds = new Set(met.map((m) => m.id));

    let map = null;
    let mapReady = false;
    let me = null;
    let meMarker = null;
    /** A dragon or a bush can be reached from this distance. Generous on foot (dragons also land on roads and
     *  water) and wider the faster the child travels – see reach.js. The speed only lives in memory. */
    let reach = REACH_WALK_M;
    let speed = 0;
    let inEncounter = false;
    let stopWatching = () => {};
    /** Set on slow phones: dragons stand still and get no new animated loops. */
    let calm = false;
    let growTrees = () => {};
    /** Berry bushes and meeting points; set once the map has loaded. */
    let placeMarkers = null;
    /** Meeting points around the player: each attracts a few extra dragons. */
    let lures = [];
    let toastTimer = 0;
    // The toast lives on the page, not in the map: goals are mostly finished inside the base, a game or a
    // cave, which lie over the map, and the cheer has to show there too.
    const toastEl = $('.map-toast');
    document.body.append(toastEl);
    /** Spawn id -> species id, so a dragon keeps its kind for the whole session. */
    const resolved = new Map();
    /** Spawn id -> { dragon, marker, element } for dragons on the map. */
    const shown = new Map();

    /** The cave and the garden gate next to the player; set once the map exists. */
    let camp = null;
    const showFriends = async () => {
        camp?.badge('home', friends.length === 1 ? '1 Drache' : `${friends.length} Drachen`);
        // If a dragon in there is hungry, wants to learn or is unwell, the cave shows it – the child need not
        // open the home to find out.
        const [first] = needing(friends, await load('care', {}), Date.now());
        camp?.need(first ? needLine(first.friend.name, first.mood) : null);
    };

    // A dragon that found the way up out of a cave leaves the entrance open: a cave mouth stands at the camp
    // and leads back down. Only the level and the dragon are stored, never a place.
    // What the child has earned for good (the star lantern of the adventure) hangs at the dragon cave.
    const keepsakes = await load('keepsakes', {});
    on('keepsake:earned', ({ id }) => {
        keepsakes[id] = true;
        camp?.keepsake(id);
    });
    let cave = await load('cave', null);
    on('cave:exit', async ({ friendId, level }) => {
        cave = { friendId, level };
        await save('cave', cave);
        camp?.show('cave');
        toast('Eine Abenteuerhöhle ist bei dir aufgetaucht!');
    });
    async function enterCave() {
        if (!cave) return;
        const [list, grade, growthBook] = await Promise.all([load('friends', []), load('grade', 1), load('growth', {})]);
        const friend = list.find((each) => each.id === cave.friendId) ?? list[0];
        if (!friend) return;
        await openAdventure({ friend: { ...friend, growth: growthOf(growthBook[friend.id]).growth }, grade, level: cave.level });
    }

    // A finished daily goal pays berries: show the new count and cheer.
    on('quest:done', async () => {
        const count = await load('food', 0);
        showFood(count);
        toast('Ziel geschafft!');
    });

    /** The berry basket in the corner: fuller the more berries there are, with the number on a wooden tag. */
    let foodShown = null;
    function showFood(count) {
        const el = $('.map-food');
        el.innerHTML = basketSvg(count);
        el.setAttribute('aria-label', `${count === 1 ? '1 Beere' : `${count} Beeren`} im Korb. Tippe, um einen Drachen zu füttern.`);
        el.hidden = false;
        if (foodShown !== null && count > foodShown) {
            el.classList.remove('grew');
            void el.offsetWidth; // restart the little hop
            el.classList.add('grew');
        }
        foodShown = count;
    }

    /** The dragons' home. berry: the child comes from the basket and already has a berry in its hand. */
    async function visitHome(options) {
        await openHome(options);
        friends = await load('friends', []);
        showFood(await load('food', START_FOOD));
        showFriends();
        showExplorer();
    }
    $('.map-food').addEventListener('click', () => {
        if (!foodShown) toast('Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!');
        else if (friends.length === 0) toast('Mit den Beeren fütterst du später deine Drachen. Finde erst einen Drachen-Freund!');
        else visitHome({ berry: true });
    });

    /**
     * The line at the top of the map says the one thing that matters most right now: that the map is missing,
     * what a child without a dragon should do first, or – at the desk – how test mode works.
     */
    let mapMissing = false;
    function refreshHint() {
        const text = mapMissing ? 'Die Karte lädt nicht. Hast du gerade Internet? Deine Drachen kannst du trotzdem besuchen.'
            : friends.length === 0 ? (test ? 'Tippe auf die Karte und lauf zu einem Drachen. Dann tippe ihn an!' : 'Geh zu einem Drachen und tippe ihn an!')
            : test ? 'Tippe auf die Karte, um dorthin zu laufen.' : '';
        hint.textContent = text;
        hint.hidden = !text;
    }

    /**
     * Shows a short message. Messages wait for each other: two things often happen in the same moment (a dragon
     * joins and a goal is done), and the child should be able to read both.
     */
    const toastQueue = [];
    function toast(text, ms = 3500) {
        if (!toastEl.hidden && toastEl.textContent === text) return;
        toastQueue.push({ text, ms });
        if (toastEl.hidden) nextToast();
    }
    function nextToast() {
        const next = toastQueue.shift();
        if (!next) {
            toastEl.hidden = true;
            return;
        }
        toastEl.textContent = next.text;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        // with more toastQueue, each one gets a shorter turn so the queue never drags
        toastTimer = setTimeout(nextToast, toastQueue.length > 1 ? Math.min(next.ms, 2200) : next.ms);
    }

    /** Ways within this many screen pixels are looked at when a dragon has to step off private ground. */
    const WAY_SEARCH_PX = 90;
    const WAY_SEARCH_M = 80;

    /**
     * A tap on the map or on a thing that is out of reach, while the child walks by tapping. A mouse means a desk:
     * nobody walks there, so its first click takes over from the location. -> false on a phone that has a location.
     */
    function walkTo(place, event, gap = 0) {
        if (!test && event?.pointerType === 'mouse') {
            stopWatching();
            walkByTapping();
        }
        if (!test || !me) return false;
        setPlace(towards(me, place, gap));
        return true;
    }

    /**
     * Where and what a spawn is: { species, lat, lon }. null while the map under it is not known yet; false when
     * it would stand in a garden or on a house and no way is near – then it does not appear at all.
     */
    function resolve(spawn) {
        if (resolved.has(spawn.id)) return resolved.get(spawn.id);
        const spot = standingPlace(spawn.lat, spawn.lon);
        // Without a map (no network) the dragons still come; their place cannot be checked then.
        if (spot === null) return mapMissing ? { species: pickSpecies(spawn.roll, undefined), lat: spawn.lat, lon: spawn.lon } : null;
        const species = pickSpecies(spawn.roll, followsTerrain(spawn.seed) ? categoryFromTerrain(spot.under) : undefined);
        const home = spot.lat === undefined ? false : { species, lat: spot.lat, lon: spot.lon };
        resolved.set(spawn.id, home);
        return home;
    }

    /**
     * Where a dragon may stand near this point: { under, lat, lon } – the point itself on public ground, the
     * nearest walkable way when it is a garden or a house, { under } alone when no way is near. null while the
     * map there is not known yet.
     */
    function standingPlace(lat, lon) {
        const at = [lon, lat];
        if (!mapReady || !map.areTilesLoaded() || !map.getBounds().contains(at)) return null;
        const point = map.project(at);
        const under = map.queryRenderedFeatures(point).map((f) => ({ layer: f.sourceLayer, class: f.properties?.class }));
        if (!isPrivateGround(under)) return { under, lat, lon };
        const around = [[point.x - WAY_SEARCH_PX, point.y - WAY_SEARCH_PX], [point.x + WAY_SEARCH_PX, point.y + WAY_SEARCH_PX]];
        const ways = map.queryRenderedFeatures(around)
            .filter((f) => f.sourceLayer === 'transportation' && WALKABLE_WAYS.has(f.properties?.class))
            .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : []));
        const onWay = nearestOnWays({ lat, lon }, ways, WAY_SEARCH_M);
        return onWay ? { under, ...onWay } : { under };
    }

    // ---- One of the child's own dragons has gone exploring (rules: src/care/explore.js) ----
    // It waits near the child, marked as theirs. Where it waits is worked out from where the child is when it is
    // first shown, kept only while the map is open and never stored.
    /** { friend, until, at, marker, element } while a dragon is out and shown */
    let explorer = null;
    let explorerAsked = 0;
    function hideExplorer() {
        explorer?.marker.remove();
        explorer = null;
    }
    async function showExplorer() {
        if (!me || !mapReady || inEncounter) return;
        explorerAsked = Date.now();
        const wasOut = explorer?.friend;
        const [away] = await awayNow(friends, await load('care', {}));
        if (!away) {
            // its time was up while the map was open: it went home by itself
            if (wasOut) toast(exploreLine('home', wasOut.name), 6000);
            hideExplorer();
            return;
        }
        if (explorer?.friend.id === away.friend.id) return;
        hideExplorer();
        // a direction and a distance that belong to this dragon; the first that is public ground is taken
        const seed = away.friend.seed >>> 0;
        let at = null;
        for (let turn = 0; turn < 4 && !at; turn++) {
            const spot = standingPlace(...Object.values(offset(me, 90 + (seed % 70), (seed % 360) + turn * 90)));
            if (spot === null) {
                // the map there is not known yet: look again in a few seconds, not only with the minute
                setTimeout(showExplorer, 4000);
                return;
            }
            if (spot.lat !== undefined) at = { lat: spot.lat, lon: spot.lon };
        }
        if (!at) return;
        const dragon = { ...away.friend, ...at };
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'dragon-marker own';
        element.setAttribute('aria-label', `${dragon.name}, dein Drache. Er ist auf Entdeckungsreise.`);
        try {
            element.append(dragonImage(dragon, MARKER_PX, { compact: true, growth: 0 }));
        } catch (error) {
            console.warn(error);
            element.innerHTML = dragonSvg(dragon, MARKER_PX);
        }
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            meetExplorer(event);
        });
        const marker = new Marker({ element: pin(element), anchor: 'bottom' }).setLngLat([at.lon, at.lat]).addTo(map);
        explorer = { friend: away.friend, until: away.until, at, dragon, marker, element };
        element.classList.toggle('near', distanceMeters(me, at) <= reach);
        toast(`${dragon.name} ist in der Nähe unterwegs. Findest du deinen Drachen?`, 6000);
    }
    async function meetExplorer(event) {
        if (inEncounter || !me || !explorer) return;
        const { dragon, friend } = explorer;
        const distance = distanceMeters(me, dragon);
        if (distance > reach) {
            if (walkTo(dragon, event, reach * WALK_UP_TO)) return;
            toast(`${dragon.name} ist noch ${Math.round(distance - reach)} m zu weit weg. Geh näher ran!`);
            return;
        }
        inEncounter = true;
        const under = mapReady ? map.queryRenderedFeatures(map.project([dragon.lon, dragon.lat])) : [];
        const scene = sceneFor(under.map((f) => ({ layer: f.sourceLayer, class: f.properties?.class })), dragon.category, SCENES);
        const { joined } = await startEncounter(dragon, { scene, returning: true, flat: calm });
        inEncounter = false;
        if (!joined) return;
        await cameBack(friend.id, { found: true });
        hideExplorer();
        showFriends();
        toast(exploreLine('found', friend.name), 7000);
    }

    function addDragon(spawn, species) {
        // The seed drives the look and is kept when the dragon joins: never the spawn's own, see tag.js.
        const dragon = { ...spawn, seed: mixSeed(spawn.seed, salt), species: species.id, name: species.name, category: species.category, subject: species.subject };
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'dragon-marker';
        element.setAttribute('aria-label', dragon.name);
        // The rigged dragon itself stands on the map; the drawn head is the fallback.
        try {
            element.append(dragonImage(dragon, MARKER_PX, { compact: true, growth: 0 }));
        } catch (error) {
            console.warn(error);
            element.innerHTML = dragonSvg(dragon, MARKER_PX);
        }
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            meet(dragon, event);
        });
        animate(dragon, element);
        const marker = new Marker({ element: pin(element), anchor: 'bottom' }).setLngLat([dragon.lon, dragon.lat]).addTo(map);
        const entry = { dragon, marker, element };
        shown.set(dragon.id, entry);
        return entry;
    }

    // Dragons on the map breathe, sway and blink: each gets a strip of frames of its idle loop.
    // A strip costs far more than a still, so they are made one at a time, one picture per frame.
    const waiting = [];
    let working = false;
    function nextStrip() {
        const job = waiting.shift();
        if (!job) { working = false; return; }
        const { dragon, element } = job;
        const later = () => (window.requestIdleCallback ?? ((run) => setTimeout(run, 60)))(nextStrip);
        if (!shown.has(dragon.id) || !element.isConnected) return later();
        let strip;
        try {
            strip = dragonStripSteps(dragon, STRIP_PX, { compact: true, growth: 0 });
        } catch (error) {
            console.warn(error); // the still stays
            return later();
        }
        // One picture of the loop per animation frame, so walking and panning stay smooth meanwhile.
        const paint = () => {
            let more;
            try {
                more = strip.next();
            } catch (error) {
                console.warn(error);
                return later();
            }
            if (more) return requestAnimationFrame(paint);
            if (shown.has(dragon.id) && element.isConnected) {
                strip.canvas.style.animation = `dragon-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
                // Not all in step: every dragon starts somewhere else in its loop.
                strip.canvas.style.animationDelay = `-${(Math.random() * strip.seconds).toFixed(2)}s`;
                const box = document.createElement('div');
                box.className = 'dragon-strip';
                box.append(strip.canvas);
                element.replaceChildren(box);
            }
            later();
        };
        requestAnimationFrame(paint);
    }
    function animate(dragon, element) {
        if (calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        waiting.push({ dragon, element });
        if (!working) {
            working = true;
            (window.requestIdleCallback ?? ((run) => setTimeout(run, 60)))(nextStrip);
        }
    }

    /** Brings the dragons on the map in line with place and time. */
    function refresh() {
        if (!me || !map) return;
        // the dragon that is out exploring: looked for once a minute, and its glow follows the reach
        if (Date.now() - explorerAsked > 60000) showExplorer();
        explorer?.element.classList.toggle('near', distanceMeters(me, explorer.at) <= reach);
        const live = new Set();
        const now = Date.now();
        const spawns = spawnsAround(me, VIEW_RADIUS_M, now);
        for (const lure of lures) {
            for (const spawn of spawnsAtLure(lure, now)) {
                const distance = distanceMeters(me, spawn);
                if (distance <= VIEW_RADIUS_M) spawns.push({ ...spawn, distance });
            }
        }
        for (const spawn of spawns) {
            if (wasMet(spawn.id)) continue;
            let entry = shown.get(spawn.id);
            if (!entry) {
                const home = resolve(spawn);
                if (!home) continue;
                entry = addDragon({ ...spawn, lat: home.lat, lon: home.lon }, home.species);
            }
            live.add(spawn.id);
            entry.element.classList.toggle('near', distanceMeters(me, entry.dragon) <= reach);
        }
        for (const [id, entry] of shown) {
            if (live.has(id)) continue;
            entry.marker.remove();
            shown.delete(id);
        }
    }

    async function meet(dragon, event) {
        if (inEncounter || !me) return;
        const distance = distanceMeters(me, dragon);
        if (distance > reach) {
            if (walkTo(dragon, event, reach * WALK_UP_TO)) return;
            toast(`${dragon.name} ist noch ${Math.round(distance - reach)} m zu weit weg. Geh näher ran!`);
            return;
        }
        inEncounter = true;
        // The scene behind the dragon is the place on the map where it stands.
        const under = mapReady ? map.queryRenderedFeatures(map.project([dragon.lon, dragon.lat])) : [];
        const scene = sceneFor(under.map((f) => ({ layer: f.sourceLayer, class: f.properties?.class })), dragon.category, SCENES);
        const { joined } = await startEncounter(dragon, { first: friends.length === 0, scene, flat: calm });
        inEncounter = false;
        if (!joined) return;
        const friend = {
            id: `${dragon.seed}-${Date.now()}`,
            species: dragon.species,
            name: dragon.name,
            category: dragon.category,
            subject: dragon.subject,
            seed: dragon.seed,
            since: Date.now()
        };
        metIds.add(tag(dragon.id));
        // update() is a serialized read-change-write, so other screens never lose this write.
        [friends] = await Promise.all([
            update('friends', [], (list) => [...list, friend]),
            update('met', [], (list) => [...list.filter((m) => isTag(m.id) && m.until > Date.now()), { id: tag(dragon.id), until: dragon.until }])
        ]);
        earnStars('dragon');
        refreshHint();
        emit('friend:new', friend);
        showFriends();
        refresh();
        // The first friend: say where it went and what to tap now – the camp sign has only changed silently.
        toast(friends.length === 1 ? `${dragon.name} wohnt jetzt bei dir. Tippe auf „1 Drache“!` : `${dragon.name} kommt mit dir mit!`, friends.length === 1 ? 7000 : undefined);
    }

    function drawReach() {
        if (mapReady && me) map.getSource('reach')?.setData(circlePolygon(me, reach));
    }

    /** The fix before this one and when it came; only lives in memory. */
    let lastFix = null;
    /** When the speed was last worked out. Standing still brings no counted step, so the speed is let down by time. */
    let speedAt = Date.now();
    function slowDown() {
        const idle = (Date.now() - speedAt) / 1000;
        if (idle < 5 || speed === 0) return;
        speedAt = Date.now();
        speed = nextSpeed(speed, 0, idle);
        if (speed < 0.2) speed = 0;
        const next = reachFor(speed);
        if (next === reach) return;
        reach = next;
        drawReach();
        refresh();
    }
    async function countWalk(place) {
        const now = Date.now();
        const from = lastFix;
        // A vague fix (indoors, between houses) would add metres nobody walked.
        if (place.accuracy > 40) return;
        // Small moves are collected: the start point stays until the child is clearly away from it.
        if (!movesOn(from, place, place.accuracy)) return slowDown();
        lastFix = { lat: place.lat, lon: place.lon, time: now };
        if (!from) return;
        // In test mode a tap is a walk at a child's pace.
        const seconds = test ? distanceMeters(from, place) / 1.4 : (now - from.time) / 1000;
        speed = nextSpeed(speed, distanceMeters(from, place), seconds);
        speedAt = now;
        reach = reachFor(speed);
        let stretches = 0;
        await update('walk', 0, (walked) => {
            const step = addStep(walked, from, place, seconds);
            stretches = step.stretches;
            return step.walked;
        });
        if (!stretches) return;
        let before = 0;
        const food = await update('food', START_FOOD, (have) => {
            before = have;
            return addFood(have, stretches);
        });
        showFood(food);
        emit('walk:stretch', { meters: stretches * STRETCH_M });
        // never promise a berry that does not fit into the basket
        toast(food > before ? `Du bist ${STRETCH_M} m gelaufen. Eine Beere für dich!` : `Du bist ${STRETCH_M} m gelaufen. Toll! Dein Korb ist schon voll.`);
    }

    function setPlace(place) {
        countWalk(place);
        me = { lat: place.lat, lon: place.lon };
        if (!map) createMap();
        meMarker.setLngLat([me.lon, me.lat]);
        drawReach();
        if (placeMarkers) lures = placeMarkers.refresh(me);
        // The view travels with the child, always.
        map.easeTo({ center: [me.lon, me.lat], duration: 600 });
        refresh();
    }

    function createMap() {
        wait.hidden = true;
        map = new GlMap({
            container: $('.map-gl'),
            style: STYLE_URL,
            center: [me.lon, me.lat],
            // The near view only. Zoom 15.5 is about 1.1 m per CSS px here: a phone screen shows roughly 400 m
            // across, so several dragons beyond the reach circle are in view – that is as far out as it goes. Further
            // out and closer in, parts of the painted map would switch on and off while zooming.
            zoom: 16,
            minZoom: 15.5,
            // Compact: on a phone the full attribution line would cover the bottom of the screen.
            attributionControl: { compact: true },
            maxZoom: 17.5,
            pitch: 45,
            maxPitch: 60,
            // A phone screen has two and a half to three device pixels per CSS pixel; the painted map does not need
            // them all, and every one costs the graphics chip. Two is sharp enough; a slow phone gets fewer below.
            pixelRatio: Math.min(window.devicePixelRatio || 1, MAP_PIXEL_RATIO),
            // The child is always in the middle: the map cannot be pushed away, only turned, tilted and zoomed.
            dragPan: false,
            dragRotate: false,
            keyboard: false,
            doubleClickZoom: false,
            boxZoom: false,
            // given here, not by enable() afterwards: enabling a handler that is already on changes nothing
            scrollZoom: { around: 'center' },
            touchZoomRotate: { around: 'center' }
        });
        turnWithFinger();
        const life = startLife($('.map-screen'));
        refreshHint();
        keepAwake();
        // On a phone that cannot keep up, show a little less rather than stutter.
        watchFrameRate((level) => {
            if (level === 1) {
                life.stop();
                growTrees.thin?.(2); // half of the surveyed trees
                map.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            } else {
                calm = true; // no strolling, no new animated loops
                growTrees.thin?.(4);
                map.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
                if (map.getLayer('relief')) map.setLayoutProperty('relief', 'visibility', 'none');
            }
        });
        camp = createCamp($('.map-screen'), {
            // The number of dragons may have changed in there (it cannot today, but the sign stays honest).
            home: () => visitHome(),
            garden: () => openGarden(),
            quests: () => openQuests(),
            cave: () => enterCave()
        });
        for (const id of Object.keys(keepsakes)) camp.keepsake(id);
        camp.badge('quests', 'Ziele');
        camp.badge('cave', 'Abenteuer'); // not "Höhle": the dragons' home next to it is a cave too
        if (cave) camp.show('cave');
        camp.badge('garden', 'Garten');
        showFriends();
        const dot = document.createElement('div');
        dot.className = 'me-marker';
        meMarker = new Marker({ element: dot }).setLngLat([me.lon, me.lat]).addTo(map);

        // Outdoors the network comes and goes. If the map has not arrived after a while, say so instead of
        // showing an empty screen; the camp is there either way, so the dragons can still be visited.
        // "Arrived" means a piece of the map itself: the description alone can come from the cache while every
        // piece of the map fails, and then the screen is just as empty.
        let gotTile = false;
        const noMap = setTimeout(() => {
            if (gotTile) return;
            mapMissing = true;
            refreshHint();
        }, MAP_PATIENCE_MS);
        map.on('data', (event) => {
            if (gotTile || event.dataType !== 'source' || event.sourceId !== 'openmaptiles' || !event.tile) return;
            gotTile = true;
            clearTimeout(noMap);
            mapMissing = false;
            refreshHint();
        });
        on('back:map', () => toast('Noch einmal zurück beendet das Spiel.'));
        window.addEventListener('offline', () => toast('Kein Internet: Die Karte wächst erst später weiter.'));
        // Ask for the map again by itself: when the network is back, and every now and then until it arrives.
        // Only when the map's description itself failed: a slow but working download must not be restarted.
        let styleFailed = false;
        map.on('error', (event) => {
            if (!mapReady && String(event.error?.message ?? '').includes(STYLE_URL)) styleFailed = true;
        });
        const askAgain = () => {
            if (mapReady || !styleFailed) return;
            styleFailed = false;
            map.setStyle(STYLE_URL);
        };
        window.addEventListener('online', askAgain);
        const retry = setInterval(askAgain, MAP_PATIENCE_MS);

        map.on('load', () => {
            clearInterval(retry);
            try {
                growTrees = paintMap(map);
            } catch (error) {
                // Without the painted look the plain map still works.
                console.warn(error);
            }
            map.addSource('reach', { type: 'geojson', data: circlePolygon(me, reach) });
            map.addLayer({ id: 'reach-fill', type: 'fill', source: 'reach', paint: { 'fill-color': '#ffb347', 'fill-opacity': 0.14 } });
            map.addLayer({ id: 'reach-line', type: 'line', source: 'reach', paint: { 'line-color': '#ffb347', 'line-width': 2, 'line-opacity': 0.8 } });
            mapReady = true;
            createPlaceMarkers(map, {
                viewRadius: VIEW_RADIUS_M,
                reach: () => reach,
                walkTo: (place, event) => walkTo(place, event, reach * WALK_UP_TO),
                tag, tagBefore: kept.before ? (id) => tagOf(id, kept.before) : null,
                toast,
                onFood: showFood
            }).then((markers) => {
                placeMarkers = markers;
                if (me) lures = markers.refresh(me);
                refresh();
            });
            refresh();
        });
        // Terrain is only known once the tiles under a dragon are drawn.
        map.on('idle', () => {
            if (me && placeMarkers) lures = placeMarkers.refresh(me);
            refresh();
            // Roofs, gardens, trees and flowers appear around what is being looked at, not only around the player.
            if (me) {
                const view = map.getCenter();
                growTrees({ lat: view.lat, lon: view.lng });
            }
        });
        // Dragons, bushes and signposts belong to the world: they grow and shrink with it when zooming.
        const fitMarkers = () => {
            const scale = Math.max(1, Math.min(4, 2 ** (map.getZoom() - 15.5))); // the same law as the trees (paint.js): twice as large per zoom level
            $('.map-screen').style.setProperty('--world-scale', scale.toFixed(3));
        };
        map.on('zoom', fitMarkers);
        fitMarkers();
        map.on('click', (event) => {
            if (event.originalEvent?.target?.closest?.('.dragon-marker')) return;
            walkTo({ lat: event.lngLat.lat, lon: event.lngLat.lng }, event.originalEvent);
        });
        setInterval(() => { slowDown(); refresh(); }, REFRESH_MS);
        // Dragons do not stand still: each strolls a slow loop around its place.
        if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            setInterval(() => {
                if (document.hidden || calm || topScreen()) return;
                const seconds = Date.now() / 1000;
                for (const { dragon, marker } of shown.values()) {
                    const at = wanderAround(dragon, dragon.seed, seconds);
                    marker.setLngLat([at.lon, at.lat]);
                }
            }, 120);
        }
    }


    /** One finger (or the mouse) turns the view around the child and tilts it; a short tap stays a tap. */
    function turnWithFinger() {
        const pad = map.getCanvasContainer();
        const fingers = new Map();
        let turning = false;
        pad.addEventListener('pointerdown', (event) => {
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            turning = false;
        });
        pad.addEventListener('pointermove', (event) => {
            const last = fingers.get(event.pointerId);
            if (!last || fingers.size !== 1 || !me) return;
            const dx = event.clientX - last.x;
            const dy = event.clientY - last.y;
            if (!turning && Math.hypot(dx, dy) < ORBIT_START_PX) return;
            turning = true;
            fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            map.jumpTo({ ...orbit({ bearing: map.getBearing(), pitch: map.getPitch() }, dx, dy), center: [me.lon, me.lat] });
        });
        const lift = (event) => fingers.delete(event.pointerId);
        for (const type of ['pointerup', 'pointercancel', 'pointerleave']) pad.addEventListener(type, lift);
    }

    const testStart = test;
    const locateButton = $('.map-locate');

    /** Without a location the child walks by tapping the map; the button asks for the location (again). */
    function walkByTapping() {
        test = true;
        lastFix = null;
        locateButton.hidden = testStart !== false;
        locateButton.disabled = false;
        refreshHint();
    }

    function startTest() {
        walkByTapping();
        setPlace(typeof testStart === 'object' ? testStart : TEST_START);
    }

    /**
     * Looks for the child's location. While it is not known, or may not be seen, the game starts at a fixed place
     * (TEST_START); as soon as a location comes, the child is there. asked: the child tapped the button.
     */
    function startGps({ asked = false } = {}) {
        let found = false, told = false;
        stopWatching();
        const patience = setTimeout(() => { if (!map) startTest(); }, LOCATION_PATIENCE_MS);
        const stop = watchLocation((place) => {
            clearTimeout(patience);
            if (!found && test) {
                test = false;
                // the way from the start place to here was not walked
                lastFix = null;
                speed = 0;
                locateButton.hidden = true;
                refreshHint();
                toast('Jetzt sehe ich, wo du bist. Los geht’s!');
            }
            found = true;
            setPlace(place);
        }, (reason) => {
            if (found) return; // a lost signal later: the last place stays
            clearTimeout(patience);
            locateButton.disabled = false;
            // a no is final until it is asked again; a signal that is only weak may still come
            if (reason === 'denied' || reason === 'unsupported') stopWatching();
            if (!map) startTest();
            if (told) return;
            told = true;
            toast(asked && reason === 'denied' ? BLOCKED_TEXT : NO_LOCATION_TEXT[reason] ?? NO_LOCATION_TEXT.unavailable, 9000);
        });
        stopWatching = () => {
            clearTimeout(patience);
            stop();
        };
    }

    locateButton.addEventListener('click', () => {
        locateButton.disabled = true;
        startGps({ asked: true });
    });

    if (test) startTest();
    else startGps();
}
