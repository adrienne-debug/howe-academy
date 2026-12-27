/*
 * Node tests for PINHIDE (2026-12-26): Settings ▸ PIN Settings never prints Mom's own PIN, because Mom mode stays on for a device and a child
 * could read it there. While "Kids use this device" (KIDSDEV) is on, that device can't change Mom's PIN or the Dad code either, since a new
 * PIN typed there would turn that switch off.
 * DADHIDE (same day): the Dad code isn't printed either, in its box's hint or on Mom HQ's Dad's phone row. A child could open Dad's stars and
 * Dad's gifts with it.
 * Made-up codes only.
 *   run:  node test_pin_hide.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n); } }
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return SRC.slice(i, j); };
const CARD = cut("  pinHtml+='<div class=\"rules-hdr\">Change PIN</div>';", "  // Adjust Slots card");   // the card as renderSettings draws it
const SAVES = cut("function saveDadPin(){", "function toggleSchedAdmin(){");
function world(card) {
  const els = {}, node = v => ({ value: v || "", textContent: "", style: {} });
  ["new-pin-input", "pin-save-msg", "dad-pin-set", "dad-pin-save-msg"].forEach(k => { els[k] = node(); });
  const c = { els, writes: [], LS: {}, APP_PIN: "4826", DAD_PIN: "9051", APP_PIN_BUILTIN: "", DAD_PIN_BUILTIN: "", starter: false, _pinStr: v => String(v == null ? "" : v).trim(),
    setTimeout() {}, renderAll() {}, document: { getElementById: k => els[k] || null } };
  c.HA_LS = { setItem(k, v) { c.LS[k] = v; }, getItem: k => c.LS[k] || null };
  c.db = { ref: p => ({ set: v => c.writes.push(p + "=" + v) }) };
  c.nfStarter = k => k === "mom" && c.starter; c._nfOn = () => false;
  vm.createContext(c);
  vm.runInContext(cut("// PINHIDE_START", "// PINHIDE_END") + "\n" + SAVES + "\nfunction card(){ let pinHtml='<div>'; const o=()=>' open';\n" + (card || CARD) + "\n return pinHtml; }", c);
  return c;
}
{
  const c = world(), h = c.card();
  ok("her own PIN is not on the page", !/4826/.test(h) && /set, and not shown here\. To change it, type a new one below/.test(h));
  ok("control: put back the way it was, the digits are there", /4826/.test(world(CARD.replace(":PIN_SET_HTML)", ":APP_PIN)")).card()));
  ok("the boxes to change both codes are still there", /id="new-pin-input"/.test(h) && /id="dad-pin-set"/.test(h) && /saveNewPin\(\)/.test(h));
  c.els["new-pin-input"].value = "3157"; c.saveNewPin();
  ok("a forgotten PIN: a new one saves without the old one, as before", c.APP_PIN === "3157" && c.writes.join() === "settings/pin=3157");
  c.APP_PIN = ""; ok("none chosen yet: still says so", /none yet — choose one below/.test(c.card()));
  c.APP_PIN = "4826"; c.starter = true; ok("on the starter: still says so", /the starter code — choose your own below/.test(c.card()));
}
{
  const c = world(); c.kidsDevice = () => true; const h = c.card();
  ok("\"Kids use this device\" on: no code, no hint of Dad's, no boxes", !/4826|9051|<input/.test(h) && /id="pin-locked"/.test(h));
  c.els["new-pin-input"].value = "3157"; c.els["dad-pin-set"].value = "3157"; c.saveNewPin(); c.saveDadPin();
  ok("…and neither code can be changed there (a page left open)", c.APP_PIN === "4826" && c.DAD_PIN === "9051" && !c.writes.length && !Object.keys(c.LS).length);
  const divs = s => (s.match(/<div\b/g) || []).length - (s.match(/<\/div>/g) || []).length;
  ok("the card closes the same either way", divs(h) === divs(world().card()));
  c.kidsDevice = () => false; ok("switch off: the boxes are back", /id="new-pin-input"/.test(c.card()));
  c.kidsDevice = () => { throw new Error("x"); }; ok("a switch that can't answer counts as off", /id="new-pin-input"/.test(c.card()));
}
ok("no other line of the app prints her PIN", !SRC.split("\n").some(l => !/^\s*\/\//.test(l) && /(\+|\?|:)\s*(esc\()?APP_PIN\)?\s*(\+\s*['"`]|\)\s*\+\s*['"`])/.test(l)) && !/\$\{\s*(esc\()?APP_PIN\b/.test(SRC));
{
  const HQ = cut("const HQ_SCREENS=[", "function _hqGroup("), hq = (code, src) => vm.runInNewContext((src || HQ) + ";hqLinksCard()", { DAD_PIN: code, hqBaseUrl: () => "https://x/", pageOn: () => true, esc: s => String(s) });
  const c = world(), h = c.card();
  ok("Dad's code is not on the page: its box says \"set\"", !/9051/.test(h) && /id="dad-pin-set"[^>]*placeholder="set"/.test(h));
  ok("control: put back the way it was, the digits are there", /9051/.test(world(CARD.replace('DAD_PIN?"set"', "DAD_PIN?DAD_PIN")).card()));
  ok("the page says that an empty box turns it off", /The Dad code is never shown here\. Type 4 digits for a new one\. Saving the box empty turns it off\./.test(h));
  c.els["dad-pin-set"].value = "6274"; c.saveDadPin(); ok("a new Dad code still saves", c.DAD_PIN === "6274" && c.writes.join() === "settings/dadPin=6274");
  c.DAD_PIN = ""; ok("turned off: still says off", /placeholder="off"/.test(c.card()));
  ok("Mom HQ says it is set, never the digits", !/9051/.test(hq("9051")) && /Star code: set, change it in PIN Settings/.test(hq("9051")) && /Star code: off/.test(hq("")));
  ok("control: put back the way it was, HQ prints them", /9051/.test(hq("9051", HQ.replace('DAD_PIN?"set, change it in PIN Settings"', "DAD_PIN?esc(DAD_PIN)"))));
}
{ // every way a code could be drawn: a line that puts a code variable into text or a page, in every file the app loads
  const files = fs.readdirSync(__dirname).filter(f => /\.js$/.test(f) && !/^test_/.test(f)).concat("index.html"), hit = [];
  files.forEach(f => fs.readFileSync(path.join(__dirname, f), "utf8").split("\n").forEach((l, i) => {
    if (/^\s*\/\//.test(l) || /envsDemo\(\)\?' Demo PIN: /.test(l)) return;   // the public Envirothon demo shows its own made-up PIN on purpose
    l = l.replace(/\/\/.*$/, "");
    if (/(\+|\?|:|\$\{|value=|innerHTML\s*=|textContent\s*=)\s*(esc\(|String\(|_pinStr\()?(APP_PIN|DAD_PIN|ADMIN_PIN)(_BUILTIN)?\)?\s*(\+|:|\)|\}|;)/.test(l) && /['"`]</.test(l + "") ) hit.push(f + ":" + (i + 1)); }));
  ok("no file of the app draws a code: " + files.length + " files looked at", hit.length === 0); if (hit.length) console.log("    " + hit.join(", "));
}
ok("taken out for the control tests: no trace left, and every hook found", !/PINHIDE|pinLocked|PIN_SET_HTML|PIN_LOCKED_HTML/.test(require("./test_fixtures/pin_hide_out.js").out(SRC)) && !/DADHIDE/.test(require("./test_fixtures/dad_hide_out.js").out(SRC)));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
