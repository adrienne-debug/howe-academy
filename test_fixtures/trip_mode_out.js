/*
 * test_fixtures/trip_mode_out.js — TRIPMODE (trip planner slice 7: the vacation-mode rules) taken out of this tree, for a test that
 * rebuilds an older app from pinned text ("the app before"). index.html: every change in trip_mode_changes.json ([where, as before,
 * as now]) put back, last first, each matching exactly once or the caller stops loudly. house.js: the TRIPTRAV block removed.
 * Keep trip_mode_changes.json in step when TRIPMODE's lines change (test_trip_mode.js checks every piece is in index.html once).
 *   const TM=require("./test_fixtures/trip_mode_out.js"); TM.idx(indexSrc) · TM.hjs(houseSrc)
 */
"use strict";
const fs = require("fs"), path = require("path");
const CH = JSON.parse(fs.readFileSync(path.join(__dirname, "trip_mode_changes.json"), "utf8")).changes;
function idx(s) {
  for (let i = CH.length - 1; i >= 0; i--) { const [w, before, now] = CH[i], n = s.split(now).length - 1;
    if (n !== 1) throw new Error("trip_mode_out: TRIPMODE piece \"" + w + "\" found " + n + "× in index.html"); s = s.replace(now, () => before); }
  return s;
}
function hjs(s) { const a = s.indexOf("// TRIPTRAV_START"), b = s.indexOf("// TRIPTRAV_END\n"); if (a < 0 || b < a) throw new Error("trip_mode_out: TRIPTRAV not found in house.js"); return s.slice(0, a) + s.slice(b + "// TRIPTRAV_END\n".length); }
module.exports = { idx, hjs, CHANGES: CH };
