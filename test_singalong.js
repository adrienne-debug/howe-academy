// 🎵 SINGALONG (Andrew's ask 2026-12-18): Pre-K learning songs — the tune plays as tones, the words light up, a grown-up and the
// child sing. Each song is linked to a unit the child is on (or the Pre-K notebook's calendar). Nothing is written.
//  (a) the block: once, after NBTDATE_END; writes nothing; no kid names; no 🔀; parses
//  (b) the songs: every note is a real note, the words are the full lists in order, the tunes are the old ones (note for note)
//  (c) the link: which songs a child gets from their units / notebook; a unit's page shows its own
//  (d) the wiring: the tablet bar button, the unit page row, the sheet keeps its scroll place
//  (e) the sheet in a tiny fake page: open, pick, play lights each bit in order on the clock, stop, close; no sound API → lights only
// Run: node test_singalong.js
"use strict";
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j + b.length); };

console.log("(a) the block");
const BLK = slice("// SINGALONG_START", "// SINGALONG_END");
const code = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("SINGALONG once, right after NBTDATE_END", src.split("// SINGALONG_START").length === 2 && src.indexOf("// NBTDATE_END\n\n// SINGALONG_START") > 0);
ok("cites his words and the date", /2026-12-18/.test(BLK) && /help the mom sing it as well/.test(BLK));
ok("writes nothing: no db, no storage, no set / update / transaction", !/\bdb\b|\.set\(|\.update\(|transaction|HA_LS|localStorage|bankDirect/.test(code));
ok("no kid or family names", !/\b(lincoln|ellis|lucy|julian|caleb|howe|adrienne|andrew)\b/i.test(code));
ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
try { new Function(BLK); ok("parses", true); } catch (e) { ok("parses", false, e.message); }

// the block in a sandbox: stubs for the page, the units, the notebook check and the timers
function world(o) {
  o = o || {};
  const timers = []; let now = 0;
  const els = {};
  const mkEl = (id) => ({ id, style: {}, _html: "", scrollTop: 0, textContent: "", setAttribute() {}, appendChild(c) { els[c.id] = c; },
    set innerHTML(h) { this._html = h; if (this.id === "sing-card") { els["sing-box"] = mkBox(h); els["sing-note"] = mkEl("sing-note"); } },
    get innerHTML() { return this._html; }, remove() { delete els[this.id]; if (this.id === "sing-sheet") { delete els["sing-card"]; delete els["sing-box"]; } } });
  const mkBox = (h) => { const box = mkEl("sing-box"); const lines = [], bits = []; const re = /data-sing-line="(\d+)"|data-sing="(\d+)"/g; let m, cur = null;
    while ((m = re.exec(h))) { if (m[1] != null) { cur = { style: {}, offsetTop: 0, offsetHeight: 10, getAttribute: () => m0, _n: m[1] }; const n = m[1]; cur.getAttribute = () => n; lines.push(cur); }
      else { const n = m[2], par = cur; bits.push({ style: {}, parentNode: par, getAttribute: (a) => a === "data-sing" ? n : null }); } }
    box.offsetTop = 0; box.clientHeight = 1000; box.bits = bits; box.lines = lines;
    box.querySelectorAll = (q) => q === "[data-sing]" ? bits : lines; return box; };
  const document = { getElementById: (id) => els[id] || null, createElement: () => mkEl(""), body: { appendChild: (e) => { els[e.id] = e; } },
    querySelector: (q) => els[q.replace("#", "")] || null };
  const osc = [];
  const ctx = o.noAudio ? null : { state: "running", currentTime: 5, destination: {}, resume: () => Promise.resolve(),
    createBuffer: () => ({}), createBufferSource: () => ({ connect() {}, start() {} }),
    createOscillator: () => { const x = { frequency: { value: 0 }, connect() {}, start(t) { x.at = t; }, stop(t) { x.end = t; x.stopped = (x.stopped || 0) + 1; } }; osc.push(x); return x; },
    createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }) };
  const window = o.noAudio ? {} : { AudioContext: function () {} };
  const f = new Function("document", "window", "setTimeout", "unitStudies", "isPreK", "nbPlanKid", "bbAlarmCtx", "bbAudioUnlock", "keepScroll", "MAST_COLOR_MAP",
    BLK + "\nreturn {SING_SONGS,SING_SLOW,singHz,singLines,singTimes,singSongsFor,singSongsForUnit,singBarBtn,singUnitHtml,singOpen,singClose,singPick,singSlow,singPlay,singStop,singHue,singInk,state:()=>singState};");
  const S = f(document, window, (fn, ms) => { timers.push({ at: now + ms, fn }); }, o.units || {}, o.isPreK || (() => false), o.nbPlanKid || (() => false), ctx, () => {}, (sel, fn) => { S.kept = (S.kept || 0) + 1; fn(); }, o.colors);
  S.els = els; S.osc = osc;
  S.run = (ms) => { now += ms; timers.filter((t) => t.at <= now && !t.done).sort((a, b) => a.at - b.at).forEach((t) => { t.done = true; t.fn(); }); };
  return S;
}
const S = world();

console.log("(b) the songs");
ok("five songs: abc, count, colors, days, months", S.SING_SONGS.map((s) => s.id).join() === "abc,count,colors,days,months");
ok("note names → pitch: A4 440, C4 261.63, G3 196, G4 392", S.singHz("A4") === 440 && S.singHz("C4") === 261.63 && S.singHz("G3") === 196 && S.singHz("G4") === 392 && S.singHz("H9") === 0);
const words = (id) => { const out = []; S.singLines(S.SING_SONGS.find((s) => s.id === id)).forEach((ln) => ln.forEach((x) => { if (x.join) out[out.length - 1] += x.s; else out.push(x.s); })); return out; };
const tune = (id) => S.singLines(S.SING_SONGS.find((s) => s.id === id)).map((ln) => ln.map((x) => x.n.replace("4", "").replace("3", ",")).join(" "));
S.SING_SONGS.forEach((s) => {
  const L = S.singLines(s), flat = [].concat.apply([], L);
  ok(s.id + ": every note is a real note with a length, every bit has text, no line starts mid-word", flat.length > 10 && flat.every((x) => S.singHz(x.n) > 150 && S.singHz(x.n) < 500 && x.b >= 0.25 && x.b <= 3 && /^[A-Za-z\u2019?!]+$/.test(x.s)) && L.every((ln) => !ln[0].join));
  ok(s.id + ": a title, a tune, a tip, and a unit it is linked to", !!(s.title && s.tune && s.tip && s.emoji && s.unit) && (!s.cal || s.unit === "calendar_path"));
  const T = S.singTimes(s), last = T[T.length - 1], len = last.t + last.d;
  ok(s.id + ": the clock runs in order, 12–40 s; 🐢 Slower is the same song × " + S.SING_SLOW, T.every((x, i) => x.i === i && (!i || Math.abs(x.t - (T[i - 1].t + T[i - 1].d)) < 0.002)) && len > 12 && len < 40 && Math.abs(S.singTimes(s, true)[T.length - 1].t - last.t * S.SING_SLOW) < 0.01, len);
});
ok("ABC: the 26 letters in order (with “and” before Z), then the two closing lines", words("abc").slice(0, 27).join("") === "ABCDEFGHIJKLMNOPQRSTUVWXYandZ" && words("abc").slice(27).join(" ") === "Now I know my A B C\u2019s Next time won\u2019t you sing with me?");
ok("ABC: Twinkle Twinkle, note for note", tune("abc").join(" | ") === "C C G G A A G | F F E E D D D D C | G G F E E D | G F F E D | C C G G A A G | F F E E D D C");
ok("ABC: the same notes as the 🚂 Train's song", (() => { const m = src.slice(src.indexOf("const TRAIN_SONG=["), src.indexOf("// ABCTRAIN_SONG_END")); const tr = []; m.replace(/\{s:"([^"]+)",n:"([A-G]4)",b:([\d.]+),k:"(\w)"\}/g, (_, s, n, b, k) => { if (k === "c") tr[tr.length - 1][1] += Number(b); else tr.push([n, Number(b)]); }); const me = [].concat.apply([], S.singLines(S.SING_SONGS[0])).map((x) => [x.n, x.b]); return JSON.stringify(tr) === JSON.stringify(me); })());
ok("Days: Sunday to Saturday, twice", words("days").join(" ") === "Sunday Monday Tuesday Wednesday Thursday Friday Saturday Sunday Monday Tuesday Wednesday Thursday Friday Saturday");
ok("Days: Clementine, note for note", tune("days").join(" | ") === "C C C G, E E E C | C E G G F E D | D E F F E D E C | C E D G, B, D C");
ok("Months: January to December, then the closing line", words("months").filter((w) => w !== "and").join(" ") === "January February March April May June July August September October November December These are the months of the year!");
ok("Months: the old counting tune (long month names said on one note, as the tune does), ending on the home note", tune("months").join(" | ") === "C C C C C C C C E G E C | D D D D B, D B, A, G, | C C C C C C E G G E | G F F E D D C" && /counting tune/.test(S.SING_SONGS[4].tune));
ok("Months and counting: four beats a line (the last line three and a rest)", ["months", "count"].every((id) => S.singLines(S.SING_SONGS.find((s) => s.id === id)).map((ln) => ln.reduce((a, x) => a + x.b, 0)).join() === (id === "months" ? "4,4,4,3" : "4,4,4,4")));
ok("Counting: one to ten", words("count").filter((w) => !/^(little|fingers|on|my|hands!)$/.test(w)).join(" ") === "One two three Four five six Seven eight nine Ten");
ok("Counting: the old counting tune", tune("count").slice(0, 2).join(" | ") === "C C C C C C E G G E C | D D D D D D B, D D B, G,");
ok("Colors: the Colors deck's eleven names, each one sung", (() => { const m = /const MAST_COLOR_MAP=\{([^}]+)\}/.exec(src)[1].split(",").map((p) => p.split(":")[0].toLowerCase()); const w = words("colors").map((x) => x.toLowerCase()); return m.length === 11 && m.every((c) => w.indexOf(c) >= 0); })());
ok("Colors: Frère Jacques, note for note", tune("colors").join(" | ") === "C D E C C D E C | E F G E F G | G A G F E C G A G F E C | C G, C C G, C");

{ const CM = {}; /const MAST_COLOR_MAP=\{([^}]+)\}/.exec(src)[1].split(",").forEach((p) => { const m = /^(\w+):"(#[0-9a-f]{6})"$/.exec(p); CM[m[1]] = m[2]; });
  const C = world({ colors: CM, units: { colors_path: { id: "colors_path", enrolled: { a: true } }, letters_path: { id: "letters_path", enrolled: { a: true } } } });
  const L = C.singLines(C.SING_SONGS[2]);
  ok("Colors: a word's color is the app's own swatch, whole word (or + ange), any case; “and” has none", C.singHue(L[0], 0) === CM.Red && C.singHue(L[0], 2) === CM.Orange && C.singHue(L[0], 3) === CM.Orange && C.singHue(L[0], 1) === "" && C.singHue(L[3], 1) === "#ffffff");
  ok("Colors: ink that reads on each swatch (dark on yellow and white, white on the rest)", C.singInk(CM.Yellow) === "#1f2937" && C.singInk(CM.White) === "#1f2937" && C.singInk(CM.Black) === "#ffffff" && C.singInk(CM.Blue) === "#ffffff" && C.singInk(CM.Purple) === "#ffffff");
  C.singOpen("", "colors"); const h = C.els["sing-card"].innerHTML;
  ok("Colors: every color word on the sheet wears its color; white has an edge you can see", Object.keys(CM).every((n) => h.indexOf("background:" + CM[n] + ";") > 0) && /background:#ffffff;[^"]*box-shadow:inset/.test(h) && (h.match(/data-sing-hue/g) || []).length === 28);
  C.singOpen("", "abc"); ok("the other songs are drawn as before (no colors)", !/data-sing-hue/.test(C.els["sing-card"].innerHTML));
  ok("without the app's color list the Color Song still draws, plain", (() => { const N = world({ units: {} }); N.singOpen("", "colors"); return !/data-sing-hue/.test(N.els["sing-card"].innerHTML) && N.els["sing-box"].bits.length > 20; })()); }

console.log("(c) the link");
const U = { letters_path: { id: "letters_path", starter: "letters_path", enrolled: { a: true, b: true, old: true }, kidStage: { a: { stage: 1 }, b: { stage: 3 }, old: { stage: 4 } } },
  u9: { id: "u9", starter: "math_fluency_path", enrolled: { a: true, old: true, off: false }, kidStage: { a: { stage: 2 }, old: { stage: 6 }, off: { stage: 1 } } },
  colors_path: { id: "colors_path", starter: "colors_path", enrolled: { b: true }, kidStage: {} }, other: { id: "other", enrolled: { a: true } } };
const W = world({ units: U, isPreK: (k) => k === "a", nbPlanKid: (k) => k === "k" });
const ids = (k) => W.singSongsFor(k).map((s) => s.id).join();
ok("a Pre-K child on Letters 1 + Math 2: ABC, counting, days, months", ids("a") === "abc,count,days,months", ids("a"));
ok("a child on Letters 3 + Colors (no stage saved = 1), no Pre-K notebook: ABC, colors", ids("b") === "abc,colors", ids("b"));
ok("an older child past the letters and the numbers: none", ids("old") === "");
ok("a child with a Pre-K notebook and no units: the calendar songs only", ids("k") === "days,months");
ok("not enrolled (false), no units, no kid: none", ids("off") === "" && ids("zz") === "" && ids("") === "");
ok("a unit's page: its own song, by id or by starter; a unit with no song → nothing", W.singSongsForUnit(U.u9).map((s) => s.id).join() === "count" && W.singSongsForUnit(U.letters_path)[0].id === "abc" && W.singUnitHtml(U.other) === "" && /singOpen\(&#39;|singOpen\(''?,?'?|singOpen/.test(W.singUnitHtml(U.colors_path)) && /The Color Song/.test(W.singUnitHtml(U.colors_path)));
{ const C = (st) => world({ units: { cp: { id: "cp", starter: "calendar_path", enrolled: { a: true }, kidStage: st ? { a: { stage: st } } : {} } }, isPreK: (k) => k === "a" || k === "p" });
  const g = (st, k) => C(st).singSongsFor(k || "a").map((s) => s.id).join();
  ok("on the Calendar Path, stage 1 or 2 (days, seasons): the days song only — the months wait for their stage, Pre-K notebook or not", g(1) === "days" && g(2) === "days" && g(0) === "days", [g(1), g(2), g(0)]);
  ok("stage 3 (Months of the year) and on: both", g(3) === "days,months" && g(7) === "days,months");
  ok("a Pre-K notebook child not on the path yet keeps both", g(1, "p") === "days,months");
  ok("the Calendar Path's page shows both songs", C(1).singSongsForUnit({ id: "cp", starter: "calendar_path" }).map((s) => s.id).join() === "days,months");
  ok("the stage numbers are the unit's own: 1 Days of the week, 3 Months of the year", /\{n:1,label:"Days of the week"/.test(src) && /\{n:3,label:"Months of the year"/.test(src)); }
const btn = (l, fn) => "[" + l + "|" + fn + "]";
ok("the tablet bar: 🎵 Songs for a child with a song, nothing otherwise", W.singBarBtn({ kid: "a" }, btn) === "[\u{1F3B5} Songs|singOpen('a')]" && W.singBarBtn({ kid: "old" }, btn) === "" && W.singBarBtn(null, btn) === "");

console.log("(d) the wiring");
ok("the tablet bar asks for the button right after Close up", /nbtFocusBtn\(v,btn\):""\)\+[^\n]*\n\s*\(typeof singBarBtn==="function"\?singBarBtn\(v,btn\):""\)\+/.test(src));
ok("the unit page shows the row to everyone (outside the Mom-only box)", /cplntUnitHtml\(u,enrolledKids,isMom\);[^\n]*\n\s*if\(typeof singUnitHtml==="function"\) h\+=singUnitHtml\(u\);/.test(src));
ok("a same-song redraw keeps the scroll place (keepScroll on the words box)", /keepScroll\("#sing-box"/.test(code));
ok("the sheet sits above the tablet notebook (z-index over 10050)", /z-index:10080/.test(code) && /id="nbt-view"|ov\.id="nbt-view"/.test(src) && /z-index:10050/.test(src));
ok("the fixture takes the feature out of this tree", (() => { const f = require("./test_fixtures/singalong_out.js"); const b = f.out(src); return b.indexOf("SINGALONG") < 0 && b.indexOf("sing") !== 0 && f.out(b) === b && typeof f.controlChain === "string"; })());

console.log("(e) the sheet");
{
  const P = world({ units: U, isPreK: (k) => k === "a" });
  P.singOpen("zz"); ok("no songs → no sheet", !P.els["sing-sheet"] && P.state() === null);
  P.singOpen("a");
  ok("opens on the child's first song with a chip for each", !!P.els["sing-sheet"] && P.state().id === "abc" && (P.els["sing-card"].innerHTML.match(/singPick\(/g) || []).length === 4 && /▶ Play/.test(P.els["sing-card"].innerHTML));
  ok("the words are all on the sheet, one span a bit", P.els["sing-box"].bits.length === S.singTimes(S.SING_SONGS[0]).length);
  ok("the app never sings for the child: a tune name and a tip, no recorded voice, no speech", /To the tune of Twinkle/.test(P.els["sing-card"].innerHTML) && !/speechSynthesis|mastSpeak|new Audio/.test(code));
  P.singPick("days"); ok("another song: its words, from the top", P.state().id === "days" && /Sun<\/span><span[^>]*>day/.test(P.els["sing-card"].innerHTML) && !P.kept);
  P.singPlay();
  const T = S.singTimes(S.SING_SONGS.find((s) => s.id === "days"));
  ok("Play: one tone a note on the audio clock, at its pitch", P.osc.length === T.length && Math.abs(P.osc[0].at - 5.15) < 1e-6 && Math.abs(P.osc[3].at - (5.15 + T[3].t)) < 1e-6 && P.osc[3].frequency.value === 196 && P.state().playing && /■ Stop/.test(P.els["sing-card"].innerHTML));
  ok("Play redraws the same song with its place kept", P.kept === 1);
  const lit = () => P.els["sing-box"].bits.map((b, i) => b.style.background ? i : -1).filter((i) => i >= 0);
  P.run(160); ok("the first bit lights on its note", lit().join() === "0", lit());
  P.run(Math.round(T[5].t * 1000)); ok("then each bit in turn, one at a time, its line tinted", lit().join() === "5" && P.els["sing-box"].lines.filter((l) => l.style.background).length === 1, lit());
  P.singStop(); ok("Stop: the tones stop, nothing lit, Play is back", P.osc.every((o) => o.stopped >= 1) && !P.state().playing && lit().length === 0 && /▶ Play/.test(P.els["sing-card"].innerHTML));
  P.run(60000); ok("a stopped song's clock lights nothing later", lit().length === 0 && !P.state().playing);
  P.singSlow(); P.singPlay(); P.run(Math.round((T[T.length - 1].t + T[T.length - 1].d) * S.SING_SLOW * 1000) + 700);
  ok("🐢 Slower plays to the end, then Play is back by itself", P.state().slow && !P.state().playing && /▶ Play/.test(P.els["sing-card"].innerHTML));
  P.singPlay(); P.singClose(); ok("Close: the sheet goes, the song stops", !P.els["sing-sheet"] && P.state() === null);
  P.singOpen("", "colors"); ok("from a unit's page: that one song, no chips", P.state().ids.join() === "colors" && !/singPick\(/.test(P.els["sing-card"].innerHTML));
  const Q = world({ units: U, isPreK: (k) => k === "a", noAudio: true });
  Q.singOpen("a"); Q.singPlay(); Q.run(160);
  ok("no sound API: no tones, the words still light on the clock", Q.osc.length === 0 && Q.state().playing && Q.els["sing-box"].bits[0].style.background);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
