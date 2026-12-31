// The painted interface kit as style rules. Pure: the kit's description in, CSS text out.
// The description (public/art/kit/kit.json) is:
//   { sheet: { file, width, height },                       one picture with all small marks
//     marks: { star: { x, y, width, height }, ... } }       where each mark lies on it, in its pixels
// The painted frames of panels and buttons are plain style sheets: --frame-... in style.css.
// Everything hangs on the class `kit-on` (set once description and sheet have arrived), so without the kit every screen
// keeps what it draws itself.

const NAME = /^[a-z][a-z0-9-]*$/;

/** Where a piece of a sheet lies when the sheet is the background of a box exactly as large as the piece is shown. */
export function pieceBackground(piece, sheet) {
    const along = (at, size, whole) => (whole === size ? 0 : (at / (whole - size)) * 100);
    return {
        size: `${((sheet.width / piece.width) * 100).toFixed(2)}% ${((sheet.height / piece.height) * 100).toFixed(2)}%`,
        position: `${along(piece.x, piece.width, sheet.width).toFixed(2)}% ${along(piece.y, piece.height, sheet.height).toFixed(2)}%`,
    };
}

/** addressOf(file) -> the address of a picture. -> CSS text; pieces with odd names or sizes are left out. */
export function kitCss(kit, addressOf) {
    const rules = [];
    const sheet = kit?.sheet;
    for (const [name, piece] of Object.entries(sheet ? kit.marks ?? {} : {})) {
        if (!NAME.test(name) || !(piece.width > 0 && piece.height > 0)) continue;
        const { size, position } = pieceBackground(piece, sheet);
        rules.push(`.kit-on .kit-mark[data-kit="${name}"]{display:inline-block;width:1em;height:1em;vertical-align:-0.15em;`
            + `background:url("${addressOf(sheet.file)}") ${position}/${size} no-repeat}`
            // the drawn mark is not even looked up (a rare character makes the browser search all its fonts); a plain letter holds the line the painted one stands on
            + `.kit-on .kit-mark[data-kit="${name}"]>span{display:none}`
            + `.kit-on .kit-mark[data-kit="${name}"]::before{content:"x";visibility:hidden}`);
    }
    return rules.join('\n');
}
