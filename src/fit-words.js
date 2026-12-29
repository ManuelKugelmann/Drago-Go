// Words in a bubble of a fixed size: what is too high or too wide for it is written smaller, so nothing around it ever moves.
const SMALLEST = 14, TIGHT = 12; // px of the writing at least; TIGHT: where the phone's own writing is set large, a px is 1.3 times larger

// A phone may show all writing larger than the page asks for (its setting for large writing): then the smallest
// size is counted in what is seen, not in what the page asked for.
let grown = 0;
function writingGrows() {
    const probe = document.body.appendChild(document.createElement('span'));
    probe.textContent = 'x';
    probe.style.cssText = 'position:absolute;visibility:hidden;display:inline-block;font-size:100px;line-height:1';
    const share = probe.offsetHeight / 100;
    probe.remove();
    return share >= 1 ? share : 1;
}

/** What is written in a bubble: a range round its words, without the balloon that may be drawn behind them (kit/speaks.js, always the last thing in it). */
export function writingIn(bubble) {
    const ink = document.createRange(), drawn = bubble.querySelector(':scope > .balloon');
    ink.selectNodeContents(bubble);
    if (drawn) ink.setEndBefore(drawn);
    return ink;
}

/** bubble: the element with the words in it, its size set by css. Measured is the writing itself against the room inside its edge.
 * Words that find no room even small get data-narrow: the style sheet may set them in a narrower typeface then. */
export function fitWords(bubble) {
    bubble.style.fontSize = '';
    bubble.removeAttribute('data-narrow');
    if (!bubble.textContent || !bubble.offsetHeight) return;
    grown ||= writingGrows();
    const ink = writingIn(bubble), style = getComputedStyle(bubble), least = (window.innerWidth > 300 ? SMALLEST : TIGHT) / grown;
    const high = () => (bubble.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / bubble.offsetHeight;
    const wide = () => (bubble.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) / bubble.offsetWidth;
    const fits = () => {
        const written = ink.getBoundingClientRect(), room = bubble.getBoundingClientRect();
        return written.height <= room.height * high() + 0.5 && written.width <= room.width * wide() + 0.5;
    };
    const shrink = (to) => {
        for (let size = parseFloat(style.fontSize); !fits() && size > to;) {
            size = Math.max(to, size - 0.5);
            bubble.style.fontSize = `${size}px`;
        }
        return fits();
    };
    if (shrink(Math.max(least, SMALLEST / grown))) return;
    bubble.style.fontSize = '';
    bubble.setAttribute('data-narrow', '');
    shrink(least);
}
