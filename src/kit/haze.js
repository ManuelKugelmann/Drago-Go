// Fog and an overcast sky over a painting that lies on a screen as it is, not in depth: there the air of the stage does it (encounter/stage.js).
import './haze.css';
import { greyOf } from '../encounter/light.js';

/** weather: as in map/weather.js; horizon: where it lies in the painting, 0 top .. 1 bottom; sky: how much of what is above it is sky, 0..1. The layers under the haze have z-index -2. -> an element for them, or null when the air is clear */
export function hazeOver({ clouds, fog }, horizon, sky = 1) {
    const grey = greyOf(clouds);
    if (!grey && !fog) return null;
    const haze = document.createElement('i');
    haze.className = 'haze';
    haze.style.cssText = `--fog:${fog.toFixed(2)};--grey:${(grey * sky).toFixed(2)};--horizon:${(horizon * 100).toFixed(1)}%`;
    return haze;
}
