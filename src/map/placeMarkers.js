// Berry bushes, meeting points, portals, finds and what is built in a valley on the map: reads the points of interest of the base map,
// puts a bush, a signpost, a portal or what is found there on the map for each place. At a bush in reach a dragon of the child's asks tasks, and every right answer is a berry.
import { MAX_FOOD, START_FOOD, addFood } from '../care/food.js';
import { addTreat, foundAt } from '../care/treats.js';
import { FOODS } from '../data/foods.js';
import { emit } from '../events.js';
import { load, update } from '../storage/storage.js';
import { distanceMeters } from './geo.js';
import { beside, doorKind } from './doors.js';
import { findKind } from './finds.js';
import { BUSH_REST_MS, berriesAt, placesAround, towerKind } from './places.js';
import { isTag } from './tag.js';

/** So long new places are looked up in one go, the nearest first; the others follow a moment later, so nothing on the map stops for them. */
const AT_ONCE_MS = 6, NEXT_MS = 50;
/** After so many metres it is looked up anew which places are around. */
const STEPS_M = 12;

/**
 * askAt(place, { many, solved }): a dragon asks so many tasks there; -> how many were solved, null when nobody can ask now.
 * view: the drawn map (view/solid.js). reach(): metres, asked every time because it grows with the speed. onFood(count, { from, gained }): called with the new number of berries; from: the bush they are from, gained: how many.
 * standAt(place): where its thing stands, { lat, lon }; null while the map there is not known, false for nowhere.
 * categories(): of the child's own dragons, what they like is found more often. walkTo(place, event): sets off to a place out of reach where the child walks by tapping, else false.
 * tag(key): the tag a place is remembered by (never its coordinates). toast(text): shows a short message. own: { door, find, work }: who knows the places of that kind, { name(place), look(place), sleeps(place), enter(place, event, me) }. -> { refresh(me, news): shows the places around me, returns what attracts dragons; news: there is a new piece of the map }
 */
export async function createPlaceMarkers(view, { viewRadius, standAt, reach, walkTo, tag, tagBefore = null, onFood, askAt, toast, categories, own }) {
    /** Place key -> { place: with the spot it stands on, stood: null when there is no room for it } */
    const shown = new Map();
    let places = [], meets = [], towers = [];
    let me = null;
    // Bushes picked a moment ago: tag -> time they have berries again. Pruned; old entries with a plain key go.
    const fresh = (all, now) => Object.fromEntries(Object.entries(all).filter(([key, until]) => isTag(key) && until > now));
    let resting = await update('bushes', {}, (all) => fresh(all, Date.now()));
    onFood(await load('food', START_FOOD));

    /**
     * Until when this bush rests (0: it has berries). Just after midnight the tags are new; tagBefore(key) is
     * yesterday's tag for as long as the map still knows it, so a bush picked at five to twelve stays empty.
     */
    const restsUntil = (key) => Math.max(resting[tag(key)] ?? 0, tagBefore ? resting[tagBefore(key)] ?? 0 : 0);

    /** Bushes being picked right now: a second tap must wait for the first, or the berries count twice. */
    const picking = new Set();
    /** Bushes at which the child stopped before the last berry: key -> how many still hang there. */
    const left = new Map();

    async function pick(place, event) {
        if (!me || picking.has(place.key)) return;
        const distance = distanceMeters(me, place);
        if (distance > reach()) {
            if (walkTo(place, event)) return;
            toast(`Der Beerenbusch ist noch ${Math.round(distance - reach())} m zu weit weg.`);
            return;
        }
        const now = Date.now();
        if (restsUntil(place.key) > now) {
            toast('Hier wachsen gerade neue Beeren. Komm später wieder!');
            return;
        }
        picking.add(place.key);
        try {
            await gather(place, now);
        } finally {
            picking.delete(place.key);
        }
    }

    async function gather(place, now) {
        const before = await load('food', START_FOOD);
        if (before >= MAX_FOOD) {
            toast('Dein Korb ist voll. Füttere erst deine Drachen!');
            return;
        }
        const extra = await load('extraBerries', 0), many = Math.min(MAX_FOOD - before, (left.get(place.key) ?? berriesAt(place, now)) + extra);
        let food = before;
        const gained = await askAt(place, { many, solved: async () => { food = await update('food', START_FOOD, (have) => addFood(have, 1)); } });
        if (!gained) return;
        await update('extraBerries', 0, (have) => Math.max(0, have - gained));
        if (gained < many) { // put away before the end: the others still hang there
            left.set(place.key, many - gained);
            picked(place, food, gained);
            return;
        }
        left.delete(place.key);
        resting = await update('bushes', {}, (all) => ({ ...fresh(all, now), [tag(place.key)]: now + BUSH_REST_MS }));
        const treat = foundAt(Math.random, categories());
        if (treat) await update('treats', {}, (all) => addTreat(all, treat));
        picked(place, food, gained, treat);
        paint();
    }

    function picked(place, food, gained, treat = null) {
        onFood(food, { from: shown.get(place.key)?.element, gained, treat });
        emit('berries:picked', { count: gained });
        const berries = gained === 1 ? '1 Beere' : `${gained} Beeren`;
        toast(treat ? `${berries} und ${FOODS[treat].one}!` : `Du hast ${berries} gepflückt!`);
    }

    function add(point) {
        const spot = standAt(point);
        if (spot === null) return;
        const place = { ...point, ...spot };
        if (!spot) { shown.set(place.key, { place, stood: null }); return; }
        const by = own[place.kind], look = by?.look(place) ?? { kind: place.kind }, element = document.createElement(place.kind === 'lure' ? 'div' : 'button');
        element.className = `place-marker place-${place.kind}`;
        if (place.kind !== 'lure') {
            element.type = 'button';
            element.setAttribute('aria-label', by ? by.name(place) : 'Beerenbusch');
            element.addEventListener('click', async (event) => {
                event.stopPropagation();
                if (!by) return pick(place, event);
                await by.enter(place, event, me);
                paint();
            });
        } else {
            element.setAttribute('aria-label', 'Treffpunkt: hier kommen gern Drachen vorbei');
        }
        shown.set(place.key, { place, element, stood: view.stand(element, place, look) });
    }

    /** Updates how each marker looks: in reach, resting. */
    function paint() {
        const now = Date.now();
        for (const { place, stood } of shown.values()) stood?.set({ near: Boolean(me) && distanceMeters(me, place) <= reach(), resting: own[place.kind]?.sleeps(place) ?? restsUntil(place.key) > now, state: own[place.kind]?.state?.(place) });
    }

    let next = 0, from = null;
    /** Puts up what is missing, as much as there is time for. */
    function fill() {
        clearTimeout(next);
        const until = performance.now() + AT_ONCE_MS;
        for (const place of places) {
            if (shown.has(place.key)) continue;
            if (performance.now() > until) { next = setTimeout(fill, NEXT_MS); break; }
            add(place);
        }
        paint();
    }
    const lures = () => [...meets, ...places.filter((p) => p.kind === 'work' && p.distance <= viewRadius && own.work.sleeps(p)), ...towers]; // what is built in a valley draws its dragons
    const markers = {
        refresh(position, news = false) {
            me = position;
            // the phone tells its place every second: only after some steps, or with a new piece of the map, others are around
            if (!news && from && distanceMeters(from, me) < STEPS_M) {
                paint();
                return lures();
            }
            const pois = view.pois();
            if (pois) {
                const portals = placesAround(pois, me, viewRadius, doorKind);
                const built = [...own.work.around(me), ...own.sign.around(me)]; // the signpost knows gates and springs, too
                const others = placesAround(pois, me, viewRadius);
                places = [...portals, ...built, ...placesAround(pois, me, viewRadius, findKind), ...beside(others, [...portals, ...built], distanceMeters)];
                meets = others.filter((p) => p.kind === 'lure'); // dragons meet there, whether there is room for a signpost or not
                towers = placesAround(pois, me, viewRadius, towerKind);
                from = me;
            }
            const live = new Set(places.map((p) => p.key));
            for (const [key, entry] of shown) {
                if (live.has(key)) continue;
                entry.stood?.remove();
                shown.delete(key);
            }
            fill();
            return lures();
        }
    };
    return markers;
}
