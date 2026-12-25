// What dragons eat. Every dragon likes berries; each category has one thing it likes best. Pictures: public/art/things/food-*.webp (scripts/cut-foods.py).
// one: as in "Du hast eine Nuss gefunden", colour: of the drawn one where the picture did not arrive, wide: more than the others.
export const FOODS = {
    nut: { likes: 'forest', one: 'eine Haselnuss', many: 'Haselnüsse', colour: '#8f5d34', wide: 28 },
    fig: { likes: 'desert', one: 'eine Kaktusfeige', many: 'Kaktusfeigen', colour: '#7d3a4d' },
    chili: { likes: 'fire', one: 'eine Chilischote', many: 'Chilischoten', colour: '#b2302a' },
    icicle: { likes: 'ice', one: 'einen Eiszapfen', many: 'Eiszapfen', colour: '#bfdcea' },
    cress: { likes: 'water', one: 'einen Bund Kresse', many: 'Kresse', colour: '#4f7f4f' },
    salt: { likes: 'mountain', one: 'einen Salzstein', many: 'Salzsteine', colour: '#dfb4b2', wide: 26 },
    comb: { likes: 'sky', one: 'eine Honigwabe', many: 'Honigwaben', colour: '#d49a35' },
};
