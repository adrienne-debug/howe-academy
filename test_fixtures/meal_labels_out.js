/*
 * test_fixtures/meal_labels_out.js — 🏷 MEALLABELS (meal labels in the editor and on one page, 2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "  const atU=(typeof mealAtUsed===\"function\")?mealAtUsed():null;   // MEALLABELS\n  Object.keys(kitMeals||{}).forEach(id=>{ const m=kitMeals[id]; if(!m||!m.name||used[id]) return; if(atU&&!mealAt(id,atU).d) return;\n",
  "  Object.keys(kitMeals||{}).forEach(id=>{ const m=kitMeals[id]; if(!m||!m.name||used[id]) return;\n"
 ],
 [
  "      if(!sortedMids.length) h+='<span style=\"font-size:12px;color:var(--muted)\">No meals in the library yet — add one below.</span>';\n      if(atU) h+=mealAtMoreHTML(\"week\",\"d\",atHid);   // MEALLABELS\n",
  "      if(!sortedMids.length) h+='<span style=\"font-size:12px;color:var(--muted)\">No meals in the library yet — add one below.</span>';\n"
 ],
 [
  "      const atU=(typeof mealAtUsed===\"function\")?mealAtUsed():null; let atHid=0;   // MEALLABELS: the dinners; the rest one tap away\n      sortedMids.forEach(mid=>{\n        const m=kitMeals[mid];\n        const on=!!(pl&&pl.mid===mid);\n        if(!on&&atU&&mealAtAll!==\"week\"&&!mealAt(mid,atU).d){ atHid++; return; }\n",
  "      sortedMids.forEach(mid=>{\n        const m=kitMeals[mid];\n        const on=!!(pl&&pl.mid===mid);\n"
 ],
 [
  "r.style.display=kitRotPickMatch(kitMeals[r.getAttribute('data-rotpick')]||{},q)&&(q||!r.getAttribute('data-off'))?\"\":\"none\"; }); }   // MEALLABELS: a search finds every recipe",
  "r.style.display=kitRotPickMatch(kitMeals[r.getAttribute('data-rotpick')]||{},q)?\"\":\"none\"; }); }"
 ],
 [
  "?'Nothing with that tag — ':'Nothing in the library yet — ')+'type it instead.</span>';\n  if(atK) h+=mealAtMoreHTML(\"pick\",atK,atHid);   // MEALLABELS\n",
  "?'Nothing with that tag — ':'Nothing in the library yet — ')+'type it instead.</span>';\n"
 ],
 [
  "    h+='<span data-rotpick=\"'+k+'\"'+(off?' data-off=\"1\"':'')+' onclick=\"kitRotPickGo(\\''+k+'\\')\" style=\"display:'+(kitRotPickMatch(m,q)&&(q||!off)?",
  "    h+='<span data-rotpick=\"'+k+'\" onclick=\"kitRotPickGo(\\''+k+'\\')\" style=\"display:'+(kitRotPickMatch(m,q)?"
 ],
 [
  "    const on=kitRotNorm(m.name)===kitRotNorm(cur), off=!atAll&&!on&&!mealAt(k,atU)[atK]; if(off) atHid++;\n",
  "    const on=kitRotNorm(m.name)===kitRotNorm(cur);\n"
 ],
 [
  "  let shown=0; const atK=(typeof mealAtKey===\"function\")?mealAtKey(P.slot):\"\", atU=atK?mealAtUsed():null, atAll=!atK||mealAtAll===\"pick\"; let atHid=0;   // MEALLABELS: this meal's recipes first\n  mids.forEach(k=>{ const m=kitMeals[k]||{};",
  "  let shown=0;\n  mids.forEach(k=>{ const m=kitMeals[k]||{};"
 ],
 [
  "    +(typeof kitPaceCardHTML===\"function\"?kitPaceCardHTML(mid):'')   // KITPACE: how much work, and the day it suits\n    +(typeof mealAtCardHTML===\"function\"?mealAtCardHTML(mid):'')   // MEALLABELS: breakfast, lunch, dinner, snack\n",
  "    +(typeof kitPaceCardHTML===\"function\"?kitPaceCardHTML(mid):'')   // KITPACE: how much work, and the day it suits\n"
 ],
 [
  "  if(typeof mealLabelOpen!==\"undefined\"&&mealLabelOpen&&kitEatGate()) h+=mealLabelListHTML(sortedMids);   // MEALLABELS: the same rows, as labels to tap\n  else if(kitLibGrouped!==null) h+=kitLibGrouped; else sortedMids",
  "  if(kitLibGrouped!==null) h+=kitLibGrouped; else sortedMids"
 ],
 [
  "  if(typeof mealLabelBtnHTML===\"function\") h+=mealLabelBtnHTML();   // MEALLABELS\n  if(typeof kitPaceChipsHTML===\"function\"&&!(typeof mealLabelOpen!==\"undefined\"&&mealLabelOpen)) h+=kitPaceChipsHTML(\"lib\");   // KITPACE\n",
  "  if(typeof kitPaceChipsHTML===\"function\") h+=kitPaceChipsHTML(\"lib\");   // KITPACE\n"
 ],
 [
  ".update(Object.assign(kitKeepUp(m,KIT_EDIT_FIELDS),(typeof mealLabelEditUp===\"function\")?mealLabelEditUp(lab,lat):{}));   // MEALLABELS: only the labels she tapped\n    else db.ref('kitchen/meals/'+id).set(m);",
  ".update(kitKeepUp(m,KIT_EDIT_FIELDS));\n    else db.ref('kitchen/meals/'+id).set(m);"
 ],
 [
  "  const prev=kitMeals[id];\n  const lab=(typeof mealLabelEditDiff===\"function\")?mealLabelEditDiff(prev,d):{}; if(Object.keys(lab).length) m.pace=Object.assign({},(prev||{}).pace,lab);   // MEALLABELS\n  const lat=(typeof mealLabelEditDiff===\"function\")?mealLabelEditDiff(prev,d,\"at\",MEAL_AT):{}; if(Object.keys(lat).length) m.at=Object.assign({},(prev||{}).at,lat);\n  kitMeals[id]=kitKeepRec(prev,m,KIT_EDIT_FIELDS);   // KITKEEPREC",
  "  const prev=kitMeals[id];\n  kitMeals[id]=kitKeepRec(prev,m,KIT_EDIT_FIELDS);   // KITKEEPREC"
 ],
 [
  "yield:m.yield||\"\",tags:Array.isArray(m.tags)?m.tags.slice():[],pace:Object.assign({},m.pace),at:Object.assign({},m.at)};   // pace, at: MEALLABELS\n",
  "yield:m.yield||\"\",tags:Array.isArray(m.tags)?m.tags.slice():[]};\n"
 ],
 [
  "+esc(d.steps||\"\")+'</textarea>'\n    +(typeof mealLabelEditHTML===\"function\"?mealLabelEditHTML():'')   // MEALLABELS: what kind of day it is good for\n    +'<div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:9px 0 4px\">⏲ Prep timers",
  "+esc(d.steps||\"\")+'</textarea>'\n    +'<div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:9px 0 4px\">⏲ Prep timers"
 ],
 [
  "<textarea id=\"kit-steps\" onchange=\"mealLabelEditRe()\" rows=\"5\" ",
  "<textarea id=\"kit-steps\" rows=\"5\" "
 ],
 [
  "<textarea id=\"kit-ing\" onchange=\"mealLabelEditRe()\" rows=\"5\" ",
  "<textarea id=\"kit-ing\" rows=\"5\" "
 ],
 [
  "placeholder=\"Meal (Taco night…)\" onchange=\"mealLabelEditRe()\" style=\"flex:1;",
  "placeholder=\"Meal (Taco night…)\" style=\"flex:1;"
 ],
 [
  "r.style.display=kitLibMatch(m)?\"flex\":\"none\"; }); }   // flex: \"\" dropped the row's layout after a search (found with MEALLABELS)",
  "r.style.display=kitLibMatch(m)?\"\":\"none\"; }); }"
 ],
 [
  "// KITPACE_END\n// MEALLABELS_START — one set of labels for meals, days and events (her words 2026-12-27: \"a mom can label days as needing a crock pot or quick\n//   meal or on the road meal or packed meal and labeling my meals and also when events are added add that flag and when recipes are added add\n//   that to put in\"). This block is the meals' part: two more labels, 🚗 On the road (eaten by hand, no plate) and 🍱 Packed (fine cold or in a\n//   thermos), guessed from the recipe's NAME; the labels asked for in the recipe editor, already lit from the steps; and one page, \"Label my\n//   meals\", where every recipe shows its labels and she taps only the wrong ones. Saved where KITPACE saves (kitchen/meals/{id}/pace/{label}),\n//   only when she taps, and her tap always wins. Nothing here is asked twice and no label is always fine.\nfunction mealLabelByName(m){   // pure: the name → {road, pack}. A side or a drink is never a packed dinner.\n  const n=String((m&&m.name)||\"\").toLowerCase(), tg=(m&&m.tags)||[]; if(tg.indexOf(\"side\")>=0||tg.indexOf(\"juice\")>=0) return {road:false,pack:false};\n  const plate=/\\b(bowls?|casseroles?|skillet|bake|baked|soup|salad|lasagna|sloppy|smothered|enchiladas?)\\b/.test(n);\n  const hand=/\\b(wraps?|burritos?|sandwich(es)?|quesadillas?|sliders?|subs?|hoagies?|pinwheels?|skewers?|hand pies?|corn ?dogs?|hot ?dogs?|muffins?|nuggets|tenders|empanadas?|calzones?|egg rolls?|roll-?ups?|pigs in a blanket|bento)\\b/.test(n);\n  const cold=/\\b(wraps?|sandwich(es)?|subs?|hoagies?|pinwheels?|muffins?|roll-?ups?|bento|snack box(es)?|lunch box(es)?)\\b/.test(n)&&!plate, jar=/\\b(soup|chili|stew|chowder|(pasta|chicken|tuna|egg|cobb|greek|taco|ham|caesar) salad)\\b/.test(n)&&!/\\bchili (mac|dogs?|fries|powder)\\b|casserole|\\bbake\\b/.test(n);\n  return {road:hand&&!plate,pack:cold||jar};\n}\nfunction mealLabelsOf(m){ const p=kitPace(m); return p?KIT_PACE_DAY.filter(d=>p[d[0]]).map(d=>d[0]):[]; }   // the labels on a meal, hers or guessed\n// ── which meal it is for (her words the same evening: \"Does it have an option to pick breakfast, lunch, and dinner and snack as well?\") ──\n//   Guessed from the name, and from the meals it has been planned at; a tap saves kitchen/meals/{id}/at/{b|l|d|s} and wins from then on.\n//   A picker opened on a breakfast, lunch, dinner or snack shows the recipes for that meal, with \"All recipes\" one tap away, and a search\n//   still finds everything. Fill my week plans dinners, so it draws from the dinner ones.\nconst MEAL_AT=[[\"b\",\"🌅\",\"Breakfast\"],[\"l\",\"☀️\",\"Lunch\"],[\"d\",\"🍽\",\"Dinner\"],[\"s\",\"🍎\",\"Snack\"]];\nfunction mealAtGuess(m){   // pure\n  const n=String((m&&m.name)||\"\").toLowerCase(), tg=(m&&m.tags)||[], juice=tg.indexOf(\"juice\")>=0, side=tg.indexOf(\"side\")>=0, by=mealLabelByName(m);\n  const o={b:/\\b(breakfast|brunch|pancakes?|waffles?|french toast|oatmeal|oats|granola|cereal|scones?|bagels?|omelets?|omelettes?|frittata|quiche|scrambled|cinnamon rolls?|parfaits?|smoothies?|muffins?|donuts?|doughnuts?|hash browns?|biscuits and gravy|eggs? (bake|muffins?|bites))\\b/.test(n),\n    s:/\\b(snacks?|cookies?|brownies?|blondies|(granola|protein|snack|lemon|breakfast) bars?|(energy|protein|oat) (balls|bites)|popcorn(?! (chicken|shrimp))|trail mix|dip|hummus|guacamole|smoothies?|muffins?|crackers|fruit salad|cakes?|cupcakes?|pies?|pudding|fudge|popsicles?|ice cream|donuts?|doughnuts?|chex mix|puppy chow)\\b/.test(n)&&!/\\b(pot|shepherd'?s|cottage|chicken|taco|tamale|frito) pies?\\b|crab cakes?|pancakes?/.test(n)};\n  if(juice){ o.b=true; o.s=true; }\n  o.l=!juice&&!side&&(by.pack||by.road||/\\b(lunch|grilled cheese|nuggets|soup|quesadillas?|mac (and|&|n) cheese|toasties?|salad)\\b/.test(n))&&!(o.b||o.s);\n  o.d=!juice&&!side&&(/\\b(dinner|supper|breakfast for dinner|brinner)\\b/.test(n)||!(o.b||o.s||/\\b(lunch|bento)\\b/.test(n)));\n  return o;\n}\nfunction mealAtUsed(){   // the plan → {id:{b,l,d,s}}: the meals each recipe has been planned at\n  const U={}, at=(id,k)=>{ if(id) (U[id]=U[id]||{})[k]=1; };\n  Object.keys(kitPlan||{}).forEach(iso=>{ const p=kitPlan[iso]||{}; at(p.mid,\"d\"); [\"b\",\"l\",\"s\"].forEach(k=>{ const v=p[k]; if(!v) return; at(v.mid,k); if(v.parts&&v.parts.main) at(v.parts.main.mid,k); }); });\n  return U;\n}\nfunction mealAt(id,used,m){   // → {b,l,d,s}; pass mealAtUsed() when asking about many\n  m=m||(kitMeals||{})[id]; const g=mealAtGuess(m), u=(used||mealAtUsed())[id], own=(m&&m.at&&typeof m.at===\"object\")?m.at:{}, o={};\n  const only=!!u&&!u.d&&!Object.keys(own).length;   // planned, and never as a dinner: that is what it is\n  MEAL_AT.forEach(x=>{ const k=x[0]; o[k]=typeof own[k]===\"boolean\"?own[k]:(only?!!(u[k]||(g[k]&&k!==\"d\")):!!(g[k]||(u&&u[k]))); }); return o;\n}\nfunction mealAtSay(o){ const t=MEAL_AT.filter(x=>o[x[0]]).map(x=>x[2]); return t.length?t.map((w,i)=>i?w.toLowerCase():w).join(\", \"):\"No meal picked\"; }\nfunction mealAtSet(mid,k){\n  const m=(kitMeals||{})[mid]; if(!m||!kitEatGate()||!MEAL_AT.some(x=>x[0]===k)) return; const v=!mealAt(mid)[k]; m.at=Object.assign({},m.at); m.at[k]=v; try{ kitMealsLSSave(); }catch(e){}\n  if(typeof db!=='undefined'&&db&&!(typeof _dryRun===\"function\"&&_dryRun())) db.ref('kitchen/meals/'+mid+'/at/'+k).set(v);\n}\nlet mealAtAll=\"\";   // the picker showing every recipe: its key, this screen only\nfunction mealAtKey(slot){ return /^[bdls]$/.test(String(slot||\"\"))?String(slot):\"\"; }\nfunction mealAtMoreHTML(key,slot,hidden){   // under a picker: what is hidden, one tap away\n  if(!hidden&&mealAtAll!==key) return ''; const w=(MEAL_AT.find(x=>x[0]===slot)||[\"\",\"\",\"Dinner\"])[2].toLowerCase(), all=mealAtAll===key;\n  return '<span data-mealat=\"'+(all?'all':slot)+'\" onclick=\"mealAtAll='+(all?\"''\":\"'\"+key+\"'\")+';_kitRefresh()\" role=\"button\" style=\"cursor:pointer;font-size:12px;font-weight:800;padding:5px 11px;border-radius:12px;border:1.5px dashed #B45309;color:#92400e;background:#fff\">'+(all?'Only '+w+' recipes':'All recipes · '+hidden+' more')+'</span>';\n}\nfunction mealAtChips(o,click){ return MEAL_AT.map(x=>'<button type=\"button\" data-at=\"'+x[0]+'\" onclick=\"'+click(x[0])+'\" aria-pressed=\"'+!!o[x[0]]+'\" style=\"min-height:36px;padding:6px 12px;border-radius:999px;border:1.5px solid '+(o[x[0]]?'#2B7A78;background:#2B7A78;color:#fff':'#cbd5e1;background:#fff;color:#475569')+';font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">'+x[1]+' '+x[2]+'</button>').join(''); }\nfunction mealAtCardHTML(mid){   // on the recipe\n  const can=typeof kitEatGate===\"function\"&&kitEatGate(), o=mealAt(mid); if(!kitMeals[mid]) return '';\n  return '<div id=\"kit-at\" style=\"margin-bottom:10px\"><div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:2px 0 5px\">Which meal</div>'+(can?'<div style=\"display:flex;gap:5px;flex-wrap:wrap\">'+mealAtChips(o,k=>\"mealAtSet('\"+mid+\"','\"+k+\"');_kitRefresh()\")+'</div>':'<div style=\"font-size:13px\">'+mealAtSay(o)+'</div>')+'</div>';\n}\n// ── in the recipe editor: asked once, already lit from what she typed ──\nfunction mealLabelEditMeal(){ const d=kitEditDraft||{}; return {name:d.name,ing:d.ing,steps:d.steps,tags:d.tags,pace:d.pace,at:d.at}; }\nfunction mealLabelEditAt(){ return mealAt(kitEditId&&kitEditId!==\"new\"?kitEditId:\"\",null,mealLabelEditMeal()); }\nfunction mealLabelEditInner(){\n  const p=kitPace(mealLabelEditMeal())||{}, any=KIT_PACE_DAY.some(d=>p[d[0]]);\n  return '<div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:9px 0 4px\">🏷 Good for</div><div style=\"display:flex;gap:5px;flex-wrap:wrap\">'\n    +KIT_PACE_DAY.map(d=>'<button type=\"button\" data-label=\"'+d[0]+'\" onclick=\"mealLabelEditTap(\\''+d[0]+'\\')\" aria-pressed=\"'+!!p[d[0]]+'\" style=\"min-height:36px;padding:6px 12px;border-radius:999px;border:1.5px solid '+(p[d[0]]?'#B45309;background:#B45309;color:#fff':'#fed7aa;background:#fff;color:#92400e')+';font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">'+d[1]+' '+esc(d[2])+'</button>').join('')+'</div>'\n    +'<div style=\"font-size:11px;color:var(--muted);margin-top:5px\">'+(any?'Picked from what you wrote. Tap to change it.':'Tap what fits, or leave it. No label is fine.')+'</div>'\n    +'<div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:9px 0 4px\">Which meal</div><div style=\"display:flex;gap:5px;flex-wrap:wrap\">'+mealAtChips(mealLabelEditAt(),k=>\"mealAtEditTap('\"+k+\"')\")+'</div>';\n}\nfunction mealLabelEditHTML(){ return '<div id=\"kit-label-ed\">'+mealLabelEditInner()+'</div>'; }\nfunction mealLabelEditRe(){ _kitStash(); const el=document.getElementById('kit-label-ed'); if(el) el.innerHTML=mealLabelEditInner(); }   // only this strip, so her typing stays put\nfunction mealLabelEditTap(k){ _kitStash(); const d=kitEditDraft=kitEditDraft||{}, p=kitPace(mealLabelEditMeal())||{}; d.pace=Object.assign({},d.pace); d.pace[k]=!p[k]; const el=document.getElementById('kit-label-ed'); if(el) el.innerHTML=mealLabelEditInner(); }\nfunction mealAtEditTap(k){ _kitStash(); const d=kitEditDraft=kitEditDraft||{}, o=mealLabelEditAt(); d.at=Object.assign({},d.at); d.at[k]=!o[k]; const el=document.getElementById('kit-label-ed'); if(el) el.innerHTML=mealLabelEditInner(); }\nfunction mealLabelEditDiff(prev,d,what,list){ what=what||\"pace\"; const a=(prev&&prev[what])||{}, b=(d&&d[what])||{}, o={}; (list||KIT_PACE_DAY).forEach(x=>{ if(typeof b[x[0]]===\"boolean\"&&b[x[0]]!==a[x[0]]) o[x[0]]=b[x[0]]; }); return o; }   // pure: only what she tapped\nfunction mealLabelEditUp(o,at){ const u={}; Object.keys(o||{}).forEach(k=>{ u[\"pace/\"+k]=o[k]; }); Object.keys(at||{}).forEach(k=>{ u[\"at/\"+k]=at[k]; }); return u; }   // pure: one targeted path each\n// ── Label my meals: every recipe on one page ──\nlet mealLabelOpen=false, mealLabelNone=null, mealLabelAtOn=\"\";   // this screen only; the no-label ones are listed first, and stay put while she taps\nfunction mealLabelToggle(on){ mealLabelOpen=!!on; mealLabelNone=on?Object.keys(kitMeals||{}).filter(id=>kitMeals[id]&&!mealLabelsOf(kitMeals[id]).length):null; if(on) kitPaceF=\"\"; if(typeof _kitRefresh===\"function\") _kitRefresh(); }\nfunction mealLabelBtnHTML(){\n  if(typeof kitEatGate!==\"function\"||!kitEatGate()||Object.keys(kitMeals||{}).length<4) return '';\n  return '<button onclick=\"mealLabelToggle('+!mealLabelOpen+')\" style=\"min-height:36px;margin:0 0 8px;padding:6px 14px;border-radius:999px;border:1.5px solid #B45309;background:'+(mealLabelOpen?'#B45309;color:#fff':'#fff;color:#92400e')+';font-size:12px;font-weight:800;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">'+(mealLabelOpen?'✓ Done labeling':'🏷 Label my meals')+'</button>';\n}\nfunction mealLabelRowInner(mid,used){\n  const m=kitMeals[mid]||{}, p=kitPace(m)||{};\n  return '<span style=\"flex:1 1 130px;min-width:0;font-size:13px;font-weight:700\">'+(m.emoji?esc(m.emoji)+' ':'')+esc(m.name||'')+'<button onclick=\"mealLabelAtOpen(\\''+mid+'\\')\" aria-expanded=\"'+(mealLabelAtOn===mid)+'\" style=\"display:block;min-height:30px;padding:2px 0;border:none;background:none;color:#2B7A78;font-size:11.5px;font-weight:700;text-align:left;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">'+mealAtSay(mealAt(mid,used))+' '+(mealLabelAtOn===mid?'▴':'▾')+'</button></span><span style=\"display:flex;gap:4px;flex:none\">'\n    +KIT_PACE_DAY.map(d=>'<button data-label=\"'+d[0]+'\" onclick=\"mealLabelTap(\\''+mid+'\\',\\''+d[0]+'\\')\" aria-pressed=\"'+!!p[d[0]]+'\" aria-label=\"'+esc(d[2])+'\" title=\"'+esc(d[2])+'\" style=\"width:36px;height:36px;padding:0;border-radius:10px;border:1.5px solid '+(p[d[0]]?'#B45309;background:#fde68a':'#e8e4de;background:#fff;opacity:.45')+';font-size:17px;line-height:1;cursor:pointer\">'+d[1]+'</button>').join('')+'</span>'\n    +(mealLabelAtOn===mid?'<div style=\"flex-basis:100%;display:flex;gap:5px;flex-wrap:wrap\">'+mealAtChips(mealAt(mid,used),k=>\"mealAtSet('\"+mid+\"','\"+k+\"');mealLabelRowRe('\"+mid+\"')\")+'</div>':'');\n}\nfunction mealLabelRowRe(mid){ const el=mid&&document.getElementById('meal-label-'+mid); if(el) el.innerHTML=mealLabelRowInner(mid); }\nfunction mealLabelAtOpen(mid){ const was=mealLabelAtOn; mealLabelAtOn=was===mid?\"\":mid; if(was&&was!==mid) mealLabelRowRe(was); mealLabelRowRe(mid); }\nfunction mealLabelTap(mid,k){ kitPaceSet(mid,k,undefined,true); mealLabelRowRe(mid); }\nfunction mealLabelListHTML(mids){\n  const used=mealAtUsed(), row=mid=>'<div id=\"meal-label-'+mid+'\" data-kit-mid=\"'+mid+'\" style=\"display:'+(kitLibMatch(kitMeals[mid])?'flex':'none')+';align-items:center;gap:8px;flex-wrap:wrap;padding:7px 10px;background:#f8f7f4;border:1.5px solid #e8e4de;border-radius:9px;margin-bottom:6px\">'+mealLabelRowInner(mid,used)+'</div>';\n  const head=t=>'<div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:10px 0 5px\">'+t+'</div>';\n  const none=mids.filter(id=>(mealLabelNone||[]).indexOf(id)>=0), rest=mids.filter(id=>none.indexOf(id)<0);\n  return '<div style=\"position:sticky;top:0;z-index:2;background:#fff;padding:6px 0;font-size:12px;font-weight:700;color:#92400e;display:flex;gap:4px 12px;flex-wrap:wrap\">'+KIT_PACE_DAY.map(d=>'<span style=\"white-space:nowrap\">'+d[1]+' '+esc(d[2])+'</span>').join('')+'</div>'\n    +'<div style=\"font-size:12px;color:var(--muted);margin-bottom:2px\">The lit ones come from your recipes. Tap only what is wrong. Each tap is saved.</div>'\n    +(none.length?head('No label yet · '+none.length)+none.map(row).join(''):'')+(rest.length?(none.length?head('Labeled · '+rest.length):'')+rest.map(row).join(''):'');\n}\n// MEALLABELS_END\n",
  "// KITPACE_END\n"
 ],
 [
  ".set(val);\n  if(!quiet) _kitRefresh();\n}\nfunction kitPaceClear(mid){",
  ".set(val);\n  _kitRefresh();\n}\nfunction kitPaceClear(mid){"
 ],
 [
  "function kitPaceSet(mid,k,v,quiet){   // quiet: the Label my meals page redraws its own row",
  "function kitPaceSet(mid,k,v){"
 ],
 [
  ",\"kitPaceSet('\"+mid+\"','lv','\"+l[0]+\"')\")).join('')+'</div><div style=\"font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:9px 0 5px\">Good for</div><div style=\"display:flex;gap:5px;flex-wrap:wrap\">'\n",
  ",\"kitPaceSet('\"+mid+\"','lv','\"+l[0]+\"')\")).join('')+'</div><div style=\"display:flex;gap:5px;flex-wrap:wrap;margin-top:6px\">'\n"
 ],
 [
  "(p.own?\"\":(p.hands?\"Worked out from the steps\":\"Worked out from the recipe\")+",
  "(p.own?\"\":\"Worked out from the steps\"+"
 ],
 [
  "const o=Object.assign({lv:\"\",hands:0,total:0,quick:false,out:false,ahead:false,road:false,pack:false},g||{},{own:true});",
  "const o=Object.assign({lv:\"\",hands:0,total:0,quick:false,out:false,ahead:false},g||{},{own:true});"
 ],
 [
  "!/\\bovernight\\b/.test(all),out:out,ahead:ahead,road:by.road,pack:by.pack};\n}\n",
  "!/\\bovernight\\b/.test(all),out:out,ahead:ahead};\n}\n"
 ],
 [
  "  const by=mealLabelByName(m), known=mins.length||out; if(!known&&!ahead&&!by.road&&!by.pack) return null;   // MEALLABELS\n",
  "  const known=mins.length||out; if(!known&&!ahead) return null;\n"
 ],
 [
  "const KIT_PACE_DAY=[[\"out\",\"🍲\",\"Crock pot\"],[\"quick\",\"⚡\",\"Quick\"],[\"ahead\",\"🥡\",\"Make ahead\"],[\"road\",\"🚗\",\"On the road\"],[\"pack\",\"🍱\",\"Packed\"]];   // MEALLABELS: the one set of labels, for meals, days and events alike",
  "const KIT_PACE_DAY=[[\"quick\",\"⚡\",\"Quick\"],[\"out\",\"🍲\",\"Cooks while you're out\"],[\"ahead\",\"🥡\",\"Make ahead\"]];"
 ]
];
function out(s) {
  if (s.indexOf("// MEALLABELS_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("meal_labels_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-31a" };
