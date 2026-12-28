/*
 * test_fixtures/claude_svc_kitchen_out.js — the kitchen half of CLAUDESVC (2026-12-28: recipes, shopping lists and receipts through
 * the shared Claude service) taken out of index.html, leaving the school half, which test_fixtures/claude_svc_out.js takes out
 * next. A tree without it is returned as it is; a line that is no longer found once throws.
 *   require("./test_fixtures/claude_svc_kitchen_out.js").out(indexSrc)
 */
"use strict";
// [the line(s) with the feature, the line(s) before it]
const PAIRS = [
  ["  const n=I.rows.filter(r=>r.on).length, key=((typeof kitCapKey===\"function\")&&kitCapKey())||(typeof haSvcOn===\"function\"&&haSvcOn(\"grocery-names\"));   // CLAUDESVC\n",
   "  const n=I.rows.filter(r=>r.on).length, key=(typeof kitCapKey===\"function\")&&kitCapKey();\n"],
  ["    const txt=await kitCapAsk([{type:\"text\",text:\"These are grocery-list rows made from recipe ingredients. For each row, give the plain grocery name a shopper would look for (e.g. \\\"Yellow onion\\\", \\\"Chicken thighs\\\", \\\"Coconut aminos\\\") and keep the amount. Never add or drop rows; never invent items. Reply with ONLY strict JSON: [{\\\"i\\\":0,\\\"name\\\":\\\"…\\\"}]\\n\\n\"+list}],null,{raw:true,maxTokens:2000,job:\"grocery-names\",send:()=>({rows:I.rows.slice(0,200).map(r=>haSvcLine(r.p.name+(grQtyTxt(r.p)?\" | \"+grQtyTxt(r.p):\"\"),200))})});\n",
   "    const txt=await kitCapAsk([{type:\"text\",text:\"These are grocery-list rows made from recipe ingredients. For each row, give the plain grocery name a shopper would look for (e.g. \\\"Yellow onion\\\", \\\"Chicken thighs\\\", \\\"Coconut aminos\\\") and keep the amount. Never add or drop rows; never invent items. Reply with ONLY strict JSON: [{\\\"i\\\":0,\\\"name\\\":\\\"…\\\"}]\\n\\n\"+list}],null,{raw:true,maxTokens:2000});\n"],
  ["  }catch(e){ mwToast(e&&e.svc?e.message:String(e&&e.message||e).slice(0,90)); if(b){ b.disabled=false; b.textContent=\"✨ Tidy the names with Claude\"; } }\n",
   "  }catch(e){ mwToast(String(e&&e.message||e).slice(0,90)); if(b){ b.disabled=false; b.textContent=\"✨ Tidy the names with Claude\"; } }\n"],
  ["  if(!(typeof kitCapKey===\"function\"&&kitCapKey())&&!(typeof haSvcOn===\"function\"&&haSvcOn(\"grocery-receipt\"))){ mwToast(\"Reading receipts needs the family Claude key — Admin ▸ Settings\"); return; }\n",
   "  if(!(typeof kitCapKey===\"function\"&&kitCapKey())){ mwToast(\"Reading receipts needs the family Claude key — Admin ▸ Settings\"); return; }\n"],
  ["    const ans=await kitCapAsk(content,null,{raw:true,withStop:true,maxTokens:16000,job:\"grocery-receipt\",send:()=>Object.assign(haSvcFiles(content),{list:grRcptListNames().map(n=>haSvcLine(n,200))})});   // GR_RCPTLONG: room for the \"list\" field on every line\n",
   "    const ans=await kitCapAsk(content,null,{raw:true,withStop:true,maxTokens:16000});   // GR_RCPTLONG: room for the \"list\" field on every line\n"],
  ["function grRcptListNames(){   // what is on her list, each name once (CLAUDESVC: the hint and the shared service both read it)\n",
   "function grRcptListHint(){\n"],
  ["    return names.slice(0,200); }catch(e){ return []; }\n}\nfunction grRcptListHint(){\n  try{ const names=grRcptListNames();\n",
   ""],
  ["    return '\\nHer shopping list (use these EXACT names): '+JSON.stringify(names)+'\\nFor each receipt item set \"list\" to the exact name from her list that it is — receipts abbreviate (GRND BF = Ground beef, BNLS CHKN BRST = Chicken breast) — or null when it is not on her list. Use one list name for two lines only when she clearly bought it twice.';\n",
   "    return '\\nHer shopping list (use these EXACT names): '+JSON.stringify(names.slice(0,200))+'\\nFor each receipt item set \"list\" to the exact name from her list that it is — receipts abbreviate (GRND BF = Ground beef, BNLS CHKN BRST = Chicken breast) — or null when it is not on her list. Use one list name for two lines only when she clearly bought it twice.';\n"],
  ["  if(!(typeof kitCapKey===\"function\"&&kitCapKey())&&!(typeof haSvcOn===\"function\"&&haSvcOn(\"shopping-list\"))){ mwToast(\"Reading a list needs the family Claude key — Admin ▸ Settings\"); return; }\n",
   "  if(!(typeof kitCapKey===\"function\"&&kitCapKey())){ mwToast(\"Reading a list needs the family Claude key — Admin ▸ Settings\"); return; }\n"],
  ["    const txt=await kitCapAsk(content,null,{raw:true,maxTokens:4000,job:\"shopping-list\"});\n",
   "    const txt=await kitCapAsk(content,null,{raw:true,maxTokens:4000});\n"],
  ["  const key=kitCapKey()||(typeof haSvcOn===\"function\"&&haSvcOn(\"recipe\"));   // CLAUDESVC\n",
   "  const key=kitCapKey();\n"],
  ["  if(kitCap.mode==='paste') h+='<textarea id=\"kit-cap-text\" rows=\"6\" placeholder=\"Paste the whole recipe — title, ingredients, directions, anything. Claude sorts it into the boxes below for you to check.\" style=\"width:100%;box-sizing:border-box;margin-top:8px;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:12.5px;font-family:\\'DM Sans\\',sans-serif\">'+esc(kitCap.text||\"\")+'</textarea>'\n",
   "  if(kitCap.mode==='paste') h+='<textarea id=\"kit-cap-text\" rows=\"6\" placeholder=\"Paste the whole recipe — title, ingredients, directions, anything. Claude sorts it into the boxes below for you to check.\" style=\"width:100%;box-sizing:border-box;margin-top:8px;padding:9px 12px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:12.5px;font-family:\\'DM Sans\\',sans-serif\"></textarea>'\n"],
  ["const HA_SVC_JOBS=[\"read-cards\",\"read-books\",\"read-links\",\"read-activities\",\"card-meanings\",\"cards-from-text\",\"book-lessons\",\"book-units\",\"class-dates\",\"materials-list\",\n  \"recipe\",\"recipes\",\"shopping-list\",\"grocery-names\",\"grocery-receipt\"];   // the kitchen\n",
   "const HA_SVC_JOBS=[\"read-cards\",\"read-books\",\"read-links\",\"read-activities\",\"card-meanings\",\"cards-from-text\",\"book-lessons\",\"book-units\",\"class-dates\",\"materials-list\"];\n"],
  ["    else if(d&&d.text){ kitCapApply(await kitCapAsk([{type:\"text\",text:KIT_CAP_PROMPT+\"\\n\\nMATERIAL:\\n\"+d.text}],null,{timeoutMs:KIT_CAP_LINK_MS,job:\"recipe\",send:()=>({text:d.text.slice(0,12100)})})); }   // KITLINKDIRECT: a WordPress post with another card → its text, like 📋 Pasted text\n    else if(typeof haSvcOn===\"function\"&&haSvcOn(\"recipe\")) throw new Error(\"This site can\\u2019t be read from its link. Copy the recipe off the page and use 📋 Pasted text.\");   // CLAUDESVC: the service reads what it is sent, never the web\n",
   "    else if(d&&d.text){ kitCapApply(await kitCapAsk([{type:\"text\",text:KIT_CAP_PROMPT+\"\\n\\nMATERIAL:\\n\"+d.text}],null,{timeoutMs:KIT_CAP_LINK_MS})); }   // KITLINKDIRECT: a WordPress post with another card → its text, like 📋 Pasted text\n"],
  ["  kitCap.busy=true; kitCap.msg=\"\"; kitCap.text=t; const el0=document.getElementById('content'); if(el0) renderMomsPlan(el0);   // CLAUDESVC: the paste stays in its box until it has been read\n  try{ const r=await kitCapAsk([{type:\"text\",text:KIT_CAP_PROMPT+\"\\n\\nMATERIAL:\\n\"+t.slice(0,12000)}],null,{job:\"recipe\",send:()=>({text:t.slice(0,12000)})}); kitCapApply(r); kitCap.mode=null; kitCap.text=\"\"; }\n",
   "  kitCap.busy=true; kitCap.msg=\"\"; const el0=document.getElementById('content'); if(el0) renderMomsPlan(el0);\n  try{ const r=await kitCapAsk([{type:\"text\",text:KIT_CAP_PROMPT+\"\\n\\nMATERIAL:\\n\"+t.slice(0,12000)}]); kitCapApply(r); kitCap.mode=null; }\n"],
  ["    const r=await kitCapAsk(content,null,{job:\"recipe\"}); kitCapApply(r);\n",
   "    const r=await kitCapAsk(content); kitCapApply(r);\n"],
  ["    const recs=kitImpParsePhotos(await kitCapAsk(content,null,{maxTokens:12000,raw:true,job:\"recipes\"}),ph.length);\n",
   "    const recs=kitImpParsePhotos(await kitCapAsk(content,null,{maxTokens:12000,raw:true}),ph.length);\n"],
  ["  if(!kitCapKey()&&!(typeof haSvcOn===\"function\"&&haSvcOn(\"recipes\"))) h+='<div style=\"font-size:11px;color:#92400e;margin-bottom:6px\">Needs a Claude key — '+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+'.</div>';   // 🧹 HHDEADENDS D4\n",
   "  if(!kitCapKey()) h+='<div style=\"font-size:11px;color:#92400e;margin-bottom:6px\">Needs a Claude key — '+(typeof hhKeyWhere===\"function\"?hhKeyWhere():\"Admin ▸ Settings ▸ ✨ AI key\")+'.</div>';   // 🧹 HHDEADENDS D4\n"]
];
function out(s) {
  if (s.indexOf(PAIRS[0][0]) < 0) return s;
  PAIRS.forEach(p => { const k = s.indexOf(p[0]); if (k < 0 || s.indexOf(p[0], k + 1) >= 0) throw new Error("claude_svc_kitchen_out: not found once: " + p[0].slice(0, 90)); s = s.slice(0, k) + p[1] + s.slice(k + p[0].length); });
  return s;
}
module.exports = { out, controlChain: "2026-12-30b" };
