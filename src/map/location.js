// Device location. It stays on the device: nothing is stored or sent.

/**
 * Where the game starts when there is no location ("Ohne Standort ausprobieren" and test mode): the
 * Viscardi-Gymnasium in Fürstenfeldbruck, the owner's choice. A fixed public place, nobody's position.
 */
export const TEST_START = { lat: 48.1675, lon: 11.2245 };

const REASONS = { 1: 'denied', 2: 'unavailable', 3: 'timeout' };

/**
 * Watches the location. onPlace({ lat, lon, accuracy }) for every new position,
 * onError('denied' | 'unavailable' | 'timeout' | 'unsupported') when it does not work.
 * Returns a function that stops watching.
 */
export function watchLocation(onPlace, onError) {
    if (!('geolocation' in navigator)) {
        onError('unsupported');
        return () => {};
    }
    const id = navigator.geolocation.watchPosition(
        (p) => onPlace({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy }),
        (e) => onError(REASONS[e.code] ?? 'unavailable'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(id);
}
