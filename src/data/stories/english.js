// English stories (all of them ours); the shape is told in german-primary.js. The questions are in English, too; in the lower grades they are short.
// LehrplanPLUS Bayern, Englisch: in 3/4 short, familiar texts with pictures, from 5 on longer ones, from 8 on factual texts, from 10 on opinions.
export const ENGLISH = [
    { id: 'pip', from: 3, to: 5, place: 'encounter-meadow', title: 'Pip and the Apple', pages: [
        { say: ['This is Pip.', 'Pip is a small green dragon with blue eyes.', 'He is not happy.', 'He is hungry.'], asks: [
            ['What colour is Pip?', 1, 'green', ['red', 'blue', 'yellow', 'black']],
            ['How does Pip feel?', 3, 'hungry', ['happy', 'tired', 'cold', 'thirsty']],
            ['Which sentence says that Pip is not big?', 1],
        ] },
        { say: ['There is an apple in the tree.', 'The apple is red.', 'But the tree is very tall.', 'Pip can’t fly.'], asks: [
            ['Where is the apple?', 0, 'in the tree', ['in the box', 'on the table', 'in the water', 'under the bed']],
            ['What can’t Pip do?', 3, 'fly', ['run', 'swim', 'sing', 'eat']],
            ['What is tall?', 2, 'the tree', ['the apple', 'Pip', 'the house', 'the bird']],
        ] },
        { say: ['A bird sits in the tree.', '“Can you help me, please?” asks Pip.', '“Yes, I can,” says the bird.', 'The bird pushes the apple.'], asks: [
            ['Where is the bird?', 0, 'in the tree', ['in the box', 'on the house', 'in the water', 'under the bed']],
            ['What does the bird push?', 3, 'the apple', ['Pip', 'the tree', 'a ball', 'a door']],
            ['Which sentence is a question?', 1],
        ] },
        { say: ['The apple falls down.', 'Pip cuts it into two parts.', 'One part is for Pip.', 'One part is for the bird.'], asks: [
            ['How many parts are there?', 1, 'two', ['one', 'three', 'four', 'ten']],
            ['Pip gets one part. Who gets the other part?', 3, 'the bird', ['Pip', 'the tree', 'the cat', 'nobody']],
            ['What is Pip like?', [2, 3], 'He is nice.', ['He is angry.', 'He is old.', 'He is scary.']],
        ] },
    ] },
    { id: 'rain-school', from: 3, to: 5, place: 'encounter-town', sky: ['rain', 'rain', 'rain', 'rain'], title: 'The Yellow Umbrella', pages: [
        { say: ['It is Monday morning.', 'It is raining.', 'Ella has got no hat, but she has got a yellow umbrella.', 'She goes to school.'], asks: [
            ['What day is it?', 0, 'Monday', ['morning', 'Sunday', 'Friday', 'Saturday']],
            ['What is the weather like?', 1, 'It is raining.', ['It is sunny.', 'It is snowing.', 'It is windy.']],
            ['What has Ella got?', 2, 'an umbrella', ['a bike', 'a hat', 'a dog', 'a book']],
        ] },
        { say: ['At the bus stop there is a little dragon.', 'He is wet and cold.', 'He has got no umbrella.', '“Come to school with me!” says Ella.'], asks: [
            ['Where is the dragon?', 0, 'at the bus stop', ['at school', 'on the bus', 'in the park', 'at home']],
            ['How does the dragon feel?', 1, 'cold', ['hot', 'hungry', 'happy', 'angry']],
            ['Which sentence says why he is wet?', 2],
        ] },
        { say: ['Now they walk together.', 'The dragon breathes a little fire.', 'It is warm under the umbrella.', 'The rain is cold, but Ella’s hands are not cold any more.'], asks: [
            ['Why is it warm?', 1, 'The dragon breathes fire.', ['The sun is shining.', 'Ella has got a jacket.', 'They are on the bus.']],
            ['What is not cold any more?', 3, 'Ella’s hands', ['Ella’s feet', 'the rain', 'the bus', 'the school']],
            ['Which sentence says that they are not alone?', 0],
        ] },
        { say: ['The teacher looks at the dragon.', '“Dragons can’t come to school,” she says.', 'Then she looks at the cold classroom.', '“But today he can stay.”'], asks: [
            ['Why can the dragon stay?', 2, 'The classroom is cold.', ['He is very clever.', 'The teacher is his mum.', 'It is his birthday.']],
            ['Who says that dragons can’t come?', 1, 'the teacher', ['Ella', 'the bus driver', 'the dragon', 'a boy']],
            ['When can the dragon stay?', 3, 'today', ['tomorrow', 'every day', 'on Sunday', 'never']],
        ] },
    ] },
    { id: 'lighthouse', from: 5, to: 7, place: 'story-lighthouse', at: 28, title: 'The Girl Who Fixed the Light', pages: [
        { say: ['Last summer, Maya visited her grandfather on a small island.', 'He looked after the old lighthouse there.', 'One evening he fell on the stairs and hurt his leg.', 'Outside, a storm was coming.'], asks: [
            ['Why was Maya on the island?', 0, 'She was visiting her grandfather.', ['She went to school there.', 'She worked there.', 'She was lost.', 'She wanted to buy a house near the beach.']],
            ['What happened to her grandfather?', 2, 'He hurt his leg.', ['He lost his keys.', 'He went fishing.', 'He fell asleep.', 'He missed the boat.']],
            ['What was his job?', 1, 'He looked after the lighthouse.', ['He was a doctor on the island.', 'He was a teacher.', 'He built boats for the village.']],
        ] },
        { say: ['“The light is out,” he said, “and there is a ship.”', 'Maya climbed a hundred and twenty steps with a torch between her teeth.', 'The big lamp was fine, but a cable was loose.', 'Her hands were shaking.'], asks: [
            ['Why was the light out?', 2, 'A cable was loose.', ['The lamp was broken.', 'It was daytime.', 'Somebody stole the lamp.', 'There was no storm.']],
            ['Where was the torch?', 1, 'between her teeth', ['in her hand', 'in her pocket', 'on her head', 'at home']],
            ['Which sentence shows that Maya was afraid?', 3],
        ] },
        { say: ['She remembered what she had learned at school: first turn off the power.', 'Then she put the cable back and turned the power on again.', 'For three seconds nothing happened.', 'Then the light swept over the black water.'], asks: [
            ['What did she do first?', 0, 'She turned off the power.', ['She called the ship.', 'She changed the lamp.', 'She ran down the stairs.', 'She turned on the power.']],
            ['How long did she wait?', 2, 'three seconds', ['three minutes', 'one hour', 'thirty seconds', 'not at all']],
            ['Which sentence tells us that it worked?', 3],
        ] },
        { say: ['The next morning a fisherman knocked on the door.', 'He had a basket of fish and a drawing from his son.', 'It showed a tall tower with a girl on top.', 'Maya still keeps it above her desk.'], asks: [
            ['Why did the fisherman come?', [1, 2], 'He wanted to say thank you.', ['He wanted to buy fish.', 'He was hungry.', 'He was lost.', 'He wanted to see the lamp.']],
            ['Who made the drawing?', 1, 'the fisherman’s son', ['Maya', 'the grandfather', 'the fisherman', 'a teacher']],
            ['Where is the drawing now?', 3, 'above Maya’s desk', ['in the lighthouse', 'on the ship', 'at school', 'in the basket']],
        ] },
    ] },
    { id: 'octopus', from: 6, to: 9, place: 'story-bay', title: 'Eight Arms, Nine Brains', pages: [
        { say: ['An octopus has eight arms, three hearts and blue blood.', 'It also has about 500 million nerve cells.', 'But most of them are not in its head.', 'They are in its arms, so every arm can almost think for itself.'], asks: [
            ['Where are most of the nerve cells?', [2, 3], 'in the arms', ['in the head', 'in the hearts', 'in the blood', 'in the skin']],
            ['How many hearts does an octopus have?', 0, 'three', ['one', 'two', 'eight', 'nine']],
            ['How many nerve cells does an octopus have?', 1, 'about 500 million', ['about 500', 'eight', 'about 5 million', 'nobody knows']],
        ] },
        { say: ['Octopuses are also masters of disguise.', 'They can change their colour in less than a second.', 'Strangely, scientists believe that most of them are colour-blind.', 'Nobody knows exactly how they still find the right colour.'], asks: [
            ['What is strange about their colours?', 2, 'They probably can’t see colours.', ['They only change at night.', 'They have only one colour.', 'They need many hours to change them.']],
            ['How fast can octopuses change colour?', 1, 'in less than a second', ['in about ten minutes', 'in an hour', 'in about half a day', 'very slowly']],
            ['Which sentence shows that there is still an open question?', 3],
        ] },
        { say: ['In aquariums, octopuses have surprised their keepers many times.', 'Some open jars from the inside, and some squirt water at people they don’t like.', 'In New Zealand, an octopus called Inky squeezed out of his tank one night.', 'He crossed the floor and disappeared down a pipe that led to the sea.'], asks: [
            ['What did Inky do?', [2, 3], 'He escaped to the sea.', ['He opened a jar.', 'He bit a keeper.', 'He changed his colour.', 'He slept in a pipe.']],
            ['What do some octopuses do to people they don’t like?', 1, 'They squirt water at them.', ['They bite them.', 'They hide from them.', 'They open jars for them.']],
            ['Where was Inky’s tank?', 2, 'in New Zealand', ['in Canada', 'in Ireland', 'in Japan', 'in a zoo in London']],
        ] },
        { say: ['Sadly, even clever octopuses don’t live long.', 'Most species reach an age of only one to three years.', 'A mother guards her eggs for weeks without eating, and dies soon after they hatch.', 'So every little octopus has to learn everything alone.'], asks: [
            ['Why do young octopuses have to learn alone?', 2, 'Their mother dies soon after they hatch.', ['Their mother leaves them to look for food.', 'They live in different seas.', 'They don’t like each other.']],
            ['How old do most octopuses get?', 1, 'one to three years', ['ten years', 'thirty years', 'a few weeks', 'one hundred years']],
            ['What does the mother not do while she guards the eggs?', 2, 'eat', ['sleep', 'move', 'breathe', 'watch']],
        ] },
    ] },
    { id: 'noise', from: 8, to: 13, place: 'encounter-forest', title: 'The Sound of Nothing', pages: [
        { say: ['When was the last time you heard nothing at all?', 'Not music, not traffic, not the hum of a fridge?', 'Acoustic ecologist Gordon Hempton has spent decades recording quiet places, and he says they are disappearing fast.', 'By silence he does not mean the absence of sound, but the absence of noise.'], asks: [
            ['How does Hempton understand silence?', 3, 'as freedom from man-made noise', ['as the complete absence of any sound', 'as a kind of music', 'as something dangerous']],
            ['What is happening to quiet places?', 2, 'There are fewer and fewer of them.', ['They are getting louder at night only.', 'They are protected everywhere.', 'More are being built.']],
            ['Why does the text begin with questions?', [0, 1], 'to make readers think of their own lives', ['to test the readers’ hearing', 'because the author does not know the answer', 'to introduce Hempton']],
        ] },
        { say: ['Noise is more than a nuisance.', 'Studies link constant traffic noise to poor sleep, stress and heart disease.', 'Birds in cities have begun to sing at a higher pitch, simply to be heard above the engines.', 'Whales, on the other hand, have nowhere to raise their voices: ship propellers drown out the very frequencies they use.'], asks: [
            ['How have city birds adapted?', 2, 'They sing higher.', ['They sing at a lower pitch.', 'They have stopped singing.', 'They have moved to the sea.']],
            ['What is the whales’ problem?', 3, 'Ship noise drowns out their calls.', ['They cannot sing.', 'They are afraid of birds.', 'They have nowhere to raise their young.']],
            ['Which sentence deals with human health?', 1],
        ] },
        { say: ['Not everybody agrees that quiet is good for us.', 'In a famous experiment, people were left alone in a room for fifteen minutes with nothing but their thoughts and a button.', 'Pressing it gave them a mild electric shock.', 'A surprising number of them pressed it rather than just sit and think.'], asks: [
            ['What does the experiment suggest?', [1, 2, 3], 'Many people find it hard to be alone with their thoughts.', ['Electric shocks are healthier than people used to think.', 'Silence makes most people sleepy after a few minutes.', 'People like pressing buttons at work.']],
            ['What is the function of this page?', 0, 'It gives another point of view.', ['It sums up the whole text in a few words.', 'It repeats the first page.', 'It explains how sound works.']],
            ['How long were the people alone?', 1, 'fifteen minutes', ['fifty minutes', 'one night', 'five hours']],
        ] },
        { say: ['Perhaps silence is like cold water: unpleasant for the first minute, then oddly refreshing.', 'You do not need a rainforest to try it.', 'Switch off one thing tonight and listen to what is left.', 'If it is only the fridge, you have at least met it properly.'], asks: [
            ['What does the comparison with cold water mean?', 0, 'You have to get used to silence.', ['Silence makes you feel cold.', 'Silence is found near rivers.', 'Silence is dangerous for swimmers.']],
            ['What tone does the ending have?', 3, 'humorous', ['angry', 'desperate', 'scientific']],
            ['Which sentence asks the reader to do something?', 2],
        ] },
    ] },
    { id: 'tent', from: 3, to: 5, place: 'base/view-garden', sky: ['dark', 'dark', 'dark', ''], title: 'The Tent in the Garden', pages: [
        { say: ['Tom and Mia are in the garden.', 'They have got a blue tent.', 'It is eight o’clock.', 'It is getting dark.'], asks: [
            ['Where are Tom and Mia?', 0, 'in the garden', ['at school', 'in the kitchen', 'at the beach', 'in the park']],
            ['What colour is the tent?', 1, 'blue', ['red', 'green', 'white', 'orange']],
            ['What time is it?', 2, 'eight o’clock', ['six o’clock', 'nine o’clock', 'ten o’clock', 'three o’clock']],
            ['Which sentence says that the night is coming?', 3],
        ] },
        { say: ['Tom hears a noise.', '“What is that?” he asks.', 'Two green eyes look into the tent.', 'Mia takes the torch.'], asks: [
            ['What does Tom hear?', 0, 'a noise', ['the torch', 'a song', 'a bell', 'a dog']],
            ['What does Mia take?', 3, 'the torch', ['the tent', 'a book', 'an apple', 'her shoes']],
            ['How many eyes are there?', 2, 'two', ['one', 'three', 'four', 'eight']],
            ['Which sentence is a question?', 1],
        ] },
        { say: ['It is a little dragon!', 'He is cold and hungry.', 'Mia gives him her blanket.', 'Tom gives him a sandwich.'], asks: [
            ['What is the dragon like?', 0, 'He is little.', ['He is big.', 'He is loud.', 'He is fast.']],
            ['What does Tom give the dragon?', 3, 'a sandwich', ['a blanket', 'an apple', 'some milk', 'a torch']],
            ['Why does Mia give him a blanket?', [1, 2], 'He is cold.', ['He is hungry.', 'He is angry.', 'He is green.', 'He is old.']],
        ] },
        { say: ['They all sleep in the tent.', 'In the morning the dragon is not there.', 'But there is a green stone on the blanket.', 'It is still warm.'], asks: [
            ['Where do they sleep?', 0, 'in the tent', ['in the house', 'under a tree', 'in the car', 'on the stone']],
            ['What is on the blanket?', 2, 'a stone', ['the dragon', 'an egg', 'a letter', 'a sandwich']],
            ['Which sentence says that something is not cold?', 3],
        ] },
    ] },
    { id: 'repair', from: 9, to: 13, place: 'encounter-town', title: 'The Right to Repair', pages: [
        { say: ['My grandmother’s toaster is older than my parents, and it still works.', 'It has been opened, cleaned and mended more often than anyone can remember.', 'Mine lasted two years and died the week after the guarantee ran out.', 'When I turned it over to find the screws, there were none.'], asks: [
            ['What do we learn about the grandmother’s toaster?', 1, 'It has been repaired many times.', ['It has never broken down.', 'It was very expensive.', 'It was a present from her parents.']],
            ['Why can’t the writer open the new toaster?', 3, 'It has no screws.', ['It is too hot.', 'The screws are too tight.', 'The guarantee forbids it.']],
            ['What does the comparison show?', [0, 1, 2], 'how products have changed', ['how toast is made', 'why old people are careful', 'which toaster to buy']],
        ] },
        { say: ['In 2009 a Dutch journalist, Martine Postma, opened the first Repair Café in Amsterdam.', 'Visitors brought broken lamps, jackets and radios, and volunteers mended them for free over a cup of coffee.', 'The idea spread, and today there are several thousand such cafés around the world.', 'Most people come for a repaired radio and stay for the conversation.'], asks: [
            ['Who mends the things?', 1, 'volunteers', ['journalists', 'shop owners', 'waiters']],
            ['What does the last sentence suggest?', 3, 'The cafés are also places to meet people.', ['The coffee is usually better than the repairs.', 'Most radios cannot be mended.', 'People have to wait too long.']],
            ['Which sentence shows that the idea was a success?', 2],
        ] },
        { say: ['Manufacturers have their reasons.', 'Glued parts make phones thinner and keep water out, and a battery changed at the kitchen table can catch fire.', 'They also admit, if you ask politely, that a customer who repairs is a customer who does not buy.', 'That is why several countries have passed laws that force companies to sell spare parts.'], asks: [
            ['Which advantage of glued phones is mentioned?', 1, 'They are better protected against water.', ['They are cheaper.', 'They are easier to open and repair.', 'They last many years longer than other phones.']],
            ['What are manufacturers worried about?', 2, 'selling less', ['rude customers', 'old kitchens', 'new cafés']],
            ['What do the new laws demand?', 3, 'Spare parts must be on sale.', ['Phones must be thicker.', 'Repairs must be free.', 'Old phones must be returned.']],
        ] },
        { say: ['Of course not everything deserves to be saved.', 'But mending something changes the way you look at it.', 'You find out how it works, who has opened it before you, and that it was made by somebody.', 'My toaster is in a drawer now, waiting for someone cleverer than me.'], asks: [
            ['What can you gain from mending things?', [1, 2], 'a better understanding of them', ['a lot of money in a short time', 'more space at home', 'a new guarantee from the shop']],
            ['Which sentence admits that some things are not worth mending?', 0],
            ['What does the last sentence tell us about the writer?', 3, 'The writer has not given up hope.', ['The writer has bought a new toaster.', 'The writer is a skilled mechanic.', 'The writer dislikes old things.']],
        ] },
    ] },
    { id: 'cold-egg', from: 3, to: 5, place: 'base/view-nests', title: 'The Cold Egg', pages: [
        { say: ['Sam is a dragon.', 'He has got a nest in a big cave.', 'There is an egg in the nest.', 'It is brown and white.'], asks: [
            ['Where is the nest?', 1, 'in a cave', ['in an egg', 'in a tree', 'in the garden', 'at school']],
            ['What is in the nest?', 2, 'an egg', ['a big cave', 'a cat', 'a ball', 'a bird']],
            ['Which sentence tells you the colours?', 3],
        ] },
        { say: ['It is cold today.', 'Sam’s hat is too small for the egg.', 'So he puts a blanket on the egg.', 'He sings a song.', 'But the egg is still cold.'], asks: [
            ['What does Sam put on the egg?', 2, 'a blanket', ['a hat', 'a stone', 'snow', 'a book']],
            ['What does Sam do?', 3, 'He sings.', ['He sleeps.', 'He eats.', 'He runs away.', 'He reads.']],
            ['Which sentence says that the egg is not warm?', 4],
        ] },
        { say: ['Sam has got an idea.', 'He sits down next to the egg.', 'His feet are cold, but his tummy is very warm.', 'Listen! Knock, knock!'], asks: [
            ['Where does Sam sit?', 1, 'next to the egg', ['behind the door', 'in the water', 'on a chair', 'under a tree']],
            ['What is warm?', 2, 'his tummy', ['his feet', 'the cave', 'his nose', 'the song']],
            ['Which sentence tells you about a sound?', 3],
        ] },
        { say: ['The brown and white egg breaks.', 'Two green eyes look at Sam.', '“Hello, little one,” he says.', '“Mum?” asks the baby dragon.'], asks: [
            ['What colour are the eyes?', 1, 'green', ['blue', 'brown', 'yellow', 'red']],
            ['Who says hello?', 2, 'Sam', ['the baby dragon', 'a friend', 'the egg', 'nobody']],
            ['What does the baby think?', 3, 'Sam is its mum.', ['Sam is hungry.', 'Sam is very old.', 'Sam is a bird.', 'Sam is its brother.']],
        ] },
    ] },
    { id: 'snow-dragon', from: 3, to: 5, place: 'encounter-ice', title: 'A Dragon in the Snow', pages: [
        { say: ['Look, it is snowing!', 'Tom puts on his boots and his red scarf.', 'But he can’t find his gloves.'], asks: [
            ['What is the weather like?', 0, 'It is snowing.', ['It is raining.', 'It is hot.', 'It is foggy.']],
            ['What can’t Tom find?', 2, 'his gloves', ['his boots', 'his scarf', 'his hat', 'his bag']],
            ['What is red?', 1, 'the scarf', ['the boots', 'the gloves', 'the snow', 'the door']],
        ] },
        { say: ['He goes to the hill behind his house.', 'His friend Amy is there with a sledge.', 'They go up and down again and again.', 'After ten rides they are tired.'], asks: [
            ['Where is the hill?', 0, 'behind the house', ['next to the school', 'in the park', 'behind the shop', 'in the forest']],
            ['Who has got a sledge?', 1, 'Amy', ['Tom', 'Tom’s mum', 'a dragon', 'nobody']],
            ['Which sentence tells you how they feel?', 3],
        ] },
        { say: ['Then they make a dragon out of snow.', 'It has got a long tail and wings.', 'Its eyes are two black stones.', '“It needs a horn,” says Tom.'], asks: [
            ['What do they make?', 0, 'a snow dragon', ['a horn', 'a snowman', 'a house', 'a snowball']],
            ['What are the eyes?', 2, 'stones', ['snow', 'carrots', 'apples', 'buttons']],
            ['Which sentence says that something is missing?', 3],
        ] },
        { say: ['Amy has got a carrot in her bag.', 'Now the dragon has got an orange horn.', 'And what else is in the bag?', 'Tom’s gloves!'], asks: [
            ['What is the horn?', [0, 1], 'a carrot', ['a glove', 'a stone', 'a banana', 'a stick']],
            ['What colour is the horn?', 1, 'orange', ['red', 'black', 'white', 'brown']],
            ['Where are the gloves?', [2, 3], 'in Amy’s bag', ['on the hill', 'in the house', 'in the snow', 'on the sledge']],
        ] },
    ] },
    { id: 'change', from: 5, to: 7, place: 'story-market', title: 'Seven Pounds Back', pages: [
        { say: ['On Saturday Ben helped his aunt at her stall in the market.', 'She sold honey, jam and candles.', 'Small jars were three pounds, big ones were five.', '“I’ll be back in ten minutes,” she said and left him alone.'], asks: [
            ['What did the aunt sell?', 1, 'honey, jam and candles', ['fruit and vegetables', 'cheese and bread', 'books and maps']],
            ['How much was a big jar?', 2, 'five pounds', ['three pounds', 'ten pounds', 'two pounds', 'eight pounds']],
            ['Which sentence tells you that Ben had to work without help?', 3],
        ] },
        { say: ['An old man with a grey hat bought two jars for eight pounds.', 'He gave Ben a ten-pound note.', 'Ben was so nervous that he gave him seven pounds back.', 'The man put the money in his pocket without looking and walked away.'], asks: [
            ['How much money should Ben have given back?', [0, 1], 'two pounds', ['seven pounds', 'three pounds', 'ten pounds', 'eight pounds']],
            ['Why did Ben make a mistake?', 2, 'He was nervous.', ['He was tired.', 'He was angry.', 'It was dark.', 'He was hungry.']],
            ['Which sentence shows that the man did not notice the mistake?', 3],
        ] },
        { say: ['Ben counted the money again and went red.', 'He asked the woman at the next stall to watch the honey and ran.', 'At the bus stop he saw a grey hat.', '“Excuse me,” he said, “I gave you five pounds too much.”'], asks: [
            ['Who looked after the stall?', 1, 'the woman at the next stall', ['his aunt from the next town', 'the old man with the grey hat', 'nobody', 'a police officer']],
            ['Where did he find the man?', [2, 3], 'at the bus stop', ['at the station', 'in a shop', 'at home', 'at the stall']],
            ['Which sentence shows how Ben found his mistake?', 0],
        ] },
        { say: ['The man looked into his pocket and laughed.', '“I was a maths teacher for thirty years,” he said, “and I didn’t see it.”', 'He gave the money back and shook Ben’s hand.', 'Since then he has bought his honey there every Saturday.'], asks: [
            ['What was the man’s job?', 1, 'He was a teacher.', ['He sold honey.', 'He drove a bus.', 'He was a doctor.', 'He worked in a bank.']],
            ['Why did he laugh?', [0, 1], 'He had missed the mistake, too.', ['Ben looked funny.', 'He wanted to keep the money for himself.', 'He had lost his hat.']],
            ['What has he done every Saturday since then?', 3, 'He has bought honey.', ['He has helped at the stall.', 'He has taught Ben.', 'He has counted money.']],
        ] },
    ] },
    // checked 2026-12-30: 19 and 20 August 2025, 672 tonnes, 5 km, about half a kilometre an hour, road widened from 9 to 24 metres, church finished in 1912
    { id: 'kiruna', from: 7, to: 10, place: 'encounter-mountain', title: 'The Church That Went for a Walk', pages: [
        { say: ['Kiruna is a town in the far north of Sweden.', 'Next to it lies one of the biggest iron mines in the world.', 'The deeper the miners dig, the weaker the ground under the houses becomes.', 'That is why a large part of the town has to move.'], asks: [
            ['Why is the ground becoming weaker?', 2, 'because of the mine', ['because of earthquakes', 'because of the snow', 'because of heavy traffic', 'because of the sea']],
            ['Where is Kiruna?', 0, 'in northern Sweden', ['in southern Sweden', 'in Iceland', 'in Scotland', 'in northern Italy']],
            ['Which sentence tells us what follows from all this?', 3],
        ] },
        { say: ['Dozens of buildings and thousands of people have already moved to a new place.', 'But what do you do with a wooden church from 1912?', 'People were baptised there, got married there and said goodbye there.', 'You could build a new one, but it would not be the same.'], asks: [
            ['What is the church made of?', 1, 'wood', ['stone', 'iron', 'brick', 'glass']],
            ['Who has already moved?', 0, 'thousands of people', ['only the miners', 'nobody', 'two families', 'the priest']],
            ['Which sentence shows that the church is part of people’s lives?', 2],
        ] },
        { say: ['In August 2025 it travelled in one piece, standing on trailers.', 'It weighed more than 600 tonnes and was wider than most roads.', 'So one road had to grow from nine to 24 metres first.', 'Then the church rolled along at about half a kilometre an hour.'], asks: [
            ['How did the church travel?', 0, 'in one piece', ['in hundreds of parts', 'by train', 'by ship', 'in four parts']],
            ['Why was the road made wider?', [1, 2], 'The church did not fit.', ['There were too many cars.', 'The road was too old.', 'The mine needed it.']],
            ['Which sentence tells us how slow it was?', 3],
        ] },
        { say: ['The five kilometres took two days.', 'Crowds stood along the road and watched.', 'Some were proud, others were sad.', 'You can move a building, but can you move a home, too?'], asks: [
            ['How long did the journey take?', 0, 'two days', ['five hours', 'one week', 'two hours', 'a month']],
            ['How did people feel?', 2, 'They had mixed feelings.', ['They were all angry.', 'Nobody was interested.', 'They were all happy.']],
            ['Which sentence asks something you have to answer for yourself?', 3],
        ] },
    ] },
    // checked 2026-12-30: treaty of 1967, about 115 states; laws on what is dug up in space in the USA, Luxembourg, the Emirates and Japan
    { id: 'moon', from: 10, to: 13, place: 'start-night', at: 8, title: 'Who Owns the Moon?', pages: [
        { say: ['On certain websites you can buy a piece of the Moon, certificate included.', 'It costs less than dinner for two.', 'What you receive is a nicely printed sheet of paper.', 'What you do not receive is land.'], asks: [
            ['What does the writer think of these offers?', [2, 3], 'You get nothing but paper.', ['They are far too expensive.', 'They are a clever investment.', 'More shops should sell them.']],
            ['Why does the writer mention a dinner?', 1, 'to show how cheap the offer is', ['to describe what life on the Moon is like', 'to make fun of astronauts', 'to praise a restaurant']],
            ['Which sentence says most clearly that it is not a real purchase?', 3],
        ] },
        { say: ['Since 1967 a treaty has laid down that no state may claim the Moon.', 'More than a hundred countries have joined it.', 'It was written at a time when only governments could dream of flying there.', 'Companies are hardly mentioned.'], asks: [
            ['What does the treaty forbid?', 0, 'claiming the Moon for a country', ['sending people to the Moon', 'building private rockets', 'bringing stones and dust back to Earth']],
            ['Why is there a gap in the treaty?', 2, 'Nobody expected private flights at the time.', ['The countries involved spoke different languages.', 'It was written in a single night.', 'Part of the text was lost.']],
            ['Which sentence names the gap itself?', 3],
        ] },
        { say: ['Today private landers do reach the surface, and ice near the south pole could be worth a fortune.', 'A few countries have passed laws that let companies keep what they dig up.', 'Supporters compare it to fishing: nobody owns the ocean, yet the fish in your net are yours.', 'Critics reply that fish grow back and lunar ice does not.'], asks: [
            ['What may companies do under these laws?', 1, 'keep what they dig up', ['own whole craters', 'close the south pole', 'sell land on the Moon']],
            ['What is the comparison with fishing meant to show?', 2, 'You can own a thing without owning the place.', ['Fishing is as dangerous as space travel.', 'The Moon once had an ocean.', 'Everything belongs to everybody.']],
            ['Which sentence shows the weak point of the comparison?', 3],
        ] },
        { say: ['Perhaps “Who owns it?” is the wrong question.', 'No country rules Antarctica, and yet research works remarkably well there.', 'A better question might be who is allowed to spoil it.', 'We have one planet’s worth of experience with that.'], asks: [
            ['Why does the writer mention Antarctica?', 1, 'It shows that sharing can work.', ['It looks like the Moon.', 'It belongs to the scientists.', 'It is a warning about the cold.']],
            ['Which question does the writer prefer?', 2, 'Who may spoil it?', ['Who owns it?', 'Who was there first?', 'Who will pay for it?']],
            ['What does the last sentence suggest?', 3, 'We have already damaged the Earth.', ['We still know far too little about space.', 'Only one planet is worth a visit.', 'Experience does not help.']],
        ] },
    ] },
];
