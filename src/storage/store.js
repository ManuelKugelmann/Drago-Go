// Key-value store over any backend with async get(key) -> string | undefined and set(key, string).
// Values travel as JSON text, so callers always get their own copy. If the backend fails once
// (private mode, storage blocked), the store carries on in memory for the rest of the session.
export function createStore(backend) {
    const memory = new Map();
    let backendWorks = true;

    async function read(key) {
        if (backendWorks) {
            try {
                return await backend.get(key);
            } catch {
                backendWorks = false;
            }
        }
        return memory.get(key);
    }

    async function load(key, fallback) {
        const text = await read(key);
        if (typeof text !== 'string') return fallback;
        try {
            return JSON.parse(text);
        } catch {
            return fallback;
        }
    }

    async function save(key, value) {
        const text = JSON.stringify(value);
        if (typeof text !== 'string') throw new TypeError(`"${key}": value must be JSON-serialisable`);
        memory.set(key, text);
        if (!backendWorks) return;
        try {
            await backend.set(key, text);
        } catch {
            backendWorks = false;
        }
    }

    return { load, save };
}
