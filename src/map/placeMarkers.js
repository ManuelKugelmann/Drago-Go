// Berry bushes and meeting points on the map: reads the points of interest of the base map,
// shows a marker for each place, and hands out berries when a bush in reach is tapped.
import { Marker } from 'maplibre-gl';
import { MAX_FOOD, START_FOOD, addFood } from '../care/food.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { load, update } from '../storage/storage.js';
import { pin } from './pin.js';
import { distanceMeters } from './geo.js';
import { BUSH_REST_MS, berriesAt, placesAround } from './places.js';
import { isTag } from './tag.js';

const BUSH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
<ellipse cx="24" cy="42" rx="15" ry="4" fill="rgb(60 70 40 / 0.3)"/>
<path d="M8 34c-5-7 0-16 8-15 1-8 13-9 16-1 8-2 13 8 8 15-3 5-28 6-32 1z" fill="#3f8f4f" stroke="#2b6a3c" stroke-width="2" stroke-linejoin="round"/>
<path d="M13 30c-2-5 2-9 7-8 1-5 9-6 11-1 5-1 8 4 6 8" fill="#5bb565" opacity=".85"/>
<g class="berries" fill="#e8425a" stroke="#a3233b" stroke-width="1.2">
<circle cx="15" cy="30" r="4"/><circle cx="25" cy="24" r="4.3"/><circle cx="33" cy="31" r="4"/><circle cx="23" cy="35" r="3.6"/>
</g>
<g fill="#fff" opacity=".8"><circle cx="13.8" cy="28.6" r="1.1"/><circle cx="23.8" cy="22.6" r="1.2"/><circle cx="31.8" cy="29.6" r="1.1"/></g>
</svg>`;

const LURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
<ellipse cx="24" cy="43" rx="12" ry="3.5" fill="rgb(60 70 40 / 0.3)"/>
<rect x="22" y="12" width="4" height="31" rx="2" fill="#8a6238" stroke="#5f4124" stroke-width="1.2"/>
<path d="M26 13h15l-4 6 4 6H26z" fill="#ffb347" stroke="#b9731a" stroke-width="1.5" stroke-linejoin="round"/>
<path class="spark" d="M12 8l1.6 4.4L18 14l-4.4 1.6L12 20l-1.6-4.4L6 14l4.400-1.6z" fill="#fff3b0" stroke="#e0a82e" stroke-width="1"/>
</svg>`;

/**
 * map: the MapLibre map. reach(): metres, asked every time because it grows with the speed. onFood(count): called with the new number of berries.
 * walkTo(place, event): sets off to a place out of reach where the child walks by tapping, else false.
 * tag(key): the tag a place is remembered by (never its coordinates). toast(text): shows a short message. -> { refresh(me): shows the places around me, returns the lures }
 */
export async function createPlaceMarkers(map, { viewRadius, reach, walkTo, tag, tagBefore = null, onFood, toast }) {
    /** Place key -> { place, marker, element } */
    const shown = new Map();
    let places = [];
    let me = null;
    // Bushes picked a moment ago: tag -> time they have berries again. Pruned; old entries with a plain key go.
    const fresh = (all, now) => Object.fromEntries(Object.entries(all).filter(([key, until]) => isTag(key) && until > now));
    let resting = await update('bushes', {}, (all) => fresh(all, Date.now()));
    onFood(await load('food', START_FOOD));

    function readPois() {
        const seen = new Set();
        const pois = [];
        for (const feature of map.querySourceFeatures('openmaptiles', { sourceLayer: 'poi' })) {
            if (feature.geometry.type !== 'Point') continue;
            const [lon, lat] = feature.geometry.coordinates;
            const id = `${lat.toFixed(5)}:${lon.toFixed(5)}`;
            if (seen.has(id)) continue; // the same point comes once per map tile
            seen.add(id);
            pois.push({ lat, lon, class: feature.properties.class, subclass: feature.properties.subclass, rank: feature.properties.rank });
        }
        return pois;
    }

    /**
     * Until when this bush rests (0: it has berries). Just after midnight the tags are new; tagBefore(key) is
     * yesterday's tag for as long as the map still knows it, so a bush picked at five to twelve stays empty.
     */
    const restsUntil = (key) => Math.max(resting[tag(key)] ?? 0, tagBefore ? resting[tagBefore(key)] ?? 0 : 0);

    /** Bushes being picked right now: a second tap must wait for the first, or the berries count twice. */
    const picking = new Set();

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
        const food = await update('food', START_FOOD, (have) => addFood(have, berriesAt(place, now)));
        resting = await update('bushes', {}, (all) => ({ ...fresh(all, now), [tag(place.key)]: now + BUSH_REST_MS }));
        onFood(food);
        earnStars('berries');
        const gained = food - before;
        emit('berries:picked', { count: gained });
        toast(gained === 1 ? 'Du hast 1 Beere gepflückt!' : `Du hast ${gained} Beeren gepflückt!`);
        paint();
    }

    function add(place) {
        const element = document.createElement(place.kind === 'bush' ? 'button' : 'div');
        element.className = `place-marker place-${place.kind}`;
        // The painted picture; the drawn one takes over if it does not load.
        const drawn = place.kind === 'bush' ? BUSH_SVG : LURE_SVG;
        const painted = place.kind === 'bush' ? ['berry-bush', 'bush'] : ['signpost'];
        element.innerHTML = painted.map((name, i) => `<img class="${i ? 'rest' : 'fresh'}" src="${import.meta.env.BASE_URL}art/sprites/${name}.webp" alt="" width="48" height="48">`).join('');
        for (const img of element.querySelectorAll('img')) img.addEventListener('error', () => { element.innerHTML = drawn; }, { once: true });
        if (place.kind === 'bush') {
            element.type = 'button';
            element.setAttribute('aria-label', 'Beerenbusch');
            element.addEventListener('click', (event) => {
                event.stopPropagation();
                pick(place, event);
            });
        } else {
            element.setAttribute('aria-label', 'Treffpunkt: hier kommen gern Drachen vorbei');
        }
        const marker = new Marker({ element: pin(element), anchor: 'bottom' }).setLngLat([place.lon, place.lat]).addTo(map);
        shown.set(place.key, { place, marker, element });
    }

    /** Updates how each marker looks: in reach, resting. */
    function paint() {
        const now = Date.now();
        for (const { place, element } of shown.values()) {
            element.classList.toggle('near', Boolean(me) && distanceMeters(me, place) <= reach());
            element.classList.toggle('resting', restsUntil(place.key) > now);
        }
    }

    return {
        refresh(position) {
            me = position;
            if (map.areTilesLoaded()) places = placesAround(readPois(), me, viewRadius);
            const live = new Set(places.map((p) => p.key));
            for (const place of places) if (!shown.has(place.key)) add(place);
            for (const [key, entry] of shown) {
                if (live.has(key)) continue;
                entry.marker.remove();
                shown.delete(key);
            }
            paint();
            return places.filter((p) => p.kind === 'lure');
        }
    };
}
