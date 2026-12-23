// Light in a scene in depth, as pieces of shader for meshes and sheets: the light of the hour from its side, lamps near by (lava, embers, a lantern, the
// fire a dragon breathes), and the colours of the place around a thing. Everything stays as it was painted while there is nothing of that.
export const LAMPS = 3;

/** faces: which way a spot faces (right, up, towards the child); at: where it is in the world; own: its painted colour. */
export const SHINE = `
uniform vec3 u_sun, u_painted; // where the light comes from now, and where it came from in the painting
uniform vec4 u_lamp_at[${LAMPS}]; // place, reach
uniform vec3 u_lamp[${LAMPS}]; // colour times strength
uniform float u_lamps; // how many there are
uniform float u_white; // how much snow lies
float brightness(vec3 color) { return dot(color, vec3(0.3, 0.59, 0.11)); }
// A picture of the shape holds right and up; what is left of the length points towards the child.
vec3 facesOf(vec2 shape) { vec2 side = shape * 2.0 - 1.0; return vec3(side, sqrt(max(0.02, 1.0 - dot(side, side)))); }
// Snow lies on what faces up; a little of what is under it still shows.
vec3 snowed(vec3 color, vec3 own, vec3 faces, float alpha, vec3 light) {
    float lies = u_white * smoothstep(0.3, 0.75, faces.y);
    return mix(color, vec3(0.9, 0.94, 1.0) * light * (0.72 + 0.4 * brightness(own)) * alpha, lies * 0.88);
}
// Only what faces sideways changes with the sun: ground and sky have the colour of the hour already. What is bright does not burn out.
float turned(vec3 own, vec3 faces, float much) {
    float more = clamp(1.0 + 0.5 * much * faces.x * (u_sun.x - u_painted.x), 0.7, 1.4);
    return more > 1.0 ? 1.0 + (more - 1.0) * (1.0 - smoothstep(0.35, 0.95, brightness(own))) : more;
}
vec3 lamplight(vec3 own, vec3 faces, vec3 at) {
    vec3 sum = vec3(0.0);
    if (u_lamps < 0.5) return sum;
    for (int i = 0; i < ${LAMPS}; i++) {
        vec3 way = u_lamp_at[i].xyz - at;
        float far = length(way), share = far / u_lamp_at[i].w;
        sum += u_lamp[i] * max(0.0, 0.25 + 0.75 * dot(faces, way / max(far, 0.01))) / (1.0 + 3.0 * share * share);
    }
    return (own * 0.85 + 0.08) * sum * (1.0 - 0.6 * brightness(own));
}`;

const unit = (way) => { const long = Math.hypot(...way); return way.map((one) => one / long); };
/** sun, painted: ways as [right, up, towards the child] */
export const sunFrom = (sun, painted = sun) => ({ sun: unit(sun), painted: unit(painted) });

/** Hands a program the lamps [{ at, color, strength, reach }] and the sun. gl: with that program in use; uniform(name) -> its place. */
export function setShine(gl, uniform, { sun, painted }, lamps) {
    const lit = lamps.slice(0, LAMPS), all = Array.from({ length: LAMPS }, (_, i) => lit[i] ?? { at: [0, 0, 0], color: [0, 0, 0], strength: 0, reach: 1 });
    gl.uniform3f(uniform('u_sun'), ...sun);
    gl.uniform3f(uniform('u_painted'), ...painted);
    gl.uniform4fv(uniform('u_lamp_at'), all.flatMap(({ at, reach }) => [...at, reach]));
    gl.uniform3fv(uniform('u_lamp'), all.flatMap(({ color, strength }) => color.map((one) => one * strength)));
    gl.uniform1f(uniform('u_lamps'), lit.length);
}
