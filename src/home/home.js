// "Meine Drachen": the befriended dragons, how they feel, feeding and learning with them.
import './home.css';
import { setArt } from '../art.js';
import { openAdventure } from '../adventure/adventure.js';
import { openBook } from '../book/book.js';
import { feed, newRecord, taskSolved } from '../care/care.js';
import { earn, growthOf, leftToday } from '../care/growth.js';
import { START_FOOD, useFood } from '../care/food.js';
import { dragonImage } from '../dragons/canvas.js';
import { dragonSvg } from '../dragons/sprite.js';
import { gamesFor, playGame } from '../games/games.js';
import { emit } from '../events.js';
import { earnStars } from '../garden/earn.js';
import { load, update } from '../storage/storage.js';
import { askTask } from './task.js';
import { homeCards } from './view.js';

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

/** How a care mood looks on the dragon. */
const RIG_MOOD = { happy: 'happy', hungry: 'grumpy', curious: 'curious', sick: 'sleepy' };

function meter(label, value) {
    const row = element('div', 'home-meter');
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', `${label}: ${value} %`);
    const bar = element('span', 'home-meter-bar');
    bar.append(element('span', 'home-meter-fill'));
    bar.firstChild.style.width = `${value}%`;
    row.append(element('span', 'home-meter-label', label), bar);
    return row;
}

/** Opens the screen over the map. Resolves when the child closes it. */
export async function openHome() {
    const [friends, grade] = await Promise.all([load('friends', []), load('grade', 1)]);
    let records = await load('care', {});
    let food = await load('food', START_FOOD);
    let growthBook = await load('growth', {});

    return new Promise((done) => {
        const screen = element('div', 'home');
        setArt(screen, 'home');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'home-title');
        const header = element('header', 'home-header');
        const title = element('h2', '', 'Meine Drachen');
        title.id = 'home-title';
        const back = element('button', 'home-close secondary', 'Zurück');
        back.type = 'button';
        const basket = element('p', 'home-food');
        const bookButton = element('button', 'home-book secondary', 'Drachenbuch');
        bookButton.type = 'button';
        bookButton.addEventListener('click', () => openBook());
        header.append(title, bookButton, back);
        const list = element('div', 'home-list');
        screen.append(header, basket, list);

        // Applies one care step to one friend and shows what the dragon says about it.
        // kind: 'feed' | 'task' | 'game' – what the dragon grows from.
        async function care(friend, step, reply, kind) {
            const now = Date.now();
            const before = growthOf(growthBook[friend.id]).level;
            [records, growthBook] = await Promise.all([
                update('care', {}, (all) => ({ ...all, [friend.id]: step(all[friend.id] ?? newRecord(friend), now) })),
                update('growth', {}, (all) => earn(all, friend.id, kind, now))
            ]);
            const level = growthOf(growthBook[friend.id]).level;
            render({ [friend.id]: level > before ? `Ich bin gewachsen! Jetzt bin ich Stufe ${level}.` : reply });
        }

        function card(view, reply) {
            const { friend } = view;
            const item = element('article', `home-card home-${view.mood}${reply ? ' home-cheer' : ''}`);
            const grown = growthOf(growthBook[friend.id]);
            // The friend as the games and panels need it: with how far it has grown.
            const grownFriend = { ...friend, growth: grown.growth };
            const picture = element('div', 'home-picture');
            // The picture grows with the dragon: 72 px at level 1, 104 px at level 10.
            const size = Math.round(72 + ((grown.level - 1) / 9) * 32);
            try {
                picture.append(dragonImage(friend, size, { mood: RIG_MOOD[view.mood], growth: grown.growth }));
            } catch (error) {
                console.warn(error);
                picture.innerHTML = dragonSvg(friend, size);
            }
            const body = element('div', 'home-body');
            const says = element('p', 'home-says', reply ?? view.says);
            says.setAttribute('role', 'status');
            const feedButton = element('button', 'home-feed', !view.canFeed ? 'Ich bin satt' : food > 0 ? 'Füttern' : 'Keine Beeren');
            feedButton.type = 'button';
            feedButton.disabled = !view.canFeed || food <= 0;
            feedButton.addEventListener('click', async () => {
                // One berry per feeding; berries come from the bushes on the map.
                food = await update('food', START_FOOD, useFood);
                emit('dragon:fed', { friendId: friend.id });
                care(friend, feed, 'Mmh, lecker! Danke!', 'feed');
            });
            const taskButton = element('button', 'home-learn', 'Aufgabe lösen');
            taskButton.type = 'button';
            taskButton.addEventListener('click', async () => {
                if (await askTask(grownFriend, grade)) {
                    earnStars('task');
                    emit('task:solved', { friendId: friend.id });
                    care(friend, taskSolved, 'Juhu, wieder etwas gelernt!', 'task');
                }
            });
            const actions = element('div', 'home-actions');
            actions.append(feedButton, taskButton);
            // Playing a mini-game with the dragon counts like a solved task when the round is won.
            for (const game of gamesFor(friend, grade)) {
                const playButton = element('button', 'home-play secondary', game.name);
                playButton.type = 'button';
                playButton.addEventListener('click', async () => {
                    const { won } = await playGame(game.id, { friend: grownFriend, grade });
                    if (won) {
                        earnStars('game');
                        emit('game:won', { friendId: friend.id, game: game.id });
                        care(friend, taskSolved, 'Das hat Spaß gemacht!', 'game');
                    }
                });
                actions.append(playButton);
            }
            // The long game: an island to explore together. It pays its own stars and growth.
            const adventureButton = element('button', 'home-play secondary', 'Abenteuer');
            adventureButton.type = 'button';
            adventureButton.addEventListener('click', async () => {
                await openAdventure({ friend: grownFriend, grade });
                [records, growthBook] = await Promise.all([load('care', {}), load('growth', {})]);
                render();
            });
            actions.append(adventureButton);
            body.append(
                element('h3', '', friend.name),
                element('p', 'home-about', view.about),
                says,
                meter(`Stufe ${grown.level}`, Math.round(grown.progress * 100)),
                ...(leftToday(growthBook, friend.id, Date.now()) === 0 ? [element('p', 'home-about', 'Heute bin ich genug gewachsen. Morgen geht es weiter!')] : []),
                meter('Futter', view.food),
                meter('Lernen', view.learning),
            );
            item.append(picture, body, actions);
            return item;
        }

        function render(replies = {}) {
            basket.textContent = food > 0
                ? `Im Korb: ${food === 1 ? '1 Beere' : `${food} Beeren`}`
                : 'Dein Korb ist leer. Pflücke Beeren an den Büschen auf der Karte!';
            const cards = homeCards(friends, records, Date.now());
            list.replaceChildren(...cards.map((view) => card(view, replies[view.friend.id])));
            if (cards.length === 0) {
                list.append(element('p', 'home-empty', 'Du hast noch keinen Drachen-Freund. Geh raus und finde einen!'));
            }
        }

        back.addEventListener('click', () => {
            screen.remove();
            done();
        });
        render();
        document.body.append(screen);
        back.focus();
    });
}
