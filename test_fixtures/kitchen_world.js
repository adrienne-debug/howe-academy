/*
 * test_fixtures/kitchen_world.js — the whole app (index.html's main script, in demo_week_sandbox.js) with the made-up kitchen family, a pretend
 * database in memory and a clock that stands still, so a test can open a kitchen page, tap it and see what was drawn and written.
 *   const W = await require("./test_fixtures/kitchen_world.js")({now:"2026-12-28T15:00:00", w:390, edit:(P,iso,id,meals)=>{…}});
 *   W.run("ckbGo('menu')"); W.html(); W.tap(); W.db.get("kitchen/plan/2026-12-30"); W.writes()
 */
"use strict";
const path = require("path"), S = require("./demo_week_sandbox.js"), FAM = require("./kitchen_family.js");
module.exports = async function (o) {
  o = o || {}; const at = new Date(o.now || "2026-12-28T15:00:00").getTime(), clock = S.makeClock(at); clock.boot = at;
  const sched = S.makeScheduler(clock), tree = FAM.tree({ today: (o.now || "2026-12-28").slice(0, 10), edit: o.edit }); if (o.tree) o.tree(tree);
  const db = S.makeDb(tree, clock, sched), W = { db, clock, sched, asked: [], answer: o.answer === undefined ? null : o.answer };
  const dev = S.bootDevice({ name: "kitchen", dev: "kitchen", db, clock, sched, family: FAM.config, indexPath: path.join(__dirname, "..", "index.html"),
    globals: { innerWidth: o.w || 390, confirm: m => { W.asked.push(m); return o.confirm !== false; }, prompt: m => { W.asked.push(m); return W.answer; } } });
  W.dev = dev; W.run = e => dev.run(e); W.settle = async ms => { await sched.run(clock.now + (ms || 2500)); }; await W.settle();
  dev.run("__HARNESS_NO_RENDER=false; adminPinUnlocked=true; momModeActive=true; try{ haMomOn(); }catch(e){}; HA_LS.setItem('ha_momtips_grlist','1'); showTab('moms-plan');");
  await W.settle(); W.mark = db.log.length;
  W.html = () => dev.run("document.getElementById('content').innerHTML"); W.pop = () => dev.run("(document.getElementById('gr-pop')||{}).innerHTML||''");
  W.text = h => String(h === undefined ? W.html() : h).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "\n").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n\s*\n+/g, "\n").trim();
  // what a finger does: find the button by its words (or aria-label) and run its own onclick
  W.buttons = h => { h = h === undefined ? W.html() : h; const out = [], re = /<(button|span|div|label)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/g; let m; while ((m = re.exec(h))) { const on = /\sonclick="([^"]*)"/.exec(m[2]); if (!on) continue; const z = h.indexOf("</" + m[1] + ">", re.lastIndex), al = /aria-label="([^"]*)"/.exec(m[2]);
    out.push({ on: on[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"), text: W.text(h.slice(re.lastIndex, z)).replace(/\n/g, " "), label: al ? al[1] : "", attrs: m[2], disabled: /\sdisabled/.test(m[2]) }); } return out; };
  W.tap = async (words, where) => { const B = W.buttons(where === "pop" ? W.pop() : undefined), b = B.find(x => x.text === words || x.label === words) || B.find(x => x.text.indexOf(words) === 0) || B.find(x => x.text.indexOf(words) >= 0); if (!b) throw new Error("no button “" + words + "” among: " + B.map(x => x.text || x.label).slice(0, 80).join(" · ")); W.run("(function(event){" + b.on + "}).call(document.body,{stopPropagation(){},preventDefault(){},target:{},key:''})"); await W.settle(200); return b; };
  W.writes = () => { const L = db.log.slice(W.mark).map(x => x.op + " " + x.path + (x.keys ? " {" + x.keys.join(",") + "}" : "")); W.mark = db.log.length; return L; };
  return W;
};
