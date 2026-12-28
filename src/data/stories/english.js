// English stories (all of them ours); the shape is told in german-primary.js. The questions are in English, too; in the lower grades they are short.
// LehrplanPLUS Bayern, Englisch: in 3/4 short, familiar texts with pictures, from 5 on longer ones, from 8 on factual texts, from 10 on opinions.
export const ENGLISH = [
    { id: 'pip', from: 3, to: 5, place: 'encounter-meadow', title: 'Pip and the Apple', pages: [
        { say: ['This is Pip.', 'Pip is a small green dragon.', 'He is hungry.'], asks: [
            ['What colour is Pip?', 1, 'green', ['red', 'blue', 'yellow', 'black']],
            ['How does Pip feel?', 2, 'hungry', ['happy', 'tired', 'cold', 'sad']],
            ['Which sentence says that Pip is not big?', 1],
        ] },
        { say: ['There is an apple in the tree.', 'The apple is red.', 'But the tree is very tall.', 'Pip can’t fly.'], asks: [
            ['Where is the apple?', 0, 'in the tree', ['in the box', 'on the table', 'in the water', 'under the bed']],
            ['What can’t Pip do?', 3, 'fly', ['run', 'swim', 'sing', 'eat']],
            ['What is tall?', 2, 'the tree', ['the apple', 'Pip', 'the house', 'the bird']],
        ] },
        { say: ['A bird sits in the tree.', '“Can you help me, please?” asks Pip.', '“Yes, I can,” says the bird.', 'The bird pushes the apple.'], asks: [
            ['Who helps Pip?', [0, 2], 'the bird', ['the cat', 'the tree', 'a girl', 'a fish']],
            ['What does the bird push?', 3, 'the apple', ['Pip', 'the tree', 'a ball', 'a door']],
            ['Which sentence is a question?', 1],
        ] },
        { say: ['The apple falls down.', 'Pip cuts it into two parts.', 'One part is for Pip.', 'One part is for the bird.'], asks: [
            ['How many parts are there?', 1, 'two', ['one', 'three', 'four', 'ten']],
            ['Who gets the other part?', 3, 'the bird', ['the tree', 'the cat', 'nobody', 'a friend at school']],
            ['What is Pip like?', [2, 3], 'He is nice.', ['He is angry.', 'He is old.', 'He is scary.']],
        ] },
    ] },
    { id: 'rain-school', from: 3, to: 5, place: 'encounter-town', sky: ['rain', 'rain', 'rain', 'rain'], title: 'The Yellow Umbrella', pages: [
        { say: ['It is Monday morning.', 'It is raining.', 'Ella has got a yellow umbrella.', 'She goes to school.'], asks: [
            ['What day is it?', 0, 'Monday', ['Sunday', 'Friday', 'Saturday', 'Wednesday']],
            ['What is the weather like?', 1, 'It is raining.', ['It is sunny.', 'It is snowing.', 'It is windy.']],
            ['What has Ella got?', 2, 'an umbrella', ['a bike', 'a hat', 'a dog', 'a book']],
        ] },
        { say: ['At the bus stop there is a little dragon.', 'He is wet and cold.', 'He has got no umbrella.', '“Come here!” says Ella.'], asks: [
            ['Where is the dragon?', 0, 'at the bus stop', ['at school', 'in the bus', 'in the park', 'at home']],
            ['How does the dragon feel?', 1, 'cold', ['hot', 'hungry', 'happy', 'angry']],
            ['Which sentence says why he is wet?', 2],
        ] },
        { say: ['Now they walk together.', 'The dragon breathes a little fire.', 'It is warm under the umbrella.', 'Ella’s hands are not cold any more.'], asks: [
            ['Why is it warm?', 1, 'The dragon breathes fire.', ['The sun is shining.', 'Ella has got a jacket.', 'They are in the bus.']],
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
            ['Why was Maya on the island?', 0, 'She was visiting her grandfather.', ['She went to school there.', 'She worked there.', 'She was lost.', 'She bought a house.']],
            ['What happened to her grandfather?', 2, 'He hurt his leg.', ['He lost his keys.', 'He went fishing.', 'He fell asleep.', 'He missed the boat.']],
            ['What was his job?', 1, 'He looked after the lighthouse.', ['He was a doctor.', 'He was a teacher.', 'He built boats.']],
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
            ['Why did the fisherman come?', [0, 1], 'He wanted to say thank you.', ['He wanted to sell fish.', 'He was hungry.', 'He was lost.', 'He wanted to see the lamp.']],
            ['Who made the drawing?', 1, 'the fisherman’s son', ['Maya', 'the grandfather', 'the fisherman', 'a teacher']],
            ['Where is the drawing now?', 3, 'above Maya’s desk', ['in the lighthouse', 'on the ship', 'at school', 'in the basket']],
        ] },
    ] },
    { id: 'octopus', from: 6, to: 9, place: 'story-bay', title: 'Eight Arms, Nine Brains', pages: [
        { say: ['An octopus has eight arms, three hearts and blue blood.', 'It also has about 500 million nerve cells.', 'But most of them are not in its head.', 'They are in its arms, so every arm can almost think for itself.'], asks: [
            ['Where are most of the nerve cells?', [2, 3], 'in the arms', ['in the head', 'in the hearts', 'in the blood', 'in the skin']],
            ['How many hearts does an octopus have?', 0, 'three', ['one', 'two', 'eight', 'nine']],
            ['How many nerve cells does it have?', 1, 'about 500 million', ['about 500', 'eight', 'about 5 million', 'nobody knows']],
        ] },
        { say: ['Octopuses are also masters of disguise.', 'They can change their colour in less than a second.', 'Strangely, scientists believe that most of them are colour-blind.', 'Nobody knows exactly how they still find the right colour.'], asks: [
            ['What is strange about their colours?', 2, 'They probably can’t see colours.', ['They only change at night.', 'They have only one colour.', 'They need hours to change.']],
            ['How fast can they change?', 1, 'in less than a second', ['in a minute', 'in an hour', 'in a day', 'very slowly']],
            ['Which sentence shows that there is still an open question?', 3],
        ] },
        { say: ['In aquariums, octopuses have surprised their keepers many times.', 'Some open jars from the inside, and some squirt water at people they don’t like.', 'In New Zealand, an octopus called Inky squeezed out of his tank one night.', 'He crossed the floor and disappeared down a pipe that led to the sea.'], asks: [
            ['What did Inky do?', [2, 3], 'He escaped to the sea.', ['He opened a jar.', 'He bit a keeper.', 'He changed his colour.', 'He slept in a pipe.']],
            ['What do some octopuses do to people they don’t like?', 1, 'They squirt water at them.', ['They bite them.', 'They hide from them.', 'They open jars for them.']],
            ['Where did Inky live before?', 2, 'in New Zealand', ['in Canada', 'in Ireland', 'in Japan', 'in a zoo in London']],
        ] },
        { say: ['Sadly, even clever octopuses don’t live long.', 'Most species reach an age of only one to three years.', 'A mother guards her eggs for weeks without eating, and dies soon after they hatch.', 'So every little octopus has to learn everything alone.'], asks: [
            ['Why do young octopuses have to learn alone?', 2, 'Their mother dies soon after they hatch.', ['Their mother leaves them for food.', 'They live in different seas.', 'They don’t like each other.']],
            ['How old do most octopuses get?', 1, 'one to three years', ['ten years', 'thirty years', 'a few weeks', 'one hundred years']],
            ['What does the mother not do while she guards the eggs?', 2, 'eat', ['sleep', 'move', 'breathe', 'watch']],
        ] },
    ] },
    { id: 'noise', from: 8, to: 13, place: 'encounter-forest', title: 'The Sound of Nothing', pages: [
        { say: ['When was the last time you heard nothing at all?', 'Not music, not traffic, not the hum of a fridge?', 'Acoustic ecologist Gordon Hempton has spent decades recording quiet places, and he says they are disappearing fast.', 'By silence he does not mean the absence of sound, but the absence of noise.'], asks: [
            ['How does Hempton understand silence?', 3, 'as a place without man-made noise', ['as a place without any sound', 'as a kind of music', 'as something dangerous']],
            ['What is happening to quiet places?', 2, 'There are fewer and fewer of them.', ['They are getting louder at night only.', 'They are protected everywhere.', 'More are being built.']],
            ['Why does the text begin with questions?', [0, 1], 'to make readers think of their own lives', ['to test the readers’ hearing', 'because the author does not know the answer', 'to introduce Hempton']],
        ] },
        { say: ['Noise is more than a nuisance.', 'Studies link constant traffic noise to poor sleep, stress and heart disease.', 'Birds in cities have begun to sing at a higher pitch, simply to be heard above the engines.', 'Whales, on the other hand, have nowhere to raise their voices: ship propellers drown out the very frequencies they use.'], asks: [
            ['How have city birds adapted?', 2, 'They sing higher.', ['They sing at a lower pitch.', 'They have stopped singing.', 'They have moved to the sea.']],
            ['What is the whales’ problem?', 3, 'Ships use the same frequencies.', ['They cannot sing.', 'They are afraid of birds.', 'The water is too warm.']],
            ['Which sentence deals with human health?', 1],
        ] },
        { say: ['Not everybody agrees that quiet is good for us.', 'In a famous experiment, people were left alone in a room for fifteen minutes with nothing but their thoughts and a button.', 'Pressing it gave them a mild electric shock.', 'A surprising number of them pressed it rather than just sit and think.'], asks: [
            ['What does the experiment suggest?', [1, 2, 3], 'Many people find it hard to be alone with their thoughts.', ['Electric shocks are healthy.', 'Silence makes people sleepy.', 'People like pressing buttons at work.']],
            ['What is the function of this page?', 0, 'It gives another point of view.', ['It sums up the text.', 'It repeats the first page.', 'It explains how sound works.']],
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
            ['What does Tom hear?', 0, 'a noise', ['a song', 'a bell', 'a dog', 'the rain']],
            ['What does Mia take?', 3, 'the torch', ['the tent', 'a book', 'an apple', 'her shoes']],
            ['How many eyes are there?', 2, 'two', ['one', 'three', 'four', 'eight']],
            ['Which sentence is a question?', 1],
        ] },
        { say: ['It is a little dragon!', 'He is cold and hungry.', 'Mia gives him her blanket.', 'Tom gives him a sandwich.'], asks: [
            ['Who looks into the tent?', 0, 'a dragon', ['a cat', 'an owl', 'a fox', 'a girl']],
            ['What does Tom give the dragon?', 3, 'a sandwich', ['a blanket', 'an apple', 'some milk', 'a torch']],
            ['Why does Mia give him a blanket?', [1, 2], 'He is cold.', ['He is big.', 'He is angry.', 'He is green.', 'He is old.']],
        ] },
        { say: ['They all sleep in the tent.', 'In the morning the dragon is not there.', 'But there is a green stone on the blanket.', 'It is still warm.'], asks: [
            ['Where do they sleep?', 0, 'in the tent', ['in the house', 'under a tree', 'in the car', 'on the stone']],
            ['What is on the blanket?', 2, 'a stone', ['an egg', 'a letter', 'a sandwich', 'a flower']],
            ['Which sentence says that the stone is not cold?', 3],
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
            ['What does the last sentence suggest?', 3, 'The cafés are also places to meet people.', ['The coffee is better than the repairs.', 'Most radios cannot be mended.', 'People have to wait too long.']],
            ['Which sentence shows that the idea was a success?', 2],
        ] },
        { say: ['Manufacturers have their reasons.', 'Glued parts make phones thinner and keep water out, and a battery changed at the kitchen table can catch fire.', 'They also admit, if you ask politely, that a customer who repairs is a customer who does not buy.', 'That is why several countries have passed laws that force companies to sell spare parts.'], asks: [
            ['Which advantage of glued phones is mentioned?', 1, 'They are better protected against water.', ['They are cheaper.', 'They are easier to repair.', 'They last longer than others.']],
            ['What are manufacturers worried about?', 2, 'selling less', ['rude customers', 'old kitchens', 'new cafés']],
            ['What do the new laws demand?', 3, 'Spare parts must be on sale.', ['Phones must be thicker.', 'Repairs must be free.', 'Old phones must be returned.']],
        ] },
        { say: ['Of course not everything deserves to be saved.', 'But mending something changes the way you look at it.', 'You find out how it works, who has opened it before you, and that it was made by somebody.', 'My toaster is in a drawer now, waiting for someone cleverer than me.'], asks: [
            ['What can you gain from mending things?', [1, 2], 'a better understanding of them', ['a lot of money', 'more space at home', 'a new guarantee']],
            ['Which sentence admits a limit?', 0],
            ['What does the last sentence tell us about the writer?', 3, 'The writer has not given up hope.', ['The writer has bought a new toaster.', 'The writer is a skilled mechanic.', 'The writer dislikes old things.']],
        ] },
    ] },
];
