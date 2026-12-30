import test from 'node:test';
import { wildBodies } from './wild-bodies.mjs';

test('3D form: every wild dragon of a kind that has a form gets its body, with all it has of its own (3 of 3)', () => wildBodies(2));
