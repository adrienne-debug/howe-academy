/*
 * test_cookbook.js — COOKBOOK: the kitchen's five short pages (Menu · Recipes · Pantry · Shopping · Prep), tonight's card on Mom's Day and Dad's Day
 * (her words 2026-12-28: "It needs to look more appealing and a little bit more high-end, and the organization needs to be not so long on the
 * page, but be able to pull up little things at a time maybe"; of three looks, "cookbook"). The whole app runs on a made-up family
 * (test_fixtures/kitchen_world.js) and is tapped by its own buttons; nothing real is read or written.
 *   run: node test_cookbook.js
 */
"use strict";
const fs = require("fs"), path = require("path"), World = require("./test_fixtures/kitchen_world.js"); let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x === undefined ? "" : "  (" + JSON.stringify(x).slice(0, 700) + ")")); } };
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), body = h => h.slice(h.indexOf('<div class="ckb'));
const EMO = /[\u2600-\u26FF\u2B50]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]/, D1 = "2026-12-29", D2 = "2026-12-30", T0 = "2026-12-28";
(async () => {
  let W = await World(); const J = e => JSON.parse(W.run("JSON.stringify(" + e + ")")), go = async p => { W.run("ckbGo('" + p + "')"); await W.settle(150); }, id = n => J("Object.keys(kitMeals).find(k=>kitMeals[k].name===" + JSON.stringify(n) + ")");
  console.log("1. five short pages");
  const rows = {}; for (const p of ["menu", "recipes", "pantry", "grocery", "prep"]) { await go(p); const h = body(W.html()), t = W.text(h); rows[p] = (h.match(/class="ckb-row/g) || []).length; ok(p + ": drawn, with no emoji", t.length > 80 && !EMO.test(t), (t.match(EMO) || [])[0]); }
  ok("closed, each list is a dozen rows or so (Menu 9, Recipes 10, Pantry 9)", rows.menu <= 9 && rows.recipes <= 12 && rows.pantry <= 10, rows);
  ok("opening pages writes nothing", !W.writes().length);
  await W.tap("Pantry"); ok("the row's own buttons: Pantry", /What's in the house/.test(W.text()) && J("ckbPage") === "pantry"); await W.tap("Menu"); ok("…and back to Menu, remembered on this device", J("ckbPage") === "menu" && J("HA_LS.getItem('ha_ckb_page')") === "menu");
  console.log("2. the week");
  let t = W.text(body(W.html())); ok("tonight is open: dish, side, first step, breakfast, lunch, snacks", ["Lemon Herb Chicken & Potatoes", "Garden salad", "4:30 PM: Heat the oven to 425", "Banana Oat Pancakes", "Grilled Cheese & Tomato Soup", "Apples and cheese"].every(x => t.indexOf(x) >= 0), t.slice(0, 500));
  await W.tap("Slow Cooker Pot Roast"); t = W.text(body(W.html())); ok("one tap on Wednesday opens it under itself, with dinners that suit it", /Wed 30\nSlow Cooker Pot Roast\nTwo days before/.test(t) && /Swap in/i.test(t), t.slice(300, 900));
  await W.tap("Beef and Broccoli"); await W.settle(500); await W.tap("Replace", "pop"); ok("a second tap asks and a third changes the dinner (KITSWAP), one write to that day", J("kitPlan['" + D2 + "'].mid") === id("Beef and Broccoli") && W.db.get("kitchen/plan/" + D2).mid === id("Beef and Broccoli"));
  ok("breakfast and lunch stay on the day", J("kitPlan['" + D2 + "'].l.mid") === id("Tomato Basil Soup")); let w = W.writes(); ok("only that day was written", w.length > 0 && w.every(x => x.indexOf("kitchen/plan/" + D2) > 0), w);
  W.run("ckbGo('menu')"); await W.tap("We ate it"); ok("We ate it is one tap", W.pop().length > 0 || W.writes().some(x => /kitchen\/plan\/2026-12-28/.test(x))); W.run("grPopClose()"); W.writes();
  W = await World(); W.run("ckbGo('menu')"); await W.settle(100); ["Push to the next day", "Move it", "Did not happen", "Label the day", "Change"].forEach(x => ok("tonight still has: " + x, W.buttons(body(W.html())).some(b => b.text === x)));
  W.run("ckbPick('" + D1 + "')"); await W.settle(100); ["See every dinner", "Type it in", "Take it off", "Label the day"].forEach(x => ok("a later day still has: " + x, W.buttons(body(W.html())).filter(b => b.text === x).length > 0));
  await W.tap("See every dinner"); ok("every dinner, on request", /Mushroom Risotto/.test(W.text()));
  console.log("3. recipes");
  W = await World(); W.run("ckbGo('recipes')"); await W.settle(100); await W.tap("Quick dinners"); t = W.text(); ok("a group opens to its recipes, quickest first", /Quick dinners\n8\nBlack Bean Quesadillas\n15 min/.test(t), t.slice(300, 700));
  W.run("window.pageYOffset=640"); await W.tap("Beef and Broccoli"); t = W.text(); ok("one recipe: ingredients and method", /1\.5 lb flank steak/.test(t) && /Steam the broccoli/.test(t)); await W.tap("2×"); ok("2× doubles the amounts", /3 lb flank steak/.test(W.text()));
  await W.tap("What the family thinks"); ok("votes are a tap away", /Nora\nLoves it/.test(W.text())); let at = 0; W.dev.ctx.scrollTo = (x, y) => { at = y; }; await W.tap("Quick dinners"); ok("Back goes to the same group, at the same spot", /Quick dinners\n8\n/.test(W.text()) && at === 640, at);
  W.run("ckbLibFind('ricotta')"); ok("search reads ingredients too", W.run("Object.keys(kitMeals).filter(k=>kitLibMatch(kitMeals[k])).length") === 1); W.run("ckbLibFind('')");
  W.run("kitOpenRecipe(" + JSON.stringify(id("Baked Ziti")) + ")"); await W.settle(100); W.writes(); await W.tap("Delete"); ok("Delete asks first", W.asked.length === 1 || W.pop().length > 0); W.writes();
  W.run("kitEditMeal(" + JSON.stringify(id("Trail Mix")) + ")"); await W.settle(100); ok("the editor: name, both boxes and Save", ["kit-name", "kit-ing", "kit-steps"].every(k => W.html().indexOf('id="' + k + '"') > 0) && /2 c almonds\n1 c raisins/.test(W.html()) && W.buttons().some(b => /Save/.test(b.text)));
  console.log("4. pantry and staples");
  W = await World(); W.run("ckbGo('pantry')"); await W.settle(100); await W.tap("Fridge"); ok("a place opens to its food", /Fridge\n13/.test(W.text())); await W.tap("Staples"); ok("only one place is open at a time", (W.html().match(/aria-expanded="true"/g) || []).length === 1);
  W.writes(); await W.tap("Butter"); ok("…and stays in its place in the list while it's open", (x => x.indexOf("\nButter\n") > x.indexOf("\nMilk\n"))(W.text()) && J("(ckbStOrd||[]).indexOf(" + JSON.stringify(J("Object.keys(kitStaples).find(k=>kitStaples[k].name==='Butter')")) + ")") === 4); w = W.writes(); ok("a staple is one tap: have → low", w.length >= 1 && w.every(x => /kitchen\/staples\//.test(x)), w);
  const old = J("ckbGone().length"); ok("the old food is counted once", typeof old === "number"); W.asked.length = 0; W.run("ckbMore('pantry')"); ok("More: import, print", /Import a list/.test(W.text(W.pop())) && /Print the pantry/.test(W.text(W.pop())));
  if (old) { W.writes(); await W.tap("Clear old and used up food", "pop"); ok("clearing old food asks before anything goes", !W.writes().length || W.asked.length > 0, W.asked); } W.run("grPopClose()");
  console.log("5. shopping");
  W = await World(); W.run("ckbGo('grocery')"); await W.settle(100); t = W.text(body(W.html())); ok("a thing with no store shows once, under To sort", t.split("Birthday candles").length === 2, t.split("Birthday candles").length - 1);
  W.writes(); await W.tap("Put in the cart: Green beans"); w = W.writes(); ok("the circle puts it in the cart", J("grData.items.g1.done") === true && w.every(x => /kitchen\/grocery\/items\/g1/.test(x)), w);
  await W.tap("Take Asparagus off the list"); ok("✕ still takes it off in one tap", !J("Object.keys(grData.items)").includes("g2")); await W.tap("Store mode"); ok("Store mode asks which store you are at", /Which store are you at/.test(W.text(W.pop()))); await W.tap("Aldi", "pop"); ok("…then big rows, a running total and a way out", J("!!grBig") && /in the cart/.test(W.text()) && W.buttons().some(b => b.text === "Done shopping")); W.run("grBig=false;grPopClose()");
  W.run("ckbMore('shop')"); t = W.text(W.pop()); ["List from a photo", "Read a receipt", "Copy the list", "Print the list", "My stores", "Order day"].forEach(x => ok("More still has: " + x, t.indexOf(x) >= 0)); W.run("grPopClose()"); W.run("ckbMore('menu')"); t = W.text(W.pop()); ["Fill my week", "Saved rotations", "Import a week", "Last 14 days", "Print the week"].forEach(x => ok("Menu's More has: " + x, t.indexOf(x) >= 0)); W.run("grPopClose()");
  console.log("6. every button goes somewhere");
  const names = new Set(), bad = new Set(), scan = h => W.buttons(h).forEach(b => (b.on.match(/(?<![.\w$'])([A-Za-z_$][\w$]*)\s*\(/g) || []).forEach(n => { n = n.replace(/\s*\($/, ""); if (/^(if|function|return|typeof|for|while|catch|new|switch)$/.test(n) || names.has(n)) return; names.add(n); if (W.run("typeof " + n) !== "function") bad.add(n); }));
  for (const wide of [390, 1280]) { W = await World({ w: wide }); const each = async c => { W.run(c); await W.settle(60); scan(W.html()); if (W.pop()) { scan(W.pop()); W.run("grPopClose()"); } };
    for (const c of ["ckbGo('menu')", "ckbPick('" + D1 + "')", "ckbMore('menu')", "ckbSetPanel('rot')", "ckbSetPanel('log')", "ckbWeekImport()", "ckbGo('recipes')", "ckbGrp='d';ckbDraw()", "ckbMore('recipes')", "ckbSetPanel('labels')", "ckbSetPanel('')", "ckbImport()", "kitOpenRecipe('r01')", "ckbFold={rem:1,votes:1,plan:1};ckbDraw()", "kitEditMeal('r01')", "kitCancelEdit()", "ckbGo('pantry')", "ckbPlace='pantry';ckbDraw()", "ckbPlace='staples';ckbDraw()", "ckbPlace='usuals';ckbDraw()", "ckbMore('pantry')", "panRowSheet('p1')", "ckbGo('grocery')", "ckbMore('shop')", "ckbSetPanel('order')", "ckbSetPanel('kids')", "grMgrToggle()", "grQsToggle()", "ckbGo('prep')", "ckbFold.batch=1;ckbDraw()", "mpGoto('plan')", "mpGoto('dad')"]) await each(c);
    ok((wide > 999 ? "computer" : "phone") + ": nothing threw", !W.sched.errors.length, W.sched.errors.slice(0, 2)); if (wide > 999) { W.run("ckbGo('menu')"); ok("computer: the list on the left, the day beside it", /class="ckb-two"/.test(W.html())); } }
  ok(names.size + " functions behind the buttons, all there", names.size > 60 && !bad.size, [...bad]);
  console.log("7. who may change things");
  W = await World(); W.run("momHere=()=>false; kitEatGate=()=>false; 1"); t = W.text(W.run("ckbMenu()")); ok("not Mom: the week to look at, with nothing to change it", /Lemon Herb/.test(t) && !/Change|We ate it|Move it|Fill my week|Label the day/.test(t), t.slice(0, 400));
  W = await World(); W.run("mpGoto('dad')"); await W.settle(200); t = W.text(); ok("Dad's Day has the same dinner card and the week", /Tonight's dinner/i.test(t) && /This week's dinners/.test(t) && /What's in the house/.test(t));
  W = await World(); W.run("hhWords=()=>true; ckbGo('grocery'); ckbMore('shop')"); await W.settle(100); ok("a household with no school: no Kids who can ask", !/Kids who can ask/.test(W.text(W.pop())) && /Order day/.test(W.text(W.pop()))); W.run("grPopClose()");
  console.log("8. re-inking older panels changes looks only");
  const dr = h => W.run("ckbDress(" + JSON.stringify(h) + ")"), O = "<div style=\"background:#fff7ed;border:2px solid #ea580c;font-weight:800;color:#c2410c\" onclick=\"kitSlotText('a','🥕 #c2410c')\">🥕 Carrots</div><input value=\"🥕 mine\" placeholder=\"🔎 Find\"><textarea>🥕 2 c · #fff7ed</textarea>", R = dr(O);
  ok("an onclick, a value and what she typed are never touched", R.indexOf("kitSlotText('a','🥕 #c2410c')") > 0 && R.indexOf('value="🥕 mine"') > 0 && R.indexOf("<textarea>🥕 2 c · #fff7ed</textarea>") > 0, R);
  ok("its colors and emoji are", !/ea580c/.test(R) && />Carrots</.test(R) && /placeholder="Find"/.test(R), R); ok("the same words in the same order", W.text(dr("<b style=\"color:#123456\">Keep</b> it <i>all</i>")).replace(/\s+/g, " ") === "Keep it all");
  console.log("9. on paper, and in the file");
  W = await World(); const paper = []; W.dev.ctx.__paper = (a, b) => paper.push(b); W.run("haPrintDoc=(t,h)=>__paper(t,h)"); ["ckbPrintRecipe('r01')", "ckbPrintWeek()", "ckbPrintShop()", "ckbPrintPantry()"].forEach(c => W.run(c));
  ok("recipe, week, list and pantry print, with no color or filled boxes", paper.length === 4 && paper.every(p => !/background|#(?!000|999|666|fff)[0-9a-f]{3,6}/i.test(p) && !EMO.test(W.text(p))), paper.map(p => (p.match(/background[^;]*|#(?!000|999|666|fff)[0-9a-f]{3,6}/i) || [])[0]));
  const css = SRC.slice(SRC.indexOf("/* COOKBOOK_CSS_START"), SRC.indexOf("/* COOKBOOK_CSS_END")).replace(/\/\*[\s\S]*?\*\//g, ""), sel = css.replace(/@media[^{]*\{/g, "").split("}").map(x => x.split("{")[0].trim()).filter(Boolean); ok("every rule stays inside the kitchen", sel.length > 80 && sel.every(s => s.split(",").every(x => /\.ckb/.test(x))), sel.filter(s => !/\.ckb/.test(s)));
  const js = SRC.slice(SRC.indexOf("// COOKBOOK_START"), SRC.indexOf("// COOKBOOK_END")); ok("no regex lookbehind (older iPads can't read it), and no direct write", !/\(\?<[=!]/.test(js) && !/db\.ref\(/.test(js));
  const F = require("./test_fixtures/cookbook_out.js"), o1 = F.out(SRC); ok("the control chain can take it out", !/ckb[A-Z]|COOKBOOK|KITDAYPREP|CROCKNIGHT/.test(o1) && F.out(o1) === o1, (o1.match(/.{30}(ckb[A-Z]|COOKBOOK|KITDAYPREP|CROCKNIGHT).{30}/) || [])[0]);
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
