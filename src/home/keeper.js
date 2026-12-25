// Looking after the befriended dragons: what is stored, and the rules for feeding, learning and playing.
// No DOM. The store ({ load, update } as in storage/store.js), earnStars and emit (events.js) are handed in.
import { energyAt } from '../care/bedtime.js';
import { feed, newRecord, played, taskSolved } from '../care/care.js';
import { START_FOOD, useFood } from '../care/food.js';
import { fedOf } from '../care/condition.js';
import { earn, growthOf, leftToday } from '../care/growth.js';
import { homeCards } from './view.js';

export const REPLIES = { feed: 'Mmh, lecker! Danke!', task: 'Juhu, wieder etwas gelernt!', game: 'Das hat Spaß gemacht!', adventure: 'Das war ein tolles Abenteuer!' };
export const FULL_REPLY = 'Ich bin satt.';
export const RESTED_TEXT = 'Heute bin ich genug gewachsen. Morgen geht es weiter!';
export const NO_FRIENDS_TEXT = 'Finde draußen einen Drachen!';

/** What the berry basket says about itself. */
export const basketText = (food) => (food > 0
    ? `Im Korb: ${food === 1 ? '1 Beere' : `${food} Beeren`}`
    : 'Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!');

export async function createKeeper({ load, update, earnStars, emit }) {
    const [friends, grade] = await Promise.all([load('friends', []), load('grade', 1)]);
    let records = await load('care', {});
    let food = await load('food', START_FOOD);
    let growthBook = await load('growth', {});

    // One care step for one friend. -> what the dragon says about it.
    async function care(friend, step, kind, now) {
        const before = growthOf(growthBook[friend.id]).level;
        [records, growthBook] = await Promise.all([
            update('care', {}, (all) => ({ ...all, [friend.id]: step(all[friend.id] ?? newRecord(friend), now) })),
            update('growth', {}, (all) => earn(all, friend.id, kind, now)),
        ]);
        return grownLine(friend.id, before) ?? REPLIES[kind];
    }

    async function reload() {
        [records, growthBook] = await Promise.all([load('care', {}), load('growth', {})]);
    }

    function grownLine(friendId, before) {
        const { level } = growthOf(growthBook[friendId]);
        return level > before ? `Ich bin gewachsen! Jetzt bin ich Stufe ${level}.` : null;
    }

    /**
     * The dragons that live here, the neediest first: homeCards plus
     * { level, progress, growth, energy: 0..100, rested (grew enough today) }; `friend` carries its `growth` and how `fed` it is for pictures and games.
     */
    function residents(now) {
        const at = new Date(now);
        return homeCards(friends, records, now).map((card) => {
            const grown = growthOf(growthBook[card.friend.id]);
            return { ...card, ...grown, energy: Math.round(energyAt(at.getHours() + at.getMinutes() / 60, grade, grown.growth) * 100), rested: leftToday(growthBook, card.friend.id, now) === 0, friend: { ...card.friend, growth: grown.growth, fed: fedOf(card.food) } };
        });
    }

    return {
        grade,
        /** Reads care and growth again, after something else (a daily goal) has changed them. */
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
        food: () => food,
        /** One berry for one dragon. -> { fed, says }: a full dragon or an empty basket changes nothing. */
        async feed(friendId, now) {
            const card = residents(now).find((one) => one.friend.id === friendId);
            if (!card) return { fed: false, says: '' };
            if (!card.canFeed) return { fed: false, says: FULL_REPLY };
            if (food <= 0) return { fed: false, says: basketText(0) };
            food = await update('food', START_FOOD, useFood);
            emit('dragon:fed', { friendId });
            return { fed: true, says: await care(card.friend, feed, 'feed', now) };
        },
        /** A solved task ('task') or a won game ('game', with the game's id) with a dragon. -> what the dragon says. */
        async learned(friendId, kind, now, game) {
            const friend = friends.find((one) => one?.id === friendId);
            if (!friend || !(kind === 'task' || kind === 'game')) return '';
            await earnStars(kind);
            if (kind === 'task') emit('task:solved', { friendId }); else emit('game:won', { friendId, game });
            return care(friend, kind === 'game' ? played : taskSolved, kind, now);
        },
    };
}
