// 🌱 GARDEN NO HOME PLACE — her yes 2026-12-04 ("Yes, remove them"): the family's ZIP, town and the "miles from" line came out
// of the live garden files (gardenstart.js place comment + the on-screen source label, the headers of gardencare_nc_central.js
// and gardenpack_nc_central_extra.js) and out of the garden tests' own "must not appear" lists, which spelled the ZIP out.
// This test keeps them out WITHOUT naming them: it looks for anything shaped like an NC ZIP (27xxx / 28xxx), a ZIP written
// in ("ZIP 12345"), a "miles from" line, or the town (the Spencer declination formula in gardengh.js is a scientist, allowed).
// Published source names she chose to keep on 2026-12-02 (the county Extension office, the local paper) are NOT checked here.
//   run: node test_garden_no_home_place.js
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const files = fs.readdirSync(__dirname).filter(f => /^(garden.*|test_garden.*)\.js$/.test(f) && f !== "test_garden_no_home_place.js").sort();  // not itself: its own comments name what it looks for
ok("found the garden files and their tests", files.length >= 40 && files.includes("garden.js") && files.includes("gardenstart.js"), files.length);
const hits = (re) => { const out = []; files.forEach(f => fs.readFileSync(path.join(__dirname, f), "utf8").split("\n").forEach((l, i) => { if (re.test(l)) out.push(f + ":" + (i + 1)); })); return out; };
let h;
// one allowed: test_garden_wxpage.js feeds a downtown Raleigh ZIP to parseSpot to prove a ZIP is REFUSED as a garden spot
h = hits(/\b2[78]\d{3}\b/).filter(x => x !== "test_garden_wxpage.js:" + wxLine());                                ok("no NC-ZIP-shaped number in any garden file or test", h.length === 0, h);
h = hits(/\bZIP\s*(code\s*)?[:#]?\s*\d{5}\b/i);             ok("no ZIP written into any garden file or test", h.length === 0, h);
h = hits(/\bmiles? from\b/i);                              ok("no \"miles from\" line in any garden file or test", h.length === 0, h);
h = hits(/\bSpencer\b(?! declination| \(1971\))/i);        ok("the town is not named (the Spencer (1971) declination formula is allowed)", h.length === 0, h);
const G = require(path.join(__dirname, "gardenstart.js"));
const src = G.PROFILES["nc-central"].src;
ok("the place label that can show on screen names no town", src === "NOAA 1991–2020 normals, a central NC station (plan §3.1)", src);
ok("the place's dates did not move", J(G.PROFILES["nc-central"]) === J({ lastFreeze:"04-06", lastFrost:"04-18", frostFree:"04-15", safe:"05-01", firstFrost:"10-22", firstFreeze:"10-30", lat:35.69, safeMode:false, src }), G.PROFILES["nc-central"]);
function wxLine() { return fs.readFileSync(path.join(__dirname, "test_garden_wxpage.js"), "utf8").split("\n").findIndex(l => /parseSpot refuses words, one number, a ZIP code/.test(l)) + 1; }
function J(x) { return JSON.stringify(x); }
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
