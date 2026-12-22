// Where the child is: an upright pin that stands on the ground among trees and houses, with a ring around its foot. Where a
// house or a tree covers it, it shines through a little, so nobody loses it. Without the picture there is a dot on the ground.
import { CanvasTexture, CircleGeometry, GreaterDepth, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry } from 'three';
import { canvasOf } from '../../drawn.js';
import { ME_M, sizesOn } from '../../three/scale.js';
import { figureMaterial, flatMaterial } from './materials.js';
import { LAYER } from './world.js';

const PICTURE = `${import.meta.env.BASE_URL}art/map/player.svg`;
/** The picture is painted this large, in points; its tip is so far above its lower edge, as a share of its height. */
const WIDE = 256, HIGH = 320, TIP = 4 / 160;
/** How much of it is seen through what covers it. */
const THROUGH = 0.55;
const BLUE = [0.18, 0.49, 0.96], WHITE = [1, 1, 1], SHADE = [0.10, 0.14, 0.12];

/** onChange(): the picture is there. -> { materials, update(x, y, z, deck: how much of z is a bridge, away, seconds, walks) } */
export function createMarker(scene, onChange) {
    const flat = (radius, color, order, alpha = 1) => {
        const mesh = new Mesh(new CircleGeometry(radius, 40), flatMaterial(color, alpha));
        mesh.renderOrder = LAYER.shadow + 0.6 + order / 10;
        mesh.frustumCulled = false;
        scene.add(mesh);
        return mesh;
    };
    const shade = flat(ME_M * 0.5, SHADE, 0, 0.3), pulse = flat(ME_M, BLUE, 1), dot = [flat(ME_M * 0.85, WHITE, 2), flat(ME_M * 0.62, BLUE, 3)];
    shade.visible = false;

    const [canvas, ctx] = canvasOf(WIDE, HIGH), texture = new CanvasTexture(canvas), height = sizesOn(window.innerWidth, window.innerHeight).me;
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    const shape = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const pins = [1, THROUGH].map((seen) => {
        const mesh = new Mesh(shape, figureMaterial(texture));
        mesh.material.uniforms.foot.value = TIP;
        mesh.material.uniforms.seen.value = seen;
        if (seen < 1) mesh.material.depthFunc = GreaterDepth;
        mesh.scale.set((height * WIDE) / HIGH, (height * WIDE) / HIGH, height);
        mesh.frustumCulled = mesh.visible = false;
        scene.add(mesh);
        return mesh;
    });
    const image = new Image();
    image.onload = () => {
        ctx.drawImage(image, 0, 0, WIDE, HIGH);
        texture.needsUpdate = true;
        for (const mesh of [shade, ...pins]) mesh.visible = true;
        for (const mesh of dot) mesh.visible = false;
        onChange();
    };
    image.src = PICTURE;

    return {
        materials: [shade.material],
        /** away: metres from the eye. walks: the child is on its way. seconds: null where nothing may move. */
        update(x, y, z, deck, away, seconds, walks) {
            pulse.position.set(x, y, 0);
            for (const mesh of [shade, ...dot]) mesh.position.set(x, y, deck);
            const beat = seconds === null ? 0.5 : (seconds % 2) / 2, hop = seconds === null ? 0 : walks ? Math.abs(Math.sin(seconds * 6)) : 0.25 + 0.25 * Math.sin(seconds * 2);
            pulse.scale.setScalar(1 + beat * 1.2);
            pulse.material.uniforms.color.value.w = 0.35 * (1 - beat);
            shade.scale.setScalar(1 - 0.25 * hop);
            for (const pin of pins) {
                pin.position.set(x, y, z);
                pin.material.uniforms.bounce.value.set(1, 0.1 * hop);
                // among the dragons it stands as near as it is
                pin.renderOrder = LAYER.figure + 1 - Math.min(0.999, away / 10000);
            }
        }
    };
}
