/*
 * test_fixtures/unit_xp_days_out.js — UNITXPDAYS (the unit pages' days in the 📄 Extra pages menu, 2026-12-23) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text before],
 * put back from the bottom up. A tree without UNITXPDAYS_START is returned as it is; a change that is no longer found throws
 * (rebuild this file from the diff of the UNITXPDAYS lines).
 *   require("./test_fixtures/unit_xp_days_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"// UNITXPDAYS_START — the days for unit pages sit in the 📄 Extra pages menu, next to the extra pages' own days (his ask\n// 2026-12-23: \"the unit pages if i could assign a day like the extra pages and it all in that same menu\"). One row for each\n// unit that prints pages for this child (nbInsert on), with the same M T W Th F chips. Nothing new is saved: a tap calls\n// nbUnitDayToggle, the one write that the chips on each unit's card have always made (notebookSettings/<kid>/unitDays/<unit>),\n// so the two places can never disagree. Whether a unit prints pages at all stays in Units.\nfunction nbUxpUnits(kid){ let us=[]; try{ us=((typeof haKidUnits===\"function\")?haKidUnits(kid):[]).filter(u=>u&&u.nbInsert!==false); }catch(e){} return us; }\nfunction nbUxpRowsHtml(kid){\n  if(!momHere()) return \"\";\n  const us=nbUxpUnits(kid); if(!us.length) return \"\";\n  const dayDefs=[[\"monday\",\"M\"],[\"tuesday\",\"T\"],[\"wednesday\",\"W\"],[\"thursday\",\"Th\"],[\"friday\",\"F\"]];\n  const rows=us.map(u=>{\n    const ud=nbUnitDays(kid,u.id);\n    const chips=dayDefs.map(d=>{\n      const on=!!ud[d[0]];\n      return '<button onclick=\"nbUnitDayToggle(\\''+utsJ(kid)+'\\',\\''+utsJ(u.id)+'\\',\\''+d[0]+'\\')\" title=\"'+(on?'Assigned — tap to clear':'Tap to assign this day')+'\" style=\"width:26px;height:26px;border-radius:7px;border:1.5px solid '+(on?'#ea580c':'var(--border)')+';background:'+(on?'#fff7ed':'#fff')+';color:'+(on?'#9a3412':'#9ca3af')+';font-size:10px;font-weight:800;cursor:pointer;padding:0;font-family:\\'DM Sans\\',sans-serif\">'+d[1]+'</button>';\n    }).join('');\n    return '<div class=\"nbuxp-row\" style=\"display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--border)\">'+\n      '<span style=\"flex:1;min-width:0;font-size:12px;font-weight:700;color:#1f2937\">'+esc((u.emoji||\"\\u{1F4D8}\")+\" \"+(u.title||\"Unit\"))+'</span>'+\n      '<span style=\"display:inline-flex;gap:4px\">'+chips+'</span>'+\n    '</div>';\n  }).join('');\n  return '<div id=\"nbuxp-rows\" style=\"margin-top:8px;border-top:1.5px solid #fed7aa;padding-top:8px\">'+\n    '<div style=\"font-size:11.5px;font-weight:800;color:#9a3412\">\\u{1F9E9} Unit pages</div>'+\n    '<div style=\"font-size:11px;color:var(--muted);line-height:1.45;margin-bottom:4px\">Tap a day to say when a unit’s pages get done. These pages print either way; turn a unit’s pages on or off in Units.</div>'+\n    rows+'</div>';\n}\n// A child with units but no extra pages of their own still gets the menu, holding the unit rows alone.\nfunction nbUxpCardHtml(kid){\n  const rows=nbUxpRowsHtml(kid); if(!rows) return \"\";\n  return '<div id=\"nbxp-card\" style=\"margin-top:14px;background:#fff7ed;border:1.5px solid #fed7aa;border-radius:12px;padding:12px 14px\">'+\n    '<div style=\"font-size:12px;font-weight:800;color:#9a3412;margin-bottom:2px\">\\u{1F4C4} Extra pages <span style=\"font-weight:700;font-size:9.5px;letter-spacing:.04em;background:#fed7aa;color:#7c2d12;padding:1px 7px;border-radius:20px;vertical-align:middle;margin-left:4px\">MOM</span></div>'+\n    rows.replace('margin-top:8px;border-top:1.5px solid #fed7aa;padding-top:8px','margin-top:2px')+'</div>';\n}\n// UNITXPDAYS_END\n// ── Julian's week planner overrides ──",
"// ── Julian's week planner overrides ──"
],
[
"the 📌 days are in 📄 Extra pages (under 📏 Level) and on each unit’s card at the bottom of this page.",
"the 📌 days are on each unit’s card at the bottom of this page."
],
[
"      xpRows+((typeof nbUxpRowsHtml===\"function\")?nbUxpRowsHtml(sel):\"\")+'</div>';   // 🧩 UNITXPDAYS: the unit pages' days, same menu\n  }\n  if(!xpHtml && typeof nbUxpCardHtml===\"function\") xpHtml=nbUxpCardHtml(sel);   // 🧩 UNITXPDAYS: a child with units but no extra pages\n",
"      xpRows+'</div>';\n  }\n"
]
];
function out(s) {
  if (s.indexOf("// UNITXPDAYS_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("unit_xp_days_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-23x" };
