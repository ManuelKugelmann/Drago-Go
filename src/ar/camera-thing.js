// The camera that is tapped to take a picture: a thing that stands in the picture, or hangs at its edge.
import { artPath } from '../art.js';
import { kitMark } from '../kit/kit.js';

/** -> its picture; without the file the mark out of the kit takes its place */
export function cameraThing() {
    const thing = Object.assign(new Image(), { alt: '', src: artPath('things/camera') });
    thing.addEventListener('error', () => { thing.outerHTML = kitMark('camera', '📷'); });
    return thing;
}
