import { hexInHour } from '../hour-colour.js';

// The colours of the hill, by the dragon's category: sky top/bottom, sun, three far ridges,
// the front and the back route (top/bottom), and the dark colour of trees, rocks and posts.
// look: the pictures (public/art/) the painted ride is made of: the world far behind (horizon: where it lies in its painting for wide windows, a share
// of the height; src/games/place.js says which one that is), the ground of the front and the back
// route, cap: the colour of the edge on top of them (front, back), plants, the rock that lies in the way, and strewn: small things that grow on the
// front slope below its edge (nothing there that looks as if it lay in the way), at least five and each once, in the order in which they stand beside each other; heaped: what the wind has laid against their feet, if anything; shade: the colour the slope has where it grows deeper, if not the
// darkened one of the ink; ridge: 'grass' where grass grows along the top (ridge.js); warmth: light on the painted ground (front, back), so its green goes with the painting's; goesOn: the painting may end above the window's lower edge, its ground simply goes on (a wide one is shown smaller on a phone).
export const THEMES = {
    ice: { sky: ['#6fb6e6', '#e6f6fb'], sun: '#ffffff', ridges: ['#b9dcee', '#96c6e2', '#74aed3'], front: ['#ffffff', '#cfe6f3'], back: ['#dcedf7', '#a9cfe6'], ink: '#24506b', inkBack: '#6a9ab6',
        look: { far: 'builder/winter', goesOn: true, shade: '#6d92bf', ground: 'adventure/ground-snow-floor', back: 'adventure/ground-snow-low', cap: ['#ffffff', '#eef7fc'], plants: ['adventure/snow-fir', 'adventure/snow-fir-2', 'adventure/snow-bush', 'adventure/snow-fir-3'], rock: 'adventure/snow-rock', strewn: ['adventure/snow-bush-empty-2', 'adventure/snow-drift', 'encounter/bush-snow', 'plants/frost-grass', 'adventure/snow-bush-empty'], heaped: 'adventure/snow-drift' } },
    desert: { sky: ['#f2a65a', '#fde8b8'], sun: '#fff6d8', ridges: ['#eec489', '#e2a968', '#d18d4f'], front: ['#fdeeb5', '#e9c277'], back: ['#f2d596', '#d9a862'], ink: '#6b3f1d', inkBack: '#a8763f',
        look: { far: 'encounter-desert', horizon: 0.492, ground: 'adventure/ground-island-low', back: 'adventure/ground-island-low', cap: ['#fbe6ae', '#f0d39a'], plants: ['adventure/desert-palm', 'adventure/desert-bush', 'sprites/grass-seed', 'adventure/desert-palm-2'], rock: 'encounter/rock-sand', strewn: ['sprites/grass-seed', 'adventure/desert-bush', 'plants/dry-shrub', 'adventure/desert-bush-empty-2', 'plants/dry-shrub-2'] } },
    forest: { sky: ['#62b8d8', '#e3f5d6'], sun: '#fffbe0', ridges: ['#b4dba6', '#8fc587', '#69ac6b'], front: ['#d9f2b4', '#8fcf7a'], back: ['#b4dd96', '#6fb468'], ink: '#1f4d2c', inkBack: '#4f8a52',
        look: { ridge: 'grass', warmth: ['rgb(226 200 104 / 0.5)', 'rgb(226 200 104 / 0.2)'], far: 'encounter-meadow', horizon: 0.469, ground: 'adventure/ground-island-floor', back: 'adventure/ground-forest-floor', cap: ['#a4bf68', '#92b170'], plants: ['sprites/tree-oak', 'sprites/tree-beech', 'sprites/bush-wide', 'sprites/tree-fir'], rock: 'sprites/rock', strewn: ['sprites/flowers', 'sprites/grass', 'sprites/fern', 'sprites/clover', 'sprites/grass-tall'] } },
    water: { sky: ['#4aa3d8', '#d8f4f6'], sun: '#ffffff', ridges: ['#a8dbe6', '#7fc4d9', '#58a9c9'], front: ['#e5fbf6', '#96d9d2'], back: ['#bfeae6', '#6fc0c2'], ink: '#16506a', inkBack: '#4f93a8',
        look: { ridge: 'grass', shade: '#5a6b42', far: 'encounter-water', horizon: 0.479, ground: 'adventure/ground-island-low', back: 'adventure/ground-island-low', cap: ['#a3b878', '#93ad80'], plants: ['encounter/reeds', 'sprites/tree-linden', 'sprites/bush-flower', 'encounter/reeds-2'], rock: 'sprites/rock', strewn: ['sprites/grass-tall', 'sprites/flowers-blue', 'sprites/grass-seed', 'plants/iris', 'sprites/grass'] } },
    fire: { sky: ['#e2734a', '#fbd7a0'], sun: '#fff1c8', ridges: ['#e9a57c', '#d98561', '#c0664c'], front: ['#fbe3c2', '#e9a877'], back: ['#efc79c', '#d48a5f'], ink: '#5c2318', inkBack: '#9a5340',
        look: { far: 'encounter-fire', horizon: 0.569, ground: 'adventure/ground-cave-wall', back: 'adventure/ground-cave-floor', cap: ['#e88a5a', '#c47c74'], plants: ['encounter/spikes-fire-slim', 'encounter/spikes-fire'], rock: 'sprites/rock', strewn: [] } },
    mountain: { sky: ['#7d9cc4', '#eef0ea'], sun: '#fffdf0', ridges: ['#c9cdd3', '#a9b0ba', '#8a93a1'], front: ['#f4f1ea', '#c8beb0'], back: ['#ddd6ca', '#aba090'], ink: '#3b3a3f', inkBack: '#7d7a80',
        look: { ridge: 'grass', warmth: ['rgb(226 200 104 / 0.5)', 'rgb(226 200 104 / 0.2)'], far: 'encounter-mountain', horizon: 0.614, ground: 'adventure/ground-forest-floor', back: 'adventure/ground-cave-low', cap: ['#a9b96b', '#a0b17c'], plants: ['sprites/tree-fir', 'sprites/tree-spruce', 'sprites/bush-flower', 'sprites/tree-elm'], rock: 'sprites/rock', strewn: ['sprites/flowers', 'sprites/grass', 'sprites/clover', 'sprites/flowers-blue', 'sprites/grass-tall'] } },
    sky: { sky: ['#5b93dc', '#fbe2d6'], sun: '#fffbe6', ridges: ['#e9dcf0', '#d3d6f2', '#b9c6ee'], front: ['#ffffff', '#d9def7'], back: ['#ece8fb', '#c3cbef'], ink: '#3d4580', inkBack: '#7f88c0',
        look: { far: 'encounter-sky', shade: '#9197cd', ground: 'adventure/ground-snow-floor', back: 'adventure/ground-snow-low', cap: ['#ffffff', '#f4ecfb'], plants: ['encounter/cloud-high', 'sprites/tree-blossom', 'encounter/cloud-wide', 'adventure/island-cloud-b'], rock: 'adventure/snow-rock', strewn: ['encounter/cloud-wide', 'plants/frost-grass', 'adventure/island-cloud-b', 'encounter/cloud-high', 'adventure/island-cloud-a'] } },
};

/** The ring round a number: honey. */
export const RING = '#d9963f';

export const themeFor = (category) => THEMES[category] ?? THEMES.forest;

/** The meeting place (data/meetings.js) whose light of the hour lies on that hill: one light for the hill and the painting behind it. */
export const placeOf = (category) => (THEMES[category] ? category : 'forest');

/** The same hill in the light of dusk or night (hour: of games/hour.js, null by day): its land and sky; the sun, the rings and what is written stay as they are. */
export function themeInHour(theme, hour) {
    if (!hour) return theme;
    const lit = (colour) => hexInHour(colour, hour), all = (colours) => colours.map(lit);
    return { ...theme, sky: all(theme.sky), ridges: all(theme.ridges), front: all(theme.front), back: all(theme.back), ink: lit(theme.ink), inkBack: lit(theme.inkBack), look: { ...theme.look, cap: all(theme.look.cap), ...(theme.look.shade && { shade: lit(theme.look.shade) }) } };
}
