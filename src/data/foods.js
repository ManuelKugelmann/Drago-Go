// What dragons eat. Every dragon likes berries; each category has one thing it likes best. Pictures: public/art/things/food-*.webp (scripts/cut-foods.py).
// one: as in "Du hast eine Nuss gefunden", colour: of the drawn one where the picture did not arrive, inside: what a bite shows, wide: more than the others.
export const FOODS = {
    nut: { likes: 'forest', one: 'eine Haselnuss', many: 'Haselnüsse', colour: '#8f5d34', inside: '#ecd6a8', wide: 28 },
    fig: { likes: 'desert', one: 'eine Kaktusfeige', many: 'Kaktusfeigen', colour: '#7d3a4d', inside: '#c9536a' },
    chili: { likes: 'fire', one: 'eine Chilischote', many: 'Chilischoten', colour: '#b2302a', inside: '#e8a24c' },
    icicle: { likes: 'ice', one: 'einen Eiszapfen', many: 'Eiszapfen', colour: '#bfdcea', inside: '#e6f3f8' },
    cress: { likes: 'water', one: 'einen Bund Kresse', many: 'Kresse', colour: '#4f7f4f', inside: '#a9c587' },
    salt: { likes: 'mountain', one: 'einen Salzstein', many: 'Salzsteine', colour: '#dfb4b2', inside: '#f3dcd8', wide: 26 },
    comb: { likes: 'sky', one: 'eine Honigwabe', many: 'Honigwaben', colour: '#d49a35', inside: '#f0c566' },
};
