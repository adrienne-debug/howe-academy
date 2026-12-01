/*
 * trim_measure.js — read-only size report for index.html (the Notebooks-hub page trim, 2026-12-01; Mom's "Yes, start
 * trim"). Prints: total bytes; JS comment bytes; and every marked block (`// NAME_START … // NAME_END`) with its total
 * bytes and the comment bytes inside it, largest comment bytes first. Blocks the Notebooks study hub owns are marked "hub".
 * Comments are found with perf_budget_measure.js's scanner (inline <script> bodies only; HTML/CSS comments not counted).
 * A nested block (NSSHAPES inside NSSOURCE) is counted in its parent too; "own" excludes nested blocks.
 *   node trim_measure.js            → top 40
 *   node trim_measure.js --all      → every block
 *   node trim_measure.js --hub      → hub blocks only
 *   node trim_measure.js --json     → machine-readable
 *   node trim_measure.js --file X   → measure another copy of index.html (e.g. one from `git show`)
 * Never writes anything.
 */
const fs = require("fs");
const path = require("path");
const { scanJs, scriptOnly } = require("./perf_budget_measure.js");

// The Notebooks study hub's own blocks (when unsure a block is the hub's, it is NOT listed here).
const HUB_BLOCKS = new Set([
  "NSSOURCE", "NSSHAPES", "NUMCHECKBTN", "NSROW", "MFP_NUM100", "NSGAMES", "NSSPRINT", "NSLADLVL",
  "NB_NUMSTAGE_WIRE", "NB_FOLLOWDRILL_WIRE", "NBT_TODAY", "NBLEVEL", "NBNEEDS", "NB_COUNTPIC", "NB_CUSTOM",
  "NB_CUSTOM_COPY", "NB_LOOKPICK", "NB_LOOKS2", "NBLADDER", "NBLADNUM", "NBLADREAD", "NBLADREAD3",
  "NBLADTAB_SAY", "NBLADTAB_WF",
]);

// Comment ranges [a, b) in the script-only text (cm has comments blanked, so a "/" blanked in cm starts one).
function commentRanges(js, cm) {
  const out = [];
  for (let k = 0; k < js.length; k++) {
    if (js[k] !== "/" || cm[k] !== " ") continue;
    if (js[k + 1] === "/") { let e = js.indexOf("\n", k); if (e < 0) e = js.length; out.push([k, e]); k = e; }
    else if (js[k + 1] === "*") { let e = js.indexOf("*/", k + 2); e = e < 0 ? js.length : e + 2; out.push([k, e]); k = e - 1; }
  }
  return out;
}

// Every marked block: { name, a, b } where a = start of the _START line, b = end of the _END line.
function markedBlocks(raw) {
  const blocks = [], re = /\/\/ *([A-Z][A-Z0-9_]*)_START\b/g;
  let m;
  while ((m = re.exec(raw))) {
    const name = m[1];
    const endRe = new RegExp("\\/\\/ *" + name + "_END\\b", "g");
    endRe.lastIndex = m.index;
    const e = endRe.exec(raw);
    if (!e) continue;
    const a = raw.lastIndexOf("\n", m.index) + 1;
    let b = raw.indexOf("\n", e.index); if (b < 0) b = raw.length;
    blocks.push({ name, a, b });
  }
  return blocks;
}

function measureIndex(raw) {
  const js = scriptOnly(raw).text, { cm } = scanJs(js);
  const ranges = commentRanges(js, cm);
  const bytes = (a, b) => Buffer.byteLength(raw.slice(a, b), "utf8");
  // prefix sums of comment bytes per char position (for fast range queries)
  const cAt = new Float64Array(raw.length + 1);
  const isC = new Uint8Array(raw.length);
  for (const [a, b] of ranges) for (let k = a; k < b; k++) isC[k] = 1;
  for (let k = 0; k < raw.length; k++) {
    const cc = raw.charCodeAt(k);
    const w = cc < 0x80 ? 1 : cc < 0x800 ? 2 : (cc >= 0xd800 && cc < 0xdc00) ? 4 : (cc >= 0xdc00 && cc < 0xe000) ? 0 : 3;
    cAt[k + 1] = cAt[k] + (isC[k] ? w : 0);
  }
  const commentBytes = (a, b) => cAt[b] - cAt[a];
  const blocks = markedBlocks(raw).map(B => Object.assign(B, {
    hub: HUB_BLOCKS.has(B.name), line: raw.slice(0, B.a).split("\n").length,
    bytes: bytes(B.a, B.b), comment: commentBytes(B.a, B.b),
  }));
  for (const B of blocks) {
    const kids = blocks.filter(K => K !== B && K.a >= B.a && K.b <= B.b);
    const top = kids.filter(K => !kids.some(P => P !== K && K.a >= P.a && K.b <= P.b));
    B.nested = blocks.some(P => P !== B && B.a >= P.a && B.b <= P.b);
    B.ownComment = B.comment - top.reduce((s, K) => s + K.comment, 0);
  }
  return { total: Buffer.byteLength(raw, "utf8"), comment: commentBytes(0, raw.length), blocks };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const fi = args.indexOf("--file");
  const file = fi >= 0 ? args[fi + 1] : path.join(__dirname, "index.html");
  const r = measureIndex(fs.readFileSync(file, "utf8"));
  let rows = r.blocks.slice().sort((x, y) => y.comment - x.comment);
  if (args.includes("--hub")) rows = rows.filter(B => B.hub);
  if (args.includes("--json")) {
    console.log(JSON.stringify({ total: r.total, comment: r.comment, blocks: rows.map(B =>
      ({ name: B.name, hub: B.hub, line: B.line, bytes: B.bytes, comment: B.comment, ownComment: B.ownComment, nested: B.nested })) }, null, 1));
    process.exit(0);
  }
  if (!args.includes("--all") && !args.includes("--hub")) rows = rows.slice(0, 40);
  const kb = n => (n / 1024).toFixed(1) + " KB";
  const hubAll = r.blocks.filter(B => B.hub && !B.nested);
  console.log("index.html: " + r.total + " bytes (" + kb(r.total) + "); JS comments " + r.comment + " bytes (" + kb(r.comment) + ")");
  console.log("marked blocks: " + r.blocks.length + "; hub blocks: " + r.blocks.filter(B => B.hub).length +
    " holding " + kb(hubAll.reduce((s, B) => s + B.comment, 0)) + " of comments in " + kb(hubAll.reduce((s, B) => s + B.bytes, 0)));
  console.log("  " + "block".padEnd(28) + "hub".padEnd(5) + "line".padStart(7) + "bytes".padStart(10) + "comment".padStart(10) + "  %");
  for (const B of rows) console.log("  " + (B.name + (B.nested ? " (nested)" : "")).padEnd(28) + (B.hub ? "hub" : "").padEnd(5) +
    String(B.line).padStart(7) + String(B.bytes).padStart(10) + String(B.comment).padStart(10) + "  " + Math.round(100 * B.comment / Math.max(1, B.bytes)) + "%");
}

module.exports = { measureIndex, markedBlocks, commentRanges, HUB_BLOCKS };
