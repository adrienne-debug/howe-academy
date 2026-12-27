/*
 * 📎 MYPAGES_WIRE — My pages, step 2: the add screen and the app's side (Adrienne 2026-12-24: "I would like the option for other
 * parents to add PDF things like how I have them … almost like a builder"; "this also needs to be an option for like Julian and
 * for all kids. And this could be a type of builder type thing that could be done anytime"; her go 2026-12-25).
 *   run:  node test_my_pages_wire.js
 *  (a) the marks, the fixture, and what the block may write
 *  (b) nothing saved: the builder's context is what it was, nothing is read or written, the card shows only inside Mom's Day
 *  (c) adding a PDF: each page one write, then the book, then the set; a bad form or no connection saves nothing; a failed
 *      save leaves nothing behind
 *  (d) the hand-over: the real notebook builder prints the pages behind each day's page, for every kind of child
 *  (e) the place: saved after a build, next week goes on, − +, off pauses and on picks up, Print weeks carries it
 *  (f) Remove asks first, then takes the set, its book and its pictures; a Daily Grams book is never touched
 *  (g) Mom only, and nothing in ?dryrun=1
 *  (h) step 3, answer keys (her words 2026-12-24: "if it has answer keys … show the side by side … and link them up"): the key
 *      pages on the form, saved as pictures; the first match spread evenly; the builder prints the week's key pages in the
 *      parent book only; 🔑 Check the key shows a page beside its key and − + moves that page and the ones after it
 *  (i) step 4, the days: Mon to Fri on each set's row; a tap saves the one field; the builder prints on those days only
 *  (j) step 5, fun pages: "a learning page or a fun page" on the form; saved as kind "fun" with no key; printed with the brain break
 *  (k) step 6, pages of boxes: made once a child has two sets; layout, which set in each box, days, name; one write a tap;
 *      the real builder prints one sheet with the next page of each set; Remove takes only the record
 *  (l) step 7, ideas: the list on the card and in the set-up survey (plan screen and Saved screen), https links only, nothing saved
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra).slice(0, 700) + ")" : "")); } }
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A = "// MYPAGES_WIRE_START", B = "// MYPAGES_WIRE_END\n";
const a = src.indexOf(A), b = src.indexOf(B);
ok("one MYPAGES_WIRE block", a > 0 && b > a && src.indexOf(A, a + 1) < 0);
const blk = src.slice(a, b + B.length), rest = src.slice(0, a) + src.slice(b + B.length), C = code(blk);
const hooks = rest.split("\n").filter((l) => /myw[A-Z]|MYW_|_myw|MYPAGES_WIRE/.test(l));
ok("one marked line outside it: the card on the Notebook tab, guarded", hooks.length === 1 && /^\s+\(\(typeof mywCardHtml==="function"\)\?mywCardHtml\(sel\):""\)\+   \/\/ MYPAGES_WIRE: /.test(hooks[0]), hooks);
ok("the card comes right under the Customize card", rest.indexOf("        nbCustomCardHtml(sel,{look:lookParts,xp:xpHtml,review:reviewHtml,dg:dgHtml})+") >= 0 &&
  src.split("\n").some((l, i, all) => /MYPAGES_WIRE: /.test(l) && /^\s+nbCustomCardHtml\(sel,/.test(all[i - 1])));
ok("it comes after what it wraps", ["function haNbContext(kid){", "async function nbDgPrefetch(kid){", "async function nbWkDgFetch(kid,ctx){", "function nbDgPersistCursor(kid,out){", "function nbWkCarry(ctx,out,again,wk){"].every((f) => { const i = src.indexOf(f); return i > 0 && i < a; }));
ok("the block dates the ask and quotes it", /2026-12-24/.test(blk) && /add PDF things like how I have them/.test(blk) && /for all kids/.test(blk) && /2026-12-25/.test(blk));
const F = require("./test_fixtures/my_pages_wire_out.js"), CH = require("./test_fixtures/control_chain.js");
const BASE = rest.split("\n").filter((l) => !/\/\/ MYPAGES_WIRE: /.test(l)).join("\n");
ok("the fixture takes exactly the block and the line out, and is in the control chain", F.out(src) === BASE && F.out(BASE) === BASE && (CH.files ? CH.files().indexOf("my_pages_wire_out.js") >= 0 : typeof F.controlChain === "string"));
const refs = (C.match(/db\.ref\("[^"]*"[^)]*\)\.[a-z]+/g) || []).map((s) => s.replace(/\s/g, "")).sort();
ok("every database call is one of these, each at one path", JSON.stringify(refs) === JSON.stringify([
  'db.ref("notebookBookPages/"+S.book).remove', 'db.ref("notebookBookPages/"+S.book+"/"+w[0]+"/"+w[1]).once', 'db.ref("notebookBookPages/"+S.book+"/"+w[0]+"/"+w[1]).once', 'db.ref("notebookBookPages/"+id).remove',
  'db.ref("notebookBookPages/"+id+"/day/"+i).set', 'db.ref("notebookBookPages/"+id+"/ans/"+k).set', 'db.ref("notebookBooks/"+S.book+"/keyOf").update', 'db.ref("notebookBooks/"+S.book).remove', 'db.ref("notebookBooks/"+id).remove', 'db.ref("notebookBooks/"+id).set',
  'db.ref("notebookSettings/"+kid+"/myBoxes/"+id).remove', 'db.ref("notebookSettings/"+kid+"/myBoxes/"+id).set', 'db.ref("notebookSettings/"+kid+"/myBoxes/"+id+"/"+field).set', 'db.ref("notebookSettings/"+kid+"/myPages/"+id).remove', 'db.ref("notebookSettings/"+kid+"/myPages/"+id).set', 'db.ref("notebookSettings/"+kid+"/myPages/"+id+"/"+field).set'].sort()), refs);
ok("no whole-node write, one update (only the key fields that changed), no transaction, no Storage", (C.match(/db\.ref\(/g) || []).length === refs.length && (C.match(/\.update\(/g) || []).length === 1 && /db\.ref\("notebookBooks\/"\+S\.book\+"\/keyOf"\)\.update\(changed\)/.test(C) && !/\.transaction\(|firebase\.storage|db\.ref\("(notebookSettings|notebookBooks|notebookBookPages)"\)/.test(C));
ok("every write sits behind db and dry run", (C.match(/db&&!_dryRun\(\)/g) || []).length === 6 && /if\(typeof db==="undefined"\|\|!db\|\|_dryRun\(\)\)\{ mywSay\(D,"Not connected/.test(C));
ok("every tap is Mom only", ["function mywBoxNew(kid){\n  if(!momHere()) return;", "function mywBoxToggle(kid,id){ if(!momHere()) return;", "function mywBoxLayout(kid,id,layout){\n  if(!momHere()) return;", "function mywBoxSlot(kid,id,i,setId){\n  if(!momHere()) return;", "function mywBoxName(kid,id,val){ if(!momHere()) return;", "function mywBoxDay(kid,id,day){\n  if(!momHere()) return;", "function mywBoxRemove(kid,id){\n  if(!momHere()) return;", "function mywDay(kid,id,day){\n  if(!momHere()) return;", "function mywKeyOpen(kid,id){ if(!momHere()) return;", "function mywKeyShift(delta){\n  if(!momHere()) return;", "function mywToggle(kid,id){\n  if(!momHere()) return;", "function mywStep(kid,id,delta){\n  if(!momHere()) return;", "function mywRemove(kid,id){\n  if(!momHere()) return;", "async function mywPick(input,kid){\n  if(!momHere()) return;", "const D=_mywDraft; if(!momHere()||!D||D.busy||!D.doc) return;"].every((s) => blk.indexOf(s) >= 0));
ok("nothing runs on load: no listener, no interval, no redraw of the whole app, no dialogs", !/addEventListener|\.on\(|renderAll|setInterval|alert\(|confirm\(|prompt\(/.test(C));
ok("the shuffle emoji is not used", blk.indexOf("\u{1F500}") < 0);
ok("the builder reads the shape the block hands over", /ctx\.myPages/.test(nbSrc) && /out\.myPages\.cursors|res\.myPages = \{ cursors: cursors \}/.test(nbSrc) && /dgStart: dgStart/.test(nbSrc));

// ── a small world: the block itself, the real notebook builder, a pretend database and a pretend PDF ──
const TYPES = { ann: "lib12", bea: "lib34" };
const NB = (() => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", nbSrc))(w, undefined); return w.HoweNotebooks; })();
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
function world(noSurvey) {
  const W = { noSurvey: !!noSurvey, svyDraws: 0, went: [], mom: true, dry: false, framed: true, wk: 18, days: Object.keys(DATES), store: {}, writes: [], reads: [], ls: [], draws: 0, toasts: [], failAt: null, base: { ctx: 0, pre: 0, wkf: 0, per: 0 }, els: {} };
  const get = (p) => p.split("/").reduce((o, k) => (o && typeof o === "object") ? o[k] : undefined, W.store);
  const put = (p, v) => { const ks = p.split("/"); let o = W.store; ks.slice(0, -1).forEach((k) => { if (!o[k] || typeof o[k] !== "object") o[k] = {}; o = o[k]; }); if (v === null) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v)); };
  const db = { ref: (p) => ({
    set: (v) => { if (W.failAt && W.failAt(p)) return Promise.reject(new Error("permission denied")); W.writes.push(["set", p, v]); put(p, v); return Promise.resolve(); },
    update: (v) => { W.writes.push(["update", p, JSON.parse(JSON.stringify(v))]); Object.keys(v).forEach((k) => put(p + "/" + k, v[k])); return Promise.resolve(); },
    remove: () => { W.writes.push(["remove", p]); put(p, null); return Promise.resolve(); },
    once: () => { W.reads.push(p); const v = get(p); return Promise.resolve({ val: () => (v === undefined ? null : v) }); } }) };
  const pdf = (n) => ({ numPages: n, getPage: (p) => Promise.resolve({ getViewport: (o) => ({ width: 612 * o.scale, height: 792 * o.scale }), render: (o) => { o.canvasContext.canvas.p = p; return { promise: Promise.resolve(), cancel() {} }; } }) });
  const el = (id) => (W.els[id] = W.els[id] || { textContent: "" });
  const ctx = { console, String, parseInt, isNaN, Object, Array, JSON, Math, Date, Promise, Error, setTimeout: () => 0,
    esc: (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    cap: (s) => s[0].toUpperCase() + s.slice(1),
    momHere: () => W.mom, _dryRun: () => W.dry, mdFrameOn: (t) => W.framed && W.mom && t === "notebook",
    nbTargetWkNum: () => W.wk, nbDgWeekLen: () => W.days.length,
    HA_LS: { setItem: (k, v) => W.ls.push([k, v]) }, db,
    gwShowToast: (m) => W.toasts.push(m), renderNotebook: () => { W.draws++; },
    nbLoadPdfJs: () => Promise.resolve(),
    document: { getElementById: el, createElement: () => { const c = { p: 0, width: 0, height: 0, toDataURL: () => "data:image/jpeg;base64,PAGE" + c.p + "END" }; c.getContext = () => ({ canvas: c, fillRect() {} }); return c; } },
    window: { HoweNotebooks: NB, pdfjsLib: { getDocument: (o) => ({ promise: o.data === "bad" ? Promise.reject(new Error("bad")) : Promise.resolve(pdf(o.data)) }) } } };
  vm.createContext(ctx);
  ctx.__W = W;
  vm.runInContext("var notebookSettings={}, notebookBooks={}, nbBookPageCache={}, tab='notebook';\n" +
    "var haNbContext=function(kid){ __W.base.ctx++; return {kid:kid, weekNum:'week'+__W.wk}; };\n" +
    "var nbDgPrefetch=async function(kid){ __W.base.pre++; };\nvar nbWkDgFetch=async function(kid,ctx){ __W.base.wkf++; };\n" +
    "var nbDgPersistCursor=function(kid,out){ __W.base.per++; };\nvar nbWkCarry=function(ctx,out,again,wk){ return out?Object.assign({},ctx,{carried:wk}):ctx; };\n" +
    (W.noSurvey ? "" : "var svyPlanHtml=function(){ return 'PLAN'; }, svyDoneHtml=function(){ return 'DONE'; }, svyDraw=function(){ __W.svyDraws++; }, svyClose=function(){ __W.went.push('close'); }, mpSchoolOpen=function(t){ __W.went.push(t); };\n") + blk +
    "\nthis.T={mywList,mywCardHtml,mywPick,mywDraft,mywSave,mywCancel,mywToggle,mywStep,mywRemove,mywKeep,mywCtx,mywStart,mywDay,mywIdeasToggle,mywSurveyGo,MYW_IDEAS,plan:function(){ return typeof svyPlanHtml==='function'?svyPlanHtml():null; },done:function(){ return typeof svyDoneHtml==='function'?svyDoneHtml():null; },mywBoxList,mywBoxNew,mywBoxToggle,mywBoxLayout,mywBoxSlot,mywBoxName,mywBoxDay,mywBoxRemove,mywKeyOpen,mywKeyGo,mywKeyShift,mywKeyClose,mywKeyOf,key:function(){ return _mywKey; }," +
    "S:function(){ return notebookSettings; }, setS:function(v){ notebookSettings=v; }, B:function(){ return notebookBooks; }, setB:function(v){ notebookBooks=v; }, cache:function(){ return nbBookPageCache; }, clearCache:function(){ nbBookPageCache={}; }," +
    "draft:function(){ return _mywDraft; }, setTab:function(v){ tab=v; }, ctx:function(k){ return haNbContext(k); }, pre:function(k){ return nbDgPrefetch(k); }, wkf:function(k,c){ return nbWkDgFetch(k,c); }, per:function(k,o){ return nbDgPersistCursor(k,o); }, carry:function(c,o,a,w){ return nbWkCarry(c,o,a,w); } };", ctx);
  // the app's listeners: what is saved comes back as the app's own copy
  W.sync = () => { ctx.T.setS(JSON.parse(JSON.stringify(W.store.notebookSettings || {}))); ctx.T.setB(JSON.parse(JSON.stringify(W.store.notebookBooks || {}))); };
  const file = (name, pages) => ({ files: [{ name: name, arrayBuffer: () => Promise.resolve(pages) }] });
  W.add = async (kid, name, pages, from, to, title, kfrom, kto) => { await ctx.T.mywPick(file(name, pages), kid); if (from != null) ctx.T.mywDraft("from", String(from)); if (to != null) ctx.T.mywDraft("to", String(to)); if (title != null) ctx.T.mywDraft("name", title); if (kfrom != null) ctx.T.mywDraft("kfrom", String(kfrom)); if (kto != null) ctx.T.mywDraft("kto", String(kto)); await ctx.T.mywSave(); };
  W.tick = () => new Promise((r) => setImmediate(r));
  return { W, T: ctx.T, file };
}
const ctxFor = (kid, grade, W, extra) => { const dates = {}; W.days.forEach((d) => { dates[d] = DATES[d]; });
  const tasks = [].concat.apply([], W.days.map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
  return Object.assign({ nbKidName: kid, kidName: "Sam", grade: grade, nbGrade: grade, weekNum: "week" + W.wk, weekDates: "Jan 11–15, 2027", weekData: { dates: dates, tasks: tasks }, extraPages: {} }, extra || {}); };
const nums = (h) => { const out = [], re = /base64,PAGE(\d+)END/g; let m; while ((m = re.exec(h))) out.push(+m[1]); return out; };

(async () => {
  console.log("(b) nothing saved");
  let { W, T, file } = world();
  ok("the builder's context is what it was: no myPages key", JSON.stringify(T.ctx("lucy")) === JSON.stringify({ kid: "lucy", weekNum: "week18" }) && W.base.ctx === 1);
  await T.pre("lucy"); await T.wkf("lucy", { weekNum: 19 }); T.per("lucy", { dailyGramsCursor: { week: 18 } });
  ok("the Daily Grams calls still run, and nothing is read or written", W.base.pre === 1 && W.base.wkf === 1 && W.base.per === 1 && !W.reads.length && !W.writes.length && !W.ls.length);
  const empty = T.mywCardHtml("lucy");
  ok("inside Mom's Day the card offers Add a PDF, by the child's name", /id="myw-card"/.test(empty) && /📎 My pages/.test(empty) && /＋ Add a PDF/.test(empty) && /type="file" accept="application\/pdf,\.pdf"/.test(empty) && /Lucy’s notebook/.test(empty) && !/myw-set/.test(empty));
  W.framed = false; ok("outside Mom's Day there is no card", T.mywCardHtml("lucy") === ""); W.framed = true;
  W.mom = false; ok("no card when Mom is not here", T.mywCardHtml("lucy") === ""); W.mom = true;
  ok("drawing the card writes nothing", !W.writes.length && !W.reads.length);

  console.log("(c) adding a PDF");
  await T.mywPick(file("Math_Review Grade 2.pdf", 40), "lucy");
  let D = T.draft();
  ok("the PDF is opened on this device: its page count, a name from the file, all pages picked", D && D.kid === "lucy" && D.pages === 40 && D.from === 1 && D.to === 40 && D.name === "Math Review Grade 2" && !D.busy && !W.writes.length);
  let form = T.mywCardHtml("lucy");
  ok("the form asks for a name and from page … to page …", /id="myw-name"[^>]*value="Math Review Grade 2"/.test(form) && /id="myw-from"[^>]*value="1"/.test(form) && /id="myw-to"[^>]*value="40"/.test(form) && /Save these pages/.test(form) && /40 pages, one each school day: about 8 school weeks\./.test(form));
  ok("the form shows only on that child's card", !/myw-form/.test(T.mywCardHtml("ellis")));
  const d0 = W.draws; T.mywDraft("from", "3"); T.mywDraft("to", "14"); T.mywDraft("name", "Math <review>");
  ok("typing is kept without a redraw, and the count follows", W.draws === d0 && T.draft().from === 3 && T.draft().to === 14 && T.draft().name === "Math <review>" && W.els["myw-count"].textContent === "12 pages, one each school day: about 3 school weeks.");
  T.mywDraft("name", "   "); await T.mywSave();
  ok("no name: nothing saved, it says so", !W.writes.length && /Give these pages a name/.test(T.draft().msg));
  T.mywDraft("name", "Math <review>"); T.mywDraft("from", "15"); await T.mywSave();
  ok("first page past the last: nothing saved, it says so", !W.writes.length && /Check the page numbers/.test(T.draft().msg));
  T.mywDraft("to", "99"); await T.mywSave();
  ok("a page the PDF does not have: nothing saved", !W.writes.length && /Check the page numbers/.test(T.draft().msg));
  T.mywDraft("from", "3"); T.mywDraft("to", "14");
  W.dry = true; await T.mywSave();
  ok("?dryrun=1: nothing saved, it says so", !W.writes.length && /nothing was saved/.test(T.draft().msg)); W.dry = false;
  await T.mywSave();
  const id = Object.keys((W.store.notebookSettings || {}).lucy.myPages)[0];
  ok("each page is one write, in order, then the book, then the set", W.writes.length === 14 && W.writes.every((w) => w[0] === "set") &&
    W.writes.slice(0, 12).every((w, i) => w[1] === "notebookBookPages/" + id + "/day/" + (i + 1)) && W.writes[12][1] === "notebookBooks/" + id && W.writes[13][1] === "notebookSettings/lucy/myPages/" + id, W.writes.map((w) => w[1]));
  ok("page 1 of the set is PDF page 3: the pages are numbered from the first one picked", W.writes[0][2] === "data:image/jpeg;base64,PAGE3END" && W.writes[11][2] === "data:image/jpeg;base64,PAGE14END");
  ok("the book record: the name, the count, marked as ours, and no kid field", JSON.stringify(W.writes[12][2]) === JSON.stringify({ title: "Math <review>", days: 12, myPages: true }));
  ok("the set record: on, daily, starting at page 1 the week being built", JSON.stringify(W.writes[13][2]) === JSON.stringify({ book: id, on: true, kind: "daily", cursor: { week: 18, day: 1, adv: 5, from: 18 } }));
  ok("the id is safe for a path", /^[a-z0-9]{6,20}$/.test(id));
  ok("the form closes, Mom is told, and the set shows at once", T.draft() === null && W.toasts.length === 1 && /Math <review>/.test(W.toasts[0]) && T.mywList("lucy").length === 1);
  let card = T.mywCardHtml("lucy");
  ok("the row: the name made safe, the count, the page the week starts at, − + and Remove", /myw-set/.test(card) && /Math &lt;review&gt;/.test(card) && !/<review>/.test(card) && /· 12 pages/.test(card) && /starts at <b[^>]*>page 1<\/b> of 12/.test(card) && /mywStep\('lucy','[a-z0-9]+',1\)/.test(card) && />Remove</.test(card));
  ok("another child has no set", T.mywList("ellis").length === 0 && !/myw-set/.test(T.mywCardHtml("ellis")));
  W.sync();
  ok("after the saved data comes back, the same one set", T.mywList("lucy").length === 1 && T.mywList("lucy")[0].title === "Math <review>" && T.mywList("lucy")[0].total === 12);

  // a save that fails part way
  { const X = world(); X.W.failAt = (p) => /\/day\/4$/.test(p);
    await X.W.add("ellis", "Big.pdf", 9);
    ok("a page that will not save: the pages already saved are taken back, no book, no set", !X.W.store.notebookBooks && !(X.W.store.notebookSettings) && JSON.stringify(X.W.store.notebookBookPages || {}) === "{}" && X.W.writes[X.W.writes.length - 1][0] === "remove" && /^notebookBookPages\/[a-z0-9]+$/.test(X.W.writes[X.W.writes.length - 1][1]));
    ok("Mom is told nothing was added, and can try again", /It was not saved \(permission denied\)\. Nothing was added/.test(X.T.draft().msg) && X.T.draft().busy === false && X.T.mywList("ellis").length === 0);
    X.W.failAt = (p) => /^notebookSettings\//.test(p); X.W.writes.length = 0; await X.T.mywSave();
    ok("the set itself will not save: the pictures and the book are taken back", !Object.keys(X.W.store.notebookBookPages || {}).length && !Object.keys(X.W.store.notebookBooks || {}).length && X.T.mywList("ellis").length === 0);
  }
  { const X = world(); await X.T.mywPick(X.file("x.pdf", "bad"), "ellis");
    ok("a file that is not a PDF: it says so, nothing saved, the form can be closed", /could not be read as a PDF/.test(X.T.draft().msg) && !X.W.writes.length && /Close/.test(X.T.mywCardHtml("ellis")));
    X.T.mywCancel(); ok("Cancel drops the form", X.T.draft() === null && !/myw-form/.test(X.T.mywCardHtml("ellis"))); }
  { const X = world(); await X.T.mywPick(X.file("long.pdf", 500), "ellis");
    ok("a long PDF starts with the first 200 pages picked", X.T.draft().to === 200);
    X.T.mywDraft("to", "500"); await X.T.mywSave();
    ok("more than 200 pages: nothing saved, it says so", !X.W.writes.length && /up to 200 pages/.test(X.T.draft().msg)); }

  console.log("(d) the hand-over to the notebook builder");
  T.clearCache();
  const hand = T.ctx("lucy");
  ok("the context gains the set that is on, in the builder's shape", Array.isArray(hand.myPages) && hand.myPages.length === 1 && hand.myPages[0].id === id && hand.myPages[0].kind === "daily" && hand.myPages[0].total === 12 && hand.myPages[0].title === "Math <review>" && JSON.stringify(hand.myPages[0].cursor) === JSON.stringify({ week: 18, day: 1, adv: 5, from: 18 }));
  ok("another child's context is what it was", !("myPages" in T.ctx("ellis")));
  W.reads.length = 0; await T.pre("lucy");
  ok("before a build, this week's pictures are fetched one page at a time (a week's worth), with the Daily Grams ones", W.base.pre === 2 && W.reads.length === 7 && W.reads.every((p, i) => p === "notebookBookPages/" + id + "/day/" + (i + 1)), W.reads);
  ok("the pictures land in the object already handed over", Object.keys(hand.myPages[0].pages.day).length === 7 && hand.myPages[0].pages.day[1] === "data:image/jpeg;base64,PAGE3END");
  W.reads.length = 0; await T.pre("lucy"); ok("a second build fetches nothing again", !W.reads.length);
  const outs = {};
  for (const [kid, grade] of [["lucy", ""], ["ellis", ""], ["lincoln", ""], ["julian", ""], ["zed", ""], ["ann", "1"], ["bea", "4"]]) {
    const base = NB.generate(kid, ctxFor(kid, grade, W)), o = NB.generate(kid, ctxFor(kid, grade, W, { myPages: hand.myPages }));
    outs[kid] = o;
    ok(kid + ": the week prints set pages 1–5 (PDF pages 3–7), one behind each day, and reports the place", JSON.stringify(nums(o.student)) === JSON.stringify([3, 4, 5, 6, 7]) && nums(base.student).length === 0 &&
      o.myPages && JSON.stringify(o.myPages.cursors[id]) === JSON.stringify({ week: 18, day: 1, adv: 5, from: 18 }), [nums(o.student), o.myPages]);
  }
  ok("the family's name for the set is made safe on the page", /Math &lt;review&gt;/.test(outs.lucy.student) && !/Math <review>/.test(outs.lucy.student));

  console.log("(e) the place");
  W.writes.length = 0; W.ls.length = 0;
  T.per("lucy", outs.lucy);
  ok("a build that lands where the set already stands writes nothing", !W.writes.length && W.base.per === 2);
  W.days = ["monday", "tuesday", "wednesday"];
  const short = NB.generate("lucy", ctxFor("lucy", "", W, { myPages: T.ctx("lucy").myPages }));
  T.per("lucy", short);
  ok("a three-day week: the one field that moved is saved, once", W.writes.length === 1 && W.writes[0][1] === "notebookSettings/lucy/myPages/" + id + "/cursor" && JSON.stringify(W.writes[0][2]) === JSON.stringify({ week: 18, day: 1, adv: 3, from: 18 }) && W.ls.length === 1, W.writes);
  W.days = Object.keys(DATES); W.wk = 19;
  ok("next week the card says page 4", /starts at <b[^>]*>page 4<\/b> of 12/.test(T.mywCardHtml("lucy")));
  W.reads.length = 0; await T.pre("lucy");
  const wk19 = NB.generate("lucy", ctxFor("lucy", "", W, { myPages: T.ctx("lucy").myPages }));
  ok("next week goes on from page 4 (PDF pages 6–10), fetching only the pages not yet held", JSON.stringify(nums(wk19.student)) === JSON.stringify([6, 7, 8, 9, 10]) && JSON.stringify(W.reads) === JSON.stringify([8, 9, 10].map((n) => "notebookBookPages/" + id + "/day/" + n)), [nums(wk19.student), W.reads]);
  W.writes.length = 0; T.per("lucy", { myPages: { cursors: { nosuchset: { week: 19, day: 1, adv: 5, from: 19 } } } });
  ok("a place for a set that is not saved is never written (no ghost set)", !W.writes.length);
  T.mywStep("lucy", id, 1);
  ok("+ moves the week's first page on by one: one field, one write, the start week kept", W.writes.length === 1 && W.writes[0][1] === "notebookSettings/lucy/myPages/" + id + "/cursor" && JSON.stringify(W.writes[0][2]) === JSON.stringify({ week: 19, day: 5, adv: 5, from: 18 }));
  T.mywStep("lucy", id, -1); T.mywStep("lucy", id, -1);
  ok("− moves it back", T.mywList("lucy")[0].cursor.day === 3 && /page 3<\/b>/.test(T.mywCardHtml("lucy")));
  for (let i = 0; i < 20; i++) T.mywStep("lucy", id, -1);
  ok("it never goes below page 1, and − is then switched off", T.mywList("lucy")[0].cursor.day === 1 && /disabled title="Start one page earlier"/.test(T.mywCardHtml("lucy")));
  for (let i = 0; i < 30; i++) T.mywStep("lucy", id, 1);
  ok("nor past the last page, and + is then switched off", T.mywList("lucy")[0].cursor.day === 12 && /disabled title="Start one page later"/.test(T.mywCardHtml("lucy")));
  T.mywStep("lucy", id, -8); T.per("lucy", { myPages: { cursors: { [id]: { week: 19, day: 4, adv: 5, from: 18 } } } });
  W.writes.length = 0; T.mywToggle("lucy", id);
  ok("the switch off: one field", W.writes.length === 1 && W.writes[0][1] === "notebookSettings/lucy/myPages/" + id + "/on" && W.writes[0][2] === false && T.mywList("lucy")[0].on === false);
  ok("off: nothing is handed to the builder, the card says it waits, no − +", !("myPages" in T.ctx("lucy")) && /It waits at its place/.test(T.mywCardHtml("lucy")) && !/mywStep/.test(T.mywCardHtml("lucy")));
  W.reads.length = 0; T.clearCache(); await T.pre("lucy"); ok("off: no picture is fetched", !W.reads.length);
  W.wk = 23; W.writes.length = 0; T.mywToggle("lucy", id);
  ok("back on four weeks later: it picks up at the page after the last week built (page 9), not where the calendar would be", W.writes.length === 2 && W.writes[0][1].endsWith("/cursor") && JSON.stringify(W.writes[0][2]) === JSON.stringify({ week: 23, day: 9, adv: 5, from: 18 }) && W.writes[1][1].endsWith("/on") && W.writes[1][2] === true && /page 9<\/b> of 12/.test(T.mywCardHtml("lucy")));
  await T.pre("lucy");
  const last = NB.generate("lucy", ctxFor("lucy", "", W, { myPages: T.ctx("lucy").myPages }));
  ok("the last week of a set prints what is left and says the set has ended", JSON.stringify(nums(last.student)) === JSON.stringify([11, 12, 13, 14]) && (last.warnings || []).some((w) => /Math <review>: page 12 is the last page/.test(w)));
  const c0 = T.ctx("lucy"), c1 = T.carry(c0, last, null, 24);
  ok("Print weeks: the next week's context carries the place this week landed on, in a copy", c1 !== c0 && c1.carried === 24 && JSON.stringify(c1.myPages[0].cursor) === JSON.stringify(last.myPages.cursors[id]) && JSON.stringify(c0.myPages[0].cursor) === JSON.stringify({ week: 23, day: 9, adv: 5, from: 18 }) && c1.myPages[0].pages === c0.myPages[0].pages);
  ok("Print weeks: no build, nothing carried", T.carry(c0, null, null, 24) === c0);
  W.reads.length = 0; T.clearCache(); await T.wkf("lucy", Object.assign({}, T.ctx("lucy"), { weekNum: 22 }));
  ok("Print weeks: a week before the set's place fetches by that week's own start", W.base.wkf === 2 && W.reads.length > 0 && W.reads[0] === "notebookBookPages/" + id + "/day/4", W.reads);

  console.log("(f) Remove");
  // a Daily Grams book beside it, and a second set
  W.store.notebookBooks.dailyGrams4 = { title: "Daily Grams 4", kid: "lucy", days: 180 }; W.store.notebookBookPages.dailyGrams4 = { day: { 1: "data:image/jpeg;base64,DG" } };
  W.store.notebookSettings.lucy.dailyGrams = { book: "dailyGrams4", on: true }; W.store.notebookSettings.lucy.myPages.fake1 = { book: "dailyGrams4", on: true, kind: "daily" };
  W.sync();
  ok("a set that points at a book that is not one of ours is not listed", T.mywList("lucy").length === 1 && T.mywList("lucy")[0].id === id);
  W.writes.length = 0; T.mywRemove("lucy", "fake1");
  ok("and cannot be removed from here: the Daily Grams book is never touched", !W.writes.length && W.store.notebookBooks.dailyGrams4 && W.store.notebookBookPages.dailyGrams4);
  await W.add("lucy", "Maps.pdf", 3);
  const id2 = Object.keys(W.store.notebookSettings.lucy.myPages).filter((k) => k !== id && k !== "fake1")[0];
  ok("a second set sits beside the first, oldest first", T.mywList("lucy").length === 2 && T.mywList("lucy")[0].id === id && T.mywList("lucy")[1].id === id2 && T.ctx("lucy").myPages.length === 2);
  W.writes.length = 0; const dr = W.draws; T.mywRemove("lucy", id);
  let ask = T.mywCardHtml("lucy");
  ok("the first tap only asks, by name", !W.writes.length && W.draws === dr + 1 && /Remove <b>Math &lt;review&gt;<\/b> and its page pictures for good\?/.test(ask) && /Yes, remove/.test(ask) && /Keep it/.test(ask) && T.mywList("lucy").length === 2);
  T.mywKeep(); ok("Keep it: nothing removed, the question goes", !W.writes.length && !/Yes, remove/.test(T.mywCardHtml("lucy")) && T.mywList("lucy").length === 2);
  T.mywRemove("lucy", id); T.mywRemove("lucy", id);
  ok("the second tap removes the set, its book and its pictures: three paths, nothing else", JSON.stringify(W.writes.map((w) => w[0] + " " + w[1]).sort()) === JSON.stringify(["remove notebookBookPages/" + id, "remove notebookBooks/" + id, "remove notebookSettings/lucy/myPages/" + id].sort()), W.writes);
  ok("the other set, the Daily Grams book and its setting are as they were", T.mywList("lucy").length === 1 && T.mywList("lucy")[0].id === id2 && W.store.notebookBooks[id2] && W.store.notebookBookPages[id2] && W.store.notebookBooks.dailyGrams4.days === 180 && W.store.notebookSettings.lucy.dailyGrams.book === "dailyGrams4" && !T.cache()[id]);

  console.log("(g) Mom only, and nothing in ?dryrun=1");
  W.writes.length = 0; W.mom = false;
  T.mywToggle("lucy", id2); T.mywStep("lucy", id2, 1); T.mywRemove("lucy", id2); T.mywRemove("lucy", id2); await T.mywPick(file("a.pdf", 3), "lucy"); await T.mywSave();
  ok("not Mom: no tap does anything", !W.writes.length && T.draft() === null && T.mywList("lucy")[0].on === true);
  W.mom = true; W.dry = true;
  T.mywToggle("lucy", id2); T.mywStep("lucy", id2, 1); T.mywRemove("lucy", id2); T.mywRemove("lucy", id2); T.per("lucy", { myPages: { cursors: { [id2]: { week: 30, day: 2, adv: 5, from: 23 } } } });
  ok("?dryrun=1: nothing reaches the database", !W.writes.length && W.store.notebookSettings.lucy.myPages[id2].on === true && !!W.store.notebookBooks[id2]);

  console.log("(h) answer keys");
  { const X = world(), W = X.W, T = X.T;
    await T.mywPick(X.file("Grammar.pdf", 30), "ellis");
    const f0 = T.mywCardHtml("ellis");
    ok("the form has the answer key pages, empty to start, and says the key is for the parent book", /id="myw-kfrom"[^>]*value=""/.test(f0) && /id="myw-kto"[^>]*value=""/.test(f0) && /Answer key pages/.test(f0) && /Leave empty if there is no key/.test(f0) && /parent book only/.test(f0));
    T.mywDraft("from", "2"); T.mywDraft("to", "25");
    T.mywDraft("kfrom", "26"); T.mywDraft("kto", "40"); await T.mywSave();
    ok("key pages the PDF does not have: nothing saved, it says so", !W.writes.length && /Check the answer key pages/.test(T.draft().msg));
    T.mywDraft("kfrom", "30"); T.mywDraft("kto", "27"); await T.mywSave();
    ok("key pages back to front: nothing saved", !W.writes.length && /Check the answer key pages/.test(T.draft().msg));
    T.mywDraft("kfrom", "20"); T.mywDraft("kto", "30"); await T.mywSave();
    ok("key pages that overlap the pages to use: nothing saved, it says so", !W.writes.length && /overlap/.test(T.draft().msg));
    T.mywDraft("kfrom", "27"); T.mywDraft("kto", "30"); await T.mywSave();
    const id = Object.keys(W.store.notebookSettings.ellis.myPages)[0], P = W.writes.map((w) => w[1]);
    ok("the 24 pages, then the 4 key pages (each one write), then the book, then the set", W.writes.length === 30 && P.slice(0, 24).every((p, i) => p === "notebookBookPages/" + id + "/day/" + (i + 1)) && P.slice(24, 28).every((p, i) => p === "notebookBookPages/" + id + "/ans/" + (i + 1)) && P[28] === "notebookBooks/" + id && P[29] === "notebookSettings/ellis/myPages/" + id, P);
    ok("key page 1 is PDF page 27", W.writes[24][2] === "data:image/jpeg;base64,PAGE27END" && W.writes[27][2] === "data:image/jpeg;base64,PAGE30END");
    const meta = W.writes[28][2];
    ok("the book record gains the key: how many, and the first match spread evenly (6 pages to a key page)", meta.keys === 4 && meta.days === 24 && meta.myPages === true && [1, 6, 7, 12, 13, 18, 19, 24].map((n) => meta.keyOf[n]).join("") === "11223344");
    W.sync();   // the saved copy comes back; a numbered record may come back as a list
    T.setB({ [id]: Object.assign({}, W.store.notebookBooks[id], { keyOf: [null].concat(Array.from({ length: 24 }, (_, i) => meta.keyOf[i + 1])) }) });
    const S = T.mywList("ellis")[0];
    ok("read back, as a keyed record or as a list", S.keys === 4 && T.mywKeyOf(S, 1) === 1 && T.mywKeyOf(S, 7) === 2 && T.mywKeyOf(S, 24) === 4 && T.mywKeyOf(S, 25) === 0);
    const card = T.mywCardHtml("ellis");
    ok("the row says it has a key and offers Check the key", /· 24 pages · answer key, 4 pages/.test(card) && /🔑 Check the key/.test(card) && /key pages print at the end of the parent book/.test(card) && !/id="myw-key"/.test(card));
    W.wk = 19; T.clearCache(); W.reads.length = 0;   // week 19: pages 6–10, so key pages 1 and 2
    const hand = T.ctx("ellis"); await T.pre("ellis");
    ok("the week's key pages are fetched with its pages, each once", JSON.stringify(W.reads.filter((p) => /\/ans\//.test(p)).sort()) === JSON.stringify(["notebookBookPages/" + id + "/ans/1", "notebookBookPages/" + id + "/ans/2"]) && W.reads.filter((p) => /\/day\//.test(p)).length === 7, W.reads);
    ok("the hand-over names each page's key page and what each key page covers", JSON.stringify(hand.myPages[0].dayAns[6]) === "[1]" && JSON.stringify(hand.myPages[0].dayAns[7]) === "[2]" && JSON.stringify(hand.myPages[0].ansMeta[2]) === JSON.stringify({ first: 7, last: 12 }) && Object.keys(hand.myPages[0].ansMeta).length === 4);
    const o = NB.generate("ellis", ctxFor("ellis", "", W, { myPages: hand.myPages }));
    ok("the builder prints pages 6–10 for the child, and key pages 1 and 2 in the parent book only", JSON.stringify(nums(o.student)) === JSON.stringify([7, 8, 9, 10, 11]) && nums(o.student).indexOf(27) < 0 && nums(o.parent).indexOf(27) >= 0 && nums(o.parent).indexOf(28) >= 0 && nums(o.parent).indexOf(29) < 0 && /Answer key · pages 1–6/.test(o.parent) && /Answer key · pages 7–12/.test(o.parent), [nums(o.student), nums(o.parent)]);
    // the check screen
    W.writes.length = 0; W.reads.length = 0; T.clearCache();
    T.mywKeyOpen("ellis", id);
    ok("Check the key opens at the week's first page, beside the key page matched to it", T.key() && T.key().n === 6 && /id="myw-key"/.test(T.mywCardHtml("ellis")) && /Page 6 of 24/.test(T.mywCardHtml("ellis")) && /Key page 1 of 4/.test(T.mywCardHtml("ellis")) && /Loading the picture/.test(T.mywCardHtml("ellis")));
    await W.tick(); await W.tick();
    const open = T.mywCardHtml("ellis");
    ok("the two pictures are fetched (two reads) and shown side by side; nothing written", W.reads.length === 2 && !W.writes.length && /<img src="data:image\/jpeg;base64,PAGE7END" alt="Page 6"/.test(open) && /<img src="data:image\/jpeg;base64,PAGE27END" alt="Key page 1"/.test(open) && !/Loading the picture/.test(open));
    T.mywKeyGo(1); await W.tick(); await W.tick();
    ok("▶ goes to the next page and its key", /Page 7 of 24/.test(T.mywCardHtml("ellis")) && /Key page 2 of 4/.test(T.mywCardHtml("ellis")) && !W.writes.length);
    T.mywKeyShift(-1);
    const up = W.writes[0];
    ok("− moves this page and the pages after it back one key page: one update of only the fields that changed", W.writes.length === 1 && up[0] === "update" && up[1] === "notebookBooks/" + id + "/keyOf" && Object.keys(up[2]).length === 18 && up[2][7] === 1 && up[2][12] === 1 && up[2][13] === 2 && up[2][24] === 3 && up[2][6] === undefined, up);
    const S2 = T.mywList("ellis")[0];
    ok("the pages before it stay, and the screen shows the new match", T.mywKeyOf(S2, 6) === 1 && T.mywKeyOf(S2, 7) === 1 && T.mywKeyOf(S2, 13) === 2 && /Key page 1 of 4/.test(T.mywCardHtml("ellis")));
    W.writes.length = 0; T.mywKeyShift(-1);
    ok("it never goes before key page 1", !W.writes.length && /disabled title="The key page before"/.test(T.mywCardHtml("ellis")));
    T.mywKeyGo(99); T.mywKeyShift(1); T.mywKeyShift(1);
    ok("nor past the last key page", T.key().n === 24 && W.writes.length === 1 && JSON.stringify(W.writes[0][2]) === '{"24":4}' && /disabled title="The next key page"/.test(T.mywCardHtml("ellis")));
    W.writes.length = 0; W.dry = true; T.mywKeyGo(-10); T.mywKeyShift(1);
    ok("?dryrun=1: a move reaches no database", !W.writes.length); W.dry = false;
    W.mom = false; T.mywKeyShift(-1); ok("not Mom: no move", !W.writes.length); W.mom = true;
    T.mywKeyClose(); ok("Done closes the screen", T.key() === null && !/id="myw-key"/.test(T.mywCardHtml("ellis")) && /🔑 Check the key/.test(T.mywCardHtml("ellis")));
    // a set with no key is as it was in step 2
    await W.add("ellis", "Plain.pdf", 5);
    const plain = T.mywList("ellis").find((x) => x.id !== id);
    ok("a set with no key: no key in its record, no Check the key, nothing for the parent book", plain.keys === 0 && !("keys" in W.store.notebookBooks[plain.id]) && !("keyOf" in W.store.notebookBooks[plain.id]) && JSON.stringify(T.ctx("ellis").myPages.find((x) => x.id === plain.id).dayAns) === "{}" && (T.mywCardHtml("ellis").match(/🔑 Check the key/g) || []).length === 1);
    W.writes.length = 0; T.mywKeyOpen("ellis", plain.id); ok("and its check screen does not open", T.key() === null);
    T.mywRemove("ellis", id); T.mywRemove("ellis", id);
    ok("Remove takes the key pictures with the book (the whole book's pictures, one path)", W.writes.some((w) => w[0] === "remove" && w[1] === "notebookBookPages/" + id) && !W.store.notebookBookPages[id] && !!W.store.notebookBookPages[plain.id]);
  }

  console.log("(i) the days");
  { const X = world(), W = X.W, T = X.T;
    await W.add("lucy", "Maps.pdf", 12);
    const id = Object.keys(W.store.notebookSettings.lucy.myPages)[0], path = "notebookSettings/lucy/myPages/" + id + "/days";
    const chips = (h) => (h.match(/<div class="myw-days"[\s\S]*?<\/div>/) || [""])[0], onDays = (h) => (chips(h).match(/background:#2563eb;color:#fff[^>]*>(\w+)</g) || []).map((x) => x.slice(-4, -1));
    ok("a new set prints every school day: five day buttons, all on, nothing saved for it", onDays(T.mywCardHtml("lucy")).join() === "Mon,Tue,Wed,Thu,Fri" && /Prints on/.test(T.mywCardHtml("lucy")) && !("days" in W.store.notebookSettings.lucy.myPages[id]) && T.ctx("lucy").myPages[0].days === null);
    W.writes.length = 0; T.mywDay("lucy", id, "tuesday"); T.mywDay("lucy", id, "thursday");
    ok("a tap turns a day off: one field, one write each, in week order", W.writes.length === 2 && W.writes.every((w) => w[0] === "set" && w[1] === path) && JSON.stringify(W.writes[1][2]) === JSON.stringify(["monday", "wednesday", "friday"]) && onDays(T.mywCardHtml("lucy")).join() === "Mon,Wed,Fri");
    W.sync();
    ok("read back from the saved copy", JSON.stringify(T.mywList("lucy")[0].days) === JSON.stringify(["monday", "wednesday", "friday"]) && JSON.stringify(T.ctx("lucy").myPages[0].days) === JSON.stringify(["monday", "wednesday", "friday"]));
    await T.pre("lucy");
    const o = NB.generate("lucy", ctxFor("lucy", "", W, { myPages: T.ctx("lucy").myPages }));
    ok("the builder prints pages 1 to 3 that week, and the place moves on by three", JSON.stringify(nums(o.student)) === "[1,2,3]" && o.myPages.cursors[id].adv === 3);
    W.writes.length = 0; T.per("lucy", o); W.wk = 19;
    ok("the place is saved, and next week the card says page 4", W.writes.length === 1 && /cursor$/.test(W.writes[0][1]) && /page 4<\/b> of 12/.test(T.mywCardHtml("lucy")));
    W.writes.length = 0; T.mywStep("lucy", id, 1);
    ok("+ counts a week as the set's own three days", JSON.stringify(W.writes[0][2]) === JSON.stringify({ week: 19, day: 5, adv: 3, from: 18 }));
    W.writes.length = 0; T.mywDay("lucy", id, "monday"); T.mywDay("lucy", id, "wednesday");
    ok("down to one day: that day's button is switched off, a tap on it does nothing", onDays(T.mywCardHtml("lucy")).join() === "Fri" && /disabled title="The last day left/.test(chips(T.mywCardHtml("lucy"))) && (() => { const n = W.writes.length; T.mywDay("lucy", id, "friday"); return W.writes.length === n; })());
    W.writes.length = 0; ["monday", "tuesday", "wednesday", "thursday"].forEach((d) => T.mywDay("lucy", id, d));
    ok("all five back on: the field is cleared, not kept as a list", W.writes.length === 4 && W.writes[3][1] === path && W.writes[3][2] === null && !("days" in W.store.notebookSettings.lucy.myPages[id]) && T.mywList("lucy")[0].days === null);
    W.writes.length = 0; T.mywDay("lucy", id, "sunday"); T.mywDay("lucy", "nosuch", "monday");
    ok("a day that is not a school day, or a set that is not there: nothing", !W.writes.length);
    W.mom = false; T.mywDay("lucy", id, "monday"); ok("not Mom: nothing", !W.writes.length && T.mywList("lucy")[0].days === null); W.mom = true;
    W.dry = true; T.mywDay("lucy", id, "monday"); ok("?dryrun=1: nothing reaches the database", !W.writes.length); W.dry = false;
  }

  console.log("(j) fun pages");
  { const X = world(), W = X.W, T = X.T;
    await T.mywPick(X.file("Mazes.pdf", 10), "julian");
    const f0 = T.mywCardHtml("julian");
    ok("the form asks what it is, a learning page to start, with the key row", /id="myw-kind"/.test(f0) && /What is it\?/.test(f0) && /background:#2563eb;color:#fff[^>]*>A learning page</.test(f0) && /background:#fff;color:#6b7280[^>]*>A fun page</.test(f0) && /Answer key pages/.test(f0));
    T.mywDraft("name", "Mazes and dots"); T.mywDraft("kfrom", "9"); T.mywDraft("kto", "10"); T.mywDraft("to", "8");
    const d0 = W.draws; T.mywDraft("fun", true);
    const f1 = T.mywCardHtml("julian");
    ok("a tap on A fun page: drawn again with what was typed kept, the key row gone, and it says where it prints", W.draws === d0 + 1 && T.draft().fun === true && /value="Mazes and dots"/.test(f1) && /background:#2563eb;color:#fff[^>]*>A fun page</.test(f1) && !/Answer key pages/.test(f1) && /prints with the brain break page/.test(f1) && !W.writes.length);
    await T.mywSave();
    const id = Object.keys(W.store.notebookSettings.julian.myPages)[0];
    ok("saved as a fun set with no key, even though key pages were typed first", W.writes.length === 10 && !W.writes.some((w) => /\/ans\//.test(w[1])) && W.store.notebookSettings.julian.myPages[id].kind === "fun" && !("keys" in W.store.notebookBooks[id]) && W.store.notebookBooks[id].days === 8);
    W.sync();
    const card = T.mywCardHtml("julian");
    ok("its row says fun, where it prints, has the day buttons, and no Check the key", T.mywList("julian")[0].fun === true && /· fun · 8 pages/.test(card) && /right behind the brain break page/.test(card) && /Prints on/.test(card) && !/Check the key/.test(card));
    ok("the hand-over says kind fun", T.ctx("julian").myPages[0].kind === "fun");
    await W.add("ann", "Color.pdf", 6); const fid = Object.keys(W.store.notebookSettings.ann.myPages)[0];
    ok("a set added without the tap is a learning set, as before", W.store.notebookSettings.ann.myPages[fid].kind === "daily" && T.mywList("ann")[0].fun === false && T.ctx("ann").myPages[0].kind === "daily");
    W.store.notebookSettings.ann.myPages[fid].kind = "fun"; W.sync(); await T.pre("ann");
    const o = NB.generate("ann", ctxFor("ann", "1", W, { nbPageTags: true, myPages: T.ctx("ann").myPages }));
    const ord = o.student.split('<div class="page"').slice(1).map((pg) => { const m = /^ data-nb-day="([^"]*)" data-nb-name="([^"]*)"/.exec(pg); return m ? m[1] + ":" + m[2] : "-"; });
    ok("the real builder puts it right behind each day's brain break page", nums(o.student).length >= 1 && ord.every((x, i) => !/📎 Color$/.test(x) || ord[i - 1] === x.split(":")[0] + ":Brain break") && o.myPages.cursors[fid].adv === nums(o.student).length, ord.filter((x) => /Brain|Color/.test(x)));
    W.store.notebookSettings.ann.myPages.box1 = { book: fid, on: true, kind: "boxes" }; W.sync();
    ok("a kind this step does not know is still left alone", T.mywList("ann").length === 1);
  }

  console.log("(k) pages of boxes");
  { const X = world(), W = X.W, T = X.T, root = "notebookSettings/lucy/myBoxes/";
    await W.add("lucy", "Math.pdf", 10);
    ok("one set: no pages of boxes section yet, nothing handed over", !/id="myw-boxes"/.test(T.mywCardHtml("lucy")) && !("myBoxes" in T.ctx("lucy")));
    W.writes.length = 0; T.mywBoxNew("lucy"); ok("and one cannot be made", !W.writes.length);
    await W.add("lucy", "Maps.pdf", 10); await W.add("lucy", "Color.pdf", 10);
    const [a, b, c] = T.mywList("lucy").map((S) => S.id);
    ok("two sets or more: the section shows with Make a page of boxes", /id="myw-boxes"/.test(T.mywCardHtml("lucy")) && /＋ Make a page of boxes/.test(T.mywCardHtml("lucy")) && !/class="myw-box"/.test(T.mywCardHtml("lucy")));
    W.writes.length = 0; T.mywBoxNew("lucy");
    const bid = Object.keys(W.store.notebookSettings.lucy.myBoxes)[0];
    ok("Make a page of boxes: one write of the new record, two halves with the first two sets", W.writes.length === 1 && W.writes[0][0] === "set" && W.writes[0][1] === root + bid && JSON.stringify(W.writes[0][2]) === JSON.stringify({ title: "Page of boxes", on: true, layout: "2", boxes: [a, b] }));
    W.sync();
    let card = T.mywCardHtml("lucy");
    ok("its row: name box, three layouts with Two halves on, a pick for each box, day buttons, Remove", /class="myw-box"/.test(card) && /value="Page of boxes"/.test(card) && /background:#2563eb;color:#fff[^"]*"[^>]*>.*?Two halves<\/button>/.test(card) && /One big, two small/.test(card) && /Four boxes/.test(card) && (card.match(/<select onchange="mywBoxSlot\(/g) || []).length === 2 && /<option value="[a-z0-9]+" selected>Math<\/option>/.test(card));
    ok("the sets in it say they print in a box; the third set does not", (card.match(/It prints in a box of <b[^>]*>Page of boxes<\/b>/g) || []).length === 2);
    const hand = T.ctx("lucy");
    ok("the hand-over names the page of boxes", JSON.stringify(hand.myBoxes) === JSON.stringify([{ id: bid, title: "Page of boxes", on: true, layout: "2", boxes: [a, b], days: null }]) && hand.myPages.length === 3);
    await T.pre("lucy");
    const o = NB.generate("lucy", ctxFor("lucy", "", W, { nbPageTags: true, myPages: hand.myPages, myBoxes: hand.myBoxes }));
    const pages = o.student.split('<div class="page"').slice(1), boxPages = pages.filter((p) => /data-myp-box="1"/.test(p));
    ok("the real builder: five sheets of boxes, each with page n of both sets, and the third set as pages of its own", boxPages.length === 5 && boxPages.every((p, i) => (p.match(/base64,PAGE(\d+)END/g) || []).join() === "base64,PAGE" + (i + 1) + "END,base64,PAGE" + (i + 1) + "END") && pages.filter((p) => /base64,PAGE\d+END/.test(p) && !/data-myp-box/.test(p)).length === 5, boxPages.length);
    ok("each set's place is reported as before", [a, b, c].every((k) => JSON.stringify(o.myPages.cursors[k]) === JSON.stringify({ week: 18, day: 1, adv: 5, from: 18 })));
    W.writes.length = 0; T.mywBoxLayout("lucy", bid, "3");
    ok("a layout tap: two fields, the boxes list grows by an empty box", W.writes.length === 2 && W.writes[0][1] === root + bid + "/layout" && W.writes[0][2] === "3" && W.writes[1][1] === root + bid + "/boxes" && JSON.stringify(W.writes[1][2]) === JSON.stringify([a, b, ""]) && /Big box/.test(T.mywCardHtml("lucy")) && (T.mywCardHtml("lucy").match(/<select /g) || []).length === 3);
    W.writes.length = 0; T.mywBoxLayout("lucy", bid, "3"); T.mywBoxLayout("lucy", bid, "9"); ok("the same layout, or one that does not exist: nothing", !W.writes.length);
    T.mywBoxSlot("lucy", bid, 2, c);
    ok("a set into the third box: one field", W.writes.length === 1 && W.writes[0][1] === root + bid + "/boxes" && JSON.stringify(W.writes[0][2]) === JSON.stringify([a, b, c]));
    W.writes.length = 0; T.mywBoxSlot("lucy", bid, 0, c);
    ok("a set that is already in another box moves: its old box is emptied", JSON.stringify(W.writes[0][2]) === JSON.stringify([c, b, ""]));
    W.writes.length = 0; T.mywBoxSlot("lucy", bid, 1, "nosuchset"); T.mywBoxSlot("lucy", bid, 7, a); ok("a set that is not there, or a box the layout does not have: nothing", !W.writes.length);
    T.mywBoxSlot("lucy", bid, 1, "");
    ok("Empty clears a box", JSON.stringify(W.writes[0][2]) === JSON.stringify([c, "", ""]));
    W.sync(); W.writes.length = 0; T.mywBoxLayout("lucy", bid, "2");
    ok("back to two halves keeps the first two boxes", JSON.stringify(W.writes[1][2]) === JSON.stringify([c, ""]));
    W.writes.length = 0; T.mywBoxName("lucy", bid, "  Morning <mix>  "); T.mywBoxName("lucy", bid, "   ");
    ok("the name: one field, trimmed; an empty name is not saved; shown safely", W.writes.length === 1 && W.writes[0][1] === root + bid + "/title" && W.writes[0][2] === "Morning <mix>" && /value="Morning &lt;mix&gt;"/.test(T.mywCardHtml("lucy")));
    W.writes.length = 0; T.mywBoxDay("lucy", bid, "friday");
    ok("a day off: one field", W.writes.length === 1 && W.writes[0][1] === root + bid + "/days" && JSON.stringify(W.writes[0][2]) === JSON.stringify(["monday", "tuesday", "wednesday", "thursday"]) && JSON.stringify(T.ctx("lucy").myBoxes[0].days) === JSON.stringify(["monday", "tuesday", "wednesday", "thursday"]));
    W.writes.length = 0; T.mywBoxToggle("lucy", bid);
    ok("off: one field; nothing handed over, and its sets print as their own pages again", W.writes.length === 1 && W.writes[0][1] === root + bid + "/on" && W.writes[0][2] === false && !("myBoxes" in T.ctx("lucy")) && !/It prints in a box/.test(T.mywCardHtml("lucy")) && /Its sets print as pages of their own again/.test(T.mywCardHtml("lucy")));
    T.mywBoxToggle("lucy", bid); W.writes.length = 0;
    T.mywBoxRemove("lucy", bid);
    ok("Remove asks first and says the sets stay", !W.writes.length && /Remove this page of boxes\? Its sets and their pictures stay\./.test(T.mywCardHtml("lucy")));
    T.mywBoxRemove("lucy", bid);
    ok("the second tap removes only that record", W.writes.length === 1 && W.writes[0][0] === "remove" && W.writes[0][1] === root + bid && T.mywList("lucy").length === 3 && T.mywBoxList("lucy").length === 0 && Object.keys(W.store.notebookBooks).length === 3);
    T.mywBoxNew("lucy"); const b2 = T.mywBoxList("lucy")[0].id; W.writes.length = 0;
    W.mom = false; T.mywBoxNew("lucy"); T.mywBoxToggle("lucy", b2); T.mywBoxLayout("lucy", b2, "4"); T.mywBoxSlot("lucy", b2, 0, c); T.mywBoxName("lucy", b2, "x"); T.mywBoxDay("lucy", b2, "monday"); T.mywBoxRemove("lucy", b2); T.mywBoxRemove("lucy", b2);
    ok("not Mom: no tap does anything", !W.writes.length && T.mywBoxList("lucy").length === 1); W.mom = true;
    W.dry = true; T.mywBoxNew("lucy"); T.mywBoxLayout("lucy", b2, "4"); T.mywBoxDay("lucy", b2, "monday");
    ok("?dryrun=1: nothing reaches the database", !W.writes.length); W.dry = false;
    T.setS({ lucy: Object.assign({}, T.S().lucy, { myBoxes: { ok1: { title: "A", on: true, layout: "3", boxes: { 0: a, 2: c } }, "bad id!": { on: true }, junk: 7 } }) });
    ok("saved data read back oddly (a keyed list, a bad id, junk) is read safely", T.mywBoxList("lucy").length === 1 && JSON.stringify(T.mywBoxList("lucy")[0].boxes) === JSON.stringify([a, "", c]));
  }

  console.log("(l) ideas, on the card and in the set-up survey");
  { const X = world(), W = X.W, T = X.T;
    let card = T.mywCardHtml("lucy");
    ok("the card has an Ideas button and the list is closed", /💡 Ideas for pages to add/.test(card) && !/id="myw-ideas"/.test(card));
    W.draws = 0; T.mywIdeasToggle(); card = T.mywCardHtml("lucy");
    ok("a tap opens the list: learning pages and fun pages, each with places to look", W.draws === 1 && W.svyDraws === 1 && /id="myw-ideas"/.test(card) && /A learning page each day/.test(card) && /A fun page beside the brain break/.test(card) && (card.match(/class="myw-idea"/g) || []).length === T.MYW_IDEAS.length && /Hide the ideas/.test(card));
    const links = card.match(/<a [^>]*>/g) || [];
    ok("every idea has a name, words and at least one site; every link is https, opens in a new tab, and passes nothing on", T.MYW_IDEAS.length >= 8 && T.MYW_IDEAS.every((x) => typeof x[0] === "boolean" && x[2] && x[3] && x[4].length >= 1 && x[4].every((l) => l[0] && /^https:\/\/[a-z0-9.-]+\/[a-z0-9\/-]*$/.test(l[1]))) &&
      links.length === T.MYW_IDEAS.reduce((n, x) => n + x[4].length, 0) && links.every((a) => /href="https:\/\//.test(a) && /target="_blank"/.test(a) && /rel="noopener noreferrer"/.test(a)));
    ok("both kinds are there: ideas for a learning page and for a fun page", T.MYW_IDEAS.some((x) => x[0]) && T.MYW_IDEAS.some((x) => !x[0]));
    ok("it says the pages stay in the family's own app", /Pages you add stay in your own family’s app only\./.test(card));
    ok("the survey's plan screen keeps its own words and gains the box, with the list open and no Add button yet", T.plan().indexOf("PLAN") === 0 && /id="myw-survey"/.test(T.plan()) && /📎 Your own printed pages/.test(T.plan()) && /id="myw-ideas"/.test(T.plan()) && !/mywSurveyGo/.test(T.plan()) && /You add it after you save/.test(T.plan()));
    T.mywIdeasToggle();
    ok("a second tap closes it, on the card and in the survey", !/id="myw-ideas"/.test(T.mywCardHtml("lucy")) && !/id="myw-ideas"/.test(T.plan()) && /💡 See ideas/.test(T.plan()));
    ok("the Saved screen keeps its own words and gains the box with Add my own pages", T.done().indexOf("DONE") === 0 && /onclick="mywSurveyGo\(\)"/.test(T.done()) && /📎 Add my own pages/.test(T.done()));
    T.mywSurveyGo();
    ok("the button closes the survey and opens the Notebooks page in Mom's Day", JSON.stringify(W.went) === JSON.stringify(["close", "notebook"]));
    ok("none of it writes or reads anything", !W.writes.length && !W.reads.length && !W.ls.length);
    W.mom = false; ok("not Mom: no card, so no ideas", T.mywCardHtml("lucy") === ""); W.mom = true;
    const Y = world(true);
    ok("a family app with no survey: the block loads, the card still has its ideas, the button does no harm", Y.T.plan() === null && /💡 Ideas for pages to add/.test(Y.T.mywCardHtml("lucy")) && (Y.T.mywIdeasToggle(), Y.T.mywSurveyGo(), /id="myw-ideas"/.test(Y.T.mywCardHtml("lucy"))));
    ok("the two survey wraps are guarded and sit at the end of the block", /if\(typeof svyPlanHtml==="function"\)\{ const mywSvyPlan0=svyPlanHtml;/.test(C) && /if\(typeof svyDoneHtml==="function"\)\{ const mywSvyDone0=svyDoneHtml;/.test(C));
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
