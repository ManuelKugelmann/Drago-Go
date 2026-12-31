// Two more sentences for the irregular verbs of irregular.js, with the third form left out: one with have or has, and from class 9 on one in which something is done to somebody (is, was, be).
const ALSO = `go: Where has everybody ___?
    see: Have you ___ my glasses anywhere?
    eat: Nobody has ___ the last biscuit yet.
    come: Spring has ___ at last.
    take: She has ___ hundreds of photos.
    give: Have they ___ you a ticket?
    write: He has ___ three books so far.
    run: The dog has ___ away again.
    swim: Have you ever ___ with dolphins?
    buy: I haven’t ___ her a present yet.
    make: Have you ___ your bed yet?
    have: Have you ___ breakfast yet?
    do: We haven’t ___ anything wrong.
    say: Nobody has ___ a word so far.
    know: They have ___ each other since 2015.
    find: Has he ___ his glasses yet?
    think: She has ___ of a better idea.
    sing: Have you ever ___ in a choir?
    drink: The baby has ___ all her milk.
    fly: The bird has ___ out of its cage.
    sleep: I haven’t ___ well this week.
    tell: Have you ___ your parents yet?
    meet: We have never ___ before.
    leave: Someone has ___ a bag on the bus.
    bring: Have you ___ your swimming things?
    teach: Grandpa has ___ me to play chess.
    speak: Have you ___ to her today?
    break: Who has ___ my new cup?
    drive: He has never ___ a lorry.
    sit: Has anyone ever ___ in this chair?
    stand: The castle has ___ here since 1350.
    catch: Have they ___ the thief yet?
    fall: The temperature has ___ to zero.
    wear: She has ___ glasses since June.
    feel: Have you ever ___ so happy?
    begin: Has the match ___ yet?
    build: The birds have ___ a nest.
    choose: We haven’t ___ a name for him yet.
    draw: Who has ___ on the wall?
    forget: Have you ___ your password?
    grow: The tree has ___ very tall.
    keep: I have ___ all your letters.
    lose: Our team hasn’t ___ a game this year.
    ride: I have never ___ a camel.
    send: Has she ___ you the photos?
    spend: He has ___ all day in bed.
    throw: Who has ___ this in the bin?
    win: Has your team ever ___ a cup?
    understand: I have never ___ this game.
    hold: Have you ever ___ a baby?
    sell: They haven’t ___ all the tickets yet.
    get: He has ___ much better at maths.
    read: She hasn’t ___ my message yet.
    put: I have ___ the milk in the fridge.
    cut: Dad has ___ the grass.
    hit: A storm has ___ the coast.
    hurt: Has he ___ himself?
    let: Someone has ___ the dog out.
    pay: I have already ___ for the tickets.
    hear: We have never ___ this song.
    become: The two have ___ good friends.
    hide: The cat has ___ under the sofa.
    ring: Has the bell ___ yet?
    lend: Have you ___ her your umbrella?
    wake: Have you ___ your brother yet?
    steal: A fox has ___ one of the hens.
    shake: They have ___ hands.
    bite: Has your dog ever ___ anyone?
    feed: I have already ___ the rabbits.
    fight: She has always ___ for her ideas.
    stick: I have ___ the photos in my album.
    blow: He has ___ out all the candles.
    mean: It has always ___ a lot to me.
    lay: The hen has ___ an egg.
    rise: Prices have ___ again.
    tear: Who has ___ this page out?
    freeze: The pipes have ___ again.
    lead: This has ___ to many problems.
    swing: The gate has ___ shut behind us.
    dig: They have ___ a tunnel.
    deal: We have ___ with worse problems.
    forgive: I have never ___ him for that.
    swear: I have ___ to tell the truth.
    flee: The mouse has ___ into its hole.
    seek: She has ___ advice from a doctor.
    spread: The fire has ___ to the roof.
    overcome: We have ___ every problem so far.
    withdraw: The club has ___ from the league.
    mislead: The map has ___ us.
    undergo: She has ___ an operation.
    arise: Some questions have ___ since then.
    foresee: Nobody could have ___ this problem.
    withstand: The wall has ___ many floods.`;

// Not every verb has one.
const DONE = `see: He was last ___ at the station.
    eat: The whole cake was ___ in a minute.
    take: This photo was ___ in 1990.
    give: We were ___ a warm welcome.
    write: This poem was ___ by a child.
    buy: The house was ___ last year.
    make: Cheese is ___ from milk.
    do: It must be ___ by Friday.
    say: It is ___ that he was very rich.
    know: The castle is ___ for its garden.
    find: The keys were ___ in the snow.
    sing: The song was ___ by the whole school.
    drink: Green tea is ___ all over the world.
    tell: We were ___ to wait outside.
    leave: The door was ___ open all night.
    bring: Breakfast was ___ to our room.
    teach: Music is ___ by Mrs Brown.
    speak: English is ___ here.
    break: Two windows were ___ in the storm.
    drive: The bus is ___ by my uncle.
    catch: The thief was ___ the same night.
    wear: Helmets must be ___ here.
    build: The tower was ___ in 1750.
    choose: Our team was ___ for the final.
    draw: This map was ___ by hand.
    forget: This day will never be ___.
    grow: Rice is ___ in warm countries.
    keep: Milk should be ___ in the fridge.
    lose: Nothing was ___ in the fire.
    send: The letter was ___ to the wrong address.
    spend: Too much money was ___ on it.
    throw: Nothing must be ___ out of the window.
    win: The match was ___ by our team.
    understand: Her words were ___ by everyone.
    hold: The party was ___ in the garden.
    sell: All the tickets were ___ in an hour.
    read: The story was ___ aloud in class.
    put: The poster was ___ on the wall.
    cut: The bread was ___ into thin slices.
    hit: The tree was ___ by lightning.
    hurt: I was ___ by a falling branch.
    pay: We are ___ on Fridays.
    hear: A loud noise was ___ in the night.
    hide: The treasure was ___ in a cave.
    wake: I was ___ by the birds.
    steal: My bike was ___ last night.
    bite: He was ___ by a dog.
    feed: The animals are ___ twice a day.
    blow: My hat was ___ into the lake.
    lay: The first stone was ___ in 1820.
    tear: The page was ___ in two.
    freeze: The fish is ___ on the ship.
    lead: The group was ___ by a guide.
    dig: The hole was ___ by a fox.
    overcome: Every problem can be ___.
    withdraw: The offer was ___ a day later.
    mislead: We were ___ by the ad.
    foresee: This could not be ___.`;

const byVerb = (rows) => new Map(rows.split('\n').map((row) => row.trim().split(': ')));
export const ALSO_OF = byVerb(ALSO), DONE_OF = byVerb(DONE);
