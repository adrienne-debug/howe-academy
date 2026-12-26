/*
 * test_fixtures/gifts_save_out.js — GIFTSAVE's one line in index.html (haBusyReason asks Gifts before the app reloads itself, 2026-12-26)
 * taken out, for the "control" tests (see control_chain.js). A tree without it is returned as it is. The rest is in gifts.js.
 */
"use strict";
const RE = /^    if\(typeof window!=="undefined"&&typeof window\.gfBusy==="function"[^\n]*GIFTSAVE[^\n]*\n/m;
function out(s) { return s.replace(RE, ""); }
module.exports = { out, controlChain: "2026-12-26" };
