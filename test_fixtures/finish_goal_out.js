/*
 * test_fixtures/finish_goal_out.js — FINISHGOAL ("Finish by is the goal": a Finish-by subject has one date, and "move the goal
 * date" moves Finish by; Andrew's choice 2026-12-15) taken out of index.html, for the control tests that compare this tree with
 * the tree it grew from byte for byte. Each piece below is [the lines as they are now, the lines as they were], with one line of the surrounding code on each side to find it by. A tree without
 * the feature is returned as it is; a piece no longer found throws.
 */
"use strict";
const PIECES = [
 [
  "  if(subj.tracking===\"daily\"){ afStep=0; try{ gwShowToast(\"✓ \"+(subj.display||key)+\" is on the schedule. Tap its name on the grid any time to change it.\"); }catch(e){} return false; }\n  try{ if((afPace||{}).goalDate&&!(afPace||{}).targetDate&&typeof staySetGoal===\"function\") staySetGoal(kid,key,afPace.goalDate); }catch(e){}   // 🎯 STAYONTRACK: the Add steps' goal date — its one leaf\n  ceBuildOpen=kid+\"|\"+key; cbKid=kid; cbSubjKey=key; cbForm=cbDefaultForm(kid,key); cbPreviewRes=null;   // today's arming, line for line\n",
  "  if(subj.tracking===\"daily\"){ afStep=0; try{ gwShowToast(\"✓ \"+(subj.display||key)+\" is on the schedule. Tap its name on the grid any time to change it.\"); }catch(e){} return false; }\n  try{ if((afPace||{}).goalDate&&typeof staySetGoal===\"function\") staySetGoal(kid,key,afPace.goalDate); }catch(e){}   // 🎯 STAYONTRACK: the Add steps' goal date — its one leaf\n  ceBuildOpen=kid+\"|\"+key; cbKid=kid; cbSubjKey=key; cbForm=cbDefaultForm(kid,key); cbPreviewRes=null;   // today's arming, line for line\n"
 ],
 [
  "        h+=H(p.targetDate?'The app works out how many times a week it needs to finish by then.':'Blank = '+f.timesPerWeek+' a week on the days above, until it’s done.');\n        if(!p.targetDate){   // 🎯 FINISHGOAL: with a Finish by, that date is the goal — one date\n        h+=L(\"\\u{1F3AF} Goal date <span style=\\\"font-weight:400;color:var(--muted)\\\">(optional — the day you want it finished by)</span>\")+'<input type=\"date\" class=\"ce-sheet-input\" value=\"'+esc(p.goalDate||\"\")+'\" onchange=\"afSet(\\'goalDate\\',this.value)\">';   // 🎯 STAYONTRACK\n        h+=H('It never changes the schedule. \\u{1F3AF} Stay on track on Mom’s Day says when the subject slips past it.');\n        }else h+=H('\\u{1F3AF} Stay on track on Mom’s Day uses this date as the goal.');\n      }\n",
  "        h+=H(p.targetDate?'The app works out how many times a week it needs to finish by then.':'Blank = '+f.timesPerWeek+' a week on the days above, until it’s done.');\n        h+=L(\"\\u{1F3AF} Goal date <span style=\\\"font-weight:400;color:var(--muted)\\\">(optional — the day you want it finished by)</span>\")+'<input type=\"date\" class=\"ce-sheet-input\" value=\"'+esc(p.goalDate||\"\")+'\" onchange=\"afSet(\\'goalDate\\',this.value)\">';   // 🎯 STAYONTRACK\n        h+=H('It never changes the schedule. \\u{1F3AF} Stay on track on Mom’s Day says when the subject slips past it.');\n      }\n"
 ],
 [
  "function _staySubj(kid,sk){ return ((((typeof currData!==\"undefined\"&&currData)||{}).subjects||{})[kid]||{})[sk]||null; }\n// the goal: a \"Finish by\" subject's own date; else her goal date; \"\" = none\n// FINISHGOAL (Andrew's choice 2026-12-15, \"Finish by is the goal\"): a subject paced by \"Finish by\" (pacing.targetDate — the\n// \"Finish by a date\" pace, or a page book that re-averages toward its date) has ONE date. Its Finish-by date IS its goal: the\n// subject card and the Add steps show no second 🎯 date for it, a goalDate saved on it earlier is not read (and not deleted),\n// and \"move the goal date\" moves Finish by through the card's own door (rlSet \"pacing/targetDate\" — exactly what her typing a\n// new Finish by on the card does), so the app eases the pace to match instead of still cramming toward the old date. Before:\n// two 🎯 dates sat back to back, moving the goal left Finish by where it was, and a page book with a Finish-by date was listed\n// as \"no goal date yet\". Nothing in the scheduler's own code changes.\nfunction stayFinishBy(kid,sk){\n  const s=_staySubj(kid,sk); if(!s) return \"\"; const p=s.pacing||{};\n  return ((p.mode===\"targetDate\"||p.mode===\"pages\")&&_stayIso(p.targetDate))?String(p.targetDate):\"\";\n}\nfunction stayGoal(kid,sk){\n  const s=_staySubj(kid,sk); if(!s) return \"\";\n  const fb=stayFinishBy(kid,sk); if(fb) return fb;   // FINISHGOAL: one date\n  if(_stayIso(s.goalDate)) return String(s.goalDate);\n  return \"\";\n}\n",
  "function _staySubj(kid,sk){ return ((((typeof currData!==\"undefined\"&&currData)||{}).subjects||{})[kid]||{})[sk]||null; }\n// the goal: her own date; else a \"Finish by\" subject's own date; \"\" = none\nfunction stayGoal(kid,sk){\n  const s=_staySubj(kid,sk); if(!s) return \"\";\n  if(_stayIso(s.goalDate)) return String(s.goalDate);\n  if(s.goalDate===\"none\") return \"\";\n  const p=s.pacing||{}; return (p.mode===\"targetDate\"&&_stayIso(p.targetDate))?String(p.targetDate):\"\";\n}\n"
 ],
 [
  "  const s=_staySubj(kid,sk); if(!s) return false;\n  if(stayFinishBy(kid,sk)) return false;   // FINISHGOAL: its Finish-by date is the goal — no second date is saved\n  const v=_stayIso(val)?String(val):(val===\"none\"?\"none\":null);\n",
  "  const s=_staySubj(kid,sk); if(!s) return false;\n  const v=_stayIso(val)?String(val):(val===\"none\"?\"none\":null);\n"
 ],
 [
  "    _stayBump++; if(typeof renderAll===\"function\") renderAll(); return true;   // the row stays open: the new days are the next choice\n  }else if(o.id===\"move\"&&stayFinishBy(kid,sk)){   // FINISHGOAL: the card's own Finish-by door — the pace eases and this week follows\n    const fbWas=stayFinishBy(kid,sk);\n    if(typeof rlSet!==\"function\"||typeof db===\"undefined\"||!db) return false;\n    rlSet(kid,sk,\"pacing/targetDate\",o.end,true);\n    _staySaid[k]={at:Date.now(),text:st.name+\": Finish by is now \"+stayFmt(o.end)+\" \\u2014 the pace eases to match.\",dates:[],fbWas:fbWas};\n  }else if(o.id===\"move\"){\n",
  "    _stayBump++; if(typeof renderAll===\"function\") renderAll(); return true;   // the row stays open: the new days are the next choice\n  }else if(o.id===\"move\"){\n"
 ],
 [
  "    if(_stayThisWeek(r.dates.filter(function(d){ return new Date(d+\"T12:00:00Z\").getUTCDay()!==0; }))&&typeof _rlwCurrDoor===\"function\"){ const s=_staySubj(kid,sk)||{}; _rlwCurrDoor(\"\\u{1F3AF} \"+(s.display||sk)+\": extra day taken back\",[{kid:kid,sk:sk}],[],{toast:false}); }\n  }else if(r.fbWas){ if(typeof rlSet===\"function\"&&stayFinishBy(kid,sk)) rlSet(kid,sk,\"pacing/targetDate\",r.fbWas,true); }   // FINISHGOAL: Finish by goes back\n  else if(r.long) _stayLongSet(kid,r.long.cap,r.long.end,\"\\u{1F3AF} \"+cap(kid)+\": school day back as it was\");   // STAYLONG\n  else if(r.goalWas!==undefined) staySetGoal(kid,sk,r.goalWas);\n",
  "    if(_stayThisWeek(r.dates.filter(function(d){ return new Date(d+\"T12:00:00Z\").getUTCDay()!==0; }))&&typeof _rlwCurrDoor===\"function\"){ const s=_staySubj(kid,sk)||{}; _rlwCurrDoor(\"\\u{1F3AF} \"+(s.display||sk)+\": extra day taken back\",[{kid:kid,sk:sk}],[],{toast:false}); }\n  }else if(r.long) _stayLongSet(kid,r.long.cap,r.long.end,\"\\u{1F3AF} \"+cap(kid)+\": school day back as it was\");   // STAYLONG\n  else if(r.goalWas!==undefined) staySetGoal(kid,sk,r.goalWas);\n"
 ],
 [
  "            :o.id===\"sat\"?'Add one '+esc(st.name)+' lesson on <b>'+esc(stayFmt(o.dates[0],true))+'</b>?'+(staySatOn()?'':' Saturday is switched on for this week'+(brings.length?', which also puts these on Saturday: '+esc(brings.join(', '))+'.':'.'))\n            :(o.id===\"move\"&&stayFinishBy(st.kid,st.sk))?'Move Finish by to <b>'+esc(stayFmt(o.end))+'</b>? The app eases the pace to match, so lessons from today on may move.'   // FINISHGOAL\n            :o.id===\"longer\"?(function(){ const L=stayLongInfo(st.kid,st.sk); if(!L) return 'The school day cannot be made longer from here.';\n",
  "            :o.id===\"sat\"?'Add one '+esc(st.name)+' lesson on <b>'+esc(stayFmt(o.dates[0],true))+'</b>?'+(staySatOn()?'':' Saturday is switched on for this week'+(brings.length?', which also puts these on Saturday: '+esc(brings.join(', '))+'.':'.'))\n            :o.id===\"longer\"?(function(){ const L=stayLongInfo(st.kid,st.sk); if(!L) return 'The school day cannot be made longer from here.';\n"
 ],
 [
  "    const own=_stayIso(s.goalDate)?String(s.goalDate):\"\", goal=stayGoal(kid,sk), st=stayCan(kid,sk)?stayState(kid,sk):null;\n    if(stayFinishBy(kid,sk)){   // FINISHGOAL: one date — no second box\n      let l2='Its Finish-by date ('+esc(stayFmt(goal))+') is the goal \\u2014 change it above. ';\n      if(st&&st.over>0) l2+='<b style=\"color:#b45309\">Now ends '+esc(stayFmt(st.end))+' \\u2014 '+st.over+' lesson'+(st.over===1?'':'s')+' past it.</b> The ways to catch up are on Mom\\u2019s Day \\u25B8 \\u{1F3AF} Stay on track.';\n      else if(st&&st.end) l2+='<span style=\"color:#15803d;font-weight:700\">On track</span> \\u2014 it ends '+esc(stayFmt(st.end))+'.';\n      return '<div class=\"ce-sheet-lbl\">\\u{1F3AF} Goal date</div><div style=\"font-size:10px;color:var(--muted);margin-top:4px\">'+l2+'</div>';\n    }\n    let h='<div class=\"ce-sheet-lbl\">\\u{1F3AF} Goal date <span style=\"font-weight:400;color:var(--muted)\">(optional — the day you want this finished by)</span></div>';\n",
  "    const own=_stayIso(s.goalDate)?String(s.goalDate):\"\", goal=stayGoal(kid,sk), st=stayCan(kid,sk)?stayState(kid,sk):null;\n    let h='<div class=\"ce-sheet-lbl\">\\u{1F3AF} Goal date <span style=\"font-weight:400;color:var(--muted)\">(optional — the day you want this finished by)</span></div>';\n"
 ],
 [
  "    else{\n      if(st&&st.over>0) line+='<b style=\"color:#b45309\">Now ends '+esc(stayFmt(st.end))+' — '+st.over+' lesson'+(st.over===1?'':'s')+' past the goal.</b> The ways to catch up are on Mom’s Day ▸ \\u{1F3AF} Stay on track.';\n",
  "    else{\n      if(!own) line='Using its Finish-by date ('+esc(stayFmt(goal))+') as the goal. ';\n      if(st&&st.over>0) line+='<b style=\"color:#b45309\">Now ends '+esc(stayFmt(st.end))+' — '+st.over+' lesson'+(st.over===1?'':'s')+' past the goal.</b> The ways to catch up are on Mom’s Day ▸ \\u{1F3AF} Stay on track.';\n"
 ]
];
function out(s) {
  if (s.indexOf("FINISHGOAL") < 0) return s;
  PIECES.forEach(function (p, i) {
    const at = s.indexOf(p[0]);
    if (at < 0 || s.indexOf(p[0], at + 1) >= 0) throw new Error("finish_goal_out: piece " + (i + 1) + " was not found once");
    s = s.slice(0, at) + p[1] + s.slice(at + p[0].length);
  });
  if (/FINISHGOAL|stayFinishBy|fbWas/.test(s)) throw new Error("finish_goal_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-16b" };   // "b": taken out before the same day's GRIDGOAL and before STAYONTRACK (its pieces sit inside that block)
