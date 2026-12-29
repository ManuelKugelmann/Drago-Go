// Key-value store over any backend with async get(key) -> string | undefined and set(key, string).
// Values travel as JSON text, so callers always get their own copy. If the backend fails once
// (private mode, storage blocked), the store carries on in memory for the rest of the session.
export function createStore(backend) {
    const memory = new Map();
    let backendWorks = true, pretends = false;

    async function read(key) {
        if (pretends && memory.has(key)) return memory.get(key);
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
        if (!backendWorks || pretends) return;
        try {
            await backend.set(key, text);
        } catch {
            backendWorks = false;
        }
    }

    // Read, change and write back as one step. Updates run one after another, so two modules
    // changing the same key (a new friend joins while another is fed) never lose each other's change.
    let queue = Promise.resolve();
    function update(key, fallback, change) {
        const result = queue.then(async () => {
            const next = change(await load(key, fallback));
            await save(key, next);
            return next;
        });
        queue = result.catch(() => {});
        return result;
    }

    /** From now on nothing is written any more: what changes is only remembered until the page is left. */
    const pretend = () => { pretends = true; };

    return { load, save, update, pretend };
}
