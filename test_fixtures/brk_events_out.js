/*
 * test_fixtures/brk_events_out.js — BRKEVENTS (📅 a break day's agenda shows today's events, 2026-12-26) taken out of index.html,
 * for the control tests that rebuild "the app before" from the tree itself (control_chain.js).
 * Each change is [the text now, the text before]. A tree without BRKEVENTS is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [["// BRKEVENTS_START — 📅 a break day's agenda shows today's events even when nothing else is on it (the ask 2026-12-26, after #1021).\n// The gap: brkTodayAgendaHTML drew an agenda only when Dad (Dad's ▸ Everyone today) or Mom (her Schedule ▸ Today) had a row of their\n// own, and the event rows live inside that agenda, so a day with only an event on it said just \"No school today\". An event with no\n// clock time (\"Christmas meal\") never got a row at all. Now, under the break line: an event without a time is a chip, as on Home Base;\n// events with a time are rows, drawn here only when `rest` (that agenda) is empty, so none shows twice. Break days only. Reads only.\nfunction brkEventsHTML(who,rest){ try{\n  const iso=_todayStr(), un=calEventsOn(iso,who).filter(e=>evMin(e.time)==null), rows=rest?\"\":evDayRows(iso,who,\"all\")();\n  return (un.length?'<div class=\"ev-banner\" style=\"justify-content:center;margin:0 8px 10px\">'+un.map(_evChip).join(\"\")+'</div>':\"\")+\n    (rows?'<div class=\"all-agenda\"><div class=\"all-agenda-in\" style=\"--allk:1\">'+rows+'</div></div>':\"\");\n}catch(e){ return \"\"; } }\n// BRKEVENTS_END\n", ""], ["  if(typeof brkEventsHTML===\"function\") rest=brkEventsHTML(who,rest)+rest;   // BRKEVENTS: today's events, whether or not anything else is on\n", ""]];
function out(s) {
  if (s.indexOf("// BRKEVENTS_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("brk_events_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-26" };
