// 📊 Test scores out of the shared code (NB_SCORECARD, Mom 2026-12-02: "Yes, move them", then "just link their test data"). The 6th-
// and 4th-grade notebook builders printed two real children's test results from tables typed into notebooks.js — a file every
// family's app loads. They now read ctx.scoreCard, built by index.html nbScoreCardCtx (NBSCORECTX) from the family's own test
// reports (plans/<kid>/scores, the 📊 Test scores strip's data). Every number in this test is MADE UP. Run: node test_scores_out_of_code.js
//   (a) the old file, rebuilt: THIS notebooks.js with the change undone (the hunks below; the old tables refilled with made-up
//       numbers). When git has the commit before the change, that commit's file with the same made-up numbers put in its tables
//       must equal it byte for byte (skipped without git — the comparison then rests on the hunks alone)
//   (b) with a card → every page of both notebooks (student + parent, every fixture, every look) byte for byte the old file
//   (c) no card (another family, or a kid with no report) → the score block alone is gone: only the Weekly Review / Mission Briefing
//       and the 4th grade's second parent page change; nothing on them is made up; every other page byte for byte
//   (d) every other notebook, and the Notebook tab's options, byte for byte — card or no card
//   (e) no typed-in results table is left in any file the app loads (checked by structure — no number is held here)
//   (f) the app builds the card from the reports: latest Iowa + latest CogAT, the eight subject tests lowest first, ordinals, the flag
//       rule, the focus-card rule (strands below average), no report → none; the 6th grade's five rows by key, the 4th grade's eight
//   (g) page fit in headless Google Chrome — the touched pages, with a card, a worst-case card from reports, and none: 0 px over (skipped without Chrome)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8");
const load = (code) => { const w = {}; new Function("window", "document", code)(w, {}); return w.HoweNotebooks; };
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + d : "")); } }
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;

// MADE-UP cards (the shape nbScoreCard reads) — not any real child's results
const C6 = {"test_date":"May 2031","iowa":[{"key":"conventions","subject":"Conventions","ge":"5.1","npr":"29th","flag":"focus"},{"key":"reading","subject":"Reading","ge":"6.2","npr":"52nd","flag":"growing"},{"key":"computation","subject":"Computation","ge":"6.4","npr":"63rd","flag":"building"},{"key":"mathematics","subject":"Mathematics","ge":"7.3","npr":"74th","flag":"strong"},{"key":"vocabulary","subject":"Vocabulary","ge":"9.5","npr":"95th","flag":"elite"}],"cogat":{"verbal":"81st","quantitative":"42nd","nonverbal":"63rd"}};
const C6old = Object.assign({}, C6, { iowa: C6.iowa.map(r => { const o = Object.assign({}, r); delete o.key; return o; }) });   // the old file's table had no keys
const C4 = {"test_date":"Jan 2031","iowa":[{"subject":"Reading","ge":"3.3","npr":"33rd","flag":"growing"},{"subject":"Written Expr.","ge":"3.6","npr":"46th","flag":"focus"},{"subject":"Conventions","ge":"4.1","npr":"51st","flag":"strong"},{"subject":"Science","ge":"4.2","npr":"57th","flag":"elite"},{"subject":"Social Studies","ge":"4.4","npr":"61st","flag":"strong"},{"subject":"Vocabulary","ge":"5.2","npr":"72nd","flag":"growing"},{"subject":"Mathematics","ge":"5.7","npr":"77th","flag":"elite"},{"subject":"Computation","ge":"6.1","npr":"81st","flag":"strong"}],"focus":[{"head":"CONVENTIONS · 51st %ile · GE 4.1","note":"Spelling 41% · capital letters 52%. A made-up practice note.","tone":"red"},{"head":"WRITTEN EXPR. · 46th %ile · GE 3.6","note":"A made-up second note.","tone":"red"},{"head":"COGAT VERBAL · 71st %ile","note":"A made-up reasoning note. \"Read it twice.\"","tone":"blue"},{"head":"READING · 33rd %ile · GE 3.3","note":"Implicit meaning 58%. A made-up reading note.","tone":"blue"}]};
// The change, undone: [the text now, the text before] for each hunk of notebooks.js (the old score tables hold the made-up cards above)
const HUNKS = [["  }\n  // NB_SCORECARD_START — 📊 a kid's test-score card comes from the family's own test reports, never from this shared file (Mom\n  // 2026-12-02: \"Yes, move them\", then \"just link their test data\"). ctx.scoreCard is built by index.html nbScoreCardCtx (NBSCORECTX)\n  // from the 📊 Test scores data. No report → the score block is simply left off its page; nothing is made up. Notes: NOTES_notebook_hub_blocks.md.\n  function nbScList(v) { return Array.isArray(v) ? v.filter(Boolean) : (v && typeof v === \"object\" ? Object.keys(v).sort(function (a, b) { return a - b; }).map(function (k) { return v[k]; }).filter(Boolean) : []); }\n  function nbScTxt(v) { return String(v == null ? \"\" : v).replace(/[&<>]/g, function (c) { return { \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\" }[c]; }); }\n  function nbScoreCard(sc) {\n    if (!sc || typeof sc !== \"object\") return null;\n    var iowa = nbScList(sc.iowa).map(function (r) { return { key: String(r.key || \"\").replace(/[^a-z_]/g, \"\"), subject: nbScTxt(r.subject), ge: nbScTxt(r.ge), npr: nbScTxt(r.npr), flag: String(r.flag || \"\").replace(/[^a-z]/g, \"\") }; }).filter(function (r) { return r.subject; });\n    var focus = nbScList(sc.focus).map(function (f) { return { head: nbScTxt(f.head), note: nbScTxt(f.note), tone: f.tone === \"blue\" ? \"blue\" : \"red\" }; }).filter(function (f) { return f.head; });\n    var cg = sc.cogat && typeof sc.cogat === \"object\" ? { verbal: nbScTxt(sc.cogat.verbal), quantitative: nbScTxt(sc.cogat.quantitative), nonverbal: nbScTxt(sc.cogat.nonverbal) } : null;\n    if (!iowa.length && !focus.length) return null;\n    return { test_date: nbScTxt(sc.test_date), iowa: iowa, cogat: cg, focus: focus };\n  }\n  // NB_SCORECARD_END\n  function lnIowaScores(scoresData) {\n","  }\n  function lnIowaScores(scoresData) {\n"],["      '    <div style=\"font-size:6.5px;color:{{ln:wh30}};font-family:\\'DM Mono\\',monospace;text-align:right;\">%ile</div>\\n' +\n      '    <div></div>' + rows + '\\n  </div>\\n' + (!scoresData.cogat ? '</div>' :   // NB_SCORECARD: no CogAT on the card → no CogAT line\n      '  <div style=\"margin-top:5px;padding-top:4px;border-top:1px solid {{ln:wh10}};\">\\n' +\n      '    <div style=\"font-size:8px;color:{{ln:wh30}};font-family:\\'DM Mono\\',monospace;\">CogAT: Verbal <span style=\"color:var(--green-light);\">' + (cg.verbal || \"—\") + '</span> · Q <span style=\"color:{{ln:behindInk}};\">' + (cg.quantitative || \"—\") + '</span> · NV <span style=\"color:{{ln:behindInk}};\">' + (cg.nonverbal || \"—\") + '</span></div>\\n  </div>\\n</div>');\n  }\n","      '    <div style=\"font-size:6.5px;color:{{ln:wh30}};font-family:\\'DM Mono\\',monospace;text-align:right;\">%ile</div>\\n' +\n      '    <div></div>' + rows + '\\n  </div>\\n' +\n      '  <div style=\"margin-top:5px;padding-top:4px;border-top:1px solid {{ln:wh10}};\">\\n' +\n      '    <div style=\"font-size:8px;color:{{ln:wh30}};font-family:\\'DM Mono\\',monospace;\">CogAT: Verbal <span style=\"color:var(--green-light);\">' + (cg.verbal || \"—\") + '</span> · Q <span style=\"color:{{ln:behindInk}};\">' + (cg.quantitative || \"—\") + '</span> · NV <span style=\"color:{{ln:behindInk}};\">' + (cg.nonverbal || \"—\") + '</span></div>\\n  </div>\\n</div>';\n  }\n"],["    var ss = config.student_short, sf = config.student_full || ss, grade = config.grade, te = config.theme_emoji || \"🐍\";\n    var hasSc = !!(scoresData && scoresData.iowa && scoresData.iowa.length);   // NB_SCORECARD: no card → stats alone, full width\n    var iowaH = hasSc ? lnIowaScores(scoresData) : \"\";\n    var paceRows = (paceSubjects || []).slice(0, 6).map(function (row) {\n","    var ss = config.student_short, sf = config.student_full || ss, grade = config.grade, te = config.theme_emoji || \"🐍\";\n    var iowaH = lnIowaScores(scoresData);\n    var paceRows = (paceSubjects || []).slice(0, 6).map(function (row) {\n"],["      <div style=\"display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;\">\n        <div class=\"slabel\" style=\"margin-bottom:0;\">Last week's stats — Week ${prevWeekNum}</div>${hasSc ? '\\n        <div class=\"slabel\" style=\"margin-bottom:0;\">Iowa baseline' + (scoresData.test_date ? \" · \" + scoresData.test_date : \"\") + '</div>' : \"\"}\n      </div>\n      <div style=\"background:var(--green-dark);border-radius:11px;padding:9px 14px;display:grid;grid-template-columns:${hasSc ? \"1.2fr auto 0.85fr\" : \"1fr\"};gap:0;align-items:start;color:{{ln:whiteName}};\">\n\n","      <div style=\"display:flex;justify-content:space-between;align-items:baseline;margin-bottom:5px;\">\n        <div class=\"slabel\" style=\"margin-bottom:0;\">Last week's stats — Week ${prevWeekNum}</div>\n        <div class=\"slabel\" style=\"margin-bottom:0;\">Iowa baseline · ${scoresData.test_date || \"March 2026\"}</div>\n      </div>\n      <div style=\"background:var(--green-dark);border-radius:11px;padding:9px 14px;display:grid;grid-template-columns:1.2fr auto 0.85fr;gap:0;align-items:start;color:{{ln:whiteName}};\">\n\n"],["          ${lnSummaryStats(prevSummary, prevWeekNum)}\n        </div>${hasSc ? '\\n\\n        <div style=\"width:1px;background:{{ln:wh10}};align-self:stretch;margin:0 2px;\"></div>\\n\\n        ' + iowaH + '\\n' : \"\"}\n      </div>\n","          ${lnSummaryStats(prevSummary, prevWeekNum)}\n        </div>\n\n        <div style=\"width:1px;background:{{ln:wh10}};align-self:stretch;margin:0 2px;\"></div>\n\n        ${iowaH}\n\n      </div>\n"],["    var paceRows = (ctx.pace && ctx.pace.length) ? ctx.pace.map(function (p) { return [p.subject, p.pct, p.status]; }) : lnPaceRows(tasks, student);\n    var scores = nbScoreCard(ctx.scoreCard);   // NB_SCORECARD: built from the family's test reports, or null\n    if (scores) scores.iowa = scores.iowa.filter(function (r) { return [\"conventions\", \"reading\", \"computation\", \"mathematics\", \"vocabulary\"].indexOf(r.key) >= 0; });   // his Weekly Review's five subjects\n    var passages = LINCOLN_DATA.banks.fallback_passages;\n","    var paceRows = (ctx.pace && ctx.pace.length) ? ctx.pace.map(function (p) { return [p.subject, p.pct, p.status]; }) : lnPaceRows(tasks, student);\n    var scores = LINCOLN_DATA.iowa_default;\n    var passages = LINCOLN_DATA.banks.fallback_passages;\n"],["   *  + a Notes page. Logo (../Transformer/11.svg) → 🤖 (won't resolve in-app).\n   *  Header reads \"4th Grade\" and the Iowa tables print the family's test reports (NB_SCORECARD) (her \"lets start\" on the\n","   *  + a Notes page. Logo (../Transformer/11.svg) → 🤖 (won't resolve in-app).\n   *  Header reads \"4th Grade\" and the Iowa tables show his Aug-2026 scores (her \"lets start\" on the\n"],["\n  // NB_SCORECARD: the Mission Briefing's score table and the parent guide's focus cards, from the family's card (nbScoreCard);\n  // this page has no \"building\" badge colour of its own — it wears the \"growing\" one\n  function ellScoreTable(sc) {\n    if (!sc || !sc.iowa.length) return \"\";\n    var w = sc.iowa.reduce(function (m, r) { return Math.max(m, r.subject.length); }, 0);\n    return '      <div class=\"sec-label sec-navy\">Field Intel — Iowa' + (sc.test_date ? \" · \" + sc.test_date : \"\") + '</div>\\n      <table class=\"iowa-table\">\\n' +\n      sc.iowa.map(function (r) { return '        <tr><td class=\"subj\">' + r.subject + '</td>' + new Array(w - r.subject.length + 1).join(\" \") + '<td class=\"stat\">GE ' + r.ge + '</td><td class=\"stat\">' + r.npr + '</td><td><span class=\"iowa-badge badge-' + (r.flag === \"building\" ? \"growing\" : r.flag) + '\">' + r.flag.toUpperCase() + '</span></td></tr>\\n'; }).join(\"\") +\n      '      </table>\\n\\n';\n  }\n  function ellScoreFocus(sc) {\n    if (!sc || !sc.focus.length) return \"\";\n    return '      <div class=\"sec-label sec-gold\" style=\"color:var(--tf-dark);\">🎯 Iowa Focus Areas</div>\\n      <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px;\">' +\n      sc.focus.map(function (f) { var red = f.tone !== \"blue\"; return '<div style=\"background:' + (red ? \"{{el:red@0.08}}\" : \"{{el:blueTint@0.07}}\") + ';border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:' + (red ? \"var(--tf-red)\" : \"var(--tf-dark)\") + ';font-weight:700;margin-bottom:2px;\">' + f.head + '</div><div style=\"font-size:7.5px;color:{{el:g333}};\">' + f.note + '</div></div>'; }).join(\"\") +\n      '</div>\\n\\n      <div style=\"height:1px;background:{{el:rule@0.1}};flex-shrink:0;\"></div>\\n\\n';\n  }\n  function ellWeeklyPage(weekNum, weekDates, weekData, paceRows, summary, prevWeekNum, scoreCard) {\n    var sched = ellSchedule(weekData), pacing = ellPaceBars(paceRows), stats = ellSummaryStats(summary, prevWeekNum);\n","\n  function ellWeeklyPage(weekNum, weekDates, weekData, paceRows, summary, prevWeekNum) {\n    var sched = ellSchedule(weekData), pacing = ellPaceBars(paceRows), stats = ellSummaryStats(summary, prevWeekNum);\n"],["\n${ellScoreTable(scoreCard)}      <div style=\"flex:1;min-height:50px;border:2px dashed {{el:red@0.25}};border-radius:4px;position:relative;\n           background:linear-gradient({{el:yellow@0.03}} 1px,transparent 1px);background-size:100% 22px;\">\n","\n      <div class=\"sec-label sec-navy\">Field Intel — Iowa · Jan 2031</div>\n      <table class=\"iowa-table\">\n        <tr><td class=\"subj\">Reading</td>       <td class=\"stat\">GE 3.3</td><td class=\"stat\">33rd</td><td><span class=\"iowa-badge badge-growing\">GROWING</span></td></tr>\n        <tr><td class=\"subj\">Written Expr.</td> <td class=\"stat\">GE 3.6</td><td class=\"stat\">46th</td><td><span class=\"iowa-badge badge-focus\">FOCUS</span></td></tr>\n        <tr><td class=\"subj\">Conventions</td>   <td class=\"stat\">GE 4.1</td><td class=\"stat\">51st</td><td><span class=\"iowa-badge badge-strong\">STRONG</span></td></tr>\n        <tr><td class=\"subj\">Science</td>       <td class=\"stat\">GE 4.2</td><td class=\"stat\">57th</td><td><span class=\"iowa-badge badge-elite\">ELITE</span></td></tr>\n        <tr><td class=\"subj\">Social Studies</td><td class=\"stat\">GE 4.4</td><td class=\"stat\">61st</td><td><span class=\"iowa-badge badge-strong\">STRONG</span></td></tr>\n        <tr><td class=\"subj\">Vocabulary</td>    <td class=\"stat\">GE 5.2</td><td class=\"stat\">72nd</td><td><span class=\"iowa-badge badge-growing\">GROWING</span></td></tr>\n        <tr><td class=\"subj\">Mathematics</td>   <td class=\"stat\">GE 5.7</td><td class=\"stat\">77th</td><td><span class=\"iowa-badge badge-elite\">ELITE</span></td></tr>\n        <tr><td class=\"subj\">Computation</td>   <td class=\"stat\">GE 6.1</td><td class=\"stat\">81st</td><td><span class=\"iowa-badge badge-strong\">STRONG</span></td></tr>\n      </table>\n\n      <div style=\"flex:1;min-height:50px;border:2px dashed {{el:red@0.25}};border-radius:4px;position:relative;\n           background:linear-gradient({{el:yellow@0.03}} 1px,transparent 1px);background-size:100% 22px;\">\n"],["\n  function ellParentPage2(weekNum, weekDates, dayAssignments, scoreCard) {\n    var fullKeys = (dayAssignments || []).map(function (da) {\n","\n  function ellParentPage2(weekNum, weekDates, dayAssignments) {\n    var fullKeys = (dayAssignments || []).map(function (da) {\n"],["    }).join(\"\");\n    var record = (dayAssignments || []).map(function (da) {\n","    }).join(\"\");\n    var iowaFocus = '<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px;\">' +\n      '<div style=\"background:{{el:red@0.08}};border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:var(--tf-red);font-weight:700;margin-bottom:2px;\">CONVENTIONS · 51st %ile · GE 4.1</div><div style=\"font-size:7.5px;color:{{el:g333}};\">Spelling 41% · capital letters 52%. A made-up practice note.</div></div>' +\n      '<div style=\"background:{{el:red@0.08}};border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:var(--tf-red);font-weight:700;margin-bottom:2px;\">WRITTEN EXPR. · 46th %ile · GE 3.6</div><div style=\"font-size:7.5px;color:{{el:g333}};\">A made-up second note.</div></div>' +\n      '<div style=\"background:{{el:blueTint@0.07}};border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:var(--tf-dark);font-weight:700;margin-bottom:2px;\">COGAT VERBAL · 71st %ile</div><div style=\"font-size:7.5px;color:{{el:g333}};\">A made-up reasoning note. \"Read it twice.\"</div></div>' +\n      '<div style=\"background:{{el:blueTint@0.07}};border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:var(--tf-dark);font-weight:700;margin-bottom:2px;\">READING · 33rd %ile · GE 3.3</div><div style=\"font-size:7.5px;color:{{el:g333}};\">Implicit meaning 58%. A made-up reading note.</div></div>' +\n      '</div>';\n    var record = (dayAssignments || []).map(function (da) {\n"],["\n${ellScoreFocus(scoreCard)}      <div class=\"sec-label sec-navy\">📝 Running Record</div>\n      <div style=\"display:flex;flex-direction:column;gap:5px;\">\n","\n      <div class=\"sec-label sec-gold\" style=\"color:var(--tf-dark);\">🎯 Iowa Focus Areas</div>\n      ${iowaFocus}\n\n      <div style=\"height:1px;background:{{el:rule@0.1}};flex-shrink:0;\"></div>\n\n      <div class=\"sec-label sec-navy\">📝 Running Record</div>\n      <div style=\"display:flex;flex-direction:column;gap:5px;\">\n"],["    var day0 = orderedDays[0] || \"monday\";   // NBT_TODAY: the week's briefing and the first brain break go with the first school day\n    var scoreCard = nbScoreCard(ctx.scoreCard);   // NB_SCORECARD: built from the family's test reports, or null\n    pages.push(nbTag(ctx, ellWeeklyPage(wn, weekDates, weekData, paceRows, summary, prevWeek, scoreCard), day0, \"Week overview\"));\n    pages.push(nbTag(ctx, ellBrainBreakPage(0, wn), day0, \"Brain break\"));\n","    var day0 = orderedDays[0] || \"monday\";   // NBT_TODAY: the week's briefing and the first brain break go with the first school day\n    pages.push(nbTag(ctx, ellWeeklyPage(wn, weekDates, weekData, paceRows, summary, prevWeek), day0, \"Week overview\"));\n    pages.push(nbTag(ctx, ellBrainBreakPage(0, wn), day0, \"Brain break\"));\n"],["    var cp1 = ellParentPage1(wn, weekDates, dayAssignments, ctx.weekNotes || []);\n    var cp2 = ellParentPage2(wn, weekDates, dayAssignments, scoreCard);\n","    var cp1 = ellParentPage1(wn, weekDates, dayAssignments, ctx.weekNotes || []);\n    var cp2 = ellParentPage2(wn, weekDates, dayAssignments);\n"]];

// ── the old code's own shapes (verbatim from the file before the change), filled with a card ──────────────────────────────
function py(v) { if (Array.isArray(v)) return "[" + v.map(py).join(", ") + "]"; if (v && typeof v === "object") return "{" + Object.keys(v).map(k => JSON.stringify(k) + ": " + py(v[k])).join(", ") + "}"; return JSON.stringify(v); }
function oldTable(c) { return '      <div class="sec-label sec-navy">Field Intel — Iowa · ' + c.test_date + '</div>\n      <table class="iowa-table">\n' +
  c.iowa.map(r => '        <tr><td class="subj">' + r.subject + '</td>' + " ".repeat(Math.max(0, 14 - r.subject.length)) + '<td class="stat">GE ' + r.ge + '</td><td class="stat">' + r.npr + '</td><td><span class="iowa-badge badge-' + r.flag + '">' + r.flag.toUpperCase() + '</span></td></tr>\n').join("") + '      </table>\n'; }
function oldFocus(c) { return "    var iowaFocus = '<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:6px;\">' +\n" +
  c.focus.map(f => { const red = f.tone === "red"; return "      '<div style=\"background:" + (red ? "{{el:red@0.08}}" : "{{el:blueTint@0.07}}") + ";border-radius:3px;padding:5px 7px;\"><div style=\"font-family:\\'Orbitron\\',sans-serif;font-size:6.5px;color:" + (red ? "var(--tf-red)" : "var(--tf-dark)") + ";font-weight:700;margin-bottom:2px;\">" + f.head + "</div><div style=\"font-size:7.5px;color:{{el:g333}};\">" + f.note + "</div></div>' +\n"; }).join("") + "      '</div>';\n"; }
function mangle(s, A, B) {   // the file before the change → the same file with cards A (6th grade) and B (4th grade) in its tables
  const i = s.indexOf('"iowa_default": '), k = s.indexOf('}}}; // {banks:', i);
  if (i < 0 || k < 0) throw new Error("no 6th-grade table");
  s = s.slice(0, i + 16) + py(A) + s.slice(k + 2);
  const a = s.indexOf('      <div class="sec-label sec-navy">Field Intel — Iowa · '), b = s.indexOf("      </table>\n", a);
  if (a < 0 || b < 0) throw new Error("no 4th-grade table");
  s = s.slice(0, a) + oldTable(B) + s.slice(b + 15);
  const c = s.indexOf("    var iowaFocus = "), d = s.indexOf("      '</div>';\n", c);
  if (c < 0 || d < 0) throw new Error("no 4th-grade focus cards");
  return s.slice(0, c) + oldFocus(B) + s.slice(d + 16);
}

// ── (a) the old file, rebuilt ───────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the old file, rebuilt with made-up numbers");
const R1new = "}}; // {banks:{cogat_verbal,iowa_math,conventions,words,fallback_passages}}";
const R1old = '}, "iowa_default": ' + py(C6old) + "}; // {banks:{cogat_verbal,iowa_math,conventions,words,fallback_passages}, iowa_default}";
let OLDSRC = src, hunksOk = src.split(R1new).length === 2;
HUNKS.forEach(([n, o]) => { if (OLDSRC.split(n).length !== 2) hunksOk = false; else OLDSRC = OLDSRC.replace(n, () => o); });
OLDSRC = OLDSRC.replace(R1new, () => R1old);
ok(hunksOk, HUNKS.length + 1 + " hunks undo the change, each found exactly once");
const BEFORE = "f01a0f75";   // main just before the change
let gitOld = null; try { gitOld = cp.execFileSync("git", ["show", BEFORE + ":notebooks.js"], { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64e6 }).toString(); } catch (e) {}
if (gitOld === null) console.log("  – SKIPPED: git has no " + BEFORE + " here (a copy without history) — the rebuilt old file rests on the hunks");
else {   // hub join 2026-12-02: checked piece by piece, so later changes elsewhere in notebooks.js don't break it (the whole-file match held on the feature's own branch)
  const M = mangle(gitOld, C6old, C4), miss = HUNKS.filter(([n, o]) => o !== "" && M.split(o).length !== 2).map(([n, o]) => o.slice(0, 60));
  ok(!miss.length && M.split(R1old).length === 2, "every piece the hunks put back is in the file before the change (its tables refilled with the same made-up numbers), exactly once", miss);
}
const NB = load(src), OLD = load(OLDSRC);
const kidOf = (N, fn) => Object.keys(N.GENERATORS).find(k => N.GENERATORS[k].build && N.GENERATORS[k].build.name === fn);
const K6 = kidOf(NB, "generateLincoln"), K4 = kidOf(NB, "generateEllis");
ok(K6 && K4 && kidOf(OLD, "generateLincoln") === K6 && kidOf(OLD, "generateEllis") === K4, "the 6th- and 4th-grade builders found (by builder, not by name)");
const testTxt = fs.readFileSync(__filename, "utf8").split("\n").filter(l => !/^const NAMES =/.test(l)).join("\n");
ok(!NAMES.test(testTxt), "this test names no real kid or family", (testTxt.match(NAMES) || [])[0]);
const blk = src.slice(src.indexOf("// NB_SCORECARD_START"), src.indexOf("// NB_SCORECARD_END"));
const hdr = blk.split("\n").filter(l => /^\s*\/\//.test(l)).length;
ok(blk.length > 100 && !NAMES.test(blk) && hdr <= 6, "the NB_SCORECARD block is marked, names no kid, header ≤ 6 comment lines", hdr);

// ── fixtures ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const dates = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const tasksFor = (who) => [].concat.apply([], Object.keys(dates).map(d => [
  { who, day: d, title: "📖 Reading — chapter 4", time: "9:00 AM", mom: "none" }, { who, day: d, title: "🧮 Math — lesson 52", time: "9:30 AM", mom: "required" },
  { who, day: d, title: "✏️ Spelling", time: "10:00 AM", mom: "maybe" }, { who, day: d, title: "🎨 Art", time: "1:00 PM" }]));
const allOn = { allAboutMe: { on: true, days: { monday: true } }, moneyLife: { on: true }, memoryCivics: { on: true, days: { wednesday: true } }, notes: { on: true }, wilderness: { on: true }, brainBreaks: { on: true } };
const base = (who, extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates, tasks: tasksFor(who) }, extraPages: {} }, extra || {});
const full = (who, extra) => base(who, Object.assign({ extraPages: allOn, weekNotes: ["Short day Wednesday."],
  prevSummary: { tasks_done: 20, tasks_total: 25, pct: 80, days_done: 4, carried_over: 2, subjects_done: ["Math", "Art"], subjects_behind: ["Reading"] },
  pace: [{ subject: "Math", pct: 60, status: "ahead" }, { subject: "Reading", pct: 30, status: "behind" }, { subject: "Writing", pct: 45, status: "on" }] }, extra || {}));
const FIX = (who) => ({ plain: base(who), full: full(who), tablet: full(who, { nbPageTags: true }), margin: full(who, { bindingMargin: true }),
  fourDays: full(who, { weekData: { dates: { monday: dates.monday, tuesday: dates.tuesday, wednesday: dates.wednesday, thursday: dates.thursday }, tasks: tasksFor(who) } }) });
const looksOf = (kid) => ((NB.notebookOptions(kid) || {}).looks || []).map(l => l.key);
const sameOut = (a, b) => a.student === b.student && a.parent === b.parent && JSON.stringify(Object.assign({}, a, { student: 0, parent: 0 })) === JSON.stringify(Object.assign({}, b, { student: 0, parent: 0 }));
const pagesOf = (h) => String(h || "").split(/(?=<div class="page[" ])/);

// ── (b) with the card saved → byte for byte the old file ───────────────────────────────────────────────────────────────
console.log("(b) with the card saved → every page byte for byte as before");
[[K6, C6, "6th"], [K4, C4, "4th"]].forEach(([kid, card, g]) => {
  let n = 0, bad = [];
  const F = FIX(kid);
  Object.keys(F).forEach(f => looksOf(kid).forEach(look => {
    const ctx = Object.assign({}, F[f], { notebookTheme: look });
    const o = OLD.generate(kid, ctx), w = NB.generate(kid, Object.assign({}, ctx, { scoreCard: JSON.parse(JSON.stringify(card)) }));
    n++; if (!sameOut(o, w)) bad.push(f + "/" + (look || "own"));
  }));
  ok(!bad.length, "the " + g + "-grade notebook: " + n + " builds (" + Object.keys(F).length + " fixtures × " + looksOf(kid).length + " looks) — student, parent and every cursor identical", bad.slice(0, 4).join(", "));
});
{ // the card as Firebase hands it back (lists as {"0":…,"1":…}) prints the same
  const obj = (c) => { const r = JSON.parse(JSON.stringify(c)); ["iowa", "focus"].forEach(k => { if (r[k]) r[k] = Object.assign({}, r[k]); }); return r; };
  const a = NB.generate(K4, Object.assign(full(K4), { scoreCard: C4 })), b = NB.generate(K4, Object.assign(full(K4), { scoreCard: obj(C4) }));
  const c = NB.generate(K6, Object.assign(full(K6), { scoreCard: C6 })), d = NB.generate(K6, Object.assign(full(K6), { scoreCard: obj(C6) }));
  ok(sameOut(a, b) && sameOut(c, d), "a card read back from the database as numbered keys prints the same as a list");
}
{ const w = NB.generate(K6, Object.assign(full(K6), { scoreCard: C6 })), x = NB.generate(K4, Object.assign(full(K4), { scoreCard: C4 }));
  ok(w.student.indexOf(C6.iowa[3].ge) > 0 && w.student.indexOf(C6.cogat.quantitative) > 0 && w.student.indexOf("Iowa baseline · " + C6.test_date) > 0, "the 6th-grade Weekly Review prints the card's numbers, CogAT line and date");
  ok(x.student.indexOf("Test Scores — Iowa · " + C4.test_date) > 0 && x.student.indexOf("GE " + C4.iowa[7].ge) > 0 && x.parent.indexOf(C4.focus[2].head) > 0 && x.parent.indexOf("🎯 Iowa Focus Areas") > 0, "the 4th-grade Mission Briefing and parent guide print the card's table and focus cards"); }   // "Test Scores" was "Field Intel" until ELPLAIN (2026-12-28, plain words)

// ── (c) no card → only the score block goes ────────────────────────────────────────────────────────────────────────────
console.log("(c) no card → the score block is simply not there");
const NONE = [["absent", undefined], ["null", null], ["empty", {}], ["no rows", { test_date: "May 2031", iowa: [] }], ["a string", "scores"], ["rows without subjects", { iowa: [{ ge: "1.0" }] }]];
const SCORE_WORDS = /Iowa baseline|Why We Work Hard|CogAT: Verbal|Test Scores|class="iowa-table"|iowa-badge badge-|Iowa Focus Areas|%ile/;
[[K6, C6, "6th", { student: 1, parent: 0 }], [K4, C4, "4th", { student: 1, parent: 1 }]].forEach(([kid, card, g, want]) => {
  let bad = [], words = [], same = true;
  Object.keys(FIX(kid)).forEach(f => NONE.forEach(([nm, v]) => {
    const ctx = Object.assign({}, FIX(kid)[f], v === undefined ? {} : { scoreCard: v });
    const w = NB.generate(kid, Object.assign({}, FIX(kid)[f], { scoreCard: card })), o = NB.generate(kid, ctx);
    if (nm !== "absent" && !sameOut(o, NB.generate(kid, FIX(kid)[f]))) same = false;
    ["student", "parent"].forEach(part => {
      const P = pagesOf(w[part]), Q = pagesOf(o[part]);
      const diff = P.length === Q.length ? P.filter((p, i) => p !== Q[i]).length : -1;
      if (diff !== want[part]) bad.push(f + "/" + nm + "/" + part + ":" + diff);
      if (SCORE_WORDS.test(o[part])) words.push(f + "/" + nm + "/" + part + ": " + o[part].match(SCORE_WORDS)[0]);
    });
  }));
  ok(!bad.length, "the " + g + "-grade notebook without a card: only " + (want.parent ? "the Mission Briefing and the second parent page change" : "the Weekly Review changes") + "; every other page byte for byte (" + Object.keys(FIX(kid)).length + " fixtures × " + NONE.length + " ways of having no card)", bad.slice(0, 4).join(", "));
  ok(!words.length, "…and nothing about test scores prints anywhere in it", words.slice(0, 2).join(" | "));
  ok(same, "…a blank, empty, junk or row-less card prints exactly as no card");
});
{ const o = NB.generate(K6, full(K6)).student, w = NB.generate(K6, Object.assign(full(K6), { scoreCard: C6 })).student;
  ok(/grid-template-columns:1fr;/.test(o) && !/grid-template-columns:1fr;/.test(w) && o.indexOf("Last week's stats — Week 11") > 0, "6th grade: last week's stats take the whole green box (one column, no divider)");
  const p = NB.generate(K6, Object.assign(full(K6), { scoreCard: { iowa: C6.iowa } })).student;
  ok(p.indexOf("Iowa baseline</div>") > 0 && !/CogAT: Verbal/.test(p) && p.indexOf(C6.iowa[0].ge) > 0, "a card with no date and no CogAT prints the table alone — no date or CogAT line made up");
  const x = NB.generate(K4, Object.assign(full(K4), { scoreCard: { iowa: C4.iowa } })), y = NB.generate(K4, Object.assign(full(K4), { scoreCard: { focus: C4.focus } }));
  ok(/Test Scores — Iowa<\/div>/.test(x.student) && !/Iowa Focus Areas/.test(x.parent) && !/Test Scores/.test(y.student) && /Iowa Focus Areas/.test(y.parent), "4th grade: the table and the focus cards each print only from their own part of the card");
  const h = NB.generate(K4, Object.assign(full(K4), { scoreCard: { test_date: "<b>", iowa: [{ subject: "A&B<i>", ge: "1", npr: "2", flag: "focus\"><x" }] } })).student;
  ok(h.indexOf("A&amp;B&lt;i&gt;") > 0 && h.indexOf("Iowa · &lt;b&gt;") > 0 && h.indexOf('badge-focusx">FOCUSX<') > 0 && h.indexOf("<i>") < 0, "what the card holds is printed as text, never as page code"); }

// ── (d) every other notebook and the Notebook tab ──────────────────────────────────────────────────────────────────────
console.log("(d) every other notebook and the Notebook tab — unchanged");
{ let bad = [], n = 0;
  Object.keys(NB.GENERATORS).filter(k => k !== K6 && k !== K4).forEach(kid => Object.keys(FIX(kid)).forEach(f => looksOf(kid).forEach(look => [undefined, C6, C4].forEach(card => {
    const ctx = Object.assign({}, FIX(kid)[f], { notebookTheme: look }); n++;
    if (!sameOut(OLD.generate(kid, ctx), NB.generate(kid, card ? Object.assign({}, ctx, { scoreCard: card }) : ctx))) bad.push(kid.length + "/" + f + "/" + (look || "own"));
  }))));
  ok(!bad.length && n > 30, n + " builds of every other notebook (every fixture, every look, with or without a card in hand): byte for byte", bad.slice(0, 4).join(", ")); }
ok(Object.keys(NB.GENERATORS).every(k => JSON.stringify(NB.notebookOptions(k)) === JSON.stringify(OLD.notebookOptions(k))) &&
  JSON.stringify(NB.extraPageCatalog) === JSON.stringify(OLD.extraPageCatalog) && Object.keys(NB).join() === Object.keys(OLD).join(), "the Notebook tab's options for every kid, the extra-page list and the library's API: unchanged");

// ── (e) no typed-in results table in any file the app loads ────────────────────────────────────────────────────────────
console.log("(e) no typed-in results table left in the shipped files");
const SHAPES = [["a typed-in score table field", /iowa_default/], ["a printed grade-equivalent cell", /class="stat">\s*GE\s*\d/], ["a percentile + GE heading", /%ile\s*·\s*GE\s*\d/],
  ["a percentile typed after a number", /\d\s*(th|st|nd|rd)\s*%ile/], ['a "ge" value typed in', /["']?\bge["']?\s*:\s*["']\d/], ['an "npr" value typed in', /["']?\bnpr["']?\s*:\s*["']?\d/],
  ["a CogAT line with a number", /CogAT[^<\n]{0,40}\d+(th|st|nd|rd)\b/]];
const shipped = []; (function walk(d, rel) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
  const r = rel ? rel + "/" + e.name : e.name;
  if (e.isDirectory()) { if (!/^(\.|node_modules$|test_fixtures$)/.test(e.name)) walk(path.join(d, e.name), r); return; }
  if (/\.(js|json|html)$/.test(e.name) && !/^test_/.test(e.name) && fs.statSync(path.join(d, e.name)).size < 40e6) shipped.push(r); }); })(__dirname, "");
const hits = [];
shipped.forEach(r => { const t = fs.readFileSync(path.join(__dirname, r), "utf8"); SHAPES.forEach(([nm, re]) => { if (re.test(t)) hits.push(r + " — " + nm); }); });
ok(shipped.indexOf("notebooks.js") >= 0 && shipped.indexOf("index.html") >= 0 && shipped.length > 50, shipped.length + " shipped files checked (every .js / .json / .html outside the tests)");
ok(!hits.length, "none holds a typed-in test-result table (no score-table field, no GE cell, no percentile heading, no ge/npr value, no CogAT number)", hits.slice(0, 5).join(" | "));
ok(!/LINCOLN_DATA\.iowa|iowaFocus/.test(src) && /var scores = nbScoreCard\(ctx\.scoreCard\)/.test(src) && (src.match(/nbScoreCard\(ctx\.scoreCard\)/g) || []).length === 2, "both builders read the card from ctx — no score table left behind to fall back on");

// ── (f) the app builds the card from the family's test reports ─────────────────────────────────────────────────────────
console.log("(f) the app builds the card from the family's own test reports (made-up reports)");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
{ const a = HTML.indexOf("function haNbContext(kid){"), b = HTML.indexOf("\n}\n", a), body = HTML.slice(a, b);
  ok(a > 0 && body.indexOf('scoreCard:((typeof nbScoreCardCtx==="function")?nbScoreCardCtx(kid):null),') > 0, "haNbContext passes scoreCard = nbScoreCardCtx(kid)");
  ok(!/notebookSettings[^\n]{0,40}scoreCard|scoreCard[^\n]{0,10}notebookSettings/.test(HTML) && !/notebookSettings\/<kid>\/scoreCard/.test(src),
    "no saved copy is read: no notebookSettings score card anywhere in the app or the notebooks");
  ok(!/scoreCard/.test(HTML.replace(body, "")) && (body.replace(/\/\/[^\n]*/g, "").match(/scoreCard/g) || []).length === 1, "nothing else in the app reads the card");
  const blk6 = HTML.slice(HTML.indexOf("// NBSCORECTX_START"), HTML.indexOf("// NBSCORECTX_END"));
  ok(blk6.length > 500 && HTML.indexOf("// SCSTRANDS_END") < HTML.indexOf("// NBSCORECTX_START") && HTML.indexOf("// NBSCORECTX_END") < HTML.indexOf("// SCORES_END") &&
    blk6.split("\n").filter(l => /^\s*\/\//.test(l)).length <= 6 && !NAMES.test(blk6) && !/\.(set|update|remove|push|transaction)\(|db\.ref|localStorage/.test(blk6),
    "the NBSCORECTX block sits in the Scores block after its strand helpers, names no kid, header ≤ 6 lines, writes nothing"); }
const S0 = HTML.indexOf("// SCORES_START"), S1 = HTML.indexOf("// NBSCORECTX_END");
const mkCtx = (rd) => new Function("roadmapData", "esc", "renderAll", HTML.slice(S0, S1) + "\nreturn { card: nbScoreCardCtx, ord: nbScOrd };")(rd, (x) => x, () => {});
const T8 = ["reading", "written_expression", "conventions", "vocabulary", "mathematics", "computation", "social_studies", "science"];
// MADE-UP reports — an older one, a newer one, a CogAT one and totals the card must leave out
const REP = { k1: { scores: {
  "2030-04": { test: "Iowa", date: "2030-04", tests: { reading: { npr: 5, ge: "1.1" }, science: { npr: 6, ge: "1.2" } } },
  "2031-05": { test: "Iowa", date: "2031-05", grade: 4, tests: { reading: { ss: 180, npr: 21, ge: "3.4" }, written_expression: { npr: 13, ge: "3.1" }, conventions: { npr: 2, ge: null },
      vocabulary: { npr: 99, ge: "8.0" }, mathematics: { npr: 11, ge: "3.0" }, computation: { npr: 1, ge: "2.2" }, social_studies: { npr: 12, ge: "3.3" }, science: { npr: 3, ge: "2.5" },
      reading_total: { npr: 0, ge: "0.1" }, math_total: { npr: 0 }, core_composite: { npr: 0 }, complete_composite: { npr: 0 } },
    domains: { computation_whole_numbers: { pct: 31, nat: 60, diff: -29 }, computation_fractions: { pct: 44, nat: 50, diff: -6 }, computation_decimals: { pct: 70, nat: 55, diff: 15 },
      computation_estimation: { pct: 20, nat: 30, diff: -10 }, computation_operations_order: { pct: 25, nat: 26, diff: -1 },
      language_spelling: { pct: 47, nat: 69, diff: -22 }, conventions_capitalization: { pct: 33, nat: 38, diff: -5 }, conventions_punctuation: { pct: 80, nat: 70, diff: 10 },
      mathematics_data_analysis_prob_stats: { pct: 12, nat: 50, diff: -38 }, science_life_science: { pct: 90, nat: 60, diff: 30 } } },
  "2031-05-cogat": { test: "CogAT", date: "2031-05", batteries: { verbal: { sas: 101, npr: 52, stanine: 5 }, quantitative: { sas: 91, npr: 27, stanine: 4 }, nonverbal: { npr: 64 }, composite: { npr: 1 } } } } } };
const F1 = mkCtx(REP), card1 = F1.card("k1");
{ ok([1, 2, 3, 11, 12, 13, 21, 22, 23, 99, 101, 111, 112, 0].map(F1.ord).join() === "1st,2nd,3rd,11th,12th,13th,21st,22nd,23rd,99th,101st,111th,112th,0th", "percentiles print as ordinals (1st 2nd 3rd 11th 12th 13th 21st … 99th)");
  ok(card1 && card1.test_date === "May 2031" && card1.iowa.length === 8 && card1.iowa.every(r => T8.indexOf(r.key) >= 0), "the latest Iowa report is the one used (not the older one), its date as \"May 2031\"; the eight single-subject tests only — no totals or composites");
  ok(card1.iowa.map(r => r.npr).join() === "1st,2nd,3rd,11th,12th,13th,21st,99th" && card1.iowa.map(r => r.key).join() === "computation,conventions,science,mathematics,social_studies,written_expression,reading,vocabulary",
    "rows run lowest percentile first", card1.iowa.map(r => r.npr).join());
  ok(card1.iowa.map(r => r.subject).join("|") === "Computation|Conventions|Science|Mathematics|Social Studies|Written Expr.|Reading|Vocabulary", "subjects carry the labels the pages print");
  ok(card1.iowa[1].ge === "—" && card1.iowa[0].ge === "2.2" && card1.iowa[7].ge === "8.0", "a missing grade equivalent prints \"—\"; a stored one stays text (\"8.0\" keeps its .0)");
  ok(card1.iowa.map(r => r.flag).join() === "focus,growing,growing,growing,growing,growing,growing,elite", "flags by rule: the lowest row is the focus", card1.iowa.map(r => r.flag).join());
  ok(JSON.stringify(card1.cogat) === JSON.stringify({ verbal: "52nd", quantitative: "27th", nonverbal: "64th" }), "the CogAT line comes from the -cogat report's three batteries (not the composite)");
  const fz = card1.focus;
  ok(fz.length === 4 && fz.map(f => f.tone).join() === "red,red,blue,blue" && fz[0].head === "COMPUTATION · 1st %ile · GE 2.2" && fz[1].head === "CONVENTIONS · 2nd %ile" &&
    fz[2].head === "COGAT QUANTITATIVE · 27th %ile" && fz[3].head === "SCIENCE · 3rd %ile · GE 2.5", "focus cards: lowest row, second, the CogAT's lowest battery, third — heads by rule (no GE when the report has none)", fz.map(f => f.head).join(" | "));
  ok(fz[0].note === "Whole Numbers 31% · Estimation 20% · Fractions 44%", "a card's note = that subject's strands below the national average, weakest first, at most three", fz[0].note);
  ok(fz[1].note === "Spelling 47% · Capitalization 33%", "older \"language_\" strands fold into Conventions; strands above average are left out", fz[1].note);
  ok(fz[3].note === "No strand below the national average." && fz[2].note === "SAS 91 · stanine 4", "no strand below average says so plainly; the CogAT card notes its SAS and stanine");
  ok(!JSON.stringify(card1).match(/practice|work on|try |should|focus on/i), "no advice is written in: every word on the card comes from the report or a fixed label"); }
{ const fl = (nprs) => { const t = {}; nprs.forEach((n, i) => t[T8[i]] = { npr: n, ge: "4.0" }); return mkCtx({ k: { scores: { "2031-01": { date: "2031-01", tests: t } } } }).card("k").iowa.map(r => r.npr + ":" + r.flag).join(); };
  ok(fl([1, 39, 40, 69, 70, 89, 90, 100]) === "1st:focus,39th:growing,40th:building,69th:building,70th:strong,89th:strong,90th:elite,100th:elite", "flag rule at its edges: < 40 growing, 40–69 building, 70–89 strong, ≥ 90 elite");
  ok(fl([95, 96]) === "95th:focus,96th:elite", "the lowest row is the focus even when it is high");
  ok(fl([50, 50, 50]) === "50th:focus,50th:building,50th:building" && mkCtx({ k: { scores: { "2031-01": { date: "2031-01", tests: { science: { npr: 5 }, reading: { npr: 5 } } } } } }).card("k").iowa[0].key === "reading", "ties keep the test order"); }
{ const C = (scores) => mkCtx({ k: { scores } }).card("k");
  ok(mkCtx(undefined).card("k") === null && mkCtx(null).card("k") === null && mkCtx({}).card("k") === null && C({}) === null && mkCtx({ k: {} }).card("k") === null, "no reports (or no data yet) → no card");
  const onlyCg = C({ "2031-02-cogat": { date: "2031-02", batteries: { verbal: { npr: 40 } } } });
  ok(onlyCg && onlyCg.iowa.length === 0 && onlyCg.cogat.verbal === "40th" && onlyCg.cogat.quantitative === "" && onlyCg.focus.length === 1 && onlyCg.focus[0].note === "", "a CogAT report alone: no Iowa rows, the batteries it has, one CogAT card");
  const thin = C({ "2031-03": { date: "2031-03", tests: { reading: { npr: 30, ge: "2.0" }, science: { ge: "2.0" }, mathematics: null, vocabulary: { npr: "" }, math_total: { npr: 9 } } } });
  ok(thin && thin.iowa.length === 1 && thin.iowa[0].key === "reading" && thin.cogat === null && thin.focus.length === 1 && thin.test_date === "Mar 2031", "tests the report lacks (or holds no percentile for) are skipped; no CogAT report → no CogAT line");
  const nodate = C({ "2031-11": { tests: { reading: { npr: "45", ge: 3.5 } } }, "garbage": "x" });
  ok(nodate && nodate.test_date === "Nov 2031" && nodate.iowa[0].npr === "45th" && nodate.iowa[0].ge === "3.5", "a report without a date takes its key's month; numbers stored as text read the same");
  ok(C({ "x": { date: "someday", tests: { reading: { npr: 10 } } } }).test_date === "", "a date that is not a month prints none (nothing made up)");
  const nodom = C({ "2031-05": { date: "2031-05", tests: { reading: { npr: 10 }, science: { npr: 20 } }, domains: { science_life_science: { pct: 90, diff: 5 } } } }).focus;
  ok(nodom[0].note === "" && nodom[1].note === "No strand below the national average.", "a subject with no skill areas in the report gets an empty note (no claim); one whose areas are all at or above average says so");
  ok(C({ "2031-05": { date: "2031-05", tests: { reading: { npr: 10 } }, domains: { reading_main_idea: { pct: 1, diff: "x" }, reading_detail: null } } }).focus[0].note === "No strand below the national average.", "a strand without a usable gap is left out"); }
{ const W = NB.generate(K6, Object.assign(full(K6), { scoreCard: card1 })).student, E = NB.generate(K4, Object.assign(full(K4), { scoreCard: card1 }));
  const pg6 = pagesOf(W).find(p => /Iowa baseline/.test(p)) || "", pg4 = pagesOf(E.student).find(p => /Test Scores/.test(p)) || "";
  const six = ["Conventions", "Reading", "Computation", "Mathematics", "Vocabulary"], out = ["Science", "Social Studies", "Written Expr."];
  ok(six.every(s => pg6.indexOf(">" + s + "</div>") > 0) && out.every(s => pg6.indexOf(">" + s + "</div>") < 0) && pg6.indexOf("Iowa baseline · May 2031") > 0 && pg6.indexOf("CogAT: Verbal") > 0,
    "the 6th-grade Weekly Review prints its five subjects (picked by key), the date and the CogAT line");
  ok((pg4.match(/<td class="subj">/g) || []).length === 8 && pg4.indexOf("Test Scores — Iowa · May 2031") > 0 && pg4.indexOf("GE —") > 0 && /badge-growing">GROWING</.test(pg4) && /badge-focus">FOCUS</.test(pg4),
    "the 4th-grade Mission Briefing prints all eight rows");
  const b = NB.generate(K4, Object.assign(full(K4), { scoreCard: Object.assign({}, card1, { iowa: card1.iowa.map((r, i) => i === 3 ? Object.assign({}, r, { flag: "building" }) : r) }) })).student;
  ok(/badge-growing">BUILDING</.test(b), "the 4th-grade page has no \"building\" colour of its own: it wears the growing badge");
  ok(E.parent.indexOf("COGAT QUANTITATIVE · 27th %ile") > 0 && E.parent.indexOf("Whole Numbers 31% · Estimation 20% · Fractions 44%") > 0, "the parent guide prints the focus cards");
  const amp = mkCtx({ k: { scores: { "2031-05": { date: "2031-05", tests: { mathematics: { npr: 4 } }, domains: { mathematics_data_analysis_prob_stats: { pct: 12, diff: -38 } } } } } }).card("k");
  ok(NB.generate(K4, Object.assign(full(K4), { scoreCard: amp })).parent.indexOf("Data, Probability &amp; Statistics 12%") > 0, "strand names print as text (\"&\" escaped)"); }
// a worst-case card for the page-fit check: every row, the longest strand names, three strands on every card
const LONG = mkCtx({ k: { scores: { "2031-05": { date: "2031-05", tests: Object.assign({}, ...T8.map((k, i) => ({ [k]: { npr: 10 + i, ge: "10.9" } }))),
  domains: Object.assign({}, ...["reading_planning_organization", "reading_authors_craft", "reading_identify_analyze_word_parts", "written_expression_planning_organization", "written_expression_usage_grammar",
    "written_expression_authors_craft", "conventions_phono_awareness_decoding", "conventions_capitalization", "conventions_punctuation"].map((k) => ({ [k]: { pct: 100, diff: -99 } }))) },
  "2031-05-cogat": { date: "2031-05", batteries: { verbal: { npr: 99, sas: 160, stanine: 9 }, quantitative: { npr: 99, sas: 160, stanine: 9 }, nonverbal: { npr: 98, sas: 160, stanine: 9 } } } } } }).card("k");
ok(LONG.focus.length === 4 && LONG.focus.filter(f => f.tone === "red").every(f => f.note.split(" · ").length === 3), "a worst-case card (eight rows, three long strand names on every card) is ready for the page-fit check");

// ── (g) page fit in Chrome ─────────────────────────────────────────────────────────────────────────────────────────────
const MEASURE_FN = "function(doc){return Array.from(doc.querySelectorAll('.page')).map(function(pg){var t0=pg.getBoundingClientRect().top;" +
  "return{over:Math.max(pg.scrollHeight-pg.clientHeight,pg.scrollWidth-pg.clientWidth),labels:Array.from(pg.querySelectorAll('.slabel,.sec-label')).map(function(l){return [l.textContent.trim().slice(0,40),Math.round(l.getBoundingClientRect().top-t0)];})};});}";
function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("(g) Chrome page fit — SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sc-out-"));
  const cfg = []; [[K6, C6], [K4, C4]].forEach(([kid, card]) => ["full", "fourDays"].forEach(f => looksOf(kid).forEach(look => [true, false, "rep"].forEach(on => {
    const ctx = Object.assign({}, FIX(kid)[f], { notebookTheme: look }); if (on === true) ctx.scoreCard = card; else if (on) ctx.scoreCard = LONG;
    cfg.push({ kid: kid, g: kid === K6 ? "6th" : "4th", f: f, look: look || "own", on: on, ctx: ctx }); }))));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script src="file://' + file + '"></script><script>\n' +
    "var CFG=" + JSON.stringify(cfg).replace(/</g, "\\u003c") + ",M=" + MEASURE_FN + ";\n" +
    "(async function(){var res=[];for(var c of CFG){var o=window.HoweNotebooks.generate(c.kid,c.ctx);for(var part of ['student','parent']){" +
    "var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=o[part];});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push({g:c.g,f:c.f,look:c.look,on:c.on,part:part,pages:M(d)});f.remove();}}" +
    "document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})().catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e&&e.stack||e)})+'ENDRESULT';});\n</script>");
  let dom = "";
  try {
    dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files",
      "--virtual-time-budget=1800000", "--dump-dom", "file://" + path.join(dir, "m.html")], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024, timeout: 900000 }).toString();
  } catch (e) {
    dom = String((e && e.stdout) || "");
    if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("(g) Chrome page fit — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 160)); return; }
  }
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom);
  let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page fit ran", res ? res.error : "no result in the page"); return; }
  console.log("(g) page fit — Google Chrome headless");
  let pages = 0, maxOver = 0, overAt = "";
  res.forEach(r => r.pages.forEach((p, i) => { pages++; if (p.over > maxOver) { maxOver = p.over; overAt = r.g + " " + r.f + " " + r.look + " " + (r.on === true ? "card" : r.on ? "worst-case card" : "no card") + " " + r.part + " p" + (i + 1); } }));
  ok(res.length === cfg.length * 2 && maxOver <= 0, pages + " pages (both notebooks × 2 fixtures × every look × card / worst-case card from reports / no card × student + parent): none over its sheet (largest " + maxOver + " px" + (overAt ? " — " + overAt : "") + ")");
  // where the other sections sit on the touched pages, card vs no card
  const lab = (g, part, on, pi) => { const r = res.find(x => x.g === g && x.f === "full" && x.look === "own" && x.part === part && x.on === on); return r ? r.pages[pi].labels : []; };
  const pageIdx = (g, part, re) => { const r = res.find(x => x.g === g && x.f === "full" && x.look === "own" && x.part === part && x.on); return r ? r.pages.findIndex(p => p.labels.some(l => re.test(l[0]))) : -1; };
  const shifts = (g, part, re) => { const pi = pageIdx(g, part, re); if (pi < 0) return null; const A = lab(g, part, true, pi), B = lab(g, part, false, pi);
    return B.map(l => { const a = A.find(x => x[0] === l[0]); return [l[0], a ? l[1] - a[1] : null]; }); };
  const s6 = shifts("6th", "student", /Iowa baseline/), s4 = shifts("4th", "student", /Test Scores/), p4 = shifts("4th", "parent", /Iowa Focus/);
  console.log("    6th Weekly Review, no card — label moves (px): " + JSON.stringify(s6));
  console.log("    4th Mission Briefing, no card — label moves (px): " + JSON.stringify(s4));
  console.log("    4th parent page 2, no card — label moves (px): " + JSON.stringify(p4));
  ok(s4 && s4.length >= 4 && s4.every(l => l[1] === 0), "4th Mission Briefing without the card: every other section stays exactly where it was (the notes box takes the space)");
  const rr = p4 ? p4.findIndex(l => /Running Record/.test(l[0])) : -1;
  ok(p4 && rr > 0 && p4.slice(0, rr).every(l => l[1] === 0) && p4.slice(rr).every(l => l[1] < 0 && l[1] === p4[rr][1]), "4th parent page 2 without the card: the answer keys stay put; the Running Record (and what follows it in that column) moves up into the space, together");
  ok(s6 && s6.length >= 3 && s6.every(l => l[1] !== null && l[1] <= 0), "6th Weekly Review without the card: nothing moves down; the sections below the green box move up by at most its lost height");
}
chromeMeasure();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
