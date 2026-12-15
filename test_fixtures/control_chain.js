/*
 * test_fixtures/control_chain.js — every newer feature taken out of a tree, for the "control" tests that check
 * "this tree with my feature taken out == the tree the branch grew from" (test_drill_pause.js first). Both sides of that check
 * go through stripAll, so a feature that is on one side and not the other drops out of the comparison.
 *
 * WHY THIS FILE (Andrew 2026-12-15, "fix the shared test file so future PRs stop conflicting"): each feature used to add its
 * fixture to one long nested line in test_drill_pause.js, on both sides, so any two open PRs conflicted on that line as soon as
 * one merged. Now a new feature NEVER edits a shared line:
 *
 *   A NEW FEATURE: write test_fixtures/<name>_out.js as before ({ out(s) } — a tree without the feature is returned as it is,
 *   a change no longer found throws) and add one key to its own exports — the day the feature is written:
 *       module.exports = { out, controlChain: "2026-12-16" };
 *   That's all. stripAll finds it by itself; no other file changes.
 *
 * Order: newer features are taken out first (innermost), because a newer feature can change a line an older fixture looks for
 * (and an older fixture run too early can still "find" its text inside the newer line and quietly put back the wrong thing —
 * tried 2026-12-15: letter_teams_out before word_families_out does exactly that — so the order is always written down):
 *   · the opted-in fixtures go first, newest controlChain first (ties: by file name). Two features that touch different lines
 *     come out the same in either order. If YOUR feature changes a line another opted-in feature already changed, and the
 *     check fails after a rebase, give yours a later controlChain (e.g. "2026-12-16b") — that is the only time it matters.
 *   · then FROZEN below — the chain as it stood on 2026-12-15, innermost first, exactly as test_drill_pause.js nested it.
 *     It is frozen: don't add to it (that is the shared line that conflicted). Old fixtures can stay here for good.
 */
"use strict";
const fs = require("fs"), path = require("path");

// The 2026-12-15 chain, innermost (first applied) to outermost. Do not add new features here — see above.
const FROZEN = [
  "mp_mom_fact_out.js", "fact_mom_out.js", "review_cap_out.js", "geo_cap_face_out.js", "geo_both_out.js", "stuck_plan_out.js",
  "showme_code_out.js", "nb_adjust_out.js", "sight_words_out.js", "syllables_out.js", "blends_out.js", "word_families_out.js",
  "letter_teams_out.js", "nb_datenow_out.js", "nb_combo_out.js", "nb_unitkid_out.js", "nb_reason_out.js", "nb_phase0_out.js",
  "nb_daybook_out.js", "nbt_focus_out.js", "kk_done_out.js", "kk_look_out.js", "kk_lane_out.js", "kk_openpar_out.js",
  "kk_open_out.js", "kk_list_out.js", "kk_press_out.js", "kk_today_out.js", "kk_par_out.js", "kk_nav_out.js", "kk_polish_out.js",
  // HHTABS and the features taken out with it (KKLANEBIG first: it changed KKALLBIG lines kk_quick_out looks for)
  "kk_lane_big_out.js", "house_tabs_out.js", "newfam_ramp_out.js", "shower_late_out.js", "kk_quick_out.js",
  "health_wave_out.js", "health_page_out.js", "care_grid_out.js",
  "wellpriv_out.js", "chore_pause_out.js",   // CHOREPAUSE with WELLPRIV inside it
  "plan_break_standdown_out.js", "house_schedule_out.js", "kitchen_room_out.js", "keep_scroll_out.js", "rl_redraw_out.js",
  "meds_out.js", "pick_free_out.js", "duty_out.js"
];

// the opted-in fixtures (any controlChain value that is a non-empty string), newest first; FROZEN ones never count twice
function optedIn() {
  return fs.readdirSync(__dirname).filter(f => /_out\.js$/.test(f) && FROZEN.indexOf(f) < 0)
    .map(f => ({ f, m: require(path.join(__dirname, f)) }))
    .filter(x => x.m && typeof x.m.controlChain === "string" && x.m.controlChain && typeof x.m.out === "function")
    .sort((a, b) => (a.m.controlChain < b.m.controlChain ? 1 : a.m.controlChain > b.m.controlChain ? -1 : 0) || (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
}

function stripNew(s) {
  optedIn().forEach(x => { s = x.m.out(s); });
  return s;
}

function stripFrozen(s) {
  FROZEN.forEach(f => { s = require(path.join(__dirname, f)).out(s); });
  return s;
}

function stripAll(s) { return stripFrozen(stripNew(s)); }

// every fixture in the chain, in the order stripAll takes them out (for a feature's test: "is mine in the chain?")
function files() { return optedIn().map(x => x.f).concat(FROZEN); }

module.exports = { stripAll, stripNew, stripFrozen, optedIn, files, FROZEN };
