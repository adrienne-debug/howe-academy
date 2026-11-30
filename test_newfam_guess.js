/*
 * NFGUESS — the Bring-in guessing rules (hhGuessArea, hhGuessFloor, hhGuessRoom) stop guessing from Howe-only words for a
 * family that is not Howe (new-family design 1.2 #10, slice 6; the hub's go 2026-11-30). Generic guesses stay.
 *
 * Howe-only words: the pets' names Sunny, Greg, Chloe and Howe's bokashi (area); Howe's own rooms and furniture — king,
 * queen, boys (bunk), Mom's bathroom / top of stairs, the bunny room, china, columns (floor, room); and the two rules that
 * pick a bedroom by a Howe kid's name (lincoln / ellis → "boys", lucy / julian → the little kids' room).
 *
 * The three functions are run straight out of index.html (and out of "the app before") in a small world, with HA_IS_HOWE
 * true, false and missing (a sliced test world counts as Howe, as before).
 *
 *   A. the marked lines; the change stays inside the three functions (the line after hhGuessRoom is untouched)
 *   B. Howe: every guess for a table of sample chores × people × zones × slots is the app before's
 *   C. another family: every guess for a label with no Howe word is the app before's (generic guesses stay)
 *   D. another family: the Howe words guess nothing Howe-shaped — named cases, and over the whole table no guess lands in
 *      Howe's boys' room, little kids' room or upstairs bathroom
 *
 *   run:  node test_newfam_guess.js
 *         NFGUESS_BEFORE_SRC=<a clean index.html>  node test_newfam_guess.js   (take "the app before" from that file)
 *         NFGUESS_INDEX=<a changed copy of index.html>  node test_newfam_guess.js   (a fault run)
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const INDEX = process.env.NFGUESS_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + String(extra).slice(0, 400) + ")" : "")); }
}

// ── the app before: each NFGUESS line put back as it was (or a clean file) ──────────────────────────────────────────────
const ORIGINAL = {   // the start of each changed line → the line as it was
  "  const l=(function(t){ return (typeof HA_IS_HOWE!==\"undefined\"&&!HA_IS_HOWE)?t.replace(/\\b(?:sunny": "  const l=String(label||\"\").toLowerCase();",
  "  const l=(function(t){ return (typeof HA_IS_HOWE!==\"undefined\"&&!HA_IS_HOWE)?t.replace(/\\b(?:king": "  const l=String(label||\"\").toLowerCase();",
  "  const _nf=(typeof HA_IS_HOWE!==\"undefined\"&&!HA_IS_HOWE), l=": "  const l=String((j&&j.label)||\"\").toLowerCase(), z=(j&&j.zone)||\"\";",
  "  if(/boys|bunk/.test(l)||": "  if(/boys|bunk/.test(l)||((/your room|my room|vacuum.*room|nightstand|dresser/.test(l))&&(j.who===\"lincoln\"||j.who===\"ellis\"))) return \"boys\";",
  "  if(/nightstand|dresser|your room|my room/.test(l)&&": "  if(/nightstand|dresser|your room|my room/.test(l)&&(j.who===\"lucy\"||j.who===\"julian\")) return \"lj\";",
};
function revert(text) {
  return text.split("\n").map(line => {
    if (line.indexOf("// NFGUESS") < 0) return line;
    const k = Object.keys(ORIGINAL).find(p => line.indexOf(p) === 0);
    return k ? ORIGINAL[k] : line;
  }).join("\n");
}
const beforeSrc = process.env.NFGUESS_BEFORE_SRC ? fs.readFileSync(process.env.NFGUESS_BEFORE_SRC, "utf8") : revert(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));

function cut(text) {
  const a = text.indexOf("function hhGuessArea(label,slot,rot){"), b = text.indexOf("\n}\n", text.indexOf("function hhGuessFloor(label,zone){"));
  const c = text.indexOf("function hhGuessRoom(j){"), d = text.indexOf("\n}\n", c);
  if (a < 0 || b < 0 || c < 0 || d < 0) throw new Error("guess functions not found");
  return { af: text.slice(a, b + 3), room: text.slice(c, d + 3), after: text.slice(d + 3, text.indexOf("\n", d + 3)) };
}
const NOW = cut(src), WAS = cut(beforeSrc);
function world(code, howe) {
  const ctx = {}; if (howe !== undefined) ctx.HA_IS_HOWE = howe;
  vm.createContext(ctx); vm.runInContext(code.af + code.room, ctx);
  return { area: ctx.hhGuessArea, floor: ctx.hhGuessFloor, room: ctx.hhGuessRoom };
}

// A. the lines
const marks = (src.match(/\/\/ NFGUESS/g) || []).length;
ok("A1 five NFGUESS lines, all inside the three functions", marks === 5 && ((NOW.af + NOW.room).match(/\/\/ NFGUESS/g) || []).length === 5, marks);
ok("A2 the app before has none and reads as the old rules", (beforeSrc.match(/\/\/ NFGUESS/g) || []).length === 0 && WAS.af.indexOf('  const l=String(label||"").toLowerCase();') > 0);
ok("A3 the line after hhGuessRoom (hhRoomOf) is the app before's", NOW.after === WAS.after && /^function hhRoomOf\(j\)/.test(NOW.after), NOW.after.slice(0, 80));
ok("A4 outside the three functions nothing changed", src.split(NOW.af).join("").split(NOW.room).join("") === beforeSrc.split(WAS.af).join("").split(WAS.room).join("") || !!process.env.NFGUESS_BEFORE_SRC);

// ── the table ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const LABELS = [
  // generic
  "Brush teeth", "Take vitamins", "Put clothes on", "Change underwear & socks", "Shower", "Take a bath", "Take meds", "Pjs on",
  "Feed the dog", "Walk the dog", "Feed the cat", "Scoop the litter", "Feed the rabbit", "Give hay to rabbit", "Feed the bunny",
  "Feed crickets", "Clean the lizard tank", "Feed the pets", "Fill the dog's water",
  "Pick up toys", "Tidy the living room", "Shoes by the door", "Put away laundry", "Toys back in bin",
  "Sweep the kitchen", "Wipe the counters", "Unload the dishes", "Clean the fridge", "Wipe the stove", "Clean the microwave",
  "Vacuum the living room", "Dust the bookcase", "Wipe the coffee table", "Tidy the couch", "Dust the tv",
  "Clean the bathroom", "Scrub the toilet", "Wipe the mirror", "Clean the sink", "Scrub tubs", "Clean the shower",
  "Make your bed", "Change the sheets", "Strip the beds", "Clean your room", "Clean my room", "Dust the nightstand",
  "Tidy the dresser", "Vacuum your room", "Vacuum the stairs", "Clean the upstairs hallway", "Tidy the playroom",
  "Wipe the desk", "Tidy the school room", "Clean the office", "Sweep the entry", "Wipe the front door", "Dust baseboards",
  "Sweep the front hallway", "Take out trash", "Water the plants", "Wipe the island", "Sweep the dining room",
  "Clean the master bathroom", "Wash our room's windows", "Wipe the side door", "Clean behind new couch",
  // Howe's own words
  "Feed Sunny", "Water sunny", "Feed sunny greens", "Let Chloe out", "Feed Greg", "Brush Chloe's teeth", "Empty the bokashi",
  "Make the king bed", "Vacuum the queen room", "Tidy the boys room", "Vacuum the boys' room", "Make the bunk beds", "Vacuum under the bunk",
  "Clean Mom's bathroom", "Wipe the top of stairs bathroom sink", "Sweep the bunny room", "Dust the china cabinet",
  "Wipe the columns", "Dust the king nightstand", "Clean the boys bathroom",
];
const WHO = ["lincoln", "ellis", "lucy", "julian", "mom", "dad", "grab", "kid_a", ""];
const ZONES = ["", "bedrooms", "kitchen", "living", "school", "bath", "zmsfeex6r"];
const AREAS = ["", "health", "animals", "pickup", "cleaning"];
const HOWE_WORD = /\b(?:sunny|greg|chloe|bokashi|king|queen|boys|bunks?|china|columns)\b|mom'?s bathroom|top of stairs|bunny room/i;
function all(fns) {
  const out = {};
  LABELS.forEach(l => {
    ["", "morning"].forEach(sl => ["", "x"].forEach(r => { out["area|" + l + "|" + sl + "|" + r] = fns.area(l, sl, r); }));
    ZONES.forEach(z => { out["floor|" + l + "|" + z] = fns.floor(l, z); });
    WHO.forEach(w => ZONES.forEach(z => AREAS.forEach(a => { out["room|" + l + "|" + w + "|" + z + "|" + a] = fns.room({ label: l, who: w, zone: z, area: a }); })));
  });
  return out;
}
function diffs(a, b, keep) { return Object.keys(a).filter(k => (!keep || keep(k)) && a[k] !== b[k]).map(k => k + ": " + b[k] + " → " + a[k]); }

// B. Howe
const H1 = all(world(NOW, true)), H0 = all(world(WAS, true)), Hu = all(world(NOW, undefined));
ok("B1 Howe: every guess is the app before's (" + Object.keys(H1).length + " guesses)", diffs(H1, H0).length === 0, diffs(H1, H0).slice(0, 5).join(" | "));
ok("B2 a world with no HA_IS_HOWE guesses as Howe", diffs(Hu, H0).length === 0, diffs(Hu, H0).slice(0, 5).join(" | "));
ok("B3 Howe still: Let Chloe out → animals · boys room → up/boys · dresser (Lucy) → lj · nightstand (Lincoln) → boys · china → down/kitchen",
  H1["area|Let Chloe out||"] === "animals" && H1["floor|Tidy the boys room|"] === "up" && H1["room|Tidy the boys room|kid_a||"] === "boys" &&
  H1["room|Tidy the dresser|lucy||"] === "lj" && H1["room|Dust the nightstand|lincoln||"] === "boys" && H1["room|Clean your room|lucy||"] === "ours" && H1["floor|Dust the china cabinet|"] === "down" && H1["room|Dust the china cabinet|mom||"] === "kitchen");

// C. another family, generic labels
const N1 = all(world(NOW, false)), N0 = all(world(WAS, false));
const generic = k => !HOWE_WORD.test(k.split("|")[1]);
const kidRule = k => { const p = k.split("|"); return p[0] === "room" && ["lincoln", "ellis", "lucy", "julian"].indexOf(p[2]) >= 0; };
ok("C1 another family: every area and floor guess for a label with no Howe word is the app before's",
  diffs(N1, N0, k => generic(k) && k.indexOf("room|") !== 0).length === 0, diffs(N1, N0, k => generic(k) && k.indexOf("room|") !== 0).slice(0, 5).join(" | "));
ok("C2 another family: every room guess for a label with no Howe word, for a person who is not a Howe kid's id, is the app before's",
  diffs(N1, N0, k => generic(k) && k.indexOf("room|") === 0 && !kidRule(k)).length === 0, diffs(N1, N0, k => generic(k) && k.indexOf("room|") === 0 && !kidRule(k)).slice(0, 5).join(" | "));
ok("C3 generic guesses stay: dog → animals, bunny → animals, crickets → animals, teeth → health, toilet → ask/bathdown, kitchen → down/kitchen, sheets → up/ours",
  N1["area|Feed the dog||"] === "animals" && N1["area|Feed the bunny||"] === "animals" && N1["area|Feed crickets||"] === "animals" && N1["area|Brush teeth||"] === "health" &&
  N1["floor|Scrub the toilet|"] === "ask" && N1["room|Scrub the toilet|mom||"] === "bathdown" && N1["floor|Sweep the kitchen|"] === "down" && N1["room|Sweep the kitchen|mom||"] === "kitchen" &&
  N1["floor|Change the sheets|"] === "up" && N1["room|Change the sheets|mom||"] === "ours" && N1["room|Tidy the playroom|kid_a||"] === "playroom");

// D. another family, Howe words
const D = [
  ["area|Let Chloe out||", "cleaning", "animals"], ["area|Feed Sunny||", "cleaning", "animals"], ["area|Feed Greg||", "cleaning", "animals"],
  ["area|Empty the bokashi||", "cleaning", "animals"], ["area|Brush Chloe's teeth||", "health", "animals"],
  ["floor|Tidy the boys room|", "ask", "up"], ["floor|Vacuum the queen room|", "ask", "up"], ["floor|Dust the china cabinet|", "ask", "down"],
  ["floor|Wipe the columns|", "ask", "down"],
  ["room|Tidy the boys room|kid_a||", "any", "boys"], ["room|Vacuum under the bunk|kid_a||", "any", "boys"], ["room|Clean Mom's bathroom|mom||", "any", "bathup"],
  ["room|Sweep the bunny room|mom||", "any", "school"], ["room|Dust the china cabinet|mom||", "any", "kitchen"], ["room|Wipe the columns|mom||", "any", "living"],
  ["room|Dust the nightstand|lincoln||", "any", "boys"], ["room|Tidy the dresser|ellis||", "any", "boys"], ["room|Tidy the dresser|lucy||", "any", "lj"],
  ["room|Dust the nightstand|julian||", "any", "lj"], ["room|Clean your room|ellis||", "ours", "ours"],   // "your room" holds "our room": both apps say Mom and Dad's room (a quirk for every family, not changed here)

];
D.forEach(([k, want, was]) => ok("D " + k.replace(/\|+$/, "").replace(/\|/g, " · ") + " → " + want + " (the app before: " + was + ")", N1[k] === want && N0[k] === was, N1[k] + " / " + N0[k]));
const howeRooms = Object.keys(N1).filter(k => k.indexOf("room|") === 0 && ["boys", "lj", "bathup"].indexOf(N1[k]) >= 0);
ok("D-all another family: no guess in the whole table lands in Howe's boys' room, little kids' room or upstairs bathroom", howeRooms.length === 0, howeRooms.slice(0, 5).join(" | "));
const howeAnimals = Object.keys(N1).filter(k => k.indexOf("area|") === 0 && N1[k] === "animals" && !/dog|rabbit|bunny|hay|litter|cricket|reptile|lizard|cat\b|pet|animal/i.test(k.split("|")[1]));
ok("D-all another family: \"animals\" only from a generic animal word", howeAnimals.length === 0, howeAnimals.slice(0, 5).join(" | "));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
