// test_sounds_soon.js — SOUNDSOON (index.html): 🔊 each letter's sound card comes up soon after the child knows its name (her "yes
// each sound letters card", 2026-12-28). Pins: what "knows" means · never more new cards than before · turns, sound then letter ·
// a child partway keeps every card and gets the sounds one by one · the old order · custom paths and stage 3 untouched · writes.
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } };
const BLOCK = src.slice(src.indexOf("// SOUNDSOON_START"), src.indexOf("// SOUNDSOON_END"));
const LADDER = ["every_other_day", "weekly", "graduated"], ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const lp = src.slice(src.indexOf("const LP_SOUNDS={"), src.indexOf("// LETTERTEAMS_START")), SOUNDS = new Function(lp + ";return LP_SOUNDS;")();

function world(o) {
  o = o || {}; const calls = [];
  const card = (s, p, st, x) => Object.assign({ id: s[0] + "_" + p, subject: s, prompt: p, status: st, tier: st === "active" ? "weekly" : "daily", tally_dots: st === "active" ? 5 : 0, consecutive_correct: 0 }, x || {});
  const items = o.items ? o.items(card) : [], decks = [{ key: "Letters" }, { key: "Lowercase" }, { key: "Letter Sounds", mode: "flip", introCap: 2, cards: ABC.map(L => ({ name: L.toLowerCase() + " sound", def: SOUNDS[L.toLowerCase()] })) }];
  const W = { unitStudies: { lp: { id: "lp", starter: o.starter || "letters_path", enrolled: { j: true }, decks, kidStage: { j: Object.assign({ stage: o.stage || 1 }, o.ks || {}) } } }, masteryData: { j: items, j_settings: o.set || {} }, masteryKid: "j",
    mastIntroMaxFor: d => (d === "Letters" ? 3 : 2), mastBankEligible: (k, d) => d === "Letters" ? ABC : ABC.map(x => x.toLowerCase()), mastMintFromBank: (s, p) => card(s, p, "introduction"),
    STARTER_HOWTO: { "Letter Sounds": { main: "m", kid: "k" } }, haKey: x => x, momHere: () => o.mom !== false, renderAll() {}, utsJ: String, _dryRun: () => !!o.dry, db: { ref: p => ({ set: v => calls.push(["set", p, v]), update: v => calls.push(["update", p, v]) }) } };
  const api = new Function(...Object.keys(W), BLOCK + "\nreturn {ssoAfterScores,ssoKnows,ssoWaiting,ssoToggle,ssoRowHtml,ssoFace,ssoOn};")(...Object.values(W));
  // one save: `shown` = the learning cards that finish now; the app's own auto-pull has already put in the next card of that deck
  const save = shown => { const minted = [], due = [], sc = {}; shown.forEach(id => { const it = items.find(i => i.id === id); it.status = "active"; it.tier = LADDER[0]; it.tally_dots = 5; due.push(it); sc[id] = "shown"; const all = W.mastBankEligible("j", it.subject), nx = it.subject === "Letter Sounds" ? null : all.find(p => !items.some(i => i.subject === it.subject && i.prompt === p)); if (nx) { const m = card(it.subject, nx, "introduction"); items.push(m); minted.push(m); } });
    api.ssoAfterScores("j", items, due, sc, minted, { ladder: LADDER, auto_pull: true }); return minted.map(m => m.subject[0] === "L" && m.subject !== "Letter Sounds" ? m.prompt : m.prompt); };
  return { api, W, items, calls, save, learning: () => items.filter(i => i.status === "introduction").length };
}

console.log("1. the block and its lines");
ok("once, right after GATESTART, with her words and the date", src.split("// SOUNDSOON_START").length === 2 && src.indexOf("// GATESTART_END\n// SOUNDSOON_START") > 0 && /yes each sound/.test(BLOCK) && /2026-12-28/.test(BLOCK));
ok("both saves call it after GATESTART: the drill's and the paper drill's", (src.match(/mastGateStart\([^\n]*\n\s*if\(_jset\.auto_pull&&typeof ssoAfterScores==="function"\)/g) || []).length === 2);
ok("no dialogs", !/confirm\(|alert\(|prompt\(/.test(BLOCK));
{ const o = require("./test_fixtures/sounds_soon_out.js"); ok("the control fixture takes it out whole", !/\bsso[A-Z]|SOUNDSOON/.test(o.out(src)) && o.out("x") === "x" && !!o.controlChain); }

console.log("2. when a child knows a letter's name");
{ const { api } = world(), k = x => api.ssoKnows(x, LADDER);
  ok("still learning, waiting, or only just out of learning: not yet", !k({ status: "introduction", tier: "daily" }) && !k({ status: "parked" }) && !k({ status: "active", tier: LADDER[0], consecutive_correct: 0 }) && !k(null));
  ok("right since: yes", k({ status: "active", tier: "weekly" }) && k({ status: "active", tier: LADDER[0], consecutive_correct: 1 })); }

console.log("3. never more new cards, and they take turns");
{ let w = world({ items: c => [c("Letters", "A", "active", { tier: LADDER[0] }), c("Letters", "B", "introduction"), c("Letters", "C", "introduction")] });
  ok("no letter known yet: the next letter comes, as before", w.save(["L_B"]).join() === "D" && w.learning() === 2);
  w = world({ items: c => [c("Letters", "A", "active"), c("Letters", "B", "active"), c("Letters", "C", "active"), c("Letters", "D", "introduction"), c("Letters", "E", "introduction"), c("Letters", "F", "introduction")] });
  const n = w.save(["L_D", "L_E", "L_F"]); ok("three places open: sound, letter, sound. Three new cards, not more", n.join() === "a sound,G,b sound" && w.learning() === 3, n);
  const m = w.save(["L_a sound"]); ok("a sound that is learned hands its place to a letter next", m.join() === "H" && w.learning() === 3, m);
  ok("a drill where nothing finishes brings nothing", w.save([]).length === 0);
  w = world({ items: c => ABC.map(L => c("Letters", L, "active")).concat(["c", "o"].map(l => c("Lowercase", l, "active")), [c("Lowercase", "s", "introduction"), c("Lowercase", "v", "introduction")]), stage: 2 });
  const before = JSON.stringify(w.items.slice(0, 28)), g = w.save(["L_s"]); ok("partway through, every big letter known: one sound, not twenty-six", g.join() === "a sound" && w.learning() === 2, g);
  ok("…and every card already passed off is untouched", JSON.stringify(w.items.slice(0, 28)) === before);
  ok("the sound card carries the path's own sound", w.items.find(i => i.prompt === "a sound").answer === SOUNDS.a); }

console.log("4. who it leaves alone");
{ const it = c => [c("Letters", "A", "active"), c("Letters", "B", "introduction")];
  ok("the old order, a custom path, stage 3, another unit: the next letter, as before", [{ ks: { soundsLast: true } }, { ks: { route: { tracks: [] } } }, { stage: 3 }, { starter: "x" }].every(o => world(Object.assign({ items: it }, o)).save(["L_B"]).join() === "C"));
  const w = world({ items: it }); w.api.ssoToggle("lp", "j"); w.api.ssoToggle("lp", "j"); ok("the switch: one leaf, then taken away", JSON.stringify(w.calls) === JSON.stringify([["set", "unitStudies/lp/kidStage/j/soundsLast", true], ["set", "unitStudies/lp/kidStage/j/soundsLast", null]]), w.calls);
  const k = world({ items: it, mom: false }); k.api.ssoToggle("lp", "j"); ok("Mom only, and no row for anyone else", !k.calls.length && k.api.ssoRowHtml(k.W.unitStudies.lp, "j", false) === "" && /Keep sounds for the end/.test(w.api.ssoRowHtml(w.W.unitStudies.lp, "j", true))); }

console.log("5. the settings and the card's face");
{ const w = world({ items: c => [c("Letters", "A", "active"), c("Letters", "B", "introduction")] }); w.save(["L_B"]);
  ok("the deck's settings go in once, one targeted update", w.calls.length === 1 && w.calls[0][1] === "mastery/j_settings" && JSON.stringify(Object.keys(w.calls[0][2])) === JSON.stringify(["cat_modes/Letter Sounds", "cat_intro_max/Letter Sounds", "cat_instructions/Letter Sounds", "cat_instructions_kid/Letter Sounds"]), w.calls);
  const own = world({ set: { cat_modes: { "Letter Sounds": "flash" }, cat_intro_max: { "Letter Sounds": 1 }, cat_instructions: { "Letter Sounds": "mine" } }, items: c => [c("Letters", "A", "active"), c("Letters", "B", "introduction")] }); own.save(["L_B"]); ok("a mom's own settings stay", !own.calls.length);
  const dry = world({ dry: true, items: c => [c("Letters", "A", "active"), c("Letters", "B", "introduction")] }); dry.save(["L_B"]); ok("a dry run writes nothing", !dry.calls.length);
  ok("big and little together until the little letter is known", world().api.ssoFace("a") === "Aa" && world({ items: c => [c("Lowercase", "a", "active")] }).api.ssoFace("a") === "a"); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
