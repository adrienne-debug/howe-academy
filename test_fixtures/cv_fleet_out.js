/*
 * test_fixtures/cv_fleet_out.js — CVFLEET (one restart per update, never while a screen is in use, 2026-12-27) taken out of a tree,
 * for a test that rebuilds "the app before" from the tree itself: the one block and its hooks.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/cv_fleet_out.js").out(indexSrc)
 */
"use strict";
const A = "// CVFLEET_START", B = "// CVFLEET_END\n";
const HOOKS = [
  ["        if(!sessionStorage.getItem('ha_sw_reloaded')){ sessionStorage.setItem('ha_sw_reloaded','1'); haWhenQuiet(function(){ try{ sessionStorage.setItem('ha_reload_why','sw-update'); }catch(e){} location.reload(); }); }   // ⏱ CDBOOTS label\n",
   "        if(!sessionStorage.getItem('ha_sw_reloaded')){ sessionStorage.setItem('ha_sw_reloaded','1'); try{ sessionStorage.setItem('ha_reload_why','sw-update'); }catch(e){} location.reload(); }   // ⏱ CDBOOTS label\n"],
  ["// 20 s; after 4 hours of \"busy\" with nobody touching it (CVFLEET) it reloads anyway so a kiosk with a dialog left open still\n// gets the deploy. `sessionStorage ha_cv_reload` keeps the old loop guard exactly as before.\nlet _haCvPending=null, _haCvTimer=null, _haCvSince=0;\nconst HA_CV_MAX_WAIT_MS=4*60*60*1000;   // CVFLEET: counted from the last touch (was 30 minutes from the update's arrival, which could cut into a long drill)\n",
   "// 20 s; after 30 minutes of \"busy\" it reloads anyway so a kiosk with a dialog left open still\n// gets the deploy. `sessionStorage ha_cv_reload` keeps the old loop guard exactly as before.\nlet _haCvPending=null, _haCvTimer=null, _haCvSince=0;\nconst HA_CV_MAX_WAIT_MS=30*60*1000;\n"],
  ["    if(typeof haCvInUse===\"function\"){ const u=haCvInUse(); if(u) return u; }   // CVFLEET: a screen being used right now\n",
   "\n"],
  ["  const waited=_haCvSince?(Date.now()-Math.max(_haCvSince,_haCvTouch)):0;\n",
   "  const waited=_haCvSince?(Date.now()-_haCvSince):0;\n"],
  ["      schedShowAdmin:schedShowAdmin,adminSubTab:adminSubTab,mhqKid:mhqKid,mhqView:mhqView,mhqDeck:mhqDeck,\n      mp:(typeof mpSubView===\"string\"&&mpSubView!==\"dadgifts\")?mpSubView:null};   // CVFLEET: the open Mom's Day page too (Dad's gifts keep their own lock)\n",
   "      schedShowAdmin:schedShowAdmin,adminSubTab:adminSubTab,mhqKid:mhqKid,mhqView:mhqView,mhqDeck:mhqDeck};\n"],
  ["    if(typeof st.mp===\"string\") mpSubView=st.mp;   // CVFLEET\n",
   "\n"],
  ["  const waited=_haWkSince?(Date.now()-Math.max(_haWkSince,_haCvTouch)):0;\n",
   "  const waited=_haWkSince?(Date.now()-_haWkSince):0;\n"],
  ["      // CVFLEET: this page's version, once per page load, never on a reconnect; not on localhost (a different hash than GitHub Pages)\n      if(on&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1') haCvHello();\n",
   "      // When connected, publish our code version so stale devices auto-reload\n      // Skip on localhost — preview server has a different hash than GitHub Pages\n      const isLocal=location.hostname==='localhost'||location.hostname==='127.0.0.1';\n      if(on && !isLocal) db.ref(\"settings/codeVersion\").set(CODE_VERSION);\n"],
  ["    if(location.hostname!=='localhost'&&location.hostname!=='127.0.0.1') haCvWatch();   // CVFLEET: only for a newer deploy, once, at an idle moment\n",
   "    if(location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'){\n      db.ref(\"settings/codeVersion\").on(\"value\",s=>{\n        const remote=s.val();\n        if(remote && remote!==CODE_VERSION){\n          // Guard against reload loops if a stale device keeps republishing an old hash\n          if(sessionStorage.getItem(\"ha_cv_reload\")===String(remote)) return;\n          haCvReloadWhenIdle(remote);   // 🕰 waits for an idle moment — never mid-workbook, mid-drill or mid-dialog\n        }\n      });\n    }\n"],
  ["        if(str!==HA_LS.getItem(\"ha_family\")){ HA_LS.setItem(\"ha_family\",str); (typeof haWhenQuiet===\"function\"?haWhenQuiet:function(f){ f(); })(function(){ try{ sessionStorage.setItem(\"ha_reload_why\",\"family\"); }catch(e){} location.reload(); }); }   // ⏱ CDBOOTS label\n      }\n      else if(HA_HOUSEHOLD&&v==null){ var c0=HA_LS.getItem(\"ha_family\"); if(c0&&c0!==\"[]\"){ HA_LS.setItem(\"ha_family\",\"[]\"); (typeof haWhenQuiet===\"function\"?haWhenQuiet:function(f){ f(); })(function(){ try{ sessionStorage.setItem(\"ha_reload_why\",\"family-empty\"); }catch(e){} location.reload(); }); } }   // HHKIND: a household's last kid was removed on another device\n",
   "        if(str!==HA_LS.getItem(\"ha_family\")){ HA_LS.setItem(\"ha_family\",str); try{ sessionStorage.setItem(\"ha_reload_why\",\"family\"); }catch(e){} location.reload(); }   // ⏱ CDBOOTS label\n      }\n      else if(HA_HOUSEHOLD&&v==null){ var c0=HA_LS.getItem(\"ha_family\"); if(c0&&c0!==\"[]\"){ HA_LS.setItem(\"ha_family\",\"[]\"); try{ sessionStorage.setItem(\"ha_reload_why\",\"family-empty\"); }catch(e){} location.reload(); } }   // HHKIND: a household's last kid was removed on another device\n"]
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
