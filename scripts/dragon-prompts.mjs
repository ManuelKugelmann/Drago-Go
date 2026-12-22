// What scripts/gen-dragons.mjs asks for: one line per species, and the wording that all dragons share.
// No animal names (they pull the whole body away from a dragon) and no flame on a tail (looks like a known character).
// build: how the body differs; colours: skin, belly and accents in three clearly different colours; marks: its one special thing.
export const LOOKS = {
    frostling: { build: 'round chubby body', colours: 'clear sky blue skin, creamy pale yellow belly, violet crystal horns, back spikes and claws', marks: 'A few small snowflake markings on its flank' },
    schneeflitz: { build: 'slim nimble body with long legs', colours: 'very pale icy white-blue skin, soft peach belly, deep blue horns, back spikes and claws', marks: 'A thick fluffy collar of snow-white fur around its neck and a fluffy white tail tip' },
    zapfenzahn: { build: 'stocky strong body', colours: 'teal blue-green skin, pale lemon belly, clear light-blue icicle horns and icicle back spikes', marks: 'A row of smooth hanging icicles under its chin like a little beard' },
    glitzerfirn: { build: 'elegant body with a longer neck', colours: 'pale mint-white skin, soft rose belly, silver-blue horns, back spikes and claws', marks: 'Sparkling small diamond-shaped crystals along its flank and tail' },
    sandschnauz: { build: 'round chubby body with a big wide soft snout', colours: 'warm sandy yellow skin, white-cream belly, reddish-brown horns, back spikes and claws', marks: 'Soft wavy dune stripes on its flank and tail' },
    duenenhuepfer: { build: 'light body with big strong hind legs and long flat feet', colours: 'bright orange skin, cream belly, turquoise horns, back spikes and claws', marks: 'Two long soft ear fins hanging back from its head' },
    sonnenschuppe: { build: 'proud round body', colours: 'golden yellow skin, warm white belly, deep red horns, back spikes and claws', marks: 'A crest of rounded golden sun rays around the back of its head and large round shiny scales on its flank' },
    kaktuskralle: { build: 'plump upright body', colours: 'fresh cactus green skin, pale yellow belly, orange horns and claws', marks: 'Soft vertical ribs with tiny white dots on its body and one big orange flower on its head' },
    moosruecken: { build: 'heavy cosy round body', colours: 'warm brown skin, light beige belly, dark green horns and claws', marks: 'A thick soft cushion of green moss with tiny white flowers covering its back and the top of its tail' },
    blattwedel: { build: 'slim body', colours: 'fresh leaf green skin, pale cream belly, brown twig-like horns and claws', marks: 'Its wings are two big green leaves with leaf veins, and its tail ends in one large leaf' },
    pilzhuetchen: { build: 'small very round body', colours: 'pale beige skin, white belly, brown claws', marks: 'It wears a round red mushroom cap with white spots on top of its head between two small brown horns, and has a few red spots on its tail' },
    farnfluegel: { build: 'elegant body with a longer neck', colours: 'deep emerald green skin, light yellow belly, copper-coloured horns, back spikes and claws', marks: 'Its wings are made of big feathery fern fronds and a curled young fern sits at its tail tip' },
    plitschling: { build: 'very round baby-like body', colours: 'bright turquoise skin, white belly, coral orange horns and claws', marks: 'Webbed feet, a small round fin on its head and a few water-drop markings' },
    wellenwusel: { build: 'long flexible body with short legs', colours: 'strong ocean blue skin, pale sand-coloured belly, light mint fins and claws', marks: 'A wavy mint-coloured fin along its whole back like a rolling wave, and white swirl markings' },
    perlenauge: { build: 'soft round body', colours: 'pearly rose-grey skin with a faint shimmer, cream belly, dark teal horns, fins and claws', marks: 'A string of round white pearls around its neck and very big sparkling teal eyes' },
    seerosenschweif: { build: 'elegant body', colours: 'blue-green skin, pale yellow belly, dark green horns and claws', marks: 'A big white and yellow water lily flower at the tip of its tail, and round lily-pad shaped wings' },
    glutnase: { build: 'stocky body', colours: 'deep red skin, warm yellow belly, dark brown horns, back spikes and claws', marks: 'A softly glowing orange nose tip and glowing orange freckles on its cheeks and back' },
    funkenfloh: { build: 'small light body with big feet', colours: 'bright yellow-orange skin, cream belly, dark blue horns, back spikes and claws', marks: 'Small star-shaped spark markings on its flank and a tuft of spiky orange hair between its horns' },
    kohlebauch: { build: 'heavy round body with a big belly', colours: 'dark charcoal grey skin, softly glowing orange belly, orange horns and claws', marks: 'A few thin glowing orange cracks on its back and tail, cosy like a warm stove' },
    flackerschweif: { build: 'slim lively body', colours: 'orange-red skin, pale yellow belly, purple horns, back spikes and claws', marks: 'A very long curly tail with yellow and red zigzag ring stripes, ending in a rounded tip' },
    kieselkopf: { build: 'sturdy round body', colours: 'light grey skin, warm cream belly, slate blue claws', marks: 'Smooth round colourful river pebbles sit like a cap on its head and along its back' },
    gipfelgucker: { build: 'tall body with a long neck', colours: 'slate blue-grey skin, pale beige belly, white-tipped grey horns and back spikes shaped like small snowy mountain peaks', marks: 'A small patch of green alpine grass with one blue flower on its head' },
    felsenpurzel: { build: 'extra round ball-like body with short legs', colours: 'reddish brown skin, sand-coloured belly, dark grey horns and claws', marks: 'Big smooth rounded grey stone plates on its back and tail' },
    echohorn: { build: 'strong body', colours: 'warm tan skin, white belly, dark brown claws', marks: 'Two very large beautiful spiral horns with golden rings, and golden ring markings on its tail' },
};

const BACKGROUND = 'on a plain flat magenta background, no ground, no shadow on the ground, no text';

export const KINDS = {
    base: ({ build, colours, marks }) => `one single small friendly dragon character, full body, standing in three-quarter view facing right, ${BACKGROUND}. `
        + `A real dragon body: ${build}, big head with a short rounded snout, two horns, a long thick tail curving up behind it on the left, two small wings on its back, `
        + 'very large round friendly eyes with bright highlights, a gentle closed smile. '
        + `Colours: ${colours}. ${marks}. Original design, anime style for children, clean strong dark outline, soft painterly cel shading, rich colours, `
        + 'soft light from above, cute and gentle, no teeth, whole dragon visible with empty space around it',
    blink: () => 'The same picture, exactly the same dragon, same pose, same position, same size, same colours. '
        + 'Only one change: its eyes are peacefully closed, drawn as a soft curved dark line. Everything else stays identical',
    poses: ({ marks }) => 'The same dragon character four times in a tidy 2 by 2 grid with wide gaps, same colours, same horns, same markings, same drawing style, '
        + `${BACKGROUND}. ${marks}. Top left: sitting on its bottom with its legs stretched forward, eyes open, facing right. Top right: lying curled up asleep with closed eyes, facing right. `
        + 'Bottom left: jumping for joy with an open happy mouth and closed smiling eyes, wings spread, facing right. Bottom right: standing seen straight from the front, looking at the viewer with big open eyes',
    rest: ({ marks }) => 'The same dragon character two times, one above the other with a wide gap, both the same size, same big round head, same colours, same horns, same markings, same tail, same drawing style, '
        + `${BACKGROUND}. ${marks}. Top: lying flat on its belly fast asleep, facing right, its big head with both horns resting on its front paws on the right side, face clearly visible, both eyes closed, gentle smile, body behind the head, tail lying on the left. `
        + 'Bottom: sitting, facing right, a little hungry, both front paws on its round belly, head slightly lowered, big pleading eyes looking up, small wavy mouth, still cute',
    turns: ({ marks }) => 'The same dragon character four times in a tidy 2 by 2 grid with wide gaps, all four seen from behind, each the same size, standing upright on its two hind legs, same colours, same horns, same markings, same wings, same drawing style, '
        + `${BACKGROUND}. ${marks}. Each has exactly one tail. Never a face. `
        + 'Top left and bottom left: seen exactly from behind, the back of its head, its back, both wings spread wide to the left and right, its one tail hanging down in the middle towards the viewer. '
        + 'Top right and bottom right: seen from behind at an angle, walking away to the right, the back of its head and a bit of one cheek, both wings, its one tail curving up on the right side',
    // parts in five directions; the three to the left are the mirrored ones to the right
    heads: ({ marks }) => 'A character turnaround sheet of only the head of this same dragon, no body, no neck, five separate heads of the same size with wide gaps: three in the upper row, two in the lower row, same colours, same horns, same markings, same drawing style, '
        + `${BACKGROUND}. ${marks}. Upper left: the head seen straight from the front, both eyes. Upper middle: the head turned halfway to the right, both eyes. Upper right: the head in exact side view facing right, one eye. `
        + 'Lower left: the head turned away to the right, seen half from behind, only the cheek and the back of the horns, no eyes. Lower right: the head seen straight from behind, only the back of the head and the horns, no face, no eyes',
    bodies: ({ marks }) => 'A character turnaround sheet of only the body of this same dragon without its head, without wings, without arms, five separate headless bodies like a plush toy sewing pattern, each a round torso with a short neck stump, two legs and one tail, same size, wide gaps: three in the upper row, two in the lower row, same colours, same markings, same drawing style, '
        + `${BACKGROUND}. ${marks}. Upper left: seen straight from the front, the light belly. Upper middle: turned halfway to the right. Upper right: exact side view facing right, the tail on the left. `
        + 'Lower left: turned away to the right, seen half from behind. Lower right: seen straight from behind, the tail hanging in the middle',
};
