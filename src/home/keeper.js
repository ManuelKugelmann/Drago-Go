// Looking after the befriended dragons: what is stored, and the rules for feeding, learning and playing.
// No DOM. The store ({ load, update } as in storage/store.js), earnStars and emit (events.js) are handed in.
import { energyAt } from '../care/bedtime.js';
import { feed, newRecord, played, taskMissed, taskSolved } from '../care/care.js';
import { START_FOOD, useFood } from '../care/food.js';
import { favouriteOf, treatsOf, useTreat } from '../care/treats.js';
import { AT_HOME } from '../data/foods.js';
import { fedOf } from '../care/condition.js';
import { withEggTooth } from '../care/egg.js';
import { retied } from '../care/favourites.js';
import { earn, growthOf } from '../care/growth.js';
import { bedYear } from '../storage/learned.js';
import { homeCards } from './view.js';

export const REPLIES = { feed: 'Mmh, lecker! Danke!', treat: 'Mmh, das mag ich am liebsten! Danke!', task: 'Juhu, wieder etwas gelernt!', game: 'Das hat Spaß gemacht!', adventure: 'Das war ein tolles Abenteuer!' };
export const FULL_REPLY = 'Ich bin satt.';
export const NO_FRIENDS_TEXT = 'Finde draußen einen Drachen!';

/** What the berry basket says about itself. */
export const basketText = (food) => (food > 0
    ? `Im Korb: ${food === 1 ? '1 Beere' : `${food} Beeren`}`
    : 'Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!');

export async function createKeeper({ load, update, earnStars, emit }) {
    let [friends, grade] = await Promise.all([load('friends', []), load('grade', 1)]);
    let records = await load('care', {});
    let food = await load('food', START_FOOD);
    let treats = treatsOf(await load('treats', {}));
    let growthBook = await load('growth', {});

    // One care step for one friend. -> what the dragon says about it.
    async function care(friend, step, kind, now) {
        const before = growthOf(growthBook[friend.id]).level;
        [records, growthBook] = await Promise.all([
            update('care', {}, (all) => ({ ...all, [friend.id]: step(all[friend.id] ?? newRecord(friend), now) })),
            update('growth', {}, (all) => earn(all, friend.id, kind)),
        ]);
        return grownLine(friend.id, before) ?? REPLIES[kind];
    }

    /** What this dragon would get now: what it likes best, if there is some, else a berry, else something out of the garden, or null. */
    function eats(friendId) {
        const best = favouriteOf(friends.find((one) => one?.id === friendId)?.category);
        return best && treats[best] ? best : food > 0 ? 'berry' : AT_HOME.find((id) => treats[id]) ?? null;
    }

    /** What a meal counts as. */
    const likes = ({ category }, thing) => (favouriteOf(category) === thing ? 'treat' : 'feed');

    async function reload() {
        [records, growthBook, food, treats] = await Promise.all([load('care', {}), load('growth', {}), load('food', START_FOOD), load('treats', {}).then(treatsOf)]);
    }

    function grownLine(friendId, before) {
        const { level } = growthOf(growthBook[friendId]);
        return level > before ? `Ich bin gewachsen! Jetzt bin ich Stufe\u00a0${level}.` : null;
    }

    /**
     * The dragons that live here, the neediest first: homeCards plus
     * { level, progress, growth, energy: 0..100 }; `friend` carries its `growth` and how `fed` it is for pictures and games.
     */
    function residents(now) {
        const at = new Date(now);
        return homeCards(friends, records, now).map((card) => {
            const grown = growthOf(growthBook[card.friend.id]);
            return { ...card, ...grown, energy: Math.round(energyAt(at.getHours() + at.getMinutes() / 60, bedYear(grade), grown.growth) * 100), friend: { ...withEggTooth(card.friend, now), growth: grown.growth, fed: fedOf(card.food) } };
        });
    }

    return {
        grade,
        /** Somebody new lives here from now on. */
        async adopt(friend) { friends.push(friend); await update('friends', [], (list) => [...list, friend]); },
        /** Ties a ribbon round its neck or takes it off. -> whether it wears one now */
        async tie(friendId) { friends = await update('friends', [], (list) => retied(list, friendId)); return Boolean(friends.find((one) => one?.id === friendId)?.ribbon); },
        /** Reads care, growth and basket again, after something else (a daily goal, the farm) has changed them. */
        reload,
        /**
         * Back from an adventure, which stores care and growth itself. levelBefore: the dragon's level when they set off
         * (a daily goal may have reloaded since); finished: did they finish a place?
         * -> what the dragon says, '' if there is nothing to tell.
         */
        async returned(friendId, levelBefore, finished) {
            await reload();
            return grownLine(friendId, levelBefore) ?? (finished ? REPLIES.adventure : '');
        },
        residents,
        /** What is in the basket: { food: berries, treats: ids of what else, on top what this dragon would get } */
        basket: (friendId) => ({ food, treats: Object.keys(treats).sort((a, b) => (b === eats(friendId)) - (a === eats(friendId))) }),
        hasFood: () => food > 0 || Object.keys(treats).length > 0,
        eats,
        /** Something out of the basket for one dragon, what it likes best first. -> { fed, says, thing: what it got }: a full dragon or an empty basket changes nothing. */
        async feed(friendId, now) {
            const card = residents(now).find((one) => one.friend.id === friendId);
            if (!card) return { fed: false, says: '' };
            if (!card.canFeed) return { fed: false, says: FULL_REPLY };
            const thing = eats(friendId);
            if (!thing) return { fed: false, says: basketText(0) };
            if (thing === 'berry') food = await update('food', START_FOOD, useFood); else treats = await update('treats', {}, (all) => useTreat(all, thing));
            emit('dragon:fed', { friendId });
            return { fed: true, thing, says: await care(card.friend, feed, likes(card.friend, thing), now) };
        },
        /** Several sit down and eat the same, `each` pieces of a good: a berry or a treat. */
        async serve({ good, eaters, each }, now) {
            const many = eaters.length * each;
            if (good === 'berry') food = await update('food', START_FOOD, (have) => Math.max(0, have - many));
            else treats = await update('treats', {}, (all) => { let left = all; for (let i = 0; i < many; i++) left = useTreat(left, good); return left; });
            for (const friend of friends.filter(({ id }) => eaters.includes(id))) {
                emit('dragon:fed', { friendId: friend.id });
                await care(friend, feed, likes(friend, good), now);
            }
        },
        /** A solved task ('task') or a won game ('game', with the game's id) with a dragon. -> what the dragon says. */
        async learned(friendId, kind, now, game) {
            const friend = friends.find((one) => one?.id === friendId);
            if (!friend || !(kind === 'task' || kind === 'game')) return '';
            await earnStars(kind);
            if (kind === 'task') emit('task:solved', { friendId }); else emit('game:won', { friendId, game });
            return care(friend, kind === 'game' ? played : taskSolved, kind, now);
        },
        /** A wrong answer: it is a little less content. */
        async missed(friendId, now) {
            const friend = friends.find((one) => one?.id === friendId);
            if (friend) records = await update('care', {}, (all) => ({ ...all, [friendId]: taskMissed(all[friendId] ?? newRecord(friend), now) }));
        },
    };
}
