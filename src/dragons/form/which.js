// Which form a dragon has. No three.js in here: asking costs nothing.
import { KIND_FORMS } from '../../data/dragonForms.js';

const plain = (look) => !look || Object.keys(look).length === 0;

/** -> what loadForm() wants for this dragon, or null: it stays painted, as its kind has no form yet or it wears something of its own (horns, fins, marks). */
export const formFor = ({ species, look }, forms = KIND_FORMS) => (Object.hasOwn(forms, species) && plain(look) ? forms[species] : null);
