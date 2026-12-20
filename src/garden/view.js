// What the garden screen shows for a star count and a garden: pure, so it can be tested and previewed.
import { STEPS } from '../data/garden.js';
import { balance, finishedCount, isComplete, openSteps } from './rules.js';

/** -> { balance, done, total, complete, steps: [{ step, affordable, missing }] } */
export function gardenView(stars, garden) {
    const left = balance(stars, garden);
    return {
        balance: left,
        done: finishedCount(garden),
        total: STEPS.length,
        complete: isComplete(garden),
        steps: openSteps(garden).map((step) => ({ step, affordable: left >= step.cost, missing: Math.max(0, step.cost - left) })),
    };
}

/** What to tell a child who cannot pay for a step yet. */
export const missingText = (missing) => `Dir ${missing === 1 ? 'fehlt noch 1 Stern' : `fehlen noch ${missing} Sterne`}. Löse Aufgaben oder spiele mit deinen Drachen!`;
