// What a dragon thinks of: the marks of what it needs in a small cloud over its head (.base-need in base/base.css), in the ink of what it says (speaks.js).
import { needMark } from './outlines.js';
import { thought } from './balloon.js';

const MARK = 21, GAP = 2, AIR = [8, 7]; // px: a mark, between two of them, and round them to the ink; the first two as in base.css

/** needs: ['food', …] -> the marks and their cloud as markup; '' where nothing is needed */
export const thinksOf = (needs) => (needs.length ? needs.map(needMark).join('') + thought(needs.length * (MARK + GAP) - GAP + 2 * AIR[0], MARK + 2 * AIR[1]) : '');
