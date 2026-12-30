// How far a class has come, said with one tap: the topics of maths stand in the order in which a class usually comes to them, and all before the tapped one it has had. What that means for the
// year says how far it is in everything else. Pure.
import { stageAt } from './topics-value.js';

/** topics: of one subject, in order. stages: { id: stage }. id: the tapped one. The class is at it now; tapped once more it can do it, and then it has not had it. -> the new stages of these topics */
export function tapped(topics, stages, id) {
    const at = topics.findIndex((topic) => topic.id === id), last = topics.findLastIndex((topic) => stages[topic.id] !== 'not');
    const stage = at !== last ? 'now' : stages[id] === 'now' ? 'can' : 'not';
    return Object.fromEntries(topics.map((topic, i) => [topic.id, i < at ? 'can' : i > at ? 'not' : stage]));
}

/** At which share of the school year a class usually has come so far. */
export function reached(topics, stages) {
    const last = topics.findLastIndex(({ id }) => stages[id] !== 'not'), after = topics[last + 1]?.usual ?? 1;
    if (last < 0) return Math.max(0, topics[0].usual - 0.01);
    return stages[topics[last].id] === 'now' ? topics[last].usual : Math.max(topics[last].usual, (topics[last].usual + after) / 2);
}

/** The stages of the topics of other subjects at that share of the year. */
export const elsewhere = (topics, gone) => Object.fromEntries(topics.map((topic) => [topic.id, stageAt(topic, gone)]));
