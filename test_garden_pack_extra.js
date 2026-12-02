// 🌱 GARDENPACK_NC_CENTRAL_EXTRA — the checker for the "more crops" pack (PLAN_garden_2026-12-01.md §4.3; her wish
// 2026-12-01: all the food crops that grow here, with honest labels on how sure each date is, never a guess shown as NC
// State's). gardenpack_nc_central_extra.js holds every crop in research B §3.1–§3.6 that is NOT one of NC State's 56 rows.
// Nothing in the app loads it yet, so this test checks the data only:
//   · shape: unique kebab-case ids, none colliding with the 56-crop file; name, emoji, group, family on every crop;
//   · windows: real MM-DD dates or months 1–12 with words, or a `like` that names one of the 56; season by the start;
//   · every value carries a src from the file's SOURCES and a valid sure; no "ncs" anywhere; "read" only from an opened
//     page (and, for a date, an NC page); "other-region" only from another region; "quoted" only from a summary/excerpt;
//   · gooseberry, currant and cardoon are left out, with their reasons; every skipped research row points at a real crop;
//   · counts per group (floors lowered where research B has fewer: perennial vegetables 5, edible flowers 5);
//   · 13 entries whose values were re-read in research B after typing;
//   · pure data; registers on window.HA_GARDEN_PACKS; index.html and sw.js do not mention it;
//   · and every checker above is run once on a copy with a planted fault, to show it can fail.
//   run: node test_garden_pack_extra.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenpack_nc_central_extra.js");
const RAW = fs.readFileSync(FILE, "utf8");
const P = require(FILE);
const BASE = require(path.join(__dirname, "gardenpack_nc_central.js"));
const BASE_IDS = new Set(BASE.crops.map(c => c.id));
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
const SURES = ["read", "other-region", "quoted", "calc", "guess"];
const GROUPS = ["vegetable", "herb", "perennial-veg", "small-fruit", "vine", "tree-fruit", "nut", "flower", "cover"];
const PERENNIAL_GROUPS = ["perennial-veg", "small-fruit", "vine", "tree-fruit", "nut"];
const HOWS = ["seed", "plant", "bulb", "crown", "tuber", "bare-root", "container", "division", "slip"];
const SEASONS = ["spring", "fall", "winter"];
const FITS = ["good", "ok", "marginal", "poor", "experimental"];
const LIVES = ["annual", "biennial", "perennial"];
// the top-level fields that are values ({v, src, sure}); space.* and more.* are values too; win/plantWhen are window lists
const VALUE_KEYS = ["days", "harvest", "hardyHere", "startHow", "noWindow", "firstCrop", "lasts", "varieties", "pollination", "prune",
  "feed", "size", "soil", "fit", "fitWhy", "rate", "kill"];
const KNOWN_KEYS = VALUE_KEYS.concat(["id", "name", "emoji", "family", "familySrc", "familyNote", "group", "cool", "coolNote", "life", "lifeNote",
  "unverified", "unverifiedWhy", "sameAs", "sameAsNote", "win", "plantWhen", "space", "more", "notes", "conflict", "rowSrc"]);
const MORE_KEYS = ["start", "weeks", "germ", "heatMat", "light", "pretreat", "soil", "frost", "seedYears"];

// ── the checkers: each takes a pack-shaped object and returns a list of problems ([] = fine) ─────────────────────────
const windowsOf = c => (c.win || []).concat(c.plantWhen || []);
const C = {
  idsUnique: p => { const ids = p.crops.map(c => c.id); return ids.filter((x, i) => ids.indexOf(x) !== i); },
  idsKebab: p => p.crops.map(c => c.id).filter(i => !/^[a-z]+(-[a-z]+)*$/.test(i || "")),
  noCollision: p => p.crops.filter(c => BASE_IDS.has(c.id)).map(c => c.id),
  basics: p => p.crops.filter(c => !(c.name && c.emoji && GROUPS.indexOf(c.group) >= 0 && /^[A-Z][a-z]+aceae$/.test(c.family || "")
    && p.sources[c.familySrc] && (c.cool === true || c.cool === false || c.cool === null) && LIVES.indexOf(c.life) >= 0
    && Object.keys(c).every(k => KNOWN_KEYS.indexOf(k) >= 0))).map(c => c.id),
  hasWhen: p => p.crops.filter(c => {
    const per = PERENNIAL_GROUPS.indexOf(c.group) >= 0;
    if (per && c.win) return true;               // perennials, fruit, vines, nuts use plantWhen
    if (!per && c.plantWhen) return true;        // annual groups and herbs use win
    return !(windowsOf(c).length || (c.noWindow && c.noWindow.v));
  }).map(c => c.id),
  windowShape: p => { const bad = []; p.crops.forEach(c => windowsOf(c).forEach(w => {
    const forms = (w.from !== undefined || w.to !== undefined ? 1 : 0) + (w.months !== undefined ? 1 : 0) + (w.like !== undefined ? 1 : 0);
    let why = "";
    if (HOWS.indexOf(w.how) < 0) why = "how";
    else if (SEASONS.indexOf(w.season) < 0) why = "season";
    else if (forms !== 1) why = "needs exactly one of from/to, months, like";
    else if (w.from !== undefined && !(validMD(w.from) && validMD(w.to) && w.from <= w.to)) why = "dates";
    else if (w.months !== undefined && !(Array.isArray(w.months) && w.months.length && w.months.every(m => Number.isInteger(m) && m >= 1 && m <= 12) && typeof w.text === "string" && w.text.length > 2)) why = "months/text";
    else if (w.like !== undefined && !BASE_IDS.has(w.like)) why = "like is not one of the 56";
    else if (w.where !== undefined && w.where !== "indoors") why = "where";
    else {
      const m1 = w.from ? +w.from.slice(0, 2) : w.months ? w.months[0] : null, d1 = w.from ? w.from : null;
      if (w.season === "winter" && m1 !== null && !(w.from ? (m1 >= 11 || m1 <= 2) : w.months.some(m => m === 12 || m === 1 || m === 2))) why = "winter window outside winter";
      if (w.season === "spring" && m1 !== null && !(d1 ? d1 < "06-15" : m1 <= 6)) why = "spring window starts after mid-June";
      if (w.season === "fall" && m1 !== null && !(d1 ? d1 >= "06-15" : m1 >= 6)) why = "fall window starts before June";
    }
    if (why) bad.push(c.id + ": " + why + " " + JSON.stringify(w));
  })); return bad; },
  // every value object: has src in SOURCES and a valid sure; conflict/also objects name a listed source
  values: p => { const bad = []; p.crops.forEach(c => {
    const req = [];
    VALUE_KEYS.forEach(k => { if (c[k] !== undefined) req.push([k, c[k]]); });
    Object.keys(c.space || {}).forEach(k => req.push(["space." + k, c.space[k]]));
    Object.keys(c.more || {}).forEach(k => { req.push(["more." + k, c.more[k]]); if (MORE_KEYS.indexOf(k) < 0) bad.push(c.id + ": unknown more." + k); });
    (c.notes || []).forEach((n, i) => req.push(["notes." + i, n]));
    windowsOf(c).forEach((w, i) => req.push(["window." + i, w]));
    req.forEach(([k, v]) => { if (!(v && typeof v === "object" && p.sources[v.src] && SURES.indexOf(v.sure) >= 0)) bad.push(c.id + "." + k + " " + JSON.stringify(v && { src: v.src, sure: v.sure })); });
    [].concat(c.conflict || []).forEach(x => { if (!(p.sources[x.src] && (x.v !== undefined || x.note))) bad.push(c.id + ".conflict"); });
    (c.rowSrc || []).forEach(s => { if (!p.sources[s]) bad.push(c.id + ".rowSrc " + s); });
  }); return bad; },
  // walk everything: any object with `sure` is checked; any object with `src` names a listed source; any `months` is 1–12
  walk: p => { const bad = [];
    const go = (o, at) => { if (Array.isArray(o)) return o.forEach((x, i) => go(x, at + "[" + i + "]")); if (!o || typeof o !== "object") return;
      if ("sure" in o && SURES.indexOf(o.sure) < 0) bad.push(at + " sure=" + o.sure);
      if ("src" in o && !p.sources[o.src]) bad.push(at + " src=" + o.src);
      if ("months" in o && !(Array.isArray(o.months) && o.months.length && o.months.every(m => Number.isInteger(m) && m >= 1 && m <= 12))) bad.push(at + " months=" + JSON.stringify(o.months));
      Object.keys(o).forEach(k => go(o[k], at + "." + k)); };
    go(p.crops, "crops"); go(p.leftOut, "leftOut"); go(p.general, "general"); return bad; },
  noNcs: p => { const hits = []; const go = (o, at) => { if (Array.isArray(o)) return o.forEach((x, i) => go(x, at + "[" + i + "]")); if (!o || typeof o !== "object") return;
      Object.keys(o).forEach(k => { if (k === "ncs" || o[k] === "ncs") hits.push(at + "." + k); go(o[k], at + "." + k); }); };
    go(p.crops, "crops"); return hits; },
  readRule: p => { const bad = []; const go = (o, at, isWin) => { if (Array.isArray(o)) return o.forEach((x, i) => go(x, at + "[" + i + "]", isWin)); if (!o || typeof o !== "object") return;
      if (o.sure === "read") { const s = p.sources[o.src]; if (!s || s.how !== "opened") bad.push(at + " read from " + o.src); else if (isWin && s.region !== "NC") bad.push(at + " date read from non-NC " + o.src); }
      Object.keys(o).forEach(k => go(o[k], at + "." + k, isWin || k === "win" || k === "plantWhen")); };
    go(p.crops, "crops", false); go(p.leftOut, "leftOut", false); return bad; },
  otherRegionRule: p => { const bad = []; const go = (o, at) => { if (Array.isArray(o)) return o.forEach((x, i) => go(x, at + "[" + i + "]")); if (!o || typeof o !== "object") return;
      if (o.sure === "other-region") { const s = p.sources[o.src]; if (!s || !s.region || s.region === "NC") bad.push(at + " " + o.src); }
      Object.keys(o).forEach(k => go(o[k], at + "." + k)); };
    go(p.crops, "crops"); return bad; },
  quotedRule: p => { const bad = []; const go = (o, at) => { if (Array.isArray(o)) return o.forEach((x, i) => go(x, at + "[" + i + "]")); if (!o || typeof o !== "object") return;
      if (o.sure === "quoted") { const s = p.sources[o.src]; if (!s || (s.how !== "summary" && s.how !== "snippet")) bad.push(at + " " + o.src); }
      if (o.sure === "read" || o.sure === "other-region") { const s = p.sources[o.src]; if (s && s.how === "research") bad.push(at + " research source marked " + o.sure); }
      Object.keys(o).forEach(k => go(o[k], at + "." + k)); };
    go(p.crops, "crops"); go(p.general, "general"); return bad; },
  sourcesTable: p => Object.keys(p.sources).filter(k => { const s = p.sources[k]; return !(["opened", "summary", "snippet", "research"].indexOf(s.how) >= 0 && typeof s.region === "string" && s.t); }),
  leftOut: p => { const bad = [];
    ["gooseberry", "currant", "cardoon"].forEach(n => {
      if (p.crops.some(c => c.id.indexOf(n) >= 0 || new RegExp(n, "i").test(c.name))) bad.push(n + " is an entry");
      const l = p.leftOut.find(x => x.id === n); if (!(l && l.why && p.sources[l.src] && SURES.indexOf(l.sure) >= 0)) bad.push(n + " missing from leftOut");
    });
    const g = p.leftOut.find(x => x.id === "gooseberry"), cu = p.leftOut.find(x => x.id === "currant"), ca = p.leftOut.find(x => x.id === "cardoon");
    if (g && !/illegal/.test(g.why)) bad.push("gooseberry reason"); if (cu && !/illegal/.test(cu.why)) bad.push("currant reason");
    if (ca && !(/invasive/.test(ca.why) && ca.sure === "quoted")) bad.push("cardoon must stay snippet-level (quoted), with the invasive reason");
    return bad; },
  skipped: p => p.skipped.filter(s => !(s.row && (s.id === null ? !!s.why : (BASE_IDS.has(s.id) || (p.crops.some(c => c.id === s.id) && !!s.why))))).map(s => s.row),
  unverifiedWhy: p => p.crops.filter(c => (c.unverified !== undefined && c.unverified !== true) || (c.unverified && !c.unverifiedWhy)).map(c => c.id),
  perennials: p => p.crops.filter(c => PERENNIAL_GROUPS.indexOf(c.group) >= 0).filter(c =>
    (c.fit && FITS.indexOf(c.fit.v) < 0) || !(c.fit || c.fitWhy || c.unverified || c.notes) ).map(c => c.id),
  herbs: p => p.crops.filter(c => c.group === "herb" && c.hardyHere && [true, false, "marginal"].indexOf(c.hardyHere.v) < 0).map(c => c.id)
    .concat(p.crops.filter(c => c.group !== "herb" && c.hardyHere).map(c => c.id + " (hardyHere outside herbs)")),
  sameAs: p => p.crops.filter(c => c.sameAs !== undefined && !(BASE_IDS.has(c.sameAs) && c.sameAsNote)).map(c => c.id),
};
const FORBID = ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage"];
const forbidHits = raw => FORBID.filter(t => raw.indexOf(t) >= 0);

console.log("── 1 · the pack ──");
ok("id nc-central-extra, base nc-central, region, name, built date", P.id === "nc-central-extra" && P.base === "nc-central" && P.region === "North Carolina, central (Piedmont)" && /more crops/.test(P.name) && P.built === "2026-12-01");
ok("sures are exactly read | other-region | quoted | calc | guess (no ncs)", JSON.stringify(P.sures) === JSON.stringify(SURES), P.sures);
ok("byId finds a crop, null for unknown; inGroup returns that group", P.byId("muscadine") === P.crops.find(c => c.id === "muscadine") && P.byId("tomato") === null && P.inGroup("nut").every(c => c.group === "nut") && P.inGroup("nut").length > 0);
const RESULTS = {};
Object.keys(C).forEach(k => { RESULTS[k] = C[k](P); });
ok("ids unique", RESULTS.idsUnique.length === 0, RESULTS.idsUnique);
ok("ids kebab-case", RESULTS.idsKebab.length === 0, RESULTS.idsKebab);
ok("no id collides with the 56-crop file (" + BASE_IDS.size + " ids)", RESULTS.noCollision.length === 0 && BASE_IDS.size === 56, RESULTS.noCollision);
ok("every crop has name, emoji, group, family (…aceae) with a listed familySrc, cool true/false/null, life, and only known keys", RESULTS.basics.length === 0, RESULTS.basics);
ok("every crop has planting windows (win for annual groups and herbs, plantWhen for perennials/fruit/vines/nuts) or a noWindow reason", RESULTS.hasWhen.length === 0, RESULTS.hasWhen);

console.log("── 2 · windows ──");
ok("every window: how and season valid; one of from/to (real MM-DD, from ≤ to) · months 1–12 with words · like = one of the 56; season matches its start", RESULTS.windowShape.length === 0, RESULTS.windowShape.slice(0, 6));
const allW = []; P.crops.forEach(c => windowsOf(c).forEach(w => allW.push([c, w])));
ok("some windows of each form exist (dates " + allW.filter(x => x[1].from).length + ", months " + allW.filter(x => x[1].months).length + ", like " + allW.filter(x => x[1].like).length + ")",
  ["from", "months", "like"].every(k => allW.some(x => x[1][k] !== undefined)));
ok("a `like` window is always calc (an NC State row borrowed by analogy, never shown as NC State's own)", allW.filter(x => x[1].like).every(x => x[1].sure === "calc"), allW.filter(x => x[1].like && x[1].sure !== "calc").map(x => x[0].id));

console.log("── 3 · sources and sureness ──");
ok("SOURCES: every entry has how (opened | summary | snippet | research), a region string and a title", RESULTS.sourcesTable.length === 0, RESULTS.sourcesTable);
ok("every win, plantWhen, days, space, more, perennial and other value has a listed src and a valid sure", RESULTS.values.length === 0, RESULTS.values.slice(0, 8));
ok("walk: every `sure` anywhere is valid, every `src` anywhere is listed, every `months` anywhere is 1–12", RESULTS.walk.length === 0, RESULTS.walk.slice(0, 8));
ok("no \"ncs\" key or sureness anywhere in the data", RESULTS.noNcs.length === 0, RESULTS.noNcs);
ok("no `sure:\"ncs\"` text in the file", !/sure\s*:\s*"ncs"/.test(RAW) && !/,\s*"ncs"\s*[,)]/.test(RAW));
ok("\"read\" only from an opened page; a date marked read only from an NC page", RESULTS.readRule.length === 0, RESULTS.readRule.slice(0, 8));
ok("\"other-region\" only from a source whose region is not NC", RESULTS.otherRegionRule.length === 0, RESULTS.otherRegionRule.slice(0, 8));
ok("\"quoted\" only from a summary or excerpt; the research's own working is never read / other-region", RESULTS.quotedRule.length === 0, RESULTS.quotedRule.slice(0, 8));
ok("Clemson C1 and C3 stay summaries; NC State's cover-crop tables (N7) are opened", P.sources.C1.how === "summary" && P.sources.C3.how === "summary" && P.sources.N7.how === "opened" && P.sources.N7.region === "NC");
const sureCount = {}, winSure = {}; let nVals = 0;
(function go(o, inWin) { if (Array.isArray(o)) return o.forEach(x => go(x, inWin)); if (!o || typeof o !== "object") return;
  if (typeof o.sure === "string") { nVals++; sureCount[o.sure] = (sureCount[o.sure] || 0) + 1; if (inWin) winSure[o.sure] = (winSure[o.sure] || 0) + 1; }
  Object.keys(o).forEach(k => go(o[k], inWin || k === "win" || k === "plantWhen")); })(P.crops, false);
console.log("     values by sureness: " + JSON.stringify(sureCount) + " (" + nVals + " values); windows only: " + JSON.stringify(winSure));
ok("most planting windows are NOT read (the honest picture: this pack is mostly other regions and working-out)", (winSure.read || 0) < allW.length / 2, winSure);

console.log("── 4 · left out, skipped, unverified ──");
ok("gooseberry, currant and cardoon are not entries; they are in leftOut with reason, src and sure (cardoon at snippet level)", RESULTS.leftOut.length === 0, RESULTS.leftOut);
ok("every skipped research row names one of the 56 (or a crop here, with why)", RESULTS.skipped.length === 0, RESULTS.skipped);
{ const named = new Set(P.skipped.map(s => s.id)); const miss = BASE.crops.map(x => x.id).filter(id => !named.has(id));
  ok("every one of NC State's 56 crops is named in skipped (research B lists each of them; none is re-entered here)", miss.length === 0, miss); }
ok("unverified:true always says why", RESULTS.unverifiedWhy.length === 0, RESULTS.unverifiedWhy);
const UNV = P.crops.filter(c => c.unverified).map(c => c.id);
console.log("     unverified (" + UNV.length + "): " + UNV.join(", "));
ok("the could-not-verify crops research B names are flagged (goji, hazelnut, sorrel, mâche, komatsuna, broccoli raab, daikon, cress, salsify, amaranth, ground cherry, dry beans, popcorn, gourds)",
  ["goji", "hazelnut", "sorrel", "mache", "komatsuna", "broccoli-raab", "daikon", "cress", "salsify", "amaranth-greens", "ground-cherry", "dry-bean", "popcorn", "gourd-edible"].every(id => P.byId(id) && P.byId(id).unverified === true));
ok("perennials, fruit, vines, nuts: a fit in good|ok|marginal|poor|experimental where given, and a fit, fitWhy or unverified on each", RESULTS.perennials.length === 0, RESULTS.perennials);
ok("herbs: hardyHere is true / false / \"marginal\"; no hardyHere outside herbs", RESULTS.herbs.length === 0, RESULTS.herbs);
ok("sameAs names one of the 56 and says why", RESULTS.sameAs.length === 0, RESULTS.sameAs);

console.log("── 5 · counts ──");
const n = g => P.inGroup(g).length;
const fruit = n("small-fruit") + n("vine") + n("tree-fruit") + n("nut");
console.log("     " + GROUPS.map(g => g + " " + n(g)).join(" · ") + " · total " + P.crops.length);
ok("at least 15 vegetables", n("vegetable") >= 15, n("vegetable"));
ok("at least 20 herbs", n("herb") >= 20, n("herb"));
ok("at least 5 perennial vegetables (floor lowered from 6: research B has 9, of which 3 are NC State rows and cardoon is left out)", n("perennial-veg") >= 5, n("perennial-veg"));
ok("at least 20 fruit, vines and nuts", fruit >= 20, fruit);
ok("at least 5 edible flowers (floor lowered from 6: research B has 8, of which sunflower is an NC State row and squash and chive flowers belong to other crops)", n("flower") >= 5, n("flower"));
ok("at least 6 cover crops and grains", n("cover") >= 6, n("cover"));

console.log("── 6 · hand-checked against research B (re-read after typing) ──");
const c = id => P.byId(id) || {};
const W = (id, i) => (windowsOf(c(id))[i] || {});
const H = [
  ["rabbiteye blueberry: 8 Piedmont varieties (S5); bare-root Feb–Mar read; 5–6 ft in row; harvest mid-June–July (Rowan, S6); pH conflict ×3; Premier pollination conflict (Cabarrus)", () => {
    const b = c("blueberry-rabbiteye");
    return JSON.stringify(b.varieties.v) === JSON.stringify(["Climax","Premier","Centurion","Columbus","Ira","Tifblue","Powderblue","Onslow"]) && b.varieties.src === "S5"
      && W("blueberry-rabbiteye", 0).how === "bare-root" && JSON.stringify(W("blueberry-rabbiteye", 0).months) === "[2,3]" && W("blueberry-rabbiteye", 0).sure === "read"
      && b.space.inRow.v === "60–72" && b.space.rows.v === "120–144" && JSON.stringify(b.harvest.v.months) === "[6,7]" && b.harvest.src === "S6"
      && b.soil.conflict.length === 3 && b.pollination.conflict.src === "S7" && JSON.stringify(b.lasts.v) === "[20,30]"; }],
  ["muscadine: plant late Apr–mid May (NC guide) and late winter (Handbook); prune late Feb–early Mar vs Jan–Mar; no fertilizer after early July; harvest Aug–early Oct; females within ~24 ft", () => {
    const m = c("muscadine");
    return W("muscadine", 0).src === "S10" && JSON.stringify(W("muscadine", 0).months) === "[4,5]" && W("muscadine", 1).src === "S1"
      && JSON.stringify(m.prune.v.months) === "[2,3]" && JSON.stringify(m.prune.conflict.v.months) === "[1,2,3]" && /early July/.test(m.feed.v.cutoff)
      && JSON.stringify(m.harvest.v.months) === "[8,9,10]" && /24 ft/.test(m.pollination.v) && m.varieties.v.selfFertile.indexOf("Carlos") >= 0 && m.varieties.v.female.indexOf("Scuppernong") >= 0
      && m.space.inRow.v === "180–240" && m.firstCrop.v === 3; }],
  ["fig: Celeste, Brown Turkey, Brunswick/Magnolia, Marseille (Handbook); 3–4 yr; freeze ~20 °F vs 12–15 °F conflict; container spring only", () => {
    const f = c("fig");
    return JSON.stringify(f.varieties.v) === JSON.stringify(["Celeste","Brown Turkey","Brunswick/Magnolia","Marseille"]) && JSON.stringify(f.firstCrop.v) === "[3,4]"
      && /20 °F/.test(f.fitWhy.v) && f.fitWhy.conflict.some(x => x.src === "S16" && /12–15/.test(x.note)) && W("fig", 1).how === "container" && W("fig", 1).season === "spring"
      && JSON.stringify(f.harvest.v.months) === "[6,7,8]"; }],
  ["blackberry: erect 3 ft in row, rows ≥10 ft; 2 yr; 5–12 yr; Apache, Arapaho, Navaho, Ouachita …; Natchez from Cabarrus", () => {
    const b = c("blackberry");
    return b.space.inRow.v === "36" && b.space.rows.v === "120" && b.firstCrop.v === 2 && JSON.stringify(b.lasts.v) === "[5,12]"
      && ["Apache","Arapaho","Navaho","Ouachita","Chester","Triple Crown"].every(v => b.varieties.v.indexOf(v) >= 0) && b.varieties.also[0].src === "S7" && b.varieties.also[0].v.indexOf("Natchez") >= 0
      && JSON.stringify(b.harvest.v.months) === "[6,7]"; }],
  ["horseradish: Brassicaceae; root cuttings early spring, 30 in — both from a search excerpt only (quoted)", () => {
    const h = c("horseradish");
    return h.family === "Brassicaceae" && h.space.inRow.v === "30" && h.space.inRow.sure === "quoted" && W("horseradish", 0).sure === "quoted" && h.group === "perennial-veg"; }],
  ["rosemary: hardy in the Piedmont per NC State's herb table (summary) with the not-reliably-hardy conflict; 1 per sq ft (Clemson); 10–12 weeks from seed (excerpt)", () => {
    const r = c("rosemary");
    return r.hardyHere.v === true && r.hardyHere.sure === "quoted" && !!r.hardyHere.conflict && r.space.sqft.v === 1 && r.space.sqft.src === "C2" && r.space.sqft.sure === "read"
      && JSON.stringify(r.more.weeks.v) === "[10,12]" && r.more.weeks.sure === "quoted"; }],
  ["thyme: hardy here; 8–10 weeks as a seedling (Johnny's, read); plants or cuttings", () => {
    const t = c("thyme"); return t.hardyHere.v === true && JSON.stringify(t.more.weeks.v) === "[8,10]" && t.more.weeks.src === "JSS" && t.more.weeks.sure === "read" && /cuttings/.test(t.startHow.v); }],
  ["chives: hardy here; 9 per sq ft (Clemson, read); planting Mar–Apr or Sep is a guess", () => {
    const h = c("chives"); return h.hardyHere.v === true && h.space.sqft.v === 9 && h.space.sqft.sure === "read" && JSON.stringify(W("chives", 0).months) === "[3,4]" && W("chives", 0).sure === "guess" && JSON.stringify(W("chives", 1).months) === "[9]"; }],
  ["edamame: Clemson May 1–Jun 15 and Jul 1–15 (other-region); AG-806 mid-May to June (quoted); 60–70 days; soil 65 °F (Southern Exposure)", () => {
    const e = c("edamame");
    return W("edamame", 0).from === "05-01" && W("edamame", 0).to === "06-15" && W("edamame", 0).sure === "other-region" && W("edamame", 1).from === "07-01" && W("edamame", 1).to === "07-15"
      && W("edamame", 2).src === "N8" && W("edamame", 2).sure === "quoted" && e.days.v === "60–70" && e.more.soil.v.minF === 65; }],
  ["tomatillo: 85 days from transplanting (Southern Exposure); plant as tomato Apr 15–Jun 30 (calc); 5–8 weeks indoors (calc)", () => {
    const t = c("tomatillo");
    return t.days.v === "85" && t.days.src === "SE" && t.days.sure === "read" && W("tomatillo", 0).from === "04-15" && W("tomatillo", 0).to === "06-30" && W("tomatillo", 0).sure === "calc"
      && JSON.stringify(t.more.weeks.v) === "[5,8]" && t.notes.some(n => /2 plants/.test(n.v)); }],
  ["crimson clover: NC State Piedmont Aug 25–Oct 1 (read); kill mid–late April; Virginia's before mid-September kept as a conflict", () => {
    const k = c("crimson-clover");
    return W("crimson-clover", 0).from === "08-25" && W("crimson-clover", 0).to === "10-01" && W("crimson-clover", 0).src === "N7" && W("crimson-clover", 0).sure === "read"
      && JSON.stringify(k.kill.v.months) === "[4]" && k.kill.sure === "read" && k.conflict.src === "V2"; }],
  ["pawpaw: fall or spring (Clemson, other-region); 8 Handbook varieties; needs a second different tree; 5–7 yr vs grafted 3–4 conflict; Annonaceae", () => {
    const p = c("pawpaw");
    return W("pawpaw", 0).src === "S19" && W("pawpaw", 0).sure === "other-region" && W("pawpaw", 1).season === "spring" && p.varieties.v.length === 8 && p.varieties.v.indexOf("NC-1") >= 0
      && /second/.test(p.pollination.v) && JSON.stringify(p.firstCrop.v) === "[5,7]" && p.firstCrop.conflict.src === "S19" && p.family === "Annonaceae"; }],
  ["Asian persimmon: Fuyu, Jiro, Hanagosho; 15 ft; 2 cultivars vs Pender self-fruitful; Sept–Nov; eastern-NC-only conflict", () => {
    const p = c("persimmon-asian");
    return JSON.stringify(p.varieties.v) === JSON.stringify(["Fuyu","Jiro","Hanagosho"]) && p.size.v === "15 ft" && p.pollination.conflict.src === "S9"
      && JSON.stringify(p.harvest.v.months) === "[9,10,11]" && /eastern NC only/.test(p.fitWhy.v) && !!p.fitWhy.conflict; }],
];
H.forEach(([name, f]) => { let r = false, err; try { r = f(); } catch (e) { err = String(e); } ok(name, r === true, err); });
ok(H.length + " hand-checked entries (at least 12 asked)", H.length >= 12);

console.log("── 7 · pure data, registered, not wired in ──");
const startI = RAW.indexOf("// GARDENPACK_NC_CENTRAL_EXTRA_START"), endI = RAW.indexOf("// GARDENPACK_NC_CENTRAL_EXTRA_END");
ok("the file is one GARDENPACK_NC_CENTRAL_EXTRA_START … _END block", startI === 0 && endI > 0 && RAW.trimEnd().endsWith("// GARDENPACK_NC_CENTRAL_EXTRA_END")
  && RAW.split("GARDENPACK_NC_CENTRAL_EXTRA_START").length === 2 && RAW.split("GARDENPACK_NC_CENTRAL_EXTRA_END").length === 2);
ok("the header names her wish, the date and research B", /2026-12-01/.test(RAW.slice(0, 1500)) && /research_B_crops\.md/.test(RAW.slice(0, 2500)) && /never present a guess as NC State/.test(RAW.slice(0, 1500)));
const hits = forbidHits(RAW);
ok("no db., fetch(, setInterval, setTimeout, document. or localStorage anywhere in the file", hits.length === 0, hits);
ok("no 🔀 emoji (the house rule)", RAW.indexOf("🔀") < 0);
{
  const win = { HA_GARDEN_PACKS: { "nc-central": { id: "nc-central" } } };
  const ctx = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, ctx, { filename: "gardenpack_nc_central_extra.js" }); } catch (e) { threw = String(e); }
  const pk = win.HA_GARDEN_PACKS && win.HA_GARDEN_PACKS["nc-central-extra"];
  ok("in a browser-like sandbox it registers window.HA_GARDEN_PACKS[\"nc-central-extra\"] and keeps the nc-central pack", !threw && !!pk && pk.crops.length === P.crops.length && win.HA_GARDEN_PACKS["nc-central"].id === "nc-central", threw);
  ok("…and adds no other global", Object.keys(ctx).sort().join() === "window" && Object.keys(win).join() === "HA_GARDEN_PACKS", [Object.keys(ctx), Object.keys(win)]);
  const win2 = {}; let pk2 = null; try { vm.runInNewContext(RAW, { window: win2 }); pk2 = win2.HA_GARDEN_PACKS && win2.HA_GARDEN_PACKS["nc-central-extra"]; } catch (e) { /* reported below */ }
  ok("…and creates HA_GARDEN_PACKS when it is not there yet", !!pk2 && typeof pk2.byId === "function");
}
const notWired = t => t.indexOf("gardenpack_nc_central_extra") < 0 && t.indexOf("nc-central-extra") < 0;
for (const f of ["index.html", "sw.js"]) ok(f + " does not mention the extra pack (nothing loads it yet)", notWired(fs.readFileSync(path.join(__dirname, f), "utf8")));

console.log("── 8 · every checker can fail (one planted fault each, on a copy) ──");
const copy = () => { const q = JSON.parse(JSON.stringify({ crops: P.crops, leftOut: P.leftOut, skipped: P.skipped, general: P.general, sources: P.sources })); return q; };
const PLANT = {
  idsUnique:      q => { q.crops[1].id = q.crops[0].id; },
  idsKebab:       q => { q.crops[0].id = "Dry_Bean"; },
  noCollision:    q => { q.crops[0].id = "tomato"; },
  basics:         q => { delete q.crops[3].family; },
  hasWhen:        q => { delete q.crops.find(x => x.id === "edamame").win; },
  windowShape:    q => { q.crops.find(x => x.id === "edamame").win[0].to = "02-30"; },
  values:         q => { delete q.crops.find(x => x.id === "fig").firstCrop.src; },
  walk:           q => { q.crops.find(x => x.id === "muscadine").harvest.v.months = [8, 13]; },
  noNcs:          q => { q.crops.find(x => x.id === "tatsoi").win[0].sure = "ncs"; },
  readRule:       q => { q.crops.find(x => x.id === "endive-escarole").win[0].sure = "read"; },   // a Virginia date marked read
  otherRegionRule:q => { q.crops.find(x => x.id === "crimson-clover").win[0].sure = "other-region"; }, // NC State marked other-region
  quotedRule:     q => { q.crops.find(x => x.id === "dry-bean").days.sure = "quoted"; },        // research working marked quoted
  sourcesTable:   q => { q.sources.SE.how = "maybe"; },
  leftOut:        q => { q.crops.push({ id: "gooseberry", name: "Gooseberry" }); },
  skipped:        q => { q.skipped.push({ row: "made up", id: "not-a-crop" }); },
  unverifiedWhy:  q => { delete q.crops.find(x => x.id === "goji").unverifiedWhy; },
  perennials:     q => { q.crops.find(x => x.id === "fig").fit.v = "excellent"; },
  herbs:          q => { q.crops.find(x => x.id === "thyme").hardyHere.v = "yes"; },
  sameAs:         q => { q.crops.find(x => x.id === "cowpea-cover").sameAs = "cowpea"; },
};
const notCaught = [];
Object.keys(C).forEach(k => { const q = copy(); if (!PLANT[k]) { notCaught.push(k + " (no planted fault)"); return; } PLANT[k](q); let got; try { got = C[k](q); } catch (e) { got = ["threw " + e]; } if (!got.length) notCaught.push(k); });
ok("each of the " + Object.keys(C).length + " checkers reports its planted fault", notCaught.length === 0, notCaught);
ok("the purity scan catches a planted setTimeout( and localStorage", forbidHits(RAW + "\nsetTimeout(x);localStorage").length === 2);
ok("the not-wired scan catches a page that loads the file", !notWired('<script src="gardenpack_nc_central_extra.js"></script>'));
{ // the hand checks read the live pack: flip one value for a moment, run its check, put it back
  const r = P.byId("rosemary").hardyHere, r0 = r.v; const before = H[5][1](); r.v = false; let after; try { after = H[5][1](); } catch (e) { after = false; } r.v = r0;
  ok("a hand check fails when its value changes (rosemary hardiness flipped, then restored)", before === true && after === false && H[5][0].indexOf("rosemary") === 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
