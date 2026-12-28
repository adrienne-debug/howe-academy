// NBTRAIL — the Trail page design (notebooks.js). Run: node test_nb_trail.js
// It fails when a design leaves out a part the grade's ready-made notebook has, or a daily part the children's own notebooks have.
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let ok = 0, bad = 0; const t = (n, c, x) => { if (c) ok++; else { bad++; console.log("FAIL " + n + (x ? " — " + x : "")); } };
const BAND = { g1: "lib12", g2: "lib12", g3: "lib34", g4: "lib34", g5: "lib56", g6: "lib56", g7: "lib78", g8: "lib78" };
const load = src => { const w = { HA_FAMILY: { familyName: "Rivera Family" }, haNbTypeOf: k => BAND[k] || "" }; new Function("window", "document", src)(w, undefined); return w.HoweNotebooks; };
const N = load(SRC), cut = SRC.indexOf("  // NBTRAIL_START"), end = SRC.indexOf("  // NBTRAIL_END\n");
t("the block is marked", cut > 0 && end > cut);
const OLD = load(SRC.slice(0, cut) + SRC.slice(end));
const L = N.ladders, rj = f => JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", f + ".json"), "utf8"));
const TR = { reasoning: L.track("reasoning", rj("reasoning")), number: L.track("number", rj("number_thinking"), { shared: true }), words: L.track("words", rj("word_of_day")), language: L.track("language", rj("language")), reading: L.track("reading", rj("read_and_answer")) };
const GR = { gPK: "Pre-K", gK: "Kindergarten", g1: "1st Grade", g2: "2nd Grade", g3: "3rd Grade", g4: "4th Grade", g5: "5th Grade", g6: "6th Grade", g7: "7th Grade", g8: "8th Grade" };
const DN = ["monday", "tuesday", "wednesday", "thursday", "friday"], dates = {}; DN.forEach((d, i) => dates[d] = "January " + (11 + i) + ", 2027");
const SHORT = ["📖 Read aloud", "📐 Math — Lesson 61", "✏️ Handwriting", "📚 Spelling", "📗 Reader", "🔬 Science", "🌍 History", "🃏 Daily Drill", "🎵 Music", "🚲 Outside"];
const LONG = ["📖 Read aloud with Grandma", "📐 Singapore Math 4A — Lesson 61", "✏️ Handwriting practice book", "📚 Spelling Level 5", "📗 The very long title of a chapter book, chapter 9", "🔬 Science and nature study", "🌍 History of the world, Volume 2", "🃏 Daily Drill", "🎹 Piano lesson", "🚲 Outside", "🗣️ Spanish", "🎨 Art history", "💻 Typing", "🧩 Logic", "✍️ Grammar book", "🏊 Swim team"];
const card = (s, q, a, i) => ({ id: "c" + s + i, subject: s, prompt: q, answer: a, status: "active", tier: ["daily", "weekly", "monthly"][i % 3], recentMiss: i === 2 ? 1 : 0, drop_count: 0 });
const CARDS = [].concat([["7+5", "12"], ["12-5", "7"], ["9+4", "13"], ["15-8", "7"], ["3+9", "12"], ["8+6", "14"]].map((c, i) => card("Math Facts", c[0], c[1], i)), [["6 × 7", "42"], ["8 × 7", "56"], ["48 ÷ 6", "8"], ["9 × 6", "54"]].map((c, i) => card("Multiply and Divide", c[0], c[1], i)),
  [["Utah", "Salt Lake City"], ["Ohio", "Columbus"], ["Texas", "Austin"]].map((c, i) => card("State Capitals", c[0], c[1], i)), [["brave", "not afraid"], ["tiny", "very small"], ["flimsy", "weak"]].map((c, i) => card("Vocabulary", c[0], c[1], i)));
const ctx = (k, o) => { o = o || {}; const g = GR[k], gk = /^g[PK]/.test(k) ? "" : String(parseInt(g)), lad = {};
  if (gk && !o.bare) Object.keys(TR).forEach(x => { const lv = L.defaultLevel(x, gk), st = { on: !!lv, lv, ready: true }; st.next = lv ? L.next(TR[x], st, 20, L.perWeek[x]) : null; lad[x] = st; });
  const c = { kidName: o.name || "Rosie", nbKidName: o.name || "Rosie", grade: g, nbGrade: g, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: DN.flatMap(d => (o.full ? LONG : SHORT).map((x, i) => ({ who: k, day: d, title: x, time: "9:00 AM", mom: i === 4 && o.full ? "required" : undefined }))) }, extraPages: {}, units: [], masteryItems: o.bare ? [] : CARDS, ladders: lad };
  if (!gk) { c.isPreK = true; c.notebookTheme = "farm"; if (k === "gK") c.nbLevel = { littleLetters: true }; }
  if (!o.bare && (k === "g1" || k === "g2")) { c.calendarPath = { stage: 5, label: "Months & seasons" }; c.loe = [{ pg: "sh", sounds: "/sh/", lesson: 41 }, { pg: "th", sounds: "/th/", lesson: 43 }]; }
  return Object.assign(c, o.ctx); };
const des = (f, x) => ({ ctx: { nbDesign: Object.assign({ design: "trail", fav: f }, x) } });
const labels = h => [...h.matchAll(/<div class="page-label"[^>]*>([^<]*)/g)].map(m => m[1]);
const text = s => s.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/’/g, "'").replace(/\s+/g, " ").toLowerCase();
const days = h => { const by = {}; h.split('<div class="page-label">').slice(1).forEach(x => { const l = x.slice(0, x.indexOf("<")); if (!/daily page/i.test(l)) return; const d = /(\w+day)/i.exec(l)[1].toLowerCase(); by[d] = (by[d] || "") + x.slice(x.indexOf("<")); }); return by; };
// words a design may say its own way (headings, the greeting, the grade and the year); every other word of the plain page must be there
const FREE = new Set("1st 2nd 3rd 4th 5th 6th 7th 8th 7th–8th grade notebook week good morning! today today's i feel… feel? (circle one) (circle) practice — two questions one question · with a my jobs tick each work from drill cards 2027 11, 12, 13, 14, 15, of pre-k kindergarten daily start here! all done! closing here start last page".split(" "));
let sizes = 0; const same = h => h.replace(/\brsp\d+/g, "rsp");   // a puzzle's fill pattern is numbered as it is drawn
Object.keys(GR).forEach(k => [{}, { full: true, name: "Maximiliana" }, { bare: true }].forEach(o => {
  const w = k + (o.full ? " full" : o.bare ? " bare" : ""), plain = N.generate(k, ctx(k, o)), was = OLD.generate(k, ctx(k, o));
  t(w + ": with no design every page is byte for byte the old one", same(plain.student) === same(was.student) && same(plain.parent) === same(was.parent));
  const out = N.generate(k, ctx(k, Object.assign({}, o, des("horses")))), A = labels(plain.student), B = labels(out.student);
  t(w + ": no page is left out", A.every(x => B.includes(x)), A.filter(x => !B.includes(x)).join());
  const p = days(plain.student), q = days(out.student); t(w + ": five daily pages", Object.keys(q).length === 5 && /class="page[^"]* trl /.test(out.student));
  const PG = h => { const o = []; let l = ""; for (const m of h.matchAll(/<div class="page-label"[^>]*>([^<]*)|<div class="page[ "]/g)) { if (m[1] !== undefined) l = m[1]; else { o.push(l); l = ""; } } return o; }, G = PG(out.student);
  t(w + ": the same pages, plus the second sides", G.filter(x => !/second side/.test(x)).sort().join() === PG(plain.student).sort().join());
  if (!o.bare) t(w + ": a two sided day is the front and back of one sheet", G.every((x, i) => !/second side/.test(x) || i % 2 === 1), G.map((x, i) => i % 2 + x).filter(x => /daily/i.test(x)).join());
  DN.forEach(d => { const V = text(q[d]), miss = text(p[d]).split(" ").filter(x => /[a-z0-9]/.test(x) && !FREE.has(x) && !V.includes(x) && !/^\d+$/.test(x)); if (!/^g[PK]/.test(k)) t(w + " " + d + ": every word of the day's boxes is on the design", !miss.length, miss.join(" ")); else t(w + " " + d + ": every box of the day is on the design", ["letter of the day", "trace my name", "number of the day", "shape", "weather?", "yesterday", "favorite part"].every(x => !text(p[d]).includes(x) || V.includes(x))); });
  if (/^g[PK]/.test(k)) return;
  const V = text(q.tuesday), n = +k.slice(1), has = (x, y) => t(w + ": has " + x, V.includes(y || x));
  // the parts the children's own notebooks have every day
  has("something learned", o.bare ? "something i learned" : n < 4 ? "something i learned today" : n > 6 ? "most useful thing" : "one thing i learned today"); has("a thankful line", n < 4 ? "i am thankful for" : "grateful for"); has("how each subject went", "✓ got it"); has("how the day went", n < 4 ? "how did today go?" : "how it went");
  if (n < 3) { has("today's date"); has("the weather", "weather today"); has("yesterday", "yesterday was"); has("tomorrow", "tomorrow is"); has("the day of the month", "of january"); t(w + ": has the date to trace or write", n === 1 ? /class="tntx"/.test(q.tuesday) : V.includes("write the date")); }
  if (o.bare) { t(w + ": no unit on, no sums and no sound", !/k-sums|k-sound/.test(q.tuesday)); return; }
  if (n < 3) { has("the look back", "look back"); t(w + ": sums from the child's own cards", /k-sums/.test(q.tuesday)); t(w + ": the sound of the day", /k-sound/.test(q.tuesday)); if (n === 1) t(w + ": number line and ten frame", /class="tsl"/.test(q.tuesday) && /class="tfr"/.test(q.tuesday)); t(w + ": the season is asked, not told (stage 5)", !V.includes("winter")); }
  else { has("the word of the day", "word of the day"); has("math from the drills", "×"); t(w + ": a word problem", DN.some(d => /k-story/.test(q[d]))); }
  const small = [...q.tuesday.replace(/<svg[\s\S]*?<\/svg>/g, "").matchAll(/font-size:\s*([\d.]+)px/g)].map(m => +m[1]); sizes = Math.min(sizes || 99, ...small);
  t(w + ": answers are not on the child's page", !/Answers for/.test(out.student) && /Answers for/.test(out.parent));
  t(w + ": nothing new to save", Object.keys(out).sort().join() === Object.keys(plain).sort().join(), Object.keys(out).join());
}));
// every design, with every favorite: the same parts as Trail has, box for box
{ const DS = Object.keys(N.trail.designs), box = h => { const o = {}; DN.forEach(d => { o[d] = [...days(h)[d].matchAll(/<div class="tc[^"]* k-(\w+)"/g)].map(m => m[1]).sort().join(); }); return JSON.stringify(o); }, inner = h => DN.map(d => [...days(h)[d].matchAll(/ k-\w+"[^>]*>(?:<div class="tn">\d+<\/div>)?(?:<div class="th[^>]*>[\s\S]*?<\/div>)?([\s\S]*?)(?=<div class="tc|<div class="tr |<\/div><\/div><\/div>)/g)].map(m => text(m[1])).join("|")).join("|");
  t("six designs besides Trail, three on every shelf", DS.length === 6 && Object.values(N.trail.shelf).every(L => L.length === 3 && L.every(x => x === "trail" || DS.includes(x))));
  Object.keys(GR).forEach(k => [{}, { full: true, name: "Maximiliana" }].forEach(o => { const T0 = N.generate(k, ctx(k, Object.assign({}, o, des("horses")))), L0 = labels(T0.student).join();
    DS.forEach(D => { const h = N.generate(k, ctx(k, Object.assign({}, o, des("horses", { design: D })))), w = k + (o.full ? " full " : " ") + D;
      t(w + ": the same pages as Trail", labels(h.student).join() === L0); if (!/^g[PK]/.test(k)) { t(w + ": every box Trail has", box(h.student) === box(T0.student)); t(w + ": the same words to read in them", inner(h.student) === inner(T0.student)); }
      else t(w + ": every box of the day", ["letter of the day", "trace my name", "number of the day", "shape", "weather?", "yesterday", "favorite part"].every(x => DN.every(d => text(days(h.student)[d]).includes(x)))); }); }));
  N.trail.favs.forEach(F => { t(F.key + " sits on a shelf", F.styles.length > 0 && F.styles.every(s => N.trail.shelf[s])); DS.forEach(D => ["gPK", "g2", "g6"].forEach(k => { const h = N.generate(k, ctx(k, des(F.key, { design: D }))).student, b = h.slice(h.indexOf("<body")); t(D + " " + F.key + " " + k, h.includes('class="page trl') && !/undefined|NaN|\[object/.test(b), (/.{40}(undefined|NaN|\[object).{20}/.exec(b) || [""])[0]); })); });
  t("a design nobody has = the plain notebook", N.generate("g1", ctx("g1", des("horses", { design: "nothing" }))).student === N.generate("g1", ctx("g1")).student); t("…nor a name every object has", N.generate("g1", ctx("g1", des("horses", { design: "constructor" }))).student === N.generate("g1", ctx("g1")).student); }
// the word problem and the day's math fit the grade, and a day never asks the same sum twice
{ const up = (L, x) => L.map((c, i) => Object.assign(card(c[0], c[1], c[2], i), x)), nrm = s => s.replace(/[−–]/g, "-").replace(/[\s=]/g, "");
  const HARD = [["Before Algebra", "Solve 3x + 4 = 19", "x = 5"], ["Before Algebra", "What is 4(b + 2) when b = 3?", "20"], ["Before Algebra", "Solve 5n + 10 = 45", "n = 7"], ["Ratios and Percents", "30 is 75% of what number?", "40"], ["Negative Numbers", "Start at −3 and go down 4: where do you land?", "−7"], ["Math Facts", "25% of 80", "20"], ["Math Facts", "75% of 200", "150"], ["Math Facts", "12²", "144"], ["Multiply and Divide", "12 × 8", "96"], ["Multiply and Divide", "63 ÷ 9", "7"], ["Math Facts", "7+5", "12"]];
  const EASY = [["7+5", "12"], ["12-5", "7"], ["9+4", "13"], ["15-8", "7"], ["3+9", "12"], ["8+6", "14"], ["11-4", "7"]].map(c => ["Math Facts", c[0], c[1]]);
  const KIND = { 1: /in all|are left/, 2: /in all|are left/, 3: /share|in all/, 4: /use|more/, 5: /%|boxes/, 6: /%|boxes/, 7: /equation|% off/, 8: /equation|% off/ };
  Object.keys(BAND).forEach(k => { const g = +k.slice(1), items = up(g < 3 ? EASY : HARD), all = [];
    [18, 19, 20, 21].forEach(wk => { const o = N.generate(k, ctx(k, { ctx: { masteryItems: items, weekNum: "week" + wk, nbDesign: { design: "trail", fav: "sharks" } } })), q = days(o.student);
      DN.forEach(d => { const S = (/k-story"[^>]*>([\s\S]*?)<div class="tdraw/.exec(q[d]) || ["", ""])[1], T = text(S); if (T) all.push(T);
        if (T && g > 2) t(k + " the story is at the grade: " + T.slice(0, 60), KIND[g].test(T) && !(g > 3 && /how many \w+ do they have in all/.test(T)));
        const body = nrm(q[d].replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "|").replace(/&nbsp;/g, "")); items.forEach(c => { const x = nrm(c.prompt).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), hits = (body.match(new RegExp("(^|[^\\d])" + x + "(?!\\d)", "g")) || []).length; if (hits > 1) t(k + " week " + wk + " " + d + ": " + c.prompt + " is asked once", false, String(hits)); });
        if (g > 2) t(k + " week " + wk + " " + d + ": math from the drills", /k-math/.test(q[d])); });
      if (g > 6) t(k + ": 7 + 5 is not asked of an older child", !/7\+5(?!\d)/.test(nrm(text(Object.values(q).join(" "))))); });
    t(k + ": the stories change", new Set(all).size >= Math.min(4, all.length), all.length + " stories, " + new Set(all).size + " different"); });
  // every answer in the guide is worked out again from its own words
  const W0 = N.generate("g7", ctx("g7", { ctx: { masteryItems: up(HARD), nbDesign: { design: "trail", fav: "sharks" } } })).parent, hows = [...W0.matchAll(/(\d+) visits \((\d+)v \+ (\d+) = (\d+)\)/g)], price = [...W0.matchAll(/\$(\d+) \((\d+) − (\d+) is (\d+), then times (\d)\)/g)];
  t("7th: equation answers are right", hows.length > 0 && hows.every(m => +m[1] * +m[2] + +m[3] === +m[4])); t("7th: sale answers are right", price.length > 0 && price.every(m => m[2] - m[3] === +m[4] && m[4] * m[5] === +m[1])); }
// a new child with no daily work switched on: every line a child writes on is there, and nothing learned is asked for twice
Object.keys(BAND).forEach(k => ["trail"].concat(Object.keys(N.trail.designs)).forEach(D => { const q = days(N.generate(k, ctx(k, Object.assign({ bare: true }, des("horses", { design: D })))).student).tuesday, V = text(q), g = +k.slice(1), end = q.slice(q.indexOf("k-end"));
  t(k + " bare " + D + ": what was learned has room to write", g > 3 ? /class="tlns" style="min-height:\d+px;background:linear-gradient\([^"]* repeat-y/.test(end) : (/class="te0">[\s\S]*?<\/b>((?:<div class="tl[^>]*><\/div>)+)/.exec(end) || ["", ""])[1].length > 0);
  t(k + " bare " + D + ": it is asked once", (V.match(/something i learned|one thing i learned/g) || []).length === 1); if (g > 2) t(k + " bare " + D + ": every closing line has its line", ["What went well", "Still to finish", "Tomorrow I will"].every(x => new RegExp("<b>" + x + "</b><(?:u|div class=\"tl)").test(end)) && !/closing the day/.test(V)); }));
// ⏱ Short practice: its one page a day wears the design, with nothing added and nothing left out
Object.keys(BAND).forEach(k => ["trail"].concat(Object.keys(N.trail.designs)).forEach(D => { const X = { nbShort: true }, a = N.generate(k, ctx(k, { ctx: X })).student, b = N.generate(k, ctx(k, { ctx: Object.assign({ nbDesign: { design: D, fav: "space" } }, X) })).student, P = h => h.split('<div class="page-label">').slice(1).filter(x => /^[^<]*Practice page/.test(x));
  const p = P(a), q = P(b); t(k + " short " + D + ": the same pages", labels(a).join() === labels(b).join() && p.length === 5 && q.every(x => /class="page[^"]* trl /.test(x)));
  p.forEach((x, i) => { const V = text(q[i].slice(q[i].indexOf("<"))), miss = text(x.slice(x.indexOf("<"))).split(" ").filter(w => /[a-z0-9]/.test(w) && !FREE.has(w) && !V.includes(w) && !/^\d+$/.test(w)); if (miss.length > 3 || !/about 10 to 15 minutes/.test(V) || !/i want help with/.test(V) || !/k-work/.test(q[i])) t(k + " short " + D + " " + i + ": every box of the page", false, miss.join(" ")); });
  t(k + " short " + D + ": nothing added", !/k-(story|fix|end|cal|sums|sound)"/.test(q.join(""))); }));
// 📎 the prong margin: fronts and backs take turns through the whole notebook, second sides counted
["gK", "g1", "g2", "g5", "g8"].forEach(k => { const h = N.generate(k, ctx(k, Object.assign({ full: true }, { ctx: { bindingMargin: true, nbDesign: { design: "trail", fav: "horses" } } }))).student, p = [...h.matchAll(/<div class="page(?=[ "])([^"]*)"/g)].map(m => (/pg-(front|back)/.exec(m[1]) || [])[1]);
  t(k + ": with the prong margin on, every page has its side", p.length > 5 && p.every((x, i) => x === (i % 2 ? "back" : "front")), p.join()); });
// every favorite, both ages; colors; save ink; a child's own notebook
const T = N.trail; t("the test can see the favorites", !!T && T.favs.length >= 10);
if (T) { T.favs.forEach(F => { t(F.key + ": a name for every stop, both ages", F.y.length === 14 && F.o.length === 14 && F.y.concat(F.o).every(x => x && x.length < 28), F.y.concat(F.o).filter(x => x.length > 27).join()); ["gPK", "g2", "g5"].forEach(k => { const h = N.generate(k, ctx(k, des(F.key))).student; t(F.key + " " + k, h.includes('class="page trl') && !/undefined|NaN/.test(h.slice(h.indexOf("<body"))), (/.{40}(undefined|NaN).{20}/.exec(h.slice(h.indexOf("<body"))) || [""])[0]); }); });
  Object.keys(T.fix).forEach(g => T.fix[g].forEach(f => t("fix " + g + ": " + f[0].slice(0, 30), f.length === 3 && f[2] >= 2 && f[2] <= 6 && f[0] !== f[1] && /[.?!]$/.test(f[1]))));
  const hex = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, con = (a, b) => { const x = hex(a), y = hex(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  Object.keys(T.colors).forEach(c => { const p = T.colors[c]; t(c + ": words are easy to read on their backgrounds", con(p[1], "#ffffff") >= 4.5 && con(p[5], "#ffffff") >= 4.5 && con(p[1], p[4]) >= 4.5 && con(p[5], p[6]) >= 4 && con(p[0], "#ffffff") >= 9, [con(p[1], "#ffffff"), con(p[5], "#ffffff"), con(p[1], p[4]), con(p[5], p[6])].map(x => x.toFixed(1)).join()); }); }
const inkH = N.generate("g1", ctx("g1", des("horses", { ink: true }))).student, A1 = days(inkH).monday; t("save ink: marked, and the sheet is white", /trl-ink/.test(A1) && A1.indexOf('<rect width="816" height="1056"') > A1.indexOf('clip-path="url(#trlWin'));
["trail"].concat(Object.keys(T.designs)).forEach(D => T.favs.forEach(F => ["g2", "g6"].forEach(k => { const h = days(N.generate(k, ctx(k, des(F.key, { design: D, ink: true }))).student).monday, top = h.slice(0, h.indexOf('<div class="body')), full = [...top.matchAll(/<(?:rect|path)[^>]*(?:width="816" height="(?:1056|240|190)")[^>]*fill="(#[0-9a-f]{3,6}|url)/g)].filter(m => !/^#f/i.test(m[1]) && top.lastIndexOf('clip-path="url(#', m.index) < 0); if (full.length) t(D + " " + F.key + " " + k + ": save ink fills no whole sheet", false, full[0][0]); })));
{ const C = h => (/\.trl \.tt0\{[^}]*color:(#[0-9a-f]+)/.exec(h) || [])[1], sp = N.generate("g2", ctx("g2", des("space"))).student; t("the child's name shows on the night sky, and on white paper", C(sp) === "#fff" && C(N.generate("g2", ctx("g2", des("space", { ink: true }))).student) === T.colors.blue[0] && C(N.generate("g2", ctx("g2", des("horses"))).student) === T.colors.purple[0]); }
t("a favorite nobody has = the plain notebook", N.generate("g1", ctx("g1", des("nothing"))).student === N.generate("g1", ctx("g1")).student);
["lucy", "lincoln", "ellis", "julian"].forEach(k => { const c = ctx("g1", des("horses")), b = ctx("g1"); [c, b].forEach(x => x.weekData.tasks.forEach(y => y.who = k)); delete c.notebookTheme; t(k + "'s own notebook is never changed", N.generate(k, c).student === N.generate(k, b).student); });
t("the smallest letters on a child's sheet", sizes >= 11, String(sizes));
t("nobody is a he or a she, and nothing is for girls or boys", !/\b(he|she|his|her|him|girl|boy)s?\b/i.test(JSON.stringify(T && [T.favs, T.fix])));
console.log(ok + " passed, " + bad + " failed"); process.exit(bad ? 1 : 0);
