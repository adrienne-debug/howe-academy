/*
 * test_fixtures/cookbook_out.js — COOKBOOK, KITDAYPREP and CROCKNIGHT (the kitchen's new look and its reminder fixes, 2026-12-28) taken out of
 * index.html, for the control tests that rebuild "the app before" from the tree itself. A tree without it is returned as it is; a change no
 * longer found once throws.
 *   require("./test_fixtures/cookbook_out.js").out(indexSrc)
 */
"use strict";
const BLOCKS = [
 [
  "/* COOKBOOK_CSS_START — the kitchen's look (her pick 2026-12-28: \"cookbook\"). Every rule sits under .ckb, so nothing outside the kitchen changes. */\n",
  "/* COOKBOOK_CSS_END */\n",
  ""
 ],
 [
  "// KITDAYPREP_START — breakfast, lunch and snack recipes remind too, not only dinner (found on her meals look-over 2026-12-28: \"Can you do\n",
  "// KITDAYPREP_END\nfunction kitPrepSteps(iso,only){\n  if(typeof kitDayPrepSteps===\"function\") return kitDayPrepSteps(iso,only);   // KITDAYPREP: every meal of the day; only=\"d\" → dinner's own\n",
  "function kitPrepSteps(iso){\n"
 ],
 [
  "// COOKBOOK_START — the kitchen as a cookbook (her words 2026-12-28: \"is there a way that we can make it look, I guess, still super organized, but\n",
  "// COOKBOOK_END\n\n",
  ""
 ]
];   // [first line, last line, what stood there]
const IX = [
 [
  "    if(m!=null&&m<=nowMin&&!(typeof kitPrepPast===\"function\"&&kitPrepPast(s,m,nowMin))) out.push(s);   // KITDAYPREP: a missed breakfast or lunch step goes once that meal is over\n",
  "    if(m!=null&&m<=nowMin) out.push(s);\n"
 ],
 [
  "<link href=\"https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,wght@0,500;0,600;0,700;1,600&family=Nunito:wght@400;600;700;800;900&family=Quicksand:wght@400;500;600;700&display=swap\" rel=\"stylesheet\"/>\n",
  "<link href=\"https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,wght@0,600;0,700;1,600&family=Nunito:wght@400;600;700;800;900&family=Quicksand:wght@400;500;600;700&display=swap\" rel=\"stylesheet\"/>\n"
 ],
 [
  "  try{ kitPrepSteps(kitIsoPlus(today,1)).forEach(function(s){ if(s.when===\"nb\") out.push({s:s,at:s.nbAt||KIT_NB_HOUR*60}); }); }catch(e){}\n",
  "  try{ kitPrepSteps(kitIsoPlus(today,1)).forEach(function(s){ if(s.when===\"nb\") out.push({s:s,at:KIT_NB_HOUR*60}); }); }catch(e){}\n"
 ],
 [
  "    const s=x.s, nb=s.when===\"nb\", lbl='<b>'+esc(s.label)+'</b> <span style=\"color:#6b6560\">· '+esc(s.mealName)+(typeof kitSlotTail===\"function\"?kitSlotTail(s):\"\")+(nb?' (tomorrow)':'')+'</span>';\n",
  "    const s=x.s, nb=s.when===\"nb\", lbl='<b>'+esc(s.label)+'</b> <span style=\"color:#6b6560\">· '+esc(s.mealName)+(nb?' (tomorrow)':'')+'</span>';\n"
 ],
 [
  "  if(typeof ckbDinnerCard===\"function\") return ckbDinnerCard(iso);   // COOKBOOK\n",
  ""
 ],
 [
  "    const dSteps=kitPrepSteps(iso,'d');   // KITDAYPREP: dinner's own on the dinner card\n",
  "    const dSteps=kitPrepSteps(iso);\n"
 ],
 [
  "    const nbBy=nbs.reduce((a,s)=>{ if(a.indexOf(s.mid)<0) a.push(s.mid); return a; },[]);\n    if(nbs.length&&nbs.some(s=>s.slot&&s.slot!==\"d\")){   // KITDAYPREP: a lunch or breakfast has a step tonight too → each meal by name\n      h+='<div style=\"padding:0 14px 12px;font-size:12px;color:#6b6560\">🌙 Tonight for tomorrow: '+nbBy.map(m=>{ const L=nbs.filter(s=>s.mid===m); return esc(L[0].mealName+kitSlotTail(L[0]))+': '+L.map(s=>esc(s.label)).join(', '); }).join(' · ')+'</div>';\n    } else if(nbs.length){\n",
  "    if(nbs.length){\n"
 ],
 [
  "      if(typeof ckbDress===\"function\") h+='<div class=\"ckb ckb-card\" style=\"padding:12px 18px\"><div class=\"ckb-eb q\" style=\"margin-bottom:2px\">Use soon</div>'+soon.map(esc).join(\", \")+'</div>';   // COOKBOOK\n      else h+='<div style=\"background:linear-gradient(135deg,#f0fdf4,#fff);border:1.5px solid #16a34a;border-radius:12px;padding:10px 14px;font-size:13px\"><b style=\"color:#166534\">🥬 Use soon:</b> '+soon.map(esc).join(' · ')+'</div>';\n",
  "      h+='<div style=\"background:linear-gradient(135deg,#f0fdf4,#fff);border:1.5px solid #16a34a;border-radius:12px;padding:10px 14px;font-size:13px\"><b style=\"color:#166534\">🥬 Use soon:</b> '+soon.map(esc).join(' · ')+'</div>';\n"
 ],
 [
  "      +'<span style=\"flex:1;font-size:13px\">'+(nb?'🌙':'⏲')+' <b>'+esc(s.label)+'</b> <span style=\"color:#6b6560\">· '+esc(s.mealName)+(typeof kitSlotTail===\"function\"?kitSlotTail(s):\"\")+(nb?(s.iso===_todayStr()?'':' (tomorrow)'):' · '+kitWhenLabel(s.when))+'</span>'+_kb.cd+'</span>'\n",
  "      +'<span style=\"flex:1;font-size:13px\">'+(nb?'🌙':'⏲')+' <b>'+esc(s.label)+'</b> <span style=\"color:#6b6560\">· '+esc(s.mealName)+(nb?' (tomorrow)':' · '+kitWhenLabel(s.when))+'</span>'+_kb.cd+'</span>'\n"
 ],
 [
  "    if(!s.done&&s.night&&nowMin<300) out.push(s);   // CROCKNIGHT: past midnight and not ticked yet\n",
  ""
 ],
 [
  "    kitPrepSteps(kitIsoPlus(today,1)).forEach(s=>{ if(!s.done&&s.when===\"nb\"&&!(s.nbAt>nowMin)) out.push(s); });\n",
  "    kitPrepSteps(kitIsoPlus(today,1)).forEach(s=>{ if(!s.done&&s.when===\"nb\") out.push(s); });\n"
 ],
 [
  "function kitOpenRecipe(mid){ if(typeof ckbOpenRecipe===\"function\") ckbOpenRecipe(mid); kitView=mid; kitEditId=null; kitScale=1; mpGoto('meals'); }\nfunction kitCloseRecipe(){ if(typeof ckbCloseRecipe===\"function\") return ckbCloseRecipe(); kitView=null; const el=document.getElementById('content'); if(el) renderMomsPlan(el); }\n",
  "function kitOpenRecipe(mid){ kitView=mid; kitEditId=null; kitScale=1; mpGoto('meals'); }\nfunction kitCloseRecipe(){ kitView=null; const el=document.getElementById('content'); if(el) renderMomsPlan(el); }\n"
 ],
 [
  "  if(typeof ckbPage!==\"undefined\") ckbPage=\"recipes\";   // COOKBOOK\n",
  ""
 ],
 [
  "    +(compact?'<button onclick=\"if(typeof ckbPage!==\\'undefined\\'){ckbPage=\\'pantry\\';ckbPlace=\\'staples\\'}mpGoto(\\'meals\\')\" style=\"border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:8px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer;margin-left:6px\">🍽 Manage →</button>':'')\n",
  "    +(compact?'<button onclick=\"mpGoto(\\'meals\\')\" style=\"border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:8px;padding:3px 10px;font-size:11px;font-weight:700;cursor:pointer;margin-left:6px\">🍽 Manage →</button>':'')\n"
 ],
 [
  "  if(html&&typeof ckbDress===\"function\") html=ckbDress(html);   // COOKBOOK\n",
  ""
 ],
 [
  "    +'<style>#gr-pop .gr-pop-box [style*=\"overflow:auto\"]{max-height:none!important;overflow:visible!important}</style><div class=\"gr-pop-box'+(typeof ckbDress===\"function\"?' ckb':'')+'\" style=\"background:#fff;border-radius:16px;padding:20px 18px;width:100%;max-width:340px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:\\'DM Sans\\',sans-serif;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box\">'+html+'</div></div>':\"\";   // GR_SCROLLPDF: the whole pop-up is ONE scroll (inner scroll boxes off — a finger anywhere scrolls it)\n",
  "    +'<style>#gr-pop .gr-pop-box [style*=\"overflow:auto\"]{max-height:none!important;overflow:visible!important}</style><div class=\"gr-pop-box\" style=\"background:#fff;border-radius:16px;padding:20px 18px;width:100%;max-width:340px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:\\'DM Sans\\',sans-serif;max-height:calc(100vh - 36px);max-height:calc(100dvh - 36px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box\">'+html+'</div></div>':\"\";   // GR_SCROLLPDF: the whole pop-up is ONE scroll (inner scroll boxes off — a finger anywhere scrolls it)\n"
 ],
 [
  "  if(typeof ckbShop===\"function\"){ el.innerHTML=mwBanner(\"Everything you need lands here\")+(grFromDad?\"\":mpSubnav(\"grocery\"))+ckbShop(); return; }   // COOKBOOK\n",
  ""
 ],
 [
  "const GR_ING_UNITS=\"cups?|c\\\\.?|tablespoons?|tbsps?|tbs|tbsp\\\\.|T|teaspoons?|tsps?|tsp\\\\.|t|pounds?|lbs?|lb\\\\.|ounces?|oz\\\\.?|grams?|g|kilograms?|kg|ml|milliliters?|liters?|l|quarts?|qts?|pints?|pts?|gallons?|gal|cans?|jars?|packages?|pkgs?|pkg\\\\.|packets?|(?:family |value |big )?packs?|bags?|box(?:es)?|bottles?|cartons?|containers?|cloves?|bunch(?:es)?|heads?|stalks?|sprigs?|slices?|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|pieces?|fillets?|breasts?|thighs?|links?|loaf|loaves|dozen|whole\";\n",
  "const GR_ING_UNITS=\"cups?|c\\\\.|tablespoons?|tbsps?|tbs|tbsp\\\\.|T|teaspoons?|tsps?|tsp\\\\.|t|pounds?|lbs?|lb\\\\.|ounces?|oz\\\\.?|grams?|g|kilograms?|kg|ml|milliliters?|liters?|l|quarts?|qts?|pints?|pts?|gallons?|gal|cans?|jars?|packages?|pkgs?|pkg\\\\.|packets?|(?:family |value |big )?packs?|bags?|box(?:es)?|bottles?|cartons?|containers?|cloves?|bunch(?:es)?|heads?|stalks?|sprigs?|slices?|sticks?|pinch(?:es)?|dash(?:es)?|handfuls?|pieces?|fillets?|breasts?|thighs?|links?|loaf|loaves|dozen|whole\";\n"
 ],
 [
  "// GRLINES (her meals look-over 2026-12-28): a line can hold several foods. \"1 onion + 1 bell pepper\" was already two; \"¼ c mayo · 1 c grapes ·\n//   salt\" kept only the first food, so the rest never reached the Shopping List. A dot between spaces splits too, never inside ( ).\nfunction grIngSplit(line){ const L=String(line||\"\"), out=[]; let d=0, cur=\"\"; for(let i=0;i<L.length;i++){ const c=L[i]; if(c===\"(\") d++; else if(c===\")\") d=Math.max(0,d-1);\n  if(!d&&(c===\"+\"||((c===\"·\"||c===\"•\")&&cur.trim()))&&/\\s/.test(L[i-1]||\"\")&&/\\s/.test(L[i+1]||\"\")){ out.push(cur); cur=\"\"; } else cur+=c; } out.push(cur); return out.map(x=>x.trim()).filter(Boolean); }\n",
  ""
 ],
 [
  "  if(unit===\"c\") unit=\"cup\";   // GRLINES: \"1 c grapes\" is a cup of grapes, not a food called \"C grapes\"\n  s=s.split(/,| - | – | or (?=\\d|[½¼¾⅓⅔⅛])/)[0];   // \"1 lemon, juiced\" → lemon · \"½ c chia or 1 c chia pudding mix\" → the first one\n",
  "  s=s.split(/,| - | – /)[0];   // \"1 lemon, juiced\" → lemon\n"
 ],
 [
  "  sources.forEach(src=>String(src.lines||\"\").split(\"\\n\").reduce((a,l)=>a.concat(grIngSplit(l)),[]).forEach(line=>{   // \"1 onion + 1 bell pepper\" = two\n",
  "  sources.forEach(src=>String(src.lines||\"\").split(\"\\n\").reduce((a,l)=>a.concat(l.split(/\\s\\+\\s/)),[]).forEach(line=>{   // \"1 onion + 1 bell pepper\" = two\n"
 ],
 [
  "  const near=all.filter(fresh).filter(i=>{ const s2=grPanSig(P[i].name); return s2.length&&s2[s2.length-1]===last; });\n  id=near.find(i=>grPanTrue(name,P[i].name))||near[0];   // PANTRUE: the real one before a lookalike\n",
  "  id=all.filter(fresh).find(i=>{ const s2=grPanSig(P[i].name); return s2.length&&s2[s2.length-1]===last; });\n"
 ],
 [
  "// PANTRUE (her meals look-over 2026-12-28): 🍽 on a pantry row said a meal this week uses it when it only shared a last word — cheese bread for\n//   garlic bread, hot honey for honey, crispy onions for an onion. Same food = the smaller name's words are all in the bigger one, nothing in\n//   between changes what it is (hot, crispy, dried…), and foods named by their first word (peanut butter, almond milk) match in full.\nconst GR_PAN_OTHER=new Set([\"hot\",\"crispy\",\"crunchy\",\"fried\",\"candied\",\"smoked\",\"pickled\",\"spicy\",\"dried\",\"powdered\",\"toasted\",\"flavored\",\"instant\",\"imitation\",\"veggie\",\"vegan\",\"style\"]);\nconst GR_PAN_FULL=new Set([\"butter\",\"milk\",\"sauce\",\"bread\",\"oil\",\"flour\",\"sugar\",\"powder\",\"bean\",\"soup\",\"mix\",\"seed\",\"vinegar\",\"juice\",\"broth\",\"stock\",\"cream\",\"cheese\",\"syrup\",\"dressing\",\"cracker\",\"chip\",\"water\",\"paste\",\"noodle\",\"roll\",\"cake\"]);\nfunction grPanTrue(need,have){\n  const a=grPanSig(need), b=grPanSig(have); if(!a.length||!b.length||a[a.length-1]!==b[b.length-1]) return false;\n  const only=(x,y)=>x.filter(w=>y.indexOf(w)<0), A=only(a,b), B=only(b,a); if(A.length&&B.length) return false;\n  const diff=A.concat(B); return !diff.length||(!GR_PAN_FULL.has(a[a.length-1])&&!diff.some(w=>GR_PAN_OTHER.has(w)));\n}\n",
  ""
 ],
 [
  "  else if(meal) String(meal.ing||\"\").split(\"\\n\").forEach(line=>grIngSplit(line).forEach(part=>{ const p=grIngParse(part); if(p&&grPanFind(p.name)) add(p.name,1,false,p.unit); }));\n",
  "  else if(meal) String(meal.ing||\"\").split(\"\\n\").forEach(line=>line.split(/\\s\\+\\s/).forEach(part=>{ const p=grIngParse(part); if(p&&grPanFind(p.name)) add(p.name,1,false,p.unit); }));\n"
 ],
 [
  "        :String(m.ing||\"\").split(\"\\n\").reduce((a,l)=>a.concat(grIngSplit(l)),[]).map(l=>grIngParse(l)).filter(x=>x&&!/^(tsps?|t|teaspoons?|tbsps?|tbs|tablespoons?|pinch|dash)$/i.test(x.unit||\"\")).map(x=>x.name);\n",
  "        :String(m.ing||\"\").split(\"\\n\").reduce((a,l)=>a.concat(l.split(/\\s\\+\\s/)),[]).map(l=>grIngParse(l)).filter(x=>x&&!/^(tsps?|t|teaspoons?|tbsps?|tbs|tablespoons?|pinch|dash)$/i.test(x.unit||\"\")).map(x=>x.name);\n"
 ],
 [
  "  String((m&&m.ing)||\"\").split(\"\\n\").reduce((a,l)=>a.concat(grIngSplit(l)),[]).forEach(l=>{\n",
  "  String((m&&m.ing)||\"\").split(\"\\n\").reduce((a,l)=>a.concat(l.split(/\\s\\+\\s/)),[]).forEach(l=>{\n"
 ],
 [
  "  String(lines||\"\").split(\"\\n\").reduce((a,l)=>a.concat(grIngSplit(l)),[]).forEach(line=>{ const p=grIngParse(line); if(!p) return; const k=grKey(p.name); if(!k) return; by[k]=by[k]?grMergeQty(by[k],p):p; });\n",
  "  String(lines||\"\").split(\"\\n\").reduce((a,l)=>a.concat(l.split(/\\s\\+\\s/)),[]).forEach(line=>{ const p=grIngParse(line); if(!p) return; const k=grKey(p.name); if(!k) return; by[k]=by[k]?grMergeQty(by[k],p):p; });\n"
 ],
 [
  "    :String(m.ing||\"\").split(\"\\n\").reduce((a,l)=>a.concat(grIngSplit(l)),[]).map(l=>grIngParse(l)).filter(x=>x&&x.name).map(x=>x.name);\n",
  "    :String(m.ing||\"\").split(\"\\n\").reduce((a,l)=>a.concat(l.split(/\\s\\+\\s/)),[]).map(l=>grIngParse(l)).filter(x=>x&&x.name).map(x=>x.name);\n"
 ],
 [
  "      panMealNames(m).forEach(n=>{ if(typeof grIsBasic===\"function\"&&grIsBasic(n)) return; const f=grPanFind(n); if(f&&f.pid&&!out[f.pid]&&(f.how!==\"close\"||typeof grPanTrue!==\"function\"||grPanTrue(n,(kitPantry[f.pid]||{}).name))) out[f.pid]=lbl; }); });   // PANTRUE\n",
  "      panMealNames(m).forEach(n=>{ if(typeof grIsBasic===\"function\"&&grIsBasic(n)) return; const f=grPanFind(n); if(f&&f.pid&&!out[f.pid]) out[f.pid]=lbl; }); });\n"
 ],
 [
  "  if(typeof ckbDadWeek===\"function\") return ckbDadWeek()+'<div style=\"height:10px\"></div>'+ckbDadPantry();   // COOKBOOK\n",
  ""
 ],
 [
  "    {\n      // prep ticks ride with their meal (KITDAYPREP: breakfast, lunch and snack too): lift them all off first, then set them down a day on\n",
  "    if(s===\"d\"){\n      // prep ticks ride with their dinner: lift them all off first, then set them down a day on\n"
 ],
 [
  "        const out={}, mids=!d.val?[]:(d.val.parts&&typeof kitSlotsMids===\"function\")?kitSlotsMids(d.val):[d.val.mid].filter(Boolean);\n",
  "        const out={}; if(!d.val||!d.val.mid) return out;\n"
 ],
 [
  "        mids.forEach(mid=>Object.keys(map).forEach(k=>{ if(k.indexOf(mid+\"_\")===0&&/^(\\d+|thaw|cp)$/.test(k.slice(mid.length+1))) out[k]=map[k]; }));\n",
  "        Object.keys(map).forEach(k=>{ if(k.indexOf(d.val.mid+\"_\")===0&&/^\\d+$/.test(k.slice(d.val.mid.length+1))) out[k]=map[k]; });\n"
 ],
 [
  "    +((typeof tab!==\"undefined\"&&tab===\"moms-plan\")?'<span onclick=\"if(typeof ckbPage!==\\'undefined\\')ckbPage=\\'menu\\';mpGoto(\\'meals\\');kitPickDay(\\''+iso+'\\')\" style=\"cursor:pointer;font-size:11px;font-weight:700;color:#9a3412;align-self:center;white-space:nowrap\">or plan the week ›</span>':'');\n",
  "    +((typeof tab!==\"undefined\"&&tab===\"moms-plan\")?'<span onclick=\"mpGoto(\\'meals\\');kitPickDay(\\''+iso+'\\')\" style=\"cursor:pointer;font-size:11px;font-weight:700;color:#9a3412;align-self:center;white-space:nowrap\">or plan the week ›</span>':'');\n"
 ],
 [
  "  if(rs){ kitPinGate(()=>{ kitRotBStart(rs.id); kitRotPickOpen({kind:\"b\",w:rs.w,i:rs.i,slot:rs.slot}); if(typeof ckbPage!==\"undefined\") ckbPage=\"menu\"; mpGoto('meals'); },'Changing a rotation is for Mom.'); return; }\n",
  "  if(rs){ kitPinGate(()=>{ kitRotBStart(rs.id); kitRotPickOpen({kind:\"b\",w:rs.w,i:rs.i,slot:rs.slot}); mpGoto('meals'); },'Changing a rotation is for Mom.'); return; }\n"
 ],
 [
  "  if(typeof ckbPage!==\"undefined\") ckbPage=\"menu\"; mpGoto('meals');\n",
  "  mpGoto('meals');\n"
 ],
 [
  "function kitThawNight(m){   // CROCKNIGHT: in the pot by midnight, so it moves to the fridge a day sooner (a recipe that only says so in its own night-before step counts too)\n  const g=kitThawOf(m); if(g) return Object.assign({},g,{days:g.days+1}); if(m&&m.thaw===0) return null; const s=((m&&m.prep)||[]).find(x=>x&&x.when===\"nb\"&&/thaw|defrost|to the fridge/i.test(x.label||\"\")); if(!s) return null;\n  const w=/move the ([a-z' -]{2,30}?) to the fridge/i.exec(s.label||\"\"); return {what:w?w[1].toLowerCase():\"meat\",days:2}; }\n",
  ""
 ],
 [
  "  const t=_todayStr(), out=[]; for(let off=1;off<=3;off++){ const iso=kitIsoPlus(t,off), p=(typeof kitPlanFor===\"function\")?kitPlanFor(iso):null;\n    const day=typeof kitDayMeals===\"function\"?kitDayMeals(iso):(p&&p.meal&&!(typeof kitOutIs===\"function\"&&kitOutIs(iso,\"d\"))?[{slot:\"d\",mid:p.mid,meal:p.meal}]:[]);   // KITDAYPREP: lunch's chicken thaws too\n    day.forEach(x=>{ const m=x.meal, nt=typeof kitCrockNight===\"function\"&&kitCrockNight(m,x.slot), th=nt?kitThawNight(m):kitThawOf(m); if(!th||th.days<off||(kitPrepDone[iso]||{})[x.mid+\"_thaw\"]) return;\n      if(off===1&&!nt&&(m.prep||[]).some(s=>s&&s.when===\"nb\"&&/thaw|defrost|fridge/i.test(s.label||\"\"))) return;   // the recipe's own night-before step says it\n      out.push({iso:iso,mid:x.mid,what:th.what,off:off,name:String(m.name||\"\"),slot:x.slot}); }); }\n",
  "  const t=_todayStr(), out=[]; for(let off=1;off<=2;off++){ const iso=kitIsoPlus(t,off), p=(typeof kitPlanFor===\"function\")?kitPlanFor(iso):null, m=p&&p.meal; if(!m||(typeof kitOutIs===\"function\"&&kitOutIs(iso,\"d\"))) continue;\n    const th=kitThawOf(m); if(!th||th.days<off||(kitPrepDone[iso]||{})[p.mid+\"_thaw\"]) continue;\n    if(off===1&&(m.prep||[]).some(s=>s&&s.when===\"nb\"&&/thaw|defrost|fridge/i.test(s.label||\"\"))) continue;   // the recipe's own night-before step says it\n    out.push({iso:iso,mid:p.mid,what:th.what,off:off,name:String(m.name||\"\")}); }\n"
 ],
 [
  "  return kitThawDue().map(x=>'<div data-thaw=\"'+x.iso+'\" style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 10px;background:#eff6ff;border-left:3px solid #2563eb;border-radius:8px;margin-bottom:6px\"><span style=\"flex:1;font-size:13px\">🧊 <b>Move the '+esc(x.what)+' to the fridge</b> <span style=\"color:#6b6560\">· '+esc(x.name)+(typeof kitSlotTail===\"function\"?kitSlotTail(x):\"\")+', '+(x.off===1?'tomorrow':gwParseDate(x.iso).toLocaleDateString(\"en-US\",{weekday:\"long\"}))+'</span></span>'\n",
  "  return kitThawDue().map(x=>'<div data-thaw=\"'+x.iso+'\" style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 10px;background:#eff6ff;border-left:3px solid #2563eb;border-radius:8px;margin-bottom:6px\"><span style=\"flex:1;font-size:13px\">🧊 <b>Move the '+esc(x.what)+' to the fridge</b> <span style=\"color:#6b6560\">· '+esc(x.name)+', '+(x.off===1?'tomorrow':gwParseDate(x.iso).toLocaleDateString(\"en-US\",{weekday:\"long\"}))+'</span></span>'\n"
 ],
 [
  "  if(typeof ckbKitchen===\"function\") return ckbKitchen(el);   // COOKBOOK\n",
  ""
 ],
 [
  "  if(typeof ckbKitchenRow===\"function\") return ckbKitchenRow(active);   // COOKBOOK: Menu · Recipes · Pantry · Shopping · Prep\n",
  ""
 ],
 [
  "  if(typeof ckbPrep===\"function\"){ el.innerHTML=mwBanner(\"What to do ahead\")+mpSubnav(\"prep\")+ckbPrep(); return; }   // COOKBOOK\n",
  ""
 ],
 [
  "      h+='<span style=\"flex:1;color:#9ca3af\">No '+(typeof kitDinnerWord===\"function\"?kitDinnerWord().toLowerCase():\"dinner\")+' planned</span>'+((typeof kitDinPlanBtns===\"function\")?kitDinPlanBtns(iso):((typeof tab!==\"undefined\"&&tab===\"moms-plan\"&&kitEatGate())?'<button class=\"act\" style=\"background:#fff7ed;color:#c2410c\" onclick=\"if(typeof ckbPage!==\\'undefined\\')ckbPage=\\'menu\\';mpGoto(\\'meals\\');kitPickDay(\\''+iso+'\\')\">\\u{1F5D3} Plan it</button>':''));   // KITDINNEREDIT: 🗓 Plan it opens the picker here\n",
  "      h+='<span style=\"flex:1;color:#9ca3af\">No '+(typeof kitDinnerWord===\"function\"?kitDinnerWord().toLowerCase():\"dinner\")+' planned</span>'+((typeof kitDinPlanBtns===\"function\")?kitDinPlanBtns(iso):((typeof tab!==\"undefined\"&&tab===\"moms-plan\"&&kitEatGate())?'<button class=\"act\" style=\"background:#fff7ed;color:#c2410c\" onclick=\"mpGoto(\\'meals\\');kitPickDay(\\''+iso+'\\')\">\\u{1F5D3} Plan it</button>':''));   // KITDINNEREDIT: 🗓 Plan it opens the picker here\n"
 ]
];
function out(s) {
  if (s.indexOf("// COOKBOOK_START") < 0) return s;
  BLOCKS.forEach(b => { const a = s.indexOf(b[0]), z = s.indexOf(b[1], a); if (a < 0 || z < 0 || s.indexOf(b[0], a + 1) >= 0) throw new Error("cookbook_out: block " + b[0].slice(0, 60)); s = s.slice(0, a) + b[2] + s.slice(z + b[1].length); });
  IX.forEach((x, i) => { const p = s.split(x[0]); if (p.length === 1 && x[1] && s.split(x[1]).length === 2) return; /* an app from before that one change: already as it was */ if (p.length !== 2) throw new Error("cookbook_out: change " + i + " found " + (p.length - 1) + " times"); s = p[0] + x[1] + p[1]; });
  return s;
}
// in a booted copy of the app: the drawing under COOKBOOK, so a test can compare those pages with an older app (COOKBOOK's own pages: test_cookbook.js)
const UNDER = "if(typeof ckbKitchen!=='undefined'){ ckbKitchen=ckbShop=ckbPrep=ckbDinnerCard=ckbKitchenRow=ckbOpenRecipe=ckbCloseRecipe=ckbDadWeek=ckbDress=null; }";
module.exports = { out: out, UNDER: UNDER, INDEX: IX, controlChain: "2027-01-02a" };
