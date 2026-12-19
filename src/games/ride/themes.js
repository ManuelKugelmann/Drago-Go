// The colours of the hill, by the dragon's category: sky top/bottom, sun, three far ridges,
// the front and the back route (top/bottom), and the dark colour of trees, rocks and posts.
export const THEMES = {
    ice: { sky: ['#6fb6e6', '#e6f6fb'], sun: '#ffffff', ridges: ['#b9dcee', '#96c6e2', '#74aed3'], front: ['#ffffff', '#cfe6f3'], back: ['#dcedf7', '#a9cfe6'], ink: '#24506b', inkBack: '#6a9ab6' },
    desert: { sky: ['#f2a65a', '#fde8b8'], sun: '#fff6d8', ridges: ['#eec489', '#e2a968', '#d18d4f'], front: ['#fdeeb5', '#e9c277'], back: ['#f2d596', '#d9a862'], ink: '#6b3f1d', inkBack: '#a8763f' },
    forest: { sky: ['#62b8d8', '#e3f5d6'], sun: '#fffbe0', ridges: ['#b4dba6', '#8fc587', '#69ac6b'], front: ['#d9f2b4', '#8fcf7a'], back: ['#b4dd96', '#6fb468'], ink: '#1f4d2c', inkBack: '#4f8a52' },
    water: { sky: ['#4aa3d8', '#d8f4f6'], sun: '#ffffff', ridges: ['#a8dbe6', '#7fc4d9', '#58a9c9'], front: ['#e5fbf6', '#96d9d2'], back: ['#bfeae6', '#6fc0c2'], ink: '#16506a', inkBack: '#4f93a8' },
    fire: { sky: ['#e2734a', '#fbd7a0'], sun: '#fff1c8', ridges: ['#e9a57c', '#d98561', '#c0664c'], front: ['#fbe3c2', '#e9a877'], back: ['#efc79c', '#d48a5f'], ink: '#5c2318', inkBack: '#9a5340' },
    mountain: { sky: ['#7d9cc4', '#eef0ea'], sun: '#fffdf0', ridges: ['#c9cdd3', '#a9b0ba', '#8a93a1'], front: ['#f4f1ea', '#c8beb0'], back: ['#ddd6ca', '#aba090'], ink: '#3b3a3f', inkBack: '#7d7a80' },
};

export const themeFor = (category) => THEMES[category] ?? THEMES.forest;
