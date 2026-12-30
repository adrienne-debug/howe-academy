/* test_fixtures/scores_door_out.js — this tree with SCORESDOOR (2026-12-29) taken out. A tree without it is returned as it is. */
"use strict";
const G = "  if(!mastCardEditOk()) return;   // SCORESDOOR\n";
const PAIRS = [   // [as it was, as it is now]
  ["function mastOpenManualScore(){ mastManualScore=true;", "// SCORESDOOR_START — a score is added by hand or deleted only on Mom's Day, the same door as the study cards (CARDSDOOR, 2026-12-29).\n// Mastery ▸ Scores had ➕ Add Past Score and 🗑️ Delete on the regular page with no PIN at all, so a kid's tablet could do both. Now they\n// are drawn, and work, only in Mastery inside Mom's Day. Reading scores, and logging a drill (behind its own PIN), are unchanged everywhere.\nfunction mastOpenManualScore(){ if(!mastCardEditOk()) return; mastManualScore=true;"],
  ["function mastCloseManualScore(){ mastManualScore=false; _mastRe(); }\n", "function mastCloseManualScore(){ mastManualScore=false; _mastRe(); }\n// SCORESDOOR_END\n"],
  ["function mastSaveManualScore(){\n", "function mastSaveManualScore(){\n" + G],
  ["function mastDeleteScore(dateKey){\n", "function mastDeleteScore(dateKey){\n" + G],
  ["    if(mastManualScore){\n", "    if(mastManualScore&&mastCardEditOk()){   // SCORESDOOR\n"],
  ["    } else {\n      h+='<div style=\"margin-bottom:14px\"><button class=\"mast-log-btn\" onclick=\"mastOpenManualScore()\"", "    } else if(mastCardEditOk()){   // SCORESDOOR\n      h+='<div style=\"margin-bottom:14px\"><button class=\"mast-log-btn\" onclick=\"mastOpenManualScore()\""],
  ["        if(!e.study) h+='<button onclick=\"event.stopPropagation();mastDeleteScore(", "        if(!e.study&&mastCardEditOk()) h+='<button onclick=\"event.stopPropagation();mastDeleteScore("],
];
function out(s) {
  if (s.indexOf("// SCORESDOOR_START") < 0) return s;
  PAIRS.slice().reverse().forEach(([was, now]) => { if (s.split(now).length !== 2) throw new Error("scores_door_out: expected one " + now.slice(0, 60)); s = s.split(now).join(was); });
  return s;
}
module.exports = { out, PAIRS, controlChain: "2026-12-29b" };
