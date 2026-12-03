// 🔢 NTRAIN — the Number Train (her pick 2026-11-30: "Number Train" as the first number game; her go 2026-12-01: "build the number
// train"; PLAN_number_sense_2026-11-25.md §6b slice 8). The ABC Train's engine with numbers: its cars come only from the kid's own met
// Numbers cards (on the 🧮 Math Fluency Path: the stages held + the Numbers 21–100 pack). Levels: next number to 10 · to 20 · start
// anywhere · count back · by tens (from a ten, then from any number). The app never places a car.
// Runs the WHOLE app (index.html's main script + games.js) in the demo-week sandbox, twice: this tree, and the BASELINE = this tree
// minus the feature (the NTRAIN block cut out of games.js, every edit in index.html put back as it was — EDITS below, verbatim).
// Made-up kids only. Checks: the wiring; the ABC Train replayed tap for tap (levels 1–5, wrong and right) is byte for byte the
// baseline's; every other game's card list / grid / game list is the baseline's for kids on and off the path; then the Number Train
// itself: numbers, levels, runs, crossing a ten, counting back, by tens, never placed, level-up, the grid cell, the log entry, no writes
// on load.   run: node test_number_train.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
// [the text in this tree, the text as it was] — every index.html edit of this feature (engine: _trainSt, trainTap / trainNext / trainHear,
// trainFinish, the number car, the choose screen moved into _trainChooseHtml; hooks: GAMELOG, GAMELIKE, the marker, GAMES_LIST, NSGAMES)
const EDITS = [
 [
  "  if(st.game===\"train\"&&st.level!=null){ e.level=st.level; e.clean=!!st.clean; }   // 🚂 TRAIN: the round's level + clean — its level-up reads them back\n  if(st.game===\"ntrain\"&&st.level!=null){ e.level=st.level; e.clean=!!st.clean; }   // 🔢 NTRAIN: the Number Train's level + clean, as the ABC Train's\n  if(st.game===\"train\"&&st.studyLogged&&st.study&&st.study.sid!=null) e.study=String(st.study.sid);   // 🚂 PKTRAIN: this round IS a study sitting — Scores counts it once\n",
  "  if(st.game===\"train\"&&st.level!=null){ e.level=st.level; e.clean=!!st.clean; }   // 🚂 TRAIN: the round's level + clean — its level-up reads them back\n  if(st.game===\"train\"&&st.studyLogged&&st.study&&st.study.sid!=null) e.study=String(st.study.sid);   // 🚂 PKTRAIN: this round IS a study sitting — Scores counts it once\n"
 ],
 [
  "function trainDeckOn(kid,deck){ return (typeof _gdRaw!==\"undefined\"&&_gdRaw)||typeof gameDeckOn!==\"function\"||gameDeckOn(kid,\"train\",deck); }\n// 🔢 NTRAIN: the Number Train (games.js) plays on this engine — its round is ntrainState, named by g \"n\" (st.g). No g = the ABC Train.\nfunction _trainSt(g){ return g===\"n\"?(typeof ntrainState!==\"undefined\"?ntrainState:null):trainState; }\n// PURE: the kid's letters decks — {deck: {cards:{A:card}, caps, n}} for every deck whose every card is a single letter A–Z,\n",
  "function trainDeckOn(kid,deck){ return (typeof _gdRaw!==\"undefined\"&&_gdRaw)||typeof gameDeckOn!==\"function\"||gameDeckOn(kid,\"train\",deck); }\n// PURE: the kid's letters decks — {deck: {cards:{A:card}, caps, n}} for every deck whose every card is a single letter A–Z,\n"
 ],
 [
  "// The kid's train rounds from the game log (this device's copy and the pushed one are the same round: one per time + items), oldest first\nfunction trainLogRounds(kid,game){   // 🔢 NTRAIN: game \"ntrain\" reads the Number Train's rounds\n  const G=((typeof masteryData!==\"undefined\"&&masteryData&&masteryData.gameLog)||{})[kid]||{}, seen={}, out=[];\n",
  "// The kid's train rounds from the game log (this device's copy and the pushed one are the same round: one per time + items), oldest first\nfunction trainLogRounds(kid){\n  const G=((typeof masteryData!==\"undefined\"&&masteryData&&masteryData.gameLog)||{})[kid]||{}, seen={}, out=[];\n"
 ],
 [
  "  const G=((typeof masteryData!==\"undefined\"&&masteryData&&masteryData.gameLog)||{})[kid]||{}, seen={}, out=[];\n  Object.keys(G).forEach(day=>{ const D=G[day]||{}; Object.keys(D).forEach(k=>{ const e=D[k]; if(!e||e.game!==(game||\"train\")||e.level==null) return; const id=(Number(e.at)||0)+\"|\"+JSON.stringify(e.items||[]); if(seen[id]) return; seen[id]=1; out.push(e); }); });\n  return out.sort((a,b)=>(Number(a.at)||0)-(Number(b.at)||0));\n",
  "  const G=((typeof masteryData!==\"undefined\"&&masteryData&&masteryData.gameLog)||{})[kid]||{}, seen={}, out=[];\n  Object.keys(G).forEach(day=>{ const D=G[day]||{}; Object.keys(D).forEach(k=>{ const e=D[k]; if(!e||e.game!==\"train\"||e.level==null) return; const id=(Number(e.at)||0)+\"|\"+JSON.stringify(e.items||[]); if(seen[id]) return; seen[id]=1; out.push(e); }); });\n  return out.sort((a,b)=>(Number(a.at)||0)-(Number(b.at)||0));\n"
 ],
 [
  "}\nfunction trainTap(ci,g){\n  _trainUnlock();   // ABCTRAIN_AUDIO: the kid's tap unlocks the tones\n",
  "}\nfunction trainTap(ci){\n  _trainUnlock();   // ABCTRAIN_AUDIO: the kid's tap unlocks the tones\n"
 ],
 [
  "  _trainUnlock();   // ABCTRAIN_AUDIO: the kid's tap unlocks the tones\n  const st=_trainSt(g), r=trainJudge(st,ci); if(!r) return;\n  if(r===\"wrong\"){ try{ matchBonk(); }catch(e){} st.seq++; _mastRe(); return; }\n",
  "  _trainUnlock();   // ABCTRAIN_AUDIO: the kid's tap unlocks the tones\n  const st=trainState, r=trainJudge(st,ci); if(!r) return;\n  if(r===\"wrong\"){ try{ matchBonk(); }catch(e){} st.seq++; _mastRe(); return; }\n"
 ],
 [
  "  const seq=++st.seq; _mastRe();\n  setTimeout(()=>{ if(_trainSt(g)===st&&st.lock&&st.seq===seq){ trainNext(st); _mastRe(); } },TRAIN_ROLL_MS);\n}\n",
  "  const seq=++st.seq; _mastRe();\n  setTimeout(()=>{ if(trainState===st&&st.lock&&st.seq===seq){ trainNext(st); _mastRe(); } },TRAIN_ROLL_MS);\n}\n"
 ],
 [
  "function trainNext(st){\n  st=st||trainState; if(!st||st!==_trainSt(st.g)) return;\n  st.lock=false; st.roll=null; st.bounce=null; st.i++;\n",
  "function trainNext(st){\n  st=st||trainState; if(!st||st!==trainState) return;\n  st.lock=false; st.roll=null; st.bounce=null; st.i++;\n"
 ],
 [
  "}\nfunction trainHear(g){ const st=_trainSt(g); if(!st||st.phase!==\"play\") return; _trainSay(st.on.slice(-3).join(\", \")+\". What comes next?\"); }\nfunction trainFinish(st){\n",
  "}\nfunction trainHear(){ const st=trainState; if(!st||st.phase!==\"play\") return; _trainSay(st.on.slice(-3).join(\", \")+\". What comes next?\"); }\nfunction trainFinish(st){\n"
 ],
 [
  "  try{ if(typeof gameLogRound===\"function\") gameLogRound(st); }catch(e){}   // 🎮 GAMELOG: each letter's first-tap result + the round's level / clean, game:\"train\"\n  if(st.g===\"n\"){ st.levelAfter=(typeof ntrainLevel===\"function\")?ntrainLevel(st.kid):st.level; return; }   // 🔢 NTRAIN: no song — its own finish\n  st.levelAfter=trainLevel(st.kid);\n",
  "  try{ if(typeof gameLogRound===\"function\") gameLogRound(st); }catch(e){}   // 🎮 GAMELOG: each letter's first-tap result + the round's level / clean, game:\"train\"\n  st.levelAfter=trainLevel(st.kid);\n"
 ],
 [
  "function _trainCarHtml(L,o){\n  o=o||{}; const num=typeof L===\"number\", ix=num?L:TRAIN_ABC.indexOf(L), col=TRAIN_COLS[(ix<0?0:ix)%TRAIN_COLS.length];   // 🔢 NTRAIN: a number car\n  let pic=\"\"; const it=!num&&o.cards&&o.cards[L];\n  if(it&&mastLiveVisual(it)){ try{ pic=mastItemVis(it)||\"\"; }catch(e){ pic=\"\"; } }   // UNITPIC\n",
  "function _trainCarHtml(L,o){\n  o=o||{}; const ix=TRAIN_ABC.indexOf(L), col=TRAIN_COLS[(ix<0?0:ix)%TRAIN_COLS.length];\n  let pic=\"\"; const it=o.cards&&o.cards[L];\n  if(it&&mastLiveVisual(it)){ try{ pic=mastItemVis(it)||\"\"; }catch(e){ pic=\"\"; } }   // UNITPIC\n"
 ],
 [
  "  if(it&&mastLiveVisual(it)){ try{ pic=mastItemVis(it)||\"\"; }catch(e){ pic=\"\"; } }   // UNITPIC\n  return '<div class=\"trn-car'+(o.cls?' '+o.cls:'')+'\" data-trn-l=\"'+L+'\" style=\"background:'+col+'\">'+(pic?'<span class=\"trn-pic\">'+pic+'</span>':'')+'<span class=\"trn-up\">'+L+'</span>'+(num?'':'<span class=\"trn-lo\">'+L.toLowerCase()+'</span>')+'</div>';\n}\n// The choose screen (the ABC Train's levels 1–2, every level of the Number Train): the progress dots, the engine + the last three cars\n// + \"?\", the line with 🔊, then the cars to choose from (a wrong one bounces, the right one wiggles — never placed for the kid)\nfunction _trainChooseHtml(st,d,color){\n  const t=st.turns[st.i], shown=st.on.slice(-3), hidden=st.on.length>shown.length, gh=st.g?\"'\"+st.g+\"'\":\"\", gq=gh?\",\"+gh:\"\";   // 🔢 NTRAIN: its taps name its round\n  let h='';\n  if(typeof gameCardShown===\"function\") gameCardShown(t);   // ⏱ CARDSECS: the card is on screen — its clock starts at the first paint\n  h+='<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 2px\"><div style=\"display:flex;gap:6px\">';\n  st.turns.forEach((x,ix)=>{ const cur=ix===st.i; h+='<span style=\"width:14px;height:14px;border-radius:50%;display:inline-block;'+(x.done?'background:'+(x.first?'#16a34a':'#f59e0b'):cur?'background:#fff;border:3px solid '+color:'background:#e7e5e4')+'\"></span>'; });\n  h+='</div><span style=\"font-size:12px;font-weight:800;color:var(--muted)\">Level '+st.level+'</span></div>';\n  h+='<div class=\"trn-row\"><span class=\"trn-eng\" aria-label=\"Engine\">\\u{1F682}</span>'+(hidden?'<span class=\"trn-dots\">\\u{2026}</span>':'');\n  shown.forEach(L=>{ h+=_trainCarHtml(L,{cards:d.cards,cls:st.roll===L?'trn-in':''}); });\n  if(!st.lock) h+='<div class=\"trn-car trn-slot\"><span class=\"trn-up\">?</span></div>';\n  h+='</div>';\n  h+='<div style=\"display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px\"><span style=\"font-size:18px;font-weight:800;color:#57534e\">'+(st.lock?'\\u{1F389} Clack! It hooked on!':(t&&Object.keys(t.wrong).length?'Look for the wiggle!':'Which car comes next?'))+'</span>'+\n    '<button onclick=\"trainHear('+gh+')\" aria-label=\"Hear it\" style=\"width:46px;height:46px;flex:none;border-radius:50%;border:3px solid '+color+';background:#fff;color:'+color+';font-size:20px;cursor:pointer\">\\u{1F50A}</button></div>';\n  if(t&&!st.lock){\n    const missed=Object.keys(t.wrong).length>0;\n    h+='<div class=\"trn-choices\">';\n    t.choices.forEach((L,ci)=>{ const cls=st.bounce===ci?'trn-bounce':(missed&&L===t.L?'trn-wiggle':'');\n      h+='<button class=\"trn-choice '+cls+'\" onclick=\"trainTap('+ci+gq+')\" aria-label=\"Car '+L+'\">'+_trainCarHtml(L,{cards:d.cards})+'</button>'; });\n    h+='</div>';\n  }\n  return h;\n}\n",
  "  if(it&&mastLiveVisual(it)){ try{ pic=mastItemVis(it)||\"\"; }catch(e){ pic=\"\"; } }   // UNITPIC\n  return '<div class=\"trn-car'+(o.cls?' '+o.cls:'')+'\" data-trn-l=\"'+L+'\" style=\"background:'+col+'\">'+(pic?'<span class=\"trn-pic\">'+pic+'</span>':'')+'<span class=\"trn-up\">'+L+'</span><span class=\"trn-lo\">'+L.toLowerCase()+'</span></div>';\n}\n"
 ],
 [
  "  if(st.phase===\"play\"&&_trainHook(st)) return h+_trainHookHtml(st,d,color)+'</div>';   // levels 3–5: hook up\n  if(st.phase===\"play\") return h+_trainChooseHtml(st,d,color)+'</div>';\n  // The finish: the whole train rolls across while the ABC song plays (the song's own clock paints it — _trainSongPaint)\n",
  "  if(st.phase===\"play\"&&_trainHook(st)) return h+_trainHookHtml(st,d,color)+'</div>';   // levels 3–5: hook up\n  if(st.phase===\"play\"){\n    const t=st.turns[st.i], shown=st.on.slice(-3), hidden=st.on.length>shown.length;\n    if(typeof gameCardShown===\"function\") gameCardShown(t);   // ⏱ CARDSECS: the card is on screen — its clock starts at the first paint\n    h+='<div style=\"display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 2px\"><div style=\"display:flex;gap:6px\">';\n    st.turns.forEach((x,ix)=>{ const cur=ix===st.i; h+='<span style=\"width:14px;height:14px;border-radius:50%;display:inline-block;'+(x.done?'background:'+(x.first?'#16a34a':'#f59e0b'):cur?'background:#fff;border:3px solid '+color:'background:#e7e5e4')+'\"></span>'; });\n    h+='</div><span style=\"font-size:12px;font-weight:800;color:var(--muted)\">Level '+st.level+'</span></div>';\n    h+='<div class=\"trn-row\"><span class=\"trn-eng\" aria-label=\"Engine\">\\u{1F682}</span>'+(hidden?'<span class=\"trn-dots\">\\u{2026}</span>':'');\n    shown.forEach(L=>{ h+=_trainCarHtml(L,{cards:d.cards,cls:st.roll===L?'trn-in':''}); });\n    if(!st.lock) h+='<div class=\"trn-car trn-slot\"><span class=\"trn-up\">?</span></div>';\n    h+='</div>';\n    h+='<div style=\"display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px\"><span style=\"font-size:18px;font-weight:800;color:#57534e\">'+(st.lock?'\\u{1F389} Clack! It hooked on!':(t&&Object.keys(t.wrong).length?'Look for the wiggle!':'Which car comes next?'))+'</span>'+\n      '<button onclick=\"trainHear()\" aria-label=\"Hear it\" style=\"width:46px;height:46px;flex:none;border-radius:50%;border:3px solid '+color+';background:#fff;color:'+color+';font-size:20px;cursor:pointer\">\\u{1F50A}</button></div>';\n    if(t&&!st.lock){\n      const missed=Object.keys(t.wrong).length>0;\n      h+='<div class=\"trn-choices\">';\n      t.choices.forEach((L,ci)=>{ const cls=st.bounce===ci?'trn-bounce':(missed&&L===t.L?'trn-wiggle':'');\n        h+='<button class=\"trn-choice '+cls+'\" onclick=\"trainTap('+ci+')\" aria-label=\"Car '+L+'\">'+_trainCarHtml(L,{cards:d.cards})+'</button>'; });\n      h+='</div>';\n    }\n    return h+'</div>';\n  }\n  // The finish: the whole train rolls across while the ABC song plays (the song's own clock paints it — _trainSongPaint)\n"
 ],
 [
  "  train:()=>trainState,   // 🚂 TRAIN\n  ntrain:()=>ntrainState,   // 🔢 NTRAIN (games.js, like the jigsaw's)\n  jigsaw:()=>jigState   // 🧩 JIGSAW\n",
  "  train:()=>trainState,   // 🚂 TRAIN\n  jigsaw:()=>jigState   // 🧩 JIGSAW\n"
 ],
 [
  "// ⇢ games.js: JEOROUND\n// ⇢ games.js: NTRAIN\n// STUDYCOUNTS_START — 📚 Study sessions count everywhere (F3 of PLAN_learning_system, her yes 2026-10-24). A study\n",
  "// ⇢ games.js: JEOROUND\n// STUDYCOUNTS_START — 📚 Study sessions count everywhere (F3 of PLAN_learning_system, her yes 2026-10-24). A study\n"
 ],
 [
  "     park:()=>jigPark(), restore:v=>{ jigState=v||null; }, resume:()=>jigResume(), decks:k=>typeof jigDecks===\"function\"?jigDecks(_gamesItems(k),k):[]},   // 🧩 JIGSAW · 🎲 GAMEKIT: parking stops the show · 🎮 GAMEGRID: its picture decks\n  {key:\"ntrain\", emoji:\"\\u{1F522}\", label:\"Number Train\", view:\"ntrain\",            available:k=>typeof ntrainAvail===\"function\"&&ntrainAvail(k), render:c=>buildNtrainHtml(c),\n     park:()=>ntrainPark(), restore:v=>{ ntrainState=v||null; }, resume:()=>ntrainResume(), decks:k=>typeof ntrainDecks===\"function\"?ntrainDecks(_gamesItems(k,\"ntrain\"),k):[]},   // 🔢 NTRAIN (games.js) · 🎲 GAMEKIT · 🎮 GAMEGRID: its Numbers deck\n];\n",
  "     park:()=>jigPark(), restore:v=>{ jigState=v||null; }, resume:()=>jigResume(), decks:k=>typeof jigDecks===\"function\"?jigDecks(_gamesItems(k),k):[]},   // 🧩 JIGSAW · 🎲 GAMEKIT: parking stops the show · 🎮 GAMEGRID: its picture decks\n];\n"
 ],
 [
  "  kaboom:(it,k)=>typeof kaboomDecks===\"function\"?kaboomDecks(it,k):null, nameall:(it,k)=>typeof nameallDecks===\"function\"?nameallDecks(it,k):null };\nNS_GAME_FORMS.ntrain=[\"order\"]; NS_GAME_DECKS.ntrain=(it,k)=>typeof ntrainDecks===\"function\"?ntrainDecks(it,k):null;   // 🔢 NTRAIN: put in counting order\nfunction ntrainHeld(kid){ const K=(typeof nsKidArea===\"function\")?nsKidArea(kid,\"number\"):null; if(!K) return null; const a={};   // 🔢 NTRAIN: on the path, the numbers it may use — held numeral cards + every extra's numeral cards (the one source stays read here, never in games.js)\n  K.held.forEach(c=>{ if(c.deck===\"Numbers\"&&c.strand===\"numerals\") a[c.name]=1; });\n  if(typeof nsExtras===\"function\") nsExtras(\"number\").forEach(X=>{ if(X.deck===\"Numbers\") X.cards().forEach(c=>{ const t=nsCardTags(\"number\",X.deck,c); if(t&&t.strand===\"numerals\") a[String(c.name)]=1; }); });   // 🧩 NSEXTRAS: the same rule as the held cards\n  return a; }\nlet _nsgMap=null;   // {area: {u, map: deck\\u0001card name → its forms}} for this family's copy of each path (rebuilt when the copy changes)\n",
  "  kaboom:(it,k)=>typeof kaboomDecks===\"function\"?kaboomDecks(it,k):null, nameall:(it,k)=>typeof nameallDecks===\"function\"?nameallDecks(it,k):null };\nlet _nsgMap=null;   // {area: {u, map: deck\\u0001card name → its forms}} for this family's copy of each path (rebuilt when the copy changes)\n"
 ]
];

async function main() {
console.log("── wiring ──");
const gA = GJS.indexOf("// NTRAIN_START"), gB = GJS.indexOf("// NTRAIN_END\n"), BLOCK = GJS.slice(gA, gB + "// NTRAIN_END\n".length);
ok("one NTRAIN block in games.js, the last block before the ready flag", gA > 0 && GJS.split("// NTRAIN_START").length === 2 && GJS.indexOf("// NTRAIN_END\n// ── end of games.js") > 0);
ok("its header is 6 lines or fewer (longer notes: NOTES_notebook_hub_blocks.md § NTRAIN)", BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /§ NTRAIN/.test(BLOCK.split("\n").slice(0, 6).join("\n")) &&
  /## NTRAIN/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")));
ok("index.html holds its marker, after JEOROUND's", IDX.indexOf("// ⇢ games.js: JEOROUND\n// ⇢ games.js: NTRAIN\n") > 0);
ok("every edit is there exactly once (" + EDITS.length + ")", EDITS.every(e => IDX.split(e[0]).length === 2), EDITS.filter(e => IDX.split(e[0]).length !== 2).map(e => e[0].slice(0, 80)));
const strip = s => { EDITS.forEach(e => { s = s.replace(e[0], () => e[1]); }); return s; };
const BASE_IDX = strip(IDX), BASE_GJS = GJS.replace(BLOCK, "");
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const code = BLOCK.replace(/^\s*\/\/.*$/gm, ""), added = EDITS.map(e => e[0]).join("\n");
ok("no kid or family name in the block or the edits", !NAMES.test(BLOCK) && !NAMES.test(added));
ok("no Firebase write of its own: no db / .ref( / .set( / .update( / .remove( — only gameLogRound, through the shared trainFinish", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(code) && !/db\.ref/.test(added));
ok("no points, no ladder, no best score, no study log", !/bankDirect|next_due|studyLog|match_best|tier=/.test(code));
ok("never places a car: the block never marks a turn done (only the shared trainJudge does, on the kid's own tap)", !/\.done\s*=\s*true|done:true/.test(code));
ok("the engine is shared, not copied: the block calls trainTap's judge, trainNext, trainLevelFrom, trainLogRounds, _trainChooseHtml, _trainCarHtml, TRAIN_CSS, _trainSay — and defines none of the ABC Train's",
  ["trainLevelFrom(", "trainLogRounds(", "_trainChooseHtml(", "_trainCarHtml(", "TRAIN_CSS", "_trainSay(", "trainNext(", "_trainShuffle(", "_trainRandom()"].every(x => code.indexOf(x) >= 0) &&
  !/function (train|_train)[A-Z]/.test(code) && /onclick=\\?"trainTap\('\+ci\+gq\+'\)/.test(IDX));
ok("no 🔀", BLOCK.indexOf("\u{1F500}") < 0 && added.indexOf("\u{1F500}") < 0);
ok("GAMES_LIST: one entry, after the Picture Puzzle, lazy (not in GAMES_MAIN), with park / restore / resume and decks for the grid",
  /jigDecks\(_gamesItems\(k\),k\):\[\]\},[^\n]*\n  \{key:"ntrain", emoji:"\\u\{1F522\}", label:"Number Train", view:"ntrain",/.test(IDX) && !/GAMES_MAIN=\[[^\]]*ntrain/.test(IDX));
ok("NSGAMES: answered by putting cars in order — and the numerals strand's forms already include \"order\" (nothing changed there)",
  /NS_GAME_FORMS\.ntrain=\["order"\];/.test(IDX) && /numerals:\["say","make","place","choose","match","order","speed"\]/.test(IDX));

console.log("\n── the two worlds ──");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ntrain-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IDX);
ok("the baseline puts index.html back without a trace of the feature", !/\bntrain|_trainSt\b|_trainChooseHtml|\bNTRAIN\b/.test(BASE_IDX) && !/\bntrain|\bNTRAIN\b/.test(BASE_GJS));
const T0 = Date.parse("2026-12-01T16:30:00-05:00");
function boot(indexPath, gamesSrc) {
  const clock = S.makeClock(T0); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(gamesSrc, dev.ctx);
  const said = [], dings = [];
  dev.set("mastSpeak", t => said.push(String(t))); dev.set("matchDing", () => dings.push("ding")); dev.set("matchBonk", () => dings.push("bonk"));
  return { dev, db, clock, sched, said, dings };
}
const NEW = boot(path.join(__dirname, "index.html"), GJS), BASE = boot(path.join(dir, "index.html"), BASE_GJS);
await NEW.sched.run(T0 + 5000); await BASE.sched.run(T0 + 5000);
const bootW = W => W.db.log.map(x => x.op + " " + x.path.replace(/^connDiary\/(\d{4}-\d\d-\d\d)\/[^/]+/, "connDiary/$1/<this device>")).join("\n");   // the diary key is random per boot
ok("loading writes nothing new: the boot's writes are the baseline's (" + NEW.db.log.length + ")", bootW(NEW) === bootW(BASE), [bootW(NEW), bootW(BASE)]);
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
const seeded = seed => { let x = seed || 7; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x % 10000) / 10000; }; };
const NUM = (n, st, id) => ({ id: id || ("n" + n), subject: "Numbers", type: "numbers", prompt: String(n), review_mode: "flash", status: st || "active", tier: "weekly", placed: true });
const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(p => ({ id: "L" + p, subject: "Letters", prompt: p, status: "active", tier: "weekly" }));
const PACK = MFP && NEW.dev.fn("_mfpNum100Cards")().map(c => +c.name);
function pathCards(n) {   // the path's own stage cards up to stage n, as the drill holds them
  const out = []; let i = 0;
  MFP.decks.forEach(d => (d.cards || []).forEach(c => { if (+c.stage > n) return;
    const it = { id: "p" + (i++) + "_" + c.name, subject: d.key, type: d.key.toLowerCase(), prompt: String(c.name), review_mode: "flash", status: "active", tier: "weekly", placed: true };
    if (c.def != null) it.answer = String(c.def); out.push(it); }));
  return out;
}
// kid → [items, stage or null (off the path)]
const KIDS = {
  kS1: [pathCards(1).concat(JSON.parse(JSON.stringify(LETTERS))), 1],                       // stage 1: 1–10 (+ letters)
  kS2: [pathCards(2), 2],                                                                    // stage 2: 1–20
  kS1x: [pathCards(1).concat([NUM(15, "active", "x15"), NUM(40, "active", "x40")]), 1],       // stage 1 + a stray 15 (stage 2, not held) + a pack 40
  kPk: [pathCards(3).concat(PACK.map(n => NUM(n, "introduction", "pk" + n))), 3],             // stage 3 + the whole 21–100 pack
  kOff: [range(1, 20).map(n => NUM(n)).concat([NUM(25), NUM(150), NUM(0, "parked")]), null],  // NOT on the path: their own Numbers deck
  kPark: [range(1, 10).map(n => NUM(n, n > 5 ? "parked" : "active")), null],                 // only 1–5 met → too few
  kNone: [JSON.parse(JSON.stringify(LETTERS)), null],                                        // no number cards at all
  kAbc: [JSON.parse(JSON.stringify(LETTERS)), null]                                          // the ABC Train's kid
};
function setup(W, opt) {
  opt = opt || {};
  const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
  for (const k in KIDS) { md[k] = JSON.parse(JSON.stringify(KIDS[k][0])); md[k + "_settings"] = { gate_tier: "weekly" }; }
  md.gameLog = {};
  Object.keys(us).forEach(k => delete us[k]);
  if (!opt.noUnit) { const u = JSON.parse(JSON.stringify(MFP)); u.enrolled = {}; u.kidStage = {};
    for (const k in KIDS) if (KIDS[k][1]) { u.enrolled[k] = true; u.kidStage[k] = { stage: KIDS[k][1] }; }
    us.math_fluency_path = u; }
  put(W);
}
// the app reloads masteryData / unitStudies from the database whenever its listener fires (a gameLog push does): keep the made-up
// data in the fake database too, written straight into its tree (not a logged write)
function put(W) { W.db.tree.root.mastery = JSON.parse(JSON.stringify(W.dev.get("masteryData"))); W.db.tree.root.unitStudies = JSON.parse(JSON.stringify(W.dev.get("unitStudies"))); }
setup(NEW); setup(BASE);

console.log("\n── the ABC Train: tap for tap the baseline's ──");
async function abcReplay(W, lvl, seed) {
  const d = W.dev, out = [];
  const md = d.get("masteryData"); md.kAbc_settings = { gate_tier: "weekly", gameRules: { train: { level: String(lvl) } } }; md.gameLog = {}; put(W);
  d.set("masteryKid", "kAbc"); d.set("mastView", "train"); d.set("trainState", null); d.set("_trainRandom", seeded(seed));
  W.clock.now = T0 + 100000 * lvl + seed; W.said.length = 0; W.dings.length = 0; const w0 = W.db.log.length;
  const html = () => d.fn("buildTrainHtml")("#333");
  out.push(html()); d.fn("trainStart")(); out.push(html());
  for (let guard = 0; guard < 80; guard++) {
    const st = d.get("trainState"); if (!st || st.phase !== "play") break;
    if (d.fn("_trainHook")(st)) {   // levels 3–5: drop a car on a wrong slot once, then on its own slot
      const ti = st.turns.findIndex(t => !t.done), t = st.turns[ti], want = k => "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[st.start + k];
      const right = st.turns.map((x, k) => k).find(k => want(k) === t.L), wrong = st.turns.map((x, k) => k).find(k => want(k) !== t.L && !st.turns.some(y => y.done && y.L === want(k)));
      if (wrong != null && !t.wrong[want(wrong)] && guard % 2 === 0) d.fn("trainDrop")(ti, wrong); else d.fn("trainDrop")(ti, right);
    } else {
      const t = st.turns[st.i], right = t.choices.indexOf(t.L), wrong = t.choices.findIndex(L => L !== t.L);
      if (!Object.keys(t.wrong).length && st.i % 2 === 0) d.fn("trainTap")(wrong); else d.fn("trainTap")(right);
    }
    out.push(html()); await W.sched.run(W.clock.now + 900); out.push(html());
  }
  await W.sched.run(W.clock.now + 60000); out.push(html());
  const st = d.get("trainState"), mdNow = d.get("masteryData");
  return JSON.stringify({ done: !!st && st.phase === "done" && W.db.log.slice(w0).some(x => x.op === "push" && x.path === "mastery/gameLog/kAbc/" + d.fn("gameLogDay")()), out, said: W.said.slice(), dings: W.dings.slice(), writes: W.db.log.slice(w0).map(x => [x.op, x.path.replace(/^connDiary\/(\d{4}-\d\d-\d\d)\/[^/]+/, "connDiary/$1/<this device>")]), log: mdNow.gameLog,
    st: st && { level: st.level, start: st.start, on: st.on, turns: st.turns, clean: st.clean, levelBefore: st.levelBefore, levelAfter: st.levelAfter, phase: st.phase } });
}
const abcSame = [];
for (const lvl of [1, 2, 3, 4, 5]) for (const seed of [3, 11]) { const a = await abcReplay(NEW, lvl, seed), b = await abcReplay(BASE, lvl, seed); abcSame.push([lvl, seed, a === b, JSON.parse(a).done]); }
ok("ABC Train, levels 1–5 × 2 seeds, each round played to its finish (a wrong tap / drop, then right; the finish and its song timers): every screen, every word said, every sound, every write and the game log are the baseline's",
  abcSame.every(x => x[2] && x[3] === true), abcSame.filter(x => !x[2]));
ok("…and the auto level (no pin) after two clean rounds reads the same in both", await (async () => {
  const run = async W => { const d = W.dev, md = d.get("masteryData"); md.kAbc_settings = { gate_tier: "weekly" }; md.gameLog = {}; put(W); d.set("masteryKid", "kAbc"); d.set("_trainRandom", seeded(5)); const lv = [];
    for (let r = 0; r < 3; r++) { d.fn("trainStart")(); for (let g = 0; g < 20; g++) { const st = d.get("trainState"); if (st.phase !== "play") break; const t = st.turns[st.i]; d.fn("trainTap")(t.choices.indexOf(t.L)); await W.sched.run(W.clock.now + 900); }
      const st = d.get("trainState"); lv.push([st.level, st.levelAfter]); d.fn("trainPark")(); }
    return JSON.stringify(lv); };
  const a = await run(NEW), b = await run(BASE); return a === b && a === "[[1,1],[1,2],[2,2]]"; })());

console.log("\n── every other game: the baseline's ──");
const READERS = { gofish: "_gfItems", bingo: "_bingoItems", sort: "_sortItems", mole: "_moleItems", jeop: "_jpItems", teach: "_teachItems", four: "_c4Items",
  beat: "_beatItems", truenot: "_tnItems", sure: "_sureItems", cats: "_catsItems", kaboom: "_kbItems", nameall: "_naItems", ship: "_shipItems", jumble: "_ujItems",
  dump: "_dumpItems", hang: "_hmItems", jigsaw: "_jigItems", train: "_trainItems" };
function look(W, kid) {
  W.dev.set("masteryKid", kid);
  const GL = W.dev.get("GAMES_LIST").filter(g => g.key !== "ntrain"), can = W.dev.fn("gameDeckCan");
  const o = { offered: W.dev.fn("gamesFor")(kid).map(g => g.key).filter(k => k !== "ntrain"), grid: {}, cards: {} };
  GL.forEach(g => { o.grid[g.key] = can(kid, g).join(","); });
  for (const [g, fn] of Object.entries(READERS)) o.cards[g] = W.dev.fn(fn)(kid).map(x => x.id).join(",");
  o.cards.which = vm.runInContext("(typeof nsGameItems==='function'?nsGameItems(masteryKid,_whichItems(),'which'):_whichItems()).map(x=>x.id).join(',')", W.dev.ctx);
  for (const mode of ["two", "same"]) for (const st of ["match", "memory"]) { W.dev.set("matchPairMode", mode); W.dev.set("matchStyle", st); o.cards[st + "/" + mode] = W.dev.fn("mastMatchDecks")().join(","); }
  W.dev.set("matchStyle", "match"); W.dev.set("matchPairMode", "two");
  return o;
}
const diffKids = [];
for (const k in KIDS) if (JSON.stringify(look(NEW, k)) !== JSON.stringify(look(BASE, k))) diffKids.push(k);
ok("kids on the path (stage 1, 2, 3 + the pack) and off it, a kid with too few numbers, a kid with none: every other game's list, grid cells and cards are the baseline's", diffKids.length === 0, diffKids);
ok("a family without the unit: the same", (() => { setup(NEW, { noUnit: true }); setup(BASE, { noUnit: true });
  const r = Object.keys(KIDS).every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(BASE, k))); setup(NEW); setup(BASE); return r; })());
ok("the 🎮 Games grid's controls are byte for byte the baseline's", ["gameDeckOn", "gameDeckSet", "gameDeckReset", "gameDecksHtml", "gamesFor"].every(n => { const f = s => { const i = s.indexOf("function " + n + "("); return s.slice(i, s.indexOf("\n}\n", i) + 3); }; return f(IDX) === f(BASE_IDX); }));

console.log("\n── whose numbers ──");
const d = NEW.dev, ev = x => vm.runInContext(x, d.ctx);
const nums = k => { const N = d.fn("ntrainNumbers")(k, d.fn("_ntrItems")(k)); return N ? N.nums.join(",") : null; };
ok("stage-1 kid: 1–10 (their held stage cards)", nums("kS1") === range(1, 10).join(","), nums("kS1"));
ok("stage-2 kid: 1–20", nums("kS2") === range(1, 20).join(","));
ok("a path kid's stray card from a stage not held yet (15) is not a car; a Numbers 21–100 pack card (40) is", nums("kS1x") === range(1, 10).concat([40]).join(","), nums("kS1x"));
ok("pack kid: 1–20 + every pack card they have (21–100)", nums("kPk") === range(1, 100).join(","), nums("kPk"));
ok("off the path: their own Numbers deck — 25 counts, 150 (past 100) and a parked 0 don't", nums("kOff") === range(1, 20).concat([25]).join(","), nums("kOff"));
ok("parked cards are not met: 1–5 only", nums("kPark") === "1,2,3,4,5");
ok("no number cards: nothing", nums("kNone") === null && nums("kAbc") === null);
const lv = k => { const N = d.fn("ntrainNumbers")(k, d.fn("_ntrItems")(k)); return N ? d.fn("ntrainLevels")(N.nums).join(",") : ""; };
ok("the levels each kid's numbers have runs for: stage 1 → 1, 3, 4 (no teens: not 2) · stage 2 → 1–4 · pack → 1–5 · off the path (1–20) → 1–4 · 1–5 only → none",
  lv("kS1") === "1,3,4" && lv("kS2") === "1,2,3,4" && lv("kPk") === "1,2,3,4,5" && lv("kOff") === "1,2,3,4" && lv("kPark") === "" && lv("kNone") === "", [lv("kS1"), lv("kS2"), lv("kPk"), lv("kOff"), lv("kPark")]);
const offered = k => d.fn("gamesFor")(k).some(g => g.key === "ntrain");
ok("offered where the numbers are: stage 1, 2, pack, off the path — not with too few or none", ["kS1", "kS2", "kPk", "kOff"].every(offered) && !["kPark", "kNone", "kAbc"].some(offered));
ok("a family without the unit: an off-path kid still plays their own Numbers deck; the kid with none still isn't offered it",
  (() => { setup(NEW, { noUnit: true }); const r = offered("kOff") && !offered("kNone") && nums("kS2") === range(1, 20).join(","); setup(NEW); return r; })());

console.log("\n── rounds, level by level ──");
const round = (k, level, seed, rounds) => { d.set("_trainRandom", seeded(seed)); const N = d.fn("ntrainNumbers")(k, d.fn("_ntrItems")(k));
  return JSON.parse(JSON.stringify(d.fn("ntrainRound")(level, N.nums, N.cards, { tensAny: d.fn("ntrainTensAny")(rounds || []) }))); };
const vals = r => r.on.concat(r.turns.map(t => t.L));
const seeds = range(1, 40);
const R1 = seeds.map(s => round("kS1", 1, s));
ok("level 1 (stage-1 kid): 2–3 cars on, 4 to place, one step apart, inside 1–10; 3 cars to choose from", R1.every(r => { const v = vals(r); return (r.coupled === 2 || r.coupled === 3) && r.turns.length === 4 &&
  v.every((x, i) => i === 0 || x === v[i - 1] + 1) && v[0] >= 1 && v[v.length - 1] <= 10 && r.turns.every(t => t.choices.length === 3 && t.choices.indexOf(t.L) >= 0); }));
ok("…it starts in different places (not always at 1)", new Set(R1.map(r => r.start)).size >= 3);
ok("every choice is one of the kid's own numbers, each car is one of their cards (its id)", R1.every(r => r.turns.every(t => t.choices.every(c => c >= 1 && c <= 10) && t.pid === "p" + (t.L - 1) + "_" + t.L)));
const R2 = seeds.map(s => round("kS2", 2, s));
ok("level 2 (stage-2 kid): inside 1–20, past 10, and it crosses a ten (… 9 → 10 or 19 → 20 is one the kid places); 4 to choose from", R2.every(r => { const v = vals(r);
  return v[0] >= 1 && v[v.length - 1] <= 20 && v[v.length - 1] > 10 && r.turns.some(t => t.L % 10 === 0) && r.turns.every(t => t.choices.length === 4); }), R2.map(vals).slice(0, 4));
const R3 = seeds.map(s => round("kPk", 3, s));
ok("level 3 (pack kid): starts anywhere up to 100, always across a ten (28, 29, 30, 31 …)", R3.every(r => { const v = vals(r); return v.every((x, i) => i === 0 || x === v[i - 1] + 1) && v[v.length - 1] <= 100 && r.turns.some(t => t.L % 10 === 0); }) &&
  R3.some(r => r.start > 20), R3.map(vals).slice(0, 4));
const R4 = seeds.map(s => round("kPk", 4, s));
ok("level 4: counting back — each car one less — and across a ten the hard way (31, 30, 29 …)", R4.every(r => { const v = vals(r); return r.step === -1 && v.every((x, i) => i === 0 || x === v[i - 1] - 1) && r.turns.some(t => t.L % 10 === 9); }), R4.map(vals).slice(0, 4));
ok("level 4 for the stage-2 kid (1–20): back across 10 or 20 too", seeds.map(s => round("kS2", 4, s)).every(r => r.turns.some(t => t.L % 10 === 9) && vals(r).every(x => x >= 1 && x <= 20)));
const R5 = seeds.map(s => round("kPk", 5, s));
ok("level 5: by tens from a ten (10, 20 … 100) at first", R5.every(r => { const v = vals(r); return r.step === 10 && r.from === "tens" && v.every(x => x % 10 === 0) && v.every((x, i) => i === 0 || x === v[i - 1] + 10); }), R5.map(vals).slice(0, 3));
const clean5 = [{ game: "ntrain", level: 5, clean: true, at: 1 }, { game: "ntrain", level: 5, clean: true, at: 2 }];
const R5b = seeds.map(s => round("kPk", 5, s, clean5));
ok("…then, after two clean level-5 rounds, by tens from any number (7, 17, 27 …)", R5b.every(r => { const v = vals(r); return r.from === "any" && v[0] % 10 !== 0 && v.every((x, i) => i === 0 || x === v[i - 1] + 10); }), R5b.map(vals).slice(0, 3));
ok("the cars to choose from near a crossing include the tempting ones (after 29: 30 with 20 / 31 / 28 / 40 …), never two the same",
  R3.every(r => r.turns.every(t => new Set(t.choices).size === t.choices.length)) && R3.some(r => r.turns.some(t => t.L % 10 === 0 && t.choices.some(c => c === t.L - 10 || c === t.L + 10))));
ok("a level the kid hasn't the numbers for gives no round (stage-1 kid, level 2) — and is never offered (above)", d.fn("ntrainRound")(2, range(1, 10), {}, {}) === null && d.fn("ntrainRound")(5, range(1, 20), {}, {}) === null);

console.log("\n── playing it ──");
const H = () => d.fn("buildNtrainHtml")("#333");
async function play(kid, opt) {
  opt = opt || {}; d.set("masteryKid", kid); d.set("mastView", "ntrain"); d.set("_trainRandom", seeded(opt.seed || 9));
  d.fn("ntrainStart")(); const shots = [];
  for (let g = 0; g < 40; g++) {
    const st = d.get("ntrainState"); if (!st || st.phase !== "play") break; const t = st.turns[st.i];
    const wrongs = (opt.wrong && opt.wrong[st.i]) || 0;
    if (Object.keys(t.wrong).length < wrongs) { d.fn("trainTap")(t.choices.findIndex(c => c !== t.L && !t.wrong[c]), "n"); shots.push(H()); continue; }
    d.fn("trainTap")(t.choices.indexOf(t.L), "n"); shots.push(H()); await NEW.sched.run(NEW.clock.now + 900);
  }
  return { st: d.get("ntrainState"), shots };
}
setup(NEW); d.momOn();
d.set("masteryKid", "kS2"); d.set("mastView", "ntrain"); d.set("ntrainState", null);
const w0 = NEW.db.log.length;
const pre = [d.fn("gamesSubHtml")("#333"), H(), d.fn("gameDecksHtml")("kS2"), d.fn("gamesBodyHtml")("#333")];
ok("the Games tab lists it with its own name and icon; the start screen names its level in plain words", /gamesPick\('ntrain'\)[^>]*>\u{1F522} Number Train</u.test(pre[0]) && /Number Train/.test(pre[1]) && /Level 1 · pick the number that comes next!/.test(pre[1]));
ok("nothing is written by looking: the tab, the start screen, the grid", NEW.db.log.length === w0);
d.fn("ntrainStart")(); let st = d.get("ntrainState"); const h1 = H();
ok("Let's go writes nothing either", NEW.db.log.length === w0 && st && st.phase === "play" && st.game === "ntrain" && st.level === 1);
const row = h1.slice(h1.indexOf('<div class="trn-row">'), h1.indexOf('<div class="trn-choices">')), inRow = [...row.matchAll(/data-trn-l="(\d+)"/g)].map(m => +m[1]);
ok("the play screen: the train shows only the cars already on + \"?\" — never the cars still to come", JSON.stringify(inRow) === JSON.stringify(st.on.slice(-3)) && /trn-slot"><span class="trn-up">\?</.test(row) &&
  st.turns.every(t => inRow.indexOf(t.L) < 0));
ok("each choice is a numeral car (no lowercase line, no picture) and taps trainTap(i,'n')", (h1.match(/onclick="trainTap\(\d,'n'\)"/g) || []).length === 3 && !/trn-lo|trn-pic/.test(h1.slice(h1.indexOf('<div class="trn-choices">'))));
const t0 = st.turns[0], wrongI = t0.choices.findIndex(c => c !== t0.L), wrongV = t0.choices[wrongI];
d.fn("trainTap")(wrongI, "n"); await NEW.sched.run(NEW.clock.now + 60000); st = d.get("ntrainState"); const h2 = H();
ok("a wrong car bounces (the soft bonk) and the right one wiggles — the kid still taps it: nothing placed, even after every timer ran", st.i === 0 && !st.turns[0].done && st.on.length === st.coupled &&
  NEW.dings.slice(-1)[0] === "bonk" && new RegExp('trn-choice trn-bounce" onclick="trainTap\\(' + wrongI + ",'n'\\)").test(h2) &&
  new RegExp('trn-choice trn-wiggle" onclick="trainTap\\(' + t0.choices.indexOf(t0.L) + ",'n'\\)").test(h2) && /Look for the wiggle!/.test(h2));
const w2 = t0.choices.findIndex(c => c !== t0.L && c !== wrongV);
d.fn("trainTap")(w2, "n"); st = d.get("ntrainState");
ok("missed twice on its turn = a miss (as the ABC Train), still not placed", st.turns[0].fail === true && !st.turns[0].done);
NEW.said.length = 0; d.fn("trainTap")(t0.choices.indexOf(t0.L), "n"); st = d.get("ntrainState");
ok("the right car rolls in, couples, and its number is said (the number word: the voice reads the numeral)", st.turns[0].done && st.on[st.on.length - 1] === t0.L && NEW.said[0] === String(t0.L) && NEW.dings.slice(-1)[0] === "ding" && /trn-in/.test(H()));
await NEW.sched.run(NEW.clock.now + 900); st = d.get("ntrainState");
NEW.said.length = 0; d.fn("trainHear")("n");
ok("🔊 says the last three and asks what comes next", NEW.said[0] === st.on.slice(-3).join(", ") + ". What comes next?" && st.i === 1);
ok("the ABC Train is untouched meanwhile: its screen is its own (start screen), and its round and taps don't move the Number Train", (() => { d.set("masteryKid", "kAbc"); d.set("trainState", null); const a = d.fn("buildTrainHtml")("#333");
  d.fn("trainStart")(); const abc = d.get("trainState"); d.fn("trainTap")(0); d.set("masteryKid", "kS2"); const n = d.get("ntrainState");
  return /ABC Train/.test(a) && /Let’s go!/.test(a) && abc.game === "train" && abc !== n && n.i === 1 && !n.lock && typeof abc.turns[0].L === "string"; })());
for (let g = 0; g < 10; g++) { st = d.get("ntrainState"); if (st.phase !== "play") break; const t = st.turns[st.i]; d.fn("trainTap")(t.choices.indexOf(t.L), "n"); await NEW.sched.run(NEW.clock.now + 900); }
st = d.get("ntrainState"); const fin = H(), wr = NEW.db.log.slice(w0);
ok("the finish: the whole train the kid built, in order, then Play again — no song", st.phase === "done" && /You built the train!/.test(fin) && /ntrainStart\(\)/.test(fin) && !/trn-finish|trn-strip|trn-popl/.test(fin.slice(fin.indexOf("</style>"))) &&
  JSON.stringify([...fin.matchAll(/data-trn-l="(\d+)"/g)].map(m => +m[1])) === JSON.stringify(st.on) && st.on.length === st.coupled + 4);
ok("exactly one write: the round's game log, pushed to mastery/gameLog/<kid>/<day>", wr.length === 1 && wr[0].op === "push" && wr[0].path === "mastery/gameLog/kS2/" + d.fn("gameLogDay")(), wr.map(x => x.op + " " + x.path));
const ent = Object.values(d.get("masteryData").gameLog.kS2 || {}).flatMap(x => Object.values(x)).find(e => e.game === "ntrain");
ok("the log entry: game ntrain, deck Numbers, each car's card id + first-tap result, the level and clean (as the ABC Train's)",
  ent && ent.deck === "Numbers" && ent.level === 1 && ent.clean === false && ent.why === "free" && ent.items.length === 4 && ent.items[0].id === st.turns[0].pid && ent.items[0].ok === false && ent.items[0].fail === true && ent.items.slice(1).every(x => x.ok === true));
ok("👍👎: the finished round asks \"Did you like it?\" (GAMELIKE)", /Did you like it\?/.test(d.fn("gamesBodyHtml")("#333")));
ok("Play again writes nothing until the next finish", (() => { const n = NEW.db.log.length; d.fn("ntrainStart")(); return NEW.db.log.length === n && d.get("ntrainState").phase === "play"; })());

console.log("\n── level-up ──");
setup(NEW); NEW.dings.length = 0;
const p1 = await play("kS2", { seed: 3 }), p2 = await play("kS2", { seed: 4 });
ok("two clean rounds at level 1 → level 2 (\"⬆ Level 2 next time!\" on the second finish)", p1.st.clean && p1.st.levelAfter === 1 && p2.st.clean && p2.st.levelAfter === 2 && /Level 2 next time!/.test(H()) && !/next time!/.test(p1.shots.slice(-1)[0]));
const p3 = await play("kS2", { seed: 5, wrong: { 0: 1 } }), p4 = await play("kS2", { seed: 6 });
ok("level 2 next; a wrong tap makes a round not clean, so the streak starts over", p3.st.level === 2 && p3.st.clean === false && p4.st.level === 2 && p4.st.levelAfter === 2);
const p5 = await play("kS2", { seed: 7 }), p6 = await play("kS2", { seed: 8 }), p7 = await play("kS2", { seed: 12 }), p8 = await play("kS2", { seed: 13 });
ok("…then level 3 (start anywhere), and after two more, level 4 (count back)", p5.st.levelAfter === 3 && p6.st.level === 3 && p7.st.levelAfter === 4 && p8.st.level === 4 && p8.st.step === -1);
const p9 = await play("kS2", { seed: 14 }), p10 = await play("kS2", { seed: 15 });
ok("a kid without the numbers for level 5 (no 30–60) stays on level 4 — level 5 is not offered yet, and no \"next time\" promise", p10.st.level === 4 && p10.st.levelAfter === 4 && !/next time!/.test(H()));
setup(NEW);
const s1 = await play("kS1", { seed: 3 }), s2 = await play("kS1", { seed: 4 }), s3 = await play("kS1", { seed: 5 });
ok("stage-1 kid (1–10): two clean rounds don't move them to a level they can't play — still level 1", s2.st.levelAfter === 1 && s3.st.level === 1);
ok("the level is read back from the kid's own game log (every device) — no storage of its own", d.fn("trainLogRounds")("kS1", "ntrain").length === 3 && d.fn("trainLogRounds")("kS1").length === 0);
ok("the ABC Train's level never reads a Number Train round, nor the other way round", (() => { const L = d.get("masteryData").gameLog; const all = Object.values(L.kS1 || {}).flatMap(x => Object.values(x));
  return all.every(e => e.game === "ntrain") && d.fn("trainLevelFrom")(d.fn("trainLogRounds")("kS1")) === 1; })());

console.log("\n── Mom's 🎮 Games grid ──");
setup(NEW); d.momOn();
const gh = d.fn("gameDecksHtml")("kS2"), cell = /gameDeckSet\('kS2','ntrain','Numbers',false\)[^>]*aria-label="Number Train · Numbers on"/;
ok("its own column, ON for the Numbers deck, \"–\" for the others (Counting, Number Sense)", cell.test(gh) && !/'ntrain','Counting'|'ntrain','Number Sense'/.test(gh));
ok("a kid with no number cards: no cell to turn on (\"–\" all the way down)", !/gameDeckSet\('kNone','ntrain'/.test(d.fn("gameDecksHtml")("kNone")) && /Number Train/.test(d.fn("gameDecksHtml")("kNone")));
const wg = NEW.db.log.length; d.fn("gameDeckSet")("kS2", "ntrain", "Numbers", false); const wgs = NEW.db.log.slice(wg);
ok("Mom turns it off: ONE targeted set (mastery/kS2_settings/gameDecks/Numbers/ntrain = false) — the grid's own write, nothing new", wgs.length === 1 && wgs[0].op === "set" && wgs[0].path === "mastery/kS2_settings/gameDecks/Numbers/ntrain");
ok("…and it isn't offered to that kid any more; the other games are as they were", !offered("kS2") && JSON.stringify(look(NEW, "kS2")) === JSON.stringify((() => { setup(BASE); return look(BASE, "kS2"); })()));
d.fn("gameDeckSet")("kS2", "ntrain", "Numbers", true);
ok("…back on: offered again", offered("kS2"));

console.log("\n── a kid switch (🎲 GAMEKIT) ──");
setup(NEW); d.set("masteryKid", "kS2"); d.set("_trainRandom", seeded(2)); d.fn("ntrainStart")(); const mine = d.get("ntrainState");
d.fn("gameKidSwitch")("kOff"); d.set("masteryKid", "kOff");
ok("switching kids parks the round; the other kid starts fresh", d.get("ntrainState") === null && /Let’s go!/.test(H()));
d.fn("gameKidSwitch")("kS2"); d.set("masteryKid", "kS2");
ok("…and switching back brings it back", d.get("ntrainState") === mine);

console.log("\n── nothing else written ──");
ok("no write in any of this but the game logs, likes and Mom's grid taps", NEW.db.log.slice(w0).every(x => /^mastery\/gameLog\/k\w+\/\d{8}$|^mastery\/k\w+_settings\/gameDecks\/Numbers\/ntrain$/.test(x.path)),
  NEW.db.log.slice(w0).map(x => x.op + " " + x.path).filter(p => !/gameLog|gameDecks/.test(p)));
ok("no errors in either world's timers", NEW.sched.errors.length === 0 && BASE.sched.errors.length === 0, NEW.sched.errors.concat(BASE.sched.errors).slice(0, 2));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
}
main().catch(e => { console.log("  FAIL- crashed: " + (e && e.stack || e)); console.log("\n" + pass + " passed, " + (fail + 1) + " failed"); process.exit(1); });
