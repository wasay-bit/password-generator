import { test } from "node:test";
import assert from "node:assert/strict";
import { table, LENGTHS } from "../scripts/entropy-table.js";
import { entropyBits } from "../lib/generator.js";

const rows = table();
const row = (name) => rows.find((r) => r.name === name);

test("the pool sizes match the character sets", () => {
  // Lowercase 26 minus o and l; digits 10 minus 0 and 1; all four with the
  // look-alike filter on and off.
  assert.equal(row("Lowercase only").poolSize, 24);
  assert.equal(row("Lowercase + digits").poolSize, 32);
  assert.equal(row("All four (default)").poolSize, 81);
  assert.equal(row("All four, look-alikes kept").poolSize, 87);
});

test("every row has one value per length", () => {
  for (const r of rows) assert.equal(r.bits.length, LENGTHS.length);
});

test("the bits are length times log2 of the pool, rounded down", () => {
  for (const r of rows) {
    r.bits.forEach((bits, i) => {
      assert.equal(bits, entropyBits(LENGTHS[i], r.poolSize), `${r.name} at length ${LENGTHS[i]}`);
    });
  }
});

test("the table values the README quotes are correct", () => {
  // These are the numbers in README.md. If a character set changes, this fails.
  assert.deepEqual(row("All four (default)").bits, [76, 101, 126, 152, 202]);
  assert.deepEqual(row("Lowercase only").bits, [55, 73, 91, 110, 146]);
  assert.deepEqual(row("Lowercase + digits").bits, [60, 80, 100, 120, 160]);
});

test("a bigger pool and a longer password both add bits", () => {
  const all = row("All four (default)").bits;
  const lower = row("Lowercase only").bits;
  for (let i = 0; i < LENGTHS.length; i++) assert.ok(all[i] > lower[i]);
  for (let i = 1; i < all.length; i++) assert.ok(all[i] > all[i - 1]);
});

test("the default settings clear the documented thresholds at 20 characters", () => {
  const bits = row("All four (default)").bits[LENGTHS.indexOf(20)];
  assert.ok(bits >= 100, `20 characters should reach 100 bits, got ${bits}`);
});
