/*
 * test_fixtures/letter_teams_out.js — LETTERTEAMS (the Letters Path's letter-team stages 4–6, 2026-12-13)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text
 * before] with a line of context, put back from the bottom up. A tree without LETTERTEAMS_START is returned as it is; a change that is no longer
 * found throws (rebuild this file from the diff of the LETTERTEAMS lines).
 *   require("./test_fixtures/letter_teams_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"  u:\"/u/ — umbrella ☂️\",v:\"/v/ — van 🚐\",w:\"/w/ — wheel 🛞\",x:\"/ks/ — fox 🦊\",y:\"/y/ — yo-yo 🪀\",z:\"/z/ — zebra 🦓\"};\n// LETTERTEAMS_START — 🔤 Letter teams: two, three or four letters that make a sound together (sh, igh, ou), after Letter sounds\n// (Andrew's ask 2026-12-13: \"after the capital letters and the lowercase letters and the letter sounds … look on Logic of English\n// and do their combo letters that make sounds\"). Logic of English's 50 multi-letter phonograms in THEIR teaching order (Foundations\n// scope & sequence, lessons 12–120); the sound lists follow their phonogram chart. The key words and pictures are ours. Three stages\n// after Letter sounds: 4 Letter teams (lessons 12–60), 5 More letter teams (64–90), 6 Tricky letter teams (94–120). Cards are named\n// \"sh sound\" (never \"sh\": All About Spelling's Phonograms deck names its cards \"sh\", and answers are kept by card name). A family's\n// copy gets the stages only through ＋ Add the new stages (STARTERUP, Mom's tap; starterVer 2). More: NOTES_app_blocks.md § LETTERTEAMS.\nconst LT_STAGES=[\n  {n:4,label:\"Letter teams\",fams:[\n    [\"qu sh th\",[[\"qu\",\"/kw/ — quack 🦆 · /k/ — antique\"],[\"sh\",\"/sh/ — ship 🚢\"],[\"th\",\"/th/ — thumb 👍 · /TH/ — that (voice on)\"]]],\n    [\"ck igh ch\",[[\"ck\",\"/k/ — sock 🧦\"],[\"igh\",\"/ī/ — light 💡\"],[\"ch\",\"/ch/ — chair 🪑 · /k/ — Christmas · /sh/ — machine\"]]],\n    [\"ee er wh\",[[\"ee\",\"/ē/ — bee 🐝\"],[\"er\",\"/er/ — fern 🌿\"],[\"wh\",\"/wh/ — whale 🐋\"]]],\n    [\"oi oy\",[[\"oi\",\"/oi/ — coin 🪙\"],[\"oy\",\"/oi/ — toy 🧸\"]]],\n    [\"ai ay\",[[\"ai\",\"/ā/ — rain 🌧️\"],[\"ay\",\"/ā/ — play 🛝\"]]],\n    [\"ng\",[[\"ng\",\"/ng/ — ring 💍\"]]]]},\n  {n:5,label:\"More letter teams\",fams:[\n    [\"ar or\",[[\"ar\",\"/ar/ — car 🚗\"],[\"or\",\"/or/ — corn 🌽\"]]],\n    [\"tch ow ou\",[[\"tch\",\"/ch/ — watch ⌚\"],[\"ow\",\"/ow/ — cow 🐄 · /ō/ — bowl 🥣\"],[\"ou\",\"/ow/ — cloud ☁️ · /ō/ — four · /o͞o/ — soup · /ŭ/ — touch · /o͝o/ — would\"]]],\n    [\"ough ea\",[[\"ough\",\"/aw/ — bought · /ō/ — dough · /o͞o/ — through · /ow/ — drought · /ŭf/ — tough · /awf/ — cough\"],[\"ea\",\"/ē/ — leaf 🍃 · /ĕ/ — head · /ā/ — great\"]]],\n    [\"oa ir ur\",[[\"oa\",\"/ō/ — boat ⛵\"],[\"ir\",\"/er/ — shirt 👕\"],[\"ur\",\"/er/ — turtle 🐢\"]]],\n    [\"ear wor wr\",[[\"ear\",\"/er/ — earth 🌍\"],[\"wor\",\"/wer/ — world 🗺️\"],[\"wr\",\"/r/ — wrench 🔧\"]]],\n    [\"oo\",[[\"oo\",\"/o͞o/ — moon 🌙 · /o͝o/ — book 📖 · /ō/ — door 🚪\"]]]]},\n  {n:6,label:\"Tricky letter teams\",fams:[\n    [\"kn es gn\",[[\"kn\",\"/n/ — knee 🦵\"],[\"es\",\"/ĕz/ — boxes 📦 · /z/ — tries\"],[\"gn\",\"/n/ — gnat 🦟\"]]],\n    [\"bu gu\",[[\"bu\",\"/b/ — build 🏗️\"],[\"gu\",\"/g/ — guitar 🎸 · /gw/ — penguin 🐧\"]]],\n    [\"dge ph\",[[\"dge\",\"/j/ — bridge 🌉\"],[\"ph\",\"/f/ — dolphin 🐬\"]]],\n    [\"ei ey\",[[\"ei\",\"/ā/ — reindeer 🦌 · /ē/ — either · /ī/ — heist\"],[\"ey\",\"/ā/ — obey · /ē/ — monkey 🐒\"]]],\n    [\"eigh cei\",[[\"eigh\",\"/ā/ — sleigh 🛷 · /ī/ — height\"],[\"cei\",\"/sē/ — ceiling\"]]],\n    [\"ew ui oe\",[[\"ew\",\"/o͞o/ — stew 🍲 · /ū/ — nephew\"],[\"ui\",\"/o͞o/ — juice 🧃\"],[\"oe\",\"/ō/ — hoe · /o͞o/ — canoe 🛶\"]]],\n    [\"ed aw\",[[\"ed\",\"/ĕd/ — painted · /d/ — hugged · /t/ — jumped\"],[\"aw\",\"/aw/ — paw 🐾\"]]],\n    [\"au augh\",[[\"au\",\"/aw/ — sauce\"],[\"augh\",\"/aw/ — caught · /ăf/ — laughter 😂\"]]],\n    [\"ie ti si ci\",[[\"ie\",\"/ē/ — piece 🧩\"],[\"ti\",\"/sh/ — nation\"],[\"si\",\"/sh/ — mansion · /zh/ — vision 👓\"],[\"ci\",\"/sh/ — special\"]]]]}];\nfunction _ltCards(){ const out=[]; let o=0;\n  LT_STAGES.forEach(st=>st.fams.forEach(([fam,teams])=>teams.forEach(([t,snd])=>out.push({name:t+\" sound\",def:snd,family:fam,stage:st.n,order:++o}))));\n  return out; }\n// LETTERTEAMS_END\n",
"  u:\"/u/ — umbrella ☂️\",v:\"/v/ — van 🚐\",w:\"/w/ — wheel 🛞\",x:\"/ks/ — fox 🦊\",y:\"/y/ — yo-yo 🪀\",z:\"/z/ — zebra 🦓\"};\n"
],
[
"    { key:\"Lowercase\", mode:\"flash\", introCap:2, groupBy:\"family\", cards:low },\n    { key:\"Letter Sounds\", mode:\"flip\", introCap:2, groupBy:\"family\", cards:snd },\n    { key:\"Letter Teams\", mode:\"flip\", introCap:2, groupBy:\"family\", cards:_ltCards() }];   // LETTERTEAMS: stages 4–6\n",
"    { key:\"Lowercase\", mode:\"flash\", introCap:2, groupBy:\"family\", cards:low },\n    { key:\"Letter Sounds\", mode:\"flip\", introCap:2, groupBy:\"family\", cards:snd }];\n"
],
[
"function mastLetterVis(prompt,cat){\n  const team=cat===\"Letter Teams\", l=team?String(prompt).trim().replace(/ sound$/,\"\"):cat===\"Letter Sounds\"?String(prompt).trim().charAt(0):String(prompt);   // LETTERTEAMS: \"igh sound\" → igh\n",
"function mastLetterVis(prompt,cat){\n  const l=cat===\"Letter Sounds\"?String(prompt).trim().charAt(0):String(prompt);\n"
],
[
"  _lpEnsureFont();\n  return '<span style=\"font-family:\\'NoTears\\',\\'Nunito\\',sans-serif;font-weight:700;font-size:'+(team?[220,220,220,190,150][Math.min(l.length,4)]:220)+'px;line-height:1;color:#c2410c\">'+l+'</span>'+\n    (cat===\"Letter Sounds\"||team?'<div style=\"font-size:22px;font-weight:700;color:#6b7280;margin-top:6px\">What sound does it make?</div>':'');\n",
"  _lpEnsureFont();\n  return '<span style=\"font-family:\\'NoTears\\',\\'Nunito\\',sans-serif;font-weight:700;font-size:220px;line-height:1;color:#c2410c\">'+l+'</span>'+\n    (cat===\"Letter Sounds\"?'<div style=\"font-size:22px;font-weight:700;color:#6b7280;margin-top:6px\">What sound does it make?</div>':'');\n"
],
[
"  \"Letter Sounds\":{main:\"He says the letter's SOUND, not its name, then flip to check the sound and picture word. Short vowels: /a/ apple, /e/ egg, /i/ insect, /o/ octopus, /u/ umbrella.\",kid:\"What sound does it make?\"},\n  \"Letter Teams\":{main:\"These letters make a sound together. Show the team; they say its sound \\u2014 every sound, in order (ou: /ow/, /ō/, /o͞o/\\u2026), not the letter names \\u2014 then flip to check. Teams with the same sound (ai, ay) come together.\",kid:\"These letters make a sound together. What sound?\"},   // LETTERTEAMS\n",
"  \"Letter Sounds\":{main:\"He says the letter's SOUND, not its name, then flip to check the sound and picture word. Short vowels: /a/ apple, /e/ egg, /i/ insect, /o/ octopus, /u/ umbrella.\",kid:\"What sound does it make?\"},\n"
],
[
"    decks:_mfpEarlyDecks().concat([{ key:\"Math Facts\", mode:\"quiz\", introCap:3, groupBy:\"family\", cards:_mfpCards() }]) }),\n  letters_path:()=>({ id:\"letters_path\", starter:\"letters_path\", starterVer:2,   // LETTERTEAMS: 2 = stages 4–6 (＋ Add the new stages)\n",
"    decks:_mfpEarlyDecks().concat([{ key:\"Math Facts\", mode:\"quiz\", introCap:3, groupBy:\"family\", cards:_mfpCards() }]) }),\n  letters_path:()=>({ id:\"letters_path\", starter:\"letters_path\", starterVer:1,\n"
],
[
"    title:\"Letters Path\", emoji:\"\\u{1F524}\", nbInsert:false,   // drills; the notebook's Letter of the Day reads these decks\n    desc:\"Big letters, then little letters, then their sounds — names and recognition first, sounds once most little letters are known. Little letters come in handwriting order (easy shapes first, b and d weeks apart) and show in the handwriting font. Then letter teams — two to four letters that make a sound together (sh, igh, ou) — in Logic of English’s order, in three stages.\",   // LETTERTEAMS\n    stages:[{n:1,label:\"Big letters\",weeklyFrom:0},{n:2,label:\"Little letters\",weeklyFrom:0,readyAt:20},{n:3,label:\"Letter sounds\",weeklyFrom:0}].concat(LT_STAGES.map(st=>({n:st.n,label:st.label,weeklyFrom:0}))),   // LETTERTEAMS\n",
"    title:\"Letters Path\", emoji:\"\\u{1F524}\", nbInsert:false,   // drills; the notebook's Letter of the Day reads these decks\n    desc:\"Big letters, then little letters, then their sounds — names and recognition first, sounds once most little letters are known. Little letters come in handwriting order (easy shapes first, b and d weeks apart) and show in the handwriting font.\",\n    stages:[{n:1,label:\"Big letters\",weeklyFrom:0},{n:2,label:\"Little letters\",weeklyFrom:0,readyAt:20},{n:3,label:\"Letter sounds\",weeklyFrom:0}],\n"
],
[
"    if(!bigVis&&typeof mtoVis===\"function\") bigVis=mtoVis(it,240);   // 🔟 MFP_TENSONES: ten-sticks and dots (never the numeral); the number for \"how many tens?\"\n    if(!bigVis&&(cat===\"Lowercase\"||cat===\"Letter Sounds\"||cat===\"Letter Teams\")&&typeof mastLetterVis===\"function\") bigVis=mastLetterVis(it.prompt,cat);   // LETTERS_PATH: HWT one-story a/g · LETTERTEAMS\n",
"    if(!bigVis&&typeof mtoVis===\"function\") bigVis=mtoVis(it,240);   // 🔟 MFP_TENSONES: ten-sticks and dots (never the numeral); the number for \"how many tens?\"\n    if(!bigVis&&(cat===\"Lowercase\"||cat===\"Letter Sounds\")&&typeof mastLetterVis===\"function\") bigVis=mastLetterVis(it.prompt,cat);   // LETTERS_PATH: HWT one-story a/g\n"
]
];
function out(s) {
  if (s.indexOf("// LETTERTEAMS_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("letter_teams_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out };
