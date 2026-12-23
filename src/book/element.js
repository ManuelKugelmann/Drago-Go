/** A new element with a class and, if given, a text. */
export function element(tag, className, text) {
    const node = document.createElement(tag);
    if (tag === 'button') node.type = 'button';
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
}
