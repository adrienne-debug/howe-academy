/*
 * test_fixtures/wf_spell_out.js — WFSPELL (the spell-it side of the Word Families Path, 2026-12-23) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text before] with a line of context,
 * put back from the bottom up. A tree without WFSPELL_START is returned as it is; a change that is no longer found throws (rebuild
 * this file from the diff of the WFSPELL lines).
 *   require("./test_fixtures/wf_spell_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"  WF_STAGES.forEach(st=>st.fams.forEach(([fam,rs])=>rs.forEach(([rime])=>cards.push({name:rime+\" family\",family:fam,stage:st.n,order:++o}))));\n  return [{ key:\"Word Families\", mode:\"flash\", introCap:2, groupBy:\"family\", cards }].concat(typeof _wfSpellDecks===\"function\"?_wfSpellDecks():[]); }   // 📝 WFSPELL: + the Spelling deck\n",
"  WF_STAGES.forEach(st=>st.fams.forEach(([fam,rs])=>rs.forEach(([rime])=>cards.push({name:rime+\" family\",family:fam,stage:st.n,order:++o}))));\n  return [{ key:\"Word Families\", mode:\"flash\", introCap:2, groupBy:\"family\", cards }]; }\n"
],
[
"// WORDFAMILIES_END\n// WFSPELL_START — 📝 the spell-it side of the Word Families Path (Andrew's go 2026-12-23, \"go on all\", on the 1st–2nd readiness list:\n// \"Extend … Word Families (spelling)\" and \"Move … loose drills into units: … spelling\"; the gap named 12/21: \"spelling without\n// owning All About Spelling\"). The path gets a second deck, the app's own \"Spelling\" deck (the word is SAID, never shown; the kid\n// writes or spells it), one card per word, each under the same family and stage as the ending it is read with — so the words a kid\n// spells are the words of the families they are reading (his rule 2026-12-18: what a kid learns comes from a unit that is on).\n//   · A SIDE deck (side:true): reading sets the pace. Its cards don't hold a stage back (unitStageStatus) and \"knows through\"\n//     never marks them known (_ustApply) — a child reads a family before they can spell it. Each new stage adds its words to the\n//     kid's list after what is there, so spelling follows in the path's order, a few new words at a time, never ahead of reading.\n//   · WF_SPELL: ending → the words to spell, mostly the reading card's own words. WF_SPELL_MORE: words with the same sound whose\n//     ending has no family card (cup, home, tree), under the family group they sit with. Every word of the built-in 79-word\n//     Spelling list is here, so a kid who has that deck keeps every card: same deck name + same word = the same card.\n//   · The hook-up row for that kid is in UA_ATTACH (UNITATTACH): no card is written, progress and due days stay.\n// Paper: the notebook's My Words page already prints the Spelling deck's learning and missed words (notebooks.js LU_WORDS).\n// More: NOTES_app_blocks.md § WFSPELL.\nconst WF_SPELL={\n  at:\"cat hat bat sat mat rat\", ap:\"cap map tap nap\", it:\"hit sit bit fit\", in:\"pin tin fin win\", ig:\"big dig pig wig\", ip:\"dip lip rip tip\",\n  ot:\"hot pot not dot\", op:\"hop mop top pop\", og:\"dog log fog jog\", et:\"pet set wet net\", en:\"hen pen ten men\", ed:\"bed red led fed\",\n  ug:\"bug rug hug mug\", un:\"bun fun run\", ut:\"cut nut hut\",\n  am:\"ham jam ram yam\", an:\"pan can fan man van ran\", ag:\"bag rag tag wag\", ack:\"back pack sack tack\", eck:\"deck neck peck\",\n  ick:\"kick lick pick sick\", ock:\"lock rock sock dock\", uck:\"duck luck tuck\",\n  ell:\"bell fell well\", ill:\"hill fill pill will\", all:\"ball call fall tall\", uff:\"cuff puff huff\", ang:\"bang hang sang rang\",\n  ing:\"king ring sing wing\", ong:\"long song gong\", ung:\"hung lung sung\", ank:\"bank tank sank\", ink:\"pink sink wink link\", unk:\"bunk junk dunk\",\n  ake:\"cake lake make take bake\", ate:\"gate late date\", ame:\"name game came same\", ide:\"ride hide side wide\", ine:\"fine line mine pine\",\n  ike:\"like bike hike\", ope:\"hope rope\", ole:\"hole mole pole\", one:\"bone cone tone\", ule:\"rule mule\", ute:\"cute mute\",\n  ain:\"rain pain gain\", ay:\"play day say way may pay\", eep:\"keep sleep beep jeep\", eat:\"eat heat seat\", ight:\"light night fight\",\n  oat:\"boat coat goat\", ow:\"low row snow\", ew:\"new few dew\", oil:\"boil coil foil soil\", oy:\"boy joy toy\", out:\"pout shout scout\",\n  own:\"down gown town\", aw:\"jaw law paw saw\", ook:\"book cook hook look\" };\nconst WF_SPELL_MORE={ \"-ug -un -ut\":\"cup pup\", \"-ide -ine -ike\":\"time\", \"-ope -ole -one\":\"home\", \"-ule -ute\":\"huge\", \"-ain -ay\":\"mail\",\n  \"-eep -eat\":\"tree free feet green sea read\", \"-ight -oat\":\"road\", \"-ow -ew\":\"blue\" };\nfunction wfSpellWords(rime){ const w=WF_SPELL[String(rime||\"\").replace(/^-/,\"\").replace(/ family$/,\"\")]; return w?w.split(\" \"):[]; }\nfunction _wfSpellDecks(){ const cards=[]; let o=0;\n  WF_STAGES.forEach(st=>st.fams.forEach(([fam,rs])=>{ rs.forEach(([rime])=>wfSpellWords(rime).forEach(w=>cards.push({name:w,family:fam,stage:st.n,order:++o})));\n    (WF_SPELL_MORE[fam]||\"\").split(\" \").filter(Boolean).forEach(w=>cards.push({name:w,family:fam,stage:st.n,order:++o})); }));\n  return [{ key:\"Spelling\", mode:\"spell\", introCap:3, groupBy:\"family\", side:true, cards }]; }\nfunction ustSide(u,dk){ const d=((u&&u.decks)||[]).find(x=>x&&x.key===dk); return !!(d&&d.side); }   // a side deck follows the stage; it never sets its pace\n// WFSPELL_END\n",
"// WORDFAMILIES_END\n"
],
[
"const UA_ATTACH={ math_fluency_path:{ lucy:{stage:6,fill:true}, ellis:{stage:7,fill:true}, lincoln:{stage:8,fill:true,strayOk:true}, julian:{stage:2,fill:false} },\n  word_families_path:{ lucy:{stage:1,fill:true,strayOk:true,keepLater:true,newDeckStyle:true,needDeck:\"Spelling\"} },   // 📝 WFSPELL (Andrew's go 2026-12-23): her Spelling deck becomes the path's spell-it side. Stage 1, so no family's words are passed over; her cards from later stages stay (keepLater), and words Mom added that aren't path words stay too (strayOk)\n",
"const UA_ATTACH={ math_fluency_path:{ lucy:{stage:6,fill:true}, ellis:{stage:7,fill:true}, lincoln:{stage:8,fill:true,strayOk:true}, julian:{stage:2,fill:false} },\n"
],
[
"  const deckOf={}; (u.decks||[]).forEach(d=>{ if(d&&d.key) deckOf[d.key]=d; });\n  if(spec.needDeck&&dks.indexOf(spec.needDeck)<0){ P.why=\"First tap \\uFF0B Add the new cards on this unit \\u2014 the \"+spec.needDeck+\" words come with it. Then hook up \"+name+\".\"; return P; }   // 📝 WFSPELL: a copy added before the Spelling deck existed\n",
"  const deckOf={}; (u.decks||[]).forEach(d=>{ if(d&&d.key) deckOf[d.key]=d; });\n"
],
[
"// UNITATTACH_END\nif(typeof STARTER_HOWTO!==\"undefined\") STARTER_HOWTO.Spelling={main:\"Tap \\u{1F50A} to hear the word; they write it or spell it out loud, then you check it together. The words come by family: once cat is easy, hat and sat use the same ending. Missed? Say the sounds slowly together and try again tomorrow.\",kid:\"Listen to the word, then spell it!\"};   // 📝 WFSPELL: the Spelling deck’s How-to (only for a kid whose deck has no note yet)\n",
"// UNITATTACH_END\n"
],
[
"    decks:_spDecks() }),\n  word_families_path:()=>({ id:\"word_families_path\", starter:\"word_families_path\", starterVer:2,   // 🏠 WORDFAMILIES · 📝 WFSPELL: 2 = the Spelling deck (＋ Add the new cards)\n",
"    decks:_spDecks() }),\n  word_families_path:()=>({ id:\"word_families_path\", starter:\"word_families_path\", starterVer:1,   // 🏠 WORDFAMILIES\n"
],
[
"    title:\"Word Families Path\", emoji:\"\\u{1F3E0}\", nbInsert:false,\n    desc:\"Word families — an ending that rhymes (-at: cat, hat, sat) — in Beyond the Page’s reading order: short a and i, short o, e and u, more short families (-ack, -ick), double letters and -ng / -nk, then silent-e and vowel-team families. Its own path, so it runs alongside the Letters Path or on its own. Each card shows the ending and its words; the kid reads every word. Spelling comes with it: the same families’ words are said out loud for the kid to spell, a few new ones at a time, always behind the reading.\",\n",
"    title:\"Word Families Path\", emoji:\"\\u{1F3E0}\", nbInsert:false,\n    desc:\"Word families — an ending that rhymes (-at: cat, hat, sat) — in Beyond the Page’s reading order: short a and i, short o, e and u, more short families (-ack, -ick), double letters and -ng / -nk, then silent-e and vowel-team families. Its own path, so it runs alongside the Letters Path or on its own. Each card shows the ending and its words; the kid reads every word.\",\n"
],
[
"    if(c.def!=null) base.answer=String(c.def);   // Numbers/Counting: no back — the kid says it\n    if(fi<=kIdx&&!d.side){  // already known → review on the ladder (📝 WFSPELL: a side deck's cards always start as learning)\n",
"    if(c.def!=null) base.answer=String(c.def);   // Numbers/Counting: no back — the kid says it\n    if(fi<=kIdx){  // already known → review on the ladder\n"
],
[
"  const by={}; items.forEach(i=>{ if(i) by[i.subject+\"\\u0001\"+i.prompt]=i; });\n  const cards=_ustCards(u,ks.stage).filter(c=>!(((u.decks||[]).find(d=>d&&d.key===c._dk))||{}).bankOnly&&!(typeof ustSide===\"function\"&&ustSide(u,c._dk))); let on=0,learn=0,fam=\"\";   // 📘 held words don't count · 📝 WFSPELL: nor does a side deck\n",
"  const by={}; items.forEach(i=>{ if(i) by[i.subject+\"\\u0001\"+i.prompt]=i; });\n  const cards=_ustCards(u,ks.stage).filter(c=>!(((u.decks||[]).find(d=>d&&d.key===c._dk))||{}).bankOnly); let on=0,learn=0,fam=\"\";   // 📘 held words don't count\n"
]
];
function out(s) {
  if (s.indexOf("// WFSPELL_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("wf_spell_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-23w" };
