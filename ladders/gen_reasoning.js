#!/usr/bin/env node
"use strict";
// REASONING LADDER (🧠 Thinking puzzles) — generator. Andrew's ask 2026-12-13: "I want the COGAT type questions to be one long
// string that could be different levels that a kid could enroll in." One ladder, Level 1 (≈1st grade) → Level 8 (≈8th grade),
// each level 90 puzzles in three stages that get harder, a third from each of the three kinds of reasoning:
//   V  word reasoning     VA word pairs (analogies) · VC which one goes with these · VO which one does not belong · VS fill the blank
//   Q  number reasoning   NS number series · NA number pairs · NP number puzzles  (the same shapes and text as number_thinking.json,
//                         so its blind checker can solve them — check_reasoning.js hands them over)
//   N  picture reasoning  FM picture grids (matrices) · FS what comes next · FC which picture goes with these
// Every item is ORIGINAL: written from the word lists and rules below, never copied from a test. The 4th- and 6th-grade word
// reasoning reuses the family's own reviewed CogAT-style banks (ellis_cogat_bank.json, lincoln_cogat_bank.json — their
// analogies, sentences and word groups), which were also written here, not copied.
// Deterministic: same seed → byte-identical file. No dependencies.
//
// Item shape: { o, bat, type, st, lv, ask, text, c[], ans, rule, say?, fig? }
//   o      order inside the level (1…90): V, Q, N take turns, so any 6 in a row are 2 of each
//   bat    V | Q | N       type   as above        st  stage 1–3 (easy → hard)
//   ask    the instruction line printed above the puzzle ("Which one goes with these?")
//   text   the puzzle's words (V, Q) or the instruction again (N)
//   c      choices: words / numbers as strings, or for N a figure recipe each
//   ans    the letter of the one right choice     rule  one plain line for the grown-up's answer page
//   say    Levels 1–2: the words a grown-up reads aloud
//   fig    N only: { grid: [[f…]…] with one null } | { row: [f…, null] } | { set: [f, f, f] }
//          a figure f = { s: shape, f: fill, z: size 1–3, n: how many, r: turn in degrees, i?: { s, f } a shape inside }
//          shapes: circle square triangle diamond star hexagon cross arrow half · fills: w white, b black, g grey, s stripes
// Run: node ladders/gen_reasoning.js   (then node ladders/check_reasoning.js)

const fs = require("fs"), path = require("path");
const SEED = 20261213;
const OUT = path.join(__dirname, "reasoning.json");
const ROOT = path.join(__dirname, "..");
const MINUS = "−";

// ── seeded random ─────────────────────────────────────────────────────────
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let R = mulberry32(SEED);
const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = a => a[Math.floor(R() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = x => { x = Math.round(x * 1e6) / 1e6; if (Object.is(x, -0)) x = 0; return (x < 0 ? MINUS : "") + String(Math.abs(x)); };
const P = x => (x < 0 ? "(" + fmt(x) + ")" : fmt(x));
const LET = "ABCDE";

const LEVELS = ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"];
const LN = lv => LEVELS.indexOf(lv) + 1;                    // g1 → 1
const NCH = lv => (LN(lv) <= 2 ? 4 : 5);                    // choices: 4 at Levels 1–2, 5 from Level 3
const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

// Where the right answer sits: dealt from a shuffled bag per level and kind, so every letter is used about equally.
let TARGET = 0;
function bagFor(n, count) { const b = []; while (b.length < count) for (let i = 0; i < n; i++) b.push(i); return shuffle(b.slice(0, count)); }
// Put the answer at TARGET among the others (mixed). Used for words and pictures.
function place(ans, others, n) {
  const o = shuffle(others).slice(0, n - 1), at = Math.min(TARGET, o.length);
  o.splice(at, 0, ans);
  return { c: o, ans: LET.charAt(at) };
}
// Numbers: answer + mistakes + near misses, all different, sorted low → high, about TARGET of them below the answer.
function numChoices(ans, mistakes, n, o) {
  o = o || {};
  const min = o.min == null ? -Infinity : o.min, seen = new Set([fmt(ans)]), pool = [];
  const add = v => { if (!Number.isFinite(v) || v < min) return; v = Math.round(v * 1e6) / 1e6;
    if (o.int !== false && Number.isInteger(ans) && !Number.isInteger(v)) return; if (!Number.isInteger(Math.round(v * 100 * 1e4) / 1e4)) return;
    const k = fmt(v); if (seen.has(k)) return; seen.add(k); pool.push(v); };
  mistakes.forEach(add);
  for (let d = 1; pool.length < 12 && d < 40; d++) { add(ans + d); add(ans - d); }
  const below = pool.filter(v => v < ans), above = pool.filter(v => v > ans);
  let t = Math.min(TARGET, n - 1);
  t = Math.min(t, below.length); if (n - 1 - t > above.length) t = n - 1 - above.length;
  const pickNear = (arr, k) => arr.slice(0, Math.max(k, 0));   // the named mistakes come first in pool order
  const ch = pickNear(below, t).concat(pickNear(above, n - 1 - t)).concat([ans]).sort((a, b) => a - b);
  return { c: ch.map(fmt), ans: LET.charAt(ch.indexOf(ans)) };
}

// ═════════════════════════════════════════════════════════════════════════
// V — WORD REASONING
// ═════════════════════════════════════════════════════════════════════════
// Word pairs, one list per relation. [a, b, from-level, also-right?] — also-right: other words that would ALSO fit a → ?, never
// offered as a wrong choice. A relation's `sym` means it works both ways (opposites, same-meaning).
const REL = {
  baby: { name: "a grown animal and its baby", pairs: [
    ["cow", "calf", 1], ["dog", "puppy", 1], ["cat", "kitten", 1], ["sheep", "lamb", 1], ["hen", "chick", 1], ["duck", "duckling", 1],
    ["horse", "foal", 2, ["colt", "pony"]], ["pig", "piglet", 1], ["bear", "cub", 1], ["frog", "tadpole", 2], ["deer", "fawn", 3],
    ["kangaroo", "joey", 3], ["goose", "gosling", 3], ["owl", "owlet", 4], ["swan", "cygnet", 6], ["eagle", "eaglet", 4], ["seal", "pup", 4], ["butterfly", "caterpillar", 2, ["larva"]]] },
  home: { name: "an animal and its home", pairs: [
    ["bird", "nest", 1], ["bee", "hive", 1], ["spider", "web", 1], ["horse", "stable", 2, ["barn"]], ["rabbit", "burrow", 2, ["hutch", "hole"]],
    ["bear", "den", 2, ["cave"]], ["ant", "anthill", 1, ["colony"]], ["pig", "pen", 1, ["sty", "barn"]], ["beaver", "lodge", 4, ["dam"]],
    ["fish", "aquarium", 2, ["pond", "bowl", "tank", "lake", "sea", "ocean", "river"]], ["dog", "doghouse", 1, ["kennel"]], ["eagle", "aerie", 7, ["nest"]], ["mole", "tunnel", 3, ["burrow", "hole"]], ["chicken", "coop", 3, ["barn"]]] },
  opp: { name: "opposites", sym: true, pairs: [
    ["hot", "cold", 1], ["big", "small", 1, ["little", "tiny"]], ["up", "down", 1], ["day", "night", 1], ["wet", "dry", 1], ["fast", "slow", 1],
    ["happy", "sad", 1], ["full", "empty", 1], ["tall", "short", 1], ["loud", "quiet", 1, ["soft"]], ["top", "bottom", 1], ["push", "pull", 1],
    ["early", "late", 2], ["heavy", "light", 2], ["rough", "smooth", 2], ["asleep", "awake", 2], ["float", "sink", 2], ["wide", "narrow", 3],
    ["deep", "shallow", 3], ["brave", "afraid", 3, ["scared", "cowardly", "fearful", "timid"]], ["sharp", "dull", 3], ["sweet", "sour", 3, ["bitter"]],
    ["ancient", "modern", 5], ["generous", "selfish", 4, ["stingy"]], ["scarce", "plentiful", 5, ["abundant"]], ["timid", "bold", 5, ["brave"]],
    ["expand", "shrink", 5, ["contract"]], ["vague", "precise", 6, ["clear", "exact"]], ["humble", "arrogant", 6, ["proud", "boastful"]],
    ["transparent", "opaque", 7], ["novice", "expert", 7], ["temporary", "permanent", 6], ["frugal", "wasteful", 7, ["extravagant"]],
    ["candid", "evasive", 8, ["secretive"]], ["benevolent", "cruel", 8, ["malevolent", "wicked"]], ["obscure", "famous", 7, ["well-known", "obvious"]],
    ["praise", "criticize", 6, ["blame", "scold"]], ["victory", "defeat", 4, ["loss"]], ["accept", "refuse", 4, ["reject", "decline"]],
    ["ascend", "descend", 7], ["include", "exclude", 6], ["increase", "decrease", 5, ["reduce", "lessen"]]] },
  same: { name: "words that mean the same", sym: true, pairs: [
    ["begin", "start", 3], ["shut", "close", 2], ["quick", "fast", 2, ["speedy", "rapid"]], ["glad", "happy", 2], ["little", "small", 2, ["tiny"]],
    ["brave", "courageous", 4, ["bold", "fearless"]], ["rare", "uncommon", 4, ["scarce"]], ["gather", "collect", 5], ["reply", "answer", 4, ["respond"]],
    ["reluctant", "unwilling", 6, ["hesitant"]], ["abundant", "plentiful", 6], ["candid", "frank", 7, ["honest"]], ["fleeting", "brief", 7, ["short"]],
    ["sluggish", "slow", 6], ["enormous", "huge", 4, ["giant", "vast"]], ["weary", "tired", 5], ["peculiar", "strange", 6, ["odd", "unusual"]],
    ["vanish", "disappear", 5], ["ponder", "think", 7, ["consider", "wonder"]], ["meager", "scanty", 8, ["small", "slight"]], ["diligent", "hardworking", 7],
    ["ample", "enough", 8, ["plenty", "sufficient"]], ["concise", "brief", 8, ["short"]]] },
  tool: { name: "a worker and a tool they use", pairs: [
    ["painter", "brush", 1, ["paint"]], ["writer", "pen", 1, ["pencil", "paper"]], ["barber", "scissors", 2, ["comb", "razor"]], ["carpenter", "hammer", 2, ["saw", "nail", "nails"]],
    ["gardener", "rake", 2, ["shovel", "hoe", "trowel", "hose"]], ["photographer", "camera", 2], ["dentist", "drill", 3, ["mirror"]], ["scientist", "microscope", 3, ["beaker"]],
    ["astronomer", "telescope", 4], ["sculptor", "chisel", 5, ["clay"]], ["surgeon", "scalpel", 6], ["conductor", "baton", 6], ["plumber", "wrench", 3, ["plunger"]],
    ["knight", "sword", 2, ["shield", "lance"]], ["firefighter", "hose", 2, ["ladder", "axe"]], ["chef", "pan", 2, ["knife", "pot", "spoon", "oven", "whisk"]], ["doctor", "stethoscope", 3, ["thermometer"]]] },
  place: { name: "a worker and where they work", pairs: [
    ["teacher", "school", 1, ["classroom"]], ["doctor", "hospital", 1, ["clinic", "office"]], ["chef", "kitchen", 2, ["restaurant"]], ["pilot", "cockpit", 4, ["airplane", "plane"]],
    ["librarian", "library", 2], ["farmer", "farm", 1, ["field", "barn"]], ["judge", "courtroom", 4, ["court"]], ["sailor", "ship", 2, ["boat", "sea"]],
    ["actor", "stage", 3, ["theater"]], ["scientist", "laboratory", 5, ["lab"]], ["banker", "bank", 2], ["miner", "mine", 3], ["astronaut", "spacecraft", 5, ["rocket", "space", "station"]]] },
  part: { name: "a part and the whole thing", pairs: [
    ["petal", "flower", 1], ["wheel", "car", 1, ["bike", "bus", "truck", "wagon"]], ["page", "book", 1], ["finger", "hand", 1], ["toe", "foot", 1], ["leaf", "tree", 1, ["plant"]],
    ["wing", "bird", 1, ["airplane", "plane"]], ["room", "house", 2, ["building"]], ["key", "piano", 3, ["keyboard"]], ["chapter", "book", 3, ["novel"]],
    ["stanza", "poem", 6], ["spoke", "wheel", 5], ["star", "constellation", 6, ["galaxy"]], ["island", "archipelago", 8], ["player", "team", 3],
    ["word", "sentence", 3], ["slice", "pie", 2, ["loaf", "pizza", "cake"]], ["brick", "wall", 3, ["house"]], ["note", "melody", 6, ["song", "chord", "scale"]]] },
  does: { name: "a thing and what it is used for", pairs: [
    ["scissors", "cut", 1], ["broom", "sweep", 1], ["pen", "write", 1], ["shovel", "dig", 1], ["soap", "wash", 1, ["clean"]], ["key", "unlock", 2, ["open", "lock"]],
    ["needle", "sew", 2, ["stitch"]], ["spoon", "stir", 2, ["eat", "scoop"]], ["ruler", "measure", 3], ["glue", "stick", 2, ["attach"]], ["eraser", "erase", 2],
    ["oven", "bake", 2, ["cook", "roast"]], ["telescope", "magnify", 6, ["observe", "see"]], ["thermometer", "measure", 5], ["sponge", "absorb", 6, ["soak", "wipe", "clean"]], ["parachute", "slow", 7, ["float", "land"]]] },
  meas: { name: "a tool and what it measures", pairs: [
    ["thermometer", "temperature", 4], ["scale", "weight", 4], ["clock", "time", 3], ["ruler", "length", 3], ["speedometer", "speed", 6],
    ["odometer", "distance", 7], ["barometer", "air pressure", 8], ["compass", "direction", 5], ["measuring cup", "volume", 7, ["amount"]]] },
  sense: { name: "a body part and its sense", pairs: [
    ["eye", "see", 1], ["ear", "hear", 1], ["nose", "smell", 1], ["tongue", "taste", 1], ["skin", "feel", 2, ["touch"]]] },
  made: { name: "a thing and what it is made from", pairs: [
    ["window", "glass", 2], ["sweater", "wool", 3, ["yarn", "cotton"]], ["tire", "rubber", 3], ["candle", "wax", 3], ["ice", "water", 1], ["bread", "flour", 2, ["dough", "wheat"]],
    ["cheese", "milk", 3], ["brick", "clay", 5], ["paper", "wood", 4, ["pulp", "trees"]], ["butter", "cream", 5, ["milk"]], ["glass", "sand", 7], ["jam", "fruit", 3, ["berries", "sugar"]]] },
  more: { name: "a little and a lot of the same thing", pairs: [
    ["warm", "hot", 1], ["cool", "cold", 1, ["freezing"]], ["small", "tiny", 2], ["big", "huge", 2, ["giant", "enormous"]], ["tired", "exhausted", 4],
    ["hungry", "starving", 4, ["famished"]], ["annoyed", "furious", 5, ["angry", "enraged"]], ["like", "adore", 6, ["love"]], ["dislike", "hate", 5, ["loathe", "detest"]],
    ["interested", "fascinated", 6], ["breeze", "gale", 7, ["wind", "hurricane", "storm"]], ["drizzle", "downpour", 6, ["storm"]], ["hill", "mountain", 3],
    ["stream", "river", 3], ["pebble", "boulder", 5, ["rock", "stone"]], ["town", "city", 3], ["pleased", "thrilled", 6, ["delighted", "overjoyed", "happy"]], ["damp", "soaked", 5, ["wet", "drenched"]]] },
  group: { name: "one and its group", pairs: [
    ["cow", "herd", 2], ["wolf", "pack", 2], ["bird", "flock", 2], ["fish", "school", 3], ["bee", "swarm", 3, ["hive", "colony"]], ["lion", "pride", 5],
    ["ant", "colony", 5], ["singer", "choir", 4, ["chorus", "band"]], ["soldier", "army", 4], ["player", "team", 2], ["ship", "fleet", 6], ["star", "galaxy", 6, ["constellation", "sky"]]] }
};
// Which relations each level draws its word pairs from (easier relations first).
const VA_RELS = {
  g1: ["baby", "home", "opp", "sense", "part", "does", "tool"], g2: ["baby", "home", "opp", "part", "does", "tool", "place", "made", "more"],
  g3: ["opp", "same", "part", "does", "tool", "place", "made", "group", "more", "home"], g5: ["opp", "same", "tool", "place", "meas", "made", "more", "group", "part"],
  g7: ["opp", "same", "meas", "more", "part", "group", "tool", "does", "made"], g8: ["opp", "same", "meas", "more", "part", "group", "does", "made"]
};
function relList(rel, lv) { return REL[rel].pairs.filter(p => p[2] <= LN(lv)); }
// Everything that would be a right answer for `c` under this relation.
function rightFor(rel, c) {
  const R0 = REL[rel], s = new Set();
  R0.pairs.forEach(p => { if (p[0] === c) { s.add(p[1]); (p[3] || []).forEach(x => s.add(x)); } if (R0.sym && p[1] === c) { s.add(p[0]); } });
  if (R0.sym) R0.pairs.forEach(p => { if (p[0] === c || p[1] === c) (p[3] || []).forEach(x => s.add(x)); });
  return s;
}
// Words tied to c through some OTHER relation (cow → calf, barn, herd …): the most tempting wrong answers.
function tiedTo(rel, c) {
  const out = [];
  Object.keys(REL).forEach(k => { if (k === rel) return; REL[k].pairs.forEach(p => { if (p[0] === c) out.push(p[1]); if (REL[k].sym && p[1] === c) out.push(p[0]); }); });
  return out;
}
const UP = w => w.toUpperCase();
const usedVA = new Set();
function makeVA(lv, st) {
  const rels = VA_RELS[lv], n = NCH(lv);
  for (let tries = 0; tries < 400; tries++) {
    const rel = pick(rels), L = relList(rel, lv);
    // stage 1 leans on the easiest pairs of the level, stage 3 on the newest
    const lo = LN(lv) >= 5 ? LN(lv) - 5 + st : 0;   // upper levels: the easiest pairs drop out
    let pool = st === 1 ? L.filter(p => p[2] <= Math.max(1, LN(lv) - 1)) : st === 3 ? L.filter(p => p[2] >= Math.max(1, LN(lv) - 2)) : L;
    if (lo && pool.filter(p => p[2] >= lo).length >= 3) pool = pool.filter(p => p[2] >= lo);
    if (pool.length < 2) continue;
    let [p1, p2] = shuffle(pool).slice(0, 2);
    if (st === 3 && L.length > 2 && p1[2] > p2[2]) [p1, p2] = [p2, p1];   // the stem pair is the easier one
    let a = p1[0], b = p1[1], c = p2[0], d = p2[1];
    if (REL[rel].sym && R() < 0.5) { a = p1[1]; b = p1[0]; c = p2[1]; d = p2[0]; }
    if (a === c || b === d || b === c || a === d) continue;
    const key = [a, b, c, d].join("|"); if (usedVA.has(key)) continue;
    const ok = rightFor(rel, c);
    if (!ok.has(d)) continue;
    const bad = w => w === d || ok.has(w) || w === c;
    const tied = shuffle(tiedTo(rel, c)).filter(w => !bad(w));
    const same = shuffle(L.map(p => (REL[rel].sym ? (R() < 0.5 ? p[0] : p[1]) : p[1]))).filter(w => !bad(w) && w !== b);
    const others = [];
    const take = w => { if (w && !bad(w) && others.indexOf(w) < 0 && others.length < n - 1) others.push(w); };
    take(tied[0]); if (!bad(b) && R() < 0.6) take(b); tied.slice(1).forEach(take); same.forEach(take);
    if (others.length < n - 1) continue;
    usedVA.add(key);
    const ch = place(d, others, n);
    const it = { type: "VA", ask: "Finish the match.", text: UP(a) + " is to " + UP(b) + " as " + UP(c) + " is to ___", c: ch.c, ans: ch.ans,
      rule: REL[rel].name + ": " + a + " → " + b + ", so " + c + " → " + d };
    if (LN(lv) <= 2) it.say = a + " goes with " + b + ". " + c + " goes with …?";
    return it;
  }
  throw new Error("VA: no item for " + lv + " stage " + st);
}

// Word groups. Members carry the level they start at. A group's `sib` lists groups close to it (the hard wrong answers).
const CAT = {
  fruit: { name: "fruits", w: [["apple", 1], ["banana", 1], ["grape", 1], ["pear", 1], ["peach", 1], ["plum", 1], ["cherry", 1], ["lemon", 1], ["mango", 2], ["kiwi", 2], ["melon", 1], ["apricot", 4]], sib: ["veg"] },
  veg: { name: "vegetables", w: [["carrot", 1], ["pea", 1], ["corn", 1], ["potato", 1], ["onion", 1], ["celery", 2], ["lettuce", 1], ["broccoli", 1], ["spinach", 2], ["beet", 2], ["radish", 3], ["cabbage", 2]], sib: ["fruit"] },
  bird: { name: "birds", w: [["robin", 1], ["eagle", 1], ["owl", 1], ["duck", 1], ["parrot", 1], ["penguin", 2], ["crow", 1], ["swan", 2], ["hawk", 2], ["ostrich", 3], ["pelican", 3], ["sparrow", 3], ["heron", 5]], sib: ["insect", "mammal"] },
  insect: { name: "insects", w: [["ant", 1], ["bee", 1], ["fly", 1], ["beetle", 2], ["moth", 2], ["ladybug", 1], ["grasshopper", 2], ["dragonfly", 3], ["cricket", 3], ["wasp", 3], ["termite", 5]], sib: ["bird", "spiderish"] },
  spiderish: { name: "animals with eight legs", w: [["spider", 4], ["scorpion", 4], ["tick", 5], ["mite", 6]], sib: ["insect"], noStem: true },
  fish: { name: "fish", w: [["trout", 2], ["salmon", 2], ["tuna", 2], ["goldfish", 1], ["shark", 3], ["cod", 3], ["catfish", 2], ["minnow", 4], ["guppy", 3]], sib: ["mammal", "seaother"] },
  seaother: { name: "sea animals that are not fish", w: [["whale", 3], ["dolphin", 3], ["octopus", 3], ["crab", 3], ["jellyfish", 4], ["starfish", 4], ["seal", 4]], sib: ["fish"], noStem: true },
  mammal: { name: "mammals", w: [["dog", 3], ["horse", 3], ["tiger", 3], ["mouse", 3], ["bat", 4], ["whale", 4], ["dolphin", 4], ["rabbit", 3], ["elephant", 3], ["camel", 4], ["beaver", 5]], sib: ["bird", "reptile", "fish"] },
  reptile: { name: "reptiles", w: [["lizard", 4], ["turtle", 4], ["crocodile", 4], ["alligator", 4], ["iguana", 5], ["gecko", 5], ["tortoise", 5], ["chameleon", 6]], sib: ["amphib", "mammal"] },
  amphib: { name: "amphibians", w: [["frog", 6], ["toad", 6], ["salamander", 6], ["newt", 7]], sib: ["reptile"] },
  vehicle: { name: "things that carry people on land", w: [["car", 1], ["bus", 1], ["truck", 1], ["train", 1], ["bike", 1], ["wagon", 2], ["tractor", 2], ["van", 1], ["scooter", 2], ["taxi", 2]], sib: ["boat", "aircraft"] },
  boat: { name: "things that go on water", w: [["boat", 1], ["ship", 1], ["canoe", 2], ["raft", 2], ["kayak", 3], ["sailboat", 2], ["ferry", 3], ["submarine", 4], ["yacht", 5]], sib: ["vehicle", "aircraft"] },
  aircraft: { name: "things that fly people", w: [["airplane", 1], ["helicopter", 1], ["jet", 2], ["glider", 4], ["blimp", 4], ["rocket", 2], ["hot-air balloon", 3]], sib: ["vehicle", "boat"] },
  furniture: { name: "furniture", w: [["chair", 1], ["table", 1], ["bed", 1], ["couch", 1], ["desk", 1], ["dresser", 2], ["stool", 2], ["bench", 2], ["bookcase", 3], ["sofa", 2]], sib: ["kitchen"] },
  clothes: { name: "things you wear", w: [["shirt", 1], ["hat", 1], ["sock", 1], ["coat", 1], ["dress", 1], ["scarf", 1], ["glove", 1], ["sweater", 2], ["jacket", 2], ["vest", 3], ["mitten", 2]], sib: ["body"] },
  music: { name: "musical instruments", w: [["drum", 1], ["piano", 1], ["violin", 2], ["flute", 2], ["guitar", 1], ["trumpet", 2], ["harp", 3], ["tuba", 3], ["cello", 4], ["clarinet", 4], ["xylophone", 3]], sib: ["tools"] },
  tools: { name: "tools", w: [["hammer", 1], ["saw", 1], ["wrench", 2], ["drill", 2], ["screwdriver", 2], ["pliers", 3], ["chisel", 5], ["shovel", 1], ["rake", 2]], sib: ["kitchen", "music"] },
  kitchen: { name: "things for cooking and eating", w: [["spoon", 1], ["fork", 1], ["pot", 1], ["pan", 1], ["cup", 1], ["bowl", 1], ["ladle", 3], ["whisk", 3], ["spatula", 3], ["plate", 1]], sib: ["tools", "furniture"] },
  body: { name: "parts of the body", w: [["arm", 1], ["leg", 1], ["knee", 1], ["elbow", 1], ["nose", 1], ["ear", 1], ["chin", 1], ["shoulder", 2], ["ankle", 2], ["wrist", 2], ["thumb", 1]], sib: ["clothes"] },
  shape: { name: "flat shapes", w: [["circle", 1], ["square", 1], ["triangle", 1], ["oval", 1], ["rectangle", 2], ["hexagon", 3], ["pentagon", 4], ["octagon", 4], ["rhombus", 6], ["trapezoid", 6]], sib: ["solid"] },
  solid: { name: "solid shapes", w: [["cube", 3], ["sphere", 3], ["cone", 3], ["cylinder", 3], ["pyramid", 3], ["prism", 5]], sib: ["shape"] },
  color: { name: "colors", w: [["red", 1], ["blue", 1], ["green", 1], ["yellow", 1], ["purple", 1], ["pink", 1], ["brown", 1], ["gray", 1]], sib: ["fruit"] },
  weather: { name: "kinds of weather", w: [["rain", 1], ["snow", 1], ["hail", 2], ["sleet", 3], ["fog", 2], ["wind", 1], ["thunder", 2], ["drizzle", 4], ["blizzard", 3]], sib: ["water"] },
  time: { name: "lengths of time", w: [["minute", 3], ["hour", 3], ["day", 3], ["week", 3], ["month", 3], ["year", 3], ["decade", 5], ["century", 5]], sib: ["length", "weight"] },
  length: { name: "units of length", w: [["inch", 4], ["yard", 4], ["mile", 4], ["meter", 4], ["centimeter", 4], ["kilometer", 5], ["millimeter", 6]], sib: ["weight", "time"] },
  weight: { name: "units of weight", w: [["ounce", 5], ["pound", 5], ["ton", 5], ["gram", 5], ["kilogram", 5], ["milligram", 6]], sib: ["length", "time"] },
  planet: { name: "planets", w: [["Mars", 3], ["Venus", 3], ["Jupiter", 3], ["Saturn", 3], ["Neptune", 3], ["Earth", 3], ["Uranus", 4]], sib: ["sky"] },
  sky: { name: "other things in space", w: [["moon", 3], ["comet", 4], ["asteroid", 4], ["sun", 3], ["meteor", 5], ["galaxy", 6]], sib: ["planet"], noStem: true },
  metal: { name: "metals", w: [["iron", 5], ["copper", 5], ["gold", 5], ["silver", 5], ["tin", 5], ["aluminum", 6], ["zinc", 6], ["nickel", 7]], sib: ["gem", "rock"] },
  gem: { name: "gems", w: [["ruby", 6], ["emerald", 6], ["sapphire", 6], ["opal", 6], ["topaz", 7], ["amethyst", 7], ["pearl", 6]], sib: ["metal"] },
  rock: { name: "kinds of rock", w: [["granite", 6], ["marble", 6], ["sandstone", 6], ["limestone", 6], ["basalt", 7], ["slate", 7], ["obsidian", 8]], sib: ["metal", "gem"] },
  land: { name: "landforms", w: [["mountain", 4], ["valley", 4], ["hill", 4], ["canyon", 4], ["plateau", 6], ["mesa", 7], ["peninsula", 6], ["cliff", 4], ["plain", 5]], sib: ["water"] },
  water: { name: "bodies of water", w: [["lake", 4], ["river", 4], ["ocean", 4], ["pond", 4], ["stream", 4], ["bay", 5], ["lagoon", 6], ["creek", 5], ["gulf", 6], ["sea", 4]], sib: ["land", "weather"] },
  feeling: { name: "feelings", w: [["joy", 4], ["anger", 4], ["fear", 4], ["sadness", 4], ["surprise", 4], ["worry", 4], ["pride", 5], ["jealousy", 6], ["envy", 7], ["gratitude", 6]], sib: ["trait"] },
  trait: { name: "words that describe a person's character", w: [["honest", 5], ["kind", 5], ["loyal", 5], ["patient", 5], ["generous", 5], ["stubborn", 6], ["humble", 7], ["sincere", 7]], sib: ["feeling"] },
  speak: { name: "ways of speaking", w: [["whisper", 5], ["shout", 5], ["mumble", 5], ["yell", 5], ["murmur", 6], ["chatter", 5], ["stammer", 7], ["mutter", 6]], sib: ["walk", "look"] },
  walk: { name: "ways of walking", w: [["stroll", 4], ["march", 4], ["wander", 4], ["tiptoe", 4], ["stride", 6], ["trudge", 7], ["saunter", 8], ["shuffle", 6], ["hike", 4]], sib: ["speak", "look"] },
  look: { name: "ways of looking", w: [["glance", 5], ["stare", 5], ["peek", 5], ["gaze", 6], ["glimpse", 6], ["peer", 7], ["scan", 6], ["squint", 7]], sib: ["walk", "speak"] },
  big: { name: "words for very big", w: [["huge", 4], ["giant", 4], ["enormous", 4], ["vast", 6], ["immense", 7], ["massive", 6], ["colossal", 8], ["gigantic", 5]], sib: ["small"] },
  small: { name: "words for very small", w: [["tiny", 4], ["little", 4], ["miniature", 6], ["petite", 7], ["microscopic", 7], ["minuscule", 8], ["teeny", 4]], sib: ["big"] },
  happy: { name: "words for happy", w: [["cheerful", 5], ["glad", 5], ["joyful", 5], ["merry", 5], ["content", 7], ["elated", 8], ["jolly", 5], ["delighted", 6]], sib: ["sad", "angry"] },
  sad: { name: "words for sad", w: [["gloomy", 5], ["unhappy", 5], ["miserable", 5], ["glum", 6], ["sorrowful", 7], ["downcast", 8], ["dejected", 8]], sib: ["happy", "angry"] },
  angry: { name: "words for angry", w: [["furious", 6], ["mad", 6], ["irate", 8], ["enraged", 7], ["livid", 8], ["cross", 6]], sib: ["sad", "happy"] },
  writing: { name: "kinds of writing", w: [["poem", 6], ["novel", 6], ["essay", 6], ["biography", 6], ["memoir", 8], ["fable", 6], ["diary", 6], ["play", 7]], sib: ["music2"] },
  music2: { name: "kinds of music", w: [["jazz", 7], ["opera", 7], ["symphony", 7], ["lullaby", 7], ["anthem", 7]], sib: ["writing"], noStem: true },
  leader: { name: "people who lead a government", w: [["mayor", 7], ["governor", 7], ["president", 7], ["senator", 7], ["king", 7], ["queen", 7], ["prime minister", 8]], sib: ["job"] },
  job: { name: "other jobs", w: [["plumber", 7], ["nurse", 7], ["pilot", 7], ["baker", 7], ["farmer", 7], ["dentist", 7]], sib: ["leader"], noStem: true }
};
// The groups each level may ask about (a group needs at least 4 members at that level to be asked).
const VC_CATS = {
  g1: ["fruit", "veg", "bird", "insect", "vehicle", "furniture", "clothes", "music", "kitchen", "body", "shape", "color", "boat", "aircraft"],
  g2: ["fruit", "veg", "bird", "insect", "vehicle", "boat", "aircraft", "furniture", "clothes", "music", "tools", "kitchen", "body", "shape", "weather", "fish"],
  g3: ["bird", "insect", "fish", "mammal", "boat", "aircraft", "tools", "kitchen", "music", "weather", "time", "planet", "shape", "solid", "veg", "fruit"],
  g5: ["mammal", "reptile", "fish", "time", "length", "weight", "metal", "land", "water", "feeling", "trait", "speak", "walk", "look", "big", "small", "happy", "sad", "solid"],
  g7: ["reptile", "amphib", "metal", "gem", "rock", "land", "water", "feeling", "trait", "speak", "walk", "look", "big", "small", "happy", "sad", "angry", "writing", "leader", "weight", "length"],
  g8: ["amphib", "metal", "gem", "rock", "land", "water", "trait", "speak", "walk", "look", "big", "small", "happy", "sad", "angry", "writing", "leader"]
};
function catWords(k, lv) { return CAT[k].w.filter(x => x[1] <= LN(lv)).map(x => x[0]); }
// A word that sits in more than one group (whale: mammal + sea animal) is never used to tell two of its groups apart.
const WORD_CATS = {}; Object.keys(CAT).forEach(k => CAT[k].w.forEach(x => { (WORD_CATS[x[0]] = WORD_CATS[x[0]] || []).push(k); }));
const inCat = (w, k) => (WORD_CATS[w] || []).indexOf(k) >= 0;
const usedVC = new Set();
function makeVC(lv, st, odd) {
  const n = NCH(lv), cats = VC_CATS[lv];
  for (let tries = 0; tries < 400; tries++) {
    const k = pick(cats), W = catWords(k, lv), stemN = odd ? n - 1 : 3;
    if (W.length < (odd ? n - 1 : 4)) continue;
    // wrong words: stage 1 from far groups; stage 2–3 at least one from a close group (sib)
    const sibs = (CAT[k].sib || []).filter(s => catWords(s, lv).length);
    const far = Object.keys(CAT).filter(s => s !== k && sibs.indexOf(s) < 0 && catWords(s, lv).length && LN(lv) >= 1);
    const fromCat = s => shuffle(catWords(s, lv)).filter(w => !inCat(w, k));
    const stem = shuffle(W).slice(0, stemN);
    const key = (odd ? "O|" : "C|") + stem.slice().sort().join("|"); if (usedVC.has(key)) continue;
    if (odd) {
      // n−1 from the group + 1 that doesn't belong
      const outCat = (st >= 2 && sibs.length) ? pick(sibs) : pick(far);
      const outW = fromCat(outCat)[0]; if (!outW) continue;
      usedVC.add(key);
      const ch = place(outW, stem, n);
      const it = { type: "VO", ask: "Which one does not belong?", text: ch.c.join(" · "), c: ch.c, ans: ch.ans,
        rule: outW + " is not one of the " + CAT[k].name + " (" + stem.join(", ") + ")" };
      if (LN(lv) <= 2) it.say = "Listen: " + ch.c.join(", ") + ". Which one does not belong?";
      return it;
    }
    const ans = W.filter(w => stem.indexOf(w) < 0)[0]; if (!ans) continue;
    const wrong = [];
    const take = w => { if (w && wrong.indexOf(w) < 0 && !inCat(w, k) && wrong.length < n - 1) wrong.push(w); };
    if (st >= 2) shuffle(sibs).forEach(s => take(fromCat(s)[0]));
    if (st === 3 && sibs.length) take(fromCat(sibs[0])[1]);
    shuffle(far).forEach(s => take(fromCat(s)[0]));
    if (wrong.length < n - 1) continue;
    usedVC.add(key);
    const ch = place(ans, wrong, n);
    const it = { type: "VC", ask: "These go together. Which one goes with them?", text: stem.join(" · "), c: ch.c, ans: ch.ans,
      rule: "they are all " + CAT[k].name + " — so is " + ans };
    if (LN(lv) <= 2) it.say = stem.join(", ") + " go together. Which one goes with them: " + ch.c.join(", ") + "?";
    return it;
  }
  throw new Error("VC: no item for " + lv);
}

// The family's own reviewed banks (4th ≈ Ellis's, 6th ≈ Lincoln's): analogies (A), fill the blank (S), word groups (C).
function bankItems(file) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
  return Object.keys(d).map(k => Object.assign({ id: k }, d[k])).sort((a, b) => a.o - b.o);
}
// Evenly spread picks across a list (easy → hard order kept).
function spread(list, k, skip) { const L = list.filter(x => !(skip && skip.has(x.id))); const out = []; for (let i = 0; i < k; i++) out.push(L[Math.floor((i + 0.5) * L.length / k)]); return out; }
const BANK_ASK = { A: "Finish the match.", S: "Which word fits best in the blank?", C: "These go together. Which one goes with them?" };
const BANK_TYPE = { A: "VA", S: "VS", C: "VC" };
function fromBank(b, file) {
  const ansWord = b.c[LET.indexOf(b.ans)];
  const rule = b.type === "A" ? "the second pair works like the first: " + b.text.replace(" ___", " " + UP(ansWord))
    : b.type === "S" ? "“" + ansWord + "” makes the sentence make sense" : "they all mean about the same thing — so does “" + ansWord + "”";
  if (VBAG.length) TARGET = VBAG.pop();   // the same choices, re-dealt so the right letter is spread evenly on this ladder
  const ch = place(ansWord, b.c.filter((w, i) => i !== LET.indexOf(b.ans)), b.c.length);
  return { type: BANK_TYPE[b.type], ask: BANK_ASK[b.type], text: b.text, c: ch.c, ans: ch.ans, rule: rule, src: file.replace(/_.*/, "") + " bank " + b.id };
}
// The verbal plan per level: 30 items, 10 per stage.
function verbalFor(lv, BK) {
  const out = [[], [], []];
  const gen = (st, nVA, nVC, nVO) => { for (let i = 0; i < nVA; i++) out[st - 1].push(makeVA(lv, st)); for (let i = 0; i < nVC; i++) out[st - 1].push(makeVC(lv, st, false)); for (let i = 0; i < nVO; i++) out[st - 1].push(makeVC(lv, st, true)); };
  if (lv === "g4" || lv === "g6") {
    const B = lv === "g4" ? BK.ellis : BK.lincoln, f = lv === "g4" ? "ellis_cogat_bank.json" : "lincoln_cogat_bank.json";
    const A = spread(B.filter(x => x.type === "A"), 10), S = spread(B.filter(x => x.type === "S"), 10, null, 0), C = spread(B.filter(x => x.type === "C"), 10);
    [A, S, C].forEach(list => list.forEach((b, i) => { out[Math.floor(i * 3 / list.length)].push(fromBank(b, f)); (lv === "g4" ? BK.usedE : BK.usedL).add(b.id); }));
    return out;
  }
  if (lv === "g5" || lv === "g7" || lv === "g8") {
    // 10 fill-the-blank sentences from the bank (ones the level below didn't use), the rest written here
    const src = lv === "g5" ? BK.ellis : BK.lincoln, used = lv === "g5" ? BK.usedE : BK.usedL, f = lv === "g5" ? "ellis_cogat_bank.json" : "lincoln_cogat_bank.json";
    const S = src.filter(x => x.type === "S" && !used.has(x.id));
    const take = lv === "g8" ? S.slice(-10) : lv === "g7" ? S.slice(0, 10) : S.slice(-10);
    take.forEach((b, i) => { out[Math.floor(i * 3 / take.length)].push(fromBank(b, f)); used.add(b.id); });
    for (let st = 1; st <= 3; st++) gen(st, st === 3 ? 2 : 3, 2, 2);
    return out;
  }
  const plan = { g1: [[5, 4, 1], [4, 4, 2], [4, 3, 3]], g2: [[4, 4, 2], [4, 3, 3], [4, 3, 3]], g3: [[4, 3, 3], [4, 3, 3], [4, 3, 3]] }[lv];
  plan.forEach((p, i) => gen(i + 1, p[0], p[1], p[2]));
  return out;
}

// ═════════════════════════════════════════════════════════════════════════
// Q — NUMBER REASONING (text shapes match number_thinking.json: NS "a  b  c  ?", NA "[a → b]  [c → ?]", NP "… ? …")
// ═════════════════════════════════════════════════════════════════════════
const usedQ = new Set();
function qOnce(key) { if (usedQ.has(key)) return false; usedQ.add(key); return true; }
// Number series: a rule family by level and stage → shown terms + next.
function makeNS(lv, st) {
  const L = LN(lv), n = NCH(lv);
  for (let t = 0; t < 300; t++) {
    let terms = [], ans, rule, mis = [];
    const fam = pick(({
      1: [["add", 1, 2], ["add", 1, 2], ["add5"], ["sub", 1, 2]], 2: [["add", 2, 5], ["add10"], ["sub", 2, 5], ["alt", 1, 3]],
      3: [["add", 3, 9], ["sub", 3, 6], ["mul", 2, 2], ["alt", 2, 6]], 4: [["mul", 2, 3], ["grow"], ["alt", 3, 9], ["div"]],
      5: [["grow"], ["mul", 2, 3], ["alt2"], ["dec"]], 6: [["sq"], ["dec"], ["weave"], ["mulAdd"]],
      7: [["neg"], ["fib"], ["mulAdd"], ["weave"]], 8: [["negmul"], ["sq"], ["cube"], ["grow2"]]
    })[L]);
    const len = L <= 2 ? 4 + (st >= 2 ? 1 : 0) : 5 + (st === 3 ? 1 : 0);
    const k = fam[1] != null ? ri(fam[1], fam[2]) : 0;
    switch (fam[0]) {
      case "add": { const s = ri(0, L === 1 ? 6 : 20); for (let i = 0; i < len; i++) terms.push(s + k * i); ans = s + k * len; rule = "add " + k + " each time"; mis = [ans - k, ans + 1, ans - 1, ans + k]; break; }
      case "add5": { const s = ri(0, 3) * 5; for (let i = 0; i < len; i++) terms.push(s + 5 * i); ans = s + 5 * len; rule = "add 5 each time"; mis = [ans - 5, ans + 1, ans + 5]; break; }
      case "add10": { const s = ri(1, 9); for (let i = 0; i < len; i++) terms.push(s + 10 * i); ans = s + 10 * len; rule = "add 10 each time"; mis = [ans - 10, ans + 1, ans - 1, ans + 10]; break; }
      case "sub": { const s = k * (len + ri(0, 3)) + ri(0, 3); for (let i = 0; i < len; i++) terms.push(s - k * i); ans = s - k * len; if (ans < 0) continue; rule = "subtract " + k + " each time"; mis = [ans + k, ans - 1, ans + 1, ans - k]; break; }
      case "mul": { const s = ri(1, 4); for (let i = 0; i < len - 1; i++) terms.push(s * Math.pow(k, i)); ans = s * Math.pow(k, len - 1); if (ans > (L <= 3 ? 200 : 2000)) continue; rule = "multiply by " + k + " each time"; mis = [terms[terms.length - 1] + (terms[terms.length - 1] - terms[terms.length - 2]), ans + 1, ans - 1, ans * k]; break; }
      case "div": { const kk = ri(2, 3), s = ri(1, 3) * Math.pow(kk, 4); for (let i = 0; i < 4; i++) terms.push(s / Math.pow(kk, i)); ans = s / Math.pow(kk, 4); rule = "divide by " + kk + " each time"; mis = [ans + 1, ans - 1, terms[3] - (terms[2] - terms[3]), ans * kk + 1]; break; }
      case "grow": { let v = ri(1, 10), d = ri(1, 3); for (let i = 0; i < len; i++) { terms.push(v); v += d; d += 1; } ans = v; rule = "the step grows by 1 each time (+" + (d - len) + ", +" + (d - len + 1) + ", …)"; mis = [ans - 1, ans + 1, terms[len - 1] + (terms[len - 1] - terms[len - 2])]; break; }
      case "grow2": { let v = ri(1, 9), d = ri(1, 3), e = 2; for (let i = 0; i < len; i++) { terms.push(v); v += d; d += e; } ans = v; rule = "the step grows by 2 each time"; mis = [ans - 2, ans + 2, ans - 1, terms[len - 1] + (terms[len - 1] - terms[len - 2])]; break; }
      case "alt": { const a = ri(fam[1] + 1, fam[2] + 2), b = ri(1, a - 1); let v = ri(1, 12); for (let i = 0; i < len + 1; i++) { terms.push(v); v += i % 2 === 0 ? a : -b; } ans = terms.pop(); terms = terms.slice(0, len); if (terms.length < len) continue; rule = "two steps taking turns: +" + a + ", then −" + b; mis = [terms[len - 1] + a, terms[len - 1] - b, ans + 1, ans - 1].filter(x => x !== ans); break; }
      case "alt2": { const a = ri(2, 3), b = ri(1, 5); let v = ri(1, 5); for (let i = 0; i < len + 1; i++) { terms.push(v); v = i % 2 === 0 ? v * a : v - b; } ans = terms.pop(); if (terms.some(x => x <= 0)) continue; rule = "two steps taking turns: ×" + a + ", then −" + b; mis = [ans + 1, ans - 1, ans + b, terms[len - 1] * a]; break; }
      case "dec": { const steps = [0.5, 0.25, 1.5, 0.2]; const d = pick(steps), s = ri(0, 6) + (d === 0.25 ? 0.25 : 0); for (let i = 0; i < len; i++) terms.push(Math.round((s + d * i) * 100) / 100); ans = Math.round((s + d * len) * 100) / 100; rule = "add " + d + " each time"; mis = [ans - d, ans + d, ans + 0.1, ans - 0.1].map(x => Math.round(x * 100) / 100); break; }
      case "sq": { const s = ri(1, L === 8 ? 6 : 3), off = L === 8 ? pick([1, -1, 2]) : 0; for (let i = 0; i < len; i++) terms.push((s + i) * (s + i) + off); ans = (s + len) * (s + len) + off; rule = off ? "square numbers, each " + (off > 0 ? "+" + off : MINUS + Math.abs(off)) : "square numbers (1×1, 2×2, 3×3, …)"; mis = [ans - 1, ans + 1, terms[len - 1] + (terms[len - 1] - terms[len - 2]), ans + 2]; break; }
      case "cube": { const s = ri(1, 2); for (let i = 0; i < 5; i++) terms.push((s + i) * (s + i) * (s + i)); ans = Math.pow(s + 5, 3); rule = "cube numbers (1×1×1, 2×2×2, …)"; mis = [ans - 1, ans + 1, terms[4] + (terms[4] - terms[3])]; break; }
      case "weave": { const len = 7; const a = ri(1, 9), da = ri(2, 6), b = ri(20, 40), db = ri(1, 4); for (let i = 0; i < len + 1; i++) terms.push(i % 2 === 0 ? a + da * (i / 2) : b - db * ((i - 1) / 2)); ans = terms.pop(); rule = "two patterns woven together: " + a + ", " + (a + da) + ", … (+" + da + ") and " + b + ", " + (b - db) + ", … (−" + db + ")"; mis = [ans + 1, ans - 1, terms[len - 1] + da, terms[len - 1] - db].filter(x => x !== ans); if (len % 2 === 1) mis.push(terms[len - 2] - db); break; }
      case "mulAdd": { const m = 2, a = ri(1, 3); let v = ri(1, 3); for (let i = 0; i < len; i++) { terms.push(v); v = v * m + a; } ans = v; if (ans > 999) continue; rule = "×" + m + ", then +" + a + " every time"; mis = [ans - a, ans + a, terms[len - 1] * m, ans + 1]; break; }
      case "fib": { const a = ri(1, 4), b = ri(2, 6); terms = [a, b]; while (terms.length < len) terms.push(terms[terms.length - 1] + terms[terms.length - 2]); ans = terms[len - 1] + terms[len - 2]; rule = "each number is the sum of the two before it"; mis = [ans + 1, ans - 1, terms[len - 1] + (terms[len - 1] - terms[len - 2])]; break; }
      case "neg": { const d = ri(3, 7), s = ri(5, 14); for (let i = 0; i < len; i++) terms.push(s - d * i); ans = s - d * len; if (ans >= 0) continue; rule = "subtract " + d + " each time"; mis = [ans + d, -ans, ans - 1, ans + 1]; break; }
      case "negmul": { const s = ri(1, 3), m = pick([-2, -3]); for (let i = 0; i < len - 1; i++) terms.push(s * Math.pow(m, i)); ans = s * Math.pow(m, len - 1); if (Math.abs(ans) > 1500) continue; rule = "multiply by " + fmt(m) + " each time — the sign flips every step"; mis = [-ans, ans + 1, ans - 1, terms[terms.length - 1] * 2]; break; }
    }
    if (ans == null || terms.length < 4 || terms.some(x => !Number.isFinite(x))) continue;
    if (L <= 3 && (ans < 0 || terms.some(x => x < 0))) continue;
    let text;
    if (st === 3 && L >= 3 && R() < 0.5 && terms.length >= 5 && fam[0] !== "cube" && fam[0] !== "sq") {   // a gap in the middle instead of the end
      const gi = ri(1, terms.length - 2), gap = terms[gi], full = terms.concat([ans]);
      const shown = full.slice(0, full.length - 1).map((x, i) => (i === gi ? "?" : fmt(x)));
      text = shown.join("  "); ans = gap; mis = [gap + 1, gap - 1, full[gi - 1], full[gi + 1]].filter(x => x !== gap);
    } else text = terms.map(fmt).join("  ") + "  ?";
    if (!qOnce("NS|" + text)) continue;
    const ch = numChoices(ans, mis, n, { min: L <= 3 ? 0 : -Infinity, int: !terms.concat([ans]).some(x => !Number.isInteger(x)) });
    if (ch.c.length < n) continue;
    return { type: "NS", ask: "What number goes where the ? is?", text: text, c: ch.c, ans: ch.ans, rule: rule, say: L <= 2 ? "Look at the numbers: " + text.replace(/\s+/g, ", ").replace("?", "what comes next") + "?" : undefined };
  }
  throw new Error("NS " + lv);
}
// Number pairs: every pair follows one rule y = a·x + b (or a square at Level 8).
function makeNA(lv, st) {
  const L = LN(lv), n = NCH(lv);
  for (let t = 0; t < 300; t++) {
    let f, rule, k;
    const kind = pick(({ 1: ["add", "add", "sub"], 2: ["add", "sub", "double"], 3: ["add", "sub", "mul"], 4: ["mul", "div", "add"], 5: ["mul", "div", "two"], 6: ["two", "two", "div"], 7: ["two", "neg", "sqp"], 8: ["two", "neg", "sqp"] })[L]);
    switch (kind) {
      case "add": k = ri(1, L === 1 ? 3 : L * 4); f = x => x + k; rule = "add " + k; break;
      case "sub": k = ri(1, L === 1 ? 3 : L * 3); f = x => x - k; rule = "subtract " + k; break;
      case "double": k = 2; f = x => x * 2; rule = "double it (multiply by 2)"; break;
      case "mul": k = ri(2, L <= 3 ? 5 : 9); f = x => x * k; rule = "multiply by " + k; break;
      case "div": k = pick([2, 3, 4, 5, 10]); f = x => x / k; rule = "divide by " + k; break;
      case "two": { const a = ri(2, L >= 7 ? 6 : 4), b = ri(1, 9) * (R() < 0.5 ? 1 : -1); f = x => a * x + b; rule = "two steps: ×" + a + ", then " + (b > 0 ? "+" + b : MINUS + Math.abs(b)); break; }
      case "neg": { const a = pick([-2, -3]), b = ri(1, 6); f = x => a * x + b; rule = "two steps: ×" + P(a) + ", then +" + b; break; }
      case "sqp": { const b = ri(-3, 3); f = x => x * x + b; rule = "multiply the number by itself" + (b ? ", then " + (b > 0 ? "+" + b : MINUS + Math.abs(b)) : ""); break; }
    }
    const xs = [], np = (kind === "two" || kind === "neg" || kind === "sqp" || L >= 3) ? 3 : 2;
    const xr = kind === "div" ? () => ri(1, L <= 4 ? 9 : 12) * k : kind === "sqp" ? () => ri(L === 8 ? -5 : 1, 9) : () => ri(kind === "sub" ? k : (L >= 7 ? -6 : 1), L <= 2 ? 12 : 30);
    while (xs.length < np + 1) { const x = xr(); if (xs.indexOf(x) < 0 && (kind !== "sqp" || xs.every(y => y * y !== x * x))) xs.push(x); }
    const ys = xs.map(f); if (L <= 4 && ys.some(y => y < 0 || !Number.isInteger(y))) continue; if (ys.some(y => !Number.isInteger(y))) continue;
    const text = xs.slice(0, np).map((x, i) => "[" + fmt(x) + " → " + fmt(ys[i]) + "]").join("  ") + "  [" + fmt(xs[np]) + " → ?]";
    if (!qOnce("NA|" + text)) continue;
    const ans = ys[np], x = xs[np];
    const mis = [x, ans + 1, ans - 1, x + (ys[0] - xs[0]), ans + 2];
    const ch = numChoices(ans, mis, n, { min: L <= 4 ? 0 : -Infinity });
    if (ch.c.length < n) continue;
    return { type: "NA", ask: "Each pair follows the same rule. What number is missing?", text: text, c: ch.c, ans: ch.ans, rule: rule, say: L <= 2 ? "Each number changes the same way. " + fmt(xs[0]) + " becomes " + fmt(ys[0]) + ". " + fmt(xs[1]) + " becomes " + fmt(ys[1]) + ". What does " + fmt(x) + " become?" : undefined };
  }
  throw new Error("NA " + lv);
}
// Number puzzles: one unknown, or two lines with a shape that stands for a number.
function makeNP(lv, st) {
  const L = LN(lv), n = NCH(lv);
  for (let t = 0; t < 300; t++) {
    let text, ans, rule, mis;
    const kind = pick(({ 1: ["a+?", "?-a", "a-?"], 2: ["a+?", "?-a", "a+b=?+c"], 3: ["a×?", "?÷a", "a+b=?+c"], 4: ["a×?", "?÷a", "a+b=?-c", "shape"], 5: ["shape", "a×b=?×c", "?=a×b-c"], 6: ["shape", "2?+a", "a×b=?×c"], 7: ["2?+a", "neg", "shape2"], 8: ["both", "shape2", "neg"] })[L]);
    const lim = L === 1 ? 10 : L === 2 ? 20 : 50;
    switch (kind) {
      case "a+?": { const a = ri(1, lim - 2), x = ri(1, lim - a); text = a + " + ? = " + (a + x); ans = x; rule = (a + x) + " − " + a + " = " + x; mis = [a + x, a, x + 1, x - 1, a + 2 * x]; break; }
      case "?-a": { const a = ri(1, lim / 2), x = ri(a + 1, lim); text = "? − " + a + " = " + (x - a); ans = x; rule = (x - a) + " + " + a + " = " + x; mis = [x - 2 * a, x - a, x + 1, x - 1]; break; }
      case "a-?": { const a = ri(3, lim), x = ri(1, a - 1); text = a + " − ? = " + (a - x); ans = x; rule = a + " − " + (a - x) + " = " + x; mis = [a, a - x, x + 1, x - 1, 2 * a - x]; break; }
      case "a+b=?+c": { const a = ri(2, lim / 2), b = ri(2, lim / 2), c = ri(1, a + b - 1); ans = a + b - c; text = a + " + " + b + " = ? + " + c; rule = "the left side is " + (a + b) + ", so ? = " + (a + b) + " − " + c + " = " + ans; mis = [a + b, a + b + c, ans + 1, ans - 1]; break; }
      case "a+b=?-c": { const a = ri(2, 20), b = ri(2, 20), c = ri(1, 9); ans = a + b + c; text = a + " + " + b + " = ? − " + c; rule = "the left side is " + (a + b) + ", so ? = " + (a + b) + " + " + c + " = " + ans; mis = [a + b, a + b - c, ans + 1, ans - 1]; break; }
      case "a×?": { const a = ri(2, 9), x = ri(2, 9); text = a + " × ? = " + a * x; ans = x; rule = a * x + " ÷ " + a + " = " + x; mis = [a * x - a, a, x + 1, x - 1, a * x]; break; }
      case "?÷a": { const a = ri(2, 9), q = ri(2, 9); text = "? ÷ " + a + " = " + q; ans = a * q; rule = q + " × " + a + " = " + ans; mis = [q, a + q, ans + a, ans - a]; break; }
      case "a×b=?×c": { const c = ri(2, 6), x = ri(2, 9), prod = c * x; const ds = []; for (let d = 2; d < prod; d++) if (prod % d === 0 && d !== c && d !== x) ds.push(d); if (!ds.length) continue; const a = pick(ds), b = prod / a; text = a + " × " + b + " = ? × " + c; ans = x; rule = "the left side is " + prod + ", so ? = " + prod + " ÷ " + c + " = " + x; mis = [prod, a, b, x + 1, x - 1]; break; }
      case "?=a×b-c": { const a = ri(3, 9), b = ri(3, 9), c = ri(1, 9); ans = a * b - c; text = "? = " + a + " × " + b + " − " + c; rule = a + " × " + b + " = " + a * b + ", then − " + c + " = " + ans; mis = [a * b, a * b + c, a * (b - c), ans + 1]; break; }
      case "2?+a": { const m = ri(2, 5), x = ri(2, 12), a = ri(1, 15); text = m + " × ? + " + a + " = " + (m * x + a); ans = x; rule = "take away " + a + ": " + m + " × ? = " + m * x + ", so ? = " + x; mis = [m * x, m * x + a, x + 1, x - 1, Math.round((m * x + a) / m)]; break; }
      case "shape": { const s = pick(["◆", "●"]), v = ri(2, 12), a = ri(1, 9), m = ri(2, L >= 5 ? 4 : 3); text = "? = " + m + " × " + s + " + " + a + " / " + s + " = " + (v - 1) + " + 1"; ans = m * v + a; rule = s + " = " + v + ", so ? = " + m + " × " + v + " + " + a + " = " + ans; mis = [m * v, v + a, ans + 1, ans - 1, m * (v + a)]; break; }
      case "shape2": { const p = ri(3, 12), q = ri(1, p - 1); text = "◆ + ● = " + (p + q) + " / ◆ − ● = " + (p - q) + " / ? = ◆ × ●"; ans = p * q; rule = "add the two clues: 2 × ◆ = " + 2 * p + ", so ◆ = " + p + " and ● = " + q + "; ? = " + ans; mis = [p + q, p * q + 1, (p + 1) * q, p * (q + 1), p - q]; break; }
      case "neg": { const a = ri(3, 15), r = -ri(1, 12); text = "? + " + a + " = " + fmt(r); ans = r - a; rule = fmt(r) + " − " + a + " = " + fmt(ans); mis = [r + a, a - r, ans + 1, ans - 1, -ans]; break; }
      case "both": { const x = ri(2, 12), a = ri(3, 6), b = ri(1, a - 1), c = ri(1, 15), d = (a - b) * x + c; text = a + " × ? − " + d + " = " + b + " × ? − " + c; ans = x; rule = "take " + b + " × ? from both sides: " + (a - b) + " × ? = " + (d - c) + ", so ? = " + x; mis = [x + 1, x - 1, d - c, Math.round((d + c) / a)]; break; }
    }
    if (ans == null || !Number.isInteger(ans)) continue;
    if (L <= 4 && ans < 0) continue;
    if (!qOnce("NP|" + text)) continue;
    const ch = numChoices(ans, mis, n, { min: L <= 6 ? 0 : -Infinity });
    if (ch.c.length < n) continue;
    return { type: "NP", ask: text.indexOf(" / ") >= 0 ? "Each line is true. What number is the ?" : "What number goes where the ? is?", text: text, c: ch.c, ans: ch.ans, rule: rule,
      say: L <= 2 ? "What number makes this true? " + text.replace("?", "what number").replace(/−/g, "minus").replace(/\+/g, "plus").replace("=", "equals") : undefined };
  }
  throw new Error("NP " + lv);
}
function quantFor(lv) {
  const out = [[], [], []];
  for (let st = 1; st <= 3; st++) for (let i = 0; i < 10; i++) out[st - 1].push([makeNS, makeNA, makeNP][i % 3](lv, st));
  return out;
}

// ═════════════════════════════════════════════════════════════════════════
// N — PICTURE REASONING
// ═════════════════════════════════════════════════════════════════════════
const INNER_OK = ["circle", "square", "triangle", "diamond", "hexagon"];   // a shape inside fits only these (never a star, cross, arrow)
const ROT = { arrow: [0, 45, 90, 135, 180, 225, 270, 315], half: [0, 90, 180, 270], triangle: [0, 90, 180, 270] };
const SHAPES_BY = { 1: ["circle", "square", "triangle", "star"], 2: ["circle", "square", "triangle", "star", "diamond"], 3: ["circle", "square", "triangle", "star", "diamond", "hexagon", "cross"] };
const shapesFor = L => SHAPES_BY[Math.min(L, 3)];
const FILLS_BY = { 1: ["w", "b"], 2: ["w", "b", "s"], 3: ["w", "b", "s", "g"] };
const fillsFor = L => FILLS_BY[Math.min(L <= 2 ? L : 3, 3)];
const FILLWORD = { w: "white", b: "black", s: "striped", g: "grey" };
const SIZEWORD = { 1: "small", 2: "medium", 3: "big" };
function fig(o) { const f = { s: o.s || "circle", f: o.f || "w", z: o.z || 2, n: o.n || 1, r: o.r || 0 }; if (o.i) f.i = { s: o.i.s, f: o.i.f || "b" }; if (f.s === "half") f.f = "b"; if (!ROT[f.s]) f.r = 0; return f; }
const fkey = f => JSON.stringify([f.s, f.f, f.z, f.n, f.r, f.i ? [f.i.s, f.i.f] : 0]);
function figWord(f) {   // "a big black star", "5 small grey stars", "a white circle with a black square inside"
  const turn = ROT[f.s] && f.r ? " turned " + f.r + "°" : "";
  const what = f.s === "half" ? "half-black circle" : FILLWORD[f.f] + " " + f.s;
  const size = f.n === 1 && f.z !== 2 ? SIZEWORD[f.z] + " " : "";
  const head = f.n > 1 ? f.n + " " + what + (/s$/.test(what) ? "es" : "s") : (/^[aeiou]/.test(size + what) ? "an " : "a ") + size + what;
  return head + turn + (f.i ? " with a " + FILLWORD[f.i.f] + " " + f.i.s + " inside" : "");
}
// Attributes a rule can change, with the values a level may use.
function attrVals(a, L, base) {
  switch (a) {
    case "s": return shapesFor(L).slice();
    case "f": return fillsFor(L).slice();
    case "z": return [1, 2, 3];
    case "n": return L <= 2 ? [1, 2, 3] : [1, 2, 3, 4];
    case "r": return ROT[base.s] || [0];
    case "is": return shapesFor(L).filter(s => s !== "star" && s !== "cross");
    case "if": return ["b", "w", "s"];
  }
}
function setA(f, a, v) { const g = JSON.parse(JSON.stringify(f)); if (a === "is") g.i = Object.assign({}, g.i || { f: "b" }, { s: v }); else if (a === "if") g.i = Object.assign({}, g.i || { s: "circle" }, { f: v }); else g[a] = v; return fig(g); }
function getA(f, a) { return a === "is" ? (f.i && f.i.s) : a === "if" ? (f.i && f.i.f) : f[a]; }
const okFig = f => !(f.i && (INNER_OK.indexOf(f.s) < 0 || f.f !== "w" || f.n > 1 || f.z < 2)) && !(f.r && !ROT[f.s]) && f.n >= 1 && f.n <= 6;
function figChoices(ans, wrongs, n) {
  const seen = new Set([fkey(ans)]), out = [];
  if (!okFig(ans)) return null;
  wrongs.forEach(w => { if (!okFig(w)) return; const k = fkey(w); if (!seen.has(k) && out.length < n - 1) { seen.add(k); out.push(w); } });
  return out.length === n - 1 ? place(ans, out, n) : null;
}
// A base figure for a level (with a shape inside from Level 5).
function baseFig(L, o) {
  o = o || {};
  const s = o.s || pick(shapesFor(L).filter(x => (x !== "cross" || L >= 3) && (!o.inner || INNER_OK.indexOf(x) >= 0)));
  const f = { s: s, f: pick(fillsFor(L)), z: L <= 2 ? pick([2, 3]) : 2, n: 1, r: 0 };
  if (o.inner) { f.f = "w"; f.i = { s: pick(attrVals("is", L).filter(x => x !== s)), f: pick(["b", "s"]) }; }
  return fig(f);
}
const usedN = new Set();
// Picture grids. 2×2 (Levels 1–4): across the row one thing changes, down the column another. 3×3 (Levels 5–8): each row and
// column holds each value once (or counts up), on one, two or three things at once.
function makeFM(lv, st) {
  const L = LN(lv), n = NCH(lv);
  for (let t = 0; t < 400; t++) {
    let grid, ansF, rule, wrongs = [];
    if (L <= 4) {
      const pairs = {
        1: [["z", "s"], ["f", "s"], ["n", "s"], ["s", "f"]], 2: [["z", "s"], ["f", "s"], ["n", "f"], ["r", "f"], ["s", "z"]],
        3: [["f", "s"], ["n", "s"], ["r", "f"], ["z", "f"], ["s", "n"]], 4: [["fz", "s"], ["r", "s"], ["nf", "s"], ["rf", "z"]]
      }[L];
      const pr = pick(pairs), across = pr[0].split(""), down = pr[1];
      let b = baseFig(L, across.indexOf("r") >= 0 ? { s: pick(["arrow", "half", "triangle"].filter(s => L >= 2 || s !== "half")) } : {});
      if (down === "s" && across.indexOf("r") >= 0) continue;
      if (across.indexOf("n") >= 0 || down === "n") b = setA(b, "z", 1);
      const a2 = {}; across.forEach(a => { const vs = attrVals(a, L, b).filter(v => v !== getA(b, a)); a2[a] = a === "r" ? pick([90, 180, 270].filter(v => vs.indexOf(v) >= 0)) : a === "n" ? getA(b, "n") + 1 : pick(vs); });
      let d2 = pick(attrVals(down, L, b).filter(v => v !== getA(b, down)));
      if (down === "n") { b = setA(b, "n", 1); d2 = pick([2, 3]); }
      const tl = b, tr = across.reduce((f, a) => setA(f, a, a === "r" ? (getA(f, "r") + a2[a]) % 360 : a2[a]), b);
      const bl = setA(b, down, d2), br = across.reduce((f, a) => setA(f, a, a === "r" ? (getA(f, "r") + a2[a]) % 360 : a2[a]), bl);
      if (across.indexOf("r") >= 0 && (ROT[b.s] || []).indexOf(tr.r) < 0) continue;
      grid = [[tl, tr], [bl, null]]; ansF = br;
      const nm = { s: "shape", f: "colour", z: "size", n: "how many", r: "turn" };
      rule = "across, the " + across.map(a => nm[a]).join(" and the ") + " change" + (across.length > 1 ? "" : "s") + " the same way; down, the " + nm[down] + " changes — so the answer is " + figWord(br);
      wrongs = [bl, tr, tl];
      across.forEach(a => wrongs.push(setA(br, a, getA(bl, a))));
      wrongs.push(setA(br, down, getA(tr, down)));
      if (across.indexOf("r") >= 0) wrongs.push(setA(br, "r", (getA(br, "r") + 180) % 360));
      ["f", "z", "s"].forEach(a => { if (across.indexOf(a) < 0 && a !== down) wrongs.push(setA(br, a, pick(attrVals(a, L, br).filter(v => v !== getA(br, a))))); });
      wrongs = shuffle(wrongs.slice(0, 3)).concat(shuffle(wrongs.slice(3)));
      if (st === 1) wrongs = shuffle(wrongs);
    } else {
      // 3×3
      const plans = { 5: [["n+", "s"], ["z+", "s"], ["sL", "f"], ["fL", "s"]], 6: [["sL", "fL"], ["n+", "fL"], ["sL", "iL"], ["r+", "fL"]], 7: [["sL", "fL"], ["sL", "iL"], ["r+", "fL"], ["sL", "fL", "n+"]], 8: [["sL", "iL", "if"], ["sL", "fL", "n+"], ["r+", "fL", "n+"]] }[L];
      const pl = pick(plans);
      const wantsInner = pl.some(p => p[0] === "i");
      const hasR = pl.indexOf("r+") >= 0;
      const sh = shuffle(shapesFor(3).filter(s => !wantsInner || INNER_OK.indexOf(s) >= 0)).slice(0, 3);
      const fl = shuffle(["w", "b", "s"]).slice(0, 3), ins = shuffle(["circle", "square", "triangle", "diamond"]).slice(0, 3), ifl = shuffle(["b", "s", "w"]);
      const latin = (i, j, shift) => (i * shift + j) % 3;   // shift 1 or 2: two different Latin squares
      const sh1 = pick([1, 2]), sh2 = sh1 === 1 ? 2 : 1, sh3 = pick([1, 2]);
      const rstep = 45 * pick([1, 2]);
      const cell = (i, j) => {
        const f = { s: hasR ? "arrow" : wantsInner ? sh[0] : "circle", f: "w", z: 2, n: 1, r: 0 };
        pl.forEach((p, pi) => {
          const lsq = pi === 0 ? sh1 : pi === 1 ? sh2 : sh3;
          if (p === "n+") f.n = j + 1;
          else if (p === "z+") f.z = j + 1;
          else if (p === "r+") f.r = ((i * 3 + j) * rstep) % 360;
          else if (p === "sL") f.s = sh[latin(i, j, lsq)];
          else if (p === "fL") f.f = fl[latin(i, j, lsq)];
          else if (p === "iL") f.i = { s: ins[latin(i, j, lsq)], f: f.i ? f.i.f : "b" };
          else if (p === "if") f.i = { s: f.i ? f.i.s : "circle", f: ifl[latin(i, j, lsq)] };
          else if (p === "s") f.s = sh[i];
          else if (p === "f") f.f = fl[i];
        });
        if (pl.indexOf("n+") >= 0 || pl.indexOf("z+") >= 0) f.z = pl.indexOf("z+") >= 0 ? f.z : 1;
        if (f.i) f.f = "w";
        if (pl.indexOf("r+") >= 0) f.s = "arrow";
        return fig(f);
      };
      if (hasR && pl.indexOf("sL") >= 0) { // arrows can't change shape: turn + colour instead
        continue;
      }
      grid = [0, 1, 2].map(i => [0, 1, 2].map(j => cell(i, j)));
      ansF = grid[2][2]; grid[2][2] = null;
      const words = { "n+": "the number of shapes counts up across", "z+": "the size grows across", "r+": "the arrow turns " + rstep + "° more each box (reading across, row by row)", sL: "each row has each shape once", fL: "each row has each colour once", iL: "each row has each inside shape once", if: "each row has each inside colour once", s: "each row keeps one shape", f: "each row keeps one colour" };
      rule = pl.map(p => words[p]).join("; ") + " — so the missing box is " + figWord(ansF);
      const attrOf = { "n+": "n", "z+": "z", "r+": "r", sL: "s", fL: "f", iL: "is", if: "if", s: "s", f: "f" };
      pl.forEach(p => { const a = attrOf[p]; [grid[2][1], grid[1][2], grid[0][0]].forEach(src => { if (getA(src, a) !== getA(ansF, a)) wrongs.push(setA(ansF, a, getA(src, a))); }); });
      wrongs.push(grid[2][1], grid[1][2]);
      if (pl.length > 1) { const a = attrOf[pl[0]], b2 = attrOf[pl[1]]; wrongs.push(setA(setA(ansF, a, getA(grid[2][1], a)), b2, getA(grid[1][2], b2))); }
      wrongs = shuffle(wrongs);
    }
    if (![].concat.apply([], grid).filter(Boolean).every(okFig)) continue;
    const key = "FM|" + JSON.stringify(grid); if (usedN.has(key)) continue;
    const ch = figChoices(ansF, wrongs, n); if (!ch) continue;
    usedN.add(key);
    return { type: "FM", ask: "Which picture goes in the empty box?", text: "Which picture goes in the empty box?", fig: { grid: grid }, c: ch.c, ans: ch.ans, rule: rule,
      say: L <= 2 ? "Look how the pictures change across and down. Which picture goes in the empty box?" : undefined };
  }
  throw new Error("FM " + lv);
}
// What comes next: 4 pictures (5 from Level 5) that change by a rule.
function makeFS(lv, st) {
  const L = LN(lv), n = NCH(lv);
  for (let t = 0; t < 400; t++) {
    const opts = { 1: ["altS", "altF", "count"], 2: ["rot90", "cycS", "count", "altF"], 3: ["rot90+altF", "count+altS", "cycF"], 4: ["rot45", "count+altF", "rot90+cycS"],
      5: ["rot45+cycF", "count+cycS", "rot90+altZ"], 6: ["rot45+cycF", "inCyc+altIF", "count+rot90"], 7: ["rotBack+count", "inCyc+altZ", "cycS+cycF+count"], 8: ["rot135+cycF", "inCyc+cycS+altIF", "rot45+count+altF"] }[L];
    const kind = pick(opts), parts = kind.split("+"), len = (L >= 5 || /cyc|inCyc/.test(kind)) ? 5 : 4;   // a cycle of three shows once and a bit
    const needsR = parts.some(p => /^rot/.test(p));
    let b = baseFig(L, needsR ? { s: pick(L >= 2 ? ["arrow", "half"] : ["arrow"]) } : parts.indexOf("inCyc") >= 0 ? { inner: true } : {});
    if (needsR && parts.some(p => /S$/.test(p))) continue;
    if (parts.some(p => p === "count")) b = setA(b, "z", 1);
    const S2 = shuffle(shapesFor(L).filter(s => s !== b.s && (!b.i || INNER_OK.indexOf(s) >= 0))), F2 = shuffle(fillsFor(L).filter(f => f !== b.f && (b.s !== "half")));
    const IS = shuffle(attrVals("is", L).filter(s => s !== b.s && INNER_OK.indexOf(s) >= 0)).slice(0, 3);
    const at = i => {
      let f = b;
      parts.forEach(p => {
        if (p === "altS") f = setA(f, "s", i % 2 ? S2[0] : b.s);
        else if (p === "cycS") f = setA(f, "s", [b.s, S2[0], S2[1]][i % 3]);
        else if (p === "altF") f = setA(f, "f", i % 2 ? (F2[0] || "b") : b.f);
        else if (p === "cycF") f = setA(f, "f", [b.f, F2[0], F2[1] || "g"][i % 3]);
        else if (p === "altZ") f = setA(f, "z", i % 2 ? 1 : 3);
        else if (p === "count") f = setA(f, "n", 1 + i);
        else if (p === "rot90") f = setA(f, "r", (90 * i) % 360);
        else if (p === "rot45") f = setA(f, "r", (45 * i) % 360);
        else if (p === "rot135") f = setA(f, "r", (135 * i) % 360);
        else if (p === "rotBack") f = setA(f, "r", (360 - 90 * i % 360) % 360);
        else if (p === "inCyc") f = setA(f, "is", IS[i % 3]);
        else if (p === "altIF") f = setA(f, "if", i % 2 ? (b.i.f === "b" ? "s" : "b") : b.i.f);
      });
      return f;
    };
    if ((parts.indexOf("altF") >= 0 || parts.indexOf("cycF") >= 0) && b.s === "half") continue;
    const row = []; for (let i = 0; i < len; i++) row.push(at(i));
    const ansF = at(len);
    if (ansF.n > 6) continue;
    if (!row.every(okFig)) continue;
    const key = "FS|" + JSON.stringify(row); if (usedN.has(key)) continue;
    const wrongs = [row[len - 1], at(len + 1), row[len - 2]];
    if (needsR) { wrongs.push(setA(ansF, "r", (ansF.r + 90) % 360)); wrongs.push(setA(ansF, "r", (ansF.r + 180) % 360)); wrongs.push(setA(ansF, "r", (ansF.r + 45) % 360)); }
    if (parts.indexOf("count") >= 0) { wrongs.push(setA(ansF, "n", ansF.n - 1)); wrongs.push(setA(ansF, "n", Math.min(6, ansF.n + 1))); }
    ["s", "f"].forEach(a => { if (ansF.s !== "half" || a !== "f") wrongs.push(setA(ansF, a, pick(attrVals(a, L, ansF).filter(v => v !== getA(ansF, a))))); });
    if (ansF.i) { wrongs.push(setA(ansF, "is", pick(IS.filter(s => s !== ansF.i.s)))); wrongs.push(setA(ansF, "if", ansF.i.f === "b" ? "s" : "b")); }
    const ch = figChoices(ansF, shuffle(wrongs.slice(0, 3)).concat(shuffle(wrongs.slice(3))), n); if (!ch) continue;
    usedN.add(key);
    const W = { altS: "the shape takes turns", cycS: "three shapes take turns", altF: "the colour takes turns", cycF: "three colours take turns", altZ: "big and small take turns", count: "one more each time",
      rot90: "it turns 90° each time", rot45: "it turns 45° each time", rot135: "it turns 135° each time", rotBack: "it turns 90° the other way each time", inCyc: "three inside shapes take turns", altIF: "the inside colour takes turns" };
    return { type: "FS", ask: "What comes next?", text: "What comes next?", fig: { row: row.concat([null]) }, c: ch.c, ans: ch.ans,
      rule: parts.map(p => W[p]).join("; ") + " — next is " + figWord(ansF), say: L <= 2 ? "Look at how the pictures change. Which one comes next?" : undefined };
  }
  throw new Error("FS " + lv);
}
// Which one goes with these: three pictures share ONE thing (shape, colour, how many, which way it points, what's inside, or a
// pair of things at the top levels); everything else about them is different, so nothing else could be the rule.
const PROPS = {
  s: { word: "the same shape", ok: (f, v) => f.s === v.s, get: f => ({ s: f.s }) },
  f: { word: "the same colour", ok: (f, v) => f.f === v.f, get: f => ({ f: f.f }) },
  n: { word: "the same number of shapes", ok: (f, v) => f.n === v.n, get: f => ({ n: f.n }) },
  r: { word: "an arrow pointing the same way", ok: (f, v) => f.s === "arrow" && f.r === v.r, get: f => ({ r: f.r }) },
  is: { word: "the same shape inside", ok: (f, v) => !!f.i && f.i.s === v.is, get: f => ({ is: f.i && f.i.s }) },
  z: { word: "the same size", ok: (f, v) => f.n === 1 && f.z === v.z, get: f => ({ z: f.z }), only: true },
  match: { word: "the same shape inside as outside", ok: f => !!f.i && f.i.s === f.s, get: () => ({}) },
  sf: { word: "the same shape AND the same colour", ok: (f, v) => f.s === v.s && f.f === v.f, get: f => ({ s: f.s, f: f.f }) },
  nf: { word: "the same number AND the same colour", ok: (f, v) => f.n === v.n && f.f === v.f, get: f => ({ n: f.n, f: f.f }) }
};
function makeFC(lv, st) {
  const L = LN(lv), n = NCH(lv);
  const plist = { 1: ["s", "s", "f"], 2: ["s", "f", "n"], 3: ["f", "n", "r"], 4: ["n", "r", "f"], 5: ["is", "r", "n"], 6: ["is", "match", "sf"], 7: ["match", "sf", "nf"], 8: ["sf", "nf", "match"] }[L];
  for (let t = 0; t < 600; t++) {
    const p = pick(plist), PR = PROPS[p];
    const isArrow = p === "r", inner = p === "is" || p === "match";
    const rnd = () => {
      const f = { s: isArrow ? "arrow" : pick(shapesFor(L).filter(s => !inner || INNER_OK.indexOf(s) >= 0)), f: pick(fillsFor(L)), z: pick([1, 2, 3]), n: pick(L <= 2 ? [1, 2, 3] : [1, 2, 3, 4]), r: 0 };
      if (isArrow) f.r = pick(ROT.arrow);
      if ((inner || (L >= 6 && R() < 0.4)) && INNER_OK.indexOf(f.s) >= 0) { f.f = "w"; f.i = { s: pick(["circle", "square", "triangle", "diamond"]), f: pick(["b", "s"]) }; }
      if (f.i) f.n = 1;   // a shape inside only on a single, full-size shape (it is too small to see otherwise)
      if (f.n > 1) f.z = 1;
      return fig(f);
    };
    let seed = rnd(); if (p === "match") seed = fig(Object.assign({}, seed, { i: { s: seed.s === "hexagon" ? "hexagon" : seed.s, f: "b" } }));
    if (p === "match" && ["circle", "square", "triangle", "diamond", "hexagon"].indexOf(seed.s) < 0) continue;
    const v = PR.get(seed);
    // three stem figures + the answer: all satisfy p; differ on every other attribute (at least two values among the three)
    const sat = []; let guard = 0;
    while (sat.length < 4 && guard++ < 200) {
      let f = rnd();
      Object.keys(v).forEach(a => { f = setA(f, a, v[a]); });
      if (p === "match") { if (["circle", "square", "triangle", "diamond"].indexOf(f.s) < 0) continue; f = setA(f, "is", f.s); }
      if (!PR.ok(f, v)) continue;
      if (sat.some(g => fkey(g) === fkey(f))) continue;
      sat.push(f);
    }
    if (sat.length < 4) continue;
    const stem = sat.slice(0, 3), ansF = sat[3];
    // nothing ELSE may be shared by all three of the stem (or the rule would not be the only one)
    const others = Object.keys(PROPS).filter(q => q !== p && !(p === "sf" && (q === "s" || q === "f")) && !(p === "nf" && (q === "n" || q === "f")) && !(p === "match" && q === "is" && false));
    const shared = q => { const PQ = PROPS[q], vq = PQ.get(stem[0]); return stem.every(g => PQ.ok(g, vq)); };
    if (others.some(shared)) continue;
    // wrong choices: break the rule but look like the stem
    const wrongs = []; guard = 0;
    while (wrongs.length < n - 1 && guard++ < 300) {
      let f = rnd();
      if (p === "sf") f = R() < 0.5 ? setA(f, "s", v.s) : setA(f, "f", v.f);   // half right: same shape OR same colour, not both
      if (p === "nf") f = R() < 0.5 ? setA(f, "n", v.n) : setA(f, "f", v.f);
      if (p === "match" && f.i) f = setA(f, "is", pick(["circle", "square", "triangle", "diamond"].filter(s => s !== f.s)));
      if (p === "is" && !f.i) continue;
      if (PR.ok(f, v)) continue;
      // a wrong choice must not fit some OTHER rule that the stem AND it share
      if (wrongs.some(g => fkey(g) === fkey(f)) || fkey(f) === fkey(ansF)) continue;
      wrongs.push(f);
    }
    if (wrongs.length < n - 1) continue;
    if (!stem.every(okFig)) continue;
    const key = "FC|" + JSON.stringify(stem); if (usedN.has(key)) continue;
    const ch = figChoices(ansF, wrongs, n); if (!ch) continue;
    usedN.add(key);
    return { type: "FC", ask: "These go together. Which one goes with them?", text: "These go together. Which one goes with them?", fig: { set: stem }, c: ch.c, ans: ch.ans, prop: p,
      rule: "all three have " + PR.word + " — the one that does too: " + figWord(ansF), say: L <= 2 ? "These three go together. Which picture goes with them?" : undefined };
  }
  throw new Error("FC " + lv);
}
function figFor(lv) {
  const out = [[], [], []];
  for (let st = 1; st <= 3; st++) for (let i = 0; i < 10; i++) out[st - 1].push([makeFM, makeFS, makeFC][i % 3](lv, st));
  return out;
}

// ═════════════════════════════════════════════════════════════════════════
// BUILD
// ═════════════════════════════════════════════════════════════════════════
function idFor(lv, it, i) {
  // stable, short: level + a hash of the item's own content
  const s = lv + "|" + it.type + "|" + it.text + "|" + JSON.stringify(it.c) + "|" + JSON.stringify(it.fig || 0);
  let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); }
  return "rs_" + lv + "_" + (h >>> 0).toString(36);
}
function build() {
  const BK = { ellis: bankItems("ellis_cogat_bank.json"), lincoln: bankItems("lincoln_cogat_bank.json"), usedE: new Set(), usedL: new Set() };
  const levels = {};
  LEVELS.forEach((lv, li) => {
    const n = NCH(lv), bags = { V: bagFor(n, 30), Q: bagFor(n, 30), N: bagFor(n, 30) };
    const deal = (bat, fn) => { TARGET = bags[bat].pop(); return fn(); };
    // generate each battery, with the answer letter dealt from the bag before each item
    VBAG = bagFor(n, 30);   // the word puzzles written here deal their answer place from their own bag (the bank ones keep theirs)
    const Vf = [].concat.apply([], verbalFor(lv, BK)), V = [Vf.slice(0, 10), Vf.slice(10, 20), Vf.slice(20, 30)];   // easy → hard, 10 a stage
    if (Vf.length !== 30) throw new Error("verbal " + lv + " has " + Vf.length);
    const Q = [[], [], []], N = [[], [], []];
    for (let st = 1; st <= 3; st++) for (let i = 0; i < 10; i++) {
      Q[st - 1].push(deal("Q", () => [makeNS, makeNA, makeNP][i % 3](lv, st)));
      N[st - 1].push(deal("N", () => [makeFM, makeFS, makeFC][i % 3](lv, st)));
    }
    const items = {}; let o = 0;
    for (let st = 1; st <= 3; st++) {
      const v = shuffleKeepEasy(V[st - 1]), q = Q[st - 1], nn = N[st - 1];
      for (let i = 0; i < 10; i++) [["V", v[i]], ["Q", q[i]], ["N", nn[i]]].forEach(([bat, it]) => {
        o++;
        const rec = { o: o, bat: bat, type: it.type, st: st, lv: lv, ask: it.ask, text: it.text, c: it.c, ans: it.ans, rule: it.rule };
        if (it.say) rec.say = it.say;
        if (it.fig) rec.fig = it.fig;
        if (it.prop) rec.prop = it.prop;
        if (it.src) rec.src = it.src;
        items[idFor(lv, rec, o)] = rec;
      });
    }
    levels[lv] = { label: "Level " + (li + 1) + " · " + ORD[li] + " grade", grade: li + 1, choices: n,
      stages: ["warm-up", "middle", "stretch"], items: items };
  });
  return levels;
}
// Mix the verbal kinds inside a stage (so a week isn't all analogies), keeping the stage's own order otherwise.
function shuffleKeepEasy(list) { return shuffle(list); }

// Generated verbal items placed their answer at TARGET when made; deal TARGET for them too.
const _mkVA = makeVA, _mkVC = makeVC;
let VBAG = [];
makeVA = function (lv, st) { if (!VBAG.length) VBAG = bagFor(NCH(lv), 30); TARGET = VBAG.pop(); return _mkVA(lv, st); };   // eslint-disable-line no-func-assign
makeVC = function (lv, st, odd) { if (!VBAG.length) VBAG = bagFor(NCH(lv), 30); TARGET = VBAG.pop(); return _mkVC(lv, st, odd); };   // eslint-disable-line no-func-assign

const levels = build();
// every picture must be drawable as meant: a shape inside only in an outline shape; a turn only on a shape that shows it
LEVELS.forEach(lv => Object.values(levels[lv].items).forEach(it => {
  const figs = [].concat(it.bat === "N" ? it.c : [], it.fig ? [].concat.apply([], (it.fig.grid || [it.fig.row || it.fig.set || []])) : []).filter(Boolean);
  figs.forEach(f => { if (f.i && (INNER_OK.indexOf(f.s) < 0 || f.f !== "w")) throw new Error("bad inner " + lv + " " + JSON.stringify(f)); if (f.r && !ROT[f.s]) throw new Error("bad turn " + JSON.stringify(f)); });
}));
const out = {
  ladder: "reasoning", version: 1, made: "2026-12-13", seed: SEED,
  note: "🧠 Thinking puzzles: one ladder, Level 1 (about 1st grade) to Level 8 (about 8th grade). Each level is 90 puzzles in three stages; any six in a row are two word, two number and two picture puzzles. All original (written by ladders/gen_reasoning.js); the 4th- and 6th-grade word puzzles come from the family's own reviewed banks.",
  order: LEVELS,
  batteries: { V: "word reasoning", Q: "number reasoning", N: "picture reasoning" },
  kinds: { VA: "word pairs — finish the match", VC: "which word goes with these", VO: "which word does not belong", VS: "which word fits the sentence",
    NS: "number series", NA: "number pairs", NP: "number puzzles", FM: "picture grids", FS: "what picture comes next", FC: "which picture goes with these" },
  levels: levels
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");
const cnt = LEVELS.map(lv => lv + ":" + Object.keys(levels[lv].items).length).join(" ");
console.log("wrote " + path.relative(process.cwd(), OUT) + " — " + cnt);
