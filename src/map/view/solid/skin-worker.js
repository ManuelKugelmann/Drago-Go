// The worker that paints what lies on the ground, the walls and the roofs of the 3D map (skins/): brush dabs that follow the thing
// they show – blades in a meadow, leaves on a forest floor, stones, tiles, windows. Middle grey leaves the colour of the
// vertex as it is, lighter and darker, warmer and colder paint shifts it. It sends one painting after the other as
// { surface, pixels } to skins.js; the alpha tells where glass is.
import { canvasOf } from '../../drawn.js';
import { SURFACE } from '../../three/surfaces.js';
import { SIZE, board } from './skins/brush.js';
import { church } from './skins/church.js';
import { earth, field, grass, gravel, paving, rock, water, wood } from './skins/ground.js';
import { lodge } from './skins/lodge.js';
import { brick, masonry } from './skins/masonry.js';
import { wall } from './skins/plaster.js';
import { lid, tiles } from './skins/roofs.js';
import { shingles } from './skins/shingles.js';
import { sky } from './skins/sky.js';
import { timber } from './skins/timber.js';

/** What is seen first is painted first. */
const PAINTERS = { grass, sky, wall, tiles, paving, shingles, timber, brick, lodge, masonry, church, wood, gravel, earth, water, field, lid, rock };
const GLAZED = [wall, timber, brick, lodge, masonry, church];

for (const [name, paint] of Object.entries(PAINTERS)) {
    const paper = board(97 + SURFACE[name] * 13), [, glass] = canvasOf(SIZE, SIZE);
    glass.fillRect(0, 0, SIZE, SIZE);
    paint(paper, glass);
    const from = paper.ctx.getImageData(0, 0, SIZE, SIZE).data, panes = GLAZED.includes(paint) ? glass.getImageData(0, 0, SIZE, SIZE).data : null;
    const pixels = new Uint8Array(from.length), row = SIZE * 4;
    // a picture starts at its top, a texture at its foot
    for (let y = 0; y < SIZE; y++) pixels.set(from.subarray(y * row, (y + 1) * row), (SIZE - 1 - y) * row);
    for (let i = 3; i < pixels.length; i += 4) pixels[i] = panes ? panes[((SIZE - 1 - Math.floor(i / row)) * row) + (i % row) - 3] : 0;
    postMessage({ surface: SURFACE[name], pixels }, [pixels.buffer]);
}
postMessage(null);
