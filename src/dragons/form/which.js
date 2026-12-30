// Which form a dragon has. No three.js in here: asking costs nothing.
import { GROWTHS } from '../../data/dragonGrowths.js';
import { KIND_FORMS, PAINTED } from '../../data/dragonForms.js';
import { coatOf } from '../../data/dragonMarks.js';
import { isBeaked } from '../../data/dragonSnouts.js';

/** What of a look a form can show (reshape.js, worn.js, tint.js); what a dragon wears on its head is only painted. */
const SHOWN = ['eggTooth', 'element', 'style', 'shape', 'horns', 'wings', 'wingShape', 'wingType', 'wingClaws', 'stature', 'eyes', 'eyeCut', 'eyeSeat', 'eyeDome', 'eyeball', 'pupils', 'pupilSize', 'irisSize', 'lashes', 'tail', 'fins', 'back', 'claws', 'iris', 'snout', 'head', 'marks', 'teeth', 'tongue', 'ears', 'aura', 'skin', 'gait', 'neck', 'breast', 'roots', 'mushroom', 'capTint', 'sort', 'sortTint', ...Object.keys(GROWTHS).flatMap((part) => [part, `${part}Of`])];
const canShow = (look) => Object.keys(look ?? {}).every((key) => SHOWN.includes(key));

/** -> what loadForm() wants for this dragon, or null: it stays painted, as its kind has no form yet or it wears a thing no form has. */
export function formFor({ species, look }, forms = KIND_FORMS) {
    if (!Object.hasOwn(forms, species) || !canShow(look)) return null;
    return PAINTED.shown && PAINTED.forms.includes(forms[species]) ? `${forms[species]}-painted` : forms[species];
}

const GROWN_PARTS = [...Object.keys(GROWTHS), 'ears'];
/** Whether no painting shows it as it is, so that none may stand in for its form: no painting has another type of wings, goes on four legs, holds its neck otherwise, has a beak of horn or the bands of a chameleon, the skull of an animal, wears another mushroom, other leaves and crystals than the painted ones or a ribbon, has ears, a crest or a ruff of its own, or is old (growth over 1). */
export const isUnpainted = ({ look, ribbon }, growth = 1) => growth > 1 || ribbon === true || Boolean(look?.wingType || look?.wingClaws || look?.eggTooth) || look?.gait === 'four' || Boolean(look?.neck || look?.head || look?.mushroom || look?.capTint || look?.sort) || isBeaked(look) || look?.skin === 'chameleon' || coatOf(look) || GROWN_PARTS.some((part) => look?.[part]);
