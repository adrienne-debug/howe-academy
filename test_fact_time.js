/*
 * 🐍 FACTMOM — Fact time with Mom (Andrew's ask 2026-12-14: Julian's snake facts are written and he can't read them).
 * A Pre-K kid's flip card whose back is a sentence gets three buttons on the FRONT of Mom's drill card:
 * 👂 Hear it · 🗣 Say it together · ❓ Ask (a fill-in-the-blank question, the blanked word never on the front).
 * School-age kids and every other kind of card draw as before. Display only — no writes.
 * Runs the REAL FACTMOM block sliced from index.html.
 *   run:  node test_fact_time.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
const a = src.indexOf("// FACTMOM_START"), b = src.indexOf("// FACTMOM_END");
ok("the block is marked once", a > 0 && b > a && src.indexOf("// FACTMOM_START", a + 1) < 0);
const blk = src.slice(a, b);

// ── by text ──
ok("no database writes, no storage", !/db\.|\.update\(|\.set\(|HA_LS|localStorage/.test(blk));
ok("speech only through mastSpeak", !/SpeechSynthesisUtterance|speechSynthesis|new Audio/.test(blk) && /mastSpeak\(/.test(blk));
ok("no kid's name in the block", !/lincoln|ellis|lucy|julian|caleb|taylor|makenzie|andrew/i.test(blk));
ok("no 🔀", blk.indexOf("\u{1F500}") < 0);
const hook = src.match(/c\+=ftStripHtml\(\{preK:typeof isPreK==="function"&&isPreK\(masteryKid\),mode:_catMode,rule:_ruleStyle,spell:_isSpell,rev:_faceRev,faceName:_faceName,back:_backText\}\);/g) || [];
ok("one hook, in the drill's flip-card front, right after the name", hook.length === 1 && (() => {
  const i = src.indexOf(hook[0]), nm = src.lastIndexOf("else if(!_ruleStyle&&!_faceName) c+='<div class=\"mast-slide-name\">'+it.prompt+'</div>';", i);
  return nm > 0 && i - nm < 200 && src.indexOf("mast-flip-back", nm) > i;
})());

// ── run it ──
const said = [];
const ctx = { console, String, mastSpeak: (t, o) => said.push([t, o || null]) };
vm.createContext(ctx);
vm.runInContext(blk + "\nthis.ftIsFactCard=ftIsFactCard;this.ftBlank=ftBlank;this.ftStripHtml=ftStripHtml;this.ftSay=ftSay;this.ftPlain=ftPlain;", ctx);
const F = "Its wide, flat head is shaped like a hammer.";
const base = { preK: true, mode: "flip", rule: false, spell: false, rev: false, faceName: false, back: F };
const W = o => Object.assign({}, base, o);

ok("a Pre-K kid's flip fact card gets Fact time", ctx.ftIsFactCard(base));
ok("a school-age kid's card does not", !ctx.ftIsFactCard(W({ preK: false })) && ctx.ftStripHtml(W({ preK: false })) === "");
ok("flash / quiz / spell decks do not", !ctx.ftIsFactCard(W({ mode: "flash" })) && !ctx.ftIsFactCard(W({ mode: "quiz" })) && !ctx.ftIsFactCard(W({ mode: "spell" })));
ok("rule, spelling, reversed and guess-the-name cards do not", !ctx.ftIsFactCard(W({ rule: true })) && !ctx.ftIsFactCard(W({ spell: true })) && !ctx.ftIsFactCard(W({ rev: true })) && !ctx.ftIsFactCard(W({ faceName: true })));
ok("a short back (a word, a tile-sized answer) does not", !ctx.ftIsFactCard(W({ back: "Copperhead" })) && !ctx.ftIsFactCard(W({ back: "A snake with a copper hea" .slice(0, 24) })));
ok("no back, or a /sound/ back, does not", !ctx.ftIsFactCard(W({ back: "" })) && !ctx.ftIsFactCard(W({ back: "/k/ as in cat, kite and kangaroo" })));

const t1 = ctx.ftBlank(F);
ok("the question leaves off the last key word", t1 && t1.word === "hammer" && t1.ask === "Its wide, flat head is shaped like a …", t1);
const t2 = ctx.ftBlank("The biggest fish in the world — it can grow longer than a school bus! It eats tiny plankton.");
ok("…across sentences, skipping punctuation", t2 && t2.word === "plankton" && t2.ask === "The biggest fish in the world — it can grow longer than a school bus! It eats tiny …", t2);
const t3 = ctx.ftBlank("Snakes smell the air with their tongues, not their noses.");
ok("…skipping little words at the end", t3 && t3.word === "noses" && /their …$/.test(t3.ask), t3);
const t4 = ctx.ftBlank("Copperheads hide in dead leaves on the ground.");
ok("…“ground”, not “the”", t4 && t4.word === "ground", t4);
ok("too little left to ask → no question", ctx.ftBlank("It is big.") === null && ctx.ftBlank("") === null);
ok("tags are stripped from a fact", ctx.ftPlain("A <u>copperhead</u>&nbsp;is &amp; was") === "A copperhead is & was");

const h = ctx.ftStripHtml(base);
ok("the strip has the three buttons", /1 · Hear it/.test(h) && /2 · Say it together/.test(h) && /3 · Ask/.test(h));
const front = h.replace(/data-ft-fact="[^"]*"/g, "");
ok("the blanked word is never on the front (only the button's hidden data carries the whole fact)", !/hammer/.test(front) && /shaped like a …/.test(front));
ok("each button stops the tap from flipping the card", (h.match(/event\.stopPropagation\(\);ftSay\(this,[123]\)/g) || []).length === 3);
ok("no question → no Ask button, a say-it-again line instead", (() => { const x = ctx.ftStripHtml(W({ back: "It is big and so are they." })); return x !== "" && !/3 · Ask/.test(x) && /Say it together once more/.test(x); })());
ok("a fact with quotes and <tags> is escaped in the attributes", (() => { const x = ctx.ftStripHtml(W({ back: 'It says "hiss" when it is <b>scared</b> of you.' })); return x.indexOf('"hiss"') < 0 && x.indexOf("&quot;hiss&quot;") > 0; })());

// buttons speak
const el = { getAttribute: k => ({ "data-ft-fact": F, "data-ft-ask": t1.ask })[k] || null };
said.length = 0; ctx.ftSay(el, 1); ctx.ftSay(el, 2); ctx.ftSay(el, 3);
ok("1 says the fact", said[0] && said[0][0] === F && said[0][1] === null, said[0]);
ok("2 says it again, slower", said[1] && said[1][0] === F && said[1][1] && said[1][1].rate < 0.85, said[1]);
ok("3 says the question, never the blanked word", said[2] && /shaped like a/.test(said[2][0]) && !/hammer/.test(said[2][0]), said[2]);
said.length = 0; ctx.ftSay(null, 1); ctx.ftSay({ getAttribute: () => null }, 3);
ok("nothing to say → silent, no throw", said.length === 0);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
