// A button with words is what the child says: a balloon as the dragon's, warm in its paper, whose tail points out of the picture. It takes taps on its whole box, however small the balloon in it is.
import { speaks } from './speaks.js';

const OUT = [16, 30]; // px from the middle of its lower edge to where the child is

/** button: with its words in it, which may change. secondary: in the plain paper. -> as speaks() */
export function reply(button) {
    button.classList.add('reply');
    return speaks(button, () => [button.offsetWidth / 2 + OUT[0], button.offsetHeight + OUT[1]]);
}
