// 🏛 GEOCAPFACE — a capitals deck always asks for the capital (Andrew's report 2026-12-14, Ellis's drill: the State Capitals
// cards showed only the state outline on the front and the state's name on the back — the capital never appeared). Runs the
// real GEOCAPFACE block and the real mastCatFace:
//  · State Capitals / World Geography on "name" (Photo → name) — from the kid's own setting or the unit's deck — read as "desc";
//  · "reversed" (capital → state) and "desc" pass through; every other deck keeps "name" (State Shapes, Science, …);
//  · the Units switch and both Mastery flip-style buttons are hidden for a capitals deck;
//  · the drill and the study session both decide "guess the name" through mastCatFace;
//  · mutation: with the guard taken out, Ellis's State Capitals reads "name" again (the bug), so the test would catch it.
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 300) : "")); } }
const a = src.indexOf("// GEOCAPFACE_START"), b = src.indexOf("// GEOCAPFACE_END");
ok("GEOCAPFACE block once", a > 0 && b > a && src.indexOf("// GEOCAPFACE_START", a + 1) < 0);
const block = src.slice(a, b);
const s = src.indexOf("function mastCatFace("), e = src.indexOf("\n}\n", s);
const faceFn = src.slice(s, e + 3);
ok("mastCatFace sits right after the block", s > b && s - b < 400);
function build(fnSrc, blk) {
  return new Function("masteryData", "unitStudies", "masteryKid", blk + "\n" + fnSrc + "\nreturn mastCatFace;");
}
const unitName = { geo: { decks: [{ key: "State Capitals", flipFace: "name" }, { key: "State Shapes", flipFace: "name" }, { key: "World Geography", flipFace: "name" }] } };
const md = { ellis_settings: { cat_face: { "State Capitals": "name", "Science": "name" } }, lincoln_settings: {} };
const ellis = build(faceFn, block)(md, unitName, "ellis");
ok("Ellis's own 'name' on State Capitals reads as Name → facts", ellis("State Capitals") === "desc");
ok("another deck keeps Ellis's 'name'", ellis("Science") === "name");
ok("State Shapes keeps the unit's Photo → name", ellis("State Shapes") === "name");
ok("World Geography on the unit's 'name' reads as Name → facts", ellis("World Geography") === "desc");
const linc = build(faceFn, block)(md, unitName, "lincoln");
ok("the unit's 'name' on State Capitals reads as Name → facts (no kid setting)", linc("State Capitals") === "desc");
const rev = build(faceFn, block)({ ellis_settings: { cat_face: { "State Capitals": "reversed" } } }, {}, "ellis");
ok("reversed (capital → state) still works", rev("State Capitals") === "reversed");
const none = build(faceFn, block)({}, {}, "ellis");
ok("no setting anywhere → desc", none("State Capitals") === "desc" && none("Vocabulary") === "desc");
// mutation: the old mastCatFace (no guard) gives the bug back
const bare = faceFn.replace(/geoCapFace\(subject,(s\.cat_face\[subject\]|d\.flipFace)\)/g, "$1");
ok("mutation: the guard is what fixes it", bare !== faceFn && build(bare, block)(md, unitName, "ellis")("State Capitals") === "name");
// UI: no Photo → name switch on a capitals deck
ok("Units page: capitals deck shows a note, not the Photo → name button", src.indexOf("geoCapFaceLocked(d.key)?'<span") > 0 && src.indexOf("State or country → capital (shapes are learned in their own deck)") > 0);
ok("Mastery header flip-style button hidden for a capitals deck", src.indexOf('if(_catCurMode==="flip"&&!(typeof geoCapFaceLocked==="function"&&geoCapFaceLocked(cat)))') > 0);
ok("Mom admin 'Which side first' hidden for a capitals deck", src.indexOf('typeof mastToggleCatFace==="function"&&!(typeof geoCapFaceLocked==="function"&&geoCapFaceLocked(deck))') > 0);
// the drill and the study session both go through mastCatFace
ok("drill's guess-the-name uses mastCatFace", src.indexOf('const _faceName=(!_ruleStyle)&&(typeof mastCatFace==="function"&&mastCatFace(it.subject)==="name")&&_hasPic;') > 0);
ok("study session's picture card uses mastCatFace", src.indexOf('const showName=!(typeof mastCatFace==="function"&&mastCatFace(card.deck)==="name");') > 0);
ok("the block writes nothing", !/db\.ref|\.set\(|\.update\(/.test(block));
ok("deck keys match the Geography Path's", /capitals:"State Capitals"/.test(src) && /world:"World Geography"/.test(src));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
