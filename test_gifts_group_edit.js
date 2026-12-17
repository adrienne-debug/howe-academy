/*
 * Node tests for 🎁 Gifts — GIFTS_GROUPEDIT (Andrew's report 2026-12-17: groups he added didn't show, several "Polar" groups, no way
 * to delete groups or people).
 *   · a group she made shows on the bar with no one in it; a new group opens with "No one in this group yet · ＋ Add a person"
 *   · a second group with the same name isn't made — the one there opens
 *   · ✏️ on a group header + ✏️ Groups & people list every group and person; Delete on a group works (empty or not)
 *   · deleting a group with people: one targeted update per person {group}, then {gone:true}; 👧 Kids / 🎁 Everyone else can't go
 *   · save / cancel / delete from the list come back to the list
 *
 *   run:  node test_gifts_group_edit.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}; const root = el("content");
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const writes = [];
const db = { ref(p) { return { set(v) { writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { writes.push({ op: "remove", path: p }); }, push(v) { writes.push({ op: "push", path: p, val: v }); }, on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const LS = {}; let confirmSay = true, confirmed = [], toasts = [];
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-17", _dryRun: () => false, momHere: () => true, gwShowToast(m) { toasts.push(m); }, confirm: m => { confirmed.push(m); return confirmSay; },
  HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);   // generic names
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
vm.runInContext(SRC, ctx);
const T = ctx._gfTest, G = T.gr, E = T.ge, W = ctx;
const reset = d => { writes.length = 0; confirmed = []; toasts = []; confirmSay = true; T.setData(d || {}); T.reset(); for (const k in LS) delete LS[k]; T.setRoot(root, "<nav/>"); };
const ups = () => writes.filter(w => w.op !== "push");

const D = () => ({
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", budget: 1000 } },
  groups: { polar: { name: "Polar", emoji: "🚂", order: 52 }, "polar-2": { name: "Polar crew", emoji: "🚂", order: 53 }, house: { name: "Our house", emoji: "👥", order: 54 } },
  people: { "p-pat": { name: "Pat", group: "house", ts: 1 }, "p-sam": { name: "Sam", group: "polar-2", ts: 2 }, "p-lee": { name: "Lee", group: "polar-2", ts: 3 } },
  items: { c: { occ: "x", pids: ["p-sam"], sec: "gifts", name: "Mug", status: "here", paid: 12 } } });

console.log("\n# A group she made shows, even empty");
{
  reset(D()); W.renderGifts(root, "<nav/>"); let h = root.innerHTML;
  ok("empty Polar has a button; empty starter groups (Mom's side, Teachers) don't", /gfGroup\('polar'\)">🚂 Polar</.test(h) && !/gfGroup\('mom'\)/.test(h) && !/gfGroup\('teachers'\)/.test(h));
  ok("✏️ Groups & people is on the bar", /onclick="gfGroupsOpen\(\)">✏️ Groups &amp; people</.test(h));
  W.gfGroup("polar"); h = root.innerHTML;
  ok("Polar opens: No one in this group yet · ＋ Add a person · ✏️", /No one in this group yet/.test(h) && /gfNewPerson\(\)">＋ Add a person/.test(h) && /gfEditGroup\('polar'\)">✏️/.test(h));
  W.gfNewPerson();
  ok("＋ Add a person from Polar starts in Polar", T.edit().form.group === "polar");
  W.gfCancel(); W.gfGroup("house"); h = root.innerHTML;
  ok("a group with people has ✏️ on its header too", /gfEditGroup\('house'\)">✏️/.test(h));
  W.gfGroup("kids"); h = root.innerHTML;
  ok("Kids has no ✏️ group button", !/gfEditGroup\('kids'\)/.test(h));
  ok("nothing written by looking", ups().length === 0, writes);
}

console.log("\n# ＋ Group: opens the new one; no twins");
{
  reset(D()); W.renderGifts(root, "<nav/>");
  W.gfNewGroup(); W.gfSet("name", "Neighbors"); W.gfSet("emoji", "🏡"); W.gfSave();
  ok("one update at gifts/groups/neighbors", ups().length === 1 && ups()[0].path === "gifts/groups/neighbors" && ups()[0].val.name === "Neighbors", ups());
  ok("the new group is open and says No one yet", G.cur() === "neighbors" && /No one in this group yet/.test(root.innerHTML) && T.edit() === null);
  writes.length = 0; W.gfNewGroup(); W.gfSet("name", "  polar "); W.gfSave();
  ok("\"polar\" again: nothing written, Polar opens, a toast says so", ups().length === 0 && G.cur() === "polar" && toasts.some(t => /already a group called Polar/.test(t)), { w: ups(), t: toasts });
  writes.length = 0; W.gfEditGroup("polar-2"); W.gfSet("name", "Our house"); W.gfSave();
  ok("renaming onto another group's name is refused too", ups().length === 0 && T.edit() && T.edit().kind === "group");
  W.gfSet("name", "Polar friends"); W.gfSave();
  ok("a real rename: one update, name only", ups().length === 1 && ups()[0].path === "gifts/groups/polar-2" && ups()[0].val.name === "Polar friends", ups());
}

console.log("\n# Deleting groups");
{
  reset(D()); W.renderGifts(root, "<nav/>"); W.gfGroup("polar"); W.gfEditGroup("polar");
  ok("the group sheet has Delete", /onclick="gfDelete\(\)">Delete/.test(root.innerHTML));
  W.gfDelete();
  ok("empty Polar: ONE update {gone:true}, no one moved", ups().length === 1 && ups()[0].path === "gifts/groups/polar" && ups()[0].val.gone === true, ups());
  ok("Polar is gone from the bar and the view is back on Kids", !/gfGroup\('polar'\)/.test(root.innerHTML) && G.cur() === "kids" && !T.groups().some(g => g.id === "polar"));

  writes.length = 0; W.gfEditGroup("polar-2"); let h = root.innerHTML;
  ok("a group with people says who's in it and where they go", /In this group: Sam, Lee/.test(h) && /If you delete it, they move to/.test(h) && /<option value="other" selected>/.test(h));
  ok("the move-to list leaves out Kids and the group itself", !/option value="kids"/.test(h) && !/option value="polar-2"/.test(h));
  confirmSay = false; W.gfDelete();
  ok("saying no writes nothing", ups().length === 0 && T.edit() && T.edit().kind === "group");
  confirmSay = true; W.gfSet("moveTo", "house"); W.gfDelete();
  ok("the confirm says 2 people move to Our house", /2 people move to Our house/.test(confirmed[confirmed.length - 1]), confirmed);
  const U = ups();
  ok("one targeted update per person {group:'house'}, then the group {gone:true}", U.length === 3 && U[0].path === "gifts/people/p-sam" && U[0].val.group === "house" && Object.keys(U[0].val).length === 1 && U[1].path === "gifts/people/p-lee" && U[2].path === "gifts/groups/polar-2" && U[2].val.gone === true, U);
  ok("Sam and Lee are in Our house now; Sam's present is still his", T.people().filter(p => p.group === "house").map(p => p.name).sort().join() === "Lee,Pat,Sam" && T.allItems().some(it => it.name === "Mug" && it.pids[0] === "p-sam"));
  ok("no whole-node set anywhere", !writes.some(w => w.op === "set" && /^gifts\/(groups|people)$/.test(w.path)));
  ok("Kids and Everyone else can't be deleted", !E.grpDeletable("kids") && !E.grpDeletable("other") && E.grpDeletable("teachers"));
  W.gfEditGroup("other");
  ok("Everyone else's sheet has no Delete", !/onclick="gfDelete\(\)">Delete/.test(root.innerHTML));
  W.gfCancel(); writes.length = 0; W.gfEditGroup("kids");
  ok("Kids has no group sheet", T.edit() === null);
}

console.log("\n# ✏️ Groups & people");
{
  reset(D()); W.renderGifts(root, "<nav/>"); W.gfGroupsOpen(); let h = root.innerHTML;
  ok("lists every group but Kids, with counts", /🚂 Polar<\/span><small>empty/.test(h) && /🚂 Polar crew<\/span><small>2 people/.test(h) && /👥 Our house<\/span><small>1 person/.test(h) && /Teachers/.test(h) && !/gfEditGroup\('kids'/.test(h));
  ok("and the people in each, tappable", /gfMgPerson\('p-sam'\)">Sam/.test(h) && /gfMgPerson\('p-pat'\)">Pat/.test(h) && !/gfMgPerson\('k_ava'\)/.test(h));
  W.gfEditGroup("polar", 1); W.gfCancel();
  ok("Cancel on a group from the list comes back to the list", T.edit() && T.edit().kind === "groups");
  W.gfEditGroup("polar", 1); W.gfDelete();
  ok("Delete from the list comes back to the list, Polar gone", T.edit() && T.edit().kind === "groups" && !/gfEditGroup\('polar',1\)/.test(root.innerHTML));
  writes.length = 0; W.gfMgPerson("p-pat"); h = root.innerHTML;
  ok("a person from the list opens their sheet, with Delete", T.edit().kind === "person" && T.edit().id === "p-pat" && /onclick="gfDelete\(\)">Delete/.test(h));
  W.gfDelete();
  ok("deleting Pat (no presents) removes just gifts/people/p-pat, back on the list", ups().length === 1 && ups()[0].op === "remove" && ups()[0].path === "gifts/people/p-pat" && T.edit().kind === "groups" && !/p-pat/.test(root.innerHTML), ups());
  writes.length = 0; W.gfMgPerson("p-sam"); W.gfDelete();
  ok("Sam has a present → kept on the record as {gone:true}", ups().length === 1 && ups()[0].path === "gifts/people/p-sam" && ups()[0].val.gone === true, ups());
  W.gfCancel();
  ok("Done closes it", T.edit() === null);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
