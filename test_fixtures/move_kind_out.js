/*
 * test_fixtures/move_kind_out.js — ➡ KITMVKIND (a moved meal skips the special days, 2026-12-28) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "// KITMVKIND_START — a move only slides over days of the same kind (her words 2026-12-28: \"they should shift over except if it is a special day,\n//   like a quick meal or a crock pot meal. It should only push over matching days and skip over the ones that are special\"). What makes a day\n//   special is its label for THAT meal (DAYLABELS: hers, the event's or co-op's, or the calendar's guess), so nothing new is asked or saved:\n//     · an ordinary day's meal goes to the next ordinary day, and so does each one behind it. Labeled days keep the meal she picked for them.\n//     · a labeled day's meal goes to the next day with the same label (a crock pot dinner to the next crock pot dinner day), and only those\n//       move. With no such day left in KIT_MVK_FAR days, the last one lands on the first empty ordinary day: never lost, never on top of a meal.\n//     · away on a trip (TRIPMODE) is skipped by both, meal or no meal.\n//     · 📅 Move to a day… still lands on whatever day she picks. The meal that was there goes on to the next day like its own.\n//   \"No label\" tapped on a day makes it ordinary again. A guess that the meal is provided (\"potluck\") is skipped too.\nconst KIT_MVK_FAR=60;\nfunction kitMvKind(iso,slot){   // \"\" ordinary · a label's key · \"off\" (looks fed) · \"away\"\n  if(typeof tripDay===\"function\"&&(tripDay(iso)||{}).mode===\"away\") return \"away\";\n  return (typeof dayLabel===\"function\"&&dayLabel(iso,slot).k)||\"\";\n}\nfunction kitMvWant(iso,slot){ const k=kitMvKind(iso,slot); return k===\"off\"||k===\"away\"?\"\":k; }   // the kind of day a meal leaving this day looks for\nfunction kitMvNext(from,slot,want){   // the next day it can land on, from `from` on\n  let cur=from; for(let i=0;i<(want?KIT_MVK_FAR:730);i++,cur=kitIsoPlus(cur,1)) if(!_kitMvFixed(cur,slot)&&kitMvKind(cur,slot)===want) return cur;\n  if(want){ cur=from; for(let i=0;i<730;i++,cur=kitIsoPlus(cur,1)) if(!_kitMvFixed(cur,slot)&&!_kitMvGet(cur,slot)&&kitMvKind(cur,slot)===\"\") return cur; }\n  return \"\";\n}\nfunction kitMvKindWord(k,slot){ return k===\"away\"?\"away\":(typeof dayLabelSay===\"function\"?dayLabelSay(k,slot):k); }\nfunction kitMvStays(slot,c){   // the special days a slide went past → [{iso,to,k,name}], days away as one\n  const out=[], on={}; c.forEach(d=>{ on[d.iso]=1; }); const end=c[c.length-1].iso, want=kitMvWant(c[1].iso,slot);\n  for(let d=kitIsoPlus(c.to||c[0].iso,1);d<end;d=kitIsoPlus(d,1)){\n    if(on[d]||_kitMvFixed(d,slot)) continue; const k=kitMvKind(d,slot), name=_kitMvGet(d,slot)?_kitMvName(d,slot):\"\"; if(!k||k===want||(k!==\"away\"&&!name)) continue;\n    const l=out[out.length-1]; if(k===\"away\"&&l&&l.k===\"away\"&&kitIsoPlus(l.to,1)===d){ l.to=d; continue; } out.push({iso:d,to:d,k:k,name:k===\"away\"?\"\":name});\n  }\n  return out;\n}\nfunction kitMvStaysTxt(chains){   // for the move's own question\n  const sh=i=>gwParseDate(i).toLocaleDateString(\"en-US\",{weekday:\"short\",month:\"short\",day:\"numeric\"}), L=[];\n  chains.forEach(x=>{ if(!kitMvWant(x[1][1].iso,x[0])) kitMvStays(x[0],x[1]).forEach(o=>{ const t=o.k===\"away\"?sh(o.iso)+(o.to!==o.iso?\" to \"+sh(o.to):\"\")+\": away\":sh(o.iso)+\": \"+o.name+\" (\"+kitMvKindWord(o.k,x[0]).toLowerCase()+\")\"; if(L.indexOf(t)<0) L.push(t); }); });\n  return L.length?\"\\n\\nThese stay as they are:\\n\"+L.slice(0,5).map(t=>\"\\u2022 \"+t).join(\"\\n\")+(L.length>5?\"\\n\\u2022 and \"+(L.length-5)+\" more\":\"\"):\"\";\n}\nfunction kitMvGap(a,b){ return Math.round((gwParseDate(b)-gwParseDate(a))/864e5); }\n// A labeled day's own ➡: its next day like it can be weeks off (one co-op a month), so it says where, and a day of her choosing is right there.\nfunction kitMvSpecialAsk(iso,slot){   // → true when it asked\n  const k=kitMvWant(iso,slot); if(!k||typeof grPop!==\"function\"||typeof dayLabelMeta!==\"function\") return false; const c=kitMoveChain(iso,slot); if(!c) return false;\n  const to=c[1].iso, m=dayLabelMeta(k)||[\"\",\"\",\"\"], n=c.length-2, same=kitMvKind(to,slot)===k, far=kitMvGap(iso,to), nm=_kitMvName(iso,slot)||_kitMvWord(slot), lg=i=>gwParseDate(i).toLocaleDateString(\"en-US\",{weekday:\"long\",month:\"short\",day:\"numeric\"}), w=KIT_MOVE_NAMES[slot];\n  const ticks=far>2&&Object.keys(kitPrepDone[iso]||{}).some(q=>kitMvMids(c[0].val).some(id=>q.indexOf(id+\"_\")===0)), last=c[c.length-1].iso, sub='font-weight:600;font-size:12px;color:#64748b;display:block;margin-top:2px';\n  grPop('<div style=\"font-weight:800;font-size:15px\">➡ Move '+esc(nm)+'</div><div style=\"font-size:12.5px;color:#475569;margin-top:2px\">'+esc(gwParseDate(iso).toLocaleDateString(\"en-US\",{weekday:\"long\"}))+' is a '+esc(m[2].toLowerCase())+' day. The other days keep their '+esc(w[1])+'.</div>'\n    +(ticks?'<div style=\"font-size:12.5px;font-weight:700;color:#9a3412;margin-top:6px\">You already started getting this one ready, so pick a day soon.</div>':'')\n    +'<button onclick=\"grPopClose();kitMoveForward(\\''+iso+'\\',\\''+slot+'\\',null,true)\" style=\"'+GR_BTN+'text-align:left;padding:12px 14px;border:2.5px solid #1d4ed8;background:#fff;color:#1f2937\">'+(same?m[1]+' Next '+esc(m[2].toLowerCase())+' day':'📅 First open day')+' · '+esc(lg(to))\n      +'<span style=\"'+sub+'\">'+(far>1?far+' days later. ':'')+(!same?'No other '+esc(m[2].toLowerCase())+' day is coming up.':(n>0?n+' later '+esc(m[2].toLowerCase())+' '+esc(w[n===1?0:1])+' move'+(n===1?'s':'')+' on too, '+(n===1?'':'the last ')+'to '+esc(lg(last))+'.':'Nothing else moves.'))+'</span></button>'\n    +(kitMvOk(iso)?'<button onclick=\"kitMvToPick(\\''+iso+'\\',\\''+slot+'\\')\" style=\"'+GR_BTN+'text-align:left;padding:12px 14px;border:2.5px solid #0f766e;background:#f0fdfa;color:#0f766e\">📅 Pick the day…</button>':'')+_KIT_MV_CANCEL);\n  return true;\n}\nfunction kitMvMids(v){ return !v?[]:(v.parts&&typeof kitSlotsMids===\"function\")?kitSlotsMids(v):[v.mid].filter(Boolean); }\n// KITMVKIND_END\n",
  ""
 ],
 [
  "  if(typeof kitMvNext===\"function\"){   // KITMVKIND: each meal goes on to the next day like the one it is leaving; a day she picked takes it whatever its label\n    if(to) chain.to=to; for(let i=0,from=iso;i<730;i++){ const d=(!i&&to&&cur===to&&!_kitMvFixed(to,slot))?to:kitMvNext(cur,slot,kitMvWant(from,slot)); if(!d) return null; const v=_kitMvGet(d,slot); chain.push({iso:d,val:v}); if(!v) return chain; from=d; cur=kitIsoPlus(d,1); }\n    return null;\n  }\n",
  ""
 ],
 [
  "function kitMoveForward(iso,slot,to,sure){   // MEAL_MOVE_TO: kitMoveTo passes `to` · sure = the sheet already asked (KITMVKIND)",
  "function kitMoveForward(iso,slot,to){   // MEAL_MOVE_TO: kitMoveTo passes `to`"
 ],
 [
  "  if(!to&&!sure&&slot!==\"all\"&&typeof kitMvSpecialAsk===\"function\"&&kitMvSpecialAsk(iso,slot)) return;\n",
  ""
 ],
 [
  "  if(typeof kitMvStaysTxt===\"function\") msg+=kitMvStaysTxt(chains);   // KITMVKIND: the special days it goes past\n",
  ""
 ],
 [
  "  if(!sure&&!confirm(msg)) return;",
  "  if(!confirm(msg)) return;"
 ],
 [
  "      for(let i=0;i<c.length-1;i++){ if(typeof kitMvGap===\"function\"&&kitMvGap(c[i].iso,c[i+1].iso)>3) continue;   // KITMVKIND: weeks later the thawing and chopping are to do again\n        Object.keys(lifted[i]).forEach(k=>{",
  "      for(let i=0;i<c.length-1;i++){ Object.keys(lifted[i]).forEach(k=>{"
 ],
 [
  "  let h='<div style=\"font-weight:800;font-size:15px\">➡ Didn’t eat it — push a day</div><div style=\"font-size:12px;color:#64748b;margin-top:2px\">Which one? It moves to the next day and every later one slides too, in the same order. Days labeled crock pot, quick and so on keep their own.</div>';",
  "  let h='<div style=\"font-weight:800;font-size:15px\">➡ Didn’t eat it — push a day</div><div style=\"font-size:12px;color:#64748b;margin-top:2px\">Which one? It moves to the next day and every later one slides a day too — the order stays the same.</div>';"
 ],
 [
  "    h='<div style=\"font-weight:800;font-size:15px\">📅 Move '+esc(nm)+' to…</div><div style=\"font-size:12px;color:#64748b;margin:2px 0 4px\">What was on that day and after slides on. The days before it stay the same, and so do labeled days.</div>';",
  "    h='<div style=\"font-weight:800;font-size:15px\">📅 Move '+esc(nm)+' to…</div><div style=\"font-size:12px;color:#64748b;margin:2px 0 4px\">That day and everything after it slide a day; the days before it stay the same.</div>';"
 ],
 [
  "      const what=fx?(p.eaten?'✓ eaten — skipped over':((slot===\"d\"&&p.skipped)?'✗ didn’t happen — skipped over':(typeof kitNoMeal===\"function\"&&kitNoMeal(d,slot))?'no meal needed — skipped over':'🍽 eating out — skipped over'))   // MEAL_EATEN_HOP: an eaten day reads ✓ eaten for every slot",
  "      const what=fx?(p.eaten?'✓ eaten — skipped over':((slot===\"d\"&&p.skipped)?'✗ didn’t happen — skipped over':(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,slot))?'no meal needed — skipped over':'🍽 eating out — skipped over'))   // MEAL_EATEN_HOP: an eaten day reads ✓ eaten for every slot"
 ],
 [
  "        +'<span style=\"flex:0 0 74px\">'+dl+'</span><span style=\"flex:1;font-weight:600;color:'+(what&&!fx?'#1f2937':'#9ca3af')+'\">'+(what||'— empty')+(!fx&&slot!==\"all\"&&typeof kitMvKind===\"function\"&&kitMvKind(d,slot)?'<span style=\"display:block;font-size:11px;font-weight:800;color:#92400e\">'+esc(kitMvKindWord(kitMvKind(d,slot),slot))+'</span>':'')+'</span></button>';   // KITMVKIND: the day's label, before she picks it",
  "        +'<span style=\"flex:0 0 74px\">'+dl+'</span><span style=\"flex:1;font-weight:600;color:'+(what&&!fx?'#1f2937':'#9ca3af')+'\">'+(what||'— empty')+'</span></button>';"
 ],
 [
  "  const slide=(s,c)=>c.length>2?(sh(c[1].iso)+\"'s \"+KIT_MOVE_NAMES[s][0]+(typeof kitMvKind===\"function\"?\" goes to \"+sh(c[2].iso)+(c.length>3?\", and \"+(c.length-3)+\" more after it \"+(c.length===4?\"slides\":\"slide\")+\" on.\":\".\"):\" and everything after slide a day.\")):\"Nothing else moves.\";",
  "  const slide=(s,c)=>c.length>2?(sh(c[1].iso)+\"'s \"+KIT_MOVE_NAMES[s][0]+\" and everything after slide a day.\"):\"Nothing else moves.\";"
 ]
];
function out(s) {
  if (s.indexOf("// KITMVKIND_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("move_kind_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2027-01-03a" };
