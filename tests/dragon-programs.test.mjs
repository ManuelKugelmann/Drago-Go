// The programs that paint a dragon as a 3D form (src/dragons/form/shade.js): each is made in several kinds, by what a dragon has.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BODY } from '../src/dragons/form/shade.js';

const KNOWN_TO_ALL = new Set('if for while return float int bool vec2 vec3 vec4 mat2 mat3 mat4 texture texture2D textureGrad textureLod textureSize fwidth dFdx dFdy length distance dot cross normalize reflect mix clamp smoothstep step min max abs sign floor ceil fract mod pow exp log log2 sqrt sin cos tan atan acos asin all any equal lessThan greaterThan not airOver'.split(' '));

/** What is left of a program where only `has` is defined. */
function kept(program, has) {
    const open = [];
    return program.split('\n').filter((line) => {
        const [, asked] = line.match(/^\s*#ifdef (\w+)/) ?? [];
        if (asked) open.push(has.includes(asked));
        else if (/^\s*#else/.test(line)) open.push(!open.pop());
        else if (/^\s*#endif/.test(line)) open.pop();
        else return open.every(Boolean);
        return false;
    }).join('\n').replace(/\/\/.*/g, '');
}

test('programs: whatever a dragon has, everything its programs call is written in them', () => {
    const own = [[], ['LAID'], ['HIDED'], ['HEADED'], ['LAID', 'HIDED'], ['LAID', 'HIDED', 'HEADED']].map((more) => ['OWN', ...more]);
    for (const [part, { fragmentShader }] of Object.entries(BODY)) for (const has of part === 'whole' ? [[], ['HEADED']] : own) { // whole: a form that is no dragon of its own (form.js)
        const program = kept(fragmentShader, has), written = new Set([...program.matchAll(/(?:#define|void|bool|int|float|vec[234]|mat[234])\s+(\w+)\s*\(/g)].map(([, name]) => name));
        for (const [, name] of program.matchAll(/(?<![.\w])([a-zA-Z_]\w*)\s*\(/g)) assert.ok(KNOWN_TO_ALL.has(name) || written.has(name), `${part} with ${has.join(', ') || 'nothing'}: ${name}`);
    }
});
