// While the shovel is at work only the hole changes from picture to picture: what lies under it and over it is painted once, each on a sheet of its own, and laid down again after that.
import { drop } from './tiles.js';

/** canvas, pen: of the land. -> { steady(state), lay(n, draw), drop() } */
export function createSheets(canvas, pen) {
    let before = [], sheets = [];
    function dropAll() { sheets.forEach((sheet) => drop(sheet)); sheets = []; }
    return {
        /** Whether everything a picture depends on, but the hole, is as it was in the picture before: then sheets are worth their while. state: a list */
        steady(state) {
            const same = state.length === before.length && state.every((one, n) => one === before[n]);
            if (!same) dropAll();
            before = state;
            return same;
        },
        /** Sheets are painted before anything else of a picture is, as the canvas itself serves as their easel. draws: a list of functions */
        make(draws) {
            if (sheets.length) return;
            sheets = draws.map((draw) => {
                pen.clearRect(-1, -1, 1e5, 1e5);
                draw();
                const sheet = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height });
                sheet.getContext('2d').drawImage(canvas, 0, 0);
                return sheet;
            });
            pen.clearRect(-1, -1, 1e5, 1e5);
        },
        lay(n) {
            const lies = pen.getTransform();
            pen.setTransform(1, 0, 0, 1, 0, 0);
            pen.drawImage(sheets[n], 0, 0);
            pen.setTransform(lies);
        },
        drop() { dropAll(); before = []; },
    };
}
