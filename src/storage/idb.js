import { currentSaveSuffix } from './players.js';

// IndexedDB as a backend for createStore: one database per deployment, one object store, string values.
// Release, dev and branch previews share one origin, and IndexedDB is per origin:
// the deploy path goes into the name so a preview never touches the release player's data.
// Each player on the device has a database of their own; the first keeps the one from before there were players.
const DB_NAME = `drago-go:${import.meta.env.BASE_URL}${currentSaveSuffix()}`;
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

export const idbBackend = {
    get: (key) => run('readonly', (store) => store.get(key)),
    set: (key, text) => run('readwrite', (store) => store.put(text, key)),
};
