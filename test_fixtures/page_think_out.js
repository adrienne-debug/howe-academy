/*
 * test_fixtures/page_think_out.js — PAGETHINK (🧠 small notebook changes that ask for thinking, not copying, 2026-12-27) taken out
 * of notebooks.js (one marked block and the lines that use it) and index.html ("Coming up next", the Memory Path sentence), for the
 * control tests that rebuild "the app before" from the tree itself.
 * A tree without PAGETHINK is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/page_think_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NB = [
 [
  "    return '\\n  <div class=\"card card-purple\" style=\"flex-shrink:0;\">\\n    <div class=\"slabel\">📅 From my Calendar drill — cover the months above, then write the answer</div>\\n' +\n",
  "    return '\\n  <div class=\"card card-purple\" style=\"flex-shrink:0;\">\\n    <div class=\"slabel\">📅 From my Calendar drill — write the answer</div>\\n' +\n"
 ],
 [
  "    // PAGETHINK: every look but the original construction notebook (kept word for word) hides the big number until the child has counted\n    var pt = !T.legacyFindLayout; if (pt) numberLab = numberLab.replace(/ · .*$/, \"\") + (lv.nbTeens && n > 10 && n < 20 ? ' · <span style=\"color:var(--ju-green);\">10 and ? more</span>' : \"\");\n    var ptBox = '<span style=\"border:2px dashed var(--ju-green);border-radius:9px;padding:0 9px;\">?</span>';\n    var ptAsk = pt ? \"What sound? Cover it. Now write it! ✏️\" : \"Now you try! ✏️\", ptNum = pt ? \"Cover the numbers. Now write it! ✏️\" : \"Now you try! ✏️\";\n",
  ""
 ],
 [
  "        '        ' + (lv.nbLowercase ? juTrace(l.repeat(3), 46, null, \"0.12em\") : juTrace(U.repeat(3), 46)) + '\\n' +\n        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:3px;\">' + ptAsk + '</div>\\n' +\n",
  "        '        ' + (lv.nbLowercase ? juTrace(l.repeat(3), 46, null, \"0.12em\") : juTrace(U.repeat(3), 46)) + '\\n' +\n        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:3px;\">Now you try! ✏️</div>\\n' +\n"
 ],
 [
  "        // Her ask 10/2: a \"Now you try\" line — written alone, not only traced.\n        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:3px;\">' + ptAsk + '</div>\\n' +\n",
  "        // Her ask 10/2: a \"Now you try\" line — written alone, not only traced.\n        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:3px;\">Now you try! ✏️</div>\\n' +\n"
 ],
 [
  "        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:4px;\">' + ptAsk + '</div>\\n' +\n",
  "        '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-mid);margin-top:4px;\">Now you try! ✏️</div>\\n' +\n"
 ],
 [
  "      '        <div class=\"slabel\"' + (pt ? ' data-num=\"' + number + '\"' : \"\") + '>' + numberLab + '</div>\\n' +\n",
  "      '        <div class=\"slabel\">' + numberLab + '</div>\\n' +\n"
 ],
 [
  "      '          <span class=\"nt-disp\" style=\"font-size:42px;color:var(--ju-green);' + (String(number).length > 1 ? 'letter-spacing:-0.05em;' : '') + '\">' + (pt ? ptBox : number) + '</span>\\n' +\n",
  "      '          <span class=\"nt-disp\" style=\"font-size:42px;color:var(--ju-green);' + (String(number).length > 1 ? 'letter-spacing:-0.05em;' : '') + '\">' + number + '</span>\\n' +\n"
 ],
 [
  "      '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-green);margin-top:7px;\">' + ptNum + '</div>\\n' +\n",
  "      '        <div style=\"font-size:9.5px;font-weight:800;color:var(--ju-green);margin-top:7px;\">Now you try! ✏️</div>\\n' +\n"
 ],
 [
  "      '<div style=\"font-family:\\'Fraunces\\',serif;font-size:14px;font-weight:700;color:' + GD + ';margin-bottom:5px\">' + (sp.cover ? PT_PRACTICE : '🩺 Practice Words — write each one twice, then spell it out loud') + '</div>' +\n",
  "      '<div style=\"font-family:\\'Fraunces\\',serif;font-size:14px;font-weight:700;color:' + GD + ';margin-bottom:5px\">🩺 Practice Words — write each one twice, then spell it out loud</div>' +\n"
 ],
 [
  "    var intro = anyWords ? '<div style=\"font-size:11.5px;color:#4b5563;margin-bottom:8px\">' + (sp.cover ? PT_SAY[3] : 'Write each word three times on its lines. Say the sounds as you write.') + '</div>' : '';\n",
  "    var intro = anyWords ? '<div style=\"font-size:11.5px;color:#4b5563;margin-bottom:8px\">Write each word three times on its lines. Say the sounds as you write.</div>' : '';\n"
 ],
 [
  "    if (kind === \"tell\") { if (old.length) p.a = at(old, st.wk); else p.above = true; }   // PAGETHINK: its story is printed above\n",
  "    if (kind === \"tell\" && old.length) p.a = at(old, st.wk);\n"
 ],
 [
  "      if (now.length && old.length) p.a = at(now, st.wk);\n      p.b = ptPair(p.a, old, pool, st.wk) || ((now.length && old.length) ? at(old, st.wk) : at(pool, st.wk + 1));   // PAGETHINK\n",
  "      if (now.length && old.length) { p.a = at(now, st.wk); p.b = at(old, st.wk); }\n      else p.b = at(pool, st.wk + 1);\n"
 ],
 [
  "      return box(head(\"🔍 Compare two\", nm(p.a) + \" and \" + nm(p.b) + (p.little ? \" — tell a grown-up. They write what you say.\" : \"\")) + row(\"One way they go together:\", 21) + row(\"One way they are different:\", 21));\n",
  "      return box(head(\"🔍 Compare two\", nm(p.a) + \" and \" + nm(p.b) + (p.little ? \" — tell a grown-up. They write what you say.\" : \"\")) + row(\"One way they are alike:\", 21) + row(\"One way they are different:\", 21));\n"
 ],
 [
  "      return box(head(\"🧠 Tell it back\", p.little ? (p.above ? \"Cover the cards above! \" : \"No peeking! \") + \"Tell a grown-up one thing you remember about \" + nm(p.a) + \". They write it:\" : (p.above ? \"Cover the cards above! \" : \"No peeking! \") + \"Write one thing you remember about \" + nm(p.a) + \":\") + row(\"\", 21) + row(\"\", 21));\n",
  "      return box(head(\"🧠 Tell it back\", p.little ? \"No peeking! Tell a grown-up one thing you remember about \" + nm(p.a) + \". They write it:\" : \"No peeking! Write one thing you remember about \" + nm(p.a) + \":\") + row(\"\", 21) + row(\"\", 21));\n"
 ],
 [
  "    return { title: \"My Words\", cover: true, sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] };\n",
  "    return { title: \"My Words\", sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] };\n"
 ],
 [
  "    if (secs.length) h += '<div style=\"height:14px;font-size:10.5px;line-height:14px;color:#4b5563;' + one + '\">' + (sp.cover ? PT_SAY[3] : 'Write each word three times on its lines. Say the sounds as you write.') + '</div>';\n",
  "    if (secs.length) h += '<div style=\"height:14px;font-size:10.5px;line-height:14px;color:#4b5563;' + one + '\">Write each word three times on its lines. Say the sounds as you write.</div>';\n"
 ],
 [
  "      '<div style=\"height:22px;' + serif + 'font-size:13px;font-weight:700;color:' + GD + ';line-height:18px;' + one + '\">' + (sp.cover ? PT_PRACTICE : '🩺 Practice Words — write each one twice, then spell it out loud') + '</div>' +\n",
  "      '<div style=\"height:22px;' + serif + 'font-size:13px;font-weight:700;color:' + GD + ';line-height:18px;' + one + '\">🩺 Practice Words — write each one twice, then spell it out loud</div>' +\n"
 ],
 [
  "    return spellNbPages({ weekNum: wn, spelling: { title: \"My Words\", cover: true, sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] } }, UNIT_INSERT_THEMES.lucy)\n",
  "    return spellNbPages({ weekNum: wn, spelling: { title: \"My Words\", sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] } }, UNIT_INSERT_THEMES.lucy)\n"
 ],
 [
  "      ((o.calAsks && o.calAsks.length) ? lbCard(lbLabel(\"From my Calendar drill — cover the months above, then write the answer\") + o.calAsks.map(function (q) {   // NB_CALPATH\n",
  "      ((o.calAsks && o.calAsks.length) ? lbCard(lbLabel(\"From my Calendar drill — write the answer\") + o.calAsks.map(function (q) {   // NB_CALPATH\n"
 ],
 [
  "    return spellNbPages({ weekNum: wn, spelling: { title: \"My Words\", cover: true, sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] } }, lbT())\n",
  "    return spellNbPages({ weekNum: wn, spelling: { title: \"My Words\", sections: [{ label: \"This week's sight words\", words: list }], practice: words.practice || [] } }, lbT())\n"
 ],
 [
  "    return lbPage(wd + \" — Brain break\", lbEsc(o.name) + \"’s notebook · \" + lbEsc(o.grade), \"🧠 \" + b.title, ptFun(o.band) ? \"Just for fun, skip any time\" : \"Challenge \" + (pos + 1), \"Week \" + o.wn, b.body, [lbEsc(o.name) + \" · Brain Break\", \"Week \" + o.wn + \" · after \" + wd]);\n",
  "    return lbPage(wd + \" — Brain break\", lbEsc(o.name) + \"’s notebook · \" + lbEsc(o.grade), \"🧠 \" + b.title, \"Challenge \" + (pos + 1), \"Week \" + o.wn, b.body, [lbEsc(o.name) + \" · Brain Break\", \"Week \" + o.wn + \" · after \" + wd]);\n"
 ],
 [
  "    var brk = ptBreaks(o.band, o.days, o.wn), nb = brk.length;   // PAGETHINK\n    if (!last) { if (bbOn && brk.indexOf(i) >= 0) parts.push(nbTag(o.ctx, bbBreakPage(o, i), o.day, \"Brain break\")); return; }\n    if (bbOn && i > 0) o.guide.push([\"🧠\", \"Brain Breaks — \" + nb + \" puzzle page\" + (nb === 1 ? \"\" : \"s\") + \", \" + (nb === i ? \"one after each school day but the last\" : \"just for fun, so skip any of them\") + \"; the answers are at the back (Notebook tab ▸ Extra pages).\"]);\n",
  "    if (!last) { if (bbOn) parts.push(nbTag(o.ctx, bbBreakPage(o, i), o.day, \"Brain break\")); return; }\n    if (bbOn && i > 0) o.guide.push([\"🧠\", \"Brain Breaks — \" + i + \" puzzle page\" + (i === 1 ? \"\" : \"s\") + \", one after each school day but the last; the answers are at the back (Notebook tab ▸ Extra pages).\"]);\n"
 ],
 [
  "    var T = lbT(), blocks = ptBreaks(o.band, o.days, o.wn).map(function (i) {   // PAGETHINK\n      var b = bbBreak(o.band, o.wn, i), day = o.days[i];\n      return '<div style=\"padding:6px 0;border-bottom:1px solid ' + T.GP + ';font-size:11.5px;line-height:1.5;color:' + LB_INK + ';\"><b style=\"color:' + T.GD + ';\">' + (ptFun(o.band) ? \"After \" : \"Challenge \" + (i + 1) + \" · after \") + cap(day) + '</b>' +\n",
  "    var T = lbT(), blocks = o.days.slice(0, -1).map(function (day, i) {\n      var b = bbBreak(o.band, o.wn, i);\n      return '<div style=\"padding:6px 0;border-bottom:1px solid ' + T.GP + ';font-size:11.5px;line-height:1.5;color:' + LB_INK + ';\"><b style=\"color:' + T.GD + ';\">Challenge ' + (i + 1) + ' · after ' + cap(day) + '</b>' +\n"
 ],
 [
  "    lbMpWeek = ptMathWeek(lbMpWeek, function (ctx) {   // PAGETHINK: the grade of a library notebook's child who is on × ÷ or past it, else 0\n      var P = (ctx && ctx.mathPlay) || {}, lv = parseInt(P.level, 10); if (!(lv >= 1)) lv = parseInt(P.stage, 10);\n      return (MPG_BANDS[MPG_LIB] && lv >= 7) ? parseInt(String(ctx.grade || \"\"), 10) || 0 : 0;\n    });\n",
  ""
 ],
 [
  "    [\"Write each word three times on its lines. Say the sounds as you write.\", \"Write each word two times. Say the sounds as you write.\"],\n    [PT_SAY[3], PT_SAY[2]]   // PAGETHINK\n",
  "    [\"Write each word three times on its lines. Say the sounds as you write.\", \"Write each word two times. Say the sounds as you write.\"]\n"
 ],
 [
  "      if (one) pg = pg.split(\"Write each word three times on its lines.\").join(\"Write each word.\").split(PT_SAY[3]).join(PT_SAY[1]);   // PAGETHINK\n",
  "      if (one) pg = pg.split(\"Write each word three times on its lines.\").join(\"Write each word.\");\n"
 ],
 [
  "      more(\"✏️ More room — your best words again\", CU_BIG, 1, 2);   // PAGETHINK\n",
  "      more(\"✏️ More room — your best words again\", CU_BIG, 1, 3);\n"
 ],
 [
  "      more(\"✏️ More room — write \" + (k === 1 && !o.review ? \"this letter\" : \"these letters\") + (words.length ? \" and words\" : \"\") + \" again, as neat as you can\", CU_BIG, 1, 2);   // PAGETHINK\n",
  "      more(\"✏️ More room — write \" + (k === 1 && !o.review ? \"this letter\" : \"these letters\") + (words.length ? \" and words\" : \"\") + \" again, as neat as you can\", CU_BIG, 1, 6);\n"
 ],
 [
  "      memwHead(\"🧠 Memory Path · memory skills\", \"Memory skills\", \"Optional, 2 or 3 minutes a day\", \"Week \" + o.wn + (o.dates ? \" · \" + memwEsc(o.dates) : \"\")), body,\n",
  "      memwHead(\"🧠 Memory Path · memory skills\", \"Memory skills\", \"2 or 3 minutes a day\", \"Week \" + o.wn + (o.dates ? \" · \" + memwEsc(o.dates) : \"\")), body,\n"
 ]
];
const IX = [
 [
  "  // PAGETHINK (Adrienne 2026-12-27, \"Start the fixes\"): \"Coming up next\" never shows cards from stages below the child's own (a 5th grader's page listed seed and stem). A child on Mom's own path keeps the old list.\n  const _kst=((u.kidStage||{})[kid])||null, _ks=(_kst&&!_kst.route)?Number(_kst.stage)||0:0;\n",
  ""
 ],
 [
  "    else if(next.length<6&&!(_ks>0&&Number(c.stage)>0&&Number(c.stage)<_ks)) next.push({name:c.name,portrait:base.portrait}); });\n",
  "    else if(next.length<6) next.push({name:c.name,portrait:base.portrait}); });\n"
 ],
 [
  "        :'The tap also turns on the \\u{1F3A4} Memory Path for '+nm+': two or three minutes of memory skills a day, starting at level '+lv+' of 6'+what+'. You pick any poems to learn by heart later. The memory skills page is optional, and \\u{1F4CF} Level turns it off.')+'</div>';\n",
  "        :'The tap also turns on the \\u{1F3A4} Memory Path for '+nm+': two or three minutes of memory skills a day, starting at level '+lv+' of 6'+what+'. You pick any poems to learn by heart later.')+'</div>';\n"
 ]
];
function put(s, list, who) {
  list.forEach(([now, before]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("page_think_out (" + who + "): not there once — " + now.trim().slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (s.indexOf("PAGETHINK") >= 0) throw new Error("page_think_out (" + who + "): a trace of PAGETHINK is left");
  return s;
}
function nb(s) {
  if (s.indexOf("PAGETHINK") < 0) return s;
  const S = "  // PAGETHINK_START", E = "  // PAGETHINK_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a || s.indexOf(S, a + 1) >= 0) throw new Error("page_think_out: PAGETHINK is not one marked block");
  return put(s.slice(0, a) + s.slice(b + E.length), NB, "notebooks.js");
}
function out(s) { return s.indexOf("PAGETHINK") < 0 ? s : put(s, IX, "index.html"); }
module.exports = { out, nb, controlChain: "2026-12-31a" };
