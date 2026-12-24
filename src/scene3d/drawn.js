// A drawing of the page (svg, with painted pictures in it) as a picture for a stage.

const addresses = new Map(); // a picture's address -> a promise of the same picture as text: a drawing on its own fetches nothing
const asText = (address) => addresses.get(address) ?? addresses.set(address, (async () => {
    const file = await (await fetch(address)).blob();
    return new Promise((done, fail) => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.onerror = fail; reader.readAsDataURL(file); });
})()).get(address);

const SPARE = 0.14; // a handle or a flame reaches a little out of its box

// The browser makes the picture beside the page where it can; drawn on a canvas, the page stands still for every painted picture in the drawing.
async function pictureOf(drawn, wide, high) {
    try { return await createImageBitmap(drawn); } catch { /* the slower way */ }
    const picture = document.createElement('canvas');
    picture.width = wide;
    picture.height = high;
    picture.getContext('2d').drawImage(drawn, 0, 0, wide, high);
    return picture;
}

/** svg: an element with a viewBox in which the ground is y = 0. high: px of the picture. -> { picture, below: so much of its height lies lower than the ground, grows: how much larger it is than the box, [wide, high] } */
export async function drawnPicture(svg, high) {
    const box = svg.viewBox.baseVal, copy = svg.cloneNode(true), more = SPARE * box.height;
    const width = box.width + 2 * more, height = box.height + more, wide = Math.round((high * width) / height);
    copy.setAttribute('viewBox', `${box.x - more} ${box.y - more} ${width} ${height}`);
    await Promise.all([...copy.querySelectorAll('image')].map(async (image) => image.setAttribute('href', await asText(image.getAttribute('href')))));
    copy.setAttribute('width', wide);
    copy.setAttribute('height', high);
    const drawn = Object.assign(new Image(), { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}` });
    await drawn.decode();
    return { picture: await pictureOf(drawn, wide, high), below: (box.y + box.height) / height, grows: [width / box.width, height / box.height] };
}
