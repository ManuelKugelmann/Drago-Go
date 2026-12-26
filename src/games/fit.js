// Sets a text on a card (Drachen-Paare, Wörter sortieren) and makes it small enough to be read there:
// no word broken, two lines at most.
// Needs the card in the page.
const SMALLEST = 14; // px: smaller writing is too hard to read for a child in grade 1 or 2
const STEP = 0.5;
const LINES = 2;

/** A single word stays on one line, several words (a sum, "Gespräch zu zweit") on two. smallest: px the writing may shrink to. -> does it fit */
export function showFitted(card, text, smallest = SMALLEST) {
    const label = document.createElement('span');
    const words = text.split(' ').map((word) => {
        const span = document.createElement('span');
        span.textContent = word;
        return span;
    });
    label.append(...words.flatMap((span, index) => (index ? [' ', span] : [span])));
    card.style.fontSize = '';
    card.replaceChildren(label);
    const fits = () => words.every((span) => span.getClientRects().length <= 1)
        && new Set(words.map((span) => Math.round(span.getBoundingClientRect().top))).size <= LINES;
    let size = parseFloat(getComputedStyle(card).fontSize);
    while (!fits() && size > smallest) {
        size -= STEP;
        card.style.fontSize = `${size}px`;
    }
    return fits();
}
