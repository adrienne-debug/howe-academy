// 🧩 UNITXPDAYS — the days for unit pages sit in the 📄 Extra pages menu (his ask 2026-12-23: "the unit pages if i could
// assign a day like the extra pages and it all in that same menu"). Run: node test_unit_xp_days.js
//   • one row for each unit that prints pages for THIS child, five day chips each, in the Extra pages card
//   • a tap makes the one write the unit card's chips always made (notebookSettings/<kid>/unitDays/<unit>) and nothing else
//   • the block itself writes nothing; Mom only; a child with units but no extra pages still gets the menu
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + String(d).slice(0, 300) : "")); } }
const count = (s, sub) => s.split(sub).length - 1;
const block = (n) => { const a = html.indexOf("// " + n + "_START"), b = html.indexOf("// " + n + "_END"); if (a < 0 || b < a) throw new Error("no block " + n); return html.slice(a, b); };
function fnSrc(name) {
  const a = html.indexOf("\nfunction " + name + "("); if (a < 0) throw new Error("no function " + name);
  const lines = html.slice(a + 1).split("\n"), out = [lines[0]];
  if (!/\{\s*$/.test(lines[0]) && /\}\s*(\/\/.*)?$/.test(lines[0])) return out[0];
  for (let i = 1; i < lines.length; i++) { const l = lines[i]; if (/^[^\s}]/.test(l)) break; out.push(l); if (/^\}/.test(l)) break; }
  return out.join("\n");
}

console.log("the block");
const B = block("UNITXPDAYS");
ok(count(html, "// UNITXPDAYS_START") === 1 && count(html, "// UNITXPDAYS_END") === 1, "index.html: one UNITXPDAYS block");
const code = B.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|HA_LS/.test(code), "the block writes nothing itself (no database, no device storage)");
ok(!/\b(julian|lincoln|ellis|lucy|caleb|howe|dewalt|burris)\b/i.test(code), "no child's or family's name in the block");
ok(html.indexOf("\u{1F500}") < 0, "no 🔀 in index.html");
const RN = fnSrc("renderNotebook");
ok(count(RN, "nbUxpRowsHtml(sel)") === 1 && /xpRows\+\(\(typeof nbUxpRowsHtml==="function"\)\?nbUxpRowsHtml\(sel\):""\)\+'<\/div>';/.test(RN), "the unit rows are drawn inside the Extra pages card, after the extra pages");
ok(count(RN, "nbUxpCardHtml(sel)") === 1 && /if\(!xpHtml && typeof nbUxpCardHtml==="function"\) xpHtml=nbUxpCardHtml\(sel\);/.test(RN), "a child with no extra pages still gets the card");
ok(count(html, "nbUxpRowsHtml(") === 3 && count(html, "nbUxpCardHtml(") === 2, "drawn from the Notebook tab only");

function sandbox(o) {
  o = o || {};
  const writes = [], draws = [];
  const ctx = {
    console, JSON, Object, String, Array,
    notebookSettings: o.settings || {},
    unitStudies: {
      frogs: { id: "frogs", title: "Frogs & Toads", emoji: "🐸", enrolled: { kida: true, kidb: true } },
      kings: { id: "kings", title: "Kings <b>& \"Queens\"", enrolled: { kida: true } },
      facts: { id: "facts", title: "Math Fluency Path", emoji: "🧮", nbInsert: false, enrolled: { kida: true } },
      space: { id: "space", title: "Space", emoji: "🚀", enrolled: { kidb: true } },
      "o'dd": { id: "o'dd", title: "Odd id", enrolled: { kidc: true } }
    },
    _mom: o.mom !== false, tab: "notebook",
    HA_LS: { setItem: (k, v) => writes.push(["ls", k]) },
    db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]) }) },
    document: { getElementById: () => ({}) }
  };
  ctx.momHere = () => ctx._mom;
  ctx.renderNotebook = () => draws.push(1);
  vm.createContext(ctx);
  vm.runInContext(["esc", "utsJ", "haKidUnits", "nbUnitDays", "nbUnitDayToggle"].map(fnSrc).join("\n") + "\n" + B, ctx);
  ctx.writes = writes; ctx.draws = draws;
  return ctx;
}
const rowsOf = (h) => h.split('class="nbuxp-row"').slice(1);
const calls = (h) => (h.match(/onclick="nbUnitDayToggle\([^"]*\)"/g) || []);

console.log("the rows");
let S = sandbox({ settings: { kida: { unitDays: { frogs: { tuesday: true, thursday: true } } } } });
let h = S.nbUxpRowsHtml("kida");
ok(rowsOf(h).length === 2, "one row for each unit that prints pages for this child (2 of the 3 the child is in)", rowsOf(h).length);
ok(h.indexOf("Frogs &amp; Toads") > 0 && h.indexOf("Math Fluency Path") < 0 && h.indexOf("Space") < 0, "a unit with its pages off, and another child's unit, get no row");
ok(h.indexOf("🧩 Unit pages") > 0 && count(h, 'id="nbuxp-rows"') === 1, "under a “Unit pages” heading, once");
ok(calls(h).length === 10 && rowsOf(h).every((r) => calls(r).length === 5), "five day chips a row");
ok(["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => h.indexOf("nbUnitDayToggle('kida','frogs','" + d + "')") > 0), "each chip names the child, the unit and its day");
const frog = rowsOf(h)[0], onN = count(frog, "Assigned — tap to clear");
ok(onN === 2 && count(rowsOf(h)[1], "Assigned — tap to clear") === 0, "the days already set show as ticked (Tue + Thu for one unit, none for the other)", onN);
ok(h.indexOf("<b>&") < 0 && h.indexOf("Kings &lt;b&gt;&amp; &quot;Queens&quot;") > 0, "a unit's name is shown as plain text");
ok(h.indexOf("\u{1F4D8} Kings") > 0, "a unit with no picture of its own gets the book");
const odd = sandbox().nbUxpRowsHtml("kidc");
ok(odd.indexOf("nbUnitDayToggle('kidc','o\\'dd','monday')") > 0, "an odd unit id can't break the button");

console.log("a tap");
S.nbUnitDayToggle("kida", "kings", "wednesday");
const sets = S.writes.filter((w) => w[0] === "set");
ok(sets.length === 1 && sets[0][1] === "notebookSettings/kida/unitDays/kings" && JSON.stringify(sets[0][2]) === '{"wednesday":true}', "one targeted write: notebookSettings/<kid>/unitDays/<unit>", JSON.stringify(sets));
ok(S.draws.length === 1, "the tab redraws once");
h = S.nbUxpRowsHtml("kida");
ok(count(rowsOf(h)[1], "Assigned — tap to clear") === 1 && JSON.stringify(S.nbUnitDays("kida", "kings")) === '{"wednesday":true}', "the row shows the new day, read from the same place the unit card's chips read");
S.nbUnitDayToggle("kida", "kings", "wednesday");
const last = S.writes.filter((w) => w[0] === "set").pop();
ok(last[1] === "notebookSettings/kida/unitDays/kings" && last[2] === null, "clearing the last day removes just that unit's days");
ok(JSON.stringify(S.notebookSettings.kida.unitDays.frogs) === '{"tuesday":true,"thursday":true}', "the other unit's days are untouched");

console.log("who sees it");
ok(sandbox({ mom: false }).nbUxpRowsHtml("kida") === "" && sandbox({ mom: false }).nbUxpCardHtml("kida") === "", "not Mom: no rows, no card");
const kid = sandbox({ mom: false }); kid.nbUnitDayToggle("kida", "frogs", "monday");
ok(kid.writes.length === 0, "…and a tap from a kid's device writes nothing");
ok(sandbox().nbUxpRowsHtml("kidz") === "" && sandbox().nbUxpCardHtml("kidz") === "", "a child in no unit: nothing added");
const card = sandbox().nbUxpCardHtml("kidb");
ok(count(card, 'id="nbxp-card"') === 1 && card.indexOf("📄 Extra pages") > 0 && rowsOf(card).length === 2, "a child with units but no extra pages gets the Extra pages card with the unit rows");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
