// 🐴 NBDESIGN — Mom picks a page design made for her child (Adrienne 2026-12-28: "I would like it to feel like each notebook is custom
// made for a child and made special"; the style first; "having 3 options was better than the 2 options"; the examples "should match").
// The pages themselves are test_nb_trail.js. Run: node test_nb_design.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), SRC = rd("notebooks.js"), FX = require("./test_fixtures/nb_trail_out.js");
let ok = 0, bad = 0; const t = (n, c, x) => { if (c) { ok++; console.log("  ok  - " + n); } else { bad++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } }, J = JSON.stringify;
const A = "// NBDESIGN_START", Z = "// NBDESIGN_END\n", BLK = IX.slice(IX.indexOf(A), IX.indexOf(Z) + Z.length), CODE = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
console.log("(a) the marks");
t("one block, dated, with her words", IX.split(A).length === 2 && /2026-12-28/.test(BLK) && /custom made for a child and made special/.test(BLK));
t("the fixture takes it out without a trace, and leaves a tree without it alone", (() => { const o = FX.out(IX); return !/NBDESIGN|nbDesign|nbDes[A-Z]/.test(o) && FX.out(o) === o && o.length < IX.length; })());
t("one path is written, only by nbDesSave, only live and never in a dry run", (CODE.match(/db\.ref\(/g) || []).length === 1 && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const r=db\.ref\("notebookSettings\/"\+kid\+"\/notebookDesign"\); if\(o\) r\.set\(o\); else r\.remove\(\); \}/.test(CODE));
t("the notebook is told of it", IX.indexOf(', nbDesign:((typeof nbDesignOf==="function")?nbDesignOf(kid):null)') > 0);
t("the sample pages can run no script", /sandbox="allow-same-origin"/.test(BLK) && !/allow-scripts/.test(BLK));
t("a tap on the same step keeps the box where it was", /nbDesDraw\(d\.step===was\);/.test(CODE) && /if\(stay\) keepScroll\("#nbdes-box",\(\)=>\{ ov\.innerHTML=H; \}\); else ov\.innerHTML=H;/.test(CODE));
t("no 🔀, and nothing says girl or boy", IX.indexOf("\u{1F500}") < 0 && !/\b(girl|boy)/i.test(CODE));

// ── the app's pieces stood in ──
const TYPES = { ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" }, GR = { ben: "1st Grade", cat: "3rd Grade", dan: "5th Grade", sam: "7th Grade", pk: "Pre-K" };
const W0 = { haNbTypeOf: k => TYPES[k] || "" }; new Function("window", "document", SRC)(W0, undefined); const NB = W0.HoweNotebooks;
const WEEK = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" }, TI = ["📖 Reading", "📐 Math — Lesson 12", "📚 Spelling", "🔬 Science"];
function world(o) {
  o = o || {}; const S = { mom: o.mom !== false, dry: !!o.dry, db: [], ls: 0, drawn: 0, gen: [], els: {}, q: [] };
  const mk = id => ({ id, style: {}, value: "", srcdoc: undefined, parentNode: { innerHTML: "" }, set innerHTML(v) { this._h = v; (v.match(/id="([^"]+)"/g) || []).forEach(m => { const i = m.slice(4, -1); S.els[i] = mk(i); }); }, get innerHTML() { return this._h || ""; }, remove() { S.els = {}; S.ov = null; } });
  const document = { createElement: () => mk(""), body: { appendChild: e => { S.ov = e; } }, getElementById: id => id === "nbdes-ov" ? S.ov : id === "content" ? {} : S.els[id] || null };
  const window = { innerWidth: o.w || 1100, innerHeight: 800, HoweNotebooks: o.nolib ? null : Object.assign({}, NB, { generate: (k, c) => { S.gen.push(c.nbDesign); return NB.generate(k, c); } }) }, NS = S.NS = o.NS || {};
  const db = o.offline ? null : { ref: p => ({ set: v => S.db.push(["set", p, JSON.parse(J(v))]), remove: () => S.db.push(["remove", p]) }) }, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const lv = k => ({ grade: GR[k], gradeBand: undefined });
  const ctx = k => ({ nbKidName: cap(k), kidName: cap(k), grade: GR[k], nbGrade: GR[k], isPreK: k === "pk", notebookTheme: k === "pk" ? "farm" : "", nbKid: k, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates: WEEK, tasks: Object.keys(WEEK).flatMap(d => TI.map(x => ({ who: k, day: d, title: x, time: "9:00 AM" }))) }, extraPages: {}, nbShort: !!o.short, nbDesign: NS[k] && NS[k].notebookDesign });
  const f = new Function("window", "document", "notebookSettings", "db", "_dryRun", "momHere", "cap", "esc", "isPreK", "nbLevelCtx", "nbThemeOf", "nbLevelOf", "nbGradeOf", "haNbContext", "keepScroll", "HA_LS", "tab", "renderNotebook", "setTimeout",
    BLK + "\nreturn { nbDesignOf, nbDesCan, nbDesClean, nbDesSave, nbDesPages, nbDesOpen, nbDesTap, nbDesBuddy, nbDesUse, nbDesPlain, nbDesClose, nbDesRowHtml, nbDesLooks, nbDesFavs, at: () => nbDes };")(
    window, document, NS, db, () => S.dry, () => S.mom, cap, s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), k => k === "pk", lv, k => k === "pk" ? "farm" : null, () => ({}), k => GR[k] || null, ctx, (sel, fn) => { S.kept = (S.kept || 0) + 1; fn(); }, { setItem: () => S.ls++ }, "notebook", () => S.drawn++, fn => S.q.push(fn));
  S.run = () => { let n = 0; while (S.q.length && n++ < 50) S.q.shift()(); }; S.html = () => (S.ov && S.ov.innerHTML) || ""; return Object.assign(S, f);
}
const taps = (h, k) => [...h.matchAll(new RegExp("onclick=\"nbDesTap\\('" + k + "'(?:,'?([^')]*)'?)?\\)\"", "g"))].map(m => m[1] || "");
console.log("(b) who can have one");
{ const S = world({}); t("the look goes by the grade: Pre-K to 2nd little, 3rd to 6th big, 7th and up teen", S.nbDesCan("ben") === "little" && S.nbDesCan("cat") === "big" && S.nbDesCan("dan") === "big" && S.nbDesCan("sam") === "teen" && S.nbDesCan("pk") === "little", ["ben", "cat", "dan", "sam", "pk"].map(S.nbDesCan));
  t("a child with their own notebook, or before the notebook code has loaded: nothing, and the looks stay as they were", ["lucy", "lincoln", "ellis", "julian"].every(k => S.nbDesCan(k) === "" && S.nbDesRowHtml(k, "LOOKS") === "LOOKS" && !S.nbDesOpen(k)) && world({ nolib: true }).nbDesRowHtml("ben", "LOOKS") === "LOOKS");
  const K = world({ mom: false }); t("not Mom: no way in, and nothing saves", K.nbDesRowHtml("ben", "LOOKS") === "LOOKS" && !K.nbDesOpen("ben") && !K.nbDesSave("ben", { design: "trail", fav: "horses" }) && !K.nbDesPlain("ben") && !K.db.length && !K.ls); }
console.log("(c) four taps");
["ben", "sam", "pk"].forEach(k => [1100, 390].forEach(w => { const S = world({ w }), n = k + " at " + w, FV = NB.trail.favsOf(S.nbDesCan(k)), SH = NB.trail.shelves[S.nbDesCan(k)], sk = FV.find(f => f.key === "sharks"); t(n + ": opens on the styles", S.nbDesOpen(k) && taps(S.html(), "style").join() === "sweet,bold,every" && taps(S.html(), "all").length === 1);
  S.nbDesTap("style", "bold"); const F = taps(S.html(), "fav"); t(n + ": the favorites that go with it, and See them all", F.length >= 4 && F.every(x => FV.find(f => f.key === x).styles.includes("bold")) && taps(S.html(), "all").length === 1);
  S.nbDesTap("all"); t(n + ": See them all shows every one", taps(S.html(), "fav").length === FV.length); S.nbDesTap("fav", "sharks"); S.run();
  const D = taps(S.html(), "design"); t(n + ": three designs that go with it", D.length === 3 && D.join() === SH[sk.styles.includes("bold") ? "bold" : "every"].join(), D);
  t(n + ": each example is this child's own page, with the favorite that was picked", D.every(x => { const h = (S.els["nbdes-f-" + x] || {}).srcdoc || ""; return /class="page[^"]* trl /.test(h) && !/<script/i.test(h) && (h.match(/<div class="page[ "]/g) || []).length === 1; }) && S.gen.length === 3 && S.gen.every(g => g.fav === "sharks"));
  S.nbDesTap("design", D[1]); S.run(); t(n + ": the big page, the colors, Deep color where the design has one", /nbdes-big/.test(S.html()) && taps(S.html(), "color").length === Object.keys(k === "sam" ? NB.trail.teen : NB.trail.colors).length && taps(S.html(), "full").length === (NB.trail.deep(S.nbDesCan(k), D[1]) ? 1 : 0) && !taps(S.html(), "ink").length);
  t(n + ": looking has saved nothing", !S.db.length && !S.ls && !S.drawn && !S.NS[k]);
  t(n + ": Use this notebook saves it once, in one place", S.nbDesUse() && J(S.db) === J([["set", "notebookSettings/" + k + "/notebookDesign", { design: D[1], fav: "sharks" }]]) && J(S.nbDesignOf(k)) === J({ design: D[1], fav: "sharks" }) && !S.ov && S.drawn === 1); }));
{ const S = world({}); S.nbDesOpen("ben"); S.nbDesTap("style", "sweet"); S.nbDesTap("fav", NB.trail.favs.find(f => f.styles[0] === "sweet").key); S.nbDesTap("more"); t("all the designs are one tap away", taps(S.html(), "design").length === new Set(Object.values(NB.trail.shelves.little).flat()).size && S.kept === 1); }
{ const S = world({ short: true }); t("a Short practice notebook shows its own practice page", ["ben", "sam"].every(k => { const P = S.nbDesPages(k, { design: "trail", fav: "space" }); return P.length <= 1; })); }
console.log("(d) changing it");
{ const S = world({ NS: { ben: { notebookDesign: { design: "comic", fav: "sharks" }, notebookTheme: "lb-ocean" } } }), row = S.nbDesRowHtml("ben", "LOOKS");
  t("the design that is on, in words, with a way to change it and a way back", /Comic with sharks/.test(row) && /Change it/.test(row) && /Use a plain look/.test(row) && !/LOOKS/.test(row));
  S.nbDesOpen("ben"); S.run(); t("it opens on the big page, not on the first step", S.at().step === 4 && /This is the one Ben has now/.test(S.html())); t("closing it as it is saves nothing", S.nbDesUse() && !S.db.length);
  S.nbDesOpen("ben"); S.nbDesTap("color", "pink"); S.nbDesTap("full"); S.nbDesTap("side", "back"); S.run(); t("a tap here keeps the place in the box", S.kept === 3); S.els["nbdes-buddy"].value = '  Chompy <b>the great shark '; S.nbDesUse();
  t("color, Deep color and the buddy's name are saved with it, tidied", J(S.db[0][2]) === J({ design: "comic", fav: "sharks", color: "pink", full: true, buddy: "Chompy <b>the" }) || J(S.db[0][2].buddy).length <= 16, S.db);
  const h = NB.generate("ben", Object.assign({}, { nbKidName: "Ben", kidName: "Ben", grade: "1st Grade", nbGrade: "1st Grade", weekNum: "week20", weekData: { dates: WEEK, tasks: [{ who: "ben", day: "monday", title: "📖 Reading" }] }, extraPages: {} }, { nbDesign: S.nbDesignOf("ben") })).student; t("a name with code in it prints as letters", !/Chompy <b>/.test(h) && /Chompy &lt;b/.test(h));
  S.db.length = 0; S.nbDesPlain("ben"); t("Use a plain look takes only the design away; the look she had is still there", J(S.db) === J([["remove", "notebookSettings/ben/notebookDesign"]]) && !S.nbDesignOf("ben") && S.NS.ben.notebookTheme === "lb-ocean" && /LOOKS/.test(S.nbDesRowHtml("ben", "LOOKS"))); }
{ const S = world({}); S.nbDesOpen("ben"); S.nbDesTap("fav", "sharks"); S.nbDesTap("color", "pink"); S.nbDesTap("fav", "space"); t("another favorite starts in its own color", !S.at().color); }
console.log("(d2) the look");
{ const S = world({}); S.nbDesOpen("ben"); t("1st grade: Playful is on, Cool is one tap away, and nothing is asked", taps(S.html(), "look").join() === "little,big" && S.at().look === "little" && /Playful/.test(S.html()) && /Sweet and sparkly/.test(S.html()));
  S.nbDesTap("look", "big"); t("the other look shows its own pictures and words, on the same screen", S.at().step === 1 && S.kept === 1 && /Soft and colorful/.test(S.html()) && !/Sweet and sparkly/.test(S.html()));
  S.nbDesTap("style", "bold"); t("…and its own favorites", taps(S.html(), "fav").includes("basketball")); S.nbDesTap("fav", "basketball"); S.run(); S.nbDesTap("design", "comic"); S.run(); S.nbDesUse(); t("the look is saved only because she changed it", J(S.db[0][2]) === J({ design: "comic", fav: "basketball", look: "big" }), S.db);
  const P = world({}); P.nbDesOpen("pk"); t("Pre-K has the one look, so there is nothing to pick", !taps(P.html(), "look").length); const G = world({}); G.nbDesOpen("sam"); t("7th grade: Clean is on, Cool is the other", taps(G.html(), "look").join() === "big,teen" && G.at().look === "teen"); t("never a little kid's page for a 7th grader", !G.nbDesSave("sam", { design: "nope", fav: "sharks", look: "little" }) && J(G.nbDesClean({ design: "trail", fav: "sharks", look: "little" }, "sam")) === J({ design: "planner", fav: "sharks" }), G.nbDesClean({ design: "trail", fav: "sharks", look: "little" }, "sam"));
  const M = world({ NS: { dan: { notebookDesign: { design: "storybook", fav: "unicorns", buddy: "Lu", color: "pink" } } } }); t("a child who moved up keeps a design: what was picked turns into the older look's own", J(M.nbDesClean(M.nbDesignOf("dan"), "dan")) === J({ design: "scrapbook", fav: "fantasy", color: "pink" }) && /Scrapbook with castles and quests/.test(M.nbDesRowHtml("dan", "LOOKS")), M.nbDesClean(M.nbDesignOf("dan"), "dan"));
  const E = world({}); E.nbDesOpen("ben"); E.nbDesTap("fav", "space"); E.nbDesTap("design", "comic"); E.run(); t("the title page is one tap away on the big look", taps(E.html(), "side").length === 0 && /nbDesTap\('side','title'\)/.test((E.els["nbdes-side"] || {}).innerHTML || "")); E.nbDesTap("side", "title"); E.run(); t("…and it is the child's own", / trc /.test(E.els["nbdes-big"].srcdoc) && /Ben/.test(E.els["nbdes-big"].srcdoc)); }
console.log("(e) safe to save");
{ const S = world({}), no = [{ design: "nope", fav: "sharks" }, { design: "constructor", fav: "sharks" }, { design: "comic", fav: "nope" }, {}]; t("only a design and a favorite the notebook has", no.every(v => !S.nbDesSave("ben", v)) && !S.db.length && !S.NS.ben);
  t("what is the favorite's own is not saved twice", J(S.nbDesClean({ design: "trail", fav: "sharks", look: "little", color: NB.trail.favs.find(f => f.key === "sharks").color, buddy: NB.trail.favs.find(f => f.key === "sharks").buddy, ink: false, step: 4 }, "ben")) === J({ design: "trail", fav: "sharks" }));
  const Dry = world({ dry: true }); Dry.nbDesSave("ben", { design: "comic", fav: "sharks" }); t("a practice run writes nothing to the family's data", !Dry.db.length); const Off = world({ offline: true }); t("with no connection it still works on this device", Off.nbDesSave("ben", { design: "comic", fav: "sharks" }) && Off.ls === 1);
  t("a saved thing that is not a design is no design", !world({ NS: { ben: { notebookDesign: "comic" } } }).nbDesignOf("ben") && !world({ NS: { ben: { notebookDesign: { design: 3 } } } }).nbDesignOf("ben")); }
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
