/*
 * test_fixtures/quick_feedback_out.js — 💬 QUICKFB (two-tap feedback on new features, 2026-12-28) taken out of index.html, for the control tests
 * (control_chain.js). Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "  try{ if(typeof qfPaint===\"function\") qfPaint(); }catch(e){}   // 💬 QUICKFB\n",
  ""
 ],
 [
  "  const open=wsOpenList(), notes=wsNoteList(), rep=msgReplyRowsHTML()+((typeof window!==\"undefined\"&&window.qfFixedHTML)?window.qfFixedHTML():\"\");   // 💬 QUICKFB: ✓ Fixed → Working now · Still off\n",
  "  const open=wsOpenList(), notes=wsNoteList(), rep=msgReplyRowsHTML();\n"
 ],
 [
  "function msgSentList(){ const own=(typeof HA_IS_HOWE!==\"undefined\"&&HA_IS_HOWE); return msgList().filter(([id,m])=>!msgUnread(m)&&!(own&&m.fb)); }   // 💬 QUICKFB: in her own app her notes live in the feedback list\n// 💬 QUICKFB: what became of a note. mark = Adrienne's own tap (seen · later); status \"done\" is ✓ Fixed, as before\nfunction msgStateHTML(m){\n  const good=m.fb&&m.fb.a===\"good\", pill=(t,c,b)=>'<span style=\"font-size:11px;font-weight:800;color:'+c+';background:'+b+';border-radius:8px;padding:2px 8px\">'+t+'</span>';\n  if(m.status===\"done\") return good?pill(\"✓ Seen\",\"#166534\",\"#dcfce7\"):pill(\"✓ Fixed\",\"#166534\",\"#dcfce7\");\n  if(m.mark===\"later\") return pill(\"Not now, she has it\",\"#475569\",\"#f1f5f9\");\n  if(m.mark===\"seen\") return pill(\"✓ Seen\",\"#1e3a8a\",\"#dbeafe\");\n  return '<span style=\"font-size:11px;font-weight:700;color:#64748b\">Sent</span>';\n}\n// off line? The word beside the dot in the top bar says so (every copy of the app has it)\nfunction msgOffline(){ try{ if(typeof navigator!==\"undefined\"&&navigator.onLine===false) return true; const l=document.getElementById(\"fb-lbl\"); return !!l&&l.textContent===\"Offline\"; }catch(e){ return false; } }\n",
  "function msgSentList(){ return msgList().filter(([id,m])=>!msgUnread(m)); }\n"
 ],
 [
  "  const own=(typeof HA_IS_HOWE!==\"undefined\"&&HA_IS_HOWE);   // 💬 QUICKFB: in her own app a note goes to her own list\n  el.innerHTML=msgHead(own?\"💬 Send feedback\":\"✉ Send to Adrienne\")+\n",
  "  el.innerHTML=msgHead(\"✉ Send to Adrienne\")+\n"
 ],
 [
  "    ((typeof window!==\"undefined\"&&window.qfAlong&&window.qfAlong())?'<div style=\"font-size:11.5px;color:#64748b;line-height:1.4\">Sent with it: the page you’re on, your app’s version and the kind of device. Please leave out children’s names, in photos too.</div>':'')+   // 💬 QUICKFB\n",
  ""
 ],
 [
  "    '<button onclick=\"msgSend()\" '+(msgBusy?'disabled ':'')+'style=\"width:100%;padding:12px;border-radius:12px;border:none;background:#1d4ed8;color:#fff;font-size:15px;font-weight:800;cursor:pointer;opacity:'+(msgBusy?'.6':'1')+'\">'+(msgBusy?'Sending…':own?'Send':'Send to Adrienne')+'</button>';\n",
  "    '<button onclick=\"msgSend()\" '+(msgBusy?'disabled ':'')+'style=\"width:100%;padding:12px;border-radius:12px;border:none;background:#1d4ed8;color:#fff;font-size:15px;font-weight:800;cursor:pointer;opacity:'+(msgBusy?'.6':'1')+'\">'+(msgBusy?'Sending…':'Send to Adrienne')+'</button>';\n"
 ],
 [
  "  // 💬 QUICKFB 2026-12-28: page, app version, kind of device ride along (never a name). Off line, the write below never answered: the button said\n  // \"Sending…\" for good and a reload lost the note. Words now go through 📮 OUTBOX, which keeps them until the line is back; photos are too big for it.\n  try{ const al=(typeof window!==\"undefined\"&&window.qfAlong)?window.qfAlong():null; if(al) m.fb=al; }catch(e){}\n  const off=msgOffline()&&db&&!_dryRun();\n  if(off&&photos.length){ msgRender(\"You’re offline, and photos need the internet. Keep this open and tap Send when you’re back online.\"); return; }\n",
  ""
 ],
 [
  "      if(off&&typeof obSet===\"function\") obSet(\"messages/\"+id,m,null); else await db.ref(\"messages/\"+id).set(m);\n",
  "      await db.ref(\"messages/\"+id).set(m);\n"
 ],
 [
  "  if(el) el.innerHTML='<div style=\"text-align:center;padding:28px 10px\"><div style=\"font-size:40px\">✅</div><div style=\"font-family:\\'Fraunces\\',serif;font-size:20px;font-weight:800;color:#0f172a;margin:8px 0 4px\">'+(off?\"Saved. It goes when you’re back online\":(typeof HA_IS_HOWE!==\"undefined\"&&HA_IS_HOWE)?\"On your list\":\"Sent to Adrienne\")+'</div>'+\n    '<div style=\"font-size:13px;color:#475569;margin-bottom:16px\">'+((typeof HA_IS_HOWE!==\"undefined\"&&HA_IS_HOWE)?\"It’s under See all feedback, at the bottom of Mom’s Day.\":\"Thank you! You can find it any time under Sent.\")+'</div>'+\n",
  "  if(el) el.innerHTML='<div style=\"text-align:center;padding:28px 10px\"><div style=\"font-size:40px\">✅</div><div style=\"font-family:\\'Fraunces\\',serif;font-size:20px;font-weight:800;color:#0f172a;margin:8px 0 4px\">Sent to Adrienne</div>'+\n    '<div style=\"font-size:13px;color:#475569;margin-bottom:16px\">Thank you! You can find it any time under Sent.</div>'+\n"
 ],
 [
  "        msgStateHTML(m)+'</div>'+\n",
  "        (m.status===\"done\"?'<span style=\"font-size:11px;font-weight:800;color:#166534;background:#dcfce7;border-radius:8px;padding:2px 8px\">✓ Fixed</span>':'<span style=\"font-size:11px;font-weight:700;color:#64748b\">Sent</span>')+'</div>'+\n"
 ],
 [
  "  const key=msgList().map(([id,m])=>id+(m.status===\"done\"?\"d\":\"\")+(m.mark||\"\")+(m.fixedSeenAt?\"f\":\"\")+\":\"+msgReplies(m).length+(msgUnread(m)?\"r\":\"\")).join(\",\");\n",
  "  const key=msgList().map(([id,m])=>id+(m.status===\"done\"?\"d\":\"\")+\":\"+msgReplies(m).length+(msgUnread(m)?\"r\":\"\")).join(\",\");\n"
 ],
 [
  "// QUICKFB_START — 💬 two-tap feedback on new features, across the app (her words 2026-12-28: \"could we add beta features like this an opportunity\n// to send quick feedback so we can get fixes faster\"; \"this can be something we do across the app\"). The door only; the work is in quickfb.js.\n// ➕ A NEW FEATURE GETS IT WITH ONE LINE HERE:\n//      {id:\"shortname\", name:\"What moms call it\", tap:\"openFn(\", done:\"saveFn(\"}\n//    tap = how the onclick of the button that opens it begins (gets the \"New\" tag) · done = a piece of the onclick of the button that finishes it\n//    (the ask comes after that tap, never on opening). A big change to the feature later = a new id, and moms are asked again.\n// WHO SEES IT: Adrienne's own app, and a family whose family-config.js says quickFeedback:true. Mom only (qfOn). Her own list of every note is\n// fblist.js, in her app only. Writes: see quickfb.js.\nconst QF_NEW=[\n  {id:\"mealplan\", name:\"Meal planner\", tap:\"mplGo(\", done:\"mplDo('save'\"},\n];\nfunction qfOn(){ try{ const f=window.HA_FAMILY||{}; return (f.quickFeedback===true||f.familyId===\"howe\")&&momHere()&&!(_kiosk()||_kioskR()||_kioskD()||_kioskK())&&!(typeof kidsDevice===\"function\"&&kidsDevice()); }catch(e){ return false; } }\nfunction qfFile(f,ok){ if(window[\"_ld_\"+f]) return; window[\"_ld_\"+f]=true; const s=document.createElement(\"script\"); s.src=/github\\.io$/.test(location.hostname)?(f+\"?v=\"+Date.now()):f; s.onload=ok; s.onerror=()=>{ window[\"_ld_\"+f]=false; }; document.head.appendChild(s); }\nfunction qfPaint(){ try{ const on=tab===\"moms-plan\"&&qfOn(); if(window.qfDraw) qfDraw(on); else if(on) qfFile(\"quickfb.js\",qfPaint);\n  if(on&&(window.HA_FAMILY||{}).familyId===\"howe\"&&!window.fbNowHTML) qfFile(\"fblist.js\",()=>renderAll()); }catch(e){} }\n// QUICKFB_END\n",
  ""
 ],
 [
  "  try{ if(typeof window!==\"undefined\"&&window.fbNowHTML){ const _fb=fbNowHTML(); nowN+=_fb.n; h+=_fb.html; } }catch(e){}   // 💬 QUICKFB: new notes from the family apps → her feedback list\n",
  ""
 ]
];
function out(s) {
  if (s.indexOf("// QUICKFB_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("quick_feedback_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-31q" };
