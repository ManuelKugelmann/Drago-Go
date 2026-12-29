// The figure of a sum (tasks/figures.js) as a piece of a page: under the words in a dragon's bubble, and in the exercise book.
import './figure.css';
import { drawnFigure } from '../tasks/figure-drawing.js';

export function figureOf(figure) {
    const node = document.createElement('span');
    node.className = 'figure-place';
    node.innerHTML = drawnFigure(figure);
    return node;
}
