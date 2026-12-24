// A window wider than the valley of "Funkenfluss": the land goes on at both sides. One painting as wide as the window, the valley is cut out of its middle.
import { paintValley } from './valley.js';

// What lies over the land around: far away the same grey as in the valley, near the sun only the evening. [how it is laid on, the colours from the top down]
const VEILS = [
    ['color', [[0, 'rgb(92 88 128 / 0.9)'], [0.45, 'rgb(92 88 128 / 0.85)'], [0.75, 'rgb(92 88 128 / 0.3)'], [1, 'rgb(92 88 128 / 0.1)']]],
    ['source-over', [[0, 'rgb(50 46 84 / 0.6)'], [0.5, 'rgb(50 48 82 / 0.58)'], [1, 'rgb(30 52 62 / 0.36)']]],
];

/** across: px, how wide the window is. ratio: px of the painting for each. -> { valley, around: the whole land in the evening, null if the valley fills the window } */
export function paintLand(layout, ratio, across) {
    if (across <= layout.width) return { valley: paintValley(layout, ratio), around: null };
    const around = paintValley({ ...layout, width: across, sunX: across / 2 }, ratio), scale = around.width / across, valley = document.createElement('canvas');
    valley.width = Math.round(layout.width * scale);
    valley.height = around.height;
    valley.getContext('2d').drawImage(around, ((across - layout.width) / 2) * scale, 0, layout.width * scale, around.height, 0, 0, valley.width, valley.height);
    const ctx = around.getContext('2d');
    for (const [way, colors] of VEILS) {
        const veil = ctx.createLinearGradient(0, 0, 0, layout.height);
        for (const [at, color] of colors) veil.addColorStop(at, color);
        ctx.globalCompositeOperation = way;
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, across, layout.height);
    }
    return { valley, around };
}
