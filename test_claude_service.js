// 🤝 CLAUDESVC — the shared Claude service, app side: a family with no Claude key can still use the school readers
//   (her words 2026-12-25: "a small service I own that the Howe Academy app calls, so families never need their own Claude key";
//   her go 2026-12-27). Runs the REAL blocks over a stubbed fetch: no key, no network, no Claude, a made-up family.
//   · OFF unless the family file names the service: no key → every reader says what it says today, and nothing is sent
//   · a family's OWN key always wins: same address, same headers, same body as before, and the service is never called
//   · no key + the service + signed in → each reader asks for its named job, with its photos / PDFs / text and nothing else
//   · the same answer draws the same rows either way
//   · every "no" from the service is one plain line in that box, nothing is lost, and typing or pasting still works
//   · the sign-in ran out → once more with a fresh one, then a plain line; it never loops
//   run: node test_claude_service.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const APP = process.env.HA_APP_DIR || __dirname;   // another copy of the app, to compare the two
const src = fs.readFileSync(path.join(APP, "index.html"), "utf8"), lib = fs.readFileSync(path.join(APP, "library.js"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
const fnIn = (s, name) => { let i = s.indexOf("\nasync function " + name + "("); if (i < 0) i = s.indexOf("\nfunction " + name + "("); if (i < 0) throw new Error("no " + name); const j = s.indexOf("\n}", i), one = s.indexOf("\n", i + 1);
  const line = s.slice(i, one); return /\}\s*(\/\/.*)?$/.test(line) ? line : s.slice(i, j + 2); };
const fn = n => fnIn(src, n), con = n => { const i = src.indexOf("\nconst " + n + "="); if (i < 0) throw new Error("no " + n); return src.slice(i, /;\s*(\/\/.*)?$/.test(src.slice(i, src.indexOf("\n", i + 1))) ? src.indexOf("\n", i + 1) : src.indexOf(";\n", i) + 1); };
const BLOCKS = ["UNITBUILD", "CARDSPLIT", "CHECKFIX", "PDFCARDS", "PHOTOCARDS", "SHEETCARDS", "DOCXCARDS", "PICFOLDER", "DRAFTMEAN"].map(b => cut("// " + b + "_START", "// " + b + "_END")).join("\n");
const SVC = cut("// CLAUDESVC_START", "// CLAUDESVC_END");
const CODE = [SVC, con("KIT_CAP_SLOW_MSG").replace(/\/\/.*$/, ""), fn("kitCapKey"), fn("kitCapAsk"), BLOCKS, fn("unitBatchAdd"), fn("unitBatchClose"), fn("unitBatchSave"),
  fn("lrCapKey"), con("LR_CAP_PROMPT"), fn("lrCapAddPhotos"), fn("lrCapRunText"), fn("coopScanSchedule"), fn("cbScanBook"), fn("renderAIKeyCard"), fnIn(lib, "lbSvc"), fnIn(lib, "lbScanRead")].join("\n");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = JSON.stringify, URL_ = "https://howe-academy-service.example.workers.dev";
const settle = async n => { for (let i = 0; i < (n || 12); i++) await new Promise(r => setTimeout(r, 0)); };
const CARDS = '{"items":[{"front":"Dorsal fin","back":"The fin on top."},{"front":"Gill","back":"What a fish breathes with."}]}';
const ANSWER = { "read-cards": CARDS, "read-books": '{"items":["Frog and Toad"]}', "read-links": '{"items":[]}', "read-activities": '{"items":["Draw a fish"]}', "cards-from-text": CARDS, "card-meanings": '{"items":[{"front":"Dorsal Fin","back":"The fin on top."}]}',
  "book-lessons": '{"lessons":["Lesson 1: Nouns (p.1)","Lesson 2: Verbs (p.4)"]}', "book-units": '{"units":[{"label":"Ch.1 L1","startPage":3,"endPage":9,"estMinutes":20}]}',
  "class-dates": '{"dates":["2027-01-07","2027-01-14"],"start":"9:00 AM"}', "materials-list": '{"items":[{"item":"Clay"}]}' };
const NO = { limit_reached: [429, { spentUsd: 3, limitUsd: 3, resetsAt: "2027-02-01T00:00:00.000Z" }], paused: [503], busy: [429], unreadable: [422], too_large: [413], not_allowed: [403], not_configured: [503], unauthorized: [401], claude_unreachable: [502], claude_error: [502] };

// o.key: the family's own key · o.url: what the family file says · o.signedIn · o.no: the service answers this "no" (o.noTimes: only that many times)
function world(o) {
  o = o || {}; const els = {}, sent = [], writes = [], toks = []; let nos = 0;
  const el = id => els[id] || (els[id] = { id, value: "", innerHTML: "", textContent: "", disabled: false, style: {}, remove() { delete els[id]; } });
  const user = { getIdToken: async fresh => { toks.push(!!fresh); return fresh ? "tok-fresh" : "tok"; } };
  const ctx = { console: { log() {}, warn() {}, error() {} }, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN, isFinite, Promise, Error, TypeError, Uint8Array, Infinity, setTimeout, clearTimeout, AbortController,
    ROSTER: ["ava", "ben"], window: { HA_FAMILY: { familyId: "testerson", familyName: "Testerson Academy", claudeService: o.url } }, firebase: { auth: () => ({ currentUser: o.signedIn === false ? null : user }) },
    unitStudies: { u1: { id: "u1", title: "Ava’s Fish of the Testerson Pond", ages: "Ages 5-12", enrolled: { ava: true }, decks: [{ key: "Fish", mode: "flip", introCap: 3, cards: [] }] } },
    masteryData: { ava: [] }, _dryRun: () => false, cap: s => s, mastDefKeyOk: () => true, alert() {}, momHere: () => true, esc: s => String(s), haKeys: m => m, HA_LS: { setItem() {}, getItem() { return "Mom"; } }, renderUnits() {}, renderAll() {}, lrSafeUrl: u => u,
    mastAIKey: o.key || "", haGetKey: () => "", hhKeyWhere: () => "Admin ▸ Settings ▸ ✨ AI key", _cbShrinkImage: async f => "/9j/" + f.name, FileReader: function () { this.readAsDataURL = f => { this.result = "data:application/pdf;base64,JVBERi" + f.name.replace(/\W/g, ""); this.onload(); }; }, nbLoadPdfJs: () => Promise.reject(new Error("no")),
    _todayStr: () => "2026-12-28", _coop24: () => "09:00", coopForm: { mode: "timed", dates: [], start: "", end: "" }, coopScanStatus: "", cbScanStatus: "", cbForm: {}, cbPreviewRes: null, cbKid: "ava", cbSubjKey: "math",
    currData: { subjects: { ava: { math: { lessonSeq: ["5B Ch.1 L1", "5B Ch.1 L2"] } } } }, lbBooks: [{ id: "b1", title: "First\nLanguage Lessons" }], lbScans: {}, lbScanMsg: {}, lbDraw() {},
    lrCapState: { mode: "text", msg: "" }, lrCapRerender() {}, lrCapParse: t => JSON.parse(t).items, lrCapApply(items) { ctx.lrCapState.got = items; },
    fetch: async (url, init) => { const body = JSON.parse(init.body); sent.push({ url, init, body });
      if (/^https:\/\/api\.anthropic\.com/.test(url)) { const t = body.messages[0].content.map(b => b.text || "").join("\n"); const k = Object.keys(ANSWER).find(j => ({ "read-cards": /"front"[\s\S]*Pasted|cards/i, "class-dates": /co-op or class schedule/, "book-units": /teaching units/, "book-lessons": /table of contents of a homeschool book/, "materials-list": /materials list/, "card-meanings": /making drill cards/ }[j] || /$^/).test(t) && (j !== "read-cards" || !/co-op|teaching units|table of contents|materials list|making drill/.test(t)));
        return { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: ANSWER[k] }], stop_reason: o.stop || "end_turn" }) }; }
      if (o.no === "network") throw new TypeError("Failed to fetch");
      if (o.no === "html") return { ok: false, status: 502, json: async () => { throw new SyntaxError("<"); } };
      if (o.no && nos++ < (o.noTimes || 99)) { const n = NO[o.no] || [500]; return { ok: false, status: n[0], json: async () => ({ error: { code: o.no, message: "x", usage: n[1] } }) }; }
      return { ok: true, status: 200, json: async () => ({ text: ANSWER[url.split("/").pop()], stop: o.stop || "end_turn", usage: {} }) }; },
    navigator: { onLine: true }, URL: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
    db: { ref: p => ({ transaction: f => { writes.push([p, f(null)]); return { then() {} }; }, update: v => writes.push([p, v]), set: async v => { writes.push([p, v]); } }) },
    document: { getElementById: id => els[id] || null, createElement: () => { const x = { style: {}, remove() { if (els[x.id] === x) delete els[x.id]; } }; return x; }, body: { appendChild: x => { els[x.id] = x; } } } };
  vm.createContext(ctx);
  vm.runInContext(CODE + "\nlet unitBatch=null;Object.defineProperty(this,'cardSheet',{get:()=>cardSheet});Object.defineProperty(this,'ubForm',{get:()=>ubForm,set:v=>{ubForm=v;}});", ctx);
  const pics = n => ({ files: Array.from({ length: n || 1 }, (_, i) => ({ name: "p" + i, type: "image/jpeg", size: 9 })), value: "x" }), pdf = { files: [{ name: "scan.pdf", type: "application/pdf", size: 9 }], value: "x" };
  const builder = () => { ctx.ubForm = { days: [{ t: "", cards: [], books: [], videos: [], acts: [] }], sources: [], open: 0, msg: "" }; return ctx.ubForm; };
  const sheet = text => { ctx.unitBatchAdd("u1", "Fish"); ["unit-batch-txt", "card-sheet-prev", "card-sheet-go", "unit-batch-msg", "card-sheet-file", "pic-folder-panel"].forEach(el); el("unit-batch-txt").value = text || ""; if (text) ctx.cardSheetInput(text); return ctx.cardSheet; };
  return { c: ctx, sent, writes, toks, els, el, pics, pdf, builder, sheet, svc: () => sent.filter(x => x.url.startsWith(URL_)), own: () => sent.filter(x => /anthropic/.test(x.url)) };
}
// each reader: how it is started, the job it asks for, what may be sent, and where its line shows
const READERS = {
  "the Builder's 📸 on Cards": { job: "read-cards", sends: { photos: ["/9j/p0", "/9j/p1"] }, go: async w => { w.builder(); await w.c.ubPhoto(0, "cards", w.pics(2)); }, msg: w => w.c.ubForm.msg, got: w => w.c.ubForm.days[0].cards.length },
  "the Builder's 📸 on Books": { job: "read-books", sends: { photos: ["/9j/p0"] }, go: async w => { w.builder(); await w.c.ubPhoto(0, "books", w.pics(1)); }, msg: w => w.c.ubForm.msg, got: null },
  "the Builder's 📸 on Activities": { job: "read-activities", sends: { photos: ["/9j/p0"] }, go: async w => { w.builder(); await w.c.ubPhoto(0, "acts", w.pics(1)); }, msg: w => w.c.ubForm.msg, got: null },
  "＋ Add cards' 📸 Photo": { job: "read-cards", sends: { photos: ["/9j/p0"] }, go: async w => { w.sheet(""); await w.c.cardSheetPhoto(w.pics(1)); }, msg: w => (w.c.cardSheet.file || {}).msg || "", got: null },
  "a co-op schedule": { job: "class-dates", sends: { photos: ["/9j/p0"], today: "2026-12-28" }, go: w => w.c.coopScanSchedule(w.pics(1)), msg: w => w.c.coopScanStatus, got: w => w.c.coopForm.dates.length },
  "a workbook's pages": { job: "book-units", sends: { photos: ["/9j/p0"], samples: ["5B Ch.1 L1", "5B Ch.1 L2"] }, go: w => w.c.cbScanBook(w.pics(1)), msg: w => w.c.cbScanStatus, got: w => (w.c.cbForm.units || []).length },
  "a library book's contents": { job: "book-lessons", sends: { photos: ["/9j/AA"], title: "First Language Lessons" }, go: async w => { try { await w.c.lbScanRead("b1", ["/9j/AA"], () => {}); } catch (e) { w.lbErr = e.message; } }, msg: w => w.lbErr || "", got: w => ((w.c.lbScans.b1 || {}).lessons || []).length },
  "a materials list, photo": { job: "materials-list", sends: { photos: ["/9j/p0"] }, go: w => w.c.lrCapAddPhotos(w.pics(1)), msg: w => w.c.lrCapState.msg, got: w => (w.c.lrCapState.got || []).length },
  "a materials list, pasted": { job: "materials-list", sends: { text: "clay\nglue" }, go: w => { w.el("lr-cap-text").value = "clay\nglue"; return w.c.lrCapRunText(); }, msg: w => w.c.lrCapState.msg, got: w => (w.c.lrCapState.got || []).length, kept: w => w.c.lrCapState.text === "clay\nglue" },
};

if (require.main !== module) module.exports = { world, READERS, settle }; else (async () => {
  console.log("1. where it can run");
  const on = o => { const w = world(o); return w.c.haSvcOn ? w.c.haSvcOn("read-cards") : null; };
  ok("off with no address in the family file", world({}).c.haSvcOn("read-cards") === false);
  ok("on with an address, a sign-in and no key", on({ url: URL_ }) === true && on({ url: URL_ + "/" }) === true);
  ok("off when the family has its own key", on({ url: URL_, key: "sk-own" }) === false);
  ok("off when nobody is signed in on this device", on({ url: URL_, signedIn: false }) === false);
  ok("only a plain https address counts", ["http://x.workers.dev", "x.workers.dev", "https://x.workers.dev/other", "javascript:1", "https://a b.dev", 7, null].every(u => on({ url: u }) === false));
  ok("only the named jobs can go", ["story", "sprint", "read-cards "].every(j => world({ url: URL_ }).c.haSvcOn(j) === false));
  ok("no family file names a service yet (this ships switched off)", !/claudeService\s*:/.test(fs.readFileSync(path.join(__dirname, "family-config.js"), "utf8")));

  console.log("2. each reader, three ways");
  for (const [name, R] of Object.entries(READERS)) {
    let w = world({}); await R.go(w); await settle();
    ok(name + ": no key, no service → nothing sent, the same line as today", w.sent.length === 0 && /key/i.test(R.msg(w)), [w.sent.length, R.msg(w)]);
    const plain = world({ key: "sk-own" }); await R.go(plain); await settle();
    w = world({ key: "sk-own", url: URL_ }); await R.go(w); await settle();
    ok(name + ": own key → straight to Claude with it, byte for byte the same with the service named", w.svc().length === 0 && w.own().length === 1 && w.own()[0].init.headers["x-api-key"] === "sk-own" && J(w.sent.map(x => [x.url, x.init.headers, x.body])) === J(plain.sent.map(x => [x.url, x.init.headers, x.body])), w.sent.map(x => x.url));
    const s = world({ url: URL_ }); await R.go(s); await settle();
    const q = s.svc()[0] || { init: { headers: {} } };
    ok(name + ": no key + the service → " + R.job + ", its own material and nothing else", s.sent.length === 1 && q.url === URL_ + "/v1/jobs/" + R.job && J(q.body) === J(R.sends) && q.init.headers.authorization === "Bearer tok" && !q.init.headers["x-api-key"], [q.url, q.body]);
    if (R.got) ok(name + ": the same answer fills in the same rows", R.got(s) > 0 && R.got(s) === R.got(w), [R.got(s), R.got(w)]);
    ok(name + ": no child's or family's name goes", !/ava|ben|testerson/i.test(J(q.body)));
  }

  console.log("3. ✨ Draft meanings and ✨ Make cards from this text");
  for (const own of [true, false]) {
    const w = world(own ? { key: "sk-own", url: URL_ } : { url: URL_ }), S = w.sheet("Dorsal Fin\nCaudal Fin"); await w.c.draftMeanGo(); await settle();
    const b = (w.sent[0] || {}).body || {};
    if (own) ok("own key: one request to Claude, the named model", w.sent.length === 1 && w.own().length === 1 && b.model === "claude-sonnet-5-5");
    else ok("the service: names, a scrubbed title and deck, an age; no family or child name", w.svc().length === 1 && /card-meanings$/.test(w.sent[0].url) && J(Object.keys(b).sort()) === J(["age", "names", "title", "topic"]) && J(b.names) === J(["Dorsal Fin", "Caudal Fin"]) && b.age === "5–12" && !/ava|testerson/i.test(J(b)), b);
    ok((own ? "own key" : "service") + ": the meaning lands on its row, waiting for her ✓", /The fin on top/.test(J(w.c.cardSheet)), w.c.cardSheet && w.c.cardSheet.dm);
  }

  for (const own of [true, false]) { const w = world(own ? { key: "sk-own" } : { url: URL_ }), text = "The guppy is a tiny fish that lives in warm water and has babies that swim right away. Neon tetras swim together in big groups and their stripe shines blue under the light."; w.sheet(text); await w.c.draftMeanProse(); await settle();
    const b = (w.sent[0] || {}).body || {}; ok((own ? "own key" : "service") + ": a paragraph → cards, the text and nothing else", w.sent.length === 1 && (own ? b.model === "claude-sonnet-5-5" : /\/cards-from-text$/.test(w.sent[0].url) && J(b) === J({ text })) && /Dorsal fin/.test(J(w.c.cardSheet)), b); }

  console.log("4. what she reads when the answer is no");
  const want = { limit_reached: /^This month’s reading allowance is used up\. It starts fresh on February 1\. Typing (it in|or pasting) always works\./, paused: /paused for now\. It isn’t your file\. Typing (it in|or pasting) always works\./, busy: /Try again in a minute/, unreadable: /clearer photo/, too_large: /fewer photos/,
    not_allowed: /isn’t turned on for your family yet/, not_configured: /isn’t turned on for your family yet/, unauthorized: /isn’t turned on for your family yet/, claude_unreachable: /can’t be reached just now/, claude_error: /can’t be reached just now/, network: /can’t be reached just now/, html: /can’t be reached just now/ };
  for (const [code, re] of Object.entries(want)) {
    const bad = [];
    for (const [name, R] of Object.entries(READERS)) { const w = world({ url: URL_, no: code }); await R.go(w); await settle(); const m = R.msg(w).replace(/^❌ /, ""); if (!re.test(m) || (/or pasting always/.test(m) && !/^read-/.test(R.job)) || /undefined|\[object|\b(429|403|50\d)\b|key/i.test(m) || w.writes.length || (R.kept && !R.kept(w)) || w.sent.length !== (code === "unauthorized" ? 2 : 1)) bad.push([name, m, w.sent.length]); }
    ok(code + ": the same plain line in all " + Object.keys(READERS).length + " readers, no code, nothing saved, nothing lost, no retry loop", !bad.length, bad);
  }
  { const w = world({ url: URL_, no: "limit_reached" }), S = w.sheet("Dorsal Fin\nCaudal Fin"); await w.c.draftMeanGo(); await settle(); const t = J(w.c.cardSheet) + J(vm.runInContext("draftMean", w.c));
    ok("Draft meanings at the limit: the line shows, her names stay", /allowance is used up/.test(t) && /Caudal Fin/.test(J(w.c.cardSheet)), t.slice(0, 500)); }
  { const w = world({ url: URL_, no: "limit_reached" }); w.builder(); const text = "cat - gato\ndog - perro"; await w.c.ubAsk(0, "cards", [{ type: "text", text: "Pasted text:\n" + text }], { kind: "pasted", text }); await settle();
    ok("pasted cards at the limit: the app splits them itself, and says so", w.c.ubForm.days[0].cards.length === 2 && /allowance is used up.*split it line by line/.test(w.c.ubForm.msg) && J(w.sent[0].body) === J({ text }), [w.c.ubForm.msg, w.c.ubForm.days[0].cards.length]); }

  console.log("5. the sign-in");
  { const w = world({ url: URL_, no: "unauthorized", noTimes: 1 }); await READERS["a co-op schedule"].go(w); ok("ran out: once more with a fresh one, and it works", J(w.toks) === "[false,true]" && w.sent[1].init.headers.authorization === "Bearer tok-fresh" && w.c.coopForm.dates.length === 2); }

  console.log("6. files, refusals, cut-off answers, Settings");
  { const w = world({ url: URL_ }); w.sheet(""); await w.c.cardSheetAsk(w.c.cardSheet, [], w.pdf.files, "the PDF"); ok("a scanned PDF goes as a PDF", w.sent.length === 1 && J(w.sent[0].body) === J({ pdfs: ["JVBERiscanpdf"] }), w.sent.map(x => x.body)); }
  for (const stop of ["refusal", "max_tokens"]) { const a = world({ url: URL_, stop }), b = world({ key: "sk-own", stop }); for (const w of [a, b]) { w.sheet(""); await w.c.cardSheetAsk(w.c.cardSheet, w.pics(1).files, [], "the photo"); } const m = w => (w.c.cardSheet.file || {}).msg; ok("Claude's " + stop + " reads the same either way", m(a) === m(b), [m(a), m(b)]); }
  { const has = o => /data-svc-on/.test(world(o).c.renderAIKeyCard()); ok("Settings says no key is needed, only where the service is on", has({ url: URL_ }) && !has({}) && !has({ url: URL_, key: "sk-ant-own1" })); }
  ok("a pasted materials list is drawn back in its box after a failed read", /id="lr-cap-text"[^\n]*'\+esc\(C\.text\|\|""\)\+'<\/textarea>/.test(src));
  ok("the block touches no database and logs nothing", !/db\.ref|console\.|HA_LS|localStorage/.test(SVC));
  ok("the readers that are about a child have no job", ["mastGetGenerated", "sprintGenerate", "laSprintGenerate", "haGenerateStory"].every(n => !/haSvc/.test(fn(n))));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- " + (e.stack || e)); process.exit(1); });
