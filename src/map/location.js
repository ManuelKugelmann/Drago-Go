// Device location. It stays on the device: nothing is stored or sent.

/**
 * Where the game starts when there is no location (see startGps in map.js, and test mode): the lawn beside
 * the Viscardi-Gymnasium in Fürstenfeldbruck – open ground with houses, green and paths around it.
 * A fixed public place, nobody's position.
 */
export const TEST_START = { lat: 48.1678, lon: 11.2243 };

const REASONS = { 1: 'denied', 2: 'unavailable', 3: 'timeout' };

/**
 * Watches the location. onPlace({ lat, lon, accuracy, speed, heading }) for every new position (metres a second and degrees, null where the device tells none),
 * onError('denied' | 'unavailable' | 'timeout' | 'unsupported') when it does not work.
 * Returns a function that stops watching.
 */
export function watchLocation(onPlace, onError) {
    if (!('geolocation' in navigator)) {
        onError('unsupported');
        return () => {};
    }
    const id = navigator.geolocation.watchPosition(
        (p) => onPlace({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy, speed: p.coords.speed, heading: p.coords.heading }),
        (e) => onError(REASONS[e.code] ?? 'unavailable'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
}
