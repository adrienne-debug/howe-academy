/*
 * test_fixtures/reading_check_out.js — READCHECK (🔎 the reading check and the level names, 2026-12-28) taken out of notebooks.js
 * and index.html (one marked block in each, and the lines that use it), for the control tests that rebuild "the app before" from the tree
 * itself.
 * A tree without READCHECK is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/reading_check_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NB = [
 [
  "    levelName: rkName,   // 🔎 READCHECK: \"Falcon level\", what a child's reading pages say\n",
  ""
 ],
 [
  "    for (var i = 0; i < n; i++) pages.push({ day: on[i], x: (r.gl || (items[i].st && ctx.nbPageTags && !ctx.nbDayOrder)) ? Object.assign({}, items[i], (items[i].st && ctx.nbPageTags && !ctx.nbDayOrder) ? { tab: true } : {}, r.gl ? { gl: r.gl } : {}) : items[i] });   // 🪜 READSTEP: tab = the tablet copy (🖨 Print days asks for the tags too, and for day order: that is paper)\n",
  "    for (var i = 0; i < n; i++) pages.push({ day: on[i], x: (items[i].st && ctx.nbPageTags && !ctx.nbDayOrder) ? Object.assign({}, items[i], { tab: true }) : items[i] });   // 🪜 READSTEP: tab = the tablet copy (🖨 Print days asks for the tags too, and for day order: that is paper)\n"
 ],
 [
  "    var p = x.item || {}, qs = Array.isArray(p.q) ? p.q : [], lv = x.lv || p.lv || \"\", t = rkTier(x, lrTier(lv, p));   // 🔎 READCHECK\n",
  "    var p = x.item || {}, qs = Array.isArray(p.q) ? p.q : [], lv = x.lv || p.lv || \"\", t = lrTier(lv, p);\n"
 ],
 [
  "      luStdHeader(\"Read and Answer · \" + lrEsc(rkLab(x)), cap(day) + \" — Read and answer\", \"read it · think · circle\", cap(day), lrEsc(dateStr), \"📖 I can read!\") +\n",
  "      luStdHeader(\"Read and Answer · \" + lrEsc(x.label || \"\") + \" reading\", cap(day) + \" — Read and answer\", \"read it · think · circle\", cap(day), lrEsc(dateStr), \"📖 I can read!\") +\n"
 ],
 [
  "      '</div>\\n' + luFooter(\"Read and Answer\", \"Week \" + wn + \" · \" + lrEsc(rkLab(x)) + \" · passage \" + x.num + \" of \" + x.of) + '\\n</div>';\n",
  "      '</div>\\n' + luFooter(\"Read and Answer\", \"Week \" + wn + \" · \" + lrEsc(x.label || \"\") + rsFoot(x) + \" · passage \" + x.num + \" of \" + x.of) + '\\n</div>';\n"
 ],
 [
  "      return '  <div class=\"key-section\" style=\"flex-shrink:0;\">\\n    <div class=\"key-head\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of + ' · the page says ' + lrEsc(rkLab(pg.x)) + '</div>\\n' +\n",
  "      return '  <div class=\"key-section\" style=\"flex-shrink:0;\">\\n    <div class=\"key-head\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of + '</div>\\n' +\n"
 ],
 [
  "          ellHeader(\"Read and Answer · \" + o.lab, \"<span class='hl'>\" + o.day.toUpperCase() + \"</span> —\", o.mode === \"back\" ? \"Check\" : \"Read and answer\", \"Week\", ellPad2(o.wn), lrEsc(o.date)) +\n",
  "          ellHeader(\"Read and Answer · \" + o.lab + \" reading\", \"<span class='hl'>\" + o.day.toUpperCase() + \"</span> —\", o.mode === \"back\" ? \"Check\" : \"Read and answer\", \"Week\", ellPad2(o.wn), lrEsc(o.date)) +\n"
 ],
 [
  "          '      <div class=\"header-eyebrow\">Read and Answer · ' + o.lab + '</div>\\n      <div class=\"header-name\">' + o.title + '</div>\\n' +\n",
  "          '      <div class=\"header-eyebrow\">Read and Answer · ' + o.lab + ' reading</div>\\n      <div class=\"header-name\">' + o.title + '</div>\\n' +\n"
 ],
 [
  "          luStdHeader(\"Read and Answer · \" + o.lab, o.title, o.mode === \"back\" ? \"check · circle\" : \"read it · think · write\", cap(o.day), lrEsc(o.date), \"📖 I can read!\") +\n",
  "          luStdHeader(\"Read and Answer · \" + o.lab + \" reading\", o.title, o.mode === \"back\" ? \"check · circle\" : \"read it · think · write\", cap(o.day), lrEsc(o.date), \"📖 I can read!\") +\n"
 ],
 [
  "    var p = x.item || {}, t = rkTier(x, rsTier(x, lrTier(x.lv || p.lv || \"\", p), mode)), lab = lrEsc(rkLab(x));   // 🔎 READCHECK\n",
  "    var p = x.item || {}, t = rsTier(x, lrTier(x.lv || p.lv || \"\", p), mode), lab = lrEsc(x.label || \"\");\n"
 ],
 [
  "      body: lr3Body(p, t, mode, x, look.k), foot: \"Week \" + look.wn + \" · \" + lab + \" · passage \" + x.num + \" of \" + x.of });\n",
  "      body: lr3Body(p, t, mode, x, look.k), foot: \"Week \" + look.wn + \" · \" + lab + rsFoot(x) + \" · passage \" + x.num + \" of \" + x.of });\n"
 ],
 [
  "      return '  <div style=\"flex-shrink:0;\">\\n    <div class=\"lr-khead\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of + ' · the page says ' + lrEsc(rkLab(pg.x)) +\n",
  "      return '  <div style=\"flex-shrink:0;\">\\n    <div class=\"lr-khead\">' + cap(pg.day) + ' — “' + lrEsc(p.title) + '” · ' + lrEsc(pg.x.label) + rsFoot(pg.x) + ' · passage ' + pg.x.num + ' of ' + pg.x.of +\n"
 ],
 [
  "        slHead(\"Read and Answer · \" + o.lab, o.title, cap(o.day), lrEsc(o.date)) +\n",
  "        slHead(\"Read and Answer · \" + o.lab + \" reading\", o.title, cap(o.day), lrEsc(o.date)) +\n"
 ]
];
const IX = [
 [
  "      if(kind===\"reading\"&&typeof rkGrade===\"function\") rkGrade(kid,st);   // 🔎 READCHECK\n",
  ""
 ],
 [
  "  const place=NBLADDER_NOPLACE[kind]?'':(kind===\"reading\"&&typeof rkCardHTML===\"function\")?rkCardHTML(kid):st.lv?'<button onclick=\"nbLadderPlacement(\\''+kid+'\\',\\''+kind+'\\')\" style=\"padding:6px 12px;border-radius:9px;border:1.5px solid #c7d2fe;background:#fff;color:#3730a3;font-size:11.5px;font-weight:800;cursor:pointer;'+F+'\">🖨 Print placement</button>'+\n",
  "  const place=NBLADDER_NOPLACE[kind]?'':st.lv?'<button onclick=\"nbLadderPlacement(\\''+kid+'\\',\\''+kind+'\\')\" style=\"padding:6px 12px;border-radius:9px;border:1.5px solid #c7d2fe;background:#fff;color:#3730a3;font-size:11.5px;font-weight:800;cursor:pointer;'+F+'\">🖨 Print placement</button>'+\n"
 ],
 [
  "  if(typeof rkSvyHTML===\"function\") h+=rkSvyHTML(k);   // 🔎 READCHECK: where the child's reading starts\n",
  ""
 ]
];
function put(s, list, who, S, E) {
  const a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a || s.indexOf(S, a + 1) >= 0) throw new Error("reading_check_out (" + who + "): READCHECK is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  list.forEach(([now, before]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("reading_check_out (" + who + "): not there once — " + now.trim().slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (s.indexOf("READCHECK") >= 0) throw new Error("reading_check_out (" + who + "): a trace of READCHECK is left");
  return s;
}
function nb(s) { return s.indexOf("  // READCHECK_START") < 0 ? s : put(s, NB, "notebooks.js", "  // READCHECK_START", "  // READCHECK_END\n"); }
function out(s) { s = require("./one_grade_out.js").out(s); return s.indexOf("// READCHECK_START") < 0 ? s : put(s, IX, "index.html", "// READCHECK_START", "// READCHECK_END\n"); }
module.exports = { out, nb, controlChain: "2027-01-01a" };
