/*
 * test_fixtures/dad_five_out.js — the five things of 2026-12-28 on Dad's page (MEDDAD, DAYLIVECAL, DADFOOD, DADPAID, DADWORDS) taken out of
 * index.html, for the control tests (control_chain.js). Each pair is [as it is now, as it was]. A tree without them is returned as it is; a
 * change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "      ?'Dad\\'s controls opened with the starter code, and every family\\'s app has that same code. Pick 4 digits only you know. Mom can change it any time in PIN Settings.'\n",
  "      ?'Star controls opened with the starter code, and every family\\'s app has that same code. Pick 4 digits only you know. Mom can change it any time in PIN Settings.'\n"
 ],
 [
  "// DADWORDS (2026-12-28, her \"Start all five\"): what the Dad code unlocks reads \"Dad's controls\" everywhere, locked and unlocked. It was \"Star controls\"; older notes still say so.\n",
  ""
 ],
 [
  "      if(typeof dayLiveCal===\"function\") dayLiveCal(_kcWas);   // DAYLIVECAL: so do Home Base and Dad's page\n",
  ""
 ],
 [
  "      .forEach(function(x){ n++; h+=dadGlBillRow(x.id,dadGlRow(\"\\u{1F4B3}\",esc((x.b.name||\"Bill\")+(x.b.amt?\" (\"+x.b.amt+\")\":\"\")+\": \"+(-x.st.days)+\" day\"+(x.st.days===-1?\"\":\"s\")+\" late\"),\"ssJumpTo('bills')\",true)); }); }catch(e){}   // DADPAID\n",
  "      .forEach(function(x){ n++; h+=dadGlRow(\"\\u{1F4B3}\",esc((x.b.name||\"Bill\")+(x.b.amt?\" (\"+x.b.amt+\")\":\"\")+\": \"+(-x.st.days)+\" day\"+(x.st.days===-1?\"\":\"s\")+\" late\"),\"ssJumpTo('bills')\",true); }); }catch(e){}\n"
 ],
 [
  "// DADPAID (2026-12-28, her \"Start all five\"): an overdue bill is marked paid from its own row here, one tap; the row itself still opens Bills. The same\n// billMarkPaid as the Bills card and Mom's Now. A second tap within a second does nothing: the next bill may have moved up under his finger.\nlet dadGlPaidAt=0;\nfunction dadGlPaid(id){ const now=Date.now(); if(now-dadGlPaidAt<1000) return false; dadGlPaidAt=now; billMarkPaid(id); return true; }\nfunction dadGlBillRow(id,row){ return '<div style=\"display:flex;gap:6px;align-items:flex-start\"><div style=\"flex:1;min-width:0\">'+row+'</div>'\n  +'<button onclick=\"dadGlPaid(\\''+id+'\\')\" style=\"flex:0 0 auto;min-height:44px;padding:7px 14px;border:none;border-radius:10px;background:#15803d;color:#fff;font-family:\\'DM Sans\\',sans-serif;font-size:14px;font-weight:800;cursor:pointer;white-space:nowrap\">\\u2713 Paid</button></div>'; }\n// DADFOOD (2026-12-28, same ask): groceries to put away and food to use soon, the very lines Mom's Now shows (grPutAlertHTML, grUseSoonHTML).\n// Froze it / Using it ask for a code (grGate), so while his controls are locked the lines show without them, and one line says where his code goes.\nfunction dadFoodHTML(){\n  let n=0, h=''; const add=function(r){ n+=r.n; h+=r.html; };\n  try{ add(grPutAlertHTML()); }catch(e){}\n  try{ const u=grUseSoonHTML(), ok=(typeof momHere===\"function\"&&momHere())||(typeof dadAwardOk===\"function\"&&dadAwardOk());\n    if(u.n) add(ok?u:{n:u.n,html:u.html.replace(/<button onclick=\"grUse[\\s\\S]*?<\\/button>/g,'')+'<div style=\"font-size:12px;color:#475569;margin:-1px 2px 8px\">\\u{1F512} Put your code in under Dad\\'s controls to say it\\u2019s used or frozen.</div>'}); }catch(e){}\n  return {n:n,html:h};\n}\n",
  ""
 ],
 [
  "  let _md={n:0,html:''}; try{ if(typeof mrDadHTML===\"function\") _md=mrDadHTML(); }catch(e){} if(_md.html) h+=sub('Medicine due')+_md.html;   // MEDDAD: the kids' doses and his own, never Mom's\n",
  ""
 ],
 [
  "  let _fd={n:0,html:''}; try{ if(on('kitchen')) _fd=dadFoodHTML(); }catch(e){} if(_fd.html) h+=sub('Food')+_fd.html; _ck.n+=_md.n+_fd.n;   // DADFOOD · a dose or food waiting = not all caught up, the same as a list check\n",
  ""
 ],
 [
  "  h+=_ss('kids','🧒 Kids');   // STICKYSTACK: the 🔒 Dad's controls row belongs with the kid rows it unlocks\n",
  "  h+=_ss('kids','🧒 Kids');   // STICKYSTACK: the 🔒 Star controls row belongs with the kid rows it unlocks\n"
 ],
 [
  "        +'<span style=\"font-size:12px;font-weight:700;color:var(--muted)\">🔒 Dad\\'s controls</span>'\n",
  "        +'<span style=\"font-size:12px;font-weight:700;color:var(--muted)\">🔒 Star controls</span>'\n"
 ],
 [
  "      : '<div style=\"margin:10px 12px 0;background:#fff;border-radius:12px;padding:10px 14px;font-size:12px;color:var(--muted)\">🔒 Dad\\'s controls are off. Mom can set a <b>Dad code</b> in Settings ▸ 🔒 PIN Settings.</div>';\n",
  "      : '<div style=\"margin:10px 12px 0;background:#fff;border-radius:12px;padding:10px 14px;font-size:12px;color:var(--muted)\">🔒 Star controls are off. Mom can set a <b>Dad code</b> in Settings ▸ 🔒 PIN Settings.</div>';\n"
 ],
 [
  "    h+='<div style=\"margin:10px 12px 0;background:#fff;border-radius:12px;padding:8px 14px;display:flex;align-items:center;gap:8px;'+(_dsw?'flex-wrap:wrap;':'')+'font-size:12px;font-weight:700;color:#15803d\">'+(_dsw?'🔓 Dad\\'s controls: ON<span style=\"font-size:10.5px;font-weight:600;color:var(--muted)\">stays on on this device until you turn it off</span>':'🔓 Dad\\'s controls unlocked')\n",
  "    h+='<div style=\"margin:10px 12px 0;background:#fff;border-radius:12px;padding:8px 14px;display:flex;align-items:center;gap:8px;'+(_dsw?'flex-wrap:wrap;':'')+'font-size:12px;font-weight:700;color:#15803d\">'+(_dsw?'🔓 Dad\\'s controls: ON<span style=\"font-size:10.5px;font-weight:600;color:var(--muted)\">stays on on this device until you turn it off</span>':'🔓 Star controls unlocked')\n"
 ],
 [
  "  if(!can) h+='<div style=\"margin-top:6px;font-size:11.5px;color:#6b7280\">🔒 Put your code in under Dad\\'s controls to mark one done today.</div>';\n",
  "  if(!can) h+='<div style=\"margin-top:6px;font-size:11.5px;color:#6b7280\">🔒 Put your code in under Star controls to mark one done today.</div>';\n"
 ],
 [
  "  if(!_spActOk()) h+='<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Dad\\'s controls to use ✓ Really done, ✗ Not done and 🎲 Draw now.</div>';   // DADSPOT: a locked Dad\n",
  "  if(!_spActOk()) h+='<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Star controls to use ✓ Really done, ✗ Not done and 🎲 Draw now.</div>';   // DADSPOT: a locked Dad\n"
 ],
 [
  "  if(n||(h&&!act)) h+='<div style=\"font-size:11.5px;color:#6b6560;margin:-1px 2px 8px\">'+(act?'Answer job by job, or tap ✓ All done once for the whole list.':'🔒 Put your code in under Dad\\'s controls to answer.')+'</div>';\n",
  "  if(n||(h&&!act)) h+='<div style=\"font-size:11.5px;color:#6b6560;margin:-1px 2px 8px\">'+(act?'Answer job by job, or tap ✓ All done once for the whole list.':'🔒 Put your code in under Star controls to answer.')+'</div>';\n"
 ],
 [
  "function kalTip(){ return !kalOk()&&typeof _kioskD===\"function\"&&_kioskD()?'<div style=\"margin-top:10px;font-size:12px;color:#6b7280\">🔒 Put your code in under Dad\\'s controls to tick or check all.</div>':''; }\n",
  "function kalTip(){ return !kalOk()&&typeof _kioskD===\"function\"&&_kioskD()?'<div style=\"margin-top:10px;font-size:12px;color:#6b7280\">🔒 Put your code in under Star controls to tick or check all.</div>':''; }\n"
 ],
 [
  "      if(!canDock) h+='<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Dad\\'s controls to use '+fl+'.</div>';   // DADGATE: a locked Dad\n",
  "      if(!canDock) h+='<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Star controls to use '+fl+'.</div>';   // DADGATE: a locked Dad\n"
 ],
 [
  "    +(rlDadOpen?'<div style=\"margin:0 12px\">'+chSettingsClickoffLogHTML()+(ckLogCanDock()?'':'<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Dad\\'s controls to use ⚠️ '+flagLbl()+'.</div>')+'</div>':'');\n",
  "    +(rlDadOpen?'<div style=\"margin:0 12px\">'+chSettingsClickoffLogHTML()+(ckLogCanDock()?'':'<div style=\"font-size:11.5px;color:#6b7280;margin-top:6px\">🔒 Put your code in under Star controls to use ⚠️ '+flagLbl()+'.</div>')+'</div>':'');\n"
 ],
 [
  "// MEDDAD_START — a dose due shows on Dad's page with ✓ Taken: the kids' and his own, never Mom's (her \"Start all five\", 2026-12-28; until now\n// only Mom's Now listed them). On his own link (?kiosk=dad) this device reads the short list wellness/medDad ({id:true}, kept by a device that\n// has the whole record, meds.js medDadSync) and then just those medicines, one by one, the way a child's tablet reads wellness/medKid: Mom's are\n// never downloaded for it. On a device in Mom mode the record is already here, and medNowHTML(true) leaves hers out. Anywhere else: nothing.\n// This door saves nothing.\nvar _mdOn=false;\nfunction mrDadHere(){ try{ return _kioskD()&&!lgLite()&&areaOn(\"health\"); }catch(e){ return false; } }\nfunction mrDadHTML(){\n  if(!mrOn()){ if(!mrDadHere()) return {n:0,html:\"\"}; mrDadWatch(); }\n  return typeof medNowHTML===\"function\"?medNowHTML(true):{n:0,html:\"\"};\n}\nfunction mrDadWatch(){\n  if(_mdOn||typeof db===\"undefined\"||!db) return; _mdOn=true;\n  db.ref(\"wellness/medDad\").on(\"value\",function(s){ const ids=Object.keys(s.val()||{}); if(!ids.length&&typeof medKidFeed!==\"function\") return;\n    haLazyLoad(\"meds\").then(function(){ medKidFeed(\"dad\",ids); },function(){ db.ref(\"wellness/medDad\").off(\"value\"); _mdOn=false; }); });   // the file did not come: the next draw asks again\n}\nfunction mrDadShowing(){ try{ return tab===\"moms-plan\"&&!momSchedView&&mpSubView===\"dad\"; }catch(e){ return false; } }\n// MEDDAD_END\n",
  ""
 ],
 [
  "// DAYLIVECAL_START — the same for Mom's Home Base and Dad's page (his Calendar and All too): an event added, moved or removed on another\n// device shows on a page that is already open (her \"Start all five\", 2026-12-28; until now it waited for a tap or a reload).\n// It never interrupts: while somebody is typing, has a form half filled in, or is dragging a section, it looks again every few seconds and\n// draws once they are done. The draw is renderAllSoon (the page's place and typed text are kept), only when the calendar really changed.\n// The one timer runs only while a change is waiting, and stops if they leave the page. Display only: no listener, no write.\nconst DLC_WAIT_MS=3000;\nvar _dlcT=null;\nfunction dayLiveOn(){ try{ return tab===\"moms-plan\"&&!momSchedView&&(!mpSubView||[\"plan\",\"dad\",\"dadcal\",\"dadall\"].indexOf(mpSubView)>=0); }catch(e){ return false; } }\n// a field on the page holding something a redraw would lose. A text box with an id that started out empty is safe: _preserveUI puts its words back.\nfunction dayLiveField(f){\n  const ty=String(f.type||\"\").toLowerCase();\n  if(/^(button|submit|reset|hidden|file)$/.test(ty)) return false;\n  if(ty===\"checkbox\"||ty===\"radio\") return f.checked!==f.defaultChecked;\n  if(f.tagName===\"SELECT\"){ let d=0; for(let i=0;i<f.options.length;i++) if(f.options[i].defaultSelected) d=i; return f.selectedIndex!==d; }\n  return f.value!==f.defaultValue&&!(f.id&&f.defaultValue===\"\");\n}\nfunction dayLiveBusy(){\n  if((typeof _ssD!==\"undefined\"&&_ssD)||(typeof _mdw!==\"undefined\"&&_mdw)) return true;   // dragging a section or a My day widget\n  const a=document.activeElement;\n  if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName||\"\")&&!/^(checkbox|radio|button|submit)$/i.test(a.type||\"\")) return true;\n  const c=document.getElementById(\"content\"), L=c&&c.querySelectorAll?c.querySelectorAll(\"input,textarea,select\"):[];\n  for(let i=0;i<L.length;i++) if(dayLiveField(L[i])) return true;\n  return false;\n}\nfunction dayLiveTry(){ _dlcT=null; if(!dayLiveOn()) return; if(dayLiveBusy()){ _dlcT=setTimeout(dayLiveTry,DLC_WAIT_MS); return; } renderAllSoon(); }\nfunction dayLiveCal(was){ try{ if(!_dlcT&&dayLiveOn()&&kcLiveCalSig()!==was) dayLiveTry(); }catch(e){} }\n// DAYLIVECAL_END\n",
  ""
 ],
 [
  "  const wait='<div style=\"font-size:12px;font-weight:700;color:#475569\">Mom picks this one.</div>', lock='<div style=\"font-size:12px;font-weight:700;color:#475569\">🔒 Put your code in under Dad\\'s controls to answer.</div>';\n",
  "  const wait='<div style=\"font-size:12px;font-weight:700;color:#475569\">Mom picks this one.</div>', lock='<div style=\"font-size:12px;font-weight:700;color:#475569\">🔒 Put your code in under Star controls to answer.</div>';\n"
 ]
];
function out(s) {
  if (s.indexOf("// DAYLIVECAL_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("dad_five_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
const HOUSE = ["under Dad\\'s controls to give stars back", "under Star controls to give stars back"];
function outHouse(s) { return s.split(HOUSE[0]).join(HOUSE[1]); }
// first(): from here on this process reads index.html and house.js without them. For a test that compares today's app with an older one and
// knows the old words; test_dad_five.js checks the new ones.
function first() {
  const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), read = fs.readFileSync, kept = {}, OUT = { "index.html": out, "house.js": outHouse };
  fs.readFileSync = function (f, o) { const b = typeof f === "string" && path.dirname(path.resolve(f)) === ROOT ? path.basename(f) : ""; if (!OUT[b]) return read.apply(fs, arguments);
    const s = kept[b] = kept[b] || OUT[b](read.call(fs, f, "utf8")), enc = typeof o === "string" ? o : o && o.encoding; return enc ? s : Buffer.from(s, "utf8"); };
}
module.exports = { out, outHouse, first, INDEX, controlChain: "2027-01-01c" };
