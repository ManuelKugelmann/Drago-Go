// The bill of a bridge within a budget, on the screen: asked at "Los!" for the struts as they stand and written in the bubble (clear/ask.js).
// The dragon then says what is left of the money, or that it is too much: that is found by reckoning, nothing stops the child from building.
// A bill written wrong twice is shown with how one gets there and counts as told; it is not asked again with the same numbers.
import { BUILDER_TEXT as TEXT } from '../../data/builder.js';
import { billFor, money } from './budget.js';

const BILL = 'bill';
export const isBill = (id) => String(id).startsWith(BILL);

/**
 * model: { site, bill: { costs, budget, paid: the bill that was worked out last, done, missed, told: the bill that was just shown after a miss } }
 * say(line); sound(name); changed(): the bubble goes, the site is as it was; depart(line): the drive begins with these words
 * -> { due(), id(), question(), answered(right), settle() }
 */
export function createBilling({ model, say, sound, changed, depart }) {
    const now = () => billFor(model.site, model.bill.costs);
    const tooDear = ({ total }) => TEXT.dear(money(total), money(model.bill.budget), model.bill.costs.rope < model.bill.costs.wood);
    function settle() {
        const bill = now(), { budget } = model.bill;
        Object.assign(model.bill, { paid: bill.key, done: true, told: null });
        changed();
        if (bill.total > budget) { sound('off'); say(tooDear(bill)); return; }
        depart(TEXT.afford(money(bill.total), bill.total < budget ? money(budget - bill.total) : null));
    }
    return {
        /** At "Los!": 'ask' (the bill is to be worked out first), 'dear' (it is known and too much, the dragon says so again), or null: off it goes. */
        due() {
            const bill = now();
            if (!bill) return null; // nothing was bought
            if (!bill.steps) model.bill.paid = bill.key; // one piece that says its price: nothing to work out
            if (model.bill.paid !== bill.key) return 'ask';
            if (bill.total <= model.bill.budget) return null;
            say(tooDear(bill));
            return 'dear';
        },
        /** The bubble keeps a question under its name: every bill has its own. */
        id: () => `${BILL} ${now().key}`,
        sum: () => now().sum,
        question() {
            const bill = now(), { wood, rope, steel } = model.bill.costs, cents = Boolean(wood % 100 || rope % 100 || (model.site.level.steel && steel % 100));
            if (model.bill.told === bill.key) queueMicrotask(settle);
            return {
                text: `${TEXT.bill}\n${bill.sum}`, answers: [bill.answer], right: 0, key: `builder ${bill.solved}`, how: bill.how, typed: true,
                signs: cents ? [','] : [], // a comma to write with wherever cents can come up, so it tells nothing
                ...(wood === 100 && rope === 100 ? {} : { chapter: cents ? 'math:decimalTimes' : 'math:times' }), // the chapter of the exercise book a right bill counts for
            };
        },
        answered(right) {
            if (right) return;
            Object.assign(model.bill, { missed: true, told: now().key });
            sound('off');
        },
        settle,
    };
}
