/*
 * test_fixtures/cv_fleet_out.js — CVFLEET (one restart per update, never while a screen is in use, 2026-12-27) taken out of a tree,
 * for a test that rebuilds "the app before" from the tree itself: the one block and its hooks.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/cv_fleet_out.js").out(indexSrc)
 */
"use strict";
const A = "// CVFLEET_START", B = "// CVFLEET_END\n";
const HOOKS = [
  ["    const ov=document.querySelectorAll(\".dlg-overlay\");\n    for(let i=0;i<ov.length;i++){ if(ov[i].style&&ov[i].style.display===\"flex\") return \"dialog open\"; }\n    if(typeof haCvInUse===\"function\"){ const u=haCvInUse(); if(u) return u; }   // CVFLEET: a screen being used right now\n  }catch(e){}\n  return null;\n}\n",
   "    const ov=document.querySelectorAll(\".dlg-overlay\");\n    for(let i=0;i<ov.length;i++){ if(ov[i].style&&ov[i].style.display===\"flex\") return \"dialog open\"; }\n  }catch(e){}\n  return null;\n}\n"],
  ["    if(location.hostname!=='localhost'&&location.hostname!=='127.0.0.1') haCvWatch();   // CVFLEET: only for a newer deploy, once, at an idle moment\n",
   "    if(location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'){\n      db.ref(\"settings/codeVersion\").on(\"value\",s=>{\n        const remote=s.val();\n        if(remote && remote!==CODE_VERSION){\n          // Guard against reload loops if a stale device keeps republishing an old hash\n          if(sessionStorage.getItem(\"ha_cv_reload\")===String(remote)) return;\n          haCvReloadWhenIdle(remote);   // 🕰 waits for an idle moment — never mid-workbook, mid-drill or mid-dialog\n        }\n      });\n    }\n"],
  ["schedShowAdmin:schedShowAdmin,adminSubTab:adminSubTab,mhqKid:mhqKid,mhqView:mhqView,mhqDeck:mhqDeck,\n      mp:(typeof mpSubView===\"string\"&&mpSubView!==\"dadgifts\")?mpSubView:null};   // CVFLEET: the open Mom's Day page too (Dad's gifts keep their own lock)",
   "schedShowAdmin:schedShowAdmin,adminSubTab:adminSubTab,mhqKid:mhqKid,mhqView:mhqView,mhqDeck:mhqDeck};"],
  ["    if(st.mhqDeck===null||typeof st.mhqDeck===\"string\") mhqDeck=st.mhqDeck;\n    if(typeof st.mp===\"string\") mpSubView=st.mp;   // CVFLEET\n",
   "    if(st.mhqDeck===null||typeof st.mhqDeck===\"string\") mhqDeck=st.mhqDeck;\n"],
  ["      // CVFLEET: connecting publishes nothing about the version any more — haCvWatch below decides\n",
   "      // When connected, publish our code version so stale devices auto-reload\n      // Skip on localhost — preview server has a different hash than GitHub Pages\n      const isLocal=location.hostname==='localhost'||location.hostname==='127.0.0.1';\n      if(on && !isLocal) db.ref(\"settings/codeVersion\").set(CODE_VERSION);\n"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("cv_fleet_out: the CVFLEET block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("cv_fleet_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29m" };
