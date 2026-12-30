// All stories of the reading game (src/games/story/), by subject.
import { ENGLISH } from './stories/english.js';
import { ENGLISH_2 } from './stories/english-2.js';
import { GERMAN_PRIMARY } from './stories/german-primary.js';
import { GERMAN_SECONDARY } from './stories/german-secondary.js';
import { GERMAN_SECONDARY_2 } from './stories/german-secondary-2.js';
import { ITALIAN } from './stories/italian.js';

export const STORIES = { german: [...GERMAN_PRIMARY, ...GERMAN_SECONDARY, ...GERMAN_SECONDARY_2], english: [...ENGLISH, ...ENGLISH_2], italian: ITALIAN };
