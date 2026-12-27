// "Wie alt bist du?": asked once, after the name; it stays on the device (age-value.js). The class is proposed from it, and bedtime goes by it.
import { load, save } from './storage.js';
import { AGES, ageOn } from './age-value.js';
import { setAge } from './learned.js';
import { askStone } from './stones.js';
import { today } from './today.js';

const KEY = 'age';

/** How old the child is, as far as it has said so, and makes it known to the running game. */
export async function knownAge() {
    const age = ageOn(await load(KEY, null), today());
    setAge(age);
    return age;
}

/** scene: see asking.js; back: there is a way back. -> the age; null: the child went back */
export async function askAge(scene, { back = false } = {}) {
    const age = await askStone(scene, {
        title: 'Wie alt bist du?',
        hint: 'Tippe auf deine Zahl.',
        stones: AGES.map((years) => ({ value: years, text: years, name: `${years} Jahre` })),
        now: await knownAge(), back,
        keep: (years) => save(KEY, { years, day: today() }),
    });
    if (age !== null) setAge(age);
    return age;
}
