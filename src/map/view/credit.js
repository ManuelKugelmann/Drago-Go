// Who the map comes from: one small line at the foot of the map, always there. The full names with their licences
// stand in "Über das Spiel" (data/credits.js).
import { inBavaria } from '../bavaria.js';

const link = (to, name) => `<a href="${to}" target="_blank" rel="noopener">${name}</a>`;
/** For maps that show heights. */
export const HEIGHTS_BY = link('https://mapterhorn.com/attribution', '© Mapterhorn');
const WORLD = [link('https://openfreemap.org', 'OpenFreeMap'), link('https://www.openmaptiles.org/', '© OpenMapTiles'), link('https://www.openstreetmap.org/copyright', '© OpenStreetMap')];
const BAVARIA = [link('https://www.geodaten.bayern.de', 'Bayerische Vermessungsverwaltung'), link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')];

/** Adds the line to the map. -> at(place): names those whose data is shown there. */
export function creditLine(container, more = []) {
    const line = document.createElement('p');
    line.className = 'map-credit';
    container.append(line);
    let shown = null;
    return (place) => {
        const bavaria = inBavaria(place.lat, place.lon);
        if (bavaria === shown) return;
        shown = bavaria;
        line.innerHTML = [...WORLD, ...more, ...(bavaria ? BAVARIA : [])].join(' ');
        // one line on every screen: a narrow one gets smaller letters
        line.style.fontSize = '';
        const wide = line.scrollWidth / line.clientWidth;
        if (wide > 1) line.style.fontSize = `${(7.8 / wide).toFixed(2)}px`;
    };
}
