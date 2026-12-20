// The child's camp travels with them: a little dragon cave and a garden gate stand next to the player
// on the map. Tapping them opens "Meine Drachen" and the garden – places in the world instead of buttons.
import { Marker } from 'maplibre-gl';
import { offset } from './geo.js';

/** How far left and right of the player the camp stands: far enough that the two do not overlap. */
const CAMP_DISTANCE_M = 62;
const CAMP_BEARINGS = { home: 262, garden: 98 };

/** Where the camp places stand for a player at me. Other markers keep clear of these spots. */
export function campSpots(me) {
    return Object.values(CAMP_BEARINGS).map((bearing) => offset(me, CAMP_DISTANCE_M, bearing));
}

const CAVE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="30" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M6 56c-2-22 6-44 30-46 24 2 32 24 30 46z" fill="#9a8f84" stroke="#5b5148" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M14 52c0-16 6-32 22-34 5 1 9 4 12 8-10-2-22 6-26 26z" fill="#b9aea2" opacity=".8"/>
<path d="M24 56c-1-16 3-26 12-26s13 10 12 26z" fill="#2c2433" stroke="#5b5148" stroke-width="2"/>
<circle class="glow" cx="36" cy="46" r="7" fill="#ffb347" opacity=".85"/>
<path d="M30 12c2-5 6-8 6-8s4 3 6 8" fill="none" stroke="#6fa85a" stroke-width="3" stroke-linecap="round"/>
<circle cx="52" cy="22" r="3" fill="#6fa85a"/><circle cx="18" cy="30" r="2.5" fill="#6fa85a"/>
</svg>`;

const GATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="28" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M12 58V26c0-14 10-22 24-22s24 8 24 22v32h-7V27c0-10-7-15-17-15s-17 5-17 15v31z" fill="#a8743f" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M22 58V34h28v24z" fill="#d9b26f" stroke="#6b4522" stroke-width="2"/>
<path d="M29 34v24M36 34v24M43 34v24" stroke="#6b4522" stroke-width="2"/>
<g class="glow"><circle cx="16" cy="14" r="5" fill="#ff8fb0"/><circle cx="56" cy="14" r="5" fill="#ffd84d"/><circle cx="36" cy="6" r="5" fill="#fff"/></g>
<path d="M10 22c4-6 10-8 14-6M62 22c-4-6-10-8-14-6" fill="none" stroke="#5f9f48" stroke-width="3" stroke-linecap="round"/>
</svg>`;

/**
 * Adds the camp to the map. open: { home(), garden() }. -> { move(me), badge(kind, text) }
 * badge shows a small sign under a camp place, e.g. the number of dragons.
 */
export function createCamp(map, open) {
    const places = [
        { kind: 'home', svg: CAVE_SVG, label: 'Meine Drachen', bearing: CAMP_BEARINGS.home },
        { kind: 'garden', svg: GATE_SVG, label: 'Drachengarten', bearing: CAMP_BEARINGS.garden }
    ].map((place) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = `camp-marker camp-${place.kind}`;
        element.setAttribute('aria-label', place.label);
        element.innerHTML = `${place.svg}<span class="camp-sign"></span>`;
        element.addEventListener('click', (event) => {
            event.stopPropagation();
            open[place.kind]();
        });
        return { ...place, element, marker: null };
    });

    return {
        /** Puts the camp a few steps to the left and right of the player. */
        move(me) {
            for (const place of places) {
                const at = offset(me, CAMP_DISTANCE_M, place.bearing);
                if (place.marker) place.marker.setLngLat([at.lon, at.lat]);
                else place.marker = new Marker({ element: place.element, anchor: 'bottom' }).setLngLat([at.lon, at.lat]).addTo(map);
            }
        },
        badge(kind, text) {
            const sign = places.find((place) => place.kind === kind)?.element.querySelector('.camp-sign');
            if (sign) sign.textContent = text;
        }
    };
}
