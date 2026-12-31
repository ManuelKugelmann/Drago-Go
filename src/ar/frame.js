// Geometry of the dragon photo: where the dragon stands on the stage and how the picture is put together. Pure.

export const MIN_SIZE = 0.35; // dragon width as a share of the stage width
export const MAX_SIZE = 1.6;
export const PHOTO_LONG_SIDE = 1600; // px

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Where the dragon stands at the start: x, y = its middle as shares of the stage, size = width share. */
export const START_PLACE = Object.freeze({ x: 0.5, y: 0.62, size: 0.8 });

/** The same on a stage of this size, in the part of it no sign and no button lies on (px from its edges): in a wide one the dragon stands smaller, so all of it is seen. */
export function startPlace(stageWidth, stageHeight, { top = 0, right = 0, bottom = 0 } = {}) {
    const wide = stageWidth - right, high = stageHeight - top - bottom;
    if (!(wide > 0 && high > 0)) return { ...START_PLACE };
    return {
        x: START_PLACE.x * wide / stageWidth,
        y: (top + START_PLACE.y * high) / stageHeight,
        size: clamp(Math.min(1.15 * high, START_PLACE.size * wide) / stageWidth, MIN_SIZE, START_PLACE.size),
    };
}

/** The same place in a window of another shape, as when a phone is turned over: `from`, `to` = { width, height } in px. The dragon keeps its size beside the window's shorter side. */
export function turnedOver(place, from, to) {
    const shorter = ({ width, height }) => Math.min(width, height);
    if (!(shorter(from) > 0 && shorter(to) > 0)) return place;
    return { ...place, size: clamp((place.size * from.width * shorter(to)) / shorter(from) / to.width, MIN_SIZE, MAX_SIZE) };
}

/** The place after a drag by dx, dy (shares of the stage); the middle stays on the stage. */
export function moved(place, dx, dy) {
    return { ...place, x: clamp(place.x + dx, 0, 1), y: clamp(place.y + dy, 0, 1) };
}

/** The place after a pinch that made the finger distance `ratio` times as long. */
export function pinched(place, ratio) {
    if (!(ratio > 0)) return place;
    return { ...place, size: clamp(place.size * ratio, MIN_SIZE, MAX_SIZE) };
}

/**
 * The part of a source picture that fills a target of another shape without distortion (like CSS cover).
 * -> { x, y, width, height } in source pixels
 */
export function coverCrop(sourceWidth, sourceHeight, targetWidth, targetHeight) {
    if (!(sourceWidth > 0 && sourceHeight > 0 && targetWidth > 0 && targetHeight > 0)) return { x: 0, y: 0, width: 0, height: 0 };
    const scale = Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight);
    const width = targetWidth / scale, height = targetHeight / scale;
    return { x: (sourceWidth - width) / 2, y: (sourceHeight - height) / 2, width, height };
}

/** Pixel size of the photo for a stage of the given CSS size: same shape, the long side PHOTO_LONG_SIDE. */
export function photoSize(stageWidth, stageHeight, longSide = PHOTO_LONG_SIDE) {
    if (!(stageWidth > 0 && stageHeight > 0)) return { width: 0, height: 0, scale: 0 };
    const scale = longSide / Math.max(stageWidth, stageHeight);
    return { width: Math.round(stageWidth * scale), height: Math.round(stageHeight * scale), scale };
}

/**
 * The dragon's box on a stage: `aspect` is its picture's width / height.
 * -> { x, y, width, height } in the stage's units (left top corner)
 */
export function dragonBox(place, stageWidth, stageHeight, aspect) {
    const width = place.size * stageWidth, height = width / aspect;
    return { x: place.x * stageWidth - width / 2, y: place.y * stageHeight - height / 2, width, height };
}
