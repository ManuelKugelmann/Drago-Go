// The rules of the garden: which steps are open, what they cost, what the child can afford.
// A garden is { done: { [stepId]: lookId } }. Stars are all stars ever earned; nothing is ever taken away:
// the balance is what was earned minus the cost of the finished steps.
import { STEPS } from '../data/garden.js';
import { validStars } from './stars.js';

const stepOf = (id) => STEPS.find((step) => step.id === id);

/** A stored garden with only known steps and known looks. */
export function validGarden(value) {
    const done = {};
    const stored = value && typeof value.done === 'object' && value.done ? value.done : {};
    for (const step of STEPS) {
        if (Object.hasOwn(stored, step.id) && step.looks.some((look) => look.id === stored[step.id])) done[step.id] = stored[step.id];
    }
    return { done };
}

/** Stars the finished steps have cost. */
export const spent = (garden) => STEPS.reduce((sum, step) => sum + (garden.done[step.id] ? step.cost : 0), 0);

/** Stars the child can still use. */
export const balance = (stars, garden) => Math.max(0, validStars(stars) - spent(garden));

/** Steps that can be done now: not finished, everything before them finished. In plan order. */
export const openSteps = (garden) => STEPS.filter((step) => !garden.done[step.id] && step.after.every((id) => garden.done[id]));

export const finishedCount = (garden) => STEPS.filter((step) => garden.done[step.id]).length;

export const isComplete = (garden) => finishedCount(garden) === STEPS.length;

/** Whether `stepId` can be finished now with look `lookId`. */
export function canFinish(garden, stars, stepId, lookId) {
    const step = stepOf(stepId);
    return Boolean(step) && openSteps(garden).includes(step) && step.looks.some((look) => look.id === lookId) && balance(stars, garden) >= step.cost;
}

/** The garden after finishing a step; the same garden if that is not possible. */
export function finish(garden, stars, stepId, lookId) {
    return canFinish(garden, stars, stepId, lookId) ? { done: { ...garden.done, [stepId]: lookId } } : garden;
}

/** The garden after a finished step got another look, which costs nothing and goes as often as one likes; the same garden if that is not possible. */
export function change(garden, stepId, lookId) {
    return garden.done[stepId] && stepOf(stepId)?.looks.some((look) => look.id === lookId) ? { done: { ...garden.done, [stepId]: lookId } } : garden;
}

/** The chosen look of a finished step, or null. */
export function lookOf(garden, stepId) {
    const step = stepOf(stepId);
    return step?.looks.find((look) => look.id === garden.done[stepId]) ?? null;
}
