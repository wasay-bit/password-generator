// Passphrase mode: a few random words from lib/wordlist.js joined together.
//
// The point of a passphrase is that a person can hold it in their head without
// writing it down. It is not stronger than random characters of the same
// length; usually it is weaker. scripts/passphrase-table.js prints the
// comparison, and README.md explains what it means.

import { randomInt, defaultFill, strengthLabel } from "./generator.js";
import { WORDS } from "./wordlist.js";

export const MIN_WORDS = 3;
export const MAX_WORDS = 12;
export const DEFAULT_WORDS = 5;
export const DEFAULT_SEPARATOR = "-";
export const MAX_SEPARATOR = 3;

// The Diceware list, for comparison. It is not shipped here; the number is
// enough to work out what a real passphrase would cost to guess.
export const DICEWARE_WORDS = 7776;

// Each word is chosen from the whole list independently, so it carries
// log2(listSize) bits. Drawing is with replacement, exactly like rolling dice:
// a repeated word is possible and does not weaken the maths.
export function passphraseEntropy(wordCount, listSize = WORDS.length) {
  if (!Number.isInteger(wordCount) || wordCount < 1) return 0;
  if (!Number.isInteger(listSize) || listSize < 2) return 0;
  return Math.floor(wordCount * Math.log2(listSize));
}

// How much entropy each character the user has to type is worth. This is the
// number that makes passphrases look bad, and it is the honest one.
export function bitsPerCharacter(entropy, typedLength) {
  if (!typedLength) return 0;
  return Math.round((entropy / typedLength) * 100) / 100;
}

// Builds a passphrase. Returns the same { ..., error } shape the rest of the
// project uses: bad settings are reported, not thrown.
export function generatePassphrase(options = {}, fill = defaultFill) {
  const wordCount = options.words ?? DEFAULT_WORDS;
  const separator = options.separator ?? DEFAULT_SEPARATOR;
  const capitalize = Boolean(options.capitalize);

  if (!Number.isInteger(wordCount) || wordCount < MIN_WORDS || wordCount > MAX_WORDS) {
    return { passphrase: "", words: [], entropy: 0, bitsPerCharacter: 0, error: `Use ${MIN_WORDS} to ${MAX_WORDS} words.` };
  }
  if (typeof separator !== "string" || separator.length > MAX_SEPARATOR) {
    return { passphrase: "", words: [], entropy: 0, bitsPerCharacter: 0, error: `The separator can be up to ${MAX_SEPARATOR} characters.` };
  }

  const picked = [];
  for (let i = 0; i < wordCount; i++) {
    const word = WORDS[randomInt(WORDS.length, fill)];
    picked.push(capitalize ? word[0].toUpperCase() + word.slice(1) : word);
  }

  const passphrase = picked.join(separator);
  const entropy = passphraseEntropy(wordCount);

  return {
    passphrase,
    words: picked,
    entropy,
    bitsPerCharacter: bitsPerCharacter(entropy, passphrase.length),
    strength: strengthLabel(entropy),
    error: "",
  };
}
