import test from 'node:test';
import assert from 'node:assert/strict';

test('a painted dragon is covered by a screen opened over it, not by its own screen or a panel inside it', async () => {
    const { covered } = await import('../src/dragons/painted/canvas.js');
    // elements as far as the rule looks at them: what holds what
    const element = (holds = [], dialog = null) => ({ contains: (other) => holds.includes(other), closest: () => dialog });
    const loose = element(); // on the start screen or the map: in no screen
    assert.equal(covered(loose, null), false, 'nothing is open');
    assert.equal(covered(loose, element()), true, 'a game over the start screen');
    const inGame = element(), game = element([inGame]);
    Object.assign(inGame, element([], game));
    assert.equal(covered(inGame, game), false, 'the dragon of the game on top');
    const panel = element(), home = element([panel]), inHome = element([], home);
    home.contains = (other) => other === panel || other === inHome;
    assert.equal(covered(inHome, panel), false, 'a panel inside the home leaves the home\'s dragon moving');
    assert.equal(covered(inHome, element()), true, 'a game over the home');
});

