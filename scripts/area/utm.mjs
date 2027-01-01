// From the survey's metres (UTM zone 32, EPSG:25832) to latitude and longitude. Pure.
const A = 6_378_137, F = 1 / 298.257222101, SCALE = 0.9996, MIDDLE = 9, EAST = 500_000;
const E2 = F * (2 - F), EP = E2 / (1 - E2), E1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2)), DEGREES = 180 / Math.PI;

/** east, north: metres. -> { lat, lon } in degrees, right to a few millimetres inside the zone */
export function fromUtm(east, north) {
    const mu = north / SCALE / (A * (1 - E2 / 4 - (3 * E2 ** 2) / 64 - (5 * E2 ** 3) / 256));
    const foot = mu + ((3 * E1) / 2 - (27 * E1 ** 3) / 32) * Math.sin(2 * mu) + ((21 * E1 ** 2) / 16 - (55 * E1 ** 4) / 32) * Math.sin(4 * mu) + ((151 * E1 ** 3) / 96) * Math.sin(6 * mu) + ((1097 * E1 ** 4) / 512) * Math.sin(8 * mu);
    const sin = Math.sin(foot), cos = Math.cos(foot), t = Math.tan(foot) ** 2, c = EP * cos ** 2, bent = 1 - E2 * sin ** 2, n = A / Math.sqrt(bent), r = (A * (1 - E2)) / bent ** 1.5, d = (east - EAST) / (n * SCALE);
    const lat = foot - ((n * Math.tan(foot)) / r) * (d ** 2 / 2 - ((5 + 3 * t + 10 * c - 4 * c ** 2 - 9 * EP) * d ** 4) / 24 + ((61 + 90 * t + 298 * c + 45 * t ** 2 - 252 * EP - 3 * c ** 2) * d ** 6) / 720);
    const lon = (d - ((1 + 2 * t + c) * d ** 3) / 6 + ((5 - 2 * c + 28 * t - 3 * c ** 2 + 8 * EP + 24 * t ** 2) * d ** 5) / 120) / cos;
    return { lat: lat * DEGREES, lon: MIDDLE + lon * DEGREES };
}
