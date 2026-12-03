# Password Generator

A password generator that follows common security practices. Nothing is stored or sent over the network. It comes in two forms: a browser page, and a command-line tool.

> **Authorship:** Written by AI (Claude) as a practice project. The password rules are simple examples, and the project has not been audited.

## The problem

"Use a strong password" is advice, not a tool. Two things make a generated password strong, and both are easy to get wrong in code:

- **Where the randomness comes from.** `Math.random()` is predictable enough that a password built from it can be guessed. It must come from the platform's cryptographic source.
- **How the random numbers are turned into characters.** Taking a random number modulo the pool size quietly favours some characters over others, which shaves real strength off every password.

This project gets both right, shows the arithmetic behind the strength estimate, and tests the parts that are easy to break.

## Quick start

**Browser:** open the Gadget page, or open `client.js` in a page that runs it.

**Command line** (Node.js 18 or newer, no packages needed):

```bash
node cli.js                        # one 20-character password
node cli.js --length 32 --count 5  # five 32-character passwords
node cli.js --no-symbols           # letters and digits only
node cli.js --help                 # all options
```

**Tests:**

```bash
npm test
```

## How strong is it?

Entropy in bits is length × log₂(pool size), rounded down. Each extra bit doubles the number of passwords an attacker has to try. The numbers below come from `lib/generator.js` itself, and a test fails if the code and this table ever disagree.

| Character set | Pool | 12 chars | 16 chars | 20 chars | 24 chars | 32 chars |
|---|---|---|---|---|---|---|
| Lowercase only | 24 | 55 | 73 | 91 | 110 | 146 |
| Lowercase + digits | 32 | 60 | 80 | 100 | 120 | 160 |
| All four (default) | 81 | 76 | 101 | 126 | 152 | 202 |
| All four, look-alikes kept | 87 | 77 | 103 | 128 | 154 | 206 |

Two things worth reading off that table:

- **Length does more than symbols.** Going from 12 to 24 characters in the default set adds 76 bits. Adding symbols to a 12-character lowercase password adds 21. Length is the cheaper lever.
- **The look-alike filter costs very little.** Removing characters that are easy to misread drops the pool from 87 to 81, which is 2 bits at 20 characters. That is a good trade for a password someone has to type.

The generator labels a password Weak under 60 bits, Reasonable from 60, Strong from 80, and Very strong from 100. The default 20 characters reach 126.

## Design choices

- **Secure randomness.** Uses the platform's cryptographic random source (`crypto.getRandomValues`), never `Math.random`. A test replaces `Math.random` with a function that throws, so the code fails loudly if it ever reaches for it.
- **No modulo bias.** A 32-bit random number taken modulo 81 does not divide evenly, so the low characters would come up slightly more often. Draws from the leftover top of the range are thrown away and redrawn (rejection sampling), and a test proves the discarded value is discarded.
- **Guaranteed character mix.** If several character types are selected, every password contains at least one of each. The result is shuffled, so those characters are not always at the start.
- **Entropy estimate.** Shows roughly how many bits the length and character set provide, using the table above.
- **No storage.** Passwords exist only in memory and are never logged, saved, or sent anywhere.
- **Look-alike filter.** Optionally removes characters that are easy to confuse (0, O, 1, l, I).

## Files

- `lib/generator.js`: the tested core (random numbers, character sets, generation, strength labels).
- `cli.js`: the command-line tool. Uses `lib/generator.js`.
- `client.js`: the browser page. Runs as a single file in the Gadget, so it keeps its own copy of the rules.
- `server.js`: a placeholder for the Gadget platform. It doesn't handle passwords.
- `scripts/entropy-table.js`: prints the table above from the real character sets.
- `test/generator.test.js`: tests for the core: randomness, rejection sampling, character rules, errors, entropy, and strength labels.
- `test/entropy-table.test.js`: checks the table, so the README cannot drift away from the code.
- `test/sync.test.js`: checks that `client.js` matches the character sets and strength thresholds in the core.
- `LEARNING.md`: a walkthrough of how the code works.
- `WRITEUP.md`: what the project shows and what it doesn't.

## Tests and CI

Tests run with `npm test`. They also run automatically on every push and pull request through GitHub Actions (`.github/workflows/tests.yml`).

## Limitations

- The entropy figure assumes the generator is working correctly. It measures the generator's randomness, not how well a password resists cracking. A password with 126 bits of entropy is still weak if it is reused.
- The browser copy of the rules is not imported from the core, because of how the Gadget runs. `test/sync.test.js` catches drift in the key values, not every change.
- Anything shown on screen is only as safe as the device and browser it runs on.
- It's not audited. Use a password manager for real accounts.
