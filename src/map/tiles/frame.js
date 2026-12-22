// The frame of the 3D map: metres from an anchor, x east, y north. Pure. Web Mercator keeps shapes, so one
// factor turns map units into metres; within the few kilometres a child walks it is right to a few parts in a thousand.
import { pointOfTile, tileAt } from '../geo.js';

const EARTH_M = 40_075_016.686;

/** anchor: { lat, lon }. -> { anchor, unit, toXY(lat, lon) -> [x, y], toPlace(x, y) -> { lat, lon }, ofTile(x, y, z) } */
export function createFrame(anchor) {
    const origin = tileAt(anchor.lat, anchor.lon, 0);
    /** Metres the whole map is wide at the anchor's latitude. */
    const unit = EARTH_M * Math.cos((anchor.lat * Math.PI) / 180);
    return {
        anchor: { lat: anchor.lat, lon: anchor.lon },
        unit,
        toXY(lat, lon) {
            const at = tileAt(lat, lon, 0);
            return [(at.x - origin.x) * unit, (origin.y - at.y) * unit];
        },
        toPlace: (x, y) => pointOfTile(origin.x + x / unit, origin.y - y / unit, 0),
        /** The upper left corner of a map tile and its size, in metres of this frame. */
        ofTile(x, y, z) {
            const n = 2 ** z;
            return { left: (x / n - origin.x) * unit, top: (origin.y - y / n) * unit, size: unit / n };
        }
    };
}
