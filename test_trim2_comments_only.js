/*
 * TRIM2_COMMENTS_ONLY — proof that page trim 2 (2026-12-01; Mom's "Yes, quiet parts" to: "a session does the same clean-up on
 * those two parts only, with the same proof that no code changed") changed COMMENTS ONLY, and only inside the two marked parts
 * FIXEDCLASS and STARTER_UNITS. The long comment runs moved, verbatim, to NOTES_app_blocks.md; each run keeps a short note in
 * the code (what the code does, whose decision and when, one line per trap or past live problem) ending "More: … § <heading>".
 * Built the same way as test_trim_comments_only.js (trim 1, the Notebooks hub's blocks), which keeps its own checks.
 *
 * What it compares: the trim's index.html against the one just before it.
 *   · before the trim is committed: the working tree's index.html vs HEAD's;
 *   · after: the commit that added NOTES_app_blocks.md vs its first parent (so later work on index.html never trips this test).
 * Checks:
 *   1. With JS comments blanked (perf_budget_measure.js's scanner), trailing spaces cut and whitespace-only lines dropped, the two
 *      files are identical — the code did not change by one character.
 *   2. Outside FIXEDCLASS and STARTER_UNITS the two files are byte for byte identical; the Notebooks hub's blocks nested inside
 *      STARTER_UNITS (trim 1's) are byte for byte identical too.
 *   3. Every `// NAME_START` / `// NAME_END` marker is still there, same names, same order; every marker line is unchanged.
 *   4. Every comment line taken out of the two parts is in NOTES_app_blocks.md verbatim (as many times as it was taken out), and
 *      every "§ <heading>" pointer in the code has its "## <heading>" section and back.
 *   5. Every inline <script> of the current index.html still parses (vm.Script).
 * No git history (a shallow copy) → checks 1–4 are SKIPPED with a note; check 5 always runs. Node only, read-only.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execSync } = require("child_process");
const { scanJs, scriptOnly } = require("./perf_budget_measure.js");
const { markedBlocks, HUB_BLOCKS } = require("./trim_measure.js");

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (extra !== undefined ? "  → " + String(extra).slice(0, 400) : "")); } };
const NOTES = "NOTES_app_blocks.md";
const PARTS = ["FIXEDCLASS", "STARTER_UNITS"];
const git = (args) => execSync("git " + args, { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }).toString();

// index.html with every JS comment blanked (HTML/CSS outside the scripts kept as is), then normalised.
function codeOnly(raw) {
  const js = scriptOnly(raw).text, { cm } = scanJs(js);
  const out = new Array(raw.length);
  for (let k = 0; k < raw.length; k++) out[k] = js[k] === raw[k] ? cm[k] : raw[k];
  return out.join("").split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l !== "");
}
const partRanges = (raw) => markedBlocks(raw).filter((B) => PARTS.includes(B.name)).sort((x, y) => x.a - y.a);
const outsideParts = (raw) => { let s = "", at = 0; for (const B of partRanges(raw)) { s += raw.slice(at, B.a) + "\u0000" + B.name; at = B.b; } return s + raw.slice(at); };
const markers = (raw) => (raw.match(/\/\/ *[A-Z][A-Z0-9_]*_(START|END)\b/g) || []).map((m) => m.replace(/^\/\/ */, ""));
const markerLines = (raw) => raw.split("\n").filter((l) => /^\s*\/\/ *[A-Z][A-Z0-9_]*_(START|END)\b/.test(l));
const hubInside = (raw) => { const P = partRanges(raw); return markedBlocks(raw).filter((B) => HUB_BLOCKS.has(B.name) && P.some((O) => B.a >= O.a && B.b <= O.b)).map((B) => B.name + "\n" + raw.slice(B.a, B.b)).join("\n\u0000\n"); };
const count = (arr) => arr.reduce((m, l) => m.set(l, (m.get(l) || 0) + 1), new Map());

// ── which two snapshots ──────────────────────────────────────────────────────────────────────────────────────────
let before = null, after = null, notes = null, label = "";
try {
  const added = git("log --format=%H --diff-filter=A -- " + NOTES).trim().split("\n").filter(Boolean).pop();
  if (added) {
    before = git("show " + added + "^:index.html"); after = git("show " + added + ":index.html"); notes = git("show " + added + ":" + NOTES);
    label = "the trim commit " + added.slice(0, 8) + " vs its parent";
  } else {
    before = git("show HEAD:index.html"); after = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
    notes = fs.readFileSync(path.join(__dirname, NOTES), "utf8");
    label = "the working tree vs HEAD (trim not committed yet)";
  }
} catch (e) { before = null; }

if (before === null) console.log("\nChecks 1–4 SKIPPED: no git history here (needs the trim commit and its parent).");
else {
  console.log("\nComparing " + label);
  console.log("\n1. Code unchanged (comments blanked, blank lines and trailing spaces normalised)");
  const A = codeOnly(before), B = codeOnly(after);
  let d = 0; while (d < A.length && d < B.length && A[d] === B[d]) d++;
  ok("identical: " + B.length + " code lines", A.length === B.length && d === A.length, "first difference at code line " + (d + 1) + ":\n    was: " + (A[d] || "") + "\n    now: " + (B[d] || ""));
  ok("the trim made the file smaller", Buffer.byteLength(after) < Buffer.byteLength(before), Buffer.byteLength(before) + " → " + Buffer.byteLength(after));

  console.log("\n2. Only FIXEDCLASS and STARTER_UNITS changed");
  ok("both parts present in both, in the same order", partRanges(before).map((x) => x.name).join() === PARTS.join() && partRanges(after).map((x) => x.name).join() === PARTS.join());
  ok("everything outside the two parts is byte for byte the same", outsideParts(before) === outsideParts(after));
  ok("the Notebooks hub's blocks inside them (trim 1's) are byte for byte the same", hubInside(before) === hubInside(after) && hubInside(after).length > 0);

  console.log("\n3. Markers");
  ok("every _START / _END marker, same names, same order (" + markers(after).length + ")", markers(before).join() === markers(after).join());
  ok("every marker line unchanged (" + markerLines(after).length + ")", markerLines(before).join("\n") === markerLines(after).join("\n"));

  console.log("\n4. Nothing lost: every comment line taken out is in " + NOTES + ", verbatim");
  const partText = (raw) => partRanges(raw).map((B) => raw.slice(B.a, B.b)).join("\n");
  const was = count(partText(before).split("\n").filter((l) => /^\s*\/\//.test(l)));
  const now = count(partText(after).split("\n").filter((l) => /^\s*\/\//.test(l)));
  // lines inside the notes' ``` fences
  const fenced = []; notes.split(/^```\s*$/m).forEach((chunk, i) => { if (i % 2 === 1) fenced.push(...chunk.replace(/^\n/, "").replace(/\n$/, "").split("\n")); });
  const inNotes = count(fenced);
  let gone = 0; const missing = [];
  for (const [l, n] of was) { const k = n - (now.get(l) || 0); if (k <= 0) continue; gone += k; if ((inNotes.get(l) || 0) < k) missing.push(l.trim().slice(0, 90)); }
  ok(gone + " comment lines moved, every one in the notes", gone > 0 && !missing.length, missing.slice(0, 5).join(" | "));
  const ptrs = [...new Set((partText(after).match(new RegExp("More: " + NOTES.replace(/\./g, "\\.") + " § ([^\\n]+?)\\.?$", "gm")) || []).map((m) => m.replace(/^.*§ /, "").replace(/\.$/, "")))];
  const heads = (notes.match(/^## (.+)$/gm) || []).map((h) => h.slice(3));
  ok(ptrs.length + " pointers in the code, each with its section", ptrs.length > 0 && ptrs.every((p) => heads.includes(p)), ptrs.filter((p) => !heads.includes(p)).join(" | "));
  ok(heads.length + " sections in the notes, each pointed at from the code", heads.length === ptrs.length && heads.every((h) => ptrs.includes(h)), heads.filter((h) => !ptrs.includes(h)).join(" | "));
}

console.log("\n5. Every inline script of index.html parses");
{
  const raw = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi; let m, n = 0, bad = [];
  while ((m = re.exec(raw))) {
    if (m[1] && /\bsrc\s*=/.test(m[1])) continue;
    n++;
    try { new vm.Script(m[2], { filename: "index.html#script" + n }); } catch (e) { bad.push("script " + n + ": " + e.message); }
  }
  ok(n + " inline scripts parse", n > 0 && !bad.length, bad.join(" | "));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
