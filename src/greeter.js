// Who greets the child on the start screen and asks what there is to ask before the map opens: one of its own dragons, as big as it has
// grown (the one that needs the child most, if any does, else more often one that wears a ribbon), or – before the first friend – a different stranger on every visit.
let chosen = null, visitor = null;

async function choose() {
    const [{ load }, { growthOf }, { needing }, { pickSpecies }, { sleepinessNow }, { drawn }, { GREETS }] = await Promise.all([import('./storage/storage.js'), import('./care/growth.js'), import('./map/needs.js'), import('./data/dragons.js'), import('./care/evening.js'), import('./care/favourites.js'), import('./data/ribbons.js')]);
    const [friends, book, care, grade] = await Promise.all([load('friends', []), load('growth', {}), load('care', {}), load('grade', null)]), seed = Math.floor(Math.random() * 0xffffffff);
    if (!friends.length) {
        const species = pickSpecies(Math.random());
        return { dragon: { seed, species: species.id, category: species.category }, growth: 0.35, mood: 'happy', own: false, needs: null, late: 'awake' };
    }
    const growthNow = ({ id }) => growthOf(book[id]).growth, lateOf = (friend) => sleepinessNow(grade, growthNow(friend)), up = friends.filter((friend) => lateOf(friend) !== 'asleep'), those = up.length ? up : friends;
    const [first] = needing(those, care, Date.now()), dragon = first?.friend ?? drawn(those, Math.random(), GREETS), late = lateOf(dragon);
    if (late !== 'awake') return { dragon, growth: growthNow(dragon), mood: late === 'asleep' ? 'sleepy' : 'tired', own: true, needs: null, late }; // in the evening it wants nothing but a story
    return { dragon, growth: growthNow(dragon), mood: first ? (first.mood === 'sick' ? 'tired' : 'curious') : 'happy', own: true, needs: first?.mood ?? null, late };
}

/** -> { dragon, growth, mood: how it looks, own: it lives with the child, needs: its mood in the sense of care, when it needs something, else null, late: 'awake' | 'tired' | 'asleep' } */
export const greeter = () => (chosen ??= choose());

/** Who helps where none of the child's own dragons can: before the first friend the stranger of the start screen, and while all of them sleep one on a visit, a grown one. Nothing is counted for it. -> { seed, species, category, growth } */
export const helper = () => (visitor ??= greeter().then(async ({ dragon, growth, own }) => {
    if (!own) return { ...dragon, growth };
    const { pickSpecies } = await import('./data/dragons.js'), { id, category } = pickSpecies(Math.random(), undefined, [dragon.species]);
    return { seed: Math.floor(Math.random() * 0xffffffff), species: id, category, growth: 1 };
}));
