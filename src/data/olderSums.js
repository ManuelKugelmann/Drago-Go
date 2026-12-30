// What the classes from 7 on reckon at the well, the stove, the station and the market's till, where the lists of the younger ones end (data/well.js, cooking.js, station.js, prices.js). LehrplanPLUS Bayern, Gymnasium, Mathematik 7 to 13.
// A row: from: grade; chapter: of the exercise book; draw: what its numbers are drawn from; fits: whether they go together; text, right; how: its steps, the last one ends with the answer and is shown as the solution (src/tasks/drawn.js).
// Prices are in cents. between: what stands before and after the number that is written; money: it is a price; ticket: the two lines on the ticket where the answer is no price.
import { range } from './workRanges.js';
import { MOST_LAID } from './cooking.js';

const NB = '\u00a0';
const laid = (many) => Number.isInteger(many) && many > 1 && many <= MOST_LAID; // so much can be laid down or drawn up, piece by piece
const near = (number) => Math.round(number * 1000) / 1000; // 0,1 + 0,2 is 0,3
/** Round vessels that hold very nearly whole litres: [cm across, cm high, litres] */
const POTS = [[20, 16, 5], [20, 13, 4], [22, 16, 6], [18, 16, 4], [24, 11, 5], [24, 22, 10]], BUCKETS = [[20, 32, 10], [24, 22, 10], [22, 32, 12], [28, 26, 16], [24, 18, 8], [20, 38, 12]];
const holds = ([across, high, litres], say) => `π · ${across / 2}² · ${high} ≈ ${say(Math.round(Math.PI * (across / 2) ** 2 * high))}${NB}cm³, rund ${litres}${NB}Liter`;

export const OLDER = {
    // beds: so many are thirsty; the answer: buckets
    well: [
        { from: 7, chapter: 'math:percent', draw: { need: [8, 12, 16, 18, 20, 24, 32, 36], all: [[10, 20], [10, 10], [12, 25], [20, 10], [15, 20]] }, fits: ({ beds, need, all: [bucket, lost] }) => laid(near((beds * need) / (bucket * (1 - lost / 100)))),
            text: ({ beds, need, all: [bucket, lost] }) => `${beds === 1 ? 'Es' : 'Jedes'} braucht ${need} Liter. Ein Eimer fasst ${bucket} Liter, ${lost}${NB}% schwappen unterwegs heraus.`,
            right: ({ beds, need, all: [bucket, lost] }) => near((beds * need) / (bucket * (1 - lost / 100))),
            how: ({ beds, need, all: [bucket, lost] }) => { const left = near(bucket * (1 - lost / 100)); return [`${100 - lost}${NB}% von ${bucket} sind ${left} Liter`, `${beds === 1 ? '' : `${beds} · ${need} = ${beds * need}, `}${beds * need} : ${left} = ${near((beds * need) / left)}`]; } },
        { from: 8, chapter: 'math:ruleOfThree', draw: { many: range(4, 12), small: [5, 6, 8, 9, 10], large: [10, 12, 15, 16, 18, 20] }, fits: ({ many, small, large }) => laid((many * small) / large) && small < large,
            text: ({ many, small, large }) => `Sonst sind es ${many} Eimer zu je ${small} Litern. Heute nehmen wir große zu je ${large} Litern.`,
            right: ({ many, small, large }) => (many * small) / large, how: ({ many, small, large }) => [`${many} · ${small} = ${many * small} Liter`, `${many * small} : ${large} = ${(many * small) / large}`] },
        { from: 9, chapter: 'math:similar', draw: { need: [12, 16, 20, 24, 27, 32, 36, 48, 54], small: [1, 2, 3], times: [2, 3] }, fits: ({ beds, need, small, times }) => small * times ** 3 <= 27 && laid((beds * need) / (small * times ** 3)),
            text: ({ beds, need, small, times }) => `${beds === 1 ? 'Es' : 'Jedes'} braucht ${need} Liter. Kleine Eimer: ${small} Liter, unsere sind ${times === 2 ? 'doppelt' : 'dreimal'} so breit, tief und hoch.`,
            right: ({ beds, need, small, times }) => (beds * need) / (small * times ** 3), how: ({ beds, need, small, times }) => { const large = small * times ** 3; return [`${small} · ${times}³ = ${large} Liter`, `${beds === 1 ? '' : `${beds} · ${need} = ${beds * need}, `}${beds * need} : ${large} = ${(beds * need) / large}`]; } },
        { from: 10, chapter: 'math:solids', draw: { need: [10, 12, 15, 16, 20, 24, 30], bucket: BUCKETS }, fits: ({ beds, need, bucket }) => laid((beds * need) / bucket[2]),
            text: ({ beds, need, bucket: [across, high] }) => `${beds === 1 ? 'Es' : 'Jedes'} braucht ${need} Liter. Ein Eimer ist innen ${across} cm breit und ${high} cm hoch.`,
            right: ({ beds, need, bucket }) => (beds * need) / bucket[2], how: ({ beds, need, bucket }, say) => [holds(bucket, say), `${beds === 1 ? '' : `${beds} · ${need} = ${beds * need}, `}${beds * need} : ${bucket[2]} = ${(beds * need) / bucket[2]}`] },
    ],
    // the answer: logs
    fire: [
        { from: 7, chapter: 'math:percent', draw: { burns: [10, 12, 15, 16, 20, 24, 25, 30], less: [10, 20, 25, 50], soup: range(30, 120, 6) }, fits: ({ burns, less, soup }) => { const left = near(burns * (1 - less / 100)); return Number.isInteger(left) && laid(soup / left); },
            text: ({ burns, less, soup }) => `Ein Scheit brennt sonst ${burns} Minuten, unsere dünnen ${less}${NB}% kürzer. Die Suppe kocht ${soup} Minuten.`,
            right: ({ burns, less, soup }) => soup / near(burns * (1 - less / 100)), how: ({ burns, less, soup }) => { const left = near(burns * (1 - less / 100)); return [`${100 - less}${NB}% von ${burns} sind ${left}`, `${soup} : ${left} = ${soup / left}`]; } },
        { from: 8, chapter: 'math:ruleOfThree', draw: { litres: [2, 3, 4, 5], warmer: [20, 40], times: [1, 2, 3], cold: [20] }, fits: ({ warmer, times, cold }) => laid(((100 - cold) / warmer) * times),
            text: ({ litres, warmer, times, cold }) => `Ein Scheit macht ${litres} Liter Wasser um ${warmer} Grad wärmer. ${litres * times} Liter sollen von ${cold} auf 100 Grad.`,
            right: ({ warmer, times, cold }) => ((100 - cold) / warmer) * times,
            how: ({ litres, warmer, times, cold }) => [`100 − ${cold} = ${100 - cold}, ${100 - cold} : ${warmer} = ${(100 - cold) / warmer}`, ...(times > 1 ? [`${litres * times} : ${litres} = ${times}, ${times} · ${(100 - cold) / warmer} = ${((100 - cold) / warmer) * times}`] : [])] },
        { from: 10, chapter: 'math:growth', draw: { all: [[1, 2], [1, 3], [2, 2], [3, 2]] }, text: ({ all: [left, hours] }) => `Jede Stunde verbrennt die Hälfte vom Holz. Nach ${hours} Stunden ${left === 1 ? 'soll noch 1 Scheit' : `sollen noch ${left} Scheite`} da sein.`,
            right: ({ all: [left, hours] }) => left * 2 ** hours, how: ({ all: [left, hours] }) => [`${left} · 2${hours === 2 ? '²' : '³'} = ${left * 2 ** hours}`] },
    ],
    // guests: so many eat; the answer: jugs of water
    water: [
        { from: 7, chapter: 'math:percentTurned', draw: { each: [0.4, 0.6, 0.8, 1.2], lost: [20, 25, 40, 50], jug: [0.2, 0.25, 0.5] }, fits: ({ guests, each, lost, jug }) => { const all = near((guests * each) / (1 - lost / 100)); return Number.isInteger(near(all * 10)) && laid(near(all / jug)); },
            text: ({ guests, each, lost, jug }, say) => `${guests === 1 ? `Ein Drache isst ${say(each)} Liter.` : `Wir sind ${guests} Drachen, jeder isst ${say(each)} Liter.`} ${lost}${NB}% vom Wasser verdampfen, ein Krug fasst ${say(jug)} Liter.`,
            right: ({ guests, each, lost, jug }) => near(guests * each / (1 - lost / 100) / jug),
            how: ({ guests, each, lost, jug }, say) => { const eaten = near(guests * each), all = near(eaten / (1 - lost / 100)); return [...(guests === 1 ? [] : [`${guests} · ${say(each)} = ${say(eaten)}`]), `${100 - lost}${NB}% sind ${say(eaten)}, alles ist ${say(all)}`, `${say(all)} : ${say(jug)} = ${near(all / jug)}`]; } },
        { from: 7, chapter: 'math:ruleOfThree', draw: { broth: [1, 2, 3], water: [2, 3, 4, 5], times: [2, 3, 4] }, fits: ({ broth, water, times }) => broth < water && laid(water * times) && !(broth === 2 && water === 4),
            text: ({ broth, water, times }) => `Auf ${broth === 1 ? '1 Krug' : `${broth} Krüge`} Brühe kommen ${water} Krüge Wasser. Zusammen sollen es ${(broth + water) * times} Krüge sein.`,
            right: ({ water, times }) => water * times, how: ({ broth, water, times }) => [`${broth} + ${water} = ${broth + water}, ${(broth + water) * times} : ${broth + water} = ${times}`, `${times} · ${water} = ${times * water}`] },
        { from: 9, chapter: 'math:similar', draw: { small: [0.5, 1, 2], times: [2, 3], jug: [0.5, 1, 2, 3] }, fits: ({ small, times, jug }) => laid((small * times ** 3) / jug) && small * times ** 3 <= 16,
            text: ({ small, times, jug }, say) => `Ein Topf fasst ${say(small)} Liter, unserer ist ${times === 2 ? 'doppelt' : 'dreimal'} so breit, tief und hoch. Ein Krug fasst ${say(jug)} Liter.`,
            right: ({ small, times, jug }) => (small * times ** 3) / jug, how: ({ small, times, jug }, say) => [`${say(small)} · ${times}³ = ${say(small * times ** 3)} Liter`, `${say(small * times ** 3)} : ${say(jug)} = ${(small * times ** 3) / jug}`] },
        { from: 10, chapter: 'math:solids', draw: { pot: POTS, jug: [0.5, 1, 2] }, fits: ({ pot, jug }) => laid(pot[2] / jug),
            text: ({ pot: [across, high], jug }, say) => `Der Topf ist innen ${across} cm breit. Das Wasser soll ${high} cm hoch stehen, ein Krug fasst ${say(jug)} Liter.`,
            right: ({ pot, jug }) => pot[2] / jug, how: ({ pot, jug }, say) => [holds(pot, say), `${pot[2]} : ${say(jug)} = ${pot[2] / jug}`] },
    ],
    ticket: [
        { from: 7, chapter: 'math:percentTurned', money: true, draw: { was: range(400, 3000, 100), off: [10, 20, 25, 40, 50] }, fits: ({ was, off }) => (was * off) % 5000 === 0, text: ({ was, off }, say, euros) => `Heute ist eine Karte ${off}${NB}% billiger und kostet ${euros((was * (100 - off)) / 100)}. Was kostet sie sonst?`,
            right: ({ was }) => was, how: ({ was, off }, say, euros) => { const now = (was * (100 - off)) / 100; return [`${100 - off}${NB}% sind ${euros(now)}`, `${euros(now)} : ${say((100 - off) / 100)} = ${euros(was)}`]; } },
        { from: 7, draw: { one: range(150, 450, 50), week: range(900, 2500, 100) }, fits: ({ one, week }) => week % one !== 0 && week / one > 3 && week / one < 9, between: ['', `${NB}Fahrten`], ticket: ({ week }, euros) => ['Wochenkarte', euros(week)],
            text: ({ one, week }, say, euros) => `Eine Fahrt kostet ${euros(one)}. Ab wie vielen Fahrten lohnt sich die Wochenkarte für ${euros(week)}?`,
            right: ({ one, week }) => Math.ceil(week / one), how: ({ one, week }, say, euros) => { const most = Math.ceil(week / one); return [[most - 1, most].map((many) => `${many} · ${euros(one)} = ${euros(many * one)}`).join(', '), `Ab ${most} Fahrten`]; } },
        { from: 8, chapter: 'math:lineCross', draw: { card: range(10, 40, 5), less: range(2, 6), saves: range(1, 5) }, fits: ({ card, saves }) => card % saves === 0 && card / saves > 3 && card / saves < 21, between: [`Nach${NB}`, `${NB}Fahrten`], ticket: ({ card }) => ['Sparkarte', `${card}${NB}€`],
            text: ({ card, less, saves }) => `Mit Sparkarte: ${card}${NB}€ und ${less}${NB}€ je Fahrt. Ohne: ${less + saves}${NB}€ je Fahrt. Wann ist beides gleich teuer?`,
            right: ({ card, saves }) => card / saves, how: ({ card, less, saves }) => [`${less + saves}x = ${card} + ${less}x`, ...(saves > 1 ? [`${saves}x = ${card}`] : []), `x = ${card / saves}`] },
        { from: 9, money: true, draw: { full: [400, 500, 600, 800, 1000], half: [10, 20, 25, 30, 40, 50] }, fits: ({ full, half }) => (full * half) % 1000 === 0, text: ({ full, half }, say, euros) => `${100 - half} Karten kosten je ${euros(full)}, ${half} nur die Hälfte. Was kostet eine Karte im Mittel?`,
            right: ({ full, half }) => full - (full * half) / 200, how: ({ full, half }, say, euros) => [`${100 - half} · ${euros(full)} + ${half} · ${euros(full / 2)} = ${euros(100 * full - (full * half) / 2)}`, `${euros(100 * full - (full * half) / 2)} : 100 = ${euros(full - (full * half) / 200)}`] },
        { from: 10, chapter: 'math:growth', money: true, draw: { now: [500, 1000, 2000, 3000], more: [10, 20], years: [2, 3] }, fits: ({ now, more, years }) => Number.isInteger(near(now * (1 + more / 100) ** years)), text: ({ now, more, years }, say, euros) => `Eine Karte kostet ${euros(now)} und wird jedes Jahr ${more}${NB}% teurer. Was kostet sie in ${years} Jahren?`,
            right: ({ now, more, years }) => near(now * (1 + more / 100) ** years), how: ({ now, more, years }, say, euros) => [`${euros(now)} · ${say(1 + more / 100)}${years === 2 ? '²' : '³'} = ${euros(near(now * (1 + more / 100) ** years))}`] },
    ],
    // good: what the stall deals in (data/market.js)
    till: [
        { from: 7, chapter: 'math:percentTurned', money: true, draw: { was: range(400, 3000, 100), off: [10, 20, 25, 40, 50] }, fits: ({ was, off }) => (was * off) % 5000 === 0, text: ({ good, was, off }, say, euros) => `${good.loose} für ${euros((was * (100 - off)) / 100)}, das ist ${off}${NB}% billiger. Was kostet das sonst?`,
            right: ({ was }) => was, how: ({ was, off }, say, euros) => { const now = (was * (100 - off)) / 100; return [`${100 - off}${NB}% sind ${euros(now)}`, `${euros(now)} : ${say((100 - off) / 100)} = ${euros(was)}`]; } },
        { from: 7, chapter: 'math:equation', money: true, draw: { many: range(2, 5), one: range(2, 9), more: range(1, 5) }, text: ({ good, many, one, more }) => `${many} ${good.pack[1]} ${good.loose} und ${more}${NB}€ Pfand: ${many * one + more}${NB}€. Was kostet 1 ${good.pack[0]}?`,
            right: ({ one }) => one * 100, how: ({ many, one, more }) => [`${many}x + ${more} = ${many * one + more}`, `${many}x = ${many * one}`, `x = ${one}${NB}€`] },
        { from: 7, chapter: 'math:percent', money: true, draw: { net: range(300, 2500, 100), tax: [7, 19] }, fits: ({ good, tax }) => (tax === 19) === Boolean(good.material), text: ({ good, net, tax }, say, euros) => `${good.loose} für ${euros(net)}, dazu ${tax}${NB}% Steuer. Was kostet das zusammen?`,
            right: ({ net, tax }) => near(net * (1 + tax / 100)), how: ({ net, tax }, say, euros) => [`${tax}${NB}% von ${euros(net)} sind ${euros(near((net * tax) / 100))}`, `${euros(net)} + ${euros(near((net * tax) / 100))} = ${euros(near(net * (1 + tax / 100)))}`] },
        { from: 8, chapter: 'math:equationPair', money: true, draw: { few: [1, 2], more: [1, 2, 3], other: [1, 2, 3], one: range(2, 9), two: range(2, 9) }, fits: ({ one, two }) => one !== two,
            text: ({ few, more, other, one, two }) => { const jugs = (many) => `${many}${NB}${many === 1 ? 'Krug' : 'Krüge'}`, rest = `${other}${NB}${other === 1 ? 'Korb' : 'Körbe'}`; return `${jugs(few + more)}, ${rest}: ${(few + more) * one + other * two}${NB}€. ${jugs(few)}, ${rest}: ${few * one + other * two}${NB}€. Was kostet 1 Krug?`; },
            right: ({ one }) => one * 100, how: ({ few, more, other, one, two }) => [`Der Unterschied: ${more === 1 ? '1 Krug' : `${more} Krüge`} für ${(few + more) * one + other * two} − ${few * one + other * two} = ${more * one}${NB}€`, `${more * one} : ${more} = ${one}${NB}€`] },
        { from: 9, money: true, draw: { was: range(1000, 5000, 500), first: [10, 20, 25, 50], then: [10, 20] }, fits: ({ was, first, then }) => Number.isInteger(near(was * (1 - first / 100) * (1 - then / 100))), text: ({ good, was, first, then }, say, euros) => `${good.loose} für ${euros(was)}: erst ${first}${NB}%, dann noch ${then}${NB}% billiger. Neuer Preis?`,
            right: ({ was, first, then }) => near(was * (1 - first / 100) * (1 - then / 100)), how: ({ was, first, then }, say, euros) => [`${euros(was)} · ${say(near(1 - first / 100))} = ${euros(near(was * (1 - first / 100)))}`, `${euros(near(was * (1 - first / 100)))} · ${say(near(1 - then / 100))} = ${euros(near(was * (1 - first / 100) * (1 - then / 100)))}`] },
        { from: 10, chapter: 'math:growth', money: true, draw: { has: [10000, 20000, 30000, 50000], more: [1, 2, 3, 4], years: [2, 3] }, fits: ({ has, more, years }) => Number.isInteger(near(has * (1 + more / 100) ** years)), text: ({ has, more, years }, say, euros) => `${euros(has)} auf der Bank, ${more}${NB}% Zinsen im Jahr. Wie viel ist es nach ${years} Jahren?`,
            right: ({ has, more, years }) => near(has * (1 + more / 100) ** years), how: ({ has, more, years }, say, euros) => [`${euros(has)} · ${say(near(1 + more / 100))}${years === 2 ? '²' : '³'} = ${euros(near(has * (1 + more / 100) ** years))}`] },
        { from: 12, chapter: 'math:expectedValue', money: true, draw: { price: [200, 400, 500, 600, 800, 1000], all: [5, 10, 20] }, text: ({ price, all }, say, euros) => `1 von ${all} Krügen ist umsonst, die anderen kosten je ${euros(price)}. Und im Mittel?`,
            right: ({ price, all }) => price - price / all, how: ({ price, all }, say, euros) => [`${all - 1} · ${euros(price)} = ${euros((all - 1) * price)}`, `${euros((all - 1) * price)} : ${all} = ${euros(price - price / all)}`] },
    ],
    embers: [
        { from: 7, chapter: 'math:ruleOfThree', between: ['', `${NB}km`], draw: { minutes: [5, 6, 10, 12, 15, 20], far: range(8, 40) }, fits: ({ minutes, far }) => far * (60 / minutes) >= 60 && far * (60 / minutes) <= 240, text: ({ minutes, far }) => `Der Zug schafft ${far}${NB}km in ${minutes} Minuten. Wie viele Kilometer sind das in 1 Stunde?`,
            right: ({ minutes, far }) => (60 / minutes) * far, how: ({ minutes, far }) => [`60 : ${minutes} = ${60 / minutes}`, `${60 / minutes} · ${far} = ${(60 / minutes) * far}`] },
        { from: 7, chapter: 'math:percent', between: ['', `${NB}Funken`], draw: { all: range(40, 400, 20), gone: range(15, 85, 5) }, fits: ({ all, gone }) => (all * gone) % 100 === 0, text: ({ all, gone }) => `Von ${all} Funken sind ${gone}${NB}% verbraucht. Wie viele sind noch da?`,
            right: ({ all, gone }) => all - (all * gone) / 100, how: ({ all, gone }) => [`${gone}${NB}% von ${all} sind ${(all * gone) / 100}`, `${all} − ${(all * gone) / 100} = ${all - (all * gone) / 100}`] },
        { from: 8, chapter: 'math:ruleOfThree', between: [`Nach${NB}`, `${NB}Minuten`], draw: { one: range(60, 160, 10), two: range(60, 90, 10), apart: range(20, 90, 10) }, fits: ({ one, two, apart }) => one > two && Number.isInteger((apart * 60) / (one + two)) && [60, 30, 20, 15, 12, 10].includes((apart * 60) / (one + two)),
            text: ({ one, two, apart }) => `Zwei Züge, ${apart}${NB}km auseinander, fahren sich entgegen: ${one} und ${two}${NB}km/h. Wann treffen sie sich?`,
            right: ({ one, two, apart }) => (apart * 60) / (one + two), how: ({ one, two, apart }) => [`Zusammen schaffen sie ${one + two}${NB}km in 60 Minuten`, `${apart} : ${one + two} · 60 = ${(apart * 60) / (one + two)}`] },
        { from: 9, chapter: 'math:quadraticValue', between: ['', `${NB}m`], draw: { all: [[60, 120], [40, 80], [50, 100], [40, 120], [60, 180], [50, 150], [80, 160]], way: range(60, 380, 10) }, fits: ({ all: [slow], way }) => { const speed = slow / 3.6; return way >= speed ** 2 / 2 && way <= speed ** 2 / 1.3; }, text: ({ all: [slow, fast], way }) => `Der Bremsweg wächst im Quadrat zum Tempo: ${way}${NB}m bei ${slow}${NB}km/h. Und bei ${fast}${NB}km/h?`,
            right: ({ all: [slow, fast], way }) => (fast / slow) ** 2 * way, how: ({ all: [slow, fast], way }, say) => [`${fast} : ${slow} = ${fast / slow}, ${fast / slow}² = ${(fast / slow) ** 2}`, `${(fast / slow) ** 2} · ${way} = ${say((fast / slow) ** 2 * way)}`] },
        { from: 10, chapter: 'math:growth', between: ['', `${NB}Funken`], draw: { start: [80, 160, 240, 400, 480, 640, 800], hours: [2, 3, 4] }, text: ({ start, hours }) => `${start} Funken, und jede Stunde geht die Hälfte aus. Wie viele leuchten noch nach ${hours} Stunden?`,
            right: ({ start, hours }) => start / 2 ** hours, how: ({ start, hours }) => [`${start} · 0,5${'²³⁴'[hours - 2]} = ${start / 2 ** hours}`] },
        { from: 11, chapter: 'math:derivative', between: ['', `${NB}m/s`], draw: { half: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5], time: [5, 10, 15, 20, 30] }, fits: ({ half, time }) => near(2 * half * time) <= 40 && Number.isInteger(near(2 * half * time)), text: ({ half, time }, say) => `Weg des Zugs: s(t) = ${say(half)}t² in Metern. Wie schnell ist er nach ${time} Sekunden?`,
            right: ({ half, time }) => near(2 * half * time), how: ({ half, time }, say) => [`s′(t) = ${half === 0.5 ? '' : say(2 * half)}t`, `s′(${time}) = ${near(2 * half * time)}`] },
        { from: 13, chapter: 'math:integral', between: ['', `${NB}m`], draw: { grows: [0.2, 0.4, 0.6, 0.8, 1], time: [5, 10, 20, 30] }, fits: ({ grows, time }) => Number.isInteger(near((grows / 2) * time ** 2)), text: ({ grows, time }, say) => `Tempo des Zugs: v(t) = ${grows === 1 ? '' : say(grows)}t in m/s. Wie weit kommt er in den ersten ${time} Sekunden?`,
            right: ({ grows, time }) => near((grows / 2) * time ** 2), how: ({ grows, time }, say) => [`Stammfunktion: ${say(grows / 2)}t²`, `${say(grows / 2)} · ${time}² = ${near((grows / 2) * time ** 2)}`] },
    ],
};
