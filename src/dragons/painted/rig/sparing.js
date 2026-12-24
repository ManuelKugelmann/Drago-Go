// A dragon is painted in eighteen steps, and each sets the same thirty numbers and pictures again: every one of these calls costs the page time.
// From here on this WebGL context is only told what is new. Good for one program: its numbers are remembered, not those of others.

const same = (a, b) => { if (!a || a.length !== b.length) return false; for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return false; return true; };

export function sparing(gl) {
    const told = new Map(), hangs = new Map(); // place in the program -> its numbers, unit -> the picture that hangs there
    for (const name of ['uniform1i', 'uniform1f']) {
        const tell = gl[name].bind(gl);
        gl[name] = (place, value) => { if (place && told.get(place) !== value) { told.set(place, value); tell(place, value); } };
    }
    for (const name of ['uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv']) {
        const tell = gl[name].bind(gl);
        gl[name] = (place, values) => { if (place && !same(told.get(place), values)) { told.set(place, Float32Array.from(values)); tell(place, values); } };
    }
    for (const name of ['uniform2f', 'uniform3f', 'uniform4f']) {
        const fill = gl[`${name}v`];
        gl[name] = (place, ...values) => fill(place, values);
    }
    const turn = gl.uniformMatrix3fv.bind(gl), choose = gl.activeTexture.bind(gl), hang = gl.bindTexture.bind(gl);
    gl.uniformMatrix3fv = (place, flipped, values) => { if (place && !same(told.get(place), values)) { told.set(place, Float32Array.from(values)); turn(place, flipped, values); } };
    // the unit is only chosen when something is hung up there; a picture that is made is hung up first, so what follows meets the right one
    let wanted = gl.TEXTURE0, chosen = wanted;
    gl.activeTexture = (unit) => { wanted = unit; };
    gl.bindTexture = (kind, picture) => {
        if (picture && hangs.get(wanted) === picture) return;
        if (chosen !== wanted) choose(chosen = wanted);
        hangs.set(wanted, picture);
        hang(kind, picture);
    };
}
