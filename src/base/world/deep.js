// A cavern's world whose painting has depth of its own (public/art/deep/): terraces, walls and arch stand where they were painted.
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../../scene3d/body.js';
import { hangRelief } from '../../scene3d/relief.js';
import { aroundOf } from '../../scene3d/around.js';
import { pointsOf } from '../../unpacked.js';
import { hangRims } from './rim.js';
import { depthIn } from './spots.js';

const WIDE = 0.7; // a window of this shape and wider ones show the painting that goes on to both sides
const SEES = 1.6; // so much wider than high a window sees, against the painter's eye, close up
const UNDER = 0.8; // the cave's floor reaches a little over it, so no gap shows
const SMALL = [24, 42]; // points of the painting that are enough to know its colours
const SPARE = 0.3; // of the painting's width past each edge, for the way in and the swaying

/** picture: of data/worlds.js; deep: its name in public/art/deep/; aspect: the shape of the window now. -> { hang(stage, aspect) (again whenever the window has another shape),
 *  ends: z where its ground ends towards the child, shaped: it is known which way every spot of it faces, around(glows): its colours around what stands
 *  in it (scene3d/around.js), depth(x, y): of spots.js, rims(stage, nests): the front rims of the nests stand before who lies in them, letGo() }, or null */
export async function loadDeep(picture, aspect) {
    const { eye, fov } = picture, deep = picture.wide && aspect > WIDE ? `${picture.deep}-wide` : picture.deep;
    const numbers = deep && await bodyNumbers(deep), pictures = numbers && await bodyPictures(deep, true);
    if (!pictures) return null;
    const hung = hangRelief(numbers, { eye, top: eye[1], bottom: eye[1], aspect: numbers.aspect, least: 2 * eye[2] * Math.tan((fov * Math.PI) / 360) });
    const depth = depthIn(numbers, picture);
    let widest = 0;
    return {
        depth,
        rims(stage, nests) { hangRims(stage, pictures, picture, depth, nests); },
        shaped: Boolean((pictures.nearShape || !pictures.near) && pictures.behindShape),
        around: (glows) => aroundOf(pointsOf([pictures.behind, pictures.near].filter(Boolean), ...SMALL), ...SMALL, glows),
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
