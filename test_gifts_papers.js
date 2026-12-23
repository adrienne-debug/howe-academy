/*
 * Node tests for 🎁 Gifts — GIFTPAPER (Andrew's ask 2026-12-22: papers for one kid, a pair, or all the kids; written and/or a small
 * picture; look up by the paper).
 *   · a new present fills in the paper for EXACTLY its people; a shared one never borrows one kid's; one holiday's papers only
 *   · no name typed = called by its people; a rename takes its presents along in ONE update; no two papers with one name
 *   · 🎨 Papers lists them; a paper's page shows its presents and who each is for
 *   · "Put it on N presents" fills only the matching ones with no paper; deleting keeps the presents' paper name
 *
 *   run:  node test_gifts_papers.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {}, width: 0, height: 0,
  getContext() { return { drawImage(...a) { drawn.push(a.slice(1)); } }; }, toDataURL() { return PIC2; } }; }
const PIC = "data:image/jpeg;base64,AAAA", PIC2 = "data:image/jpeg;base64,BBBB", drawn = [];
const nodes = {}, root = el("content"), writes = []; let toasts = [], confirmed = [], dry = false, badImg = false;
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
class Image { set src(v) { this.width = 400; this.height = 300; setTimeout(() => badImg ? this.onerror() : this.onload(), 0); } }
const ctx = { console, setTimeout, Date, Math, JSON, Promise, document, db, Image, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} }, _todayStr: () => "2026-12-22", _dryRun: () => dry, momHere: () => true, gwShowToast(m) { toasts.push(m); }, confirm: m => { confirmed.push(m); return true; },
  HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'},{id:'cat',name:'Cat',color:'#db2777'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, P = T.papers, ups = () => writes.filter(x => x.op !== "push");
const D = () => ({
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } }, b: { name: "Ava's birthday", kind: "birthday", date: "2027-02-01", for: "k_ava", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } },
  people: { k_cat: { paper: "Cat's own" } },
  papers: { p1: { occ: "x", name: "Red trucks", pids: ["k_ava"], pic: PIC, ts: 1 }, p2: { occ: "x", name: "Ava + Ben", auto: true, pids: ["k_ava", "k_ben"], ts: 2 }, p3: { occ: "x", name: "Snowmen", pids: ["k_ava", "k_ben", "k_cat"], ts: 3 } },
  items: {
    a: { occ: "x", pids: ["k_ava"], sec: "main", name: "Doll", status: "here", paper: "red trucks" },
    b: { occ: "x", pids: ["k_ben", "k_ava"], sec: "main", name: "Game", status: "here" },
    c: { occ: "x", pids: ["k_ava", "k_ben"], sec: "main", name: "Tent", status: "given" },
    d: { occ: "x", pids: ["k_ava", "k_ben"], sec: "main", name: "Sled", status: "here", paper: "Plaid" },
    e: { occ: "b", pids: ["k_ava", "k_ben"], sec: "main", name: "Cake", status: "idea" },
    f: { occ: "x", pids: ["k_ava", "k_ben"], sec: "main", name: "Puzzle", status: "returned" } } });
const start = () => { writes.length = 0; toasts = []; confirmed = []; T.setData(D()); T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); T.draw(); };

(async () => {
console.log("\n# Which paper fills in");
start();
ok("one kid, a pair in any order, all the kids: each their own", P.def(["k_ava"], "main", "x") === "Red trucks" && P.def(["k_ben", "k_ava"], "main", "x") === "Ava + Ben" && P.def(["k_cat", "k_ben", "k_ava"], "main", "x") === "Snowmen");
ok("a pair with no paper of its own gets none, not one kid's", P.def(["k_cat", "k_ava"], "main", "x") === "");
ok("a kid with no paper here keeps the one on their page", P.def(["k_cat"], "main", "x") === "Cat's own");
ok("Christmas papers never fill in on a birthday", P.def(["k_ava"], "main", "b") === "");
W.gfNewItem("k_ava", "main"); ok("new present for Ava → Red trucks", T.edit().form.paper === "Red trucks");
W.gfTogglePid("k_ben"); ok("tap Ben too → the pair's paper", T.edit().form.paper === "Ava + Ben");
W.gfTogglePid("k_cat"); ok("tap Cat too → all the kids' paper", T.edit().form.paper === "Snowmen");
{ const h = root.innerHTML, i = h.indexOf("gfSetDraw('paper',"); ok("the picks start with the one that fits, pictures and older typed names too", h.indexOf("Snowmen", i) < h.indexOf("Red trucks", i) && /class="gf-ppic"/.test(h.slice(i)) && h.indexOf("Plaid", i) > 0); }
W.gfCancel(); W.gfNewItem("k_ava", "main"); W.gfSetDraw("paper", "Plaid"); W.gfTogglePid("k_ben"); ok("a paper she picked by hand stays", T.edit().form.paper === "Plaid"); W.gfCancel();

console.log("\n# 🎨 Papers");
start(); W.gfGo("papers"); let h = root.innerHTML;
ok("each paper: picture, who it's for, how many", /class="gf-pthumb" alt="" src="data:image/.test(h) && /Red trucks<span class="gf-pc">For Ava</.test(h) && /Snowmen<span class="gf-pc">For All the kids</.test(h) && /1 present</.test(h));
ok("a paper only typed on a present shows too", /Typed on presents[\s\S]*Plaid<span class="gf-pc">Not set for anyone yet/.test(h));
W.gfPaperOpen("Red trucks"); h = root.innerHTML;
ok("tap one → its presents and who they're for (capitals don't matter)", /In this paper/.test(h) && /Doll/.test(h) && /👤 Ava/.test(h) && !/Sled/.test(h));
W.gfPaperOpen("Ava + Ben"); h = root.innerHTML;
ok("the pair's page offers the one present with no paper yet (not given, returned, or another holiday's)", /Put it on 1 present for Ava \+ Ben/.test(h));
ok("looking writes nothing", ups().length === 0);
W.gfPaperFill("p2");
ok("one tap = ONE update of that present's paper only", ups().length === 1 && ups()[0].path === "gifts/items" && JSON.stringify(ups()[0].val) === '{"b/paper":"Ava + Ben"}', ups());
ok("…and it's now in that paper", /Game/.test(root.innerHTML) && !/Put it on/.test(root.innerHTML));

console.log("\n# Adding and changing");
start(); W.gfPaperNew(); W.gfSave(); ok("an empty one isn't saved", ups().length === 0 && toasts.length === 1 && T.edit());
W.gfPaperPid("k_ben"); W.gfPaperPid("k_cat"); await W.gfPaperPic({ files: [{}] });
ok("the picture is the middle square, small", T.edit().form.pic === PIC2 && drawn[0].join() === "50,0,300,300,0,0,240,240", drawn);
W.gfSave(); { const u = ups(); ok("no name typed → called by its people; ONE set", u.length === 1 && u[0].op === "set" && /^gifts\/papers\/g/.test(u[0].path) && u[0].val.name === "Ben + Cat" && u[0].val.auto === true && u[0].val.pids.join() === "k_ben,k_cat" && u[0].val.pic === PIC2 && u[0].val.occ === "x", u); }
ok("it opens after saving", T.view() === "papers" && P.open() === "ben + cat");
W.gfPaperNew(); W.gfPaperPid("k_ben"); W.gfPaperPid("k_cat"); W.gfSave(); ok("a second one for the same two gets a 2", ups()[1].val.name === "Ben + Cat 2");
W.gfPaperNew(); badImg = true; await W.gfPaperPic({ files: [{}] }); badImg = false; ok("a picture that can't be read says so", /couldn&#39;t be read/.test(root.innerHTML) && T.edit().form.pic === "");
T.edit().form.pic = PIC; W.gfSave(); ok("a picture alone is enough (Paper 1)", ups()[2].val.name === "Paper 1" && !("pids" in ups()[2].val));
W.gfPaperNew(); W.gfSet("name", "SNOWMEN"); W.gfSave(); ok("no second paper with the same name", ups().length === 3 && /already a paper/.test(toasts[toasts.length - 1])); W.gfCancel();
W.gfPaperNew(); W.gfPaperAll(); ok("All the kids picks everyone; again clears", T.edit().form.pids.length === 3 && (W.gfPaperAll(), T.edit().form.pids.length === 0)); W.gfCancel();

start(); W.gfPaperEdit("p1"); W.gfSet("name", "Blue trucks"); W.gfSave();
{ const u = ups(); ok("a rename = ONE update: the paper and its presents", u.length === 1 && u[0].op === "update" && u[0].path === "gifts" && Object.keys(u[0].val).sort().join() === "items/a/paper,papers/p1" && u[0].val["items/a/paper"] === "Blue trucks" && u[0].val["papers/p1"].pic === PIC, u); }
start(); W.gfPaperEdit("p2"); ok("an unnamed paper's box is empty", T.edit().form.name === ""); W.gfPaperPid("k_ben"); W.gfSave(); ok("…and its name follows its people", ups()[0].val.name === "Ava");
start(); W.gfPaperNew("Plaid"); W.gfPaperPid("k_cat"); W.gfSave(); ok("a typed paper gets people without touching its present", ups().length === 1 && ups()[0].op === "set" && ups()[0].val.name === "Plaid" && T.data().items.d.paper === "Plaid");
start(); W.gfPaperEdit("p1"); W.gfDelete(); ok("delete = ONE remove; its present keeps the name", ups().length === 1 && ups()[0].op === "remove" && ups()[0].path === "gifts/papers/p1" && T.data().items.a.paper === "red trucks" && /1 present keeps its name/.test(confirmed[0]) && T.edit() === null);

console.log("\n# The picture elsewhere; safety");
start(); W.gfGo("wrap"); ok("🎀 To wrap shows it beside the paper's name", /🎀 <img class="gf-ppic"[^>]*>red trucks/i.test(root.innerHTML));
T.data().papers.p1.pic = 'x" onerror="bad()'; T.draw(); ok("only a real picture is ever drawn", !/onerror/.test(root.innerHTML));
start(); dry = true; W.gfPaperFill("p2"); ok("dry run writes nothing", writes.length === 0); dry = false;

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
