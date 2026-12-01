/*
 * TRIM_COMMENTS_ONLY — proof that the Notebooks-hub page trim (2026-12-01; Mom's "Yes, start trim" to "a session finds safe
 * size to take out of the page without changing how anything works") changed COMMENTS ONLY, in the hub's own blocks only.
 * The long block headers moved, verbatim, to NOTES_notebook_hub_blocks.md; each block keeps a short header pointing there.
 *
 * What it compares: the trim's index.html against the one just before it.
 *   · before the trim is committed: the working tree's index.html vs HEAD's;
 *   · after: the commit that added NOTES_notebook_hub_blocks.md vs its first parent (so later work on index.html never
 *     trips this test — it always looks at those two fixed snapshots).
 * Checks:
 *   1. With JS comments blanked (perf_budget_measure.js's scanner, its `cm` copy: comments blanked, strings kept), trailing
 *      spaces cut and whitespace-only lines dropped, the two files are identical — the code did not change by one character.
 *   2. Outside the hub's blocks (trim_measure.js HUB_BLOCKS) the two files are byte for byte identical.
 *   3. Every `// NAME_START` / `// NAME_END` marker is still there, same names, same order; each END line is unchanged.
 *   4. Every comment line taken out of a hub block is in NOTES_notebook_hub_blocks.md verbatim, under that block's heading.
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
const NOTES = "NOTES_notebook_hub_blocks.md";
const git = (args) => execSync("git " + args, { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }).toString();

// index.html with every JS comment blanked (HTML/CSS outside the scripts kept as is), then normalised.
function codeOnly(raw) {
  const js = scriptOnly(raw).text, { cm } = scanJs(js);
  const out = new Array(raw.length);
  for (let k = 0; k < raw.length; k++) out[k] = js[k] === raw[k] ? cm[k] : raw[k];
  return out.join("").split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l !== "");
}
// the hub's blocks, outermost only, as [a, b) ranges
function hubRanges(raw) {
  const hub = markedBlocks(raw).filter((B) => HUB_BLOCKS.has(B.name));
  return hub.filter((B) => !hub.some((P) => P !== B && B.a >= P.a && B.b <= P.b)).sort((x, y) => x.a - y.a);
}
const outsideHub = (raw) => { let s = "", at = 0; for (const B of hubRanges(raw)) { s += raw.slice(at, B.a) + "\u0000" + B.name; at = B.b; } return s + raw.slice(at); };
const markers = (raw) => (raw.match(/\/\/ *[A-Z][A-Z0-9_]*_(START|END)\b/g) || []).map((m) => m.replace(/^\/\/ */, ""));
const endLines = (raw) => raw.split("\n").filter((l) => /^\s*\/\/ *[A-Z][A-Z0-9_]*_END\b/.test(l));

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

  console.log("\n2. Only the hub's blocks changed");
  ok("the same hub blocks in both, in the same order", hubRanges(before).map((x) => x.name).join() === hubRanges(after).map((x) => x.name).join());
  ok("everything outside the hub's blocks is byte for byte the same", outsideHub(before) === outsideHub(after));

  console.log("\n3. Markers");
  ok("every _START / _END marker, same names, same order (" + markers(after).length + ")", markers(before).join() === markers(after).join());
  ok("every _END line unchanged", endLines(before).join("\n") === endLines(after).join("\n"));
  ok("every _START line still begins with its marker", (after.match(/^\/\/ *[A-Z][A-Z0-9_]*_START\b/gm) || []).length === (before.match(/^\/\/ *[A-Z][A-Z0-9_]*_START\b/gm) || []).length);

  console.log("\n4. Nothing lost: every comment line taken out of a hub block is in " + NOTES + ", verbatim");
  const bBefore = Object.fromEntries(markedBlocks(before).filter((x) => HUB_BLOCKS.has(x.name)).map((x) => [x.name, before.slice(x.a, x.b)]));
  const bAfter = Object.fromEntries(markedBlocks(after).filter((x) => HUB_BLOCKS.has(x.name)).map((x) => [x.name, after.slice(x.a, x.b)]));
  const section = (name) => { const i = notes.indexOf("\n## " + name + "\n"); if (i < 0) return null; const j = notes.indexOf("\n## ", i + 4); return notes.slice(i, j < 0 ? notes.length : j); };
  const hubB = markedBlocks(before).filter((x) => HUB_BLOCKS.has(x.name));
  const inside = (name) => { const P = hubB.find((x) => x.name === name); return hubB.filter((K) => K !== P && K.a >= P.a && K.b <= P.b).map((K) => K.name); };
  let missing = [], trimmed = 0;
  for (const name of Object.keys(bBefore)) {
    const keep = new Set((bAfter[name] || "").split("\n"));
    const gone = bBefore[name].split("\n").filter((l) => /^\s*\/\//.test(l) && !keep.has(l));
    if (!gone.length) continue;
    trimmed++;
    const sec = section(name);
    if (!sec) { missing.push(name + ": no section"); continue; }
    const secLines = new Set([name].concat(inside(name)).map(section).filter(Boolean).join("\n").split("\n"));   // a nested block's lines sit in its own section
    gone.forEach((l) => { if (!secLines.has(l)) missing.push(name + ": " + l.slice(0, 90)); });
  }
  ok(trimmed + " trimmed blocks: every line moved is in its block's section", trimmed > 0 && !missing.length, missing.slice(0, 5).join(" | "));
  const pointers = Object.keys(bAfter).filter((n) => section(n)).every((n) => bAfter[n].indexOf(NOTES + " § " + n) >= 0);
  ok("each trimmed block's header points at its section", pointers);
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
