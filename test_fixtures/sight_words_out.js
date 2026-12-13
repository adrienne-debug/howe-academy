/*
 * test_fixtures/sight_words_out.js — SIGHTWORDS (the Sight Words Path, 2026-12-13)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text
 * before] with a line of context, put back from the bottom up. A tree without SIGHTWORDS_START is returned as it is; a change that is no longer
 * found throws (rebuild this file from the diff of the SIGHTWORDS lines).
 *   require("./test_fixtures/sight_words_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"  \"Numbers\":{main:\"Show the number; he says its name. For the teens, say it as ten and some more: \\u201cten and four \\u2014 fourteen.\\u201d Quick and friendly; if he's stuck, say it together and move on.\",kid:\"What number is this?\"},\n  \"Sight Words\":{main:\"Show the word; they read it right away, without sounding it out. If they have to sound it out, read it together and move on \\u2014 it comes back soon. Bonus: find it in a book.\",kid:\"Read this word fast!\"},   // SIGHTWORDS\n",
"  \"Numbers\":{main:\"Show the number; he says its name. For the teens, say it as ten and some more: \\u201cten and four \\u2014 fourteen.\\u201d Quick and friendly; if he's stuck, say it together and move on.\",kid:\"What number is this?\"},\n"
],
[
"// AAS_END\n// SIGHTWORDS_START — 👀 Sight Words Path: the words a reader should know on sight, not sound out (the, said, was), for any kid.\n// Andrew's ask 2026-12-13: \"i think syllable types is a hole and maybe even some sightwords?\" The Dolch lists (public, 1948) by\n// level: Pre-primer 40, Primer 52, First grade 41, Second grade 46, Third grade 41 — 220 words, each list in its own (alphabetical)\n// order, five to a family, three new at a time. The deck is the app's \"Sight Words\" deck, so the ⚡ Sight-Word Dash game and the\n// 1st-grade notebook's Sight Word of the Day read these cards too. A kid who already has a word in that deck keeps their card (joining never\n// makes a second one), and a kid who has the deck already keeps its mode and settings unless Mom puts them on the path.\n// More: NOTES_app_blocks.md § SIGHTWORDS.\nconst SW_STAGES=[\n  {n:1,label:\"Pre-primer words\",list:\"a and away big blue can come down find for funny go help here I in is it jump little look make me my not one play red run said see the three to two up we where yellow you\"},\n  {n:2,label:\"Primer words\",list:\"all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes\"},\n  {n:3,label:\"First grade words\",list:\"after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when\"},\n  {n:4,label:\"Second grade words\",list:\"always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your\"},\n  {n:5,label:\"Third grade words\",list:\"about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm\"}];\nfunction _swDecks(){ const cards=[]; let o=0;\n  SW_STAGES.forEach(st=>{ const ws=st.list.split(\" \"); ws.forEach((w,i)=>{ const f=Math.floor(i/5); cards.push({name:w,family:st.label.replace(/ words$/,\"\")+\" \"+(f+1)+\": \"+ws.slice(f*5,f*5+5).join(\" \"),stage:st.n,order:++o}); }); });\n  return [{ key:\"Sight Words\", mode:\"flash\", introCap:3, groupBy:\"family\", cards }]; }\n// SIGHTWORDS_END\n",
"// AAS_END\n"
],
[
"    decks:_aasDecks() }),\n  sight_words_path:()=>({ id:\"sight_words_path\", starter:\"sight_words_path\", starterVer:1,   // 👀 SIGHTWORDS\n    title:\"Sight Words Path\", emoji:\"\\u{1F440}\", nbInsert:false,\n    desc:\"The 220 Dolch sight words — the ones to know on sight, not sound out (the, said, was) — Pre-primer, Primer, then First, Second and Third grade, three new at a time. Uses the app’s Sight Words deck, so the Sight-Word Dash game and the 1st-grade notebook’s Sight Word of the Day follow along.\",\n    stages:SW_STAGES.map(st=>({n:st.n,label:st.label,weeklyFrom:0})),\n    decks:_swDecks() }),\n",
"    decks:_aasDecks() }),\n"
]
];
function out(s) {
  if (s.indexOf("// SIGHTWORDS_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("sight_words_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out };
