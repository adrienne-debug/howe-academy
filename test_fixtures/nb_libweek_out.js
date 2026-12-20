/*
 * test_fixtures/nb_libweek_out.js — NBLIBWK (🗓️ 🏁 the library notebook's week page and end-of-week page filled out: last week's
 * stats, the pace check, the end-of-week skill check; Andrew 2026-12-15) taken back out of notebooks.js, for the tests that rebuild
 * "the tree before" from the tree itself (test_nb_libweek, test_nb_looks). NBLIBWK is one marked block (the helpers and the two
 * pages) and two marked call lines; taking it out puts the two pages and the two lines back as they were. A tree without it is
 * returned as it is; a change no longer found once throws. notebooks.js only — index.html is not changed by NBLIBWK, so there is
 * nothing for control_chain.js (no controlChain key).
 *   require("./test_fixtures/nb_libweek_out.js").nb(notebooksSrc)
 */
"use strict";
const BEFORE = "  // ── the week overview: each school day's own cards, and a goal for the week ──\n  function lbWeekPage(o) {\n    var L = lbLv(o.band), T = lbT();\n    var cols = o.days.map(function (day) {\n      var list = o.byDay[day] || [], most = L.young ? 9 : 12, shown = list.slice(0, most);\n      var rows = shown.map(function (t) { var b = lbTaskBits(t.title); return '<div style=\"font-size:' + (L.young ? 11.5 : 10) + 'px;color:' + LB_INK + ';line-height:1.3;padding:2.5px 0;border-bottom:1px solid ' + T.GP + ';\">' + (b[0] ? lbEsc(b[0]) + \" \" : \"\") + lbEsc(b[1]) + '</div>'; }).join(\"\") +\n        (list.length > shown.length ? '<div style=\"font-size:9px;color:' + LB_MUTED + ';padding-top:3px;\">+ ' + (list.length - shown.length) + ' more</div>' : '') +\n        (list.length ? '' : '<div style=\"font-size:10px;color:' + LB_MUTED + ';padding-top:4px;\">' + (L.young ? \"Write your jobs here\" : \"Nothing on the board yet\") + '</div>');\n      return '<div style=\"border:1.5px solid ' + T.GL + ';border-radius:9px;overflow:hidden;display:flex;flex-direction:column;min-width:0;\">' +\n        '<div style=\"background:' + T.GD + ';color:#fff;padding:6px 9px;\"><div style=\"font-family:\\'Fraunces\\',serif;font-size:14px;font-weight:700;line-height:1;\">' + cap(day) + '</div><div style=\"font-family:\\'DM Mono\\',monospace;font-size:8px;opacity:0.6;margin-top:2px;\">' + lbEsc(o.dates[day] || \"\") + '</div></div>' +\n        '<div style=\"padding:5px 8px;flex:1;\">' + rows + '</div></div>';\n    }).join(\"\");\n    var grid = o.days.length ? '<div style=\"flex:1;min-height:0;display:grid;grid-template-columns:repeat(' + o.days.length + ',minmax(0,1fr));gap:8px;\">' + cols + '</div>'\n      : '<div style=\"flex:1;min-height:0;font-size:12px;color:' + LB_MUTED + ';\">No school days on the calendar this week.</div>';\n    var goal = lbCard('<div style=\"font-size:' + L.text + 'px;font-weight:700;color:' + LB_INK + ';\">' + (L.young ? \"This week I want to…\" : \"My goals for this week\") + '</div>' + lbLines(L.young ? 2 : 3, L.line));\n    return lbPage(\"My week — Week \" + o.wn, lbEsc(o.name) + \"’s notebook · \" + lbEsc(o.grade), L.young ? \"My week\" : \"The week ahead\", \"Week \" + o.wn, lbEsc(o.weekDates || \"\"),\n      lbLabel(L.young ? \"My jobs this week\" : \"What’s on the board\") + '\\n' + grid + '\\n' + goal + '\\n', [lbEsc(o.name) + \" · My week\", \"Week \" + o.wn]);\n  }\n  // ── the end of the week: looking back ──\n  function lbEndPage(o) {\n    var L = lbLv(o.band), T = lbT();\n    var q = function (txt, n) { return lbCard('<div style=\"font-size:' + L.text + 'px;font-weight:700;color:' + LB_INK + ';\">' + txt + '</div>' + lbLines(n, L.line)); };\n    var body = L.young\n      ? q(\"The best part of my week was…\", 2) + '\\n' + q(\"Something that was hard:\", 1) + '\\n' +\n        lbCard('<div style=\"font-size:' + L.text + 'px;font-weight:700;color:' + LB_INK + ';\">Draw your favorite part of the week</div><div style=\"flex:1;min-height:0;\"></div>', true) + '\\n' + q(\"Next week I want to…\", 1) + '\\n'\n      : q(\"The best part of my week\", 2) + '\\n' + q(\"Something that was hard — and what I did about it\", 3) + '\\n' + q(\"Something I’m proud of\", 2) + '\\n' +\n        q(\"One thing I want to get better at next week\", 2) + '\\n' + '<div style=\"flex:1;min-height:0;\"></div>\\n';\n    return lbPage(\"End of week — Week \" + o.wn, lbEsc(o.name) + \"’s notebook · \" + lbEsc(o.grade), L.young ? \"My week — looking back\" : \"Looking back\", \"Week \" + o.wn, lbEsc(o.weekDates || \"\"),\n      body, [lbEsc(o.name) + \" · End of week\", \"Week \" + o.wn]);\n  }\n";
const LINES = [
 [
  "    parts.push(nbTag(ctx, lbWeekPage({ band: wb, name: name, grade: grade, wn: wn, weekDates: weekDates, days: days, dates: dates, byDay: byDay, prev: ctx.prevSummary, pace: ctx.pace }), day0, \"My week\"));   // NBLIBWK",
  "    parts.push(nbTag(ctx, lbWeekPage({ band: wb, name: name, grade: grade, wn: wn, weekDates: weekDates, days: days, dates: dates, byDay: byDay }), day0, \"My week\"));"
 ],
 [
  "    parts.push(nbTag(ctx, lbEndPage({ band: wb, name: name, grade: grade, wn: wn, weekDates: weekDates, days: days, byDay: byDay }), \"last\", \"End of week\"));   // NBLIBWK",
  "    parts.push(nbTag(ctx, lbEndPage({ band: wb, name: name, grade: grade, wn: wn, weekDates: weekDates }), \"last\", \"End of week\"));"
 ]
];
function nb(s) {
  const S = "  // NBLIBWK_START", E = "  // NBLIBWK_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("nb_libweek_out: the NBLIBWK block is not one marked block");
  s = s.slice(0, a) + BEFORE + s.slice(b + E.length);
  LINES.forEach((p, i) => {
    const at = s.indexOf(p[0]);
    if (at < 0 || s.indexOf(p[0], at + 1) >= 0) throw new Error("nb_libweek_out: line " + i + " not found once");
    s = s.slice(0, at) + p[1] + s.slice(at + p[0].length);
  });
  return s;
}
module.exports = { nb };
