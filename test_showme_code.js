/*
 * Node tests — 🤫 SHOWME_CODE: a pick never shows the answer it asks for (Andrew's report 2026-12-14: Julian's Numbers
 * "Show Me" card read "Tap the 19!" over a 19 tile, and Letters read "Tap the S!" over an S tile).
 *   · A glyph card (its tile IS the letter / number) on the Written cue shows a grown-up's code, never the glyph:
 *     numbers → the number word ("nineteen"); letters → "the letter between R and T"; nothing else → the Spoken cue.
 *   · The two wrong tiles are never the code's own neighbour letters (no pick-the-missing-one).
 *   · Picture cards keep "Tap the stegosaurus!"; Spoken and Look away are unchanged; nothing is said on its own.
 *   · Memory flip, "same card" board: a flipped 19 tile no longer asks "Pick its name" over chips 19 · 18 · 20.
 *   · 🎯 Pick it (PATPICK): a back that reads the same as the front gives no chips.
 * Runs the REAL code sliced from index.html.   run:  node test_showme_code.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
const BLOCK = cut("// SHOWME_CUE_START", "// SHOWME_CUE_END");

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };

const spoken = [];
const ctx = { console, JSON, Object, String, Math, parseInt,
  masteryKid: "julian", masteryData: { julian_settings: {}, julian: [] },
  mastShowMe: {}, mastSpeak: t => spoken.push(t), _mastRe: () => {}, momHere: () => true, _dryRun: () => true, HA_LS: { setItem: () => {} }, db: null,
  mastLiveVisual: () => null, MAST_ANIMAL_EMOJI: { stegosaurus: "🦕", "t-rex": "🦖", triceratops: "🦕" }, MAST_COLOR_MAP: {},
  mastShapeVis: () => "", mastColorBorder: () => "#000", _matchEligible: () => true, _matchPairHtml: i => i.answer || "" };
vm.createContext(ctx);
vm.runInContext(["_smHash", "_smTileVis", "mastShowMeTap", "mastShowMeTiles", "_matchPlain", "_whichNorm", "_matchAsk", "_matchLures", "_matchGateBuild"].map(slice).join("\n") + "\n" + BLOCK, ctx);
const R = e => vm.runInContext(e, ctx);
const cue = (it, c) => { ctx.it = it; return R('mastShowMeCueHtml(it,"' + (c || "shown") + '","' + it.id + '|3",undefined)'); };
const plain = h => String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

console.log("── the code ──");
ok("19 → nineteen", R('mastShowMeCode("19")') === "nineteen");
ok("7, 20, 42, 100, 315", R('["7","20","42","100","315"].map(mastShowMeCode).join("|")') === "seven|twenty|forty-two|one hundred|three hundred fifteen");
ok("S → between R and T", R('mastShowMeCode("S")') === "the letter between R and T");
ok("lowercase keeps its case", R('mastShowMeCode("s")') === "the letter between r and t");
ok("A → before B, Z → after Y", R('mastShowMeCode("A")') === "the letter before B" && R('mastShowMeCode("Z")') === "the letter after Y");
ok("a short word or a phonogram has no code", R('mastShowMeCode("the")') === "" && R('mastShowMeCode("sh")') === "");

console.log("── the Written cue on a glyph card ──");
{ const r = cue({ id: "n19", prompt: "19", subject: "Numbers" }), p = plain(r.html);
  ok("Numbers: the grown-up's pill says nineteen", r.tiles === true && p.indexOf("Grown-up, ask for: nineteen") >= 0, p);
  ok("…and no 19 written anywhere above the tiles", !/\b19\b/.test(p) && r.wrong.indexOf("19") < 0, p);
  ok("…the 🔊 says it only when tapped", r.html.indexOf("mastSpeak('19')") >= 0 && spoken.length === 0);
  ok("…nothing is said on arrival (Mom asks)", R('mastShowMeAutoSay("n19|3")') === false && spoken.length === 0);
}
{ const r = cue({ id: "lS", prompt: "S", subject: "Letters" }), p = plain(r.html);
  ok("Letters: between R and T", p.indexOf("the letter between R and T") >= 0, p);
  ok("…no lone S above the tiles", !/(^|\s)S(\s|$|!)/.test(p.replace("Grown-up, ask for:", "")), p);
}
{ const r = cue({ id: "sw", prompt: "the", subject: "Sight Words" }), p = plain(r.html);
  ok("a short sight word on Written → the Spoken cue (🔊, never written)", p.indexOf("Tap the word you hear!") >= 0 && !/\bthe\b(?! word)/.test(p.replace("Tap the word you hear!", "")), p);
}
{ const r = cue({ id: "st", prompt: "stegosaurus", subject: "Dinosaurs" });
  ok("a picture card keeps \"Tap the stegosaurus!\"", r.html.indexOf("Tap the <u>stegosaurus</u>!") >= 0);
}
{ const r = cue({ id: "n19", prompt: "19", subject: "Numbers" }, "look");
  ok("Look away is unchanged (shows it, then hides it)", r.tiles === false && r.html.indexOf(">19<") >= 0);
}

console.log("── the wrong tiles ──");
{ const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c => ({ id: "L" + c, prompt: c, subject: "Letters" }));
  let bad = 0; for (let pn = 1; pn <= 60; pn++) for (const it of L) { ctx.it = it; ctx.items = L; const t = R("mastShowMeTiles(it,items," + pn + ").map(x=>x.prompt)"); const nb = R('mastShowMeNeighbours("' + it.prompt + '")'); if (t.some(x => nb.indexOf(x) >= 0)) bad++; }
  ok("a letter's tiles are never its neighbours (26 letters × 60 days)", bad === 0, bad);
  const three = [{ id: "a", prompt: "R", subject: "L" }, { id: "b", prompt: "S", subject: "L" }, { id: "c", prompt: "T", subject: "L" }];
  ctx.it = three[1]; ctx.items = three;
  ok("a deck of only R S T still plays (no tiles to spare)", R("mastShowMeTiles(it,items,4).length") === 3);
}

console.log("── Memory flip, same-card board ──");
{ const N = ["18", "19", "20", "21"].map(n => ({ id: "n" + n, prompt: n, subject: "Numbers", status: "active" }));
  ctx.masteryData.julian = N; ctx.it = N[1];
  ctx.st = { kid: "julian", deck: "Numbers", then: "pick", pairMode: "same" };
  ctx.t = { pid: "n19", html: R("_smTileVis(it)") };
  const g = R("_matchGateBuild(st,t,it)");
  ok("a flipped 19 tile is a Say-it turn, not Pick its name over 19 · 18 · 20", g.kind === "say" && !g.chips, g);
  const D = ["stegosaurus", "t-rex", "triceratops"].map(n => ({ id: n, prompt: n, subject: "Dinos", status: "active" }));
  ctx.masteryData.julian = D; ctx.it = D[0]; ctx.st = { kid: "julian", deck: "Dinos", then: "pick", pairMode: "same" }; ctx.t = { pid: D[0].id, html: R("_smTileVis(it)") };
  const g2 = R("_matchGateBuild(st,t,it)");
  ok("a picture tile still asks Pick its name over word chips", g2.kind === "pick" && g2.chips.length === 3, g2);
}

console.log("── 🎯 Pick it ──");
{ const f = slice("mstPickChips");
  ok("a back that reads the same as the front gives no chips", f.indexOf('if(mine&&!pic&&_matchPlain(mine).toLowerCase()===_matchPlain(card.name).toLowerCase()) mine=null;') >= 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
