/*
 * test_fixtures/mastery_scan.js — the scanner behind test_mastery_readers_pin.js (PLAN_mastery_per_kid_2026-12-15.md, slice 1).
 *
 * Reads the app's code as text and lists every top-level function that touches `masteryData` (the in-memory copy of the
 * `mastery` node), with HOW it reaches in. Nothing here runs the app.
 *
 *   scan(root) → [{file, name, reach:[…], writes:[…]}]
 *     reach  — the sorted, de-duplicated ways the function reads/changes masteryData, each one of
 *                [kid]            one kid's own key, named by a variable (the text inside the brackets, spaces removed)
 *                [kid+"_x"]       one kid's own "_x" record
 *                .history         a record keyed by kid one level down (history, studyLog, gameLog, …) or a family-wide one
 *                whole:keys       walks the node's own keys          whole:alias  hands the whole object to something else
 *                whole:assign     replaces the object                whole:mirror JSON.stringify(masteryData) for the old local copy
 *     writes — the sorted Firebase paths under mastery/ the function writes, kid names replaced by <kid>
 *
 * A local name for the whole object (const md=masteryData, M=masteryData) is followed: md[kid] counts as masteryData[kid].
 * Comments are stripped first, so a function that only MENTIONS masteryData in a comment is not listed.
 */
"use strict";
const fs = require("fs"), path = require("path");

const FILES = ["index.html", "eic.js", "classes.js", "env.js", "games.js", "guest.js", "lessons.js"];   // every app file that names masteryData (pinned by the test)

// every *.js the app ships (not tests, not fixtures) + index.html: the test checks FILES is still the whole list
function appFiles(root) {
  return fs.readdirSync(root).filter(f => f === "index.html" || (/\.js$/.test(f) && !/^test_/.test(f) && f !== "perf_budget_measure.js")).sort();
}

// drop // comments (not the // inside a URL or a string that holds one) and /* … */ blocks
function stripComments(line) {
  let out = "", q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i], n = line[i + 1];
    if (q) { out += c; if (c === "\\") { out += n === undefined ? "" : n; i++; } else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; out += c; continue; }
    if (c === "/" && n === "/") break;
    out += c;
  }
  return out;
}

const DECL = /^(?:async\s+)?function\s*\*?\s*([A-Za-z0-9_$]+)\s*\(/;
const DECL2 = /^(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z0-9_$]+\s*=>)/;

function chunks(text) {
  const lines = text.split("\n"); const out = []; let cur = { name: "(top level)", body: [] };
  lines.forEach(ln => {
    const m = DECL.exec(ln) || DECL2.exec(ln);
    if (m) { out.push(cur); cur = { name: m[1], body: [] }; }
    cur.body.push(stripComments(ln));
  });
  out.push(cur);
  return out.map(c => ({ name: c.name, src: c.body.join("\n").replace(/\/\*[\s\S]*?\*\//g, "") }));
}

// the bracket expression that starts at s[i]==="[" → its inner text
function bracket(s, i) {
  let d = 0, q = null;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (q) { if (c === "\\") j++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; continue; }
    if (c === "[") d++; else if (c === "]") { d--; if (!d) return s.slice(i + 1, j); }
  }
  return s.slice(i + 1, i + 40);
}

// one spelling for "the whole object": (typeof masteryData!=="undefined"&&masteryData)||{} · (masteryData||{}) · a handle function's call
function normal(src, handles) {
  let t = src;
  (handles || []).forEach(h => { t = t.split(h + "()").join("masteryData"); });
  for (let i = 0; i < 4; i++) {
    t = t.replace(/typeof\s+masteryData\s*!==?\s*"undefined"\s*&&\s*masteryData\b(?!\s*[\[.])/g, "masteryData")
         .replace(/(^|[^\w$\])])\(\s*masteryData\s*\)/g, "$1masteryData")
         .replace(/\bmasteryData\s*\|\|\s*\{\s*\}/g, "masteryData")
         .replace(/(^|[^\w$\])])\(\s*masteryData\s*\)/g, "$1masteryData");
  }
  return t;
}
// a function that only hands the whole object back: function _mpMD(){ return (typeof masteryData!=="undefined"&&masteryData)||{}; }
function isHandle(src) { return /^function\s+[\w$]+\(\)\s*\{\s*return\s+masteryData\s*;?\s*\}\s*$/.test(normal(src).trim()); }

function reachOf(src0, handles) {
  if (!/\bmasteryData\b/.test(src0) && !(handles || []).some(h => src0.indexOf(h + "()") >= 0)) return null;
  const src = normal(src0, handles); const reach = new Set();
  if (!/\bmasteryData\b/.test(src)) return null;
  const names = ["masteryData"];
  const al = /([A-Za-z_$][\w$]*)\s*=\s*masteryData\s*(?=[,;\n]|$)/g;
  let m; while ((m = al.exec(src))) { if (names.indexOf(m[1]) < 0) names.push(m[1]); }
  names.forEach(nm => {
    const re = new RegExp("(^|[^\\w$.])" + nm.replace(/\$/g, "\\$") + "\\b", "g");
    let k; while ((k = re.exec(src))) {
      const at = k.index + k[1].length, before = src.slice(Math.max(0, at - 90), at), a0 = src.slice(at + nm.length).replace(/^\s+/, "");
      if (/typeof\s*$/.test(before)) continue;                                              // typeof masteryData — a guard, not a read
      if (a0[0] === "[") { reach.add("[" + bracket(a0, 0).replace(/\s+/g, "") + "]"); continue; }
      if (/Object\.(keys|values|entries)\(\s*$/.test(before) || /\b(in|of)\s+$/.test(before)) { reach.add("whole:keys"); continue; }
      if (/^\.[A-Za-z_]/.test(a0)) { reach.add(/^\.[A-Za-z_][\w]*/.exec(a0)[0]); continue; }
      if (nm !== "masteryData") continue;                                                    // any other use of a local name adds nothing new
      if (/^=[^=]/.test(a0)) { reach.add("whole:assign"); continue; }
      if (/JSON\.stringify\(\s*$/.test(before) && /ha_mastery/.test(before)) { reach.add("whole:mirror"); continue; }
      if (/[\w$]\s*=\s*$/.test(before) && /^([,;\n]|$)/.test(a0)) continue;                 // the line that gives the local name
      if (/^(&&|\|\||!==?|===?|\?)/.test(a0) || /(!|&&|\|\||if\()\s*$/.test(before)) continue;   // "is it there" checks
      reach.add("whole:alias");                                                              // handed on whole: an argument, a return, a compare
    }
  });
  return [...reach].sort();
}

function writesOf(src) {
  const w = new Set(); let i = 0;
  while ((i = src.indexOf('db.ref("mastery', i)) >= 0) {
    let d = 0, j = i + 6, q = null;
    for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === "\\") j++; else if (c === q) q = null; continue; } if (c === '"') { q = c; continue; } if (c === "(") d++; else if (c === ")") { d--; if (!d) break; } }
    const arg = src.slice(i + 7, j); let out = "", k = 0, lit = false;
    // "mastery/"+kid+"_settings/games/"+key → mastery/<v>_settings/games/<v>   (every part that is not a quoted string becomes <v>)
    while (k < arg.length) {
      if (arg[k] === '"') { const e = arg.indexOf('"', k + 1); out += arg.slice(k + 1, e); k = e + 1; lit = true; continue; }
      if (arg[k] === "+" || /\s/.test(arg[k])) { k++; continue; }
      let dd = 0, e = k; for (; e < arg.length; e++) { const c = arg[e]; if (c === "(" || c === "[") dd++; else if (c === ")" || c === "]") dd--; else if (c === '"' && dd > 0) { e = arg.indexOf('"', e + 1); } else if (c === "+" && !dd) break; }
      out += "<v>"; k = e;
    }
    const tail = /^\s*((?:\.child\([^)]*\))*)\.([A-Za-z]+)\(/.exec(src.slice(j + 1, j + 80));
    const op = tail ? tail[2] : "?";
    if (["set", "update", "remove", "transaction", "push"].indexOf(op) >= 0) w.add(op + " " + out);
    i = j;
  }
  return [...w].sort();
}

function scan(root) {
  const out = []; const handles = [];
  FILES.forEach(f => { chunks(fs.readFileSync(path.join(root, f), "utf8")).forEach(c => { if (isHandle(c.src)) handles.push(c.name); }); });
  FILES.forEach(f => {
    const cs = chunks(fs.readFileSync(path.join(root, f), "utf8"));
    cs.forEach(c => {
      const reach = reachOf(c.src, handles); if (!reach) return;
      out.push({ file: f, name: c.name, reach, writes: writesOf(c.src) });
    });
  });
  return out;
}

// the listeners on the mastery node, anywhere in the app's files
function listeners(root) {
  const out = [];
  appFiles(root).forEach(f => {
    fs.readFileSync(path.join(root, f), "utf8").split("\n").forEach((ln, i) => {
      const s = stripComments(ln); const re = /db\.ref\(\s*"(mastery[^"]*)"\s*(\+[^)]*)?\)\s*((?:\.[A-Za-z]+\([^)]*\))*?)\.(on|once)\(/g; let m;
      while ((m = re.exec(s))) out.push({ file: f, path: m[1] + (m[2] ? "<…>" : ""), how: m[4] });
    });
  });
  return out;
}

module.exports = { normal, isHandle, FILES, appFiles, stripComments, chunks, reachOf, writesOf, scan, listeners };
