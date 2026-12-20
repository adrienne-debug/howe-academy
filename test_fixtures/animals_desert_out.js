/*
 * test_fixtures/animals_desert_out.js — the Animals Path's Desert home (ANP_LATER, starterVer 3, 2026-12-20) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself. Each change is [the text now, the text before] with a line of context, put back from
 * the bottom up. A tree without ANP_LATER is returned as it is; a change that is no longer found throws (rebuild this
 * file from the diff of the ANP_LATER lines).
 *   require("./test_fixtures/animals_desert_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"// or not, classification, families, species) are planned, not built. More: NOTES_app_blocks.md § ANIMALSPATH.\nconst ANP_PIC={Cow:\"\\u{1F42E}\",Pig:\"\\u{1F437}\",Sheep:\"\\u{1F411}\",Chicken:\"\\u{1F414}\",Duck:\"\\u{1F986}\",Fish:\"\\u{1F41F}\",Frog:\"\\u{1F438}\",Dolphin:\"\\u{1F42C}\",Octopus:\"\\u{1F419}\",Crab:\"\\u{1F980}\",Butterfly:\"\\u{1F98B}\",Bee:\"\\u{1F41D}\",Ant:\"\\u{1F41C}\",Monkey:\"\\u{1F435}\",Snake:\"\\u{1F40D}\",Parrot:\"\\u{1F99C}\",Camel:\"\\u{1F42B}\",Lizard:\"\\u{1F98E}\",Scorpion:\"\\u{1F982}\",Gorilla:\"\\u{1F98D}\"};\nconst ANP_STAGES=[",
"// or not, classification, families, species) are planned, not built. More: NOTES_app_blocks.md § ANIMALSPATH.\nconst ANP_PIC={Cow:\"\\u{1F42E}\",Pig:\"\\u{1F437}\",Sheep:\"\\u{1F411}\",Chicken:\"\\u{1F414}\",Duck:\"\\u{1F986}\",Fish:\"\\u{1F41F}\",Frog:\"\\u{1F438}\",Dolphin:\"\\u{1F42C}\",Octopus:\"\\u{1F419}\",Crab:\"\\u{1F980}\",Butterfly:\"\\u{1F98B}\",Bee:\"\\u{1F41D}\",Ant:\"\\u{1F41C}\",Monkey:\"\\u{1F435}\",Snake:\"\\u{1F40D}\",Parrot:\"\\u{1F99C}\"};\nconst ANP_STAGES=["
],
[
"    [\"A flying reptile\",[\"Pteranodon\"]]]}];\n// ANIMALSPATH, added later (starterVer 3; Andrew 2026-12-18 on desert and ice-and-snow homes: \"I'm going to let you decide … You go\n// with what you think is right\"): a Desert home. Four more animals for stage 2 and a \"Desert or jungle?\" round for stage 3. They\n// are listed apart so every card that was already out keeps its place (order) — these come after, inside their own stage. Ice and\n// snow is not here yet: polar bear and seal have no picture an older tablet can draw, so that home waits for real photos.\nconst ANP_LATER=[\n  {n:2,deck:\"Animals\",fams:[[\"Desert & jungle animals\",[\"Camel\",\"Lizard\",\"Scorpion\",\"Gorilla\"]]]},\n  {n:3,deck:\"Animal Homes\",fams:[[\"Desert or jungle?\",[[\"Camel\",\"Desert\"],[\"Gorilla\",\"Jungle\"],[\"Lizard\",\"Desert\"],[\"Snake\",\"Jungle\"],[\"Scorpion\",\"Desert\"]]]]}];\n// An animal's picture: the 17 from MAST_ANIMAL_EMOJI, the stage-2 ones from ANP_PIC. \"\" for any other word.",
"    [\"A flying reptile\",[\"Pteranodon\"]]]}];\n// An animal's picture: the 17 from MAST_ANIMAL_EMOJI, the stage-2 ones from ANP_PIC. \"\" for any other word."
],
[
"function _anpDecks(){ const D={}, out=[]; let o=0;\n  ANP_STAGES.concat(ANP_LATER).forEach(st=>{ if(!D[st.deck]){ D[st.deck]={ key:st.deck, mode:(st.deck===\"Animals\"||st.deck===\"Dinosaurs\")?\"flash\":\"flip\", introCap:2, groupBy:\"family\", cards:[] }; out.push(D[st.deck]); }\n    st.fams.forEach(([fam,cs,what])=>cs.forEach(c=>{ if(Array.isArray(c)){ const q=_anpQ(st,c,what); D[st.deck].cards.push({name:q[1],def:q[2],family:fam,stage:st.n,order:++o}); } else D[st.deck].cards.push({name:c,family:fam,stage:st.n,order:++o}); })); });",
"function _anpDecks(){ const D={}, out=[]; let o=0;\n  ANP_STAGES.forEach(st=>{ if(!D[st.deck]){ D[st.deck]={ key:st.deck, mode:(st.deck===\"Animals\"||st.deck===\"Dinosaurs\")?\"flash\":\"flip\", introCap:2, groupBy:\"family\", cards:[] }; out.push(D[st.deck]); }\n    st.fams.forEach(([fam,cs,what])=>cs.forEach(c=>{ if(Array.isArray(c)){ const q=_anpQ(st,c,what); D[st.deck].cards.push({name:q[1],def:q[2],family:fam,stage:st.n,order:++o}); } else D[st.deck].cards.push({name:c,family:fam,stage:st.n,order:++o}); })); });"
],
[
"function _anpVisuals(){ const V={};\n  ANP_STAGES.concat(ANP_LATER).forEach(st=>st.fams.forEach(f=>f[1].forEach(c=>{ if(Array.isArray(c)){ const q=_anpQ(st,c,f[2]); if(q[3]) V[q[0]+\"_\"+q[1]]=anpPic(q[3]); } else if(ANP_PIC[c]) V[st.deck+\"_\"+c]=ANP_PIC[c]; })));\n  return V; }",
"function _anpVisuals(){ const V={};\n  ANP_STAGES.forEach(st=>st.fams.forEach(f=>f[1].forEach(c=>{ if(Array.isArray(c)){ const q=_anpQ(st,c,f[2]); if(q[3]) V[q[0]+\"_\"+q[1]]=anpPic(q[3]); } else if(ANP_PIC[c]) V[st.deck+\"_\"+c]=ANP_PIC[c]; })));\n  return V; }"
],
[
"    decks:_calpDecks() }),\n  animals_path:()=>({ id:\"animals_path\", starter:\"animals_path\", starterVer:3,   // 🐾 ANIMALSPATH · 2 = stage 5, Dinosaurs · 3 = the Desert home (＋ Add the new stages / cards)\n    title:\"Animals Path\", emoji:\"\\u{1F43E}\", nbInsert:false,   // drills; the notebook's animal of the day reads the Animals deck",
"    decks:_calpDecks() }),\n  animals_path:()=>({ id:\"animals_path\", starter:\"animals_path\", starterVer:2,   // 🐾 ANIMALSPATH · 2 = stage 5, Dinosaurs (＋ Add the new stages)\n    title:\"Animals Path\", emoji:\"\\u{1F43E}\", nbInsert:false,   // drills; the notebook's animal of the day reads the Animals deck"
],
[
"    title:\"Animals Path\", emoji:\"\\u{1F43E}\", nbInsert:false,   // drills; the notebook's animal of the day reads the Animals deck\n    desc:\"Animal names first, then more animals \\u2014 farm, water, bugs and jungle. Then where animals live (farm, forest, grassland, ocean, jungle, pond, desert) and the animal groups (mammal, bird, fish, reptile, amphibian, insect). Two new cards at a time. A home or group card shows the animal and asks a question; the child says the answer, then flips to check. Then dinosaurs. More stages are coming, up to classification, families and species.\",\n    stages:ANP_STAGES.map(st=>({n:st.n,label:st.label,weeklyFrom:0})),",
"    title:\"Animals Path\", emoji:\"\\u{1F43E}\", nbInsert:false,   // drills; the notebook's animal of the day reads the Animals deck\n    desc:\"Animal names first, then more animals \\u2014 farm, water, bugs and jungle. Then where animals live (farm, forest, grassland, ocean, jungle, pond) and the animal groups (mammal, bird, fish, reptile, amphibian, insect). Two new cards at a time. A home or group card shows the animal and asks a question; the child says the answer, then flips to check. Then dinosaurs. More stages are coming, up to classification, families and species.\",\n    stages:ANP_STAGES.map(st=>({n:st.n,label:st.label,weeklyFrom:0})),"
]
];
function out(s) {
  if (s.indexOf("const ANP_LATER=") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("animals_desert_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-20" };
