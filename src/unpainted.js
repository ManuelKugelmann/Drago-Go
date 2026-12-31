// A painting that does not arrive leaves its place to what lies under it, a colour or a drawing, instead of standing there as a broken picture (style.css: [data-broken]).
const PICTURES = ['img', 'image']; // of the page, and inside a drawing
for (const [event, broken] of [['error', true], ['load', false]]) {
    document.addEventListener(event, ({ target }) => { if (PICTURES.includes(target.localName)) target.toggleAttribute('data-broken', broken); }, true);
}
