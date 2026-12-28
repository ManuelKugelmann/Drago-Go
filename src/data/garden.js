// The dragon garden: an overgrown garden that the child restores step by step with stars.
// A step shows one thing in the scene (`shape`, drawn in src/garden/shapes/) at `at` = [x, y] of the scene
// (see SCENE), `size` times as large as drawn. Every step offers looks to choose from: `colors` are handed
// to the shape. `after` lists the steps that must be finished first. `line` is what a dragon says when the
// step is finished; `asks` the list of data/nature.js its riddles come from. Its wooden sign stands at the foot of the thing, or `sign` = [x, y] away from its place.

export const SCENE = { width: 1800, height: 640, horizon: 250 };

/** The signposts: at both ends to the farm (src/farm/) and to the endless land (src/land/), and between pond and meadow to the market (src/market/); no price sign ever stands before one of them. at: the foot; short: what is written on it, name: what is read out; left: it points there. */
export const POSTS = {
    farm: { at: [90, 628], short: 'Acker', name: 'Drachenacker', left: true },
    market: { at: [732, 636], short: 'Markt', name: 'Markt' },
    land: { at: [1730, 628], short: 'Land', name: 'Drachenland' },
};

export const AREAS = [
    { id: 'nest', name: 'Das Nest' },
    { id: 'pond', name: 'Der Teich' },
    { id: 'meadow', name: 'Die Blumenwiese' },
    { id: 'tree', name: 'Das Baumhaus' },
    { id: 'berries', name: 'Der Beerengarten' },
];

/** name: \u00ad where a long word may be parted. */
const look = (id, name, ...colors) => ({ id, name, colors });

export const STEPS = [
    // ---- the nest
    { id: 'nest', area: 'nest', name: 'Ein Nest bauen', cost: 3, after: [], asks: 'build', shape: 'nest', at: [210, 470], size: 1.3, sign: [30, 34],
        looks: [look('straw', 'Stroh', '#e8c66a', '#b98c36'), look('moss', 'Moos', '#8fc46a', '#4f8a3c'), look('feathers', 'Federn', '#f4eee2', '#c9b9a0')],
        line: 'Oh, wie weich! Hier schlafe ich heute.' },
    { id: 'stones', area: 'nest', name: 'Steine ums Nest legen', cost: 5, after: ['nest'], asks: 'clear', shape: 'stones', at: [210, 520], size: 1.3, sign: [64, 34],
        looks: [look('grey', 'Grau', '#a9b0b6', '#7d858c'), look('sand', 'Sand\u00adfarben', '#e2c9a0', '#b89a6c'), look('colorful', 'Bunt', '#f2a65a', '#6fb7d8')],
        line: 'Jetzt rollt mein Nest nicht mehr weg.' },
    { id: 'lantern', area: 'nest', name: 'Eine Laterne aufhängen', cost: 6, after: ['nest'], asks: 'glass', shape: 'lantern', at: [330, 420], size: 1.1,
        looks: [look('yellow', 'Gelb', '#ffd75a', '#c98a1e'), look('blue', 'Blau', '#8fd3ff', '#3a7fb8'), look('pink', 'Rosa', '#ffb3d1', '#c7588c')],
        line: 'Abends leuchtet es so schön warm.' },
    { id: 'blanket', area: 'nest', name: 'Eine Picknickdecke', cost: 8, after: ['stones', 'lantern'], asks: 'harvest', shape: 'blanket', at: [100, 540], size: 1.1, sign: [136, 14],
        looks: [look('red', 'Rot gestreift', '#e8604c', '#fff1d6'), look('blue', 'Blau gestreift', '#4c8fe8', '#eaf4ff'), look('green', 'Grün gestreift', '#5fb760', '#f1ffd6')],
        line: 'Zum Picknick ist alles bereit!' },
    // ---- the pond
    { id: 'pond', area: 'pond', name: 'Den Teich sauber machen', cost: 10, after: ['nest'], asks: 'pond', shape: 'pond', at: [600, 520], size: 1.5,
        looks: [look('clear', 'Klar', '#8fdcf2', '#4fa8cf'), look('turquoise', 'Türkis', '#6fe0cf', '#2f9f98'), look('deep', 'Tiefblau', '#6fa8f2', '#2f5fb8')],
        line: 'Platsch! Das Wasser ist herrlich.' },
    { id: 'reeds', area: 'pond', name: 'Schilf am Ufer', cost: 6, after: ['pond'], asks: 'pond', shape: 'reeds', at: [428, 498], size: 1.2,
        looks: [look('green', 'Grün', '#7fbf5a', '#8a5a2c'), look('gold', 'Golden', '#d9c25a', '#8a5a2c'), look('dark', 'Dunkel', '#4f9a6a', '#5a3a1e')],
        line: 'Im Schilf kann man sich so gut verstecken.' },
    { id: 'lilies', area: 'pond', name: 'Seerosen pflanzen', cost: 8, after: ['pond'], asks: 'pond', shape: 'lilies', at: [600, 520], size: 1.5,
        looks: [look('pink', 'Rosa', '#ff9ec4', '#5fae5a'), look('white', 'Weiß', '#ffffff', '#5fae5a'), look('yellow', 'Gelb', '#ffe066', '#5fae5a')],
        line: 'Ich zähle jeden Tag die Blüten.' },
    { id: 'bridge', area: 'pond', name: 'Einen Steg bauen', cost: 12, after: ['reeds', 'lilies'], asks: 'build', shape: 'bridge', at: [606, 482], size: 1.8,
        looks: [look('wood', 'Holz', '#c9955a', '#8a5a2c'), look('red', 'Rot', '#e0604c', '#9a2f24'), look('white', 'Weiß', '#f4f1ea', '#b3ab9c')],
        line: 'Vom Steg aus sehe ich die Fische.' },
    { id: 'fountain', area: 'pond', name: 'Ein Springbrunnen', cost: 15, after: ['bridge'], asks: 'pond', shape: 'fountain', at: [600, 514], size: 1.1,
        looks: [look('stone', 'Stein', '#c5ccd2', '#8c969e'), look('shell', 'Muschel', '#ffd9c2', '#d99a7a'), look('gold', 'Gold', '#ffd75a', '#c98a1e')],
        line: 'Es plätschert! Hörst du das?' },
    // ---- the flower meadow
    { id: 'flowers', area: 'meadow', name: 'Blumen säen', cost: 8, after: ['pond'], asks: 'bees', shape: 'flowers', at: [960, 520], size: 1.4,
        looks: [look('red', 'Rot', '#ff6b6b', '#ffd75a'), look('yellow', 'Gelb', '#ffd75a', '#ff9f43'), look('purple', 'Lila', '#b78cff', '#ffe066')],
        line: 'Riech mal! Die ganze Wiese duftet.' },
    { id: 'path', area: 'meadow', name: 'Einen Weg legen', cost: 10, after: ['flowers'], asks: 'soil', shape: 'path', at: [960, 590], size: 1.5,
        looks: [look('gravel', 'Kies', '#e6dcc8', '#c4b594'), look('wood', 'Holz', '#c9955a', '#9a6a3a'), look('stone', 'Stein', '#b9c0c6', '#8c969e')],
        line: 'Jetzt bleiben meine Pfoten sauber.' },
    { id: 'bush', area: 'meadow', name: 'Einen Blütenbusch pflanzen', cost: 10, after: ['flowers'], asks: 'bees', shape: 'bush', at: [1090, 440], size: 1.3,
        looks: [look('pink', 'Rosa', '#ff9ec4', '#4f9a4a'), look('white', 'Weiß', '#ffffff', '#4f9a4a'), look('orange', 'Orange', '#ffa94d', '#4f9a4a')],
        line: 'Schau, die Schmetterlinge kommen schon!' },
    { id: 'bench', area: 'meadow', name: 'Eine Bank aufstellen', cost: 12, after: ['path'], asks: 'build', shape: 'bench', at: [860, 450], size: 1.2,
        looks: [look('wood', 'Holz', '#c9955a', '#8a5a2c'), look('green', 'Grün', '#6fbf73', '#3f7a44'), look('blue', 'Blau', '#6fa8f2', '#2f5fb8')],
        line: 'Setz dich zu mir. Hier ist Platz für zwei.' },
    { id: 'arch', area: 'meadow', name: 'Ein Rosenbogen', cost: 15, after: ['bush', 'bench'], asks: 'bees', shape: 'arch', at: [980, 440], size: 1.3,
        looks: [look('red', 'Rote Rosen', '#ff5c7a', '#5fae5a'), look('yellow', 'Gelbe Rosen', '#ffd75a', '#5fae5a'), look('white', 'Weiße Rosen', '#ffffff', '#5fae5a')],
        line: 'Durch den Bogen gehe ich jeden Morgen.' },
    // ---- the tree house
    { id: 'tree', area: 'tree', name: 'Den alten Baum pflegen', cost: 12, after: ['flowers'], asks: 'build', shape: 'tree', at: [1330, 470], size: 1.6,
        looks: [look('green', 'Sommer\u00adgrün', '#5fae5a', '#3f8a44'), look('autumn', 'Herbst\u00adbunt', '#f2a03d', '#d9652a'), look('blossom', 'Voller Blüten', '#ffc2dc', '#f58fb8')],
        line: 'Der Baum ist älter als alle Drachen.' },
    { id: 'ladder', area: 'tree', name: 'Eine Leiter bauen', cost: 10, after: ['tree'], asks: 'machines', shape: 'ladder', at: [1385, 470], size: 1.3,
        looks: [look('wood', 'Holz', '#c9955a', '#8a5a2c'), look('rope', 'Seil', '#e8d9a8', '#b89a5c'), look('red', 'Rot', '#e0604c', '#9a2f24')],
        line: 'Ich könnte ja fliegen. Aber klettern macht Spaß!' },
    { id: 'house', area: 'tree', name: 'Das Baumhaus bauen', cost: 20, after: ['ladder'], asks: 'build', shape: 'house', at: [1330, 300], size: 1.3,
        looks: [look('red', 'Rotes Dach', '#e0604c', '#e8c99a'), look('blue', 'Blaues Dach', '#4c8fe8', '#e8c99a'), look('green', 'Grünes Dach', '#5fb760', '#e8c99a')],
        line: 'Von hier oben sehe ich den ganzen Garten!' },
    { id: 'swing', area: 'tree', name: 'Eine Schaukel', cost: 12, after: ['tree'], asks: 'machines', shape: 'swing', at: [1250, 400], size: 1.2,
        looks: [look('wood', 'Holz\u00adbrett', '#c9955a', '#e8d9a8'), look('tyre', 'Reifen', '#4a4f57', '#e8d9a8'), look('red', 'Rot', '#e0604c', '#e8d9a8')],
        line: 'Huiii! Schubst du mich an?' },
    { id: 'flag', area: 'tree', name: 'Eine Fahne aufhängen', cost: 8, after: ['house'], asks: 'weather', shape: 'flag', at: [1375, 215], size: 1.1,
        looks: [look('star', 'Gelb', '#ffd75a', '#ff9f43'), look('sky', 'Himmel\u00adblau', '#8fd3ff', '#4c8fe8'), look('berry', 'Beeren\u00adrot', '#ff6b8a', '#c7385c')],
        line: 'Jetzt weiß jeder: Hier wohnen Drachen.' },
    // ---- the berry garden
    { id: 'beds', area: 'berries', name: 'Beete bauen', cost: 10, after: ['tree'], asks: 'soil', shape: 'beds', at: [1620, 550], size: 1.3, sign: [-30, 34],
        looks: [look('wood', 'Holz\u00adrahmen', '#c9955a', '#6a4a2c'), look('stone', 'Stein\u00adrahmen', '#b9c0c6', '#6a4a2c'), look('wicker', 'Flecht\u00adrahmen', '#e2c98a', '#6a4a2c')],
        line: 'In der Erde kribbelt es schon.' },
    { id: 'berrybush', area: 'berries', name: 'Beerensträucher pflanzen', cost: 12, after: ['beds'], asks: 'harvest', shape: 'berrybush', at: [1620, 520], size: 1.3, sign: [-30, 34],
        looks: [look('raspberry', 'Him\u00adbeeren', '#ff5c7a', '#4f9a4a'), look('blueberry', 'Blau\u00adbeeren', '#5c7cff', '#4f9a4a'), look('blackberry', 'Brom\u00adbeeren', '#6a3fa0', '#4f9a4a')],
        line: 'Mmmh! Eine für dich, zwei für mich.' },
    { id: 'fence', area: 'berries', name: 'Einen Zaun bauen', cost: 10, after: ['beds'], asks: 'build', shape: 'fence', at: [1620, 440], size: 1.4, sign: [-130, 20],
        looks: [look('wood', 'Holz', '#d9a86a', '#9a6a3a'), look('white', 'Weiß', '#f7f4ec', '#bdb5a4'), look('green', 'Grün', '#7fc47f', '#3f7a44')],
        line: 'Die Schnecken müssen jetzt draußen bleiben.' },
    { id: 'basket', area: 'berries', name: 'Ein Erntekorb', cost: 8, after: ['berrybush', 'fence'], asks: 'harvest', shape: 'basket', at: [1500, 580], size: 1.1,
        looks: [look('wicker', 'Weide', '#e2b96a', '#a87a34'), look('red', 'Rot', '#e0604c', '#9a2f24'), look('blue', 'Blau', '#6fa8f2', '#2f5fb8')],
        line: 'Der Garten ist fertig. Danke, dass du mir geholfen hast!' },
];
