// Things a dragon in a scene glances at now and then: whatever stands around it on the screen. What is hidden is left out.
import { sightsOf } from '../motion-steps.js';

const REACH = 220; // px at which it looks fully at a thing

/** live: a mounted dragon, spot: the element it stands in, things: elements. To be called again when they lie elsewhere. */
export const glanceAt = (live, spot, things) => live?.set({ sights: sightsOf(spot.getBoundingClientRect(), things.map((thing) => thing.getBoundingClientRect()), REACH) });
