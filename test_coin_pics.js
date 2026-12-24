// 🪙 COINPICS — the coins are pictures of real American coins, in the drill and in the notebooks.
// Andrew 2026-12-23, on seeing the drawn coins on Lucy's Date in Coins page: "can we make the coins look like real american
// coins money i think this would be confusing". Made-up cards only. Run: node test_coin_pics.js
//   1. index.html: one COINPICS block, dated; four pictures; monCoin shows the picture at the same true sizes; "" for any other word
//   2. notebooks.js: one NB_COINPICS block; the same four pictures; a page carries each picture once however many coins it shows
//   3. nothing else on a notebook page changes; a kid with no coin cards prints exactly as before
//   4. the fixture: test_fixtures/coin_pics_out.js takes it all out
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/coin_pics_out.js");
const HTML = require("./test_fixtures/money_sense_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), NBSRC = require("./test_fixtures/money_sense_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 💰 MONEYSENSE (2026-12-24: stages 8–15 on this path, its own test_money_sense.js) comes out first, so this file still tests the path as it was
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 500) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const COINS = ["Penny", "Nickel", "Dime", "Quarter"];
const mon = (src) => { const a = src.indexOf("const MON_COINS="), b = src.indexOf("const STARTER_UNITS={"); return new Function(src.slice(a, b) + "; return { monCoin, monVis, pics: (typeof MON_PICS === 'object') ? MON_PICS : null };")(); };
// a WebP file's own header: RIFF….WEBP, and its size
const webp = (b64) => { const buf = Buffer.from(b64, "base64"); return buf.toString("base64") === b64 && buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP" && buf.readUInt32LE(4) + 8 === buf.length ? buf.length : 0; };

console.log("\n1. index.html");
const A = "// COINPICS_START", B = "// COINPICS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// MONEYPATH_END") && HTML.indexOf(B) < HTML.indexOf("const STARTER_UNITS={") && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START"), "one COINPICS block, under the Money Path and above the starter list");
ok(/2026-12-23/.test(blk) && /United States Mint/.test(blk) && /NOTES_app_blocks\.md § COINPICS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, names the Mint as the source, points at the notes; nothing in it writes; no 🔀");
const M = mon(HTML), M0 = mon(OLDHTML);
ok(M.pics && J(Object.keys(M.pics)) === J(COINS) && COINS.every(c => webp(M.pics[c]) > 3000 && webp(M.pics[c]) < 12000) && new Set(COINS.map(c => M.pics[c])).size === 4, "four pictures, one per coin, each a whole WebP file of 3–12 KB", COINS.map(c => M.pics && webp(M.pics[c])));
{ const svg = COINS.map(c => M.monCoin(c, 100)), wd = s => parseInt(/width="(\d+)"/.exec(s)[1], 10);
  ok(svg.every((s, i) => /^<svg /.test(s) && s.split("<svg").length === 2 && s.indexOf('<image href="data:image/webp;base64,' + M.pics[COINS[i]] + '"') > 0 && !/<path|<text/.test(s)), "monCoin is one picture of the coin (no drawing, no words added)");
  ok(COINS.every(c => [36, 40, 56, 72, 100, 200].every(px => wd(M.monCoin(c, px)) === wd(M0.monCoin(c, px)) && new RegExp('height="' + wd(M.monCoin(c, px)) + '"').test(M.monCoin(c, px)))) && wd(svg[2]) < wd(svg[0]) && wd(svg[0]) < wd(svg[1]) && wd(svg[1]) < wd(svg[3]), "every coin is the size it was: true to size next to the others (dime < penny < nickel < quarter)");
  ok(svg.every(s => /<circle [^>]*fill="none" stroke="#[0-9a-f]{6}"/.test(s)), "a thin rim, so a silver coin does not fade into white paper");
  ok(M.monCoin("Dollar", 100) === "" && M.monCoin("", 100) === "" && M.monCoin(null) === "" && M0.monCoin("Dollar", 100) === "", "any other word still shows nothing");
  const v = M.monVis("How much is 2 dimes, 1 nickel and 4 pennies?");
  ok(v.split("<svg").length === 8 && v.split(M.pics.Dime).length === 3 && v.split(M.pics.Penny).length === 5 && !/\d|¢/.test(v.replace(/<[^>]+>/g, "")), "a counting card shows its own coins as pictures and still never the total"); }
ok(once(HTML, 'if(it.subject==="Coins"&&typeof monCoin==="function"&&monCoin(it.prompt,72)) return') && once(HTML, 'bigVis=monVis(it.prompt)||"";'), "the drill's big card and the tap-the-right-one tiles are untouched: they call the same monCoin");
ok(OLDHTML.length < HTML.length && HTML.length - OLDHTML.length < 50000 && J(M0.monCoin("Penny", 80)).indexOf("<path") > 0, "it adds under 50 KB to index.html; the drawn coin is still there behind it");

console.log("\n2. notebooks.js");
const a = NBSRC.indexOf("  // NB_COINPICS_START"), e = NBSRC.indexOf("  // NB_COINPICS_END\n"), nblk = NBSRC.slice(a, e);
ok(a > 0 && e > a && once(NBSRC, "// NB_COINPICS_START") && a > NBSRC.indexOf("  // NB_MONEYPATH_END") && /2026-12-23/.test(nblk) && /United States Mint/.test(nblk) && !FB.test(nblk), "one NB_COINPICS block under NB_MONEYPATH, dated, writes nothing");
ok(COINS.every(c => once(nblk, c + ': "' + M.pics[c] + '"')), "the notebook's four pictures are the drill's, byte for byte");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const NB = load(NBSRC), OLD = load(OLDNB);
const C = (sub, p, s) => ({ subject: sub, prompt: p, status: s || "active" });
const W = { dates: { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, weekDates: "December 14–18, 2026" };
const ctx = (kid, items, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: W.weekDates, weekData: { dates: W.dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
const LIB = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
const gen = (N, kid, items) => N.generate(kid, ctx(kid, items, kid === "zed" ? LIB : null));
const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
const all = COINS.map(c => C("Coins", c)).concat(COINS.map(c => C("Money", "How much is a " + c.toLowerCase() + " worth?")), [C("Money", "How many cents are in a dollar?"), C("Money", "What is your change when you pay a quarter for a 15 cent eraser?")]);
const two = [C("Coins", "Penny", "introduction"), C("Coins", "Nickel", "introduction")];
const GUIDE = { julian: "Grown-Up Guide — Date in Coins", lucy: "Teaching Companion — Date in Coins", zed: "Parent guide — Date in Coins" };
["julian", "lucy", "zed"].forEach(k => {
  const g = gen(NB, k, all), o = gen(OLD, k, all), pg = page(g.student, "Date in Coins — Week"), po = page(o.student, "Date in Coins — Week");
  const uses = (pg.match(/<use href="#mn-pic-(\w+)" xlink:href="#mn-pic-\1"\/>/g) || []).length, drawn = (po.match(/<svg /g) || []).length;
  ok(pg && uses === drawn && uses >= 22 && !/<path d="M33 30H67/.test(pg), k + " · every coin on the page (" + uses + ") is now a picture; none is the old drawing", [uses, drawn]);
  ok(COINS.every(c => pg.split(M.pics[c]).length === 2 && once(pg, '<symbol id="mn-pic-' + c + '"')) && once(pg, 'class="mn-pics"') && pg.indexOf('class="mn-pics"') < pg.indexOf("mn-find") && pg.indexOf('class="mn-pics"') > pg.indexOf('class="mn-b"'), k + " · the page carries each picture once, inside its own body, however many coins point at it");
  ok(pg.length - po.length < 48000 && g.student.split("data:image/webp").length === 5, k + " · so the whole notebook grows by four small pictures, not one per coin", pg.length - po.length);
  { const strip = h => h.replace(/  <svg class="mn-pics"[\s\S]*?<\/svg>\n/, "").replace(/<svg ([^>]*)>[\s\S]*?<\/svg>/g, "<svg $1></svg>");
    ok(strip(g.student) === strip(o.student) && g.student.split('<div class="page-label">').length === o.student.split('<div class="page-label">').length, k + " · nothing else on any page moved: same coins, same sizes, same order, same words"); }
  const kp = page(g.parent, GUIDE[k]);
  ok(once(kp, "Coin pictures: United States coin images from the United States Mint.") && g.parent.replace(" Coin pictures: United States coin images from the United States Mint.", "") === o.parent && pg.indexOf("United States Mint") < 0, k + " · the Mint's credit line is on the grown-up's page (only), and nothing else there changed");
  const g2 = gen(NB, k, two), p2 = page(g2.student, "Date in Coins — Week");
  ok(once(p2, '<symbol id="mn-pic-Penny"') && once(p2, '<symbol id="mn-pic-Nickel"') && /<use href="#mn-pic-(Dime|Quarter)"/.test(p2) === (p2.indexOf('<symbol id="mn-pic-Dime"') > 0 || p2.indexOf('<symbol id="mn-pic-Quarter"') > 0) && (p2.match(/<use href="#mn-pic-(\w+)"/g) || []).every(u => p2.indexOf('<symbol id="mn-pic-' + /pic-(\w+)/.exec(u)[1] + '"') > 0), k + " · coin names only: every coin shown has its picture on the page, and a coin not shown is not carried");
  ok(J(gen(NB, k, all)) === J(g), k + " · a reprint is the same page");
});

console.log("\n3. Everyone else");
{ const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]], other = [{ subject: "Colors", prompt: "Red", status: "active" }];
  ok(kids.every(([k, ex]) => J(NB.generate(k, ctx(k, other, ex))) === J(OLD.generate(k, ctx(k, other, ex))) && NB.generate(k, ctx(k, other, ex)).student.indexOf("mn-pic") < 0), "with no coin cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before, with no picture in it"); }

console.log("\n4. The fixture");
ok(!/COINPICS|MON_PICS|monCoinDrawn|image\/webp/.test(OLDHTML.slice(OLDHTML.indexOf("// MONEYPATH_START"), OLDHTML.indexOf("const STARTER_UNITS={"))) && FX.out(OLDHTML) === OLDHTML, "test_fixtures/coin_pics_out.js takes COINPICS out of index.html");
ok(!/NB_COINPICS|MN_PICS|mn-pic-/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && /NB_MONEYPATH_START/.test(OLDNB) && /NB_MONEYCHANGE_START/.test(OLDNB), "…and NB_COINPICS out of notebooks.js, leaving the Money Path's blocks");
{ const mp = fs.readFileSync(path.join(__dirname, "test_fixtures", "money_path_out.js"), "utf8");
  ok(/coin_pics_out\.js"\)\.out\(s\)/.test(mp) && /coin_pics_out\.js"\)\.nb\(s\)/.test(mp) && !/mnCoin|MN_PICS/.test(require("./test_fixtures/money_path_out.js").nb(NBSRC)), "the Money Path's own fixture takes this out first"); }
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("coin_pics_out.js") >= 0 && FX.controlChain > require("./test_fixtures/money_change_out.js").controlChain, "control_chain.js finds it, ahead of Making change");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
