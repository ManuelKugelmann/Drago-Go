// The ground of the hollow world as it is seen from far away (data/hollowWorld.js `afar`): fetched when a child goes there for the first time. Until it is there, and without it, all is rock.
import { DataTexture, LinearFilter, TextureLoader } from 'three';
import { HOLLOW } from '../../../data/hollowWorld.js';

let coming = null;
/** shared: the numbers of all materials (materials.js). changed(): called when it is there */
export function showRealm(shared, changed) {
    if (coming) return;
    const rock = shared.realm.value = new DataTexture(new Uint8Array([124, 126, 122, 255]), 1, 1);
    rock.needsUpdate = true;
    coming = new TextureLoader().loadAsync(new URL(import.meta.env.BASE_URL + HOLLOW.afar.file, document.baseURI).href).then((picture) => {
        picture.flipY = false;
        picture.generateMipmaps = false;
        picture.minFilter = picture.magFilter = LinearFilter;
        shared.realm.value = picture;
        rock.dispose();
        changed();
    }).catch(() => { coming = null; });
}
