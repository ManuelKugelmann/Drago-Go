// Where the sun stands in the sky, by the hour and the place on earth, and how that lights the map. Worked out on the device, nothing is asked for it. Pure.
// After "Astronomical Algorithms" (J. Meeus) in the short form of the Astronomical Almanac, good to a hundredth of a degree in these years.
const RAD = Math.PI / 180, DAY_MS = 86_400_000, J2000_MS = Date.UTC(2000, 0, 1, 12);
/** The map stays easy to read: its light never comes from lower or higher than this, degrees. A winter sun would lay every street in the shade. */
const LOWEST = 32, HIGHEST = 60;
/** By night the light is the moon's, from the south-west. */
const NIGHT = { azimuth: 228, height: 48 };

/** at: ms since 1970; lat, lon in degrees. -> { azimuth: from the north by the east, height: over the horizon }, degrees */
export function sunAt(at, lat, lon) {
    const days = (at - J2000_MS) / DAY_MS, turn = (degrees) => ((degrees % 360) + 360) % 360;
    const mean = turn(280.46 + 0.9856474 * days), anomaly = turn(357.528 + 0.9856003 * days) * RAD;
    const along = (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD, tilt = (23.439 - 0.0000004 * days) * RAD;
    const rises = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along)), up = Math.asin(Math.sin(tilt) * Math.sin(along));
    const hour = turn(280.46062 + 360.98564737 * days + lon) * RAD - rises, north = lat * RAD;
    const height = Math.asin(Math.sin(north) * Math.sin(up) + Math.cos(north) * Math.cos(up) * Math.cos(hour));
    const azimuth = Math.atan2(-Math.cos(up) * Math.sin(hour), Math.sin(up) * Math.cos(north) - Math.cos(up) * Math.sin(north) * Math.cos(hour));
    return { azimuth: turn(azimuth / RAD), height: height / RAD };
}

/** -> where the light of the map comes from at that time: a direction of length 1, x east, y north, z up */
export function lightAt(at, lat, lon) {
    const sun = sunAt(at, lat, lon), { azimuth, height } = sun.height > -4 ? sun : NIGHT, up = Math.max(LOWEST, Math.min(HIGHEST, height)) * RAD;
    return [Math.sin(azimuth * RAD) * Math.cos(up), Math.cos(azimuth * RAD) * Math.cos(up), Math.sin(up)];
}
