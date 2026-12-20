// 🎲 UNITGAMEPICK — Mom's adjust for the paper games in the notebook's unit blocks (Andrew 2026-12-18: "the builder picks games,
// but mom can go in and adjust"). Runs the REAL notebooks.js and the real index.html block.
//  · nothing saved = the builder picks, byte for byte as before;
//  · every game off for a kid · one unit's game off (the other units keep theirs) · a kind unticked is never picked ·
//    every kind unticked = no game;
//  · the card is Mom only; each tap is ONE targeted set/remove under notebookSettings/<kid>/unitGames; nothing in ?dryrun=1;
//  · only what is switched OFF is stored and handed to the notebook (ctx.unitGames).
//   run: node test_unit_game_pick.js
const fs = require("fs"), path = require("path");
// The crossword and the riddle cards (UGMORE, test_unit_more.js checks their two switches) are taken out first: this file tests
// Mom's adjust with the word search's three kinds.
const noMore = s => { const a = s.indexOf("  // UGMORE_START"), b = s.indexOf("  // UGMORE_END\n"); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b + "  // UGMORE_END\n".length);
  return s.split("\n").filter(l => !/   \/\/ UGMORE$/.test(l)).join("\n"); };
const nbSrc = noMore(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const src = noMore(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const g0 = nbSrc.indexOf("  // UNITGAME_START"), g1 = nbSrc.indexOf("  // UNITGAME_END\n");
const p0 = nbSrc.indexOf("  // UNITGAMEPICK_START"), p1 = nbSrc.indexOf("  // UNITGAMEPICK_END\n");
ok("notebooks.js: one UNITGAMEPICK block, inside UNITGAME", p0 > g0 && p1 > p0 && p1 < g1 && cnt(nbSrc, "// UNITGAMEPICK_START") === 1);
ok("notebooks.js: the block reads only (no database call)", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(nbSrc.slice(p0, p1)));
ok("notebooks.js: unitPackPages hands the setting over on its own line", /\n    if \(typeof ugMomSet === "function"\) ugMomSet\(opts, ctx\);   \/\/ UNITGAME\n/.test(nbSrc));
ok("notebooks.js: the game asks Mom's switch, and the kind picker asks her kinds", nbSrc.indexOf("ugMomOff(ins, opts)") > g0 && nbSrc.indexOf("can = ugMomKinds(can, opts);") > g0);
const i0 = src.indexOf("// UNITGAMEPICK_START"), i1 = src.indexOf("// UNITGAMEPICK_END");
ok("index.html: one UNITGAMEPICK block", i0 > 0 && i1 > i0 && cnt(src, "// UNITGAMEPICK_START") === 1);
const blk = src.slice(i0, i1);
ok("index.html: the notebook context hangs the setting on its units (one line)", cnt(src, 'try{ if(typeof ugpAttach==="function") ugpAttach(kid,units); }catch(e){}') === 1);
ok("index.html: the card sits above the unit cards on the Notebook tab", /ugpCardHtml\(sel\):""\)\+[^\n]*\n\s*renderUnitPages\(sel\)\+/.test(src));
ok("index.html: writes are targeted, behind db && !_dryRun(), no whole-node set, no 🔀", /db&&!_dryRun\(\)/.test(blk) && cnt(blk, "db.ref(") === 1 && blk.indexOf('db.ref("notebookSettings/"+kid+"/unitGames/"+sub)') > 0 && blk.indexOf("\u{1F500}") < 0);
ok("index.html: the redraw keeps its place", /keepScroll\("#ugp-card"/.test(blk));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|dewalt|burris|melanie|howe)\b/i.test(blk.split("\n").filter(l => !/^\/\//.test(l)).join("\n")));

console.log("── the notebook follows the setting ──");
const load = s => { const w = { haNbTypeOf: () => "" }; (new Function("window", "document", s))(w, undefined); return w; };
const NB = load(nbSrc).HoweNotebooks;
const UG = load(nbSrc.slice(0, g1) + "  window.__ug = { game: ugGame, off: ugMomOff, kinds: ugMomKinds, set: ugMomSet };\n" + nbSrc.slice(g1)).__ug;
const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week16",
  weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", masteryItems: [], reviewCap: 2 }, extra || {});
const NAMES_A = ["Wood frog", "Toad", "Tadpole", "Bullfrog", "Peeper", "Newt", "Tree frog", "Cricket frog", "Chorus frog", "Leopard frog"];
const NAMES_B = ["Granite", "Marble", "Slate", "Quartz", "Basalt", "Pumice", "Shale", "Flint", "Opal", "Jade"];
const STORY = (n, i) => "The " + n.toLowerCase() + " is number " + (i + 1) + " on the list and every " + n.toLowerCase() + " has its own story to tell.";
const IMG = "data:image/png;base64,AAAA";
const unit = (id, title, names) => ({ unitId: id, title, emoji: "🐸", days: {}, learning: [{ name: title + " new", group: "G", sub: "", bio: "A new one that is here this week for the first time.", portrait: { img: IMG } }],
  learned: names.map((n, i) => ({ name: n, group: "G", bio: STORY(n, i), portrait: { img: IMG } })), next: [{ name: "Later" }], extras: [], activities: [] });
const A = unit("fr", "Frogs", NAMES_A), B = unit("rk", "Rocks", NAMES_B);
const gen = (ug, wk) => NB.generate("kidz", mk("kidz", [A, B], Object.assign({ grade: "4th Grade" }, ug === undefined ? {} : { unitGames: ug }, wk ? { weekNum: wk } : {})));
const games = h => cnt(h, "data-ug=");
const base = gen();
ok("nothing saved: both units carry a game", games(base.student) === 2, games(base.student));
[[null, "null"], [{}, "an empty setting"], [{ units: {}, kinds: {} }, "empty lists"], [{ units: { zz: "off" }, kinds: { nope: "off" } }, "another unit and an unknown kind off"], ["off", "a wrong shape"]].forEach(([ug, lbl]) => {
  const a = gen(ug); ok(lbl + " → identical to nothing saved", a.student === base.student && a.parent === base.parent); });
const allOff = gen({ off: true });
ok("every game off: no game, no answers page", games(allOff.student) === 0 && allOff.parent.indexOf("Unit word searches") < 0 && base.parent.indexOf("Unit word searches") > 0);
{ const a = gen({ units: { fr: "off" } });
  ok("one unit off: that unit has no game, the other keeps its own", games(a.student) === 1 && UG.game(A, { grade: "4th Grade", weekNum: 16, seed: "k", games: { units: { fr: "off" } } }) === null && !!UG.game(B, { grade: "4th Grade", weekNum: 16, seed: "k", games: { units: { fr: "off" } } }));
  ok("one unit off: the answers page lists the other unit only", a.parent.indexOf("Rocks") > 0 && cnt(a.parent.slice(a.parent.indexOf("Unit word searches")), "Frogs") === 0);
  ok("only the exact value \"off\" switches a unit off", games(gen({ units: { fr: true } }).student) === 2 && games(gen({ units: { fr: "on" } }).student) === 2); }
{ const kindsOver = g => { const seen = {}; for (let w = 1; w <= 12; w++) { const G = UG.game(A, { grade: "4th Grade", weekNum: w, seed: "k", games: g }); seen[G ? G.kind : "none"] = 1; } return Object.keys(seen).sort().join(","); };
  ok("nothing saved: the builder turns all three kinds", kindsOver(null) === "clues,list,pics", kindsOver(null));
  ok("the word list unticked: never picked", kindsOver({ kinds: { list: "off" } }) === "clues,pics", kindsOver({ kinds: { list: "off" } }));
  ok("only pictures left: always pictures", kindsOver({ kinds: { list: "off", clues: "off" } }) === "pics");
  ok("every kind unticked: no game", kindsOver({ kinds: { list: "off", pics: "off", clues: "off" } }) === "none");
  const a = gen({ kinds: { list: "off", pics: "off", clues: "off" } });
  ok("every kind unticked: the notebook is the games-off notebook", a.student === allOff.student && a.parent === allOff.parent);
  ok("a kind the cards cannot carry is not forced: 1st grade with clues only → no game", UG.game(A, { grade: "1st Grade", weekNum: 3, seed: "k", games: { kinds: { list: "off", pics: "off" } } }) === null);
  ok("ugMomKinds leaves a later game's list alone unless Mom unticked it", UG.kinds(["crossword", "riddle"], { games: { kinds: { riddle: "off" } } }).join() === "crossword" && UG.kinds(["x"], {}).join() === "x"); }

console.log("── Mom's card and its saves ──");
const mkApp = o => { o = o || {}; const writes = [], draws = [];
  const env = { notebookSettings: o.settings || {}, mom: o.mom !== false, dry: !!o.dry, writes, draws,
    units: o.units || [{ id: "nc_frogs", title: "NC Frogs", emoji: "🐸", decks: [{ key: "frogs", cards: [] }] }, { id: "rocks", title: "Rocks & <Minerals>", decks: [{ key: "r", cards: [] }] }, { id: "hidden", title: "Hidden", nbInsert: false, decks: [{ key: "h", cards: [] }] }] };
  const db = { ref: p => ({ set: v => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: v => writes.push(["update", p, v]) }) };
  const f = new Function("env", "db", "HA_LS", "document", "var notebookSettings=env.notebookSettings, tab='notebook';" +
    "function momHere(){return env.mom;} function _dryRun(){return env.dry;} function haKidUnits(){return env.units;} function _unitCharDeck(u){return (u.decks||[])[0]||null;}" +
    "function renderNotebook(){env.draws.push('nb');} function keepScroll(sel,fn){env.draws.push(sel);fn();}\n" + blk +
    "\nreturn {toggle:ugpToggle,card:ugpCardHtml,ctx:nbUnitGamesCtx,attach:ugpAttach,KINDS:UGP_KINDS,settings:function(){return notebookSettings;}};");
  const ls = {}; return Object.assign(f(env, o.noDb ? null : db, { setItem: (k, v) => { ls[k] = v; } }, { getElementById: () => ({}) }), { env, ls }); };
{ const a = mkApp();
  const h = a.card("kidz");
  ok("the card: its title, both units (not the one kept out of the notebook), every kind", h.indexOf("🎲 Unit games") > 0 && h.indexOf("NC Frogs") > 0 && h.indexOf("Rocks &amp; &lt;Minerals>") > 0 && h.indexOf("Hidden") < 0 && a.KINDS.every(k => h.indexOf(k[1]) > 0));
  ok("nothing saved → nothing handed to the notebook", a.ctx("kidz") === null);
  ok("not Mom → no card", mkApp({ mom: false }).card("kidz") === "");
  ok("no notebook units → no card", mkApp({ units: [] }).card("kidz") === "");
  a.toggle("kidz", "unit", "nc_frogs");
  ok("a unit switched off: ONE targeted set", JSON.stringify(a.env.writes) === JSON.stringify([["set", "notebookSettings/kidz/unitGames/units/nc_frogs", "off"]]), a.env.writes);
  ok("…the notebook is handed it, and the tab redraws in place", JSON.stringify(a.ctx("kidz")) === '{"units":{"nc_frogs":"off"}}' && a.env.draws.join() === "#ugp-card,nb" && /unitGames/.test(a.ls.ha_nb_settings || ""));
  a.toggle("kidz", "unit", "nc_frogs");
  ok("switched back on: ONE targeted remove, nothing left to hand over", JSON.stringify(a.env.writes[1]) === '["remove","notebookSettings/kidz/unitGames/units/nc_frogs"]' && a.env.writes.length === 2 && a.ctx("kidz") === null);
  a.toggle("kidz", "kind", "pics"); a.toggle("kidz", "all");
  ok("a kind off, then every game off: two targeted sets", JSON.stringify(a.env.writes.slice(2)) === JSON.stringify([["set", "notebookSettings/kidz/unitGames/kinds/pics", "off"], ["set", "notebookSettings/kidz/unitGames/off", true]]), a.env.writes.slice(2));
  ok("…handed over as { off, kinds }", JSON.stringify(a.ctx("kidz")) === '{"off":true,"kinds":{"pics":"off"}}');
  ok("the card says games are off", a.card("kidz").indexOf("Games are off for this notebook") > 0);
  a.toggle("kidz", "all");
  ok("back on: a remove of the one field; the kind stays as she left it", JSON.stringify(a.env.writes[a.env.writes.length - 1]) === '["remove","notebookSettings/kidz/unitGames/off"]' && JSON.stringify(a.ctx("kidz")) === '{"kinds":{"pics":"off"}}');
  ok("another kid is untouched", a.ctx("other") === null && !a.settings().other);
  const n = a.env.writes.length; a.toggle("kidz", "kind", "made_up"); a.toggle("kidz", "unit", "a/b"); a.toggle("kidz", "unit", ""); a.toggle("kidz", "nope", "x"); a.toggle("a.b", "all");
  ok("an unknown kind, an unsafe key or an unknown switch writes nothing", a.env.writes.length === n);
  ok("no write is ever an update or a whole-node set", a.env.writes.every(w => w[0] !== "update" && /^notebookSettings\/kidz\/unitGames\/(off|units\/[\w-]+|kinds\/[\w-]+)$/.test(w[1])));
}
{ const a = mkApp({ mom: false }); a.toggle("kidz", "all");
  ok("not Mom: a tap does nothing", a.env.writes.length === 0 && a.ctx("kidz") === null && a.env.draws.length === 0);
  const d = mkApp({ dry: true }); d.toggle("kidz", "all");
  ok("?dryrun=1: nothing reaches the database", d.env.writes.length === 0);
  const nd = mkApp({ noDb: true }); nd.toggle("kidz", "unit", "rocks");
  ok("no database yet: no error, this device still remembers", JSON.stringify(nd.ctx("kidz")) === '{"units":{"rocks":"off"}}');
  const j = mkApp({ settings: { kidz: { unitGames: { off: "yes", units: { a: true, b: "off" }, kinds: "x" } } } });
  ok("odd saved values are read strictly (only true / \"off\")", JSON.stringify(j.ctx("kidz")) === '{"units":{"b":"off"}}');
  const k = mkApp({ settings: { kidz: { unitGames: { kinds: { list: "off", pics: "off", clues: "off" } } } } });
  ok("every kind off: the card says so", k.card("kidz").indexOf("Every kind is off, so no game prints.") > 0);
}
{ // the app's hand-off drives the real builder
  const a = mkApp({ units: [{ id: "fr", title: "Frogs", decks: [{ key: "f", cards: [] }] }, { id: "rk", title: "Rocks", decks: [{ key: "r", cards: [] }] }] });
  a.toggle("kidz", "unit", "rk");
  const us = a.attach("kidz", JSON.parse(JSON.stringify([A, B])));
  ok("the hand-off: every unit carries the setting; nothing saved → the units are untouched", us.every(u => JSON.stringify(u.games) === '{"units":{"rk":"off"}}') && JSON.stringify(mkApp().attach("kidz", JSON.parse(JSON.stringify([A])))) === JSON.stringify([A]));
  const out = NB.generate("kidz", mk("kidz", us, { grade: "4th Grade" }));
  ok("ctx.unitGames and the units' own copy read the same", out.student === gen(a.ctx("kidz")).student);
  ok("end to end: Mom's tap on Rocks → next notebook has the Frogs game only", games(out.student) === 1 && out.parent.slice(out.parent.indexOf("Unit word searches")).indexOf("Frogs") > 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
