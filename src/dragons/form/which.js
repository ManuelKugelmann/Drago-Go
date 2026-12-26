// Which form a dragon has. No three.js in here: asking costs nothing.
import { KIND_FORMS } from '../../data/dragonForms.js';

/** What of a look a form can show (reshape.js, worn.js, tint.js); what a dragon wears on its head is only painted. */
const SHOWN = ['element', 'style', 'shape', 'horns', 'wings', 'wingShape', 'wingType', 'stature', 'eyes', 'lashes', 'tail', 'fins', 'back', 'claws', 'iris', 'snout', 'marks'];
const canShow = (look) => Object.keys(look ?? {}).every((key) => SHOWN.includes(key));

/** -> what loadForm() wants for this dragon, or null: it stays painted, as its kind has no form yet or it wears a thing no form has. */
export const formFor = ({ species, look }, forms = KIND_FORMS) => (Object.hasOwn(forms, species) && canShow(look) ? forms[species] : null);
