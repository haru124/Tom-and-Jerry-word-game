const assert = require('assert'), C = require('../core/game.js'), words = require('../data/words.json');
assert.deepStrictEqual(C.scoreGuess('soup', 'surf'), { tom: 1, jerry: 1 }); // example from the original rules
assert.deepStrictEqual(C.scoreGuess('soup', 'soup'), { tom: 4, jerry: 0 });
assert.deepStrictEqual(C.scoreGuess('soup', 'abcd'), { tom: 0, jerry: 0 });
assert.deepStrictEqual(C.scoreGuess('soup', 'oups'), { tom: 0, jerry: 4 });
assert(words.length >= 1000 && words.every(w => w.length === 4 && C.hasUniqueLetters(w)));
const g = C.newGame(['soup'], 'expert', () => 0);
assert.strictEqual(g.maxGuesses, 5);
assert.strictEqual(C.checkGuess(g, 'abc').reason, 'short');
assert.strictEqual(C.checkGuess(g, 'ab1d').reason, 'letters');
assert.strictEqual(C.checkGuess(g, 'ball').reason, 'repeat');
C.submitGuess(g, 'surf'); assert.strictEqual(C.checkGuess(g, 'SURF').reason, 'dupe');
C.submitGuess(g, 'soup'); assert.strictEqual(g.status, 'won');
const h = C.newGame(['soup'], 'expert', () => 0); ['abcd', 'efgh', 'ijkl', 'mnqr', 'tvwx'].forEach(w => C.submitGuess(h, w));
assert.strictEqual(h.status, 'lost');
assert.strictEqual(C.LIVES.beginner, 15);
console.log('all core tests passed (' + words.length + ' answer words)');
