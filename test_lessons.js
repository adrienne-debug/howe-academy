// test_lessons.js — LESSONS (index.html, sw.js, lessons.js, lessons/): 📖 the lesson pages on Mom's Day and 🎬 the kids' little
// letter and shape videos (her "Yes, build it that way", 2026-12-28; "go ahead with the video" when the lesson wasn't taught yet).
// Pins: no set-up and no empty box · a video never on a card being answered · once for a new card · again at 2 misses, only on the
// second look · its time is not drill time · writes are one leaf each · Mom only · the list and the files agree · offline copies.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = R("index.html"), js = R("lessons.js"), sw = R("sw.js"), IX = JSON.parse(R("lessons/index.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } };
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
// the app's own built-in units (index.html's STARTER_UNITS block, run by itself) → {unit id: the unit}
function appUnits() {
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && !--d) return src.slice(i, k + 1); } };
  const cm = src.indexOf("const MAST_COLOR_MAP={");
  const S = new Function("let unitStudies={},masteryData={},currData={subjects:{},done:{}},notebookSettings={},masteryKid='k';const db=null,HA_LS={setItem(){},getItem(){}},document={getElementById:()=>null},MAST_BANK_MAP={},MAST_VOCAB_DEFS={};function momHere(){return true;}function _dryRun(){return true;}function cap(x){return x;}function renderUnits(){}\n"
    + src.slice(cm, src.indexOf("};", cm) + 2) + "\n" + ["mastDefKeyOk", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n") + "\n" + src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("\n", src.indexOf("STARTER_UNITS[BFA_ID]=")) + 1) + "\nreturn STARTER_UNITS;")();
  const out = {}; Object.keys(S).forEach(k => { try { out[k] = S[k](); } catch (e) {} }); return out;
}
const BLOCK = cut(src, "// LESSONS_START", "// LESSONS_END");

console.log("1. the block and its hooks");
ok("LESSONS_START / _END once each in index.html and sw.js, LESSONSJS once in lessons.js", [src, sw].every(s => s.split("// LESSONS_START").length === 2 && s.split("// LESSONS_END").length === 2) && js.split("// LESSONSJS_START").length === 2 && js.split("// LESSONSJS_END").length === 2);
ok("cites her words and the date", /Yes, build it that way/.test(BLOCK) && /2026-12-28/.test(BLOCK) && /go ahead with the video/.test(js));
ok("the file sets its flag last (haLazyReady)", /window\._haLazy_lessons=true;\s*$/.test(js) && /HA_LAZY_FILES\.lessons="lessons\.js";/.test(BLOCK));
ok("hooks: the drill's draw, its last line (and Kids' Corner's own drill page), 👀 Watch it, Mom's Day, HQ view + pill, renderAll", [
  'if(typeof lsnDrawn==="function") lsnDrawn(document.getElementById("content"));', "lsnDrawn.now={it:slideList[mastSlideIdx],look:mastSlideIdx>=_slBase,list:slideList};", 'if(typeof lsnDrawn==="function") lsnDrawn(el);', "lsnCard(H.kid,mpWatchItem(),true,null,null,true);",
  "h+=lsnMomDayHtml();", 'mhqView === "lessons") return', "mhqSetView('lessons')", 'if(typeof lsnPaint==="function") lsnPaint();'].every(x => src.split(x).length === 2));
ok("the control fixture takes it out whole", (() => { const o = require("./test_fixtures/lessons_out.js"); return o.controlChain && !/lsnDrawn|lsnCard|lsnMomDay|lsnHq|lsnPaint|📖 LESSONS/.test(o.out(src)) && o.out("x") === "x"; })());
ok("…on Mom's own page, at the top of My day (not Dad's)", src.indexOf("h+=lsnMomDayHtml();") > src.indexOf("function renderMomsDay(el){") && /_ss\('myday','[^\n]*\n[^\n]*lsnMomDayHtml/.test(src));
ok("👀 Watch it still has the box the video uses", /<div style="min-height:150px;display:flex;align-items:center/.test(cut(src, "function mpHandRender(){", "// ── cues (3b)")));
ok("no dialogs, no 🔀, no timers running by themselves", !/confirm\(|alert\(|prompt\(|setInterval/.test(js.replace(/\/\/.*$/gm, "")) && (src + js).indexOf("\u{1F500}") < 0);

console.log("2. the list and the files");
{
  {   // every math stage from Pre-K to 6th grade opens its own page (the 154 the pages were written for, by the app's number AND name)
    const M = JSON.parse(R("test_fixtures/lesson_math_stages.json")), none = [], moved = [], all = []; let units = null;
    try { units = appUnits(); } catch (e) { ok("the app's own units could be read", false, String(e.message || e).slice(0, 200)); }
    if (units) Object.keys(M).forEach(u => Object.keys(M[u]).forEach(n => { all.push(u + " " + n); if (!IX.pages.some(p => p.unit === u && (p.stage || []).indexOf(Number(n)) >= 0)) none.push(u + " " + n + " " + M[u][n]);
      const st = ((units[u] || {}).stages || []).find(s => s.n === Number(n)); if (!st || st.label !== M[u][n]) moved.push(u + " " + n + ": " + M[u][n] + " → " + (st ? st.label : "gone")); }));
    ok("all " + all.length + " math stages, Pre-K to 6th grade, open a page", all.length >= 154 && !none.length, none);
    ok("…and each is still the stage its page was written for (same number, same name in the app)", !!units && !moved.length, moved);
    ok("…no page points at a stage the app doesn't have", !!units && IX.pages.filter(p => p.stage).every(p => p.stage.every(n => ((units[p.unit] || {}).stages || []).some(s => s.n === n))));
  }
  const have = f => fs.existsSync(path.join(__dirname, "lessons", f));
  ok("every page has its words and its style", IX.pages.length >= 38 && IX.pages.every(p => have("pages/" + p.id + ".html") && have("pages/" + p.css + ".css")), IX.pages.filter(p => !have("pages/" + p.id + ".html")).map(p => p.id));
  ok("every video has all its files", IX.videos.length >= 32 && IX.videos.every(v => v.files.every(have)));
  ok("all 26 letters: a page and a video each", [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].every(L => IX.pages.some(p => p.id === "letter-" + L) && IX.videos.some(v => v.id === "letter-" + L)));
  const all = []; IX.pages.forEach(p => (p.cards || []).forEach(c => all.push(c[0] + "|" + c[1]))); ok("no card has two lessons", new Set(all).size === all.length);
  ok("a page names its cards or its unit stage, never neither", IX.pages.every(p => (p.cards && p.cards.length) || (p.unit && p.stage && p.stage.length)));
  const units = IX.pages.filter(p => p.stage).map(p => p.unit); ok("the units are the app's own starter ids", units.every(u => src.indexOf('"' + u + '"') > 0), units.filter(u => src.indexOf('"' + u + '"') < 0));
  const names = cut(src, "function _shpDecks", "// ") || src; ok("the shape cards are the app's own names", ["Pentagon", "Hexagon", "Heptagon", "Octagon", "Nonagon", "Decagon"].every(n => src.indexOf(n) > 0));
  const pages = IX.pages.map(p => R("lessons/pages/" + p.id + ".html")).join(""); ok("a lesson page is words and drawings: no script, link, form or outside address", !/<script|<a |<form|<iframe|https?:\/\/(?!www\.w3\.org)|javascript:|\son[a-z]+=/i.test(pages));
  const size = d => fs.readdirSync(path.join(__dirname, "lessons", d)).reduce((n, f) => n + fs.statSync(path.join(__dirname, "lessons", d, f)).size, 0);
  ok("small: all the drawing files under 250 KB, a page under 100 KB", size("video") < 250e3 && IX.pages.every(p => fs.statSync(path.join(__dirname, "lessons/pages/" + p.id + ".html")).size < 100e3), size("video"));
}

// ── lessons.js alone, with a pretend child ──
const NOW = Date.UTC(2026, 11, 29, 15), DAY = 864e5, dk = n => new Date(NOW - n * DAY).toISOString().slice(0, 10).replace(/-/g, "");
function world(o) {
  o = o || {}; const clock = o.now || (() => NOW), sets = [], store = {}, FD = class extends Date { constructor(...a) { a.length ? super(...a) : super(clock()); } static now() { return clock(); } };
  const el = () => { const e = { style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild(x) { x.parentNode = e; return x; }, remove() {}, closest: () => null, querySelector: () => null, querySelectorAll: () => [], innerHTML: "" }; return e; };
  const c = (id, s, p, x) => Object.assign({ id, subject: s, prompt: p, status: "introduction", tally_dots: 0 }, x || {});
  const W = { console, Date: FD, setTimeout, clearTimeout, Promise, URL, JSON, Object, Array, Math, Number, String, location: { hostname: "x.test" }, performance: { now: () => 0 }, requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    document: { createElement: el, head: el(), body: el(), getElementById: () => null, querySelector: () => null, baseURI: "https://x.test/" }, fetch: () => Promise.reject(new Error("offline")),
    ROSTER: ["june", "theo"], KID_NAME: { june: "June", theo: "Theo" }, cap: x => x, momHere: () => o.mom !== false, momHereCards: () => o.mom !== false && !o.kids, _dryRun: () => !!o.dry, renderAll() {}, renderAllSoon() {}, mastLogMode: !!o.log, mastLogScores: o.scores || {}, masteryKid: "june", mastLogStartTs: o.start || null, mastLogPauseAt: null, mastLogPausedMs: 0,
    HA_LS: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } }, nbMissSince: () => o.miss || {}, mastIntroDotsFor: () => 5, mastShowMe: o.found || {}, scHistoryFor: h => h,
    db: { ref: p => ({ set: v => { sets.push([p, v]); }, once: (e, f) => f({ val: () => o.seen || null }) }) },
    masteryData: { june: o.cards ? o.cards(c) : [c("d", "Letters", "D"), c("a", "Letters", "A", { tally_dots: 2 }), c("b", "Letters", "B", { status: "active", tally_dots: 5 }), c("k", "Letters", "K", { status: "active" }), c("z", "Letters", "Z", { status: "parked" }), c("h", "Shapes", "Hexagon"), c("ci", "Shapes", "Circle")], june_settings: o.set || {}, history: { june: o.hist || {} } },
    unitStudies: { u9: { starter: "addsub_path", enrolled: { theo: true }, stages: [{ n: 5, label: "Trading" }], kidStage: { theo: { stage: 5, ts: NOW - (o.ago || 0) * DAY } } }, x: { starter: "letters_path", enrolled: { june: true }, kidStage: { june: { stage: 1, ts: 1 } } } } };
  W.window = W; vm.createContext(W); vm.runInContext(js, W); const run = s => vm.runInContext(s, W);
  if (o.list !== false) { W.__ix = IX; run("(function(j){var b={},v={};j.pages.forEach(function(p){(p.cards||[]).forEach(function(c){b[c[0]+'\\u0001'+c[1]]={p:p,n:c[2]||c[1]};});});j.videos.forEach(function(x){v[x.card[0]+'\\u0001'+x.card[1]]=x;});lsnIx={v:'1',pages:j.pages,videos:j.videos,byCard:b,vidCard:v};})(__ix)"); }
  return { W, run, sets, due: (k, all) => run("JSON.stringify(lsnDue('" + k + "'," + !!all + ").map(function(x){return (x.g||'stage')+':'+(x.n||x.stage+' '+x.when);}))"), auto: (id, look) => run("(function(){var it=masteryData.june.find(function(x){return x.id==='" + id + "';}),C={kid:'june',it:it,look:" + !!look + "},v=lsnVideo('june',it);lsnAuto(C,v);return String(lsnAuto(C,v));})()") };
}

console.log("3. Mom's Day");
{
  let w = world({ miss: {} });
  ok("a new letter and shape today, the one still being learned, nothing for known, waiting or unlisted cards", w.due("june") === '["new:Letter D","new:Hexagon","learn:Letter A"]', w.due("june"));
  ok("math: the stage's lesson from the day it starts", w.due("theo") === '["stage:Trading started today"]', w.due("theo"));
  ok("…for 3 days", world({ ago: 2 }).due("theo") === '["stage:Trading started 2 days ago"]' && world({ ago: 3 }).due("theo") === "[]"); ok("…All lessons keeps it", /Trading/.test(world({ ago: 30 }).due("theo", true)));
  ok("a known card missed twice brings its lesson back; once does not", /again:Letter B/.test(world({ miss: { b: 2 } }).due("june")) && !/Letter B/.test(world({ miss: { b: 1 } }).due("june")));
  w = world({ hist: { [dk(0)]: { items: [{ id: "a", result: "shown" }] } } }); ok("after today's drill a card not shown yet reads 'New next time'", /next:Letter D/.test(w.due("june")), w.due("june"));
  ok("hidden subject: gone, others stay", world({ set: { lessonsOff: { Letters: true } } }).due("june") === '["new:Hexagon"]');
  ok("put away: gone from Mom's Day, still in All lessons", world({ set: { lessonsDone: { d: NOW } } }).due("june") === '["new:Hexagon","learn:Letter A"]' && /Letter D/.test(world({ set: { lessonsDone: { d: NOW } } }).due("june", true)));
  ok("…and a card missed again later comes back", /again:Letter B/.test(world({ miss: { b: 2 }, set: { lessonsDone: { b: NOW - 9 * DAY } } }).due("june")));
  ok("the box: Mom only, and no box at all when nothing is new", world().run("lsnMomDayBody()").indexOf("Lessons to teach") > 0 && world({ mom: false }).run("lsnMomDayBody()") === "" && world({ cards: () => [], ago: 9 }).run("lsnMomDayBody()") === "" && world({ list: false }).run("lsnMomDayBody()") === "");
  ok("two shapes with one lesson share a button", world({ cards: c => [c("p", "Shapes", "Pentagon"), c("h", "Shapes", "Hexagon")] }).due("june") === '["new:Meet the Gon family"]');
}

console.log("4. when a video starts by itself");
{
  ok("a learning card: yes, on any of its learning days. Known, or still being answered after a miss: no", world({ mom: false }).auto("d") === "new" && world({ mom: false }).auto("a") === "new" && world({ mom: false, miss: { b: 4 } }).auto("b") === "");
  ok("once: not when any device has played it", world({ mom: false, seen: { "letter-D": 5 } }).auto("d") === "");
  ok("already marked shown in this drill: no", world({ log: true, scores: { d: "shown" } }).auto("d") === "");
  ok("Mom only looking through does not use it up; in her Log, and on Kids' Corner, it plays", world().auto("d") === "" && world({ kids: true }).auto("d") === "new" && world({ log: true }).auto("d") === "new");
  // her words, 2026-12-29: "since 5 learning days it can alternate which day gets the video, it doesn't have to be on the first day"
  // days(cards): a pretend child does one drill a day; skip(day) = a day with no drill. → the videos of each drill day, in order
  const days = (dots, o) => { o = o || {}; let now = NOW; const cards = c => dots.map((d, i) => c(ID[i][0], ID[i][1], ID[i][2], { tally_dots: d }));
    const w = world({ mom: false, cards, now: () => now }), out = [];
    for (let d = 0; d < 9; d++, now += DAY) { if ((o.skip || []).includes(d)) continue;
      out.push(w.run("(function(){var L=masteryData.june.filter(function(x){return x.status==='introduction';}),r=[];L.forEach(function(it){var C={kid:'june',it:it,list:L},v=lsnVideo('june',it);lsnAuto(C,v);if(lsnAuto(C,v)==='new'){lsnMarkSeen('june',v.id);r.push(it.id);}});L.forEach(function(it){if(++it.tally_dots>=5)it.status='active';});return r.join('+');})()")); }
    return out.join(" ").trim(); };
  const ID = [["a", "Letters", "A"], ["c", "Letters", "C"], ["d", "Letters", "D"], ["h", "Shapes", "Hexagon"], ["p", "Shapes", "Pentagon"], ["e", "Letters", "E"]];
  ok("three letters that start together: one video a day, day 1, 2 and 3", days([0, 0, 0]) === "a c d", days([0, 0, 0]));
  ok("three letters and two shapes: five days, each its own", days([0, 0, 0, 0, 0]) === "a c d h p", days([0, 0, 0, 0, 0]));
  ok("days off cost nothing", days([0, 0, 0], { skip: [1, 2, 4] }) === "a c d", days([0, 0, 0], { skip: [1, 2, 4] }));
  ok("a child partway: the card with the fewest days left goes first", days([0, 0, 3]) === "d a c", days([0, 0, 3]));
  ok("a card on its last learning day never leaves without its video, even if that makes two", days([4, 4, 0]) === "a+c d" && days([0, 0, 0, 0, 0, 0]) === "a c d h p+e", days([4, 4, 0]) + " | " + days([0, 0, 0, 0, 0, 0]));
  ok("a \"Find it!\" the child has started is left alone; another card's is not a reason", world({ mom: false, found: { "d|9": "a" } }).auto("d") === "" && world({ mom: false, found: { "a|9": "a" } }).auto("d") === "new");
  ok("another child's video today does not use up this child's", (() => { const w = world({ mom: false }); w.run("lsnMarkSeen('theo','letter-B')"); return w.auto("d") === "new"; })());
  ok("…and another device's does", world({ mom: false, seen: { "letter-B": NOW - 1000 } }).auto("d") === "" && world({ mom: false, seen: { "letter-B": NOW - DAY } }).auto("d") === "new");
  ok("the second look: at 2 misses, 4, 6; not at 0, 1, 3", [0, 1, 2, 3, 4, 5, 6].map(n => world({ miss: { b: n } }).auto("b", true) ? 1 : 0).join("") === "0010101");
  ok("…counting the ✗ just given in this drill", world({ miss: { b: 1 }, log: true, scores: { b: "m" } }).auto("b", true) === "again");
  { const w = world({ miss: { b: 2 } }), a = w.auto("b", true); w.run("lsnLocal('june|letter-B|again')"); ok("…once a day for a card", a === "again" && w.auto("b", true) === ""); }
  ok("no video for a card without one, or a hidden subject", world().run("lsnVideo('june',{subject:'Shapes',prompt:'Circle'})") === null && world({ set: { lessonsOff: { Letters: true } } }).run("lsnVideo('june',{subject:'Letters',prompt:'D'})") === null);
}

console.log("5. the clock and the writes");
{
  let w = world({ log: true, start: 5 }); w.run("lsnPauseClock(1200)"); ok("watching is paused time, not drill time", w.run("mastLogPausedMs") === 1200);
  w = world({ log: true, start: 5 }); w.run("mastLogPauseAt=9;lsnPauseClock(1200)"); ok("…not counted twice while the drill is paused", w.run("mastLogPausedMs") === 0);
  w = world(); w.run("lsnMarkSeen('june','letter-D')"); ok("seen: one leaf", JSON.stringify(w.sets) === JSON.stringify([["lessonSeen/june/letter-D", NOW]]), w.sets);
  w = world(); w.run("lsnHide('june','Letters',true);lsnHide('june','Letters',false)"); ok("hide and bring back: one leaf, then null", JSON.stringify(w.sets) === JSON.stringify([["mastery/june_settings/lessonsOff/Letters", true], ["mastery/june_settings/lessonsOff/Letters", null]]), w.sets);
  w = world({ mom: false }); w.run("lsnHide('june','Letters',true);lsnShow('letter-D','june')"); ok("not Mom: no switch, no lesson page", !w.sets.length && w.run("lsnOpen") === null);
  w = world({ dry: true }); w.run("lsnMarkSeen('june','letter-D');lsnHide('june','Letters',true)"); ok("a dry run writes nothing", !w.sets.length);
  ok("those four are all its writes", (js.match(/db\.ref\(/g) || []).length === 4 && !/\.update\(|\.remove\(\)\.|\.push\(\{[^}]*ts/.test(js.replace(/\.remove\(\)/g, "")));
}

console.log("6. offline");
{
  const S = cut(sw, "// LESSONS_START", "// LESSONS_END"), re = /\/(lessons\.js|lessons\/[\w./-]+)$/;
  ok("sw.js keeps lessons.js and every lesson file, network first", S.indexOf("/\\/(lessons\\.js|lessons\\/[\\w./-]+)$/") > 0 && /fetch\(req, SW_FETCH\)/.test(S) && /swKeep\(key, fresh\)/.test(S) && /!isDoc/.test(S));
  const files = ["lessons.js", "lessons/index.json"].concat(IX.pages.map(p => "lessons/pages/" + p.id + ".html"), IX.videos.reduce((a, v) => a.concat(v.files.map(f => "lessons/" + f)), []));
  ok("…each of them matches", files.every(f => re.test("/howe-academy/" + f)), files.filter(f => !re.test("/" + f)));
  ok("a lesson page is never navigated to (that would replace the app's own offline copy)", !/\.src=[^;]*pages\/|location(\.href)?=/.test(js) && /f\.srcdoc=/.test(js));
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
