// The colours and plants of the place, by the dragon's category. painted: it has banks and shores of its own (painted.js); shore: the tones that go on under its near shore. land: the painting far behind and where its horizon is (share
// of its height; across: in its painting for wide windows, src/games/place.js). ground, sea: painted strokes laid over the colours of grass and water. sky: top (dark enough for the title), middle, horizon.
// hills: far to near. grass, rock, water: light, middle, dark. trees, plants and far (the slope behind the water):
// pictures in public/art/sprites/, or with their folder ('adventure/desert-palm') from anywhere in public/art/. floats: what swims on the water, 'lily' or 'floe', null: nothing. shadow: soft dark spots on the ground.
import { WORLD_COLORS } from '../../data/palette.js';
import { calmTone, lineTone } from '../line-tone.js';

const { grass, wood, hedge, water, sand, ice } = WORLD_COLORS;

const THEMES = {
    forest: { painted: 'forest', shore: ['#a4b466', '#8fa65e', '#75914f'], land: { art: 'encounter-meadow', horizon: 0.42, across: 0.469 }, ground: 'adventure/ground-forest-floor', sea: 'adventure/ground-island-water', sky: ['#2a6780', '#86c3c2', '#fbe6b6'], hills: ['#a9d0b6', '#8cc096', '#72ab76'], grass: [grass, wood, hedge], rock: ['#c0b096', '#93826b', '#64564a'], water: ['#a3cfd2', '#619fb0', '#356f84'], trees: ['tree-oak', 'tree-beech', 'tree-poplar'], plants: ['bush', 'flowers', 'grass'], far: ['bush-wide', 'reeds', 'bush-tall'], floats: 'lily', shadow: '60 110 70' },
    water: { land: { art: 'encounter-water', horizon: 0.52, across: 0.479 }, ground: 'adventure/ground-island-floor', sea: 'adventure/ground-island-water', sky: ['#1f6683', '#79c7cf', '#f8f0c6'], hills: ['#a6d3cf', '#82bfb8', '#64a797'], grass: [grass, '#8fc97c', '#5f9f66'], rock: ['#b7b3a2', '#868678', '#595d57'], water: ['#b4e8ea', '#74cbdc', '#3388a8'], trees: ['tree-linden', 'tree-poplar', 'tree-beech'], plants: ['reeds', 'flowers', 'bush'], far: ['reeds', 'bush-wide', 'encounter/reeds-2'], floats: 'lily', shadow: '50 110 80' },
    ice: { land: { art: 'builder/winter', horizon: 0.775 }, ground: 'adventure/ground-snow-floor', sea: 'adventure/ground-snow-water', sky: ['#2c5a86', '#93bfdd', '#f6e9ee'], hills: ['#d3e4ef', '#b5d1e3', '#98bcd3'], grass: ['#ffffff', ice, '#bcd9e8'], rock: ['#b3c0ce', '#8493a6', '#58667a'], water: ['#cdeef6', '#93d2e6', '#4c94b6'], trees: ['adventure/snow-fir', 'adventure/snow-fir-2', 'adventure/snow-fir-3'], plants: ['adventure/snow-rock', 'adventure/snow-bush', 'adventure/snow-rock-2'], far: ['adventure/snow-rock-3', 'adventure/snow-bush', 'adventure/snow-rock-2'], floats: 'floe', shadow: '120 160 190', bare: true }, // bare: no reeds and flowers at the shore, it lies under snow
    desert: { land: { art: 'encounter-desert', horizon: 0.55, across: 0.492 }, ground: 'adventure/ground-island-low', sea: 'adventure/ground-island-water', sky: ['#336c88', '#eac592', '#fdebc2'], hills: ['#eccb97', '#deb07a', '#cb955e'], grass: [sand, '#e2c27e', '#c49a58'], rock: ['#deb482', '#bb875a', '#87593b'], water: ['#b8e6e0', '#74c8d0', '#3b8ea2'], trees: ['adventure/desert-palm', 'adventure/desert-palm-2', 'adventure/desert-palm-3'], plants: ['encounter/rock-sand', 'adventure/desert-bush', 'encounter/rock-sand-2'], far: ['encounter/rock-sand-3', 'adventure/desert-bush', 'encounter/rock-sand-2'], floats: 'lily', shadow: '160 110 60' },
    fire: { land: { art: 'encounter-fire', horizon: 0.6, across: 0.569 }, ground: 'adventure/ground-cave-floor', sea: 'adventure/ground-cave-water', sky: ['#4b4672', '#e09276', '#ffdca6'], hills: ['#dca48a', '#c08472', '#9f6860'], grass: ['#a89a86', '#857664', '#5f5348'], rock: ['#a5877f', '#7a5d57', '#503d3b'], water: ['#9fb3ae', '#6d8a8a', '#40595e'], trees: ['encounter/spikes-fire', 'encounter/spikes-fire-slim', 'encounter/spikes-fire'], plants: ['encounter/rock-fire', 'encounter/rock-fire-3', 'encounter/rock-fire-2'], far: ['encounter/rock-fire-2', 'encounter/rock-fire-3', 'encounter/rock-fire'], floats: null, shadow: '110 90 60', bare: true }, // nothing green grows before a volcano: spikes of rock for trees, ash for grass
    mountain: { land: { art: 'encounter-mountain', horizon: 0.62, across: 0.614 }, ground: 'adventure/ground-island-floor', sea: 'adventure/ground-island-water', sky: ['#315a80', '#9bbdd0', '#f5ead4'], hills: ['#c0ccd4', '#9eb0ba', '#8098a0'], grass: ['#c3d69a', '#9bbf80', '#6f9a66'], rock: ['#bcbab4', '#8c8b8a', '#5b5c61'], water: ['#b9e2ea', '#7dc3d8', '#4087a5'], trees: ['tree-fir', 'tree-spruce', 'tree-elm'], plants: ['rock', 'flowers', 'grass'], far: ['rock', 'bush', 'tree-fir'], floats: 'lily', shadow: '70 110 80' },
    sky: { land: { art: 'encounter-sky-wide', horizon: 0.6 }, ground: 'adventure/ground-snow-floor', sea: 'adventure/ground-snow-water', sky: ['#3a62a8', '#a6c8ee', '#fbe0d6'], hills: ['#efe0ee', '#dbdaf2', '#c4cff0'], grass: ['#ffffff', '#ebe9fb', '#c5cbee'], rock: ['#cfc8e8', '#a49dcc', '#756fa6'], water: ['#e3efff', '#b4cff4', '#7f9fdc'], trees: ['tree-blossom', 'tree-spruce', 'tree-blossom'], plants: ['rock', 'flowers', 'flowers'], far: ['tree-blossom', 'tree-spruce', 'tree-blossom'], floats: 'floe', shadow: '140 140 200' },
};

/** So much of their colour these places keep: with all of it they are brighter than the pictures of the other games. */
export const COLOUR = 0.7;
const calmed = (theme) => ({ ...theme, ...Object.fromEntries(['sky', 'hills', 'grass', 'rock', 'water'].map((part) => [part, theme[part].map((colour) => calmTone(colour, COLOUR))])) });

export const themeFor = (category) => calmed(THEMES[category] ?? THEMES.forest);

/** The meeting place (data/meetings.js) whose light of the hour lies on that land. The forest's painting is the open meadow: the light night of the dark wood would be a day there. */
export const placeOf = (category) => (THEMES[category] && category !== 'forest' ? category : 'meadow');

export const INK = '#3a2418'; // what is written, and marks
export const TIMBER = { light: '#e3b278', main: '#c98d50', dark: '#8f5c30', line: lineTone('#8f5c30', 0.25) }; // line: contours of all that is made of wood
export const STRAIN = [[227, 161, 88], [246, 178, 52], [226, 66, 48]]; // a strut at rest, at half its strength, about to break
export const GOLD = '#ffcf4a';
