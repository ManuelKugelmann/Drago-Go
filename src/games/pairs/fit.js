// Sets one word on a card and makes it small enough to stay on one line. Needs the card in the page.
const SMALLEST = 11; // px
const STEP = 0.5;

/** Text with a space (a sum) may go over two lines as it is; a single word steps down until it fits. -> the size used, px */
export function showFitted(card, text) {
    const label = document.createElement('span');
    label.textContent = text;
    card.style.fontSize = '';
    card.replaceChildren(label);
    let size = parseFloat(getComputedStyle(card).fontSize);
    if (text.includes(' ')) return size;
    while (label.getClientRects().length > 1 && size > SMALLEST) {
        size -= STEP;
        card.style.fontSize = `${size}px`;
    }
    return size;
}
