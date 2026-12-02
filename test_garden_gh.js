// 🌱 GARDENGH — the checker for the Garden greenhouse-and-covers rules (PLAN_garden_2026-12-01.md §4.5; her words 2026-12-01:
// "the greenhouses, if they're heated versus unheated, matters as well"). gardengh.js is pure functions + rule tables; nothing
// in the app loads it yet, so this checks the functions alone:
//   · day length and the under-10-hours window against research C §0.1 (35.69°N: Nov 28 → Jan 15/16; samples to 2 minutes);
//   · every pack crop × every greenhouse level gives well-formed rows (the shared ROW shape, valid MM-DD, sure + src from
//     SOURCES, "ncs"/"read" only from an opened source, "ncs" only from NC State);
//   · the point of the file: unheated vs each heated level answer differently for tomato and pepper in January/February; a
//     tomato in an unheated house never gets a date before late February and never without the inner-cover condition stated;
//     cool-season crops in an unheated house get NC State's mid-Jan – mid-Feb tunnel window;
//   · insideLow reproduces research C's worked example and the cover part never grows as nights get milder; okTonight;
//   · purity (no database, network, timers, page or clock) and not wired into index.html or sw.js.
//   run: node test_garden_gh.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardengh.js");
const RAW = fs.readFileSync(FILE, "utf8");
const G = require(FILE);
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const PACK0 = JSON.stringify(P.crops); // taken before any call, to prove no call changes the pack
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
const N = md => G._internal.mdToN(md);
const circ = (a, b) => { const d = Math.abs(N(a) - N(b)); return Math.min(d, 365 - d); };
const PROF = { lat: 35.69 };
const LEVELS = ["unheated", "35", "45", "60"];
const ALL = { cover: "ag30", frame: true, tunnel: true, wow: true, jugs: true, mat: true, shelf: true };
const tomato = P.byId("tomato"), pepper = P.byId("pepper"), spinach = P.byId("spinach"), broccoli = P.byId("broccoli");

console.log("── 1 · day length and the under-10-hours window ──");
const sd = G.shortDays(35.69);
ok("shortDays(35.69) starts within 2 days of Nov 28", sd && circ(sd.from, "11-28") <= 2, sd);
ok("…and ends within 2 days of Jan 15/16 (last short day or first 10-hour day)", sd && circ(sd.to, "01-15") <= 2 && circ(sd.first10h, "01-16") <= 2, sd);
ok("…last10h is the day before, first10h the day after, sure calc from SUN", sd && N(sd.last10h) === N(sd.from) - 1 && (N(sd.first10h) - N(sd.to) + 365) % 365 === 1 && sd.sure === "calc" && G.SOURCES[sd.src], sd);
const SAMPLES = [["10-01", "11:52"], ["10-15", "11:21"], ["11-01", "10:45"], ["11-15", "10:19"], ["12-01", "9:56"], ["12-15", "9:46"], ["12-21", "9:44"],
  ["01-01", "9:47"], ["01-15", "9:59"], ["02-01", "10:25"], ["02-15", "10:52"], ["03-01", "11:23"]];
const off = SAMPLES.map(([d, hm]) => { const [h, m] = hm.split(":").map(Number); return [d, Math.abs(G.dayLength(35.69, d) * 60 - (h * 60 + m))]; }).filter(([, e]) => !(e <= 2));
ok("dayLength(35.69) matches research C §0.1's 12 samples (incl. the 9 h 44 min solstice) within 2 minutes", off.length === 0, off);
ok("a far-south latitude has no day under 10 hours → null (25°N, 20°N, 0°)", G.shortDays(25) === null && G.shortDays(20) === null && G.shortDays(0) === null);
ok("further north the window is longer (40°N > 35.69°N), and southern latitudes get a June window", (() => { const a = G.shortDays(40), s = G.shortDays(-40); return a && (N(a.to) + 365 - N(a.from)) % 365 > (N(sd.to) + 365 - N(sd.from)) % 365 && s && /^0[5-7]/.test(s.from); })(), [G.shortDays(40), G.shortDays(-40)]);
ok("no latitude → no window and no day length (nothing guessed)", G.shortDays(undefined) === null && G.dayLength(null, "01-01") === null);

console.log("── 2 · every crop × every house: well-formed rows ──");
const PLACES = ["gh", "frame", "cover", "wow", "jugs"], SEASONS = ["spring", "fall", "winter"], SURE = ["ncs", "read", "calc", "guess"];
const KEYS = ["key", "place", "season", "act", "from", "to", "sure", "src", "note", "why", "wraps"];
const ACTS = ["sow", "plant", "harden", "grow", "hold"];
const bad = [], badSrc = [], badKey = [];
let nRows = 0;
const all = [];
for (const c of P.crops) for (const gh of LEVELS.concat(["none"])) for (const cover of ["none", "ag30"]) {
  const rows = G.ghRows(c, P, PROF, Object.assign({}, ALL, { gh, cover }));
  const keys = new Set();
  rows.forEach(r => {
    nRows++; all.push({ c: c.id, gh, cover, r });
    const extra = Object.keys(r).filter(k => KEYS.indexOf(k) < 0);
    if (extra.length || PLACES.indexOf(r.place) < 0 || SEASONS.indexOf(r.season) < 0 || !validMD(r.from) || !validMD(r.to) || N(r.from) > N(r.to)
      || SURE.indexOf(r.sure) < 0 || ACTS.indexOf(r.act) < 0 || (r.wraps !== undefined && r.wraps !== true) || (r.note !== undefined && typeof r.note !== "string") || (r.why !== undefined && typeof r.why !== "string"))
      bad.push(c.id + "/" + gh + ":" + JSON.stringify(r));
    if (!r.src || !G.SOURCES[r.src]) badSrc.push(c.id + "/" + gh + ":" + r.key + ":" + r.src);
    if (!new RegExp("^" + r.place + "-" + r.season + "(-[2-9]|-[1-9][0-9])?$").test(r.key) || keys.has(r.key)) badKey.push(c.id + "/" + gh + ":" + r.key);
    keys.add(r.key);
  });
}
ok("rows were made (" + nRows + " across 56 crops × 5 houses × cover on/off)", nRows > 1000, nRows);
ok("every row has only the shared ROW fields, a known place and season, valid MM-DD with from ≤ to, a known sure", bad.length === 0, bad.slice(0, 5));
const VERB = { Plant: "plant", Sow: "sow", Harden: "harden", Grow: "grow" };
const actBad = all.filter(({ r }) => { const w = (r.note || "").split(/\s/)[0]; return VERB[w] && VERB[w] !== r.act; }).map(x => x.c + ":" + x.r.key + ":" + x.r.act + ":" + x.r.note.slice(0, 30));
ok("every row's act is one of sow / plant / harden / grow / hold", all.every(({ r }) => ACTS.indexOf(r.act) >= 0), all.filter(({ r }) => ACTS.indexOf(r.act) < 0).slice(0, 3));
ok("act agrees with the note's first word wherever that word is a verb (Plant / Sow / Harden / Grow)", actBad.length === 0, actBad.slice(0, 5));
ok("act by place: NC State tunnel windows plant; Johnny's sow; jugs sow; frame and outdoor cover plant (frame onion / artichoke seed sow); Wall-o-Water set-up hold, planting plant",
  all.every(({ r }) => (r.src !== "CEFS" || r.act === "plant") && (r.src !== "JSSWIN" || r.act === "sow") && (r.place !== "jugs" || r.act === "sow")
    && (!(r.place === "frame" || r.place === "cover") || r.act === (r.src === "SESE" ? "sow" : "plant")) && (r.place !== "wow" || r.act === (/^Set up/.test(r.note) ? "hold" : "plant"))));
ok("tomato in the warm house: plant (NC State windows) and sow Jan 15 – Feb 1", (() => { const r = G.ghRows(tomato, P, PROF, { gh: "60" }); return r.find(x => x.from === "01-15").act === "sow" && r.filter(x => x.src === "CEFS").every(x => x.act === "plant"); })());
ok("every row has a src from SOURCES", badSrc.length === 0, badSrc.slice(0, 5));
ok("keys are <place>-<season>(-2…), unique within a crop's answer", badKey.length === 0, badKey.slice(0, 5));
const sureBad = all.filter(({ r }) => (r.sure === "ncs" || r.sure === "read") && G.SOURCES[r.src].how !== "opened").map(x => x.c + ":" + x.r.key + ":" + x.r.src);
ok("no row is \"ncs\" or \"read\" unless its source is marked opened", sureBad.length === 0, sureBad.slice(0, 5));
const ncsBad = all.filter(({ r }) => r.sure === "ncs" && !G.SOURCES[r.src].ncState).map(x => x.c + ":" + x.r.key + ":" + x.r.src);
ok("no row is \"ncs\" unless its source is an NC State source", ncsBad.length === 0, ncsBad.slice(0, 5));
const snipBad = all.filter(({ r }) => G.SOURCES[r.src].how === "snippet").map(x => x.c + ":" + x.r.key);
ok("no row date rests on a snippet source", snipBad.length === 0, snipBad.slice(0, 5));
const wrapBad = []; for (const c of P.crops) for (const gh of LEVELS) { const rows = G.ghRows(c, P, PROF, Object.assign({}, ALL, { gh })); rows.forEach((r, i) => { if (r.wraps && !((r.to === "12-31" && rows[i + 1] && rows[i + 1].wraps && rows[i + 1].from === "01-01") || (r.from === "01-01" && rows[i - 1] && rows[i - 1].wraps && rows[i - 1].to === "12-31"))) wrapBad.push(c.id + "/" + gh + ":" + r.key); }); }
ok("a window across New Year comes back as a … → 12-31 row followed by a 01-01 → … row, both wraps:true", wrapBad.length === 0, wrapBad.slice(0, 5));
ok("gh:\"none\" (and a missing or unknown gh) gives no gh rows", P.crops.every(c => [{ gh: "none" }, {}, { gh: "hot" }].every(h => G.ghRows(c, P, PROF, Object.assign({}, ALL, h)).every(r => r.place !== "gh"))));
ok("…and owning nothing gives no rows at all, and no notes", P.crops.every(c => G.ghRows(c, P, PROF, {}).length === 0 && G.ghNotes(c, P, PROF, {}).length === 0));
ok("a place's rows appear only when it is owned (frame / tunnel → cover / wow / jugs)", P.crops.every(c => ["frame", "tunnel", "wow", "jugs"].every(k => {
  const place = k === "tunnel" ? "cover" : k; const h = Object.assign({}, ALL, { gh: "none" }); h[k] = false; return G.ghRows(c, P, PROF, h).every(r => r.place !== place); })));
ok("the same input gives the same answer (no hidden state)", JSON.stringify(G.ghAdvice(tomato, P, PROF, ALL)) === JSON.stringify(G.ghAdvice(tomato, P, PROF, ALL)));
ok("a crop with no NC State row (a family's own crop, warm or cool, transplantable) does not throw and gets no NC-State-relative rows", (() => { try {
  return [{ id: "my-gourd", name: "Gourd", cool: false, more: { start: { v: "either" } } }, { id: "my-green", name: "Green", cool: true, family: "Brassicaceae", more: { start: { v: "either" }, weeks: { v: [4, 6] } } }]
    .every(c => LEVELS.every(l => { const r = G.ghRows(c, P, PROF, Object.assign({}, ALL, { gh: l })); return Array.isArray(r) && r.every(x => x.src === "JSSWIN") && G.ghNotes(c, P, PROF, Object.assign({}, ALL, { gh: l })).length > 0; })); } catch (e) { return false; } })());

console.log("── 3 · heated versus unheated (the whole point) ──");
const inJanFeb = r => N(r.from) <= N("02-28") && N(r.to) >= N("01-01");
const sig = (c, gh, cover) => { const a = G.ghAdvice(c, P, PROF, { gh, cover }); return JSON.stringify({ rows: a.rows.filter(r => r.place === "gh" && inJanFeb(r)).map(r => [r.from, r.to, r.sure, r.note, r.why]), notes: a.notes.filter(n => !n.from || (N(n.from) <= N("02-28") || N(n.to) <= N("02-28"))).map(n => n.id + ":" + n.text) }); };
for (const c of [tomato, pepper]) for (const cover of ["none", "ag30"]) {
  const u = sig(c, "unheated", cover);
  ok(c.id + " (cover " + cover + "): unheated vs 35 / 45 / 60 each give a different January–February answer", ["35", "45", "60"].every(l => sig(c, l, cover) !== u), ["35", "45", "60"].filter(l => sig(c, l, cover) === u));
}
ok("…and the three heated levels differ from each other for tomato", new Set(["35", "45", "60"].map(l => sig(tomato, l, "ag30"))).size === 3);
const tomU = []; for (const cover of ["none", "ag19", "ag30", "ag50", "ag70"]) for (const glazing of [undefined, "poly1", "poly2", "pc", "glass"])
  G.ghRows(tomato, P, PROF, { gh: "unheated", cover, glazing }).filter(r => r.place === "gh" && r.season === "spring").forEach(r => tomU.push(Object.assign({ cover }, r)));
ok("an unheated house gives tomatoes a spring date (with and without an inner cover)", tomU.some(r => r.cover === "none") && tomU.some(r => r.cover !== "none"), tomU.length);
ok("a tomato in an unheated house never gets a date before late February (Feb 20)", tomU.every(r => N(r.from) >= N("02-20")), tomU.map(r => r.from));
ok("…and never without the inner-cover condition stated in `why`", tomU.every(r => /row cover inside/i.test(r.why || "")), tomU.filter(r => !/row cover inside/i.test(r.why || "")));
ok("without an inner cover the tomato does NOT get NC State's late-Feb window, and why says so", tomU.filter(r => r.cover === "none").every(r => N(r.from) > N("03-10") && /^No row cover inside/.test(r.why) && r.sure !== "ncs"));
ok("with an inner cover it gets NC State's late-Feb – early-Mar tunnel window (Feb 20 – Mar 10, sure ncs, CEFS)", tomU.filter(r => r.cover !== "none").every(r => r.from === "02-20" && r.to === "03-10" && r.sure === "ncs" && r.src === "CEFS"));
const warmUnheated = P.crops.filter(c => !c.cool).every(c => G.ghRows(c, P, PROF, { gh: "unheated", cover: "none" }).filter(r => r.place === "gh" && r.season === "spring").every(r => N(r.from) > N("03-10") && /row cover/i.test(r.why || "")));
ok("no warm-season crop in an unheated house without a cover gets a spring gh date in the late-Feb window", warmUnheated);
const coolCrops = P.crops.filter(c => c.cool && c.kind !== "perennial" && !(c.more.start && c.more.start.v === "vegetative" && c.id !== "potato") && c.ncs.cells.slice(0, 10).some(Boolean));
const coolMiss = coolCrops.filter(c => !G.ghRows(c, P, PROF, { gh: "unheated" }).some(r => r.place === "gh" && r.season === "spring" && r.from === "01-15" && r.to === "02-15" && r.sure === "ncs" && r.src === "CEFS"));
ok("cool-season crops in an unheated house get mid-Jan – mid-Feb (01-15 → 02-15) with sure ncs (" + coolCrops.length + " crops)", coolCrops.length >= 30 && coolMiss.length === 0, coolMiss.map(c => c.id));
ok("…including broccoli, spinach, lettuce, kale, carrots, peas and onions", ["broccoli", "spinach", "lettuce-head", "kale", "carrot", "pea-bush", "onion-green"].every(id => coolCrops.some(c => c.id === id)));
ok("no cool-season crop gets NC State's warm-season window, and no warm one the cool window", all.every(({ c, r }) => r.place !== "gh" || !(P.byId(c).cool ? (r.from === "02-20" && r.to === "03-10") : (r.from === "01-15" && r.to === "02-15"))));
ok("fall: cool crops mid-Oct – mid-Nov, warm crops July – early Aug (NC State CEFS)", G.ghRows(broccoli, P, PROF, { gh: "unheated" }).some(r => r.key === "gh-fall" && r.from === "10-15" && r.to === "11-15" && r.sure === "ncs")
  && G.ghRows(tomato, P, PROF, { gh: "unheated" }).some(r => r.key === "gh-fall" && r.from === "07-01" && r.to === "08-10" && r.sure === "ncs"));
const t60 = G.ghRows(tomato, P, PROF, { gh: "60" });
ok("warm house: tomatoes sown Jan 15 – Feb 1 for a tunnel (calc)", t60.some(r => r.from === "01-15" && r.to === "02-01" && r.sure === "calc" && /Sow tomatoes/.test(r.note)), t60);
ok("warm house: peppers and eggplant late Jan – Feb, cucurbits late Feb – Mar (research's bare [I] → guess)", ["pepper", "eggplant"].every(id => G.ghRows(P.byId(id), P, PROF, { gh: "60" }).some(r => r.from === "01-20" && r.to === "02-28" && r.sure === "guess"))
  && ["cucumber", "cantaloupe", "watermelon", "squash-summer"].every(id => G.ghRows(P.byId(id), P, PROF, { gh: "60" }).some(r => r.from === "02-20" && r.to === "03-31" && r.sure === "guess")));
ok("no heated-level sowing row for tomato below the warm house (35 / 45 give no 'Sow' row)", ["35", "45"].every(l => G.ghRows(tomato, P, PROF, { gh: l }).every(r => !/^Sow/.test(r.note || ""))));
ok("kept-cool house grows broccoli seedlings Dec 28 – Jan 18 (Feb 15 garden date less 7–4 weeks, research C §1.4)",
  (() => { const r = G.ghRows(broccoli, P, PROF, { gh: "45" }).filter(x => x.season === "winter" && /seedlings here/.test(x.note)); return r.length === 2 && r[0].from === "12-28" && r[0].to === "12-31" && r[1].from === "01-01" && r[1].to === "01-18" && r.every(x => x.wraps && x.sure === "calc"); })());
ok("a heated house says the heat stands in for the inner cover on NC State's warm window", ["35", "45", "60"].every(l => G.ghRows(tomato, P, PROF, { gh: l }).some(r => r.from === "02-20" && /your heat/.test(r.why || ""))));
ok("research C's later dates for peppers and cucurbits ride as a note on the NC State row, not as a date", (() => { const r = G.ghRows(pepper, P, PROF, { gh: "unheated", cover: "ag30" }).find(x => x.key === "gh-spring"); return r && r.sure === "ncs" && /Research C's own reading/.test(r.note) && /Mar 15 – Apr 1/.test(r.note); })());

console.log("── 4 · Johnny's winter charts and the short-day pause ──");
const sp = G.ghRows(spinach, P, PROF, { gh: "unheated" }).filter(r => r.season === "winter");
ok("spinach (full) sown 8–7 weeks before the last 10-hour day (Nov 27 → Oct 2 – Oct 9), calc from JSSWIN, with Johnny's 35–50-day conflict noted",
  sp.some(r => r.from === "10-02" && r.to === "10-09" && r.sure === "calc" && r.src === "JSSWIN" && /35–50 days/.test(r.note)), sp);
ok("…every Johnny's row says it was made in Maine", all.filter(x => x.r.src === "JSSWIN").every(x => /Maine/.test(x.r.note) || /first 10-hour day/.test(x.r.note)));
ok("sow again from the first 10-hour day (Jan 16), and no Johnny's or calc sowing row starts inside the short days",
  sp.some(r => r.from === "01-16") && all.filter(x => x.r.place === "gh" && x.r.sure !== "ncs" && /^Sow/.test(x.r.note || "") && x.gh === "unheated").every(x => { const f = N(x.r.from); return !(f >= N(sd.from) || f <= N(sd.to)); }));
ok("without a latitude there are no Johnny's rows and no pause note (nothing guessed)", G.ghRows(spinach, P, {}, { gh: "unheated" }).every(r => r.src !== "JSSWIN") && G.ghNotes(spinach, P, {}, { gh: "unheated" }).every(n => n.id !== "pause"));
const pause = G.ghNotes(spinach, P, PROF, { gh: "unheated" }).find(n => n.id === "pause");
ok("unheated house: the pause note carries Nov 28 – Jan 15 and NC State's own Dec 1 / Jan 10 beside it", pause && pause.from === sd.from && pause.to === sd.to && pause.agree && pause.agree.src === "CEFS" && /Jan 16/.test(pause.text), pause);
const cfall = G.ghRows(spinach, P, PROF, { gh: "none", tunnel: true }).find(r => r.key === "cover-fall");
ok("a fall cover row stops at the last 10-hour day when it would run past it (spinach at 45°N: Oct 14 + 4 weeks → Nov 5)", (() => { const r = G.ghRows(spinach, P, { lat: 45 }, { tunnel: true }).find(x => x.key === "cover-fall"); return r && r.to === G.shortDays(45).last10h && r.to === "11-05"; })() && cfall && cfall.to === "11-11");

console.log("── 5 · notes as data ──");
const notesOk = []; for (const c of P.crops) for (const gh of LEVELS) G.ghNotes(c, P, PROF, Object.assign({}, ALL, { gh })).forEach(n => {
  if (!(typeof n.id === "string" && typeof n.text === "string" && n.text.length > 10 && G.SOURCES[n.src] && ["ncs", "read", "calc", "guess", "quoted"].indexOf(n.sure) >= 0 && (!n.from || (validMD(n.from) && validMD(n.to)))
    && !((n.sure === "read" || n.sure === "ncs") && G.SOURCES[n.src].how !== "opened"))) notesOk.push(c.id + "/" + gh + ":" + JSON.stringify(n)); });
ok("every note is {id, text, sure, src∈SOURCES, from?/to? MM-DD}, read only from opened sources", notesOk.length === 0, notesOk.slice(0, 3));
ok("tomato, pepper, cucumber: 'sprout on a heat mat or indoors, then move to the greenhouse' at EVERY level, the warm house too",
  ["tomato", "pepper", "cucumber"].every(id => LEVELS.every(l => G.ghNotes(P.byId(id), P, PROF, { gh: l }).some(n => n.id === "mat" && /heat mat/.test(n.text)))));
ok("spinach and lettuce never get the heat-mat note (they sprout cool)", ["spinach", "lettuce-head"].every(id => LEVELS.every(l => !G.ghNotes(P.byId(id), P, PROF, { gh: l }).some(n => n.id === "mat"))));
ok("the summer rule (May – Sep, a shaded holding area) and venting above 85–90°F are on every house", P.crops.every(c => LEVELS.every(l => { const ns = G.ghNotes(c, P, PROF, { gh: l }); return ns.some(n => n.id === "summer" && n.from === "05-01" && n.to === "09-30") && ns.some(n => n.id === "vent" && /85–90°F/.test(n.text)); })));
ok("lettuce and spinach get the cool-room note (Jun 1 – Sep 15); tomato does not", ["lettuce-head", "lettuce-leaf", "spinach"].every(id => G.ghNotes(P.byId(id), P, PROF, { gh: "unheated" }).some(n => n.id === "coolroom" && n.from === "06-01" && n.to === "09-15")) && !G.ghNotes(tomato, P, PROF, { gh: "unheated" }).some(n => n.id === "coolroom"));
ok("a house kept at 35°F tells you not to hold tomato seedlings there", G.ghNotes(tomato, P, PROF, { gh: "35" }).some(n => n.id === "chill" && /do not hold/.test(n.text)));
const gain = G.ghNotes(tomato, P, PROF, { gh: "unheated" }).find(n => n.id === "gain");
ok("unheated: 'only about 0–3°F warmer at night' (read), with the zone-and-a-half claim carried as a text conflict", gain && gain.sure === "read" && /0–3°F/.test(gain.text) && /zone and a half/.test(gain.conflict) && /not found/.test(gain.conflict));
const numsIn = o => JSON.stringify(o).match(/"f":(\d+)/g) || [];
ok("the zone-and-a-half claim is never a number: STRUCT has no claim offset, and no structure offset is above 4°F",
  !("f" in G.STRUCT.claim) && Object.keys(G.STRUCT).every(k => !(G.STRUCT[k] && typeof G.STRUCT[k].f === "number" && G.STRUCT[k].f > 4)), numsIn(G.STRUCT));

console.log("── 6 · tonight: insideLow and okTonight ──");
const ex = G.insideLow(24, { gh: "unheated", glazing: "poly2", cover: "ag30" }, "clear");
ok("research C's worked example: 24°F outside, double poly + AG-30 → about 32°F", ex && Math.abs(ex.f - 32) <= 1, ex);
ok("…shows its working: outside, structure, cover — each with src and sure; overall sure guess", ex && ex.parts.length >= 3 && ex.parts.every(p => typeof p.t === "string" && typeof p.f === "number" && p.src && p.sure) && ex.sure === "guess"
  && Math.round(ex.parts.reduce((s, p) => s + p.f, 0)) === ex.f);
const coverPart = t => { const r = G.insideLow(t, { gh: "unheated", glazing: "poly2", cover: "ag30" }, "clear"); const p = r.parts.find(x => /row cover inside/.test(x.t)); return p ? p.f : 0; };
const temps = []; for (let t = -10; t <= 70; t++) temps.push(t);
ok("the cover part never gives more protection on a milder night than on a colder one (−10 … 70°F)", temps.every((t, i) => i === 0 || coverPart(t) <= coverPart(temps[i - 1])), temps.map(coverPart));
ok("…full at 40°F and below, gone by 50°F (Purdue)", coverPart(40) === 5 && coverPart(30) === 5 && coverPart(50) === 0 && coverPart(60) === 0 && coverPart(45) > 0 && coverPart(45) < 5);
ok("the house alone (no cover) adds only 0–4°F on a clear night, for every glazing", ["poly1", "poly2", "pc", "glass", undefined].every(g => { const r = G.insideLow(20, { gh: "unheated", glazing: g }, "clear"); return r.f - 20 >= 0 && r.f - 20 <= 4; }));
ok("a cloudy or windy night estimates warmer than a clear one; no sky given = the clear (colder) case", G.insideLow(20, { gh: "unheated" }, "cloudy").f > G.insideLow(20, { gh: "unheated" }, "clear").f && G.insideLow(20, { gh: "unheated" }).f === G.insideLow(20, { gh: "unheated" }, "clear").f);
ok("a heated house never estimates below what it is kept at", ["35", "45", "60"].every(l => G.insideLow(5, { gh: l }, "clear").f === +l) && G.insideLow(70, { gh: "45" }).f > 45);
ok("heavier covers protect at least as much (AG-19 ≤ AG-30 ≤ AG-50 ≤ AG-70) on a cold night", (() => { const v = ["ag19", "ag30", "ag50", "ag70"].map(c => G.insideLow(20, { gh: "unheated", cover: c }).f); return v.every((x, i) => i === 0 || x >= v[i - 1]); })());
ok("no number in → null (never a made-up forecast)", G.insideLow(undefined, { gh: "unheated" }) === null && G.insideLow(NaN, { gh: "unheated" }) === null);
const t32 = G.okTonight(tomato, 32), s32 = G.okTonight(spinach, 32), l32 = G.okTonight(P.byId("lettuce-head"), 32), k32 = G.okTonight(P.byId("kale"), 32);
ok("okTonight: tomato seedlings at 32°F → no", t32 && t32.say === "no" && /32°F/.test(t32.why), t32);
ok("okTonight: spinach at 32°F → ok", s32 && s32.say === "ok", s32);
ok("…research C's example too: kale ok, lettuce at risk at 32°F", k32.say === "ok" && l32.say === "risk", [k32, l32]);
ok("okTonight: tomato at 45°F → risk (chill), at 60°F → ok; pepper at 52°F → risk (55 limit)", G.okTonight(tomato, 45).say === "risk" && G.okTonight(tomato, 60).say === "ok" && G.okTonight(pepper, 52).say === "risk");
ok("okTonight: a hard freeze is \"no\" even for hardy crops (spinach, kale 20°F; lettuce 25°F; broccoli 22°F)", G.okTonight(spinach, 20).say === "no" && G.okTonight(P.byId("kale"), 20).say === "no" && G.okTonight(P.byId("lettuce-head"), 25).say === "no" && G.okTonight(broccoli, 22).say === "no");
ok("okTonight: unhardened seedlings take 4°F more (spinach at 29°F: hardened ok, young risk)", G.okTonight(spinach, 29).say === "ok" && G.okTonight(spinach, 29, { young: true }).say === "risk");
ok("okTonight never gets better as it gets colder (every crop, 0 … 70°F)", P.crops.every(c => { const rank = { no: 0, risk: 1, ok: 2 }; let prev = -1; for (let t = 0; t <= 70; t++) { const r = rank[G.okTonight(c, t).say]; if (r < prev) return false; prev = r; } return true; }));
ok("okTonight always gives a reason and a source", P.crops.every(c => [20, 32, 45, 60].every(t => { const r = G.okTonight(c, t); return r && typeof r.why === "string" && r.why.length > 10 && G.SOURCES[r.src]; })));

console.log("── 7 · the cover table and the rule tables ──");
const a30 = G.protectsTo("ag30");
ok("protectsTo: Johnny's chart as data (AG-19 2–4°F/85%, AG-30 4–6/70, AG-50 6–8/50, AG-70 8+/30), read", a30 && JSON.stringify(a30.deltaF) === "[4,6]" && a30.light === 70 && a30.src === "JSSRC" && a30.sure === "read"
  && JSON.stringify(G.protectsTo("ag19").deltaF) === "[2,4]" && G.protectsTo("ag19").light === 85 && JSON.stringify(G.protectsTo("ag50").deltaF) === "[6,8]" && G.protectsTo("ag70").light === 30 && G.protectsTo("ag70").deltaF[0] === 8);
ok("protectsTo: Wall-o-Water to 16°F (Iowa State) with the Saskatchewan figure kept as a conflict; unknown → null", G.protectsTo("wow").toF === 16 && /Saskatchewan/.test(G.protectsTo("wow").conflict) && G.protectsTo("nope") === null);
const R = G.rules();
ok("every rule has an id, a sure and a src from SOURCES; ids unique", R.every(r => r.id && ["ncs", "read", "calc", "guess", "quoted"].indexOf(r.sure) >= 0 && G.SOURCES[r.src]) && new Set(R.map(r => r.id)).size === R.length, R.filter(r => !G.SOURCES[r.src]));
ok("no rule is ncs/read unless its source is opened; ncs only from NC State", R.every(r => !((r.sure === "read" || r.sure === "ncs") && G.SOURCES[r.src].how !== "opened") && (r.sure !== "ncs" || G.SOURCES[r.src].ncState)));
ok("the four CEFS windows are the only ncs rules", R.filter(r => r.sure === "ncs").map(r => r.id).sort().join() === "cefs-cool-fall,cefs-cool-spring,cefs-warm-fall,cefs-warm-spring");
const EXTRA_IDS = ["mache", "tatsoi", "mizuna", "broccoli-raab", "rhubarb", "tomatillo", "radicchio", "endive-escarole", "strawberry-annual", "strawberry-matted"];
const PACK_IDS = P.crops.map(c => c.id);
const named = []; [G.JSS_HARVEST, G.JSS_OVER, [G.JSS_AFTER], G.HEAT, G.OTHER, G.NOTE_RULES].forEach(t => t.forEach(r => (r.crops || []).forEach(id => named.push(r.id + ":" + id))));
const strayIds = named.filter(x => { const id = x.split(":")[1]; return PACK_IDS.indexOf(id) < 0 && EXTRA_IDS.indexOf(id) < 0 && G.NO_CROP_YET.indexOf(id) < 0; });
ok("every crop id a rule table names is in the 56-crop pack, the extra-crops pack's list, or NO_CROP_YET (" + named.length + " names)", named.length > 50 && strayIds.length === 0, strayIds);
ok("NO_CROP_YET is exactly claytonia and wild arugula, in neither pack, and their Johnny's rules are kept", JSON.stringify(G.NO_CROP_YET) === JSON.stringify(["claytonia", "wild-arugula"])
  && G.NO_CROP_YET.every(id => PACK_IDS.indexOf(id) < 0 && EXTRA_IDS.indexOf(id) < 0 && G.JSS_HARVEST.concat(G.JSS_OVER).some(r => r.crops.indexOf(id) >= 0)));
ok("Johnny's \"chicory\" rules name radicchio; no rule names chicory, endive or strawberry", named.some(x => /chicory:radicchio$/.test(x)) && !named.some(x => /:(chicory|endive|strawberry)$/.test(x)));
ok("a later pack crop named claytonia or wild-arugula would get both its Johnny's rows (winter picking and overwinter); nothing breaks",
  G.NO_CROP_YET.every(id => G.JSS_HARVEST.filter(r => r.crops.indexOf(id) >= 0).length === 1 && G.JSS_OVER.filter(r => r.crops.indexOf(id) >= 0).length === 1
    && G.ghRows({ id, name: id, cool: true, more: {} }, P, PROF, { gh: "unheated" }).filter(r => r.src === "JSSWIN").length === 2));
ok("milk-jug windows are all guesses (research C §3.1 [I])", G.OTHER.filter(r => r.place === "jugs").every(r => r.sure === "guess") && all.filter(x => x.r.place === "jugs").every(x => x.r.sure === "guess"));
const counts = {}; R.forEach(r => { counts[r.sure] = (counts[r.sure] || 0) + 1; });
const rc = {}; all.forEach(x => { rc[x.r.sure] = (rc[x.r.sure] || 0) + 1; });
console.log("     rules by sureness: " + JSON.stringify(counts) + " (" + R.length + " rules); rows made above by sureness: " + JSON.stringify(rc));

console.log("── 8 · pure, registered, not wired in ──");
const startI = RAW.indexOf("// GARDENGH_START"), endI = RAW.indexOf("// GARDENGH_END");
ok("the file is one GARDENGH_START … _END block", startI === 0 && endI > 0 && RAW.trimEnd().endsWith("// GARDENGH_END") && RAW.split("GARDENGH_START").length === 2 && RAW.split("GARDENGH_END").length === 2);
ok("the header quotes her words and the date", /heated versus unheated, matters as well/.test(RAW.slice(0, 1500)) && /2026-12-01/.test(RAW.slice(0, 1500)));
const FORBID = ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage", "Date.now", "new Date", "Math.random"];
const hits = FORBID.filter(t => RAW.indexOf(t) >= 0);
ok("no db., fetch(, setInterval, setTimeout, document., localStorage, Date.now, new Date or Math.random anywhere in the file", hits.length === 0, hits);
ok("no 🔀 emoji (the house rule)", RAW.indexOf("🔀") < 0);
{
  const win = { HA_GARDEN_PACKS: { "nc-central": { id: "nc-central" } } }, ctx = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, ctx, { filename: "gardengh.js" }); } catch (e) { threw = String(e); }
  ok("in a browser-like sandbox it registers window.HA_GARDEN_GH and touches nothing else", !threw && win.HA_GARDEN_GH && typeof win.HA_GARDEN_GH.ghRows === "function"
    && Object.keys(ctx).join() === "window" && Object.keys(win).sort().join() === "HA_GARDEN_GH,HA_GARDEN_PACKS" && win.HA_GARDEN_PACKS["nc-central"].id === "nc-central", threw);
  const r = win.HA_GARDEN_GH && win.HA_GARDEN_GH.ghRows(tomato, P, PROF, { gh: "60" });
  ok("…and the sandboxed copy answers the same as the Node one", JSON.stringify(r) === JSON.stringify(G.ghRows(tomato, P, PROF, { gh: "60" })));
}
ok("ghRows takes the pack as an argument (no global pack lookup)", RAW.indexOf("HA_GARDEN_PACKS") < 0);
ok("it does not change the pack's crops (inputs are not mutated by any call in this test)", (() => { P.crops.forEach(c => LEVELS.forEach(l => { G.ghAdvice(c, P, PROF, Object.assign({}, ALL, { gh: l })); G.okTonight(c, 30); })); return JSON.stringify(P.crops) === PACK0; })());
for (const f of ["index.html", "sw.js"]) {
  const t = fs.readFileSync(path.join(__dirname, f), "utf8");
  ok(f + " does not mention gardengh (nothing loads it yet)", t.indexOf("gardengh") < 0 && t.indexOf("HA_GARDEN_GH") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
