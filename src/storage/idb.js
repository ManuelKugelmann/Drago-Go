// IndexedDB as a backend for createStore: one database, one object store, string values.
const DB_NAME = 'drago-go';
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
