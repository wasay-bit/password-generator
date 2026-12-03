# Write-up: Password Generator

> **Authorship:** Written by AI (Claude) as a practice project.

## The problem

Most "password generator" code looks fine and is subtly wrong. Two mistakes are common:

1. **`Math.random()`.** It is fast and convenient, and it is not unpredictable. A password built from it can be reproduced by someone who knows roughly when it was made.
2. **Modulo bias.** `randomValue % poolSize` is the obvious way to pick a character. When the pool size does not divide the random range evenly, the first few characters come up more often than the rest. The loss is small per character and real over twenty characters.

Neither mistake shows up in a demo. Both show up in tests, if the tests are written to catch them.

## What I built

- A core module (`lib/generator.js`) with the random source injected, so tests can force exact outcomes.
- A command-line tool and a browser page on top of it.
- A table of entropy for different settings, generated from the real character sets rather than typed by hand.
- 23 tests covering the random range, the discarded draws, the character mix, the error cases, the entropy arithmetic, and the sync between the browser copy and the core.

## Decisions worth explaining

- **The random source is a parameter.** `randomInt(max, fill)` takes the fill function, defaulting to the cryptographic one. That is what makes the bias test possible: the test supplies a scripted value and asserts it is thrown away.
- **The test bans `Math.random` by making it throw.** A test that merely checks the output looks random would pass with `Math.random`. Replacing it with a function that throws turns "did we use the right source" into a hard pass or fail.
- **The README table is tested.** `scripts/entropy-table.js` computes the table from `lib/generator.js`, and `test/entropy-table.test.js` pins the numbers the README quotes. Documentation that disagrees with the code is a bug, so it is tested like one.
- **The browser copy is checked, not trusted.** The Gadget platform runs `client.js` as a single file, so it cannot import the core. Rather than accept the duplication, `test/sync.test.js` compares the character sets, the look-alike pattern and the strength thresholds between the two files.
- **Look-alikes are removed by default.** A password a person has to type into a device is worse if `l` and `1` are indistinguishable. The table shows the cost: 2 bits at 20 characters.

## What the numbers show

- Length beats complexity. 12 → 24 characters in the default set adds 76 bits; adding symbols to a 12-character lowercase password adds 21.
- The look-alike filter is nearly free: 87 characters down to 81 costs 2 bits at 20 characters.
- The default 20 characters reach 126 bits, which clears the project's "Very strong" threshold of 100.

## What I learned

- The interesting bugs in a generator are invisible in its output. Testing them needs the randomness to be injectable, which changes the design, not just the tests.
- Entropy is arithmetic, not opinion. Writing the table as a script that reads the real character sets removed a whole class of "the README says 120" errors. It said 120; the real figure was 126.
- Duplicated logic across two runtimes needs a test that compares the copies, or it drifts.

## Limits

- The entropy figure describes the generator, not the password's fate. A 126-bit password that is reused, phished, or typed into a compromised machine is still lost.
- No defence against a bad random source in the browser. If the platform's crypto is broken, this project is broken with it.
- Not audited. The character sets and thresholds are reasonable choices, not a standard.

## Next steps I would take

- Add a passphrase mode (word list, four to six words) and compare bits per character typed.
- Test the browser page in a headless browser, so `client.js` is exercised rather than only compared.
- Add a check that no generated password is ever written to a log or a file, as a regression test.
