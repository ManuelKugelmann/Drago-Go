// The map always stays centred on the child. A finger does not push the map away: it turns the view around
// the child (left / right) and tilts it (up / down). Pure rules here; the wiring is in map.js.

export const MIN_PITCH = 20;
export const MAX_PITCH = 60;
/** A finger must travel this far before it turns the view, so a tap stays a tap. */
export const ORBIT_START_PX = 8;
/** A swipe across a phone screen (about 360 px) turns the view half way round. */
const DEGREES_PER_PX = 0.5;
const PITCH_PER_PX = 0.2;

/** -> { bearing, pitch } after a finger moved by dx, dy pixels. Dragging right turns the world to the right.
 *  flattest: the pitch at which the view cannot be tilted further towards the horizon. */
export function orbit(view, dx, dy, flattest = MAX_PITCH) {
    const bearing = (((view.bearing - dx * DEGREES_PER_PX) % 360) + 540) % 360 - 180;
    const pitch = Math.min(flattest, Math.max(MIN_PITCH, view.pitch - dy * PITCH_PER_PX));
    return { bearing, pitch };
}
