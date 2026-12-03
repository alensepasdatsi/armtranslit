// node tests/test.js — checks the JS library against tests/cases.json
const { armtranslit } = require('../lib/js/armtranslit.js');
const cases = require('./cases.json');
let fail = 0;
for (const c of cases) {
  const got = armtranslit(c.scheme, c.input);
  if (got !== c.expected) { fail++; console.log(`FAIL ${c.scheme}: ${c.input} → ${got} (want ${c.expected})`); }
}
console.log(`${cases.length - fail}/${cases.length} passed`);
process.exit(fail ? 1 : 0);
