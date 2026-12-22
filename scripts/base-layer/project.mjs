// The survey's coordinates (ETRS89 / UTM zone 32N, metres east and north) -> a place on the map. Pure.
// Krüger's series to the third power of n, good to about a millimetre inside the zone.
import { tileAt } from '../../src/map/geo.js';

const A = 6378137, F = 1 / 298.257222101; // GRS80
const N = F / (2 - F), RADIUS = (A / (1 + N)) * (1 + N ** 2 / 4 + N ** 4 / 64);
const SCALE = 0.9996, EAST_0 = 500000, MERIDIAN = 9;
const BETA = [N / 2 - (2 * N ** 2) / 3 + (37 * N ** 3) / 96, N ** 2 / 48 + N ** 3 / 15, (17 * N ** 3) / 480];
const DELTA = [2 * N - (2 * N ** 2) / 3 - 2 * N ** 3, (7 * N ** 2) / 3 - (8 * N ** 3) / 5, (56 * N ** 3) / 15];
const deg = (radians) => (radians * 180) / Math.PI;

/** east, north: metres in UTM 32N. -> { lat, lon } in degrees */
export function placeOfUtm(east, north) {
    const xi = north / (SCALE * RADIUS), eta = (east - EAST_0) / (SCALE * RADIUS);
    let xi1 = xi, eta1 = eta;
    BETA.forEach((beta, at) => {
        const twice = 2 * (at + 1);
        xi1 -= beta * Math.sin(twice * xi) * Math.cosh(twice * eta);
        eta1 -= beta * Math.cos(twice * xi) * Math.sinh(twice * eta);
    });
    const chi = Math.asin(Math.sin(xi1) / Math.cosh(eta1));
    const lat = DELTA.reduce((sum, delta, at) => sum + delta * Math.sin(2 * (at + 1) * chi), chi);
    return { lat: deg(lat), lon: MERIDIAN + deg(Math.atan2(Math.sinh(eta1), Math.cos(xi1))) };
}

/**
 * -> a function from [east, north] to [x, y] on the map at `zoom`, in pieces (the whole part is the piece, the rest
 * the place in it; x east, y south) times `scale`: cells of the land grid, or units of the lines.
 */
export const toMap = (zoom, scale = 1) => ([east, north]) => {
    const { lat, lon } = placeOfUtm(east, north), at = tileAt(lat, lon, zoom);
    return [at.x * scale, at.y * scale];
};
