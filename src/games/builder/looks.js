// The moving pictures of the dragons at the building site: the one that builds as it stands, walks and flies, and the others that walk
// behind it on foot, smaller. All look right, in the light their land has at this hour; none has a shadow, the site lays one on its ground.
import { dragonStripSteps, tallOf } from '../../dragons/canvas.js';
import { lightOf } from '../../encounter/light.js';
import { blendLight } from '../../map/three/sunlit.js';
import { landInside } from '../../map/outdoors.js';
import { hourOfPlace, inHour, placeOfLand } from '../hour.js';
import { zoomOf } from '../zoom.js';
import { SMALLER } from './company.js';
import { isStripping } from './scene.js';
import { placeOf } from './themes.js';
import { APART } from './train.js';

const ROOM = 0.8; // of its picture's width a dragon behind another needs

/** others: who walks behind `friend` (company.js). -> { strips(size, dragon), accompany(train, wanted, view, scene), painting() } */
export function createLooks({ friend, others, time, canvas }) {
    const place = placeOf(landInside(friend.category));
    let company = { sharp: '', looks: [] };

    // The light is laid on the moving pictures once, when the last of them is painted.
    function lit(strip) {
        const light = hourOfPlace(place, time) && blendLight(time, (name) => lightOf(place, name).dragon);
        if (!light) return strip;
        const own = Object.create(strip);
        own.next = () => {
            const more = strip.next();
            if (!more) own.canvas = inHour(strip.canvas, light);
            return more;
        };
        strip.renewed(() => { own.canvas = inHour(strip.canvas, light); });
        return own;
    }

    function strips(size, dragon = friend) {
        const look = { frames: 8, mood: 'happy', shadow: false, growth: dragon.growth, larger: zoomOf(canvas), place: placeOfLand(place, time) };
        return { stand: lit(dragonStripSteps(dragon, size, { ...look, seconds: 1.3 })), walk: lit(dragonStripSteps(dragon, size, { ...look, action: 'walk' })), fly: lit(dragonStripSteps(dragon, size, { ...look, action: 'fly' })) };
    }

    const unpainted = () => company.looks.flatMap((look) => Object.values(look.strips)).find((strip) => strip.next);

    // The others' pictures for the size the first dragon is wanted at (wanted: { size, sharp }), painted one frame at a time once its own are there.
    function accompany(train, wanted, view, scene) {
        train.apart = Math.max(APART, (wanted.size * SMALLER * ROOM) / view.cell); // on a small screen a dragon is wider than two cells
        if (!isStripping(scene) && company.sharp !== wanted.sharp && !unpainted()) { // one set of pictures at a time, as for the first dragon
            const size = Math.round(wanted.size * SMALLER);
            company = { sharp: wanted.sharp, looks: others.map((other) => ({ size, tall: tallOf(other.growth), strips: strips(size, other) })) };
        }
        train.company.forEach((one, k) => { one.look = company.looks[k]; });
        if (isStripping(scene)) return;
        const strip = unpainted();
        if (strip && !strip.next()) strip.next = null;
    }

    return { strips, accompany, painting: () => Boolean(unpainted()) };
}
