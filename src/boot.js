// This branch only: ?first measures the first drawing of a 3D dragon without the game around it; anything else is the game.
if (new URLSearchParams(location.search).has('first')) import('./dev/first-draw.js'); else import('./main.js');
