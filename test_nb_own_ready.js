// NBOWNREADY — a child with a notebook built just for them can move to the ready-made one, with the page designs, and back.
// Run: node test_nb_own_ready.js      Adrienne 2026-12-28: "I'm not set on my kids' notebooks staying the same. I'm good with switching them to these as well."
const fs = require("fs"), path = require("path"), vm = require("vm"); let ok = 0, bad = 0;
const t = (n, c, x) => { if (c) ok++; else { bad++; console.log("FAIL " + n + (x !== undefined ? " — " + x : "")); } };
const NS = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), IX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const TY = {}, w = { HA_FAMILY: { familyName: "Practice Family" }, haNbTypeOf: k => TY[k] || "" }; new Function("window", "document", NS)(w, undefined); const N = w.HoweNotebooks;
const DN = ["monday", "tuesday", "wednesday", "thursday", "friday"], dates = {}; DN.forEach((d, i) => dates[d] = "Jan " + (11 + i));
const G = { lucy: ["1st Grade", "lib12"], ellis: ["4th Grade", "lib34"], lincoln: ["6th Grade", "lib56"], julian: ["Pre-K", ""] };
const ctx = (k, x) => Object.assign({ nbKidName: "Child", kidName: "Child", grade: G[k][0], nbGrade: G[k][0], isPreK: k === "julian", weekNum: "20", weekDates: "Jan 11–15, 2027", weekData: { dates, tasks: [] }, masteryItems: [], extraPages: {} }, x);
const go = (k, x) => N.generate(k, ctx(k, x)).student, D = { nbDesign: { design: "trail", fav: "dogs" } }, worn = h => (h.match(/class="page [^"]*\btr[ld]\b/g) || []).length, pages = h => (h.match(/<div class="page[ "]/g) || []).length;
Object.keys(G).forEach(k => {
  const own = go(k, {});
  t(k + ": nothing changes until the child is moved, also with a design saved", go(k, D) === own && go(k, Object.assign({ readyMade: false }, D)) === own);
  TY[k] = G[k][1]; const moved = go(k, Object.assign({ readyMade: true, notebookType: G[k][1] }, D)); TY[k] = "";
  t(k + ": moved, the notebook is another one and every page wears the design", moved !== own && worn(moved) === pages(moved) && pages(moved) > 8, worn(moved) + " of " + pages(moved));
  t(k + ": moved back, the own notebook is byte for byte the same", go(k, { readyMade: false }) === own);
});
t("which ready-made notebook each child gets", ["lucy", "ellis", "lincoln", "julian"].map(k => N.readyFor(k, G[k][0])).join() === "lib12,lib34,lib56,pk", ["lucy", "ellis", "lincoln", "julian"].map(k => N.readyFor(k, G[k][0])).join());
// the picker shows a child who has not moved real title pages too: they were empty in the first try on the family's own app (2026-12-28)
Object.keys(G).forEach(k => { const v = { nbDesign: { design: "trail", fav: "sharks", art: "soft" } }, y = Object.assign({ readyMade: true, notebookType: G[k][1] }, v), soft = k === "lucy" || k === "julian", none = !N.trail.cover(k, ctx(k, v)); TY[k] = G[k][1]; t(k + ": a title page to look at, only while the picker counts them as moved", none && / trc /.test(N.trail.cover(k, ctx(k, y))) && N.trail.artFiles(k, ctx(k, y)).length === (soft ? 2 : 0)); TY[k] = ""; });
{ const B = IX.slice(IX.indexOf("// NBOWNREADY_START"), IX.indexOf("// NBOWNREADY_END")); t("everything the picker draws with is asked as for a moved child", ["nbDesLooks", "nbDesPages", "nbDesCover", "nbDesArtFiles"].every(f => new RegExp("^" + f + "=function\\(kid[^\\n]*nbReadyOwn\\(kid\\)\\?nbReadyAs\\(kid", "m").test(B))); }
t("a child without a notebook of their own is never asked", N.readyFor("somebody", "1st Grade") === "");
// the family's activity books come along on the Brain Break pages, and the paper dolls at the end with an empty back
{ TY.lucy = "lib12"; const P = "data:image/png;base64,AAAA", h = go("lucy", Object.assign({ readyMade: true, notebookType: "lib12", dotdot: P + "1", coloring: P + "2", dolls: { doll: P + "3", outfit: P + "4" } }, D)); TY.lucy = "";
  t("her connect the dots and coloring pictures are on Brain Break pages", h.includes(P + "1") && h.includes(P + "2"));
  t("the paper dolls come last, each with an empty back", h.indexOf(P + "3") > 0 && h.indexOf(P + "4") > h.indexOf(P + "3") && /leave empty so the doll cuts out clean/.test(h) && pages(h) % 2 === 0, pages(h)); }
// Lucy's Letter Team Play page, from the letter teams her own phonics book has taught (found missing on a real week, 2026-12-28)
{ const loe = ["sh", "th", "ck", "igh", "ch", "ee", "er"].map((pg, i) => ({ pg, lesson: i + 1 })), wk = { loe, words: undefined }, own = N.generate("lucy", ctx("lucy", wk)).student; TY.lucy = "lib12"; const m = x => N.generate("lucy", ctx("lucy", Object.assign({ readyMade: true, notebookType: "lib12" }, x))), a = m(Object.assign({}, D, wk)), b = m(wk), z = m({}); TY.lucy = "";
  const bits = h => (h.match(/<span class="ltp-(?:text|clue|bw)">[^<]*/g) || []).join("|"), all = o => Object.keys(o).filter(k => typeof o[k] === "string").map(k => o[k]).join("\n");
  t("her Letter Team Play page comes along, with the same words", bits(own).length > 100 && bits(b.student) === bits(own) && bits(a.student) === bits(own), bits(b.student).length + " of " + bits(own).length);
  t("and it wears the design like the rest", worn(a.student) === pages(a.student) && pages(a.student) >= pages(m(D).student) + 1, worn(a.student) + " of " + pages(a.student));
  t("its answers are in the parent guide", /Letter Team Play — answers/.test(all(a)) && !/Letter Team Play — answers/.test(a.student));
  t("no phonics book, no page", !/ltp-/.test(z.student) && !/Letter Team Play/.test(all(z))); }
// the sight words go on by the same rule: a child whose words follow the drills still does after the move (found on a real week, 2026-12-28)
if (N.followsDrills) t("follow the drills stays as it was", ["lucy", "ellis", "lincoln", "julian"].every(k => N.followsDrills(k, { readyMade: true, notebookType: G[k][1] }) === N.followsDrills(k, { readyMade: false })) && N.followsDrills("lucy", { readyMade: true, notebookType: "lib12" }) === true); else t("nbFollowsDrills is there to ask", false);
// index.html: when it starts, what is saved, and that every write is one small field and never on a dry run
const A = IX.indexOf("// NBOWNREADY_START"), Z = IX.indexOf("// NBOWNREADY_END"), B = IX.slice(A, Z);
t("index.html has one marked block with her words", A > 0 && Z > A && IX.indexOf("// NBOWNREADY_START", A + 1) < 0 && /2026-12-28/.test(B));
t("notebooks.js has one marked block", NS.split("// NBOWNREADY_START").length === 2 && NS.split("// NBOWNREADY_END").length === 2);
t("every write is behind db and not a dry run", (B.match(/db\.ref\(/g) || []).length > 0 && B.split("\n").filter(l => /db\.ref\(/.test(l)).every(l => /_dryRun\(\)/.test(l) || /notebookSettings\//.test(l)), B.split("\n").filter(l => /db\.ref\(/.test(l) && !/_dryRun\(\)/.test(l)).join(" ").slice(0, 200));
t("all four of the boys' lists go on, the two thinking ones in their own order", ["wordBank", "convBank", "cogatBank", "quantBank"].every(b => B.includes('["' + b + '",')) && /nbLadderTrack=function/.test(B) && /nbReadyTrack0\(kind,kid\)/.test(B));
t("a list last used this very week still goes on (the samples, and a week printed ahead)", /Math\.min\(parseInt\(c\.week,10\)\|\|1,nbTargetWkNum\(\)-1\)/.test(B));
t("no shuffle emoji, plain words on the buttons", !B.includes("🔀") && /Go back to/.test(B));
{ const at = B.search(/window\.haNbReady\s*=/), f = B.slice(at, B.indexOf("\n}", at) > 0 && B.indexOf("\n}", at) - at < 1500 ? B.indexOf("\n}", at) + 2 : B.indexOf(";\n", at) + 1); t("the question the notebook asks is there", at > 0 && f.length > 40); }
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
