// 🌱 GARDENMONEY — the checker for Garden ▸ 💰 Money (gardenmoney.js; PLAN_garden_2026-12-01.md §1 "Receipt reader" and "Budget
// page", §4.1, §4.10, §4.13, §4.14; plan step 6). First the file alone, with a made-up page; then the real page — garden.js's
// GARDENMONEYHOOK and this file in a sandbox with a stub database. Made-up data and a fake Claude — no network, no real database:
//   · the gift tracker's sums: the text of num / rcShares / rcDiscShares / rcTaxShares / firstJson is the same as gifts.js's
//     (so the two can't drift), and tax and discount shares add up to the cent;
//   · the kinds: the brief's twelve, in order, plain words; "Other / not garden" is never counted;
//   · the records: putOk / recOk / budOk / photosOk accept what the form makes and refuse everything else (not Mom or Dad, a
//     budget from Dad, a bad id, an unknown kind or field, a share that doesn't add up, a bad photo);
//   · the form: fromForm, loadAnswer (Claude's answer → lines, "3 @ $X" fixed the gift reader's way, what she typed wins);
//   · reading: the request carries only the photos and the prompt, to the family key; every failure says so plainly;
//   · the numbers: spent this year by kind against the budget, the Overview card's numbers and HTML;
//   · the screen: nothing is written before Save; one whole record per write; Change and Remove with ↩ Undo (photos too);
//     a kid's device (no Mom or Dad) writes nothing; Dad keeps receipts but not the budget; escaped names, plain words;
//   · the page (GARDENMONEYHOOK 2026-12-03): a receipt = one record (+ one photo record only when she ticks Keep); nothing before
//     Save; Change and Remove with ↩ Undo (photo restored); the budget = one record, Mom only; totals never stored; ESA untouched;
//     Dad adds receipts; a kid's device reads and writes nothing; a dry run writes nothing and never calls the reader; the file is
//     not loaded on the other tabs or for the NOW line; the Overview card's numbers with and without a budget;
//   · the file: one marked block, gdm names only, no timers / storage / database / ESA; wired in only through garden.js.
//   run: node test_garden_money.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenmoney.js"), RAW = fs.readFileSync(FILE, "utf8");
const GIFTS = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const M = require(FILE), T = M._test, H = M.handlers;
const J = x => JSON.stringify(x);
const TS = 1767000000000;   // a made-up ts

// ── a function's source text, from "function name(" to its closing brace (top-level braces counted) ──
function fnText(src, name) {
  const i = src.indexOf("function " + name + "("); if (i < 0) return null;
  let d = 0, s = false, q = "", started = false;
  for (let j = src.indexOf("{", i); j < src.length; j++) {
    const c = src[j];
    if (s) { if (c === "\\") { j++; continue; } if (c === q) s = false; continue; }
    if (c === "/" && src[j + 1] === "/") { j = src.indexOf("\n", j); if (j < 0) return null; continue; }   // a // comment
    if (c === '"' || c === "'" || c === "`") { s = true; q = c; continue; }
    if (c === "{") { d++; started = true; } else if (c === "}") { d--; if (started && d === 0) return src.slice(i, j + 1); }
  }
  return null;
}

console.log("\n── the gift tracker's sums, word for word ──");
["num", "rcShares", "rcDiscShares", "rcTaxShares", "firstJson"].forEach(n => {
  const a = fnText(GIFTS, n), b = fnText(RAW, n);
  ok(n + " is the same text as in gifts.js (no second version that can drift)", !!a && a === b, [a && a.slice(0, 80), b && b.slice(0, 80)]);
});
{
  // run gifts.js's own copies too, in a sandbox, and compare on the same rows
  const box = {}; const s = ["num", "rcShares", "rcDiscShares", "rcTaxShares"].map(n => fnText(GIFTS, n)).join("\n") + "\nthis.G={num,rcDiscShares,rcTaxShares};";
  vm.runInNewContext(s, box);
  const rows = [{ p: "17.99" }, { p: "4.49" }, { p: "92.97", taxed: true }, { p: "0.99", taxed: false }, { p: "12" }];
  ok("same answers as gifts.js's own functions on the same receipt", J(box.G.rcTaxShares(rows, "7.13", "10.5")) === J(T.rcTaxShares(rows, "7.13", "10.5")) && J(box.G.rcDiscShares(rows, "10.5")) === J(T.rcDiscShares(rows, "10.5")));
}
{
  const rows = [{ p: 3.49 }, { p: 3.49 }, { p: 3.49 }, { p: 12.99 }, { p: 0 }];
  const D = T.rcDiscShares(rows, 5), X = T.rcTaxShares(rows, 1.62, 5);
  const sum = a => Math.round(a.reduce((x, y) => x + y, 0) * 100);
  ok("a $5.00 discount over four priced lines adds up to exactly 500 cents; a $0 line gets none", sum(D) === 500 && D[4] === 0, D);
  ok("$1.62 tax shared after the discount adds up to exactly 162 cents", sum(X) === 162 && X[4] === 0, X);
  const W = [{ p: 92.97 }, { p: 15.99 }], dw = T.rcDiscShares(W, 90.46);
  ok("the gift tracker's big-discount case still shares to the cent", sum(dw) === 9046, dw);
  const nt = [{ p: 10, taxed: true }, { p: 10, taxed: false }];
  ok("a line marked not taxed gets no tax", J(T.rcTaxShares(nt, 0.7, 0)) === J([0.7, 0]));
}

console.log("\n── the kinds ──");
const BRIEF = ["Seeds", "Plants", "Soil and compost", "Mulch", "Fertilizer", "Pest control", "Tools", "Watering", "Pots and trays", "Structures (beds, greenhouse, fence)", "Trees and shrubs", "Other / not garden"];
ok("the brief's twelve kinds, in its order", M.CATS.length === 12 && M.CATS.every((c, i) => c.t === BRIEF[i]) && M.CATS.every(c => /^[a-z]+$/.test(c.k) && c.em), M.CATS.map(c => c.t));
ok("the not-counted kind is 'other'", M.NOT_COUNTED === "other" && M.CATS[11].k === "other");
ok("the prompt names every kind's key for Claude", M.CATS.every(c => M.RC_PROMPT.indexOf(c.k + " = ") >= 0));

console.log("\n── the record and its checks ──");
const can = { can: true, isMom: true }, dad = { can: true, isMom: false }, kid = { can: false, isMom: false };
const R1 = { store: "Green Thumb Supply", iso: "2027-03-14", total: 27.27, tax: 1.32, discount: 2, lines: [
  { t: "Tomato seed", p: 3.49, cat: "seeds", crop: "tomato", disc: 0.25, tax: 0.18 },
  { t: "Potting mix", p: 24.29, cat: "soil", space: "s-bed1aa", disc: 1.75, tax: 1.14 },
  { t: "Gum", p: 0.99, cat: "other" }], photoCount: 0, ts: TS };
const P = (rid, rec, c) => M.putOk(["garden", "money", "receipts", rid], rec, c);
ok("a good receipt passes for Mom and for Dad", P("r-abc123", R1, can) && P("r-abc123", R1, dad));
ok("…and is refused on a device with no Mom or Dad", !P("r-abc123", R1, kid));
ok("remove (null) passes for Mom or Dad, never for a kid", P("r-abc123", null, dad) && !P("r-abc123", null, kid));
ok("a bad id is refused (capitals, no r-, too short, a slash)", !P("R-abc123", R1, can) && !P("abc123", R1, can) && !P("r-ab", R1, can) && !M.putOk(["garden", "money", "receipts", "r-abc123", "x"], R1, can));
ok("only garden/money/receipts and garden/money/budget are allowed", !M.putOk(["garden", "money", "prices", "tomato"], { p: 1 }, can) && !M.putOk(["esa", "money", "receipts", "r-abc123"], R1, can) && !M.putOk(["garden", "picks", "receipts", "r-abc123"], R1, can));
const bad = (n, f) => { const r = JSON.parse(J(R1)); f(r); ok("refused: " + n, !M.recOk(r, can)); };
bad("an unknown field", r => { r.who = "Mom"; });
bad("an unknown kind on a line", r => { r.lines[0].cat = "snacks"; });
bad("a line with no name", r => { r.lines[0].t = " "; });
bad("a negative price", r => { r.lines[2].p = -1; });
bad("a price with a fraction of a cent", r => { r.lines[2].p = 0.995; });
bad("a line field that isn't ours", r => { r.lines[1].qty = 2; });
bad("tax shares that don't add up to the receipt's tax", r => { r.lines[0].tax = 0.19; });
bad("a discount share on a receipt with no discount", r => { delete r.discount; });
bad("a bad space id", r => { r.lines[1].space = "bed 1"; });
bad("a bad crop id", r => { r.lines[0].crop = "Tomato!"; });
bad("a bad date", r => { r.iso = "2027-13-40"; });
bad("no lines", r => { r.lines = []; });
bad("photoCount over six", r => { r.photoCount = 7; });
bad("a store name over 60 letters", r => { r.store = "x".repeat(61); });
ok("a space or crop check from the page is used when given (function or map)", M.recOk(R1, { spaces: id => id === "s-bed1aa", crops: { tomato: 1 } }) && !M.recOk(R1, { spaces: {}, crops: { tomato: 1 } }));
const B = (y, v, c) => M.putOk(["garden", "money", "budget", y], v, c);
ok("a budget: Mom only (setting up the plan), a sane year", B("2027", { total: 400, cats: { seeds: 60 } }, can) && !B("2027", { total: 400 }, dad) && !B("2027", { total: 400 }, kid) && !B("27", { total: 400 }, can) && !B("1999", { total: 400 }, can));
ok("a budget: no 'other' line, no zero, no unknown field, not empty; null clears it", !M.budOk({ cats: { other: 5 } }) && !M.budOk({ total: 0 }) && !M.budOk({ total: 5, by: "x" }) && !M.budOk({}) && !M.budOk({ cats: {} }) && B("2027", null, can) && M.budOk({ cats: { tools: 25.5 } }));
ok("photos: data URLs only, 1–6, the right id; null removes", M.photosOk("r-abc123", ["data:image/jpeg;base64,AAAA"]) && M.photosOk("r-abc123", null) && !M.photosOk("r-abc123", []) && !M.photosOk("r-abc123", ["https://x.example/p.jpg"]) && !M.photosOk("x", ["data:image/jpeg;base64,AAAA"]) && !M.photosOk("r-abc123", Array(7).fill("data:image/jpeg;base64,AAAA")));

console.log("\n── the form → one record ──");
{
  const f = T.newForm(true);
  f.store = "  Green Thumb Supply "; f.iso = "2027-03-14"; f.total = "27.27"; f.tax = "1.32"; f.discount = "2";
  f.rows = [Object.assign(T.blankRow(), { t: "Tomato seed", p: "3.49", cat: "seeds", crop: "tomato" }), Object.assign(T.blankRow(), { t: "Potting mix", p: "$24.29", cat: "soil", space: "s-bed1aa" }), Object.assign(T.blankRow(), { t: "Gum", p: "0.99", cat: "other" }), T.blankRow()];
  const r = M.fromForm(f, { now: TS, ctx: { spaces: { "s-bed1aa": 1 }, crops: { tomato: 1 } } });
  ok("fromForm makes the record (trimmed store, empty line dropped, tags kept)", r.rec && r.rec.store === "Green Thumb Supply" && r.rec.lines.length === 3 && r.rec.lines[0].crop === "tomato" && r.rec.lines[1].space === "s-bed1aa" && r.rec.ts === TS, r);
  ok("…its tax and discount shares add up to the cent, and it passes putOk", r.rec && Math.round(r.rec.lines.reduce((a, l) => a + (l.tax || 0), 0) * 100) === 132 && Math.round(r.rec.lines.reduce((a, l) => a + (l.disc || 0), 0) * 100) === 200 && P("r-abc123", r.rec, can), r.rec && r.rec.lines);
  const e = o => { const g = JSON.parse(J(f)); o(g); return M.fromForm(g, { now: TS }).err || ""; };
  ok("a line with no kind is not saved: 'Pick what kind each line is'", /Pick what kind/.test(e(g => { g.rows[0].cat = ""; })));
  ok("a line with no price is not saved", /needs its price/.test(e(g => { g.rows[0].p = ""; })));
  ok("a line with no name is not saved", /needs a name/.test(e(g => { g.rows[0].t = ""; })));
  ok("no lines at all is not saved", /at least one line/.test(e(g => { g.rows = [T.blankRow()]; })));
  ok("a discount bigger than the lines is not saved", /more than the lines/.test(e(g => { g.discount = "500"; })));
  ok("a space that isn't one of the family's is not saved", /doesn't look right/.test(M.fromForm(f, { now: TS, ctx: { spaces: {}, crops: { tomato: 1 } } }).err || ""));
  ok("budFromForm: empty boxes are no budget; all empty clears (null)", J(M.budFromForm({ total: "", cats: { seeds: "60", tools: "" } }).val) === J({ cats: { seeds: 60 } }) && M.budFromForm({ total: "", cats: {} }).val === null && /total/.test(M.budFromForm({ total: "lots", cats: {} }).err));
}

console.log("\n── Claude's answer → the lines ──");
{
  const f = T.newForm(false); f.started = f.iso = "2027-03-20"; f.store = "Typed by her";
  M.loadAnswer(f, { store: "Big Box", date: "2027-03-14", total: 21.36, subtotal: 20.97, tax: 1.39, discount: null, lines: [
    { text: "TOM PLANT 4IN", name: "Tomato plant", qty: 3, price: 4.99, taxed: true, cat: "plants" },
    { text: "MULCH BAG", name: "Mulch", qty: 1, price: 5.99, taxed: true, cat: "mulch" },
    { text: "SODA", name: "Soda", qty: 1, price: 0, taxed: false, cat: "snacks" }] });
  ok("what she typed wins (store); the printed date beats the sheet's starting day", f.store === "Typed by her" && f.iso === "2027-03-14");
  ok("'3 @ $4.99' read as the line is fixed to 3 × $4.99 (the gift reader's rule)", f.rows[0].p === "14.97" && /×3$/.test(f.rows[0].t), f.rows[0]);
  ok("Claude's kind is filled in and marked ✨ guess; an unknown kind is left for her to pick", f.rows[0].cat === "plants" && f.rows[0].guess === true && f.rows[2].cat === "" && !f.rows[2].guess);
  ok("tax read; no discount", f.tax === "1.39" && f.discount === "");
  H.gdmRow; // (used below)
}

console.log("\n── reading (a fake Claude: no network) ──");
(async () => {
  {
    const f = T.newForm(false);
    ok("no key: says where the key goes, sends nothing", /Claude key/.test(await M.read(f, "", () => { throw new Error("sent"); })));
    ok("no photo: asks for one, sends nothing", /Add a photo/.test(await M.read(f, "k", () => { throw new Error("sent"); })));
    f.files = [{ url: "data:image/jpeg;base64,QUJD", pdf: false }, { url: "data:application/pdf;base64,UERG", pdf: true }];
    let seen = null;
    const fake = async (url, opt) => { seen = { url, opt }; return { ok: true, json: async () => ({ content: [{ type: "text", text: 'Here: {"store":"Seed Co","date":"2027-02-02","total":7.5,"lines":[{"name":"Pea seed","qty":1,"price":7.5,"cat":"seeds"}]} done' }] }), text: async () => "" }; };
    const m = await M.read(f, "fam-key", fake);
    const body = JSON.parse(seen.opt.body), kinds = body.messages[0].content.map(c => c.type);
    ok("it goes only to Claude, with the family key", seen.url === "https://api.anthropic.com/v1/messages" && seen.opt.headers["x-api-key"] === "fam-key");
    ok("the request holds only the pictures and the prompt (no names, no store, nothing else of hers)", J(Object.keys(body).sort()) === J(["max_tokens", "messages", "model"]) && body.messages.length === 1 && kinds.filter(k => k === "image").length === 1 && kinds.filter(k => k === "document").length === 1 && body.messages[0].content.filter(c => c.type === "text").every(c => c.text === M.RC_PROMPT || /^PDF/.test(c.text)), kinds);
    ok("the answer fills the lines and says to check each one", /✓ Read 1 line/.test(m) && f.rows[0].t === "Pea seed" && f.rows[0].cat === "seeds" && f.store === "Seed Co", [m, f.rows]);
    const fails = [
      [async () => ({ ok: false, status: 401, text: async () => "bad key" }), /Claude 401/],
      [async () => ({ ok: true, json: async () => ({ stop_reason: "max_tokens", content: [] }) }), /incomplete/],
      [async () => ({ ok: true, json: async () => ({ content: [{ type: "text", text: "no receipt here" }] }) }), /didn't send back a receipt/],
      [async () => ({ ok: true, json: async () => ({ content: [{ type: "text", text: "{not json}" }] }) }), /readable/]];
    for (const [fn, re] of fails) { let msg = ""; try { await M.read(Object.assign(T.newForm(false), { files: f.files }), "k", fn); } catch (e) { msg = e.message; } ok("a failure says so plainly: " + re, re.test(msg), msg); }
  }

  console.log("\n── the numbers and the 📊 Overview card ──");
  const money = { receipts: {
    "r-aaaa01": { store: "Garden shop", iso: "2027-03-14", tax: 1.32, discount: 2, total: 27.27, lines: R1.lines, photoCount: 0, ts: TS },
    "r-aaaa02": { store: "Hardware", iso: "2027-05-01", lines: { 0: { t: "Hose", p: 30, cat: "water" }, 1: { t: "Trowel", p: 8.5, cat: "tools" } }, photoCount: 1, ts: TS + 1 },
    "r-aaaa03": { store: "Old year", iso: "2026-11-01", lines: [{ t: "Garlic", p: 12, cat: "plants" }], photoCount: 0, ts: TS - 1 } },
    budget: { "2027": { total: 60, cats: { water: 25, seeds: 10 } }, "2026": { cats: { plants: 20, tools: 5 } } } };
  const t27 = M.totals(money, 2027), t26 = M.totals(money, 2026);
  ok("spent this year = every garden line's real cost (price − off + tax); 'other' left out; other years left out", t27.spent === 3.42 + 23.68 + 38.5 && t27.n === 2 && t27.leftOut === 0.99, t27);
  ok("by kind, from lines Firebase hands back as an object too", t27.byCat.water === 30 && t27.byCat.tools === 8.5 && t27.byCat.seeds === 3.42 && t27.byCat.soil === 23.68, t27.byCat);
  ok("budget: the total when set; left = budget − spent; over when spent is more", t27.budget === 60 && t27.over === true && t27.left === -5.6, t27);
  ok("no total but kinds set: the budget is the kinds added up, and says so", t26.budget === 25 && t26.fromCats === true && t26.left === 13 && !t26.over, t26);
  const N = M.cardNumbers(money, 2027);
  ok("the Overview card gets only the numbers: year, receipts, spent, budget, left, over", J(Object.keys(N).sort()) === J(["budget", "fromCats", "left", "n", "over", "spent", "year"]) && N.spent === 65.6 && N.over);
  const ch = M.cardHTML(N), ch0 = M.cardHTML(M.cardNumbers({}, 2027)), chL = M.cardHTML(null);
  ok("the card: spent, budget, over by, worked out from N receipts, a jump to garden money", /Spent in 2027/.test(ch) && /\$65\.60/.test(ch) && /Over by/.test(ch) && /\$5\.60/.test(ch) && /📐 Worked out from 2 receipts/.test(ch) && /Open garden money/.test(ch), ch);
  ok("the card with nothing yet / while loading", /No garden receipts yet this year/.test(ch0) && /Loading/.test(chL));
  ok("the card is read-only: no button, no handler, no input", !/onclick|<button|<input|<select/.test(ch + ch0));
  ok("the card never reads anything itself (garden.js passes the money in)", !/db\.|firebase|garden\//i.test(fnText(RAW, "cardNumbers") + fnText(RAW, "cardHTML")));

  console.log("\n── the screen, with a made-up page ──");
  function mkPage(o) {
    o = o || {};
    const S = { writes: [], photos: [], draws: 0, mom: o.mom !== false, can: o.can !== false, money: JSON.parse(J(o.money || { receipts: {}, budget: {} })), store: {}, refuse: false };
    S.page = { can: () => S.can, isMom: () => S.mom && S.can, today: () => "2027-06-01", money: () => S.money,
      spaces: () => [{ id: "s-bed1aa", name: "Bed 1" }], crops: () => [{ id: "tomato", name: "Tomatoes", emoji: "🍅" }], key: () => o.key || "",
      put: (p, v) => { const a = p.split("/"); if (S.refuse || !M.putOk(a, v, { can: S.can, isMom: S.mom && S.can, spaces: { "s-bed1aa": 1 }, crops: { tomato: 1 } })) return false;
        S.writes.push([p, v === null ? null : JSON.parse(J(v))]); const box = S.money[a[2]] = S.money[a[2]] || {}; if (v === null) delete box[a[3]]; else box[a[3]] = JSON.parse(J(v)); return true; },
      putPhoto: (rid, urls) => { if (!S.can || !M.photosOk(rid, urls)) return false; S.photos.push([rid, urls]); if (urls) S.store[rid] = urls; else delete S.store[rid]; return true; },
      readPhotos: rid => Promise.resolve(S.store[rid] || null), redraw: () => { S.draws++; }, fetch: o.fetch };
    T.reset(); M.bind(S.page); return S;
  }
  const html = () => M.sectionHTML();
  {
    const S = mkPage();
    ok("empty year: the summary, the three buttons for Mom, a plain empty line", /Spent in 2027/.test(html()) && /📸 Add a receipt/.test(html()) && /✍️ Type one in/.test(html()) && /Set the budget/.test(html()) && /No garden receipts for 2027 yet/.test(html()));
    H.gdmNew(true); H.gdmSet("store", "Garden shop"); H.gdmSet("iso", "2027-05-30"); H.gdmSet("tax", "0.70");
    H.gdmRow(0, "t", "Pepper plants"); H.gdmRow(0, "p", "10"); H.gdmRow(0, "cat", "plants", 1); H.gdmRow(0, "crop", "tomato");
    ok("typing a receipt in writes nothing until Save", S.writes.length === 0 && /✍️ Type in a receipt/.test(html()) && /\+ \$0\.70 tax/.test(html()));
    H.gdmSave();
    const w = S.writes[0];
    ok("Save: ONE write, the whole record at garden/money/receipts/r-…, no photo", S.writes.length === 1 && /^garden\/money\/receipts\/r-[a-z0-9]{4,24}$/.test(w[0]) && w[1].lines.length === 1 && w[1].lines[0].tax === 0.7 && w[1].photoCount === 0 && S.photos.length === 0, S.writes);
    ok("…and the list shows it, open, with ↩ Undo", /🧾 Saved Garden shop · \$10\.70/.test(html()) && /Pepper plants/.test(html()) && /🍅 Tomatoes/.test(html()) && /✏️ Change/.test(html()));
    H.gdmUndo();
    ok("↩ Undo removes it (one write: null)", S.writes.length === 2 && S.writes[1][1] === null && !Object.keys(S.money.receipts).length);
  }
  {
    const S = mkPage({ key: "k", fetch: async () => ({ ok: true, json: async () => ({ content: [{ type: "text", text: '{"store":"Seed Co","date":"2027-02-02","lines":[{"name":"Pea seed","qty":1,"price":3,"cat":"seeds"},{"name":"Candy","qty":1,"price":1,"cat":"other"}]}' }] }) }) });
    H.gdmNew(false); T.ui().form.files.push({ url: "data:image/jpeg;base64,QUJD", pdf: false });
    ok("with a photo and a key: ✨ Read it and the keep-photos tick (off until she ticks it)", /✨ Read it/.test(html()) && /Keep the photos/.test(html()) && !/ checked/.test(html().split("Keep the photos")[0].split("gdm-tick").pop()));
    await H.gdmRead();
    ok("after reading: the lines are on the check screen, nothing written yet", S.writes.length === 0 && /✓ Read 2 lines/.test(html()) && /✨ guess/.test(html()) && /Pea seed/.test(html()));
    H.gdmSave();
    ok("Save without the tick: the receipt only, photoCount 0, no photo written", S.writes.length === 1 && S.writes[0][1].photoCount === 0 && S.photos.length === 0);
    ok("'Other / not garden' is listed but not counted", /\$3/.test(html()) && /\$1 on lines marked "Other \/ not garden" is not counted/.test(html()));
    H.gdmNew(false); T.ui().form.files.push({ url: "data:image/jpeg;base64,QUJD", pdf: false }); H.gdmKeep(true);
    H.gdmRow; T.ui().form.rows = [Object.assign(T.blankRow(), { t: "Twine", p: "4", cat: "tools" })]; H.gdmSet("iso", "2027-04-04");
    H.gdmSave();
    const rid = S.writes[1][0].split("/").pop();
    ok("Save with the tick: the receipt (photoCount 1) and the photo in gardenPhotos/<same id>", S.writes[1][1].photoCount === 1 && S.photos.length === 1 && S.photos[0][0] === rid);
    T.reset(); M.bind(S.page);   // a fresh visit: photos are not in memory
    H.gdmYear(-1); H.gdmYear(1);
    H.gdmRemove(rid);
    ok("🗑 Remove on a receipt with a photo: first it reads the photo (so Undo can put it back), writes nothing", S.writes.length === 2 && /Getting the photos first/.test(html()));
    await new Promise(r => setImmediate(r));
    H.gdmRemove(rid);
    ok("…then removes the receipt and its photo", S.writes.length === 3 && S.writes[2][1] === null && S.photos.length === 2 && S.photos[1][1] === null && !S.money.receipts[rid]);
    H.gdmUndo();
    ok("↩ Undo puts both back, the same record and the same photo", S.writes.length === 4 && J(S.writes[3][1]) === J(S.writes[1][1]) && S.photos.length === 3 && S.photos[2][1][0] === "data:image/jpeg;base64,QUJD");
    H.gdmEdit(rid);
    ok("✏️ Change opens the same form with the lines and the kept photo", /✏️ Change this receipt/.test(html()) && /Twine/.test(html()) && /1 photo kept/.test(html()));
    T.ui().form.rows[0].p = "5"; H.gdmSave();
    ok("…Save writes the whole record again under the same id, photo untouched", S.writes.length === 5 && S.writes[4][0] === "garden/money/receipts/" + rid && S.writes[4][1].lines[0].p === 5 && S.writes[4][1].photoCount === 1 && S.photos.length === 3);
    H.gdmUndo();
    ok("…↩ Undo puts the old record back", S.writes[5][1].lines[0].p === 4);
  }
  {
    const S = mkPage({ mom: false });   // Dad's link
    ok("Dad: receipts yes, the budget button no", /📸 Add a receipt/.test(html()) && !/Set the budget/.test(html()));
    H.gdmBudget(); ok("Dad: the budget form never opens", T.ui().bud === null);
    H.gdmNew(true); T.ui().form.rows = [Object.assign(T.blankRow(), { t: "Rake", p: "19", cat: "tools" })]; H.gdmSave();
    ok("Dad can save a receipt", S.writes.length === 1);
  }
  {
    const S = mkPage();
    H.gdmBudget(); H.gdmBudSet("total", "400"); H.gdmBudSet("seeds", "60"); H.gdmBudSet("other", "9");
    ok("the budget form writes nothing until Save; no box for 'other'", S.writes.length === 0 && !/Other \/ not garden \$/.test(html()));
    H.gdmBudSave();
    ok("Mom's Save: one write at garden/money/budget/2027", S.writes.length === 1 && S.writes[0][0] === "garden/money/budget/2027" && J(S.writes[0][1]) === J({ total: 400, cats: { seeds: 60 } }), S.writes);
    ok("…the summary shows it, worked out", /\$400 left of a \$400 budget/.test(html().replace(/<[^>]*>/g, "")) && /Change the budget/.test(html()));
    H.gdmUndo(); ok("…↩ Undo clears it again", S.writes[1][1] === null);
  }
  {
    const S = mkPage({ can: false, money });   // a kid's device (garden.js never even gets here — belt and braces)
    ok("no Mom or Dad: the section is locked and shows no money", /🔒 Mom and Dad only/.test(html()) && !/\$/.test(html()));
    H.gdmNew(true); H.gdmSave(); H.gdmRemove("r-aaaa01"); H.gdmEdit("r-aaaa01"); H.gdmBudget(); H.gdmBudSave(); H.gdmUndo();
    ok("…and every button writes nothing", S.writes.length === 0 && S.photos.length === 0 && T.ui().form === null);
  }
  {
    const S = mkPage(); S.refuse = true;   // the page's door says no (dry run is the page's own: it returns true and skips the database)
    H.gdmNew(true); T.ui().form.rows = [Object.assign(T.blankRow(), { t: "Rake", p: "19", cat: "tools" })]; H.gdmSave();
    ok("when the door refuses: nothing kept, a plain message, no Undo", S.writes.length === 0 && /Couldn&#39;t save that/.test(html()) && T.ui().undo === null);
  }
  {
    const S = mkPage({ money: { receipts: { "r-xss001": { store: "<img src=x onerror=alert(1)>", iso: "2027-01-02", lines: [{ t: "<b>bold</b>", p: 1, cat: "tools" }], photoCount: 0, ts: TS } }, budget: {} } });
    H.gdmOpen("r-xss001");
    const h = html();
    ok("a store or line name is escaped", h.indexOf("<img src=x") < 0 && h.indexOf("&lt;img src=x") >= 0 && h.indexOf("&lt;b&gt;bold") >= 0);
  }
  {
    mkPage({ money });
    H.gdmOpen("r-aaaa01"); const a = html(); H.gdmNew(true); const b = html(); M.bind(null);
    const all = a + b, text = all.replace(/<[^>]*>/g, " ");
    ok("plain words on screen: no 'research', 'pack', '§', 'undefined', 'NaN', 'null'", !/research|\bpack\b|§|undefined|NaN|\bnull\b/i.test(text), text.match(/research|\bpack\b|§|undefined|NaN|\bnull\b/i));
    const called = [...new Set((all.match(/\b(gdm[A-Z][A-Za-z]*)\(/g) || []).map(s => s.slice(0, -1)))];
    ok("every button calls a handler this file owns (" + called.length + ")", called.length >= 8 && called.every(n => typeof H[n] === "function"), called.filter(n => typeof H[n] !== "function"));
  }

  console.log("\n── the page: garden.js + this file, a stub database, a fake Claude ──");
  const GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
  const cl = v => v == null ? v : JSON.parse(J(v));
  const ANSWER = { content: [{ type: "text", text: '{"store":"Seed Co","date":"2027-02-02","tax":0.3,"total":7.3,"lines":[{"name":"Pea seed","qty":1,"price":3,"cat":"seeds"},{"name":"Bean seed","qty":1,"price":4,"cat":"seeds"}]}' }] };
  function gboot(o) {
    o = o || {};
    const S = { writes: [], listens: [], onces: [], fns: {}, scripts: [], fetches: [], store: {}, mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2027-06-01" };
    const nodes = {};
    const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
    const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
      head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
    const db = { ref(p) { return {
      set(v) { S.writes.push({ op: "set", path: p, val: cl(v) }); S.store[p] = cl(v); }, update(v) { S.writes.push({ op: "update", path: p }); },
      remove() { S.writes.push({ op: "remove", path: p }); delete S.store[p]; }, push() { S.writes.push({ op: "push", path: p }); },
      on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() { S.onces.push(p); return Promise.resolve({ val: () => cl(S.store[p] === undefined ? null : S.store[p]) }); } }; } };
    const LS = {};
    const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, Promise, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
      gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
      tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" }, kitCapKey: () => o.key || "",
      fetch: async (u, init) => { S.fetches.push([u, init]); return { ok: true, json: async () => cl(o.answer || ANSWER) }; } };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(GSRC, ctx, { filename: "garden.js" });
    S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content"); S.nodes = nodes;
    S.load = () => { S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
    S.files = () => S.scripts.map(e => e.src.split("?")[0]);
    S.serve = (p, v) => { const f = S.fns["garden/" + p]; if (f) f({ val: () => cl(v) }); return !!f; };
    S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
    S.html = () => S.root.innerHTML;
    S.money = (m, k) => { S.ctx.gdnSec("money"); S.load(); S.serve("money/receipts", (m || {}).receipts || null); S.serve("money/budget", (m || {}).budget || null); S.writes.length = 0; };
    S.H = () => ctx.HA_GARDEN_MONEY; S.ui = () => ctx.HA_GARDEN_MONEY._test.ui();
    return S;
  }
  const GDATA = { picks: { tomato: { on: true } }, spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", order: 1, ts: 1 } } };
  function gready(o, m) { const S = gboot(o); S.open(o && o.role); S.load(); ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.serve(k, null)); S.load(); S.T.setData(cl(GDATA)); S.T.reset(); S.T.draw(); S.load(); S.money(m); return S; }
  const OKPATH = /^(garden\/money\/receipts\/r-[a-z0-9]{4,24}|garden\/money\/budget\/\d{4}|gardenPhotos\/r-[a-z0-9]{4,24})$/;
  const allW = [];
  {
    const S = gready();
    ok("Mom opens 💰 Money: the summary and the three buttons; nothing written, no photo read", /Spent in 2027/.test(S.html()) && /📸 Add a receipt/.test(S.html()) && /Set the budget/.test(S.html()) && S.writes.length === 0 && S.onces.length === 0);
    S.ctx.gdmNew(true); S.ctx.gdmSet("store", "Garden shop"); S.ctx.gdmSet("iso", "2027-05-30"); S.ctx.gdmSet("tax", "0.70");
    S.ctx.gdmRow(0, "t", "Pepper plants"); S.ctx.gdmRow(0, "p", "10"); S.ctx.gdmRow(0, "cat", "plants", 1); S.ctx.gdmRow(0, "crop", "tomato", 1); S.ctx.gdmRow(0, "space", "s-bed1aa", 1);
    ok("typing a receipt in (store, date, tax, a line, its kind, crop and space) writes nothing before Save", S.writes.length === 0 && /✍️ Type in a receipt/.test(S.html()) && /🍅 Tomatoes|Tomato/.test(S.html()) && /Bed 1/.test(S.html()));
    S.ctx.gdmSave();
    const w = S.writes[0], rid = w && w.path.split("/").pop();
    ok("Save: ONE write — the whole receipt at garden/money/receipts/r-…; no photo record", S.writes.length === 1 && w.op === "set" && /^garden\/money\/receipts\/r-[a-z0-9]{4,24}$/.test(w.path) && w.val.lines.length === 1 && w.val.lines[0].tax === 0.7 && w.val.lines[0].crop === "tomato" && w.val.lines[0].space === "s-bed1aa" && w.val.photoCount === 0, S.writes);
    ok("totals are never stored: the record holds only the receipt's own fields (no spent, left, budget or sum)", J(Object.keys(w.val).sort()) === J(["iso", "lines", "photoCount", "store", "tax", "ts"]), Object.keys(w.val));
    ok("…the page shows it open, worked out, with ↩ Undo", /🧾 Saved Garden shop · \$10\.70/.test(S.html()) && /↩ Undo/.test(S.html()));
    S.ctx.gdmUndo();
    ok("↩ Undo: one remove of that receipt", S.writes.length === 2 && S.writes[1].op === "remove" && S.writes[1].path === w.path);
    S.ctx.gdmBudget(); S.ctx.gdmBudSet("total", "400"); S.ctx.gdmBudSet("seeds", "60");
    ok("the budget form writes nothing until Save", S.writes.length === 2);
    S.ctx.gdmBudSave();
    ok("Mom's budget Save: ONE record at garden/money/budget/2027", S.writes.length === 3 && S.writes[2].op === "set" && S.writes[2].path === "garden/money/budget/2027" && J(S.writes[2].val) === J({ total: 400, cats: { seeds: 60 } }), S.writes[2]);
    ok("…and the summary works it out ($400 left of a $400 budget) without writing it", /\$400 left of a \$400 budget/.test(S.html().replace(/<[^>]*>/g, "")) && S.writes.length === 3);
    allW.push(...S.writes);
  }
  {
    const S = gready({ key: "k" });
    S.ctx.gdmNew(false); S.ui().form.files.push({ url: "data:image/jpeg;base64,QUJD", pdf: false }); S.T.draw();
    ok("📸 with a photo and the family key: ✨ Read it, and 'Keep the photos' unticked", /✨ Read it/.test(S.html()) && /Keep the photos/.test(S.html()) && !/ checked/.test(S.html().split("Keep the photos")[0].split("gdm-tick").pop()));
    await S.ctx.gdmRead();
    const body = S.fetches[0] && JSON.parse(S.fetches[0][1].body);
    ok("✨ Read it: one call to Claude with only the picture and the prompt; nothing written", S.fetches.length === 1 && S.fetches[0][0] === "https://api.anthropic.com/v1/messages" && body.messages[0].content.length === 2 && S.writes.length === 0 && /Pea seed/.test(S.html()));
    S.ctx.gdmSave();
    ok("Save without the tick: ONE write (the receipt, photoCount 0), no gardenPhotos record", S.writes.length === 1 && S.writes[0].val.photoCount === 0 && !S.writes.some(x => /^gardenPhotos/.test(x.path)));
    S.ctx.gdmNew(false); S.ui().form.files.push({ url: "data:image/jpeg;base64,QUJD", pdf: false }); await S.ctx.gdmRead(); S.ctx.gdmKeep(true); S.ctx.gdmSave();
    const r2 = S.writes[1], rid = r2.path.split("/").pop();
    ok("Save with the tick: the receipt (photoCount 1) + ONE photo record at gardenPhotos/<same id>", S.writes.length === 3 && r2.val.photoCount === 1 && S.writes[2].op === "set" && S.writes[2].path === "gardenPhotos/" + rid && J(S.writes[2].val) === J(["data:image/jpeg;base64,QUJD"]), S.writes.map(x => x.path));
    S.H()._test.reset(); S.T.draw();   // a fresh visit: the photo isn't on this device yet
    S.ctx.gdmOpen(rid);
    ok("opening that receipt is the only time its photo is read", J(S.onces) === J(["gardenPhotos/" + rid]));
    await new Promise(r => setImmediate(r));
    S.H()._test.reset(); S.T.draw(); S.onces.length = 0;
    S.ctx.gdmRemove(rid);
    ok("🗑 Remove (photo not in memory): reads the photo first, writes nothing yet", S.writes.length === 3 && J(S.onces) === J(["gardenPhotos/" + rid]) && /Getting the photos first/.test(S.html()));
    await new Promise(r => setImmediate(r));
    S.ctx.gdmRemove(rid);
    ok("…then: remove the receipt + remove its photo", S.writes.length === 5 && S.writes[3].op === "remove" && S.writes[3].path === r2.path && S.writes[4].op === "remove" && S.writes[4].path === "gardenPhotos/" + rid);
    S.ctx.gdmUndo();
    ok("↩ Undo: the same record and the same photo back", S.writes.length === 7 && J(S.writes[5].val) === J(r2.val) && S.writes[6].path === "gardenPhotos/" + rid && J(S.writes[6].val) === J(["data:image/jpeg;base64,QUJD"]), S.writes.slice(5).map(x => x.op + " " + x.path));
    S.ctx.gdmEdit(rid); S.ui().form.rows[0].p = "3.5"; S.ctx.gdmSave();
    ok("✏️ Change: ONE write, the whole record again under the same id; photo untouched", S.writes.length === 8 && S.writes[7].path === r2.path && S.writes[7].val.lines[0].p === 3.5 && S.writes[7].val.photoCount === 1);
    S.ctx.gdmUndo();
    ok("…↩ Undo puts the old record back", S.writes.length === 9 && J(S.writes[8].val) === J(r2.val));
    allW.push(...S.writes);
  }
  {
    const D = gready({ mom: false, kiosk: true, role: "dad" });
    ok("Dad (his own link): 💰 Money opens with receipts and no budget button", /📸 Add a receipt/.test(D.html()) && !/gdmBudget\(\)/.test(D.html()));
    D.ctx.gdmNew(true); D.ui().form.rows = [Object.assign(D.H()._test.blankRow(), { t: "Rake", p: "19", cat: "tools" })]; D.ctx.gdmSave();
    ok("Dad adds a receipt: ONE write", D.writes.length === 1 && /^garden\/money\/receipts\/r-/.test(D.writes[0].path));
    D.ctx.gdmBudget(); D.ctx.gdmBudSave();
    ok("Dad and the budget: the form never opens; a direct write is refused", D.ui().bud === null && D.T.put("garden/money/budget/2027", { total: 50 }) === false && D.writes.length === 1);
    allW.push(...D.writes);
  }
  ok("ESA untouched, totals never stored: every write in these flows is a receipt, a budget or a receipt's photo (" + allW.length + ")", allW.length === 13 && allW.every(w => OKPATH.test(w.path)) && !allW.some(w => /esa|purchases/i.test(w.path)), allW.map(w => w.path).filter(p => !OKPATH.test(p)));
  {
    const K = gboot({ mom: false }); K.open();
    K.ctx.gardenMoneyCard();
    ok("a kid's device: the page is locked, the card is null; nothing read, nothing loaded, nothing written", /Mom and Dad only/.test(K.html()) && K.listens.length === 0 && K.scripts.length === 0 && K.writes.length === 0 && K.onces.length === 0);
  }
  {
    const Y = gready({ dry: true, key: "k" });
    Y.ctx.gdmNew(false); Y.ui().form.files.push({ url: "data:image/jpeg;base64,QUJD", pdf: false }); Y.T.draw();
    ok("dry run: no ✨ Read it — it says it's a dry run", !/✨ Read it/.test(Y.html()) && /dry run/.test(Y.html()));
    await Y.ctx.gdmRead();
    ok("dry run: the reader is never called", Y.fetches.length === 0);
    Y.ctx.gdmKeep(true); Y.ui().form.rows = [Object.assign(Y.H()._test.blankRow(), { t: "Rake", p: "19", cat: "tools" })]; Y.ctx.gdmSave();
    Y.ctx.gdmBudget(); Y.ctx.gdmBudSet("total", "100"); Y.ctx.gdmBudSave();
    ok("dry run: Save (with Keep ticked) and the budget write nothing at all", Y.writes.length === 0 && Y.fetches.length === 0);
  }
  {
    const S = gboot(); S.open(); S.load(); ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.serve(k, null)); S.load();
    ["week", "crops", "seeds", "harvest", "mine"].forEach(k => { S.ctx.gdnSec(k); S.load(); });
    ok("📅 This week, 🌱 Crops, 🫘 Seeds, 🥕 Harvest, ⚙ My garden: this file is never loaded, the receipts and budget never read", S.files().indexOf("gardenmoney.js") < 0 && S.listens.every(p => !/^garden\/money\/(receipts|budget)/.test(p)));
    const N = gboot(); N.ctx.gardenNowLines(); N.serve("picks", { tomato: { on: true } }); N.load(); ["place", "dates", "plantings", "snooze"].forEach(k => N.serve(k, null)); N.ctx.gardenNowLines(); N.load();
    ok("the 🔴 NOW line: never", N.files().indexOf("gardenmoney.js") < 0 && N.listens.every(p => !/^garden\/money/.test(p)));
  }
  {
    const C = gboot();
    ok("📊 Overview card: null while it loads (index.html shows Loading…)", C.ctx.gardenMoneyCard() === null);
    C.load();
    const REC = { "r-aaaa01": { store: "Shop", iso: "2027-03-14", tax: 1.32, discount: 2, total: 27.27, lines: R1.lines, photoCount: 0, ts: TS }, "r-aaaa02": { store: "Old", iso: "2026-11-01", lines: [{ t: "Garlic", p: 12, cat: "plants" }], photoCount: 0, ts: TS } };
    C.serve("money/receipts", REC); C.serve("money/budget", null);
    const a = C.ctx.gardenMoneyCard(), at = a.replace(/<[^>]*>/g, " ");
    ok("…no budget: Spent in 2027 (this year's receipt only, 'other' left out), worked out from 1 receipt, no Budget/Left row", /Spent in 2027\s+\$27\.10/.test(at) && /Worked out from 1 receipt/.test(at) && !/Budget|Left|Over by/.test(at), at);
    C.serve("money/budget", { "2027": { total: 20 } });
    const b = C.ctx.gardenMoneyCard().replace(/<[^>]*>/g, " ");
    ok("…with a budget: Budget $20, Over by $7.10", /Budget\s+\$20\b/.test(b) && /Over by\s+\$7\.10/.test(b), b);
    C.serve("money/budget", { "2027": { cats: { soil: 30, seeds: 10 } } });
    const c = C.ctx.gardenMoneyCard().replace(/<[^>]*>/g, " ");
    ok("…kinds only: Budget (the kinds added up) $40, Left $12.90", /Budget \(the kinds added up\)\s+\$40\b/.test(c) && /Left\s+\$12\.90/.test(c), c);
    ok("…and nothing written", C.writes.length === 0);
  }

  console.log("\n── the file ──");
  ok("one marked block: GARDENMONEY_START … GARDENMONEY_END", RAW.split("// GARDENMONEY_START").length === 2 && RAW.trim().endsWith("// GARDENMONEY_END") && RAW.indexOf("// GARDENMONEY_START") === 0);
  const box = { window: {}, module: undefined };
  vm.runInNewContext(RAW, box);
  const winNames = Object.keys(box.window).filter(n => n !== "HA_GARDEN_MONEY");
  ok("in a browser it puts HA_GARDEN_MONEY and only gdm… handlers on window (" + winNames.length + ")", !!box.window.HA_GARDEN_MONEY && winNames.length === Object.keys(H).length && winNames.every(n => /^gdm[A-Z]/.test(n)), winNames);
  const literal = (RAW.match(/Object\.assign\(window, \{([\s\S]*?)\}\)/) || [])[1] || "";
  ok("…named one by one in Object.assign(window,{…}) so test_window_names sees them", Object.keys(H).every(n => new RegExp("\\b" + n + "\\b").test(literal)));
  const cssCls = M.CSS.match(/\.gdm-[a-z0-9-]+/g) || [], cssLeft = M.CSS.replace(/\.gdm-[\w-]+(\.[a-z][\w-]*)*/g, "");
  ok("css classes all start gdm- (a second class only joined to one); no gdn or gd- names anywhere", cssCls.length > 30 && !/(^|[\s,{}>+~])\.[a-z]/.test(cssLeft) && !/\bgdn[A-Z]|(?<![A-Za-z0-9_])gdn?-/.test(RAW.replace(/gdm-/g, "")), cssLeft.match(/(^|[\s,{}>+~])\.[a-z][\w-]*/g));
  const code = RAW.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("no timers, no device storage, no database of its own", !/setTimeout|setInterval|localStorage|sessionStorage|HA_LS|indexedDB|\bdb\.|firebase/i.test(code));
  ok("no ESA data: never reads or names the ESA tracker's records or functions", !/esBalance|esaLoad|purchases\/|\besa\//i.test(code));
  ok("the only outside address is Claude's (the gift reader's)", (code.match(/https?:\/\/[^\s"'`]+/g) || []).every(u => u === "https://api.anthropic.com/v1/messages"));
  ok("no family's name, town or ZIP in the file", !/Howe|Lincoln|Ellis|Lucy|Julian|Adrienne|Salisbury|28159|Rowan/i.test(RAW));
  ok("the photo goes to Claude only inside read(): one fetch to the API, one for opening a kept PDF", (code.match(/fetchFn\(/g) || []).length >= 1 && (code.match(/\bfetch\(/g) || []).length === 1 && /fetch\(u\)/.test(code));
  const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GD = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8"), SW = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
  ok("wired in only through garden.js (FILES.money, GARDENMONEYHOOK once); index.html and sw.js never name the file", /money:\{f:"gardenmoney\.js",ok:\(\)=>!!window\.HA_GARDEN_MONEY\}/.test(GD) && GD.split("// GARDENMONEYHOOK_START").length === 2 && GD.split("// GARDENMONEYHOOK_END").length === 2 && IDX.indexOf("gardenmoney") < 0 && SW.indexOf("gardenmoney") < 0 && IDX.indexOf("HA_GARDEN_MONEY") < 0);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- crashed: " + (e && e.stack)); process.exit(1); });
