import { saveName } from './players.js';

// IndexedDB as a backend for createStore: one database per deployment, one object store, string values.
// Release, dev and branch previews share one origin, and IndexedDB is per origin:
// the deploy path goes into the name so a preview never touches the release player's data.
// Each player on the device has a database of their own; the first keeps the one from before there were players.
const DB_NAME = saveName();
const STORE_NAME = 'keyval';

let opening;

function open() {
    opening ??= new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('IndexedDB blocked'));
    });
    return opening;
}

async function run(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, mode);
        const request = work(transaction.objectStore(STORE_NAME));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

/** Reads something in the save of any player of this device, next to the one that is open. -> the values, null for what is not there; a save that does not exist is not made by that. */
export function peek(id, keys) {
    const nothing = keys.map(() => null);
    return new Promise((resolve) => {
        const request = indexedDB.open(saveName(id));
        request.onupgradeneeded = () => request.transaction.abort();
        request.onerror = (event) => { event.preventDefault(); resolve(nothing); };
        request.onsuccess = () => {
            const db = request.result, close = (values) => { db.close(); resolve(values); };
            try {
                const store = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME), asked = keys.map((key) => store.get(key));
                store.transaction.oncomplete = () => close(asked.map(({ result }) => { try { return JSON.parse(result) ?? null; } catch { return null; } }));
                store.transaction.onerror = store.transaction.onabort = () => close(nothing);
            } catch { close(nothing); }
        };
    });
}

/** Empties the save of who is playing. */
export const wipe = () => run('readwrite', (store) => store.clear());

export const idbBackend = {
    get: (key) => run('readonly', (store) => store.get(key)),
    set: (key, text) => run('readwrite', (store) => store.put(text, key)),
};
