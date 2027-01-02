// A name that a module uses is declared there, imported, or one of the browser's. An import that was cleared away by mistake is seen only on the
// devices that come by that line: dragons without a graphics card once stayed away for it.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { parseAst } from 'vite';

const SRC = new URL('../src/', import.meta.url);
const BROWSER = new Set(`AudioContext DOMMatrix FileReader HTMLCanvasElement Image ImageData IntersectionObserver MutationObserver Node NodeFilter OffscreenCanvas Option Path2D PointerEvent ResizeObserver
    ScrollTimeline WebGL2RenderingContext Worker XMLSerializer caches cancelAnimationFrame createImageBitmap document getComputedStyle getSelection history indexedDB localStorage location matchMedia onmessage
    CSS postMessage requestAnimationFrame screen self sessionStorage window __BUILD__ __VERSION__ __MAPS__`.split(/\s+/));

const isNode = (value) => value && typeof value === 'object';
const parts = (node) => (Array.isArray(node) ? node : Object.keys(node).filter((key) => key !== 'type').map((key) => node[key])).filter(isNode);
const isFunction = (node) => /Function/.test(node.type ?? '');

/** The names a pattern gives: { a, b: [c = 1], ...d } -> a, c, d */
function given(pattern, names) {
    if (!pattern) return;
    if (pattern.type === 'Identifier') names.add(pattern.name);
    else if (pattern.type === 'ObjectPattern') for (const part of pattern.properties) given(part.argument ?? part.value, names);
    else if (pattern.type === 'ArrayPattern') for (const part of pattern.elements) given(part, names);
    else given(pattern.left ?? pattern.argument, names);
}

/** What is declared in a function or a module, in all its blocks; not in the functions inside it. */
function declared(node, names) {
    if (node.type === 'VariableDeclaration') for (const { id } of node.declarations) given(id, names);
    if (node.type === 'ImportDeclaration') for (const { local } of node.specifiers) given(local, names);
    if (node.type === 'FunctionDeclaration' || node.type === 'ClassDeclaration') given(node.id, names);
    if (!isFunction(node)) for (const part of parts(node)) declared(part, names);
}

/** The names used in it that nobody declares. known: sets of names, of all that is around it */
function unknown(node, known, found) {
    const go = (part, more = known) => { if (isNode(part)) unknown(part, more, found); };
    if (isFunction(node) || node.type === 'CatchClause') {
        const own = new Set(['arguments']);
        for (const pattern of [node.id, node.param, ...(node.params ?? [])]) given(pattern, own);
        declared(node.body, own);
        for (const part of [...(node.params ?? []), node.body]) go(part, [...known, own]);
    } else if (node.type === 'Identifier') {
        if (!known.some((names) => names.has(node.name)) && !(node.name in globalThis) && !BROWSER.has(node.name)) found.add(node.name);
    } else if (node.type === 'MemberExpression') {
        go(node.object);
        if (node.computed) go(node.property);
    } else if (['Property', 'MethodDefinition', 'PropertyDefinition'].includes(node.type)) {
        if (node.computed) go(node.key);
        go(node.value);
    } else if (node.type === 'LabeledStatement') go(node.body);
    else if (node.type === 'ExportNamedDeclaration') go(node.declaration);
    else if (!['BreakStatement', 'ContinueStatement', 'ImportDeclaration', 'ExportAllDeclaration', 'MetaProperty'].includes(node.type)) for (const part of parts(node)) go(part);
}

function unknownIn(text) {
    const { body } = parseAst(text), own = new Set(), found = new Set();
    declared(body, own);
    unknown(body, [own], found);
    return [...found];
}

test('a name nobody declares is found, all others are not', () => {
    assert.deepEqual(unknownIn("import { a } from './a.js'; const f = ({ b, c: [d = a] }) => { try { return b + d + e; } catch (g) { return g.h ?? { i: 1, j() { return k; } }; } };"), ['e', 'k']);
});

test('every name a module uses is declared there, imported or known to the browser', () => {
    const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.js'));
    assert.ok(files.length > 1000);
    assert.deepEqual(files.flatMap((file) => unknownIn(readFileSync(new URL(file.replaceAll('\\', '/'), SRC), 'utf8')).map((name) => `${file}: ${name}`)), []);
});

/** Functions inside others that carry the name of an import: whoever calls the import there gets them instead. */
function hiddenIn(text) {
    const { body } = parseAst(text), imported = new Set(), found = [];
    for (const node of body) if (node.type === 'ImportDeclaration') for (const { local } of node.specifiers) imported.add(local.name);
    const go = (node) => { if (node.type === 'FunctionDeclaration' && imported.has(node.id?.name)) found.push(node.id.name); for (const part of parts(node)) go(part); };
    go(body);
    return found;
}

test('no function hides an import of the same name', () => {
    assert.deepEqual(hiddenIn("import { begin, end } from './a.js'; function open() { function begin() {} const end = 1; begin(end); }"), ['begin']);
    const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.js'));
    assert.deepEqual(files.flatMap((file) => hiddenIn(readFileSync(new URL(file.replaceAll('\\', '/'), SRC), 'utf8')).map((name) => `${file}: ${name}`)), []);
});

/** What a module declares or imports and then never uses. Words in comments do not count, nor do names it exports. */
function idleIn(text) {
    const names = new Set(), exported = new Set();
    const go = (node) => {
        if (node.type === 'ExportNamedDeclaration' && node.declaration) declared(node.declaration, exported);
        if (['VariableDeclaration', 'ImportDeclaration', 'FunctionDeclaration'].includes(node.type)) declared(node.type === 'FunctionDeclaration' ? { type: 'FunctionDeclaration', id: node.id } : node, names);
        for (const part of parts(node)) go(part);
    };
    const { body } = parseAst(text), seen = new Map();
    go(body);
    const count = (node) => { if (node.type === 'Identifier') seen.set(node.name, (seen.get(node.name) ?? 0) + 1); for (const part of parts(node)) count(part); };
    count(body);
    // an import and a pattern without a new name are the same word standing in the tree twice: { a } is { a: a }
    const twice = new Set();
    const doubled = (node) => {
        if (node.type === 'ImportSpecifier' && node.imported.name === node.local.name) twice.add(node.local.name);
        if (node.type === 'ObjectPattern') for (const part of node.properties) if (part.shorthand) twice.add(part.key.name);
        for (const part of parts(node)) doubled(part);
    };
    doubled(body);
    return [...names].filter((name) => !exported.has(name) && !name.startsWith('_') && seen.get(name) <= (twice.has(name) ? 2 : 1));
}

test('nothing is imported or declared that is never used', () => {
    assert.deepEqual(idleIn("import { a, b as c, d } from './a.js'; const e = 1, { f, g } = a; export const h = f; function i() { return d; } // c, e, g"), ['c', 'e', 'g', 'i']);
    const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.js'));
    assert.deepEqual(files.flatMap((file) => idleIn(readFileSync(new URL(file.replaceAll('\\', '/'), SRC), 'utf8')).map((name) => `${file}: ${name}`)), []);
});
