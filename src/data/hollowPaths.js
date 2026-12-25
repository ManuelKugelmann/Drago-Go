// The painted ways between the openings of the main cavern (public/art/deep/home.webp): the ledges, the stairs, the stone bridge. Spots are shares of the picture, where feet stand;
// from one step to the next, higher or lower one is hopped. Ends: the openings (data/hollow.js), or 'landing', where the stairs meet the long ledge.
export const PATHS = [
    { between: ['cave-ice', 'gate'], by: [[0.36, 0.223], [0.405, 0.231], [0.445, 0.238], [0.48, 0.242], [0.52, 0.241], [0.56, 0.235], [0.6, 0.223]] },
    { between: ['landing', 'cave-ice'], by: [[0.375, 0.384], [0.395, 0.353], [0.385, 0.328], [0.38, 0.31], [0.415, 0.233]] },
    { between: ['sea', 'landing'], by: [[0.325, 0.43], [0.372, 0.432]] },
    { between: ['landing', 'nest2'], by: [[0.43, 0.413], [0.46, 0.408]] },
    { between: ['nest2', 'cave-mountain'], by: [[0.545, 0.408], [0.6, 0.407], [0.65, 0.408], [0.685, 0.428], [0.71, 0.439]] },
    { between: ['landing', 'nook'], by: [[0.415, 0.459], [0.405, 0.485], [0.4, 0.528], [0.42, 0.59], [0.385, 0.648]] },
    { between: ['nook', 'cave-forest'], by: [[0.32, 0.662], [0.285, 0.669], [0.25, 0.673]] },
    { between: ['nook', 'pantry'], by: [[0.385, 0.648], [0.398, 0.738], [0.41, 0.774], [0.425, 0.868]] },
    { between: ['nest3', 'sea'], by: [[0.155, 0.431], [0.185, 0.42], [0.225, 0.41], [0.26, 0.431]] },
    { between: ['nest', 'cave-water'], by: [[0.57, 0.716], [0.6, 0.702], [0.635, 0.702], [0.67, 0.692], [0.71, 0.694]] },
    { between: ['cave-fire', 'pantry'], by: [[0.32, 0.893], [0.345, 0.879], [0.378, 0.875], [0.415, 0.872]] },
    { between: ['pantry', 'cave-desert'], by: [[0.51, 0.87], [0.573, 0.854], [0.622, 0.893]] },
];
/** Where 'landing' is. */
export const JOINTS = { landing: [0.4, 0.423] };
