// Each irregular verb of irregular.js in a sentence that says when it was: the simple past belongs into the gap, and the time in it (yesterday, last week, ago) rules the other forms out.
const TOLD = `go: We ___ to the zoo last Sunday.
    see: I ___ a fox in our garden last night.
    eat: We ___ pizza at the party yesterday.
    come: Grandma ___ to visit us last week.
    take: I ___ the bus to school yesterday.
    give: He ___ me his old bike last year.
    write: I ___ a postcard to Tom last summer.
    run: We ___ home in the rain yesterday.
    swim: We ___ in the lake last weekend.
    buy: Dad ___ a new tent last week.
    make: I ___ pancakes for everyone yesterday.
    have: We ___ a lot of fun last night.
    do: She ___ her homework an hour ago.
    say: He ___ hello to me yesterday.
    know: We ___ nobody in this town last year.
    find: I ___ a ring on the beach yesterday.
    think: I ___ about you last night.
    sing: The choir ___ three songs last night.
    drink: I ___ two glasses of milk yesterday.
    fly: We ___ to Rome last summer.
    sleep: I ___ in a tent last night.
    tell: Grandpa ___ us a funny story yesterday.
    meet: I ___ my best friend three years ago.
    leave: The train ___ ten minutes ago.
    bring: Ben ___ his dog to school yesterday.
    teach: My uncle ___ me chess last winter.
    speak: I ___ to my teacher yesterday.
    break: Tim ___ his arm two weeks ago.
    drive: Mum ___ us to the airport last night.
    sit: We ___ by the fire last night.
    stand: I ___ in the rain for an hour yesterday.
    catch: Grandpa ___ a big fish last Saturday.
    fall: Lucy ___ off her horse yesterday.
    wear: She ___ a red dress last night.
    feel: I ___ very tired last night.
    begin: The film ___ twenty minutes ago.
    build: We ___ a tree house last summer.
    choose: We ___ a name for the puppy yesterday.
    draw: I ___ a picture of my cat yesterday.
    forget: I ___ my umbrella yesterday.
    grow: We ___ our own tomatoes last year.
    keep: She ___ a diary when she was ten.
    lose: I ___ my keys two days ago.
    ride: We ___ our bikes to the lake yesterday.
    send: I ___ you an email three days ago.
    spend: We ___ a week in Scotland last year.
    throw: He ___ the ball over the fence yesterday.
    win: Our team ___ the match last Friday.
    understand: I ___ nothing in the lesson yesterday.
    hold: I ___ a baby rabbit yesterday.
    sell: They ___ their old car last month.
    get: I ___ a letter from Canada yesterday.
    read: She ___ the whole book last night.
    put: I ___ the milk back an hour ago.
    cut: Dad ___ the grass yesterday.
    hit: The ball ___ the window yesterday.
    hurt: I ___ my knee in yesterday’s game.
    let: My parents ___ me stay up late last night.
    pay: We ___ ten pounds for it last week.
    hear: I ___ a strange noise last night.
    become: She ___ a doctor two years ago.
    hide: The cat ___ under my bed last night.
    ring: The phone ___ ten minutes ago.
    lend: Emma ___ me her guitar last week.
    wake: The storm ___ us up last night.
    steal: Somebody ___ her bike last week.
    shake: They ___ hands after the match yesterday.
    bite: A mosquito ___ me last night.
    feed: We ___ the ducks yesterday.
    fight: Two cats ___ in our garden last night.
    stick: I ___ a stamp on the letter yesterday.
    blow: The wind ___ my hat away yesterday.
    mean: Sorry, I ___ to call you last night.
    lay: The hens ___ ten eggs yesterday.
    rise: The river ___ by two metres last week.
    tear: I ___ my new jeans yesterday.
    freeze: The lake ___ over last winter.
    lead: Our guide ___ us to a cave last summer.
    swing: The door ___ open a minute ago.
    dig: The dog ___ a hole in the lawn yesterday.
    deal: We ___ with that problem last week.
    forgive: She ___ him years ago.
    swear: Last night he ___ to keep our secret.
    flee: The mouse ___ from the cat last night.
    seek: They ___ shelter from the rain yesterday.
    spread: The news ___ quickly yesterday.
    overcome: He ___ his fear of dogs last year.
    withdraw: They ___ their offer yesterday.
    mislead: The advert ___ many people last year.
    undergo: The city ___ big changes in the 1990s.
    arise: A new problem ___ last week.
    foresee: Nobody ___ last year’s crisis.
    withstand: The bridge ___ last week’s flood.`;

export const TOLD_OF = new Map(TOLD.split('\n').map((row) => row.trim().split(': ')));
