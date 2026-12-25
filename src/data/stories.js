// All stories of the reading game (src/games/story/), by subject.
import { ENGLISH } from './stories/english.js';
import { GERMAN_PRIMARY } from './stories/german-primary.js';
import { GERMAN_SECONDARY } from './stories/german-secondary.js';
import { ITALIAN } from './stories/italian.js';

export const STORIES = { german: [...GERMAN_PRIMARY, ...GERMAN_SECONDARY], english: ENGLISH, italian: ITALIAN };
