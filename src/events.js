// Tiny event bus so modules do not have to import each other.
const listeners = new Map();

/** Subscribes to an event. Returns a function that unsubscribes. */
export function on(name, fn) {
    if (!listeners.has(name)) listeners.set(name, new Set());
    listeners.get(name).add(fn);
    return () => listeners.get(name).delete(fn);
}

export function emit(name, data) {
    for (const fn of listeners.get(name) ?? []) fn(data);
}
