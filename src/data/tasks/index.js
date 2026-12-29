// The kinds of language task, as data: what is asked, in which shape, with which items.
// One file per subject and grade band; a kind lives in the file of the band in which it starts, with all
// its items. Which kinds a grade gets, and how often, is LANGUAGE_BY_GRADE in ../curriculum.js.
//
// A kind: { shape, question, items | lists, groups?, even?, source? }
//   question  what the child reads, in German. {name} is filled from the item's field of that name.
//   source    where in the LehrplanPLUS the kind comes from (a short reference, for whoever checks the content)
// Shapes (src/tasks/language.js turns them into tasks; all are answered by tapping one of three):
//   gap, pick  items { text | word | …, forms: [right, wrong, wrong] }
//   sort       items { text, group }; `groups` lists the possible answers. Up to three groups are all shown,
//              in this order; of more, the right one and two others. even: every group is asked equally often.
//   picture    items { picture, word, forms, beside, group, clear } or { picture, text, forms: [right, wrong, wrong] }, see ../pictures.js; only asked where pictures can be shown (`shown` of newTask)
//   translate  `lists` of words { de, [field] }; the wrong answers are other words of the same list
// Any item may carry `from` and `to`: the school grades in which it is asked (left out = every grade the
// kind is asked in). Texts must fit a phone: see the limits in tests/tasks-kinds.test.mjs.
import * as german14 from './german-1-4.js';
import * as german513 from './german-5-13.js';
import * as english34 from './english-3-4.js';
import * as english513 from './english-5-13.js';
import * as italian313 from './italian-3-13.js';

export const TASK_FILES = { 'german-1-4': german14, 'german-5-13': german513, 'english-3-4': english34, 'english-5-13': english513, 'italian-3-13': italian313 };

export const LANGUAGE_KINDS = Object.assign({}, ...Object.values(TASK_FILES).map((file) => file.KINDS));
