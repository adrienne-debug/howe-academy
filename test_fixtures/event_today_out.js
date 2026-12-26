/*
 * test_fixtures/event_today_out.js — EVTODAY (📅 today's events are today's, 2026-12-26) taken out of index.html,
 * for the control tests that rebuild "the app before" from the tree itself (control_chain.js).
 * Each change is [the text now, the text before]. A tree without EVTODAY is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [["// EVTODAY_START — 📅 today's events are TODAY's (the ask 2026-12-26). The live incident: on Dec 25, a break, Home Base showed Dec 18's\n// events as today's. No week is built for a break, so calDateForWeekDay's \"this week\" is still the last built one and \"friday\" was\n// the Friday before (a Sunday whose new week is already built read the Sunday after). The date whose events a day view shows: today →\n// today's own date; every other day name → its date in the active week, as before. Read by the event banner, a kid's Before leaving\n// list and bags, and the event rows of the All / Mom agendas (Dad's ▸ Everyone today too) and a kid's list. Reads only.\nfunction evDayIso(dayName){ return dayName===_todayDay?_todayStr():calDateForWeekDay(dayName); }\n// EVTODAY_END\n", ""], ["  const ymd=evDayIso(dayName);   // 📅 EVTODAY\n", "  const ymd=calDateForWeekDay(dayName,currWeekNum());\n"], ["evGoHTML(evDayIso(day),kid)", "evGoHTML(calDateForWeekDay(day,currWeekNum()),kid)"], ["evDayRows(evDayIso(day),kids.length", "evDayRows(calDateForWeekDay(day),kids.length"], ["evDayRows(evDayIso(day),\"all\",\"mom\")", "evDayRows(calDateForWeekDay(day),\"all\",\"mom\")"], ["evDayRows(evDayIso(day),kid)", "evDayRows(calDateForWeekDay(day),kid)"]];
function out(s) {
  if (s.indexOf("// EVTODAY_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("event_today_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-26" };
