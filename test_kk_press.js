/*
 * test_kk_press.js — KKPRESS: a quiet press on the General Console instead of the browser's blue tap flash (Andrew's ask 2026-12-10:
 * "when I click something like Julian's name … it makes that whole area blue. Could we not have it do that? … I want it to be able to
 * know that it's been clicked, but the blue looks a little cheap"). Looks only: one CSS block, console only.
 *   node test_kk_press.js
 */
"use strict";
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name); } }

const a = src.indexOf("/* KKPRESS_START"), b = src.indexOf("/* KKPRESS_END */");
ok("the block is there, once", a > 0 && b > a && src.indexOf("/* KKPRESS_START", a + 1) < 0);
const blk = src.slice(a, b);
ok("it sits in the page's style sheet, after the Today row's", a < src.indexOf("</style>") && a > src.indexOf("/* KKTODAY_END */"));
ok("it cites his words", /the blue looks a little cheap/.test(blk));
const rules = blk.slice(blk.indexOf("*/") + 2).trim().split("\n").filter(Boolean);
ok("two rules: at rest, and pressed", rules.length === 2);
const TAPS = ["#sl-grid .kkq-tap", "#sl-grid .kkq-pm", "#sl-grid .kkt-cell", ".kk-btn[data-kkq]"];
const sel = r => r.slice(0, r.indexOf("{")).split(",");
ok("every selector is the console's only (body.kioskr)", rules.every(r => sel(r).every(s => s.indexOf("body.kioskr ") === 0)));
ok("at rest: the four name taps", JSON.stringify(sel(rules[0])) === JSON.stringify(TAPS.map(t => "body.kioskr " + t)));
ok("pressed: the same four, :active", JSON.stringify(sel(rules[1])) === JSON.stringify(TAPS.map(t => "body.kioskr " + t + ":active")));
ok("the browser's tap flash is off", /-webkit-tap-highlight-color:transparent/.test(rules[0]));
ok("a held finger does not select the name's text", /user-select:none/.test(rules[0]));
ok("the press eases in and out", /transition:transform \.12s ease,opacity \.12s ease/.test(rules[0]));
ok("pressed: dips a little and dims", /\{transform:scale\(\.94\);opacity:\.65\}$/.test(rules[1]));
ok("no colour, no background in it (the blue is not swapped for another flash)", !/background|#[0-9a-f]{3,6}\b|rgb/i.test(rules.join("")));
ok("the taps it dresses are still drawn: names", /class="kkq-tap" onclick="kkSel\(/.test(src));
ok("… a person's Today notes", /class="kkt-cell" onclick="kkSel\(/.test(src));
ok("… the quick buttons", src.indexOf("data-kkq") > 0);
ok("no script in the block", !/function|=>/.test(blk));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
