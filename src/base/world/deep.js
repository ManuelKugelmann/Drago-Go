// A cavern's world whose painting has depth of its own (public/art/deep/): terraces, walls and arch stand where they were painted.
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../../scene3d/body.js';
import { hangRelief } from '../../scene3d/relief.js';

const SEES = 1.6; // so much wider than high a window sees, against the painter's eye, close up
const UNDER = 0.8; // the cave's floor reaches a little over it, so no gap shows
const SPARE = 0.3; // of the painting's width past each edge, for the way in and the swaying

/** picture: of data/worlds.js; deep: its name in public/art/deep/. -> { hang(stage, aspect) (again whenever the window has another shape),
 *  ends: z where its ground ends towards the child, letGo() }, or null */
export async function loadDeep({ deep, eye, fov }) {
    const numbers = deep && await bodyNumbers(deep), pictures = numbers && await bodyPictures(deep);
    if (!pictures) return null;
    const hung = hangRelief(numbers, { eye, top: eye[1], bottom: eye[1], aspect: numbers.aspect, least: 2 * eye[2] * Math.tan((fov * Math.PI) / 360) });
    let widest = 0;
    return {
        ends: eye[2] - (eye[1] * eye[2]) / ((1 - numbers.horizon) * hung.high) - UNDER,
        hang(stage, aspect) {
            const sides = Math.max(0, (aspect / numbers.aspect) * (SEES / 2) - 0.5) + SPARE;
            if (sides <= widest) return;
            widest = sides;
            hangBody(stage, numbers, pictures, { hung, eye, sides });
        },
        letGo() { letBodyGo(pictures); },
    };
}
