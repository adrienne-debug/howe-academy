// 🫘 GARDENSEEDPHOTO — the checker for 🫘 Seeds ▸ packets from a photo (gardenseedphoto.js + garden.js's GARDENSEEDPHOTOHOOK;
// PLAN_garden_2026-12-01.md §4.15 "The step right after it — packets from a photo", §4.10 "a seed line can become a packet").
// First the file alone (the matching rule, the request, a line → a record); then the real page — garden.js, this file, both crop
// lists and 💰 Money in a sandbox with a stub database and a FAKE reader. Made-up data only: no network, no real database, never
// the real Claude API.
//   · matching: a crop is set only by the rule (a name, or the longest name whose words are all there, and only one crop);
//     anything else is "not matched" with the crop left empty and the closest crops offered; both lists and her own crops count;
//   · the request: only the photo(s) and the prompt, to the family key, the 💰 Money reader's shape and model;
//   · one packet; three packets in one photo; a receipt with seed and non-seed lines; an unmatched crop; an unreadable year;
//     → 🫘 Add to my seeds on a 💰 Money seed line;
//   · nothing written before Save; each Save = one ordinary packet record per line (seedPutOk's shape); ↩ Undo;
//   · Dad can; a kid's device reads, loads and writes nothing; a dry run never calls the reader and writes nothing;
//   · the file is loaded only when 📷 / 🧾 / → 🫘 is tapped — never on the other tabs or for the NOW line;
//   · the file: one marked block, gsp names only, no timers / storage / database.
//   run: node test_garden_seed_photo.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = x => JSON.stringify(x), cl = x => x == null ? x : JSON.parse(J(x));
const FILE = path.join(__dirname, "gardenseedphoto.js"), RAW = fs.readFileSync(FILE, "utf8");
const SP = require(FILE);

// ── the crop lists, as the page hands them over (both packs + one crop of the family's own) ──
const PK = {}; { const c = { window: {} }; c.window = c; vm.createContext(c);
  ["gardenpack_nc_central.js", "gardenpack_nc_central_extra.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), c)); Object.assign(PK, c.HA_GARDEN_PACKS); }
const CROPS = PK["nc-central"].crops.concat(PK["nc-central-extra"].crops).map(c => ({ id: c.id, name: c.name, emoji: c.emoji || "" })).concat([{ id: "my-greasybean", name: "Greasy Beans", emoji: "" }]);
const M = t => SP.match(t, CROPS);

console.log("\n── matching: a crop only by the rule, never a guess ──");
ok("“Tomato” → Tomatoes (the name, singular)", M("Tomato").crop === "tomato");
ok("“TOMATOES”, “Tomato Seeds”, “Organic Heirloom Tomato” → Tomatoes (case, plurals and filler words drop out)", ["TOMATOES", "Tomato Seeds", "Organic Heirloom Tomato"].every(t => M(t).crop === "tomato"));
ok("“Sweet Potato” → Sweet potatoes, not Potatoes (the longest name wins)", M("Sweet Potato").crop === "sweet-potato");
ok("“Carrot”, “Okra”, “Radishes”, “Pepper” → their crops", M("Carrot").crop === "carrot" && M("Okra").crop === "okra" && M("Radishes").crop === "radish" && M("Pepper").crop === "pepper");
ok("“Bush Snap Bean” → Snap beans, bush (every word of the name is there)", M("Bush Snap Bean").crop === "snap-bean-bush");
ok("a name from the longer list: “Tomatillo”, “Shallots” → matched (both crop lists count)", M("Tomatillo").crop === "tomatillo" && M("Shallots").crop === "shallot");
ok("common other names: “Zucchini” → Summer squash, “Bok Choy” → Pac choi, “Coriander” → Cilantro, “Cherry Tomato” → Tomatoes", M("Zucchini").crop === "squash-summer" && M("Bok Choy").crop === "pac-choi" && M("Coriander").crop === "cilantro" && M("Cherry Tomato").crop === "tomato");
ok("the family's own crop by its name: “Greasy Beans” → her crop", M("Greasy Beans").crop === "my-greasybean");
const bb = M("Bush Bean");
ok("“Bush Bean” is NOT matched (two crops fit): no crop, the bush beans offered first", bb.crop === "" && bb.cands.indexOf("snap-bean-bush") >= 0 && bb.cands.indexOf("lima-bean-bush") >= 0 && bb.cands.slice(0, 2).every(id => /bush/.test(id)), bb);
const le = M("Lettuce");
ok("“Lettuce” is NOT matched: head and leaf both offered", le.crop === "" && le.cands.indexOf("lettuce-head") >= 0 && le.cands.indexOf("lettuce-leaf") >= 0, le);
ok("“Zinnia” (not in either list) is NOT matched and nothing is offered", J(M("Zinnia")) === J({ crop: "", cands: [] }));
ok("an empty crop is NOT matched", M("").crop === "" && M(null).crop === "");
ok("a variety alone is never matched to a crop (“Cherokee Purple”)", M("Cherokee Purple").crop === "");

console.log("\n── the request: only the photo and the prompt ──");
const PHOTO = "data:image/jpeg;base64,/9j/MADEUPPHOTO";
const body = SP.requestBody("packet", [{ url: PHOTO, pdf: false }]);
ok("the 💰 Money reader's model and size: claude-sonnet-5, max_tokens 8000, one user message", body.model === "claude-sonnet-5" && body.max_tokens === 8000 && body.messages.length === 1 && body.messages[0].role === "user");
ok("its content: the photo, then the packet prompt — nothing else", J(body.messages[0].content.map(c => c.type)) === J(["image", "text"]) && body.messages[0].content[0].source.data === "/9j/MADEUPPHOTO" && body.messages[0].content[0].source.media_type === "image/jpeg" && body.messages[0].content[1].text === SP.PACKET_PROMPT);
ok("the prompt carries no crop list, no family names, no place (matching happens on this device)", !/Greasy|tomatillo|Tomatoes \(|seedplaces|ZIP|zip code/i.test(SP.PACKET_PROMPT + SP.RECEIPT_PROMPT));
ok("the prompt asks for the packed-for year only, and null when it isn't printed — never a guess", /packed-for year/.test(SP.PACKET_PROMPT) && /give null when no packed-for year is printed/.test(SP.PACKET_PROMPT) && /Never guess/.test(SP.PACKET_PROMPT));
const rb = SP.requestBody("receipt", [{ url: PHOTO, pdf: false }, { url: "data:application/pdf;base64,JVBERi0x", pdf: true }]);
ok("a receipt: the same shape — photo, PDF, the receipt prompt", J(rb.messages[0].content.map(c => c.type)) === J(["image", "text", "document", "text"]) && rb.messages[0].content[3].text === SP.RECEIPT_PROMPT && rb.model === body.model && rb.max_tokens === body.max_tokens);
ok("the year: a printed 4-digit year is kept; null, 26, a lot number, a far-future year are left empty", SP._test.yearOf(2026, 2026) === "2026" && SP._test.yearOf("2027", 2026) === "2027" && [null, 26, "Lot 2219", 2030, "", 1980].every(v => SP._test.yearOf(v, 2026) === ""));

console.log("\n── a checked line → one ordinary packet record ──");
const IDS = { tomato: 1 };
const R0 = SP.recOf({ crop: "tomato", variety: "Cherokee Purple", year: "2026", from: "Made-up Seed Co" }, { ids: IDS, year: 2026, place: "k1", ts: 5 });
ok("the record is the ＋ Add a packet form's shape: crop, variety, year, left Full, place, from, ts", J(R0.rec) === J({ crop: "tomato", variety: "Cherokee Purple", year: 2026, left: "full", place: "k1", ts: 5, from: "Made-up Seed Co" }), R0);
ok("no crop picked → refused (“pick the crop”)", /pick the crop/.test(SP.recOf({ crop: "", year: "2026" }, { ids: IDS, year: 2026 }).err));
ok("a crop not in the lists → refused", !!SP.recOf({ crop: "rocket-ship", year: "2026" }, { ids: IDS, year: 2026 }).err);
ok("no year → refused (“type the packed-for year”); never filled in", /packed-for year/.test(SP.recOf({ crop: "tomato", year: "" }, { ids: IDS, year: 2026 }).err) && !!SP.recOf({ crop: "tomato", year: "20x6" }, { ids: IDS, year: 2026 }).err);
ok("“Something else” keeps its own name (crop other + name)", J(SP.recOf({ crop: "other", text: "Zinnia", year: "2025" }, { ids: IDS, year: 2026, ts: 1 }).rec) === J({ crop: "other", variety: "", year: 2025, left: "full", place: "", ts: 1, name: "Zinnia" }));

console.log("\n── the file ──");
ok("one marked block, GARDENSEEDPHOTO_START … _END", RAW.indexOf("// GARDENSEEDPHOTO_START") === 0 && /\/\/ GARDENSEEDPHOTO_END\s*$/.test(RAW));
const names = (/Object\.assign\(window, \{([^}]*)\}/.exec(RAW) || [, ""])[1].split(",").map(s => s.trim()).filter(Boolean);
ok("every handler it puts on window starts with gsp, and its css classes with gsp-", names.length >= 10 && names.every(n => /^gsp[A-Z]/.test(n)) && (SP.CSS.match(/(^|[\s,{}])\.[a-z][a-z0-9-]*/g) || []).every(c => /\.gsp-/.test(c)), names);   // a selector starts with a gsp- class (.main / .sm / .out only ride on one)
ok("no timers, no storage, no database, no other outside service", !/setTimeout|setInterval|localStorage|HA_LS|\bdb\.|firebase/i.test(RAW) && (RAW.match(/https?:\/\/[^\s"'`]+/g) || []).every(u => u === "https://api.anthropic.com/v1/messages"));

(async () => {
  // ── the real page: garden.js + this file + both packs + 💰 Money, a stub database, a FAKE reader ──
  const GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
  const ans = o => ({ content: [{ type: "text", text: J(o) }], stop_reason: "end_turn" });
  function gboot(o) {
    o = o || {};
    const S = { writes: [], listens: [], onces: [], fns: {}, scripts: [], fetches: [], answer: null, mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-03" };
    const nodes = {};
    const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; }, addEventListener() {} });
    const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
      head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
    const db = { ref(p) { return {
      set(v) { S.writes.push({ op: "set", path: p, val: cl(v) }); }, update(v) { S.writes.push({ op: "update", path: p }); },
      remove() { S.writes.push({ op: "remove", path: p }); }, push() { S.writes.push({ op: "push", path: p }); },
      on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() { S.onces.push(p); return Promise.resolve({ val: () => null }); } }; } };
    const LS = {};
    const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, Promise, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
      gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
      tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" }, kitCapKey: () => (o.key === undefined ? "made-up-key" : o.key),
      fetch: async (u, init) => { S.fetches.push([u, init]); return { ok: true, json: async () => cl(S.answer) }; } };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(GSRC, ctx, { filename: "garden.js" });
    S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
    S.load = () => { let n = 0; while (S.scripts.some(e => !e.done) && n++ < 5) S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
    S.files = () => S.scripts.map(e => e.src.split("?")[0]);
    S.serve = (p, v) => { const f = S.fns["garden/" + p]; if (f) f({ val: () => cl(v) }); return !!f; };
    S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
    S.html = () => S.root.innerHTML;
    S.X = () => ctx.HA_GARDEN_SEEDPHOTO; S.ui = () => ctx.HA_GARDEN_SEEDPHOTO._test.ui(); S.f = () => S.ui().form;
    S.photo = () => { S.f().files.push({ url: PHOTO, pdf: false }); S.T.draw(); };
    return S;
  }
  const GDATA = { picks: { tomato: { on: true } }, seedplaces: { k1: { name: "Freezer box", kind: "freezer" } }, mycrops: {} };
  function gready(o, data) { const S = gboot(o); S.open(o && o.role); S.load(); ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.serve(k, null)); S.load(); S.T.setData(cl(data || GDATA)); S.T.reset(); S.ctx.gdnSec("seeds"); S.load(); S.T.draw(); S.writes.length = 0; return S; }
  const SEEDPATH = /^garden\/seeds\/s[a-z0-9]+$/;
  const allW = [];
  const textOf = S => S.html().replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

  console.log("\n── 📷 one packet ──");
  {
    const S = gready();
    ok("🫘 Seeds for Mom: ＋ Add a packet, 📷 From a photo, 🧾 From a receipt — and this file not loaded yet", /＋ Add a packet/.test(S.html()) && /📷 From a photo/.test(S.html()) && /🧾 From a receipt/.test(S.html()) && S.files().indexOf("gardenseedphoto.js") < 0);
    S.ctx.gdnSeedPhoto("packet");
    ok("tapping 📷 loads this file (and the longer crop list); “Opening the photo reader…” until it's in", S.files().indexOf("gardenseedphoto.js") >= 0 && /Opening the photo reader/.test(S.html()));
    S.load(); S.T.draw();
    ok("the check screen opens: the title, “isn't kept”, ＋ 📷, no ✨ Read it until there is a photo; nothing written or read", /📷 Seed packets from a photo/.test(S.html()) && /isn't kept/.test(S.html()) && /＋ 📷/.test(S.html()) && /✨ Read it/.test(S.html()) && / disabled onclick="gspRead/.test(S.html()) && S.writes.length === 0 && S.fetches.length === 0);
    S.photo();
    S.answer = ans({ packets: [{ crop: "Tomato", variety: "Cherokee Purple", year: 2026, company: "Made-up Seed Co" }] });
    await S.ctx.gspRead();
    const req = S.fetches[0], rq = req && JSON.parse(req[1].body);
    ok("✨ Read it: ONE call, to Claude, with the family key, the photo and the prompt only", S.fetches.length === 1 && req[0] === "https://api.anthropic.com/v1/messages" && req[1].headers["x-api-key"] === "made-up-key" && J(rq.messages[0].content.map(c => c.type)) === J(["image", "text"]) && rq.messages[0].content[0].source.data === "/9j/MADEUPPHOTO");
    const L = S.f().lines;
    ok("one line: ✓ Tomatoes matched, Cherokee Purple, 2026, Made-up Seed Co", L.length === 1 && L[0].crop === "tomato" && L[0].how === "matched" && L[0].variety === "Cherokee Purple" && L[0].year === "2026" && L[0].from === "Made-up Seed Co" && /✓ 🍅 Tomatoes|✓ Tomatoes/.test(S.html()) && /matched from “Tomato”/.test(S.html()));
    ok("nothing written before Save (a read, a draw, typing a fix)", (S.ctx.gspSet(0, "variety", "Cherokee Purple Heirloom"), S.T.draw(), S.writes.length === 0));
    S.ctx.gspPlace("k1"); S.ctx.gspSave();
    const w = S.writes[0];
    ok("Save: ONE write — one ordinary packet at garden/seeds/<new id>", S.writes.length === 1 && w.op === "set" && SEEDPATH.test(w.path), S.writes);
    ok("…the ＋ Add a packet form's shape exactly (crop, variety, year, left, place, from, ts) — no new field, no photo", J(Object.keys(w.val).sort()) === J(["crop", "from", "left", "place", "ts", "variety", "year"]) && w.val.crop === "tomato" && w.val.variety === "Cherokee Purple Heirloom" && w.val.year === 2026 && w.val.left === "full" && w.val.place === "k1" && w.val.from === "Made-up Seed Co", w.val);
    ok("…the photo was read and let go: the screen is closed and nothing of it is kept", S.f() === null && !/MADEUPPHOTO/.test(S.html()) && !S.writes.some(x => /Photo/i.test(x.path)));
    ok("…“＋ Saved 1 packet” with ↩ Undo, and the packet is in My seeds", /＋ Saved 1 packet/.test(S.html()) && /gspUndo/.test(S.html()) && /Cherokee Purple Heirloom/.test(S.html()));
    S.ctx.gspUndo();
    ok("↩ Undo: one remove of that packet", S.writes.length === 2 && S.writes[1].op === "remove" && S.writes[1].path === w.path && !/Cherokee Purple Heirloom/.test(S.html()));
    allW.push(...S.writes);
  }

  console.log("\n── 📷 three packets in one photo, one not matched, one year unreadable ──");
  {
    const S = gready();
    S.ctx.gdnSeedPhoto("packet"); S.load(); S.T.draw(); S.photo();
    S.answer = ans({ packets: [{ crop: "Carrot", variety: "Danvers", year: 2025, company: "Made-up Seed Co" }, { crop: "Bush Bean", variety: "Provider", year: null, company: "" }, { crop: "Zinnia", variety: "State Fair", year: "Lot 2219", company: "Made-up Seed Co" }] });
    await S.ctx.gspRead();
    const L = S.f().lines, t = textOf(S);
    ok("three packets in one photo → three lines to check", L.length === 3 && /✓ Read 3 packets/.test(t));
    ok("the bean is “⚠ Not matched — “Bush Bean”” with the crop left EMPTY and the bush beans offered as taps", L[1].crop === "" && /⚠ Not matched — “Bush Bean”/.test(t) && /gspCrop\(1,'snap-bean-bush'\)/.test(S.html().replace(/&#39;/g, "'")));
    ok("the zinnia (in no list) is not matched; “Something else: “Zinnia”” is in its list", L[2].crop === "" && /Something else: “Zinnia”/.test(t));
    ok("an unreadable year is left EMPTY, never guessed (null and a lot number both), with a plain hint and a “Use 2026” tap", L[1].year === "" && L[2].year === "" && /The year couldn't be read — type it from the packet/.test(t) && /Use 2026/.test(t));
    S.ctx.gspSave();
    ok("Save with a crop still to pick: refused, says which line, writes nothing", S.writes.length === 0 && /Line 2: pick the crop/.test(t + textOf(S)));
    S.ctx.gspCrop(1, "snap-bean-bush"); S.ctx.gspSave();
    ok("Save with a year still empty: refused, says so, writes nothing", S.writes.length === 0 && /Line 2: type the packed-for year/.test(textOf(S)));
    ok("her pick shows as hers, not as “matched”", S.f().lines[1].how === "picked" && /you picked it/.test(textOf(S)));
    S.ctx.gspSet(1, "year", "2024"); S.ctx.gspCrop(2, "other"); S.ctx.gspYear(2);
    ok("“Use 2026” fills that line's year only when she taps it", S.f().lines[2].year === "2026");
    S.ctx.gspSave();
    ok("Save: THREE writes — one packet record per line, nothing else", S.writes.length === 3 && S.writes.every(x => x.op === "set" && SEEDPATH.test(x.path)) && new Set(S.writes.map(x => x.path)).size === 3, S.writes.map(x => x.path));
    const V = S.writes.map(x => x.val);
    ok("…carrot 2025 Danvers; snap bush bean 2024 Provider (no company → no from); Zinnia kept as “Something else” 2026", V[0].crop === "carrot" && V[0].year === 2025 && V[0].variety === "Danvers" && V[1].crop === "snap-bean-bush" && V[1].year === 2024 && !("from" in V[1]) && V[2].crop === "other" && V[2].name === "Zinnia" && V[2].year === 2026, V);
    S.ctx.gspUndo();
    ok("↩ Undo: the three packets back out (three removes)", S.writes.length === 6 && S.writes.slice(3).every((x, i) => x.op === "remove" && x.path === S.writes[i].path));
    allW.push(...S.writes);
  }
  {
    const S = gready();
    S.ctx.gdnSeedPhoto("packet"); S.load(); S.T.draw(); S.photo();
    S.answer = ans({ packets: [{ crop: "Pepper", variety: "Jimmy Nardello", year: 2026, company: "" }, { crop: "Okra", variety: "Clemson", year: 2026, company: "" }] });
    await S.ctx.gspRead(); S.ctx.gspSkip(1, true); S.T.draw();
    ok("✕ Leave this one out: the line folds away and Save counts one", /left out/.test(textOf(S)) && /Save 1 packet/.test(textOf(S)));
    S.ctx.gspSave();
    ok("…Save writes only the line she kept", S.writes.length === 1 && S.writes[0].val.crop === "pepper");
    S.ctx.gdnSeedPhoto("packet"); S.load(); S.T.draw(); S.photo(); await S.ctx.gspRead(); S.ctx.gspCancel();
    ok("Cancel: the screen closes, nothing written", S.writes.length === 1 && S.f() === null);
    allW.push(...S.writes);
  }

  console.log("\n── 🧾 a receipt with seed and non-seed lines ──");
  {
    const S = gready();
    S.ctx.gdnSeedPhoto("receipt"); S.load(); S.T.draw();
    ok("🧾 opens the same check screen for a receipt (photos or a PDF)", /🧾 Seeds from a receipt or order page/.test(S.html()) && /application\/pdf/.test(S.html()));
    S.photo();
    S.answer = ans({ store: "Made-up Garden Shop", date: "2026-02-10", lines: [
      { text: "TOMATO SD CHEROKEE PRPL", seed: true, crop: "Tomato", variety: "Cherokee Purple", company: "Made-up Seed Co", qty: 1 },
      { text: "POTTING MIX 8QT", seed: false, crop: "", variety: "", company: "", qty: 1 },
      { text: "SPINACH BLOOMSDALE", seed: true, crop: "Spinach", variety: "Bloomsdale", company: "", qty: 2 },
      { text: "GARDEN GLOVES", seed: false, qty: 1 }] });
    await S.ctx.gspRead();
    const rq = JSON.parse(S.fetches[0][1].body), L = S.f().lines, t = textOf(S);
    ok("one call with the photo and the RECEIPT prompt", S.fetches.length === 1 && rq.messages[0].content[1].text === SP.RECEIPT_PROMPT);
    ok("the two seed lines become packet lines (matched), the two others are not lines", L.length === 2 && L[0].crop === "tomato" && L[1].crop === "spinach" && /✓ Found 2 seed lines/.test(t));
    ok("…left alone: “Left alone — 2 lines that aren't seeds”, with the plain hint and 💰 Open Money", /Left alone — 2 lines that aren't seeds/.test(t) && /POTTING MIX 8QT/.test(t) && /The whole receipt can be added under 💰 Money/.test(t) && /gspMoney\(\)/.test(S.html()));
    ok("…where it came from: the seed company when printed, else the store; the receipt line is shown; ×2 kept as a note", L[0].from === "Made-up Seed Co" && L[1].from === "Made-up Garden Shop" && /On the receipt: “SPINACH BLOOMSDALE” ×2/.test(t));
    ok("…a receipt has no packed-for year: both left empty, with the receipt hint", L.every(l => l.year === "") && /A receipt doesn't show the packed-for year/.test(t));
    ok("nothing written yet", S.writes.length === 0);
    S.ctx.gspSet(0, "year", "2026"); S.ctx.gspSet(1, "year", "2025"); S.ctx.gspSave();
    ok("Save: TWO packet records, one per seed line — nothing for the potting mix or the gloves", S.writes.length === 2 && S.writes.every(x => SEEDPATH.test(x.path)) && S.writes[0].val.crop === "tomato" && S.writes[1].val.crop === "spinach" && S.writes[1].val.from === "Made-up Garden Shop" && !S.writes.some(x => /money/.test(x.path)));
    allW.push(...S.writes);
    S.ctx.gdnSeedPhoto("receipt"); S.load(); S.T.draw(); S.photo();
    S.answer = ans({ store: "Shop", lines: [{ text: "RAKE", seed: false, qty: 1 }] }); await S.ctx.gspRead();
    ok("a receipt with no seed lines: says so, no Save button, only the hint", /No seed lines on that one/.test(textOf(S)) && !/gspSave/.test(S.html()) && /under 💰 Money/.test(textOf(S)));
    S.ctx.gspMoney();
    ok("💰 Open Money goes to the Money tab and closes the check screen", S.T.sec() === "money" && S.f() === null);
  }

  console.log("\n── → 🫘 Add to my seeds on a 💰 Money seed line ──");
  {
    const S = gready();
    S.ctx.gdnSec("money"); S.load();
    const REC = { "r-mon001": { store: "Made-up Garden Shop", iso: "2026-03-01", lines: [{ t: "Tomato seeds Cherokee Purple", p: 3.5, cat: "seeds" }, { t: "Compost", p: 8, cat: "soil" }, { t: "Bean seed", p: 2.99, cat: "seeds" }], photoCount: 0, ts: 1 } };
    S.serve("money/receipts", REC); S.serve("money/budget", null);
    S.ctx.gdmOpen("r-mon001"); S.T.draw();
    const n = (S.html().match(/→ 🫘 Add to my seeds/g) || []).length;
    ok("an open 💰 Money receipt: “→ 🫘 Add to my seeds” on each seed line, not on the compost", n === 2 && /gdmToSeeds\(&#39;r-mon001&#39;,0\)/.test(S.html()) && !/gdmToSeeds\(&#39;r-mon001&#39;,1\)/.test(S.html()));
    ok("…this file is not loaded by drawing the button", S.files().indexOf("gardenseedphoto.js") < 0);
    S.ctx.gdmToSeeds("r-mon001", 1);
    ok("the compost line can't be sent", S.T.sec() === "money");
    S.ctx.gdmToSeeds("r-mon001", 0); S.load(); S.T.draw();
    const L = S.f() && S.f().lines, t = textOf(S);
    ok("tapping it opens 🫘 Seeds with that one line to check: matched Tomatoes, from the store, no variety or year guessed", S.T.sec() === "seeds" && /🫘 A seed line from 💰 Money/.test(t) && L.length === 1 && L[0].crop === "tomato" && L[0].from === "Made-up Garden Shop" && L[0].variety === "" && L[0].year === "");
    ok("…nothing read (no photo, no ✨ Read it, no call), nothing written", !/✨ Read it/.test(S.html()) && !/＋ 📷/.test(S.html()) && S.fetches.length === 0 && S.writes.length === 0);
    S.ctx.gspSet(0, "variety", "Cherokee Purple"); S.ctx.gspSet(0, "year", "2026"); S.ctx.gspSave();
    ok("Save: ONE ordinary packet record; the receipt itself untouched", S.writes.length === 1 && SEEDPATH.test(S.writes[0].path) && J(Object.keys(S.writes[0].val).sort()) === J(["crop", "from", "left", "place", "ts", "variety", "year"]));
    S.ctx.gdnSec("money"); S.ctx.gdmOpen("r-mon001"); S.ctx.gdmToSeeds("r-mon001", 2); S.T.draw();
    ok("“Bean seed” → not matched, the beans offered (she picks)", S.f().lines[0].crop === "" && /⚠ Not matched — “Bean seed”/.test(textOf(S)));
    allW.push(...S.writes);
  }

  console.log("\n── who: Dad can; a kid's device gets nothing; a dry run never reads and never writes ──");
  {
    const D = gready({ mom: false, kiosk: true, role: "dad" });
    ok("Dad sees 📷 and 🧾", /📷 From a photo/.test(D.html()) && /🧾 From a receipt/.test(D.html()));
    D.ctx.gdnSeedPhoto("packet"); D.load(); D.T.draw(); D.photo();
    D.answer = ans({ packets: [{ crop: "Beets", variety: "Detroit Dark Red", year: 2026, company: "" }] });
    await D.ctx.gspRead(); D.ctx.gspSave();
    ok("Dad: reads and saves a packet (one record)", D.fetches.length === 1 && D.writes.length === 1 && D.writes[0].val.crop === "beet");
    allW.push(...D.writes);
  }
  {
    const K = gboot({ mom: false }); K.open();
    K.ctx.gdnSeedPhoto("packet"); K.ctx.gdnSeedPhoto("receipt");
    ok("a kid's device: the page is locked; 📷 / 🧾 load nothing, read nothing, write nothing", /Mom and Dad only/.test(K.html()) && K.scripts.length === 0 && K.listens.length === 0 && K.writes.length === 0 && K.fetches.length === 0);
    const S = gready();
    S.ctx.gdnSeedPhoto("packet"); S.load(); S.T.draw(); S.photo();
    S.answer = ans({ packets: [{ crop: "Tomato", variety: "X", year: 2026, company: "" }] }); await S.ctx.gspRead();
    S.mom = false;   // the same device, no longer Mom (her session ended)
    S.ctx.gspSave(); S.ctx.gspCrop(0, "carrot");
    ok("…and if Mom's session ends mid-check, Save writes nothing and the screen is gone", S.writes.length === 0 && S.T.put("garden/seeds/sabc", { crop: "tomato", left: "full", year: 2026 }) === false && !/gspSave/.test((S.T.draw(), S.html())));
  }
  {
    const Y = gready({ dry: true });
    Y.ctx.gdnSeedPhoto("packet"); Y.load(); Y.T.draw(); Y.photo();
    ok("dry run: no ✨ Read it — it says it's a dry run and nothing is saved", !/✨ Read it/.test(Y.html()) && /dry run/.test(Y.html()) && /isn't read here/.test(Y.html()));
    Y.answer = ans({ packets: [{ crop: "Tomato", variety: "X", year: 2026, company: "" }] }); await Y.ctx.gspRead();
    ok("dry run: the reader is never called", Y.fetches.length === 0 && Y.f().lines.length === 0);
    Y.ctx.gdnSec("money"); Y.load(); Y.serve("money/receipts", { "r-mon002": { store: "S", iso: "2026-03-01", lines: [{ t: "Okra seed", p: 3, cat: "seeds" }], photoCount: 0, ts: 1 } }); Y.serve("money/budget", null);
    Y.ctx.gdmToSeeds("r-mon002", 0); Y.load(); Y.ctx.gspSet(0, "year", "2026"); Y.ctx.gspSave();
    ok("dry run: Save (from a 💰 Money line) writes nothing to the database", Y.writes.length === 0 && Y.fetches.length === 0);
  }

  console.log("\n── loaded only when asked ──");
  {
    const S = gready();
    ["week", "crops", "seeds", "harvest", "money", "mine"].forEach(k => { S.ctx.gdnSec(k); S.load(); S.serve("money/receipts", null); S.serve("money/budget", null); S.T.draw(); });
    ok("📅 This week, 🌱 Crops, 🫘 Seeds, 🥕 Harvest, 💰 Money, ⚙ My garden: this file is never loaded until a button is tapped", S.files().indexOf("gardenseedphoto.js") < 0);
    const N = gboot(); N.ctx.gardenNowLines(); N.serve("picks", { tomato: { on: true } }); N.load(); ["place", "dates", "plantings", "snooze"].forEach(k => N.serve(k, null)); N.ctx.gardenNowLines(); N.load();
    ok("the 🔴 NOW line: never", N.files().indexOf("gardenseedphoto.js") < 0);
    S.ctx.gdnSec("seeds"); S.ctx.gdnSeedPhoto("packet"); S.load(); S.T.draw();
    ok("leaving 🫘 Seeds closes the check screen", (S.ctx.gdnSec("crops"), S.f() === null && !S.T.spAsk()));
    S.ctx.gdnSec("seeds"); S.ctx.gdnSeedPhoto("packet"); S.load(); S.ctx.gdnSeedAdd();
    ok("＋ Add a packet (or “I have it”) takes the photo screen's place", S.f() === null && /＋ A packet of seed/.test(S.html()));
  }

  ok("every write in these flows is one packet at garden/seeds/<id> (" + allW.length + ")", allW.length >= 10 && allW.every(w => SEEDPATH.test(w.path)), allW.map(w => w.path).filter(p => !SEEDPATH.test(p)));
  const G = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8"), hook = G.slice(G.indexOf("// GARDENSEEDPHOTOHOOK_START"), G.indexOf("// GARDENSEEDPHOTOHOOK_END"));
  ok("garden.js: one marked hook block; it writes only through put(); this file is in FILES and never in wake()", hook.length > 500 && !/db\.ref|\.set\(|\.remove\(/.test(hook) && /seedphoto:\{f:"gardenseedphoto\.js"/.test(G) && !/function wake\(\)\{[^\n]*seedphoto/.test(G));
  ok("index.html is untouched by this step (never names the file)", !/gardenseedphoto/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(1); });
