// A small word list for passphrase mode.
//
// 250 common English words, ten for each letter except X: the only short words
// that start with x are obscure enough that nobody would type them.
//
// This list is deliberately small so it can be read and checked. That is also
// its weakness: 250 words is 7.97 bits per word, while the Diceware list of
// 7776 words is 12.93 bits per word. See README.md, "Passphrases".
//
// Rules for anyone adding words: lowercase a-z only, 3 to 8 letters, one
// spelling that most people would type the same way, and no word already here.

export const WORDS = [
  // a
  "able", "about", "above", "actor", "adapt", "admit", "adopt", "after", "again", "agent",
  // b
  "bacon", "badge", "bagel", "baker", "bamboo", "banjo", "barn", "basil", "batch", "beach",
  // c
  "cabin", "cable", "cactus", "camel", "candy", "canoe", "cargo", "carpet", "carry", "carve",
  // d
  "daily", "dairy", "daisy", "dance", "datum", "deal", "debut", "decay", "delay", "delta",
  // e
  "eager", "eagle", "early", "earth", "easel", "ebony", "echo", "edge", "edit", "eight",
  // f
  "fable", "fact", "fairy", "faith", "false", "fancy", "farm", "fast", "fatal", "fault",
  // g
  "gable", "gain", "game", "gate", "gear", "gecko", "geese", "gem", "gene", "ghost",
  // h
  "habit", "hair", "half", "hall", "halo", "halt", "hand", "happy", "hard", "harm",
  // i
  "ice", "icon", "idea", "idle", "igloo", "image", "index", "ink", "inlet", "inner",
  // j
  "jacket", "jade", "jaguar", "jail", "jam", "jar", "jaw", "jazz", "jeans", "jelly",
  // k
  "kale", "kayak", "keen", "keep", "kelp", "kennel", "kept", "kettle", "key", "kick",
  // l
  "label", "labor", "lace", "ladder", "lagoon", "lake", "lamb", "lamp", "lance", "lantern",
  // m
  "machine", "magic", "magnet", "mail", "main", "major", "make", "mango", "manor", "mantle",
  // n
  "nail", "name", "napkin", "narrow", "nation", "native", "navy", "near", "neat", "neck",
  // o
  "oak", "oat", "obey", "object", "ocean", "odd", "offer", "office", "often", "oil",
  // p
  "pack", "paddle", "page", "paint", "pair", "palace", "palm", "panda", "panel", "panic",
  // q
  "quartz", "queen", "query", "quest", "queue", "quick", "quiet", "quilt", "quirk", "quiz",
  // r
  "rabbit", "race", "rack", "radar", "radio", "rail", "rain", "raise", "raisin", "rake",
  // s
  "saddle", "safe", "sail", "salad", "salmon", "salt", "same", "sand", "satin", "sauce",
  // t
  "table", "tackle", "tactic", "tag", "tail", "take", "talent", "talk", "tall", "tame",
  // u
  "udder", "ugly", "ultra", "uncle", "under", "uniform", "union", "unit", "unite", "unity",
  // v
  "vacant", "vague", "valid", "valley", "value", "valve", "vanilla", "vapor", "vase", "vast",
  // w
  "wade", "wafer", "wagon", "waist", "wait", "wake", "walk", "wall", "walnut", "wand",
  // y
  "yacht", "yak", "yam", "yard", "yarn", "yawn", "year", "yeast", "yellow", "yoga",
  // z
  "zebra", "zero", "zest", "zigzag", "zinc", "zipper", "zodiac", "zone", "zoo", "zoom",
];
