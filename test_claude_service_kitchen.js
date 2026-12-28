// 🤝 CLAUDESVC, the kitchen — a family with no Claude key can read recipes, shopping lists and receipts through the shared service
//   (her words 2026-12-25: "families never need their own Claude key"; her go 2026-12-27). The door itself is test_claude_service.js.
//   Runs the REAL readers over a stubbed fetch: no key, no network, no Claude, made-up food.
//   · own key → straight to Claude, the same body with or without the service named   · no key + the service → its named job only
//   · no key, no service → the line it says today   · at the limit: one plain line, the photos stay where they are
//   · a recipe link: a site's own card still needs nobody; a page only Claude could open says to paste it, and sends nothing
//   run: node test_claude_service_kitchen.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const APP = process.env.HA_APP_DIR || __dirname, src = fs.readFileSync(path.join(APP, "index.html"), "utf8");
const fn = name => { let i = src.indexOf("\nasync function " + name + "("); if (i < 0) i = src.indexOf("\nfunction " + name + "("); if (i < 0) return ""; const one = src.indexOf("\n", i + 1), line = src.slice(i, one); return /\}\s*(\/\/.*)?$/.test(line) ? line : src.slice(i, src.indexOf("\n", src.indexOf("\n}", i) + 1)); };
const con = n => { const i = src.indexOf("\nconst " + n + "="); if (i < 0) throw new Error("no " + n); const one = src.indexOf("\n", i + 1); return /;\s*(\/\/.*)?$/.test(src.slice(i, one)) ? src.slice(i, one) : src.slice(i, src.indexOf(";\n", i) + 1); };
const a = src.indexOf("// CLAUDESVC_START"), SVC = a < 0 ? "" : src.slice(a, src.indexOf("// CLAUDESVC_END", a));
const CODE = [SVC, con("KIT_CAP_LINK_MS"), con("KIT_CAP_SLOW_MSG"), con("KIT_CAP_PROMPT"), con("KIT_CAP_MULTI_PROMPT"), con("KIT_IMP_PHOTO_MAX"), con("GR_RCPT_PROMPT"), con("GR_PL_PROMPT"), con("KIT_CAP_MAX")]
  .concat(["kitCapKey", "kitCapAsk", "kitCapParse", "kitCapRunLink", "kitCapRunText", "kitCapImages", "kitPhotoLabel", "kitCapPhotos", "kitCaptureHTML", "kitImpReadPhotos", "kitImpPhotosHTML", "grImpTidy", "grImpDraw", "grRcptOpen", "grRcptRead", "grRcptListNames", "grRcptListHint", "grPhotoListOpen", "grPlRead"].map(fn)).join("\n");
let pass = 0, fail = 0; const J = JSON.stringify, URL_ = "https://howe-academy-service.example.workers.dev";
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + J(x).slice(0, 700) : "")); } };
const RECIPE = '{"name":"Tomato soup","ingredients":["2 tomatoes"],"steps":["Simmer."],"yield":"4","tags":[],"prep":[]}';
const ANSWER = { recipe: RECIPE, recipes: "[1]", "shopping-list": '{"title":"","sections":[]}', "grocery-names": '[{"i":0,"name":"Yellow onion"},{"i":2,"name":"Basil"}]', "grocery-receipt": '{"store":"Corner","items":[]}' };
function world(o) {
  o = o || {}; const sent = [], toasts = [], els = {}; const S = k => (typeof k === "string" ? k : "");
  const c = { console: { log() {}, error() {} }, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, isNaN, parseInt, Promise, Error, TypeError, setTimeout, clearTimeout, AbortController, URL,
    window: { HA_FAMILY: { claudeService: o.url } }, firebase: { auth: () => ({ currentUser: { getIdToken: async () => "tok" } }) }, mastAIKey: o.key || "", haGetKey: () => "", hhKeyWhere: () => "Admin ▸ Settings ▸ ✨ AI key", esc: S, momHere: () => true,
    document: { getElementById: id => els[id] || null }, renderMomsPlan() {}, _kitStash() {}, mwToast: m => toasts.push(m), grGate: f => f(), grActiveStores: () => ["s1"],
    kitCap: { mode: "paste", busy: false, msg: "", photos: [], url: "" }, kitEditDraft: {}, kitCapApply(r) { c.got = r; }, kitLinkDirect: async () => o.link || null, KIT_TAGS: [], kitWhenMin: () => null,
    kitImp: { photos: [], items: [], msg: "" }, kitImpRender() {}, kitMeals: {}, kitImpParsePhotos: () => [{ name: "Soup", photoIdx: 0 }],
    _grImp: { title: "t", rows: [["yellow onions,\tdiced", "2"], ["salt", ""], ["fresh basil", "1 bunch"]].map(x => ({ p: { name: x[0], q: x[1] }, on: true, meals: [], why: "" })) }, grQtyTxt: p => p.q, grSheet() {}, grImpCount() {},
    _grRc: null, grRcptDraw() {}, grRcptSaveBad() {}, grRcptJson: t => t, grRcptLoad(d) { c.got = d; }, grData: { items: { a: { name: "Ground beef" }, b: { name: "ground beef" } } }, grVirtualRows: () => [{ name: "Milk" }], _grPl: null, grPlDraw() {}, grPlLoad(d) { c.got = d; },
    fetch: async (url, init) => { const body = JSON.parse(init.body); sent.push({ url, init, body });
      if (/anthropic/.test(url)) return { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: o.answer }], stop_reason: "end_turn" }) };
      if (o.no) return { ok: false, status: 429, json: async () => ({ error: { code: o.no, usage: { resetsAt: "2027-02-01T00:00:00.000Z" } } }) };
      return { ok: true, status: 200, json: async () => ({ text: ANSWER[url.split("/").pop()], stop: "end_turn" }) }; } };
  vm.createContext(c); vm.runInContext(CODE, c);
  const pics = n => Array.from({ length: n }, (_, i) => ({ big: "/9j/" + i, thumb: "t" + i }));
  return { c, sent, toasts, els, pics };
}
const R = {
  "a pasted recipe": { job: "recipe", sends: { text: "Tomato soup\n2 tomatoes" }, go: w => { w.els["kit-cap-text"] = { value: "Tomato soup\n2 tomatoes" }; return w.c.kitCapRunText(); }, msg: w => w.c.kitCap.msg, stays: w => /id="kit-cap-text"[^]*>Tomato soup\n2 tomatoes<\/textarea>/.test(w.c.kitCaptureHTML()) },
  "photos of one recipe": { job: "recipe", sends: { photos: ["/9j/0", "/9j/1"] }, go: w => { w.c.kitCap.photos = w.pics(2); return w.c.kitCapPhotos(); }, msg: w => w.c.kitCap.msg, stays: w => w.c.kitCap.photos.length === 2 },
  "a stack of recipe cards": { job: "recipes", sends: { photos: ["/9j/0", "/9j/1", "/9j/2"] }, go: w => { w.c.kitImp.photos = w.pics(3); return w.c.kitImpReadPhotos(); }, msg: w => w.c.kitImp.msg, stays: w => w.c.kitImp.photos.length === 3 },
  "a photo of a shopping list": { job: "shopping-list", sends: { photos: ["/9j/0"] }, go: w => { w.c._grPl = { imgs: ["/9j/0"], msg: "" }; return w.c.grPlRead(); }, msg: w => w.c._grPl.msg, stays: w => w.c._grPl.imgs.length === 1 },
  "tidy the names": { job: "grocery-names", sends: { rows: ["yellow onions, diced | 2", "salt", "fresh basil | 1 bunch"] }, go: w => w.c.grImpTidy(), msg: w => w.toasts.join(), stays: w => w.c._grImp.rows.length === 3 },
  "a grocery receipt": { job: "grocery-receipt", sends: { photos: ["/9j/0", "/9j/1"], pdfs: ["JVBERi0"], list: ["Ground beef", "Milk"] }, go: w => { w.c._grRc = { imgs: ["/9j/0", "/9j/1"], pdfs: ["JVBERi0"], msg: "" }; return w.c.grRcptRead(); }, msg: w => w.c._grRc.msg, stays: w => w.c._grRc.imgs.length === 2 },
};
if (require.main !== module) module.exports = { world, READERS: R, settle: async () => {} }; else (async () => {
  for (const [name, r] of Object.entries(R)) {
    const own = async o => { const w = world(Object.assign({ key: "sk-own", answer: ANSWER[r.job] }, o)); await r.go(w); return w; };
    const p = await own({}), k = await own({ url: URL_ });
    ok(name + ": own key → straight to Claude, the same with the service named", k.sent.length === 1 && /^https:\/\/api\.anthropic\.com/.test(k.sent[0].url) && k.sent[0].init.headers["x-api-key"] === "sk-own" && J(p.sent) === J(k.sent));
    let w = world({ url: URL_ }); await r.go(w); const q = w.sent[0] || { init: { headers: {} } };
    ok(name + ": no key + the service → " + r.job + ", its own material and nothing else", w.sent.length === 1 && q.url === URL_ + "/v1/jobs/" + r.job && J(q.body) === J(r.sends) && !q.init.headers["x-api-key"], [q.url, q.body]);
    w = world({}); await r.go(w); ok(name + ": no key, no service → nothing sent, the line it says today", !w.sent.length && /Claude key/.test(r.msg(w)), r.msg(w));
    w = world({ url: URL_, no: "limit_reached" }); await r.go(w); const m = r.msg(w);
    ok(name + ": at the limit → one plain line, and nothing is lost", m === "This month’s reading allowance is used up. It starts fresh on February 1. Typing it in always works." && (!r.stays || r.stays(w)), m);
  }
  const door = o => { const w = world(o); w.c.grRcptOpen(); w.c.grPhotoListOpen(); return [!!w.c._grRc, !!w.c._grPl, !/Needs a Claude key/.test(w.c.kitCaptureHTML()), !/Needs a Claude key/.test(w.c.kitImpPhotosHTML())]; };
  ok("the four doors open with the service", J(door({ url: URL_ })) === "[true,true,true,true]", door({ url: URL_ }));
  ok("…open with a key, and say what is missing with neither", J(door({ key: "sk-own" })) === "[true,true,true,true]" && J(door({})) === "[false,false,false,false]", door({}));
  const link = async o => { const w = world(o); w.c.kitCap.url = "https://soup.example/tomato"; w.els["kit-cap-url"] = { value: w.c.kitCap.url }; await w.c.kitCapRunLink(); return w; };
  let w = await link({ url: URL_, link: { rec: { name: "Tomato soup" } } }); ok("a link with the site's own recipe card: nobody is asked", !w.sent.length && w.c.got.name === "Tomato soup");
  w = await link({ url: URL_, link: { text: "Tomato soup" } }); ok("a link whose page text came through: the recipe job", w.sent.length === 1 && J(w.sent[0].body) === '{"text":"Tomato soup"}' && w.c.got.name === "Tomato soup", w.c.kitCap.msg);
  w = await link({ url: URL_ }); ok("a page only Claude could open: says to paste it, sends nothing, keeps the address", !w.sent.length && /can’t be read from its link\. Copy the recipe off the page/.test(w.c.kitCap.msg) && w.c.kitCap.url, w.c.kitCap.msg);
  w = await link({ key: "sk-own", answer: RECIPE, url: URL_ }); ok("…and with a family's own key Claude still opens it", w.sent.length === 1 && w.sent[0].body.tools[0].name === "web_fetch");
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- " + (e.stack || e)); process.exit(1); });
