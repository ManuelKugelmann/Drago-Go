// Who the map comes from: one small line at the foot of the map, always there. The full names with their licences
// stand in "Über das Spiel" (data/credits.js).
import { inBavaria } from '../bavaria.js';
import { landOf } from '../lands.js';

const link = (to, name) => `<a href="${to}" target="_blank" rel="noopener">${name}</a>`;
/** For maps that show heights. */
export const HEIGHTS_BY = link('https://mapterhorn.com/attribution', '© Mapterhorn');
const WORLD = [link('https://openfreemap.org', 'OpenFreeMap'), link('https://www.openmaptiles.org/', '© OpenMapTiles'), link('https://www.openstreetmap.org/copyright', '© OpenStreetMap')];
const BAVARIA = [link('https://www.geodaten.bayern.de', 'Bayerische Vermessungsverwaltung'), link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')];

const WEATHER = [link('https://open-meteo.com/', 'Weather data by Open-Meteo.com')];

/** Adds the line to the map; it names those whose data is shown. -> { at(place), weather(is it the real one) } */
export function creditLine(container, more = []) {
    const line = document.createElement('p');
    line.className = 'map-credit';
    container.append(line);
    let bavaria = null, weather = false, own = false; // own: this land is invented, nobody is to be named
    const write = () => {
        line.innerHTML = own ? '' : [...WORLD, ...more, ...(bavaria ? BAVARIA : []), ...(weather ? WEATHER : [])].join(' ');
        line.style.fontSize = '';
        // looked at again with its new words, once the page has laid them out
        sizes.unobserve(line);
        sizes.observe(line);
    };
    /** One line on every screen: a narrow one gets smaller letters. Asked while the map is being made, the page would have to lay out everything at once. */
    const sizes = new ResizeObserver(() => {
        const wide = line.scrollWidth / line.clientWidth;
        if (wide > 1) line.style.fontSize = `${((parseFloat(line.style.fontSize) || 7.8) / wide).toFixed(2)}px`;
    });
    return {
        at(place) {
            const is = inBavaria(place.lat, place.lon), whole = landOf(place).whole;
            if (is === bavaria && whole === own) return;
            [bavaria, own] = [is, whole];
            write();
        },
        weather(is) {
            if (is === weather) return;
            weather = is;
            write();
        }
    };
}
