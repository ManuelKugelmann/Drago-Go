// Sets one word on a card and makes it small enough to stay on one line. Needs the card in the page.
const SMALLEST = 13; // px: smaller writing is too hard to read for a child in grade 1 or 2
const STEP = 0.5;

/** Text with a space (a sum) may go over two lines as it is; a single word steps down until it fits. -> does it fit */
export function showFitted(card, text) {
    const label = document.createElement('span');
    label.textContent = text;
    card.style.fontSize = '';
    card.replaceChildren(label);
    let size = parseFloat(getComputedStyle(card).fontSize);
    if (text.includes(' ')) return true;
    while (label.getClientRects().length > 1 && size > SMALLEST) {
        size -= STEP;
        card.style.fontSize = `${size}px`;
    }
    return label.getClientRects().length <= 1;
}
