/*
 * Node tests for 🎂 People & dates, step 3 (her ask 2026-12-02: "a master birthday list … reminders … anniversaries and any other
 * important date type things that are important for making sure you shop"; her "also do all next steps" 2026-12-04) —
 * gifts.js PEOPLEDATES3_START … PEOPLEDATES3_END + the lines tagged PEOPLEDATES3 (gifts.js and index.html).
 *   · 🗓 the month batch: from the 25th, next month's dates / cards / presents counted right; Mom only in 🔴 NOW; never a present's name
 *   · 🛒 Add cards and stamps: through grCreate with a back-link, once; a second tap adds only what changed; nothing in dry-run
 *   · ✓ Done ends it for that month (one leaf, ↩ Undo), next year starts clean
 *   · floating dates (Nth weekday, the last one) for 2024–2030 incl. leap years, the quick picks; one-time dates drop after they pass
 *   · the person form saves when / nth / date as leaves in the person's ONE update
 *   · 🎂 marks on the Month calendar: only Mom, only with gifts.js already in, never a load, nothing for kids / Dad / the TV
 *   · the control is THIS tree with the feature taken out (the block removed and every tagged line undone, each pair found once):
 *     step 1 and step 2 give the same list, lines, person page and saves for people and dates without the new fields
 *   run:  node test_people_dates3.js
 *   (test_people_remind.js builds its own control with strip3 from here: step 3 is built on step 2, so it comes out with it.)
 */
const fs = require("fs"), path = require("path"), vm = require("vm");

// ── the control: this gifts.js / index.html with PEOPLEDATES3 taken out ──────────────────────────────────────────────────────────
const PAIRS = [   // [as it is with the feature, as it is without] — every tagged line outside the block
  ["gets:pdGets(x.gets)},pdParse(x.date),pd3Row(x)));   // PEOPLEDATES3: + how often (Nth weekday / once)\n",
   "gets:pdGets(x.gets)},pdParse(x.date)));\n"],
  ["    const r=pd3Str(x);if(r.err){toast(r.err);return null;}   // PEOPLEDATES3: every year, Nth weekday or once\n",
   "    const r=pdDateStr(x);if(r.err){toast(r.err);return null;}\n"],
  ["    if(!o){const rec=Object.assign({kind},pd3Rec(r),{ts:Date.now()});if(label)",
   "    if(!o){const rec={kind,date:r.date,ts:Date.now()};if(label)"],
  ["rec.gets=gets;up[\"dates/\"+uid()+i]=rec;continue;}   // PEOPLEDATES3: date | when+nth | when+date\n",
   "rec.gets=gets;up[\"dates/\"+uid()+i]=rec;continue;}\n"],
  ["    pd3Up(up,p,o,r);   // PEOPLEDATES3: date / when / nth — only the leaves that changed\n",
   "    if(o.date!==r.date)up[p+\"date\"]=r.date;\n"],
  ["  pdDates(p).forEach(x=>{const nb=pd3Next(x,start);",
   "  pdDates(p).forEach(x=>{const nb=nextBday(x.date,start);"],
  ["iso:nb.iso,gets:pdGets(x.gets)});});   // PEOPLEDATES3: pd3Next — a floating or one-time date too\n  return out;\n}\n",
   "iso:nb.iso,gets:pdGets(x.gets)});});\n  return out;\n}\n"],
  ["  const prL=prLines(t).filter(r=>inCat(person(r.pid)||{}));h+=prCard(prL);   // PEOPLEREMIND: ⏰ what's due, at the top (the category chip filters it too)\n  h+=pd3Card(t);   // PEOPLEDATES3: 🗓 next month's cards and presents, from the 25th\n",
   "  const prL=prLines(t).filter(r=>inCat(person(r.pid)||{}));h+=prCard(prL);   // PEOPLEREMIND: ⏰ what's due, at the top (the category chip filters it too)\n"],
  ["      pd3DateRow(i,x)+pdTicks(i,x.gets)+'</div>';   // PEOPLEDATES3: how often + the day (step 1's month / day / year row for an every-year date)\n",
   "      '<div class=\"pd-edr\"><select onchange=\"gfPdSet('+i+',\\'m\\',this.value)\"><option value=\"\">Month</option>'+PD_MONTHS.map((n,j)=>'<option value=\"'+(j+1)+'\"'+(+x.m===j+1?\" selected\":\"\")+'>'+n+'</option>').join(\"\")+'</select>'+\n      '<select onchange=\"gfPdSet('+i+',\\'d\\',this.value)\"><option value=\"\">Day</option>'+Array.from({length:31},(_,j)=>'<option value=\"'+(j+1)+'\"'+(+x.d===j+1?\" selected\":\"\")+'>'+(j+1)+'</option>').join(\"\")+'</select>'+\n      '<input inputmode=\"numeric\" maxlength=\"4\" placeholder=\"Year (if known)\" value=\"'+esc(x.y)+'\" oninput=\"gfPdSet('+i+',\\'y\\',this.value)\"></div>'+pdTicks(i,x.gets)+'</div>';\n"],
  ["label:x.label||\"\",date:x.date,when:x.when,nth:x.nth,gets:pdGets(x.gets)}));   // PEOPLEDATES3: + when, nth\n",
   "label:x.label||\"\",date:x.date,gets:pdGets(x.gets)}));\n"],
  ["      const nb=pd3Next(e,from);if(!nb)return;   // PEOPLEDATES3: a floating or one-time date too\n",
   "      const nb=nextBday(e.date,from);if(!nb)return;\n"]
];
const HPAIRS = [   // index.html
  ["  const dinnerOf=_calDinnerOf;\n  // 🎂 PEOPLEDATES3 (her yes 2026-12-04): 🎂/💍/⭐ on the day number — asked of gifts.js ONLY if it's already here (never loads it),\n  // only on Mom's Schedule Month; gifts.js answers {} unless Mom is here and the gift list is in. Worked out each time, never saved.\n  const _pdm=(!kidMode&&typeof tab!=='undefined'&&tab==='moms-plan'&&typeof mpSubView!=='undefined'&&mpSubView==='cal'&&typeof momHere==='function'&&momHere()&&typeof gfPdCalMarks==='function')?(gfPdCalMarks(year,month+1)||{}):{};\n",
   "  const dinnerOf=_calDinnerOf;\n"],
  ["       '<span class=\"gmd-num\">'+d+(_pdm[iso]?'<span style=\"font-size:9px;margin-left:2px\" title=\"'+esc(_pdm[iso].t)+'\">'+_pdm[iso].m+'</span>':'')+'</span>'+   // 🎂 PEOPLEDATES3\n",
   "       '<span class=\"gmd-num\">'+d+'</span>'+\n"],
];
const count = (s, x) => s.split(x).length - 1;
function blockOf(src) { const a = src.indexOf("// PEOPLEDATES3_START"), b = src.indexOf("// PEOPLEDATES3_END"); return a >= 0 && b > a ? src.slice(a, src.indexOf("\n", b) + 1) : ""; }
function strip3(src) {   // gifts.js without step 3 — each pair must be there exactly once
  const B = blockOf(src); if (!B) throw new Error("no PEOPLEDATES3 block");
  let out = src.replace(B, "");
  PAIRS.forEach(p => { if (count(out, p[0]) !== 1) throw new Error("PEOPLEDATES3 pair not found once: " + p[0].slice(0, 60)); out = out.replace(p[0], p[1]); });
  return out;
}
function strip3Html(h) { let out = h; HPAIRS.forEach(p => { if (count(out, p[0]) !== 1) throw new Error("index pair not found once: " + p[0].slice(0, 60)); out = out.replace(p[0], p[1]); }); return out; }
module.exports = { strip3, strip3Html, PAIRS, HPAIRS };
if (require.main === module) main();

function main() {
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const BLOCK = blockOf(SRC);
let CONTROL = null, CHTML = null; try { CONTROL = strip3(SRC); } catch (e) { console.log("  " + e.message); } try { CHTML = strip3Html(HTML); } catch (e) { console.log("  " + e.message); }

// ── a vm world ─────────────────────────────────────────────────────────────────────────────────────────────
function el(id, here) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector(q) { return here && q === "#gf-page" ? {} : null; }, style: {}, focus() {}, appendChild() {} }; }
function makeCtx(src) {
  const S = { writes: [], toasts: [], dry: false, mom: true, kiosk: false, tv: false, corner: false, today: "2026-12-10", LS: {}, gr: [] };
  const nodes = {};
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { S.writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { S.writes.push({ op: "remove", path: p }); }, push(v) { S.writes.push({ op: "push", path: p, val: v }); }, on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
  const grData = { items: {} };
  const grCreate = (p, src, stores) => { const id = "gi" + (S.gr.length + 1); S.gr.push({ id, p: JSON.parse(JSON.stringify(p)), src: JSON.parse(JSON.stringify(src)), stores }); grData.items[id] = { name: p.name }; return id; };
  const ctx = { console, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk, _kiosk: () => S.tv, _kioskK: () => S.corner, _kioskR: () => false,
    gwShowToast: m => S.toasts.push(m), confirm: () => true, grCreate, grData,
    HA_LS: { getItem: k => (k in S.LS ? S.LS[k] : null), setItem: (k, v) => { S.LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts", scrollTo() {} };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'kidA',name:'Rowan',color:'#2563eb'},{id:'kidB',name:'Tess',color:'#16a34a'}];", ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, T: ctx._gfTest, P: ctx._prTest, D3: ctx._pd3Test, R: ctx._gfRemTest };
}
const N = makeCtx(SRC), W = N.ctx, T = N.T, P = N.P, D3 = N.D3, S = N.S;
let C = null; try { C = makeCtx(CONTROL); } catch (e) { console.log("  control did not run: " + e.message); }
const root = el("content");
const clone = o => JSON.parse(JSON.stringify(o));
function reset(d, today, w) { w = w || N; w.S.writes.length = 0; w.S.toasts.length = 0; w.S.gr.length = 0; w.S.dry = false; w.S.mom = true; w.S.kiosk = false; w.S.tv = false; w.S.corner = false; w.S.today = today || "2026-12-10";
  w.T.setData(clone(d || {})); w.T.reset(); w.T.setRoot(root, "<nav/>"); if (w.P) w.P.resetUndo(); w.R.setOn(true); }
const nonLog = () => S.writes.filter(x => x.path !== "gifts/log");
// GIFTAUTOALL (2026-12-24): each tap saves by itself, so a visit's updates are read together, as the database would end up
const visit = () => { const o = {}; nonLog().forEach(w => Object.keys(w.val || {}).forEach(k => { const m = /^(dates\/[^/]+)\/(?:(gets)\/)?([^/]+)$/.exec(k), r = m && o[m[1]];
  if (!r) { o[k] = w.val[k]; return; } const at = m[2] ? (r.gets = r.gets || {}) : r; if (w.val[k] == null) delete at[m[3]]; else at[m[3]] = w.val[k]; if (r.gets && !Object.keys(r.gets).length) delete r.gets; })); return o; };
const onlyOn = p => nonLog().length > 0 && nonLog().every(w => w.op === "update" && w.path === p);
const addD = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const ALL = { present: true, card: true, text: true, call: true };
// an independent Nth-weekday: walk the month's days
function nthByWalk(y, m, wd, n) { const hits = []; for (let d = 1; d <= 31; d++) { const x = new Date(y, m - 1, d, 12); if (x.getMonth() !== m - 1) break; if (x.getDay() === wd) hits.push(d); } const d = n === 5 ? hits[hits.length - 1] : hits[n - 1]; return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"); }

console.log("\n# the block + the control (this tree, the feature taken out)");
{
  const A = SRC.indexOf("// PEOPLEDATES3_START"), B = SRC.indexOf("// PEOPLEDATES3_END");
  ok("marked block PEOPLEDATES3_START … PEOPLEDATES3_END, once", A > 0 && B > A && SRC.indexOf("// PEOPLEDATES3_START", A + 1) < 0 && SRC.indexOf("// PEOPLEDATES3_END", B + 1) < 0);
  ok("…cites her words and the dates", /making sure you shop/.test(BLOCK) && /2026-12-02/.test(BLOCK) && /2026-12-04/.test(BLOCK));
  ok("…sits after PEOPLEREMIND_END (it is built on step 2)", A > SRC.indexOf("// PEOPLEREMIND_END"));
  ok("…never calls db itself (writes go through write() and grCreate)", !/db\.ref/.test(BLOCK));
  ok("every tagged before/after pair in gifts.js is found exactly once", PAIRS.every(p => count(SRC, p[0]) === 1), PAIRS.map(p => count(SRC, p[0])));
  ok("every tagged pair in index.html is found exactly once", HPAIRS.every(p => count(HTML, p[0]) === 1), HPAIRS.map(p => count(HTML, p[0])));
  ok("every gifts.js line that says PEOPLEDATES3 is in the block or a pair", SRC.split("\n").filter(l => l.indexOf("PEOPLEDATES3") >= 0).every(l => BLOCK.indexOf(l) >= 0 || PAIRS.some(p => p[0].indexOf(l) >= 0 || l.indexOf(p[0].replace(/\n$/, "")) >= 0)));
  ok("every index.html line that says PEOPLEDATES3 is in a pair", HTML.split("\n").filter(l => l.indexOf("PEOPLEDATES3") >= 0).every(l => HPAIRS.some(p => p[0].indexOf(l) >= 0)));
  ok("the control has no PEOPLEDATES3 left and no pd3 / gfPd3 / gfPdCalMarks", !!CONTROL && CONTROL.indexOf("PEOPLEDATES3") < 0 && !/\bpd3|gfPd3|gfPdCalMarks/.test(CONTROL));
  ok("the control index.html has none either", !!CHTML && CHTML.indexOf("PEOPLEDATES3") < 0 && CHTML.indexOf("gfPdCalMarks") < 0);
  ok("the control runs (and has steps 1 and 2)", !!(C && C.T && C.P && C.T.pd));
  ok("the control has no step 3: no marks, no batch, no test hook", !!C && typeof C.ctx.gfPdCalMarks !== "function" && !C.ctx._pd3Test && typeof C.ctx.gfPd3Add !== "function");
  const blk = (s, n) => { const i = s.indexOf("// " + n + "_START"), j = s.indexOf("// " + n + "_END"); return i >= 0 && j > i ? s.slice(i, j) : null; };
  ["GIFTS_REMIND", "GIFTS_OCC", "GIFTS_DAD"].forEach(n => ok(n + " is byte-for-byte the control's", blk(SRC, n) && blk(SRC, n) === blk(CONTROL, n)));
  ok("gifts.js grows by under 14 KB", SRC.length - CONTROL.length < 14000, SRC.length - CONTROL.length);
  ok("index.html grows by under 1 KB", Buffer.byteLength(HTML) - Buffer.byteLength(CHTML) < 1000, Buffer.byteLength(HTML) - Buffer.byteLength(CHTML));
  ok("no regex lookbehind in the block", !/\(\?<[=!]/.test(BLOCK));
  ok("no family names in the block", !/Lincoln|Ellis|Lucy|Julian|Adrienne/.test(BLOCK));
}

console.log("\n# floating dates: the Nth weekday (and the last one), 2024–2030, leap years");
{
  const PICK = {}; D3.PICKS.forEach(p => { PICK[p[0]] = p[1]; });
  ok("quick picks: Mother's Day = 2nd Sunday of May, Father's Day = 3rd Sunday of June, Thanksgiving = 4th Thursday of November",
    PICK["Mother's Day"] === "05-2-0" && PICK["Father's Day"] === "06-3-0" && PICK["Thanksgiving"] === "11-4-4");
  const MD = { 2024: "2024-05-12", 2025: "2025-05-11", 2026: "2026-05-10", 2027: "2027-05-09", 2028: "2028-05-14", 2029: "2029-05-13", 2030: "2030-05-12" };
  const FD = { 2024: "2024-06-16", 2025: "2025-06-15", 2026: "2026-06-21", 2027: "2027-06-20", 2028: "2028-06-18", 2029: "2029-06-17", 2030: "2030-06-16" };
  const TG = { 2024: "2024-11-28", 2025: "2025-11-27", 2026: "2026-11-26", 2027: "2027-11-25", 2028: "2028-11-23", 2029: "2029-11-22", 2030: "2030-11-28" };
  const at = (nth, from) => (D3.next({ when: "nth", nth }, from) || {}).iso;
  ok("Mother's Day 2024–2030 (2024 and 2028 are leap years)", Object.keys(MD).every(y => at("05-2-0", y + "-01-01") === MD[y]), Object.keys(MD).map(y => at("05-2-0", y + "-01-01")));
  ok("Father's Day 2024–2030", Object.keys(FD).every(y => at("06-3-0", y + "-01-01") === FD[y]));
  ok("Thanksgiving 2024–2030", Object.keys(TG).every(y => at("11-4-4", y + "-01-01") === TG[y]));
  ok("…and Thanksgiving agrees with step 2's postal holidays", Object.keys(TG).every(y => P.holiday(TG[y]) === "Thanksgiving Day"));
  ok("the last Tuesday of February: Feb 29 in 2028 (leap), Feb 23 in 2027, Feb 27 in 2024 (leap)", at("02-5-2", "2028-01-01") === "2028-02-29" && at("02-5-2", "2027-01-01") === "2027-02-23" && at("02-5-2", "2024-01-01") === "2024-02-27");
  ok("the 4th Thursday of February 2028 (leap) is the 24th, the last is the 24th too; Feb 2024's last Thursday is the 29th", at("02-4-4", "2028-01-01") === "2028-02-24" && at("02-5-4", "2028-01-01") === "2028-02-24" && at("02-5-4", "2024-01-01") === "2024-02-29");
  let bad = [];
  for (let y = 2024; y <= 2030; y++) for (let m = 1; m <= 12; m++) for (let wd = 0; wd <= 6; wd++) for (let n = 1; n <= 5; n++) {
    const want = nthByWalk(y, m, wd, n), got = at(String(m).padStart(2, "0") + "-" + n + "-" + wd, y + "-" + String(m).padStart(2, "0") + "-01");
    if (got !== want) bad.push([y, m, wd, n, got, want]);
  }
  ok("every month, weekday and which-one, 2024–2030, matches a walk through the days (2,940 dates)", bad.length === 0, bad.slice(0, 5));
  ok("on the day itself it's that day; the day after → next year", at("05-2-0", "2027-05-09") === "2027-05-09" && at("05-2-0", "2027-05-10") === "2028-05-14");
  ok("from Dec 31 → next year's", at("11-4-4", "2027-12-31") === "2028-11-23");
  ok("year and no age on a floating date", (() => { const r = D3.next({ when: "nth", nth: "05-2-0" }, "2027-06-01"); return r.year === 2028 && r.age === null && r.days === 348; })());
  ok("a broken rule gives nothing", ["13-1-0", "00-1-0", "05-6-0", "05-0-0", "05-1-7", "5-1-0", "", "x"].every(s => D3.next({ when: "nth", nth: s }, "2027-01-01") === null));
  ok("an every-year date (no 'when') still goes through step 1's nextBday", JSON.stringify(D3.next({ date: "--03-20" }, "2027-01-01")) === JSON.stringify({ iso: "2027-03-20", year: 2027, age: null, days: 78 }));
}

console.log("\n# one-time dates");
{
  ok("before and on the day: that day; the day after: nothing", D3.next({ when: "once", date: "2027-01-30" }, "2027-01-01").iso === "2027-01-30" &&
    D3.next({ when: "once", date: "2027-01-30" }, "2027-01-30").iso === "2027-01-30" && D3.next({ when: "once", date: "2027-01-30" }, "2027-01-31") === null);
  ok("a one-time date without a year is nothing", D3.next({ when: "once", date: "--01-30" }, "2027-01-01") === null);
  const d = { people: { "p-oz": { name: "Oz Once", group: "friends", birthday: "--08-08", dates: { d3: { kind: "other", label: "Recital", when: "once", date: "2027-01-30", gets: { present: true, card: true }, ts: 1 } } } } };
  reset(d, "2027-01-10");
  ok("the 🎂 list shows it in its month", /Recital/.test(T.pd.view("2027-01-10")));
  ok("…the person's page too", /Recital/.test(T.pd.line(T.people().find(p => p.id === "p-oz"))));
  ok("…once its 7 belated days are over it's gone from the list (and 12 months on it never comes back)", (S.today = "2027-02-07", !/Recital/.test(T.pd.view("2027-02-07"))) && !/Recital/.test(T.pd.view("2027-12-01")));
  S.today = "2027-01-31"; ok("…and from the person's page the day after", !/Recital/.test(T.pd.line(T.people().find(p => p.id === "p-oz"))));
  const on = t => P.lines(t, 9).filter(r => r.key === "d3").map(r => r.what).sort().join(",");
  ok("reminders: mailed in the US → present from Sat Jan 16 (mail-by Sat Jan 23), have a card from Jan 20, mail it from Jan 21", on("2027-01-15") === "" && on("2027-01-16") === "present" && on("2027-01-20") === "have,present" && on("2027-01-21") === "have,mail,present", [on("2027-01-15"), on("2027-01-16"), on("2027-01-20"), on("2027-01-21")]);
  ok("…belated for 7 days (Feb 6), then gone (Feb 7)", /belated/.test((P.lines("2027-02-06", 9).find(r => r.key === "d3") || {}).text || "") && on("2027-02-07") === "");
  let again = 0; for (let t = "2027-02-07"; t <= "2028-03-01"; t = addD(t, 1)) if (on(t)) again++;
  ok("…and never again (checked every day to March 2028)", again === 0, again);
  reset(d, "2027-01-26");
  ok("the month batch counts it only in its own month (Feb 2027: nothing)", D3.batch("2027-01-26") === null);
  reset(d, "2026-12-26");
  ok("…Jan 2027: 1 date, 1 card, 1 present", D3.batch("2026-12-26").text === "🗓 January has 1 date: 1 card, 1 present", D3.batch("2026-12-26"));
  ok("…Jan 2028: nothing", D3.batch("2027-12-26") === null);
}

// January 2027's dates
const JAN = () => ({ people: {
  k_kidA: { birthday: "2018-01-09", bdayGets: { card: true, present: true }, ship: "hand" },
  "p-gma": { name: "Gran Ada", group: "mom", birthday: "--01-20", bdayGets: { card: true } },
  "p-ned": { name: "Ned Fox", group: "dad", ship: "far", dates: { d1: { kind: "anniversary", date: "1990-01-15", gets: { card: true, present: true }, ts: 1 } } },
  "p-pia": { name: "Pia Lu", group: "friends", birthday: "--01-03", bdayGets: { text: true } },
  "p-mo": { name: "Mo Day", group: "friends", ship: "near", dates: { d2: { kind: "other", label: "Founders day", when: "nth", nth: "01-3-1", gets: { card: true }, ts: 2 } } },
  "p-oz": { name: "Oz Once", group: "friends", dates: { d3: { kind: "other", label: "Recital", when: "once", date: "2027-01-30", gets: { present: true }, ts: 3 }, d4: { kind: "other", label: "Old show", when: "once", date: "2026-01-30", gets: { card: true }, ts: 4 } } },
  "p-feb": { name: "Fen Feb", group: "friends", birthday: "--02-02", bdayGets: { card: true } },
  "p-dec": { name: "Dee Dec", group: "friends", birthday: "--12-28", bdayGets: { card: true, present: true } },
  "p-x": { name: "  ", birthday: "--01-05", bdayGets: { card: true } } },
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", ts: 1 } },
  items: { i1: { occ: "x", pids: ["k_kidA"], sec: "parents", name: "Secret Robot Kit", status: "here", paid: 49.99, ts: 1 } } });

console.log("\n# 🗓 the month batch: which days, which dates, what it counts");
{
  reset(JAN(), "2026-12-24");
  ok("Dec 24: no line yet", D3.batch("2026-12-24") === null);
  const b = D3.batch("2026-12-25");
  ok("Dec 25: 'January has 6 dates: 4 cards, 3 presents'", b && b.text === "🗓 January has 6 dates: 4 cards, 3 presents", b && b.text);
  ok("…counts: a kid's birthday, an anniversary, a text-only birthday, a floating date (3rd Monday = Jan 18), a one-time date; not last year's one-time date, February, December or a nameless person",
    b && b.n === 6 && b.cards.length === 4 && b.presents === 3 && b.cards.every(c => c.iso.slice(0, 7) === "2027-01"));
  ok("…the cards, by day: Rowan 9th (handed over), Ned 15th, Mo 18th, Gran 20th", b && JSON.stringify(b.cards.map(c => [c.item, c.iso, c.mailed])) === JSON.stringify([
    ["Birthday card for Rowan", "2027-01-09", false], ["Anniversary card for Ned Fox", "2027-01-15", true], ["Founders day card for Mo Day", "2027-01-18", true], ["Birthday card for Gran Ada", "2027-01-20", true]]), b && b.cards);
  ok("…3 of them mailed → stamps", b && b.mailed === 3 && b.stampsTodo === true);
  ok("every day Dec 25–31 has it; Jan 1–24 has none", ["2026-12-25", "2026-12-28", "2026-12-31"].every(t => D3.batch(t)) && ["2027-01-01", "2027-01-10", "2027-01-24"].every(t => !D3.batch(t)));
  ok("Jan 25: February's line ('1 date: 1 card')", D3.batch("2027-01-25").text === "🗓 February has 1 date: 1 card");
  ok("Nov 25: December's (Dee: 1 card, 1 present)", D3.batch("2026-11-25").text === "🗓 December has 1 date: 1 card, 1 present");
  ok("Dec 25 2027 → January 2028: the once date is gone, the floating one is Jan 17", (() => { const c = D3.batch("2027-12-25"); return c && c.text === "🗓 January has 5 dates: 4 cards, 2 presents" && c.cards.some(x => x.iso === "2028-01-17"); })(), D3.batch("2027-12-25"));
  reset({ people: { a: { name: "Al Text", birthday: "--01-04", bdayGets: { text: true, call: true } } } });
  ok("dates with no card and no present → no line", D3.batch("2026-12-27") === null);
  reset({ people: { a: { name: "Al Gift", birthday: "--01-04", bdayGets: { present: true } } } }, "2026-12-27");
  const h = D3.card("2026-12-27");
  ok("only presents: the line, no 🛒 button, ✓ Done", /January has 1 date: 1 present/.test(h) && !/gfPd3Add/.test(h) && /gfPd3Done\(\)">✓ Done</.test(h));
  reset({ people: { a: { name: "Al Hand", birthday: "--01-04", bdayGets: { card: true }, ship: "hand" } } }, "2026-12-27");
  ok("only handed-over cards: '🛒 Add cards' (no stamps)", /onclick="gfPd3Add\(\)">🛒 Add cards</.test(D3.card("2026-12-27")) && D3.batch("2026-12-27").stampsTodo === false);
}

console.log("\n# 🔴 NOW and the 🎂 list: Mom only, never a present's name");
{
  reset(JAN(), "2026-12-26");
  const L = W.giftNowLines(), mine = L.filter(r => /^🗓/.test(r.text));
  ok("NOW has the batch line once, opening the 🎂 list", mine.length === 1 && mine[0].view === "dates" && mine[0].kind === "people" && mine[0].occ === "", mine);
  ok("…after everything that was there before (the control's lines, in order)", (reset(JAN(), "2026-12-26", C), JSON.stringify(L.slice(0, -1)) === JSON.stringify(C.ctx.giftNowLines())));
  ok("nothing in NOW names a present", !L.some(r => /Robot/.test(r.text)));
  S.mom = false; ok("not Mom: no batch line", !W.giftNowLines().some(r => /^🗓/.test(r.text)));
  S.mom = true; S.kiosk = true; ok("Dad's TV (?kiosk=dad): none", W.giftNowLines().length === 0);
  S.kiosk = false; S.today = "2026-12-24"; ok("Dec 24: not in NOW", !W.giftNowLines().some(r => /^🗓/.test(r.text)));
  const F = makeCtx(SRC); F.S.today = "2026-12-26";
  ok("Mom, before gifts/ is in: [] (the same loading rule)", F.ctx.giftNowLines().length === 0);
  reset(JAN(), "2026-12-26"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  ok("the 🎂 list has it at the top with '🛒 Add cards and stamps' and '✓ Done'", /🗓 January has 6 dates: 4 cards, 3 presents/.test(root.innerHTML) && /onclick="gfPd3Add\(\)">🛒 Add cards and stamps</.test(root.innerHTML) && /onclick="gfPd3Done\(\)">✓ Done</.test(root.innerHTML));
  ok("…and no present's name anywhere on the list", !/Robot/.test(root.innerHTML));
  ok("the batch card sits above the category chips; a category doesn't change it", root.innerHTML.indexOf("pd3-bat") < root.innerHTML.indexOf("gf-grps") && (W.gfPdCat("dad"), /January has 6 dates/.test(root.innerHTML)));
}

console.log("\n# 🛒 Add cards and stamps: grCreate with a back-link, once; a second tap adds only what changed");
{
  reset(JAN(), "2026-12-26"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  W.gfPd3Add();
  ok("one Shopping List line per card + one Stamps line (×3)", S.gr.length === 5 && JSON.stringify(S.gr.map(g => g.p.name)) === JSON.stringify(["Birthday card for Rowan", "Anniversary card for Ned Fox", "Founders day card for Mo Day", "Birthday card for Gran Ada", "Stamps"]) &&
    S.gr[4].p.qty === 3, S.gr.map(g => g.p));
  ok("…each through grCreate with the back-link: src '🎂 People & dates', ref {pd: '<month>/<person>_<date>'}", S.gr.every(g => g.src.k === "pd" && g.src.lbl === "🎂 People & dates" && g.stores === null) &&
    S.gr[0].p.ref.pd === "2027-01/k_kidA_bday" && S.gr[1].p.ref.pd === "2027-01/p-ned_d1" && S.gr[2].p.ref.pd === "2027-01/p-mo_d2" && S.gr[4].p.ref.pd === "2027-01/stamps");
  const w1 = nonLog();
  ok("ONE gifts write: update gifts/monthBatch/2027-01 with each card's list id and the stamps id", w1.length === 1 && w1[0].op === "update" && w1[0].path === "gifts/monthBatch/2027-01" &&
    JSON.stringify(w1[0].val) === JSON.stringify({ "cards/k_kidA_bday": "gi1", "cards/p-ned_d1": "gi2", "cards/p-mo_d2": "gi3", "cards/p-gma_bday": "gi4", stamps: "gi5" }), w1);
  ok("…this device's copy has it", JSON.stringify(T.data().monthBatch["2027-01"]) === JSON.stringify({ cards: { k_kidA_bday: "gi1", "p-ned_d1": "gi2", "p-mo_d2": "gi3", "p-gma_bday": "gi4" }, stamps: "gi5" }));
  ok("the list now says '4 cards and stamps on the Shopping List', no 🛒 button", /4 cards and stamps on the Shopping List/.test(root.innerHTML) && !/gfPd3Add/.test(root.innerHTML) && /✓ Done/.test(root.innerHTML));
  S.writes.length = 0; S.toasts.length = 0; W.gfPd3Add();
  ok("a second tap: nothing new → nothing added, nothing written", S.gr.length === 5 && S.writes.length === 0 && S.toasts[0] === "Already on the Shopping List", S.toasts);
  T.data().people["p-nia"] = { name: "Nia New", group: "friends", birthday: "--01-12", bdayGets: { card: true }, ship: "hand" };
  W.gfPdCat("");
  ok("a new card in January → '7 dates: 5 cards' and '🛒 Add 1 more card'", /January has 7 dates: 5 cards, 3 presents/.test(root.innerHTML) && /onclick="gfPd3Add\(\)">🛒 Add 1 more card</.test(root.innerHTML));
  S.writes.length = 0; W.gfPd3Add();
  ok("…that tap adds only that card (no second Stamps line)", S.gr.length === 6 && S.gr[5].p.name === "Birthday card for Nia New" && nonLog().length === 1 && JSON.stringify(nonLog()[0].val) === JSON.stringify({ "cards/p-nia_bday": "gi6" }), nonLog());
  reset(JAN(), "2026-12-26"); S.dry = true; W.gfPd3Add();
  ok("dry-run: nothing on the Shopping List, nothing written", S.gr.length === 0 && S.writes.length === 0 && /Dry run/.test(S.toasts[0]));
  reset(JAN(), "2026-12-24"); W.gfPd3Add(); ok("before the 25th the tap does nothing", S.gr.length === 0 && S.writes.length === 0);
  reset(JAN(), "2026-12-26"); const gr = W.grCreate; W.grCreate = undefined; W.gfPd3Add();
  ok("no Shopping List on the page: nothing written, a toast", S.writes.length === 0 && /Shopping List isn't ready/.test(S.toasts[0])); W.grCreate = gr;
  ok("the person records are never touched by it", (reset(JAN(), "2026-12-26"), W.gfPd3Add(), JSON.stringify(T.data().people) === JSON.stringify(JAN().people)));
}

console.log("\n# ✓ Done for that month · ↩ Undo · next year clean");
{
  reset(JAN(), "2026-12-27"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  W.gfPd3Done();
  ok("ONE write: set gifts/remDone/_month/01/2027/batch (a time)", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "gifts/remDone/_month/01/2027/batch" && typeof S.writes[0].val === "number", S.writes);
  ok("the line is gone from the list and from NOW", !D3.batch("2026-12-27") && !/pd3-bat/.test(root.innerHTML) && !W.giftNowLines().some(r => /^🗓/.test(r.text)));
  ok("…for the rest of the month", !D3.batch("2026-12-31"));
  ok("↩ Undo shows for it", /✓ Done · 🗓 January has 6 dates[^<]*<\/span><button class="gf-tool gf-mini" onclick="gfPrUndo\(0\)">↩ Undo</.test(root.innerHTML));
  S.writes.length = 0; W.gfPrUndo(0);
  ok("Undo: ONE remove of the same leaf; the line is back", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "gifts/remDone/_month/01/2027/batch" && /pd3-bat/.test(root.innerHTML));
  W.gfPd3Done(); S.today = "2027-12-26";
  ok("next year's January starts clean", D3.batch("2027-12-26") && D3.batch("2027-12-26").ym === "2028-01");
  ok("step 2's person lines don't see the _month key", !P.lines("2027-01-09", 9).some(r => r.pid === "_month"));
  reset(JAN(), "2026-12-27"); S.dry = true; W.gfPd3Done(); ok("dry-run: nothing written", S.writes.length === 0);
}

console.log("\n# the person form: how often, quick picks, saved as leaves in the ONE update");
{
  reset(JAN(), "2026-12-10"); W.gfGoDates = 1; W.renderGifts(root, "<nav/>");
  W.gfEditPerson("p-gma"); W.gfPdAdd();
  ok("a new date row: 'Every year on this day' + month / day / 'Year (if known)'", /<option value="year" selected>Every year on this day/.test(root.innerHTML) && /placeholder="Year \(if known\)"/.test(root.innerHTML));
  W.gfPd3Pick(0, 0);
  const x = T.edit().form.dates[0];
  ok("🌷 quick pick Mother's Day → Other · 'Mother's Day' · every year on the 2nd Sunday of May", x.kind === "other" && x.label === "Mother's Day" && x.when === "nth" && x.m === "5" && x.n === "2" && x.wd === "0", x);
  ok("…the row shows Which / Day / of / Month and the picks (Mother's Day on)", /<option value="2" selected>2nd</.test(root.innerHTML) && /<option value="0" selected>Sunday</.test(root.innerHTML) && /<option value="5" selected>May</.test(root.innerHTML) &&
    /class="gf-pick on" onclick="gfPd3Pick\(0,0\)">Mother&#39;s Day</.test(root.innerHTML) && /gfPd3Pick\(0,1\)">Father&#39;s Day</.test(root.innerHTML) && /gfPd3Pick\(0,2\)">Thanksgiving</.test(root.innerHTML));
  W.gfPdTick(0, "card"); W.gfSave();
  let up = visit(), k = up && Object.keys(up).find(q => /^dates\//.test(q));
  ok("saved on the person only, the new date = {kind, when:'nth', nth:'05-2-0', ts, label, gets} — no date", onlyOn("gifts/people/p-gma") && k &&
    JSON.stringify(Object.assign({}, up[k], { ts: 0 })) === JSON.stringify({ kind: "other", when: "nth", nth: "05-2-0", ts: 0, label: "Mother's Day", gets: { card: true } }), up);
  ok("…the 🎂 list shows ⭐ Mother's Day on Sun May 9 2027", (W.gfGo && 0, (() => { const v = T.pd.view("2026-12-10"); const i = v.indexOf("May 2027"); return i > 0 && /pd-day">9<\/span><span class="gf-pn">Gran Ada<span class="gf-pc">⭐ Mother&#39;s Day/.test(v.slice(i)); })()));
  ok("…its card reminder works it out (have a card from Apr 29)", P.lines("2027-04-29", 9).some(r => r.pid === "p-gma" && r.what === "have" && /Mother's Day Sun May 9/.test(r.text)) && !P.lines("2027-04-28", 9).some(r => r.pid === "p-gma" && r.what === "have"));
  // the same record, unchanged → nothing about it
  S.writes.length = 0; W.gfEditPerson("p-gma"); const row = T.edit().form.dates.find(r => r.when === "nth");
  ok("the form reads a floating date back (when, m, n, wd; no day or year)", row && row.m === "5" && row.n === "2" && row.wd === "0" && row.d === "" && row.y === "", row);
  W.gfSave(); ok("…saved unchanged → nothing about the dates", !nonLog().some(x => Object.keys(x.val || {}).some(q => /^dates/.test(q))), nonLog());
  // one-time: needs a year
  S.writes.length = 0; S.toasts.length = 0; W.gfEditPerson("p-gma"); W.gfPdAdd(); const i = T.edit().form.dates.length - 1;
  W.gfPd3Set(i, "when", "once"); W.gfPd3Set(i, "m", "3"); W.gfPd3Set(i, "d", "4");
  ok("'Just once' row: placeholder 'Year'", /<option value="once" selected>Just once/.test(root.innerHTML) && /placeholder="Year"/.test(root.innerHTML));
  W.gfSave(); ok("…no year → 'A one-time date needs its year', nothing saved", S.toasts.indexOf("A one-time date needs its year") >= 0 && nonLog().length === 0, S.toasts);
  W.gfPdSet(i, "y", "2027"); W.gfPdSet(i, "kind", "other"); W.gfPdSet(i, "label", "Visit"); W.gfSave();
  up = nonLog()[0] && nonLog()[0].val; k = up && Object.keys(up).find(q => /^dates\//.test(q));
  ok("…with 2027: {kind:'other', when:'once', date:'2027-03-04', ts, label:'Visit'}", k && JSON.stringify(Object.assign({}, up[k], { ts: 0 })) === JSON.stringify({ kind: "other", when: "once", date: "2027-03-04", ts: 0, label: "Visit" }), up);
  // an every-year date → floating → back
  S.writes.length = 0; W.gfEditPerson("p-ned"); let j = T.edit().form.dates.findIndex(r => r.id === "d1");
  W.gfPd3Set(j, "when", "nth"); W.gfPd3Set(j, "n", "3"); W.gfPd3Set(j, "wd", "6"); W.gfPd3Set(j, "m", "1"); W.gfSave();
  const dk = v => { const o = {}; Object.keys(v || {}).filter(q => /^dates/.test(q)).forEach(q => { o[q] = v[q]; }); return o; };
  ok("every year on Jan 15 → the 3rd Saturday of January: only date:null, when, nth (in the person's ONE update)", nonLog().length === 1 && JSON.stringify(dk(nonLog()[0].val)) === JSON.stringify({ "dates/d1/date": null, "dates/d1/when": "nth", "dates/d1/nth": "01-3-6" }), nonLog()[0] && nonLog()[0].val);
  S.writes.length = 0; W.gfEditPerson("p-ned"); j = T.edit().form.dates.findIndex(r => r.id === "d1");
  W.gfPd3Set(j, "when", "year"); W.gfPd3Set(j, "d", "15"); W.gfSave();
  ok("…and back to every year on Jan 15: date, when:null, nth:null", JSON.stringify(dk(nonLog()[0].val)) === JSON.stringify({ "dates/d1/date": "--01-15", "dates/d1/when": null, "dates/d1/nth": null }), nonLog()[0] && nonLog()[0].val);
  ok("…this device's copy matches (no when / nth left)", JSON.stringify(T.data().people["p-ned"].dates.d1) === JSON.stringify({ kind: "anniversary", gets: { card: true, present: true }, ts: 1, date: "--01-15" }), T.data().people["p-ned"].dates.d1);
  S.writes.length = 0; S.toasts.length = 0; W.gfEditPerson("p-ned"); W.gfPdAdd(); j = T.edit().form.dates.length - 1; W.gfPd3Set(j, "when", "nth"); W.gfPd3Set(j, "n", "2"); W.gfPd3Set(j, "m", "4"); W.gfSave();
  ok("a floating date missing its weekday → a toast, nothing saved", nonLog().length === 0 && /Pick which one/.test(S.toasts[0] || ""), S.toasts);
  reset(JAN()); W.gfGoDates = 1; W.renderGifts(root, "<nav/>"); S.dry = true; W.gfEditPerson("p-gma"); W.gfPdAdd(); W.gfPd3Pick(0, 2); W.gfSave();
  ok("dry-run: nothing written", S.writes.length === 0);
  ok("gfPd3Set ignores other keys", (reset(JAN()), W.gfEditPerson("p-gma"), W.gfPdAdd(), W.gfPd3Set(0, "gets", "x"), W.gfPd3Set(0, "label", "x"), T.edit().form.dates[0].gets !== "x" && T.edit().form.dates[0].label === ""));
}

console.log("\n# 🎂 marks on the Month calendar (gifts.js side)");
{
  const d = JAN(); d.people["p-gma"].dates = { a1: { kind: "anniversary", date: "--01-20", ts: 5 } };
  d.people["p-leap"] = { name: "Lee Leap", group: "friends", birthday: "2016-02-29" };
  d.people["p-mom"] = { name: "Mae Mum", group: "mom", dates: { m1: { kind: "other", label: "Mother's Day", when: "nth", nth: "05-2-0", ts: 1 } } };
  reset(d, "2026-12-10"); S.writes.length = 0;
  const J = W.gfPdCalMarks(2027, 1);
  ok("January 2027: 🎂 3rd, 9th, 20th · 💍 15th, 20th · ⭐ 18th (3rd Monday) and 30th (once)", JSON.stringify(Object.keys(J).sort()) === JSON.stringify(["2027-01-03", "2027-01-09", "2027-01-15", "2027-01-18", "2027-01-20", "2027-01-30"]) &&
    J["2027-01-09"].m === "🎂" && J["2027-01-15"].m === "💍" && J["2027-01-18"].m === "⭐" && J["2027-01-30"].m === "⭐" && J["2027-01-20"].m === "🎂💍", J);
  ok("…the tooltip: names and kinds only", J["2027-01-20"].t === "🎂 Gran Ada · 💍 Gran Ada" && J["2027-01-18"].t === "⭐ Mo Day — Founders day" && J["2027-01-09"].t === "🎂 Rowan");
  ok("…no nameless person, no last year's one-time date, nothing from December", !J["2027-01-05"] && !Object.keys(J).some(k => k.slice(0, 7) !== "2027-01"));
  ok("worked out each year: January 2028 has the 3rd Monday on the 17th and no one-time date", (() => { const K = W.gfPdCalMarks(2028, 1); return K["2028-01-17"] && K["2028-01-17"].m === "⭐" && !K["2028-01-30"] && !K["2028-01-18"]; })());
  ok("Mother's Day: May 9 2027, May 14 2028", W.gfPdCalMarks(2027, 5)["2027-05-09"].m === "⭐" && W.gfPdCalMarks(2028, 5)["2028-05-14"].t === "⭐ Mae Mum — Mother's Day");
  ok("a Feb 29 birthday: Feb 28 in 2027, Feb 29 in 2028 (leap)", W.gfPdCalMarks(2027, 2)["2027-02-28"].m === "🎂" && W.gfPdCalMarks(2028, 2)["2028-02-29"].m === "🎂" && !W.gfPdCalMarks(2028, 2)["2028-02-28"]);
  ok("a month in the past works out too (Jan 2026: the old one-time show is there)", W.gfPdCalMarks(2026, 1)["2026-01-30"].t === "⭐ Oz Once — Old show");
  ok("nothing is saved — not one write", S.writes.length === 0);
  ok("bad month / year → {}", JSON.stringify(W.gfPdCalMarks(2027, 13)) === "{}" && JSON.stringify(W.gfPdCalMarks("x", 1)) === "{}");
  S.mom = false; ok("not Mom → {}", JSON.stringify(W.gfPdCalMarks(2027, 1)) === "{}");
  S.mom = true; S.kiosk = true; ok("Dad's link → {}", JSON.stringify(W.gfPdCalMarks(2027, 1)) === "{}");
  S.kiosk = false; S.tv = true; ok("the TV / School Room kiosk → {}", JSON.stringify(W.gfPdCalMarks(2027, 1)) === "{}");
  S.tv = false; S.corner = true; ok("Kids' Corner → {}", JSON.stringify(W.gfPdCalMarks(2027, 1)) === "{}"); S.corner = false;
  const F = makeCtx(SRC);
  ok("gifts.js here but gifts/ not in (no listener) → {}", JSON.stringify(F.ctx.gfPdCalMarks(2027, 1)) === "{}");
  F.T.setData(d); ok("data on this device but Mom's listener never started → {}", JSON.stringify(F.ctx.gfPdCalMarks(2027, 1)) === "{}");
}

console.log("\n# 🎂 marks on the Month calendar (index.html side)");
{
  const fnSrc = (h, name) => { const a = h.indexOf("function " + name + "("); const b = h.indexOf("\n}\n", a); return a >= 0 && b > a ? h.slice(a, b + 3) : ""; };
  const escH = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function cal(html, o) {
    const calls = { marks: 0, load: 0 };
    const ctx = { esc: escH, calKidLens: () => !!o.kid, calToday: () => "2027-01-10", calLayerOn: () => false, CAL_LAYERS: [], calendarData: {}, _calDinnerOf: () => null, calDaySel: null, calPreviewMonth: "2027-01",
      calEventsOn: () => [], calBreaksOn: () => [], ROSTER: ["kidA"], tab: o.tab || "moms-plan", mpSubView: o.sub || "cal", KID_NAME: {}, KID_COLOR: {}, cap: s => s, _calLessonsFor: () => [], _calChoresFor: () => [], momHere: () => !!o.mom, giftsLoad: () => { calls.load++; }, console };
    ctx.window = ctx;
    if (o.marks) ctx.gfPdCalMarks = (y, m) => { calls.marks++; return y === 2027 && m === 1 ? { "2027-01-09": { m: "🎂", t: "🎂 Rowan" }, "2027-01-20": { m: "🎂💍", t: "🎂 Gran Ada · 💍 Gran Ada" } } : {}; };
    vm.createContext(ctx); vm.runInContext(fnSrc(html, "calRenderMonthPreview"), ctx);
    return { html: ctx.calRenderMonthPreview(o.opts), calls };
  }
  const mk = '<span class="gmd-num">9<span style="font-size:9px;margin-left:2px" title="🎂 Rowan">🎂</span></span>';
  const mom = cal(HTML, { mom: 1, marks: 1 });
  ok("Mom's Schedule Month (moms-plan / cal), gifts.js in: 🎂 on the 9th, 🎂💍 on the 20th (asked once for the month)", mom.html.indexOf(mk) > 0 && /title="🎂 Gran Ada · 💍 Gran Ada">🎂💍<\/span>/.test(mom.html) && mom.calls.marks === 1, mom.calls);
  const strip = h => h.replace(/<span style="font-size:9px;margin-left:2px" title="[^"]*">[^<]*<\/span>/g, "");
  const ctl = CHTML ? cal(CHTML, { mom: 1, marks: 1 }) : null;
  ok("…the rest of the calendar is exactly the control's", !!ctl && strip(mom.html) === ctl.html && ctl.calls.marks === 0);
  const kidLensMom = cal(HTML, { mom: 1, marks: 1, opts: { who: "kidA" } });
  ok("Mom's Schedule Month in one kid's lens (Mom's eyes): marks too", kidLensMom.calls.marks === 1 && kidLensMom.html.indexOf(mk) > 0);
  const dadCal = cal(HTML, { mom: 1, marks: 1, sub: "dadcal" }), corner = cal(HTML, { mom: 1, marks: 1, tab: "kids", opts: { who: "kidA" } }), other = cal(HTML, { mom: 1, marks: 1, sub: "plan" });
  ok("Dad's Calendar page, Kids' Corner, any other page: no marks, never asked", dadCal.calls.marks === 0 && corner.calls.marks === 0 && other.calls.marks === 0 && !/font-size:9px;margin-left:2px/.test(dadCal.html + corner.html + other.html));
  ok("…and those are exactly the control's", !!CHTML && dadCal.html === cal(CHTML, { mom: 1, marks: 1, sub: "dadcal" }).html && corner.html === cal(CHTML, { mom: 1, marks: 1, tab: "kids", opts: { who: "kidA" } }).html);
  const notMom = cal(HTML, { mom: 0, marks: 1 });
  ok("not Mom: never asked, no marks", notMom.calls.marks === 0 && notMom.html.indexOf("🎂") < 0);
  const kid = cal(HTML, { mom: 1, marks: 1, kid: 1, opts: { who: "kidA" } });
  ok("a kid's lens: never asked, no marks", kid.calls.marks === 0 && kid.html.indexOf("font-size:9px;margin-left:2px") < 0);
  const noGifts = cal(HTML, { mom: 1, marks: 0 });
  ok("gifts.js not on the page: no marks, nothing loaded", noGifts.calls.load === 0 && noGifts.html.indexOf("font-size:9px;margin-left:2px") < 0 && strip(mom.html) === noGifts.html);
  const fnBody = fnSrc(HTML, "calRenderMonthPreview");
  ok("the Month view never loads gifts.js or reads gifts/", fnBody.length > 0 && fnBody.indexOf("giftsLoad") < 0 && fnBody.indexOf("gifts/") < 0 && fnBody.indexOf("db.ref") < 0);
  ok("the gate is Mom's Day ▸ Schedule (moms-plan / cal) — the callers are unchanged", /tab==='moms-plan'&&typeof mpSubView!=='undefined'&&mpSubView==='cal'/.test(fnBody) &&
    fnSrc(HTML, "mpSchBody").indexOf("h+=calRenderMonthPreview(kidWho?{who:kidWho}:undefined);") > 0 && fnSrc(HTML, "_calPageBody").indexOf("calRenderMonthPreview(who?{who:who}:undefined)") > 0 && /calRenderMonthPreview\(\{who:k,little:kcLittle\(k\)\}\)/.test(HTML));
  ok("Mom's Schedule is mpSubView 'cal' and Dad's calendar is 'dadcal' (so the gate means what it says)", /if\(mpSubView==='cal'\)\{/.test(HTML) && /if\(mpSubView==='dadcal'\)\{ return renderDadCalendar\(el\); \}/.test(HTML) && /h\+=mpSchBody\(\);/.test(fnSrc(HTML, "renderMPCalendar")));
  ok("the gate reads no bare window (an old test world has none)", fnBody.indexOf("window.") < 0);
  ok("index.html never reads gifts/ (no listener, no monthBatch, no remDone)", !/db\.ref\(["']gifts/.test(HTML) && HTML.indexOf("monthBatch") < 0 && HTML.indexOf("remDone") < 0);
  ok("gfPdCalMarks appears only inside calRenderMonthPreview", count(HTML, "gfPdCalMarks") === count(fnBody, "gfPdCalMarks") && count(fnBody, "gfPdCalMarks") === 2);
}

console.log("\n# steps 1 and 2 are the control's for people and dates without the new fields");
{
  const OLD = () => ({ people: {
    "p-h": { name: "Hal Hand", group: "friends", birthday: "--03-20", bdayGets: ALL, ship: "hand" },
    "p-n": { name: "Nell Near", group: "friends", birthday: "1980-01-28", bdayGets: ALL, ship: "near" },
    "p-u": { name: "Uma Usa", group: "mom", birthday: "--12-30", bdayGets: { card: true, present: true } },
    "p-f": { name: "Fay Far", group: "dad", birthday: "2016-02-29", bdayGets: { card: true }, ship: "far" },
    "p-ivo": { name: "Ivo Pell", group: "dad", ship: "abroad", dates: { d1: { kind: "anniversary", date: "1999-11-30", gets: { card: true, call: true }, ts: 1 }, d2: { kind: "other", label: "Gotcha day", date: "--06-14", gets: { text: true, present: true }, ts: 2 } } },
    "p-none": { name: "No Date", group: "friends" },
    k_kidA: { birthday: "2018-01-09", bdayGets: { card: true } } },
    occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", ts: 1 } },
    items: { i1: { occ: "x", pids: ["k_kidA"], sec: "parents", name: "Secret Robot Kit", status: "ordered", due: "2026-12-01", returnBy: "2026-12-20", ts: 1 } } });
  const both = t => { reset(OLD(), t); reset(OLD(), t, C); };
  const cut = h => h.replace(/<div class="gf-card pr-rem pd3-bat">[\s\S]*?<\/div><\/div><\/div>/, "");
  let diffs = [], n = 0, batchDays = 0;
  for (let t = "2026-11-20"; t <= "2028-03-31"; t = addD(t, 2)) {
    both(t); n++;
    const pl = JSON.stringify(P.lines(t, 9)), cl = JSON.stringify(C.P.lines(t, 9));
    if (pl !== cl) diffs.push(["lines", t]);
    if (JSON.stringify(T.pd.entries(t)) !== JSON.stringify(C.T.pd.entries(t))) diffs.push(["entries", t]);
    const v = T.pd.view(t), cv = C.T.pd.view(t);
    if (+t.slice(8) < 25 ? v !== cv : cut(v) !== cv) diffs.push(["view", t]);
    if (/pd3-bat/.test(v)) batchDays++;
    const NL = W.giftNowLines(), CL = C.ctx.giftNowLines();
    if (JSON.stringify(NL.filter(r => !/^🗓/.test(r.text))) !== JSON.stringify(CL)) diffs.push(["now", t]);
    T.people().forEach(p => { if (T.pd.line(p) !== C.T.pd.line(C.T.people().find(q => q.id === p.id))) diffs.push(["line", t, p.id]); });
  }
  ok("every other day Nov 2026 → Mar 2028 (" + n + " days): reminder lines, list entries, the 🎂 list (less the batch card), 🔴 NOW (less the batch line) and each person's page match the control", diffs.length === 0 && n > 200, diffs.slice(0, 6));
  ok("…and the batch card did show on its days (so the cut above was real)", batchDays > 20, batchDays);
  ok("GIFTS_REMIND's own reminders match", (both("2026-12-15"), JSON.stringify(T.reminders("2026-12-15", 9)) === JSON.stringify(C.T.reminders("2026-12-15", 9))));
  both("2026-12-10");
  const forms = T.people().map(p => JSON.stringify(T.pd.form(p, {}))), cforms = C.T.people().map(p => JSON.stringify(C.T.pd.form(p, {})));
  ok("the form reads every old date back exactly as step 1 did", JSON.stringify(forms) === JSON.stringify(cforms));
  // the same edits, both trees → the same writes
  const norm = ws => JSON.stringify(ws.filter(x => x.path !== "gifts/log").map(x => { const v = clone(x.val || {}); Object.keys(v).forEach(k => { if (/^dates\/g/.test(k)) { v["dates/NEW"] = Object.assign({}, v[k], { ts: 0 }); delete v[k]; } }); return { op: x.op, path: x.path, val: v }; }));
  const edits = (w, Tt) => {
    w.ctx.gfGoDates = 1; w.ctx.renderGifts(root, "<nav/>");
    w.ctx.gfEditPerson("p-ivo"); w.ctx.gfSave();   // unchanged
    w.ctx.gfEditPerson("p-ivo"); let i = Tt.edit().form.dates.findIndex(r => r.id === "d1"); w.ctx.gfPdSet(i, "d", "29"); w.ctx.gfPdTick(i, "present"); w.ctx.gfSave();   // a day + a tick
    w.ctx.gfEditPerson("p-ivo"); i = Tt.edit().form.dates.findIndex(r => r.id === "d2"); w.ctx.gfPdSet(i, "kind", "anniversary"); w.ctx.gfSave();   // other → anniversary
    w.ctx.gfEditPerson("p-h"); w.ctx.gfPdAdd(); w.ctx.gfPdSet(0, "m", "7"); w.ctx.gfPdSet(0, "d", "4"); w.ctx.gfPdSet(0, "y", "2012"); w.ctx.gfPdTick(0, "card"); w.ctx.gfSave();   // a new every-year date
    w.ctx.gfEditPerson("p-ivo"); w.ctx.gfPdDel(0); w.ctx.gfSave();   // remove one
    w.ctx.gfEditPerson("p-n"); w.ctx.gfPdSet && w.ctx.gfPdAdd(); w.ctx.gfPdSet(0, "m", "2"); w.ctx.gfPdSet(0, "d", "30"); w.ctx.gfSave();   // a bad date: toast, nothing
    w.ctx.gfEditPerson("p-f"); w.ctx.gfPdAdd(); w.ctx.gfPdSet(0, "m", "2"); w.ctx.gfPdSet(0, "d", "29"); w.ctx.gfPdSet(0, "y", "2027"); w.ctx.gfSave();   // Feb 29 in a common year
  };
  both("2026-12-10"); edits(N, T); edits(C, C.T);
  ok("the same form edits (unchanged, a day + a tick, a kind, a new date, a removal, two bad dates) → the same writes and toasts as the control", norm(S.writes) === norm(C.S.writes) && JSON.stringify(S.toasts) === JSON.stringify(C.S.toasts) && S.writes.length > 3, [norm(S.writes), norm(C.S.writes), S.toasts, C.S.toasts]);
  ok("…and the same data after", JSON.stringify(T.data().people, (k, v) => k === "ts" ? 0 : v).replace(/"g[0-9a-z]+(\d)"/g, '"NEW$1"') === JSON.stringify(C.T.data().people, (k, v) => k === "ts" ? 0 : v).replace(/"g[0-9a-z]+(\d)"/g, '"NEW$1"'));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
}
