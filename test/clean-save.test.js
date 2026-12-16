// Plain text only (house rule): a pasted save code can't smuggle HTML or code into the game.
// Run: node test/clean-save.test.js   (pulls cleanSave() straight out of index.html)
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const body = src.slice(src.indexOf('function cleanSave('), src.indexOf('\n}\n', src.indexOf('function cleanSave(')) + 2);
const cleanSave = new Function(body + '\nreturn cleanSave;')();

const out = cleanSave({ items: ['a'], money: 5, club: '<img src=x onerror=alert(1)>"Club" with a very long name past 28', dealer: { name: '<svg onload=alert(1)>', id: 'lex' },
  ['__proto__']: { polluted: 1 }, ['x" onmouseover="y']: 1, n: Infinity, list: [1, '<b>', null, true] });
assert.strictEqual(out.club, 'img src=x onerror=alert(1)”C', 'club: no brackets, quotes made curly, capped at 28');
assert.strictEqual(out.dealer.name, 'svg onload=alert(1)');
assert.strictEqual(out.dealer.id, 'lex');
assert.strictEqual({}.polluted, undefined, 'no prototype pollution');
assert(!Object.keys(out).some(k => /["<>]/.test(k)), 'odd keys dropped');
assert.strictEqual(out.n, 0);
assert.deepStrictEqual(out.list, [1, 'b', null, true]);
const plain = { items: [{ id: 'felt', at: 3 }], money: 120, club: 'Tony’s Back Room', met: { lou: 2 }, log: ['Lou won $40.'] };
assert.deepStrictEqual(cleanSave(plain), plain, 'an ordinary save comes through unchanged');
console.log('clean save: all passed');
