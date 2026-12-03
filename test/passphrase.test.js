import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MIN_WORDS,
  MAX_WORDS,
  DICEWARE_WORDS,
  passphraseEntropy,
  bitsPerCharacter,
  generatePassphrase,
} from "../lib/passphrase.js";
import { WORDS } from "../lib/wordlist.js";
import { rows } from "../scripts/passphrase-table.js";

// A fill that always returns the same 32-bit value, so a run is repeatable.
const fixed = (value) => (buf) => {
  buf[0] = value;
  return buf;
};

test("the word list is 250 distinct lowercase words", () => {
  assert.equal(WORDS.length, 250);
  assert.equal(new Set(WORDS).size, 250, "no duplicate words");
  for (const word of WORDS) {
    assert.match(word, /^[a-z]{3,8}$/, `${word} should be 3-8 lowercase letters`);
  }
});

test("every word is ten per starting letter, except x", () => {
  const counts = {};
  for (const word of WORDS) counts[word[0]] = (counts[word[0]] ?? 0) + 1;
  assert.equal(counts.x, undefined, "x is left out on purpose");
  for (const [letter, count] of Object.entries(counts)) {
    assert.equal(count, 10, `${letter} has ${count} words`);
  }
});

test("a word from this list is worth about 8 bits", () => {
  assert.equal(passphraseEntropy(1), 7); // floor of 7.97
  assert.equal(passphraseEntropy(5), 39);
  assert.equal(passphraseEntropy(6), 47);
  assert.equal(passphraseEntropy(8), 63);
});

test("a bigger list is worth more per word", () => {
  assert.equal(passphraseEntropy(6, DICEWARE_WORDS), 77);
  assert.equal(passphraseEntropy(8, DICEWARE_WORDS), 103);
  assert.ok(passphraseEntropy(6, DICEWARE_WORDS) > passphraseEntropy(6, WORDS.length));
});

test("entropy rises with every word and refuses nonsense", () => {
  for (let n = 2; n <= 10; n++) {
    assert.ok(passphraseEntropy(n) > passphraseEntropy(n - 1));
  }
  assert.equal(passphraseEntropy(0), 0);
  assert.equal(passphraseEntropy(2.5), 0);
  assert.equal(passphraseEntropy(5, 1), 0);
});

test("bits per character is the ratio, rounded to two places", () => {
  assert.equal(bitsPerCharacter(126, 20), 6.3);
  assert.equal(bitsPerCharacter(39, 27), 1.44);
  assert.equal(bitsPerCharacter(100, 0), 0);
});

test("a passphrase has the words asked for, joined by the separator", () => {
  const r = generatePassphrase({ words: 6 }, fixed(7));
  assert.equal(r.error, "");
  assert.equal(r.words.length, 6);
  assert.equal(r.passphrase, r.words.join("-"));
  assert.equal(r.passphrase.split("-").length, 6);
});

test("every word comes from the list", () => {
  const r = generatePassphrase({ words: 10 });
  for (const word of r.words) assert.ok(WORDS.includes(word), `${word} is not in the list`);
});

test("the separator can be changed or removed", () => {
  assert.equal(generatePassphrase({ words: 4, separator: " " }).passphrase.split(" ").length, 4);
  assert.equal(generatePassphrase({ words: 4, separator: "" }).passphrase.length > 0, true);
});

test("capitalising is cosmetic and adds no entropy", () => {
  const plain = generatePassphrase({ words: 5 }, fixed(3));
  const caps = generatePassphrase({ words: 5, capitalize: true }, fixed(3));
  assert.equal(caps.entropy, plain.entropy);
  for (const word of caps.words) assert.match(word, /^[A-Z][a-z]+$/);
  assert.equal(caps.passphrase.toUpperCase(), plain.passphrase.toUpperCase());
});

test("the same random values give the same passphrase", () => {
  const a = generatePassphrase({ words: 6 }, fixed(11));
  const b = generatePassphrase({ words: 6 }, fixed(11));
  assert.equal(a.passphrase, b.passphrase);
});

test("words are drawn with replacement, like dice", () => {
  // One fixed random value always picks the same word, which is what rolling
  // the same number repeatedly would do. Repeats are expected, not a bug.
  const r = generatePassphrase({ words: 4 }, fixed(5));
  assert.equal(new Set(r.words).size, 1);
});

test("a different random value gives a different word", () => {
  const a = generatePassphrase({ words: 3 }, fixed(5));
  const b = generatePassphrase({ words: 3 }, fixed(200));
  assert.notEqual(a.passphrase, b.passphrase);
});

test("bad settings are reported, not thrown", () => {
  assert.match(generatePassphrase({ words: MIN_WORDS - 1 }).error, /3 to 12 words/);
  assert.match(generatePassphrase({ words: MAX_WORDS + 1 }).error, /3 to 12 words/);
  assert.match(generatePassphrase({ words: 5, separator: "----" }).error, /separator/);
  assert.equal(generatePassphrase({ words: 5 }).passphrase.length > 0, true);
});

test("the comparison table covers both kinds of secret", () => {
  const table = rows();
  assert.equal(table.length, 10);
  for (const row of table) {
    assert.ok(row.bits > 0);
    assert.ok(row.typed > 0);
    assert.ok(row.bitsPerCharacter > 0);
  }
  const random = table.filter((r) => r.name.includes("random characters"));
  const passphrase = table.filter((r) => r.name.includes("words from this list"));
  // The honest result: a passphrase from a small list is worth less per
  // character typed than random characters.
  const bestPassphrase = Math.max(...passphrase.map((r) => r.bitsPerCharacter));
  const worstRandom = Math.min(...random.map((r) => r.bitsPerCharacter));
  assert.ok(bestPassphrase < worstRandom);
});
