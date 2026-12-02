// GARDENGH_START — 🌱 Garden: greenhouse-and-covers rules (PLAN_garden_2026-12-01.md §4.5, §4.9, §4.13). Her words 2026-12-01:
// "the greenhouses, if they're heated versus unheated, matters as well." No other garden app tells a heated house from an
// unheated one, so this file does: for one crop and what a family owns (garden/place.has), it gives the dated rows for the
// greenhouse, a cold frame, a row cover outdoors, a Wall-o-Water and milk-jug winter sowing, plus the always-on notes, an
// estimate of tonight's coldest temperature inside, and whether a crop is safe at that temperature.
// Her standing wishes, kept here: every row says where its date came from (`src`) and how sure it is (`sure`); a guess is
// never mixed into a sourced date (a row is one or the other, never both).
// Nothing in the app loads this file yet. Later, garden.js loads it lazily and reads window.HA_GARDEN_GH; the Node test
// require()s it (test_garden_gh.js). Pure functions and rule tables only: no screen, no database, no weather fetch, no clock
// (today and the forecast are passed in).
//
// RESEARCH (read 2026-12-01): GARDEN_research_2026-12-01/research_C_starting.md Parts 2–5 — §2.a unheated house, §2.b–d
// heated levels, §2.e summer, §2.f inside-vs-outside estimator, §3 other methods, §5 rule model. Its labels map to `sure`:
//   [V] opened and read → "read" (or "ncs" when the source is NC State's own date) · [C]/[I] derived from opened numbers →
//   "calc" · bare [I] judgement → "guess" · [S] snippet → a note marked "quoted", never a row date.
// The measured finding this file is built around: an unheated tunnel is only about 0–3°F warmer than outside at night
// (Nevada, Utah, Kentucky). The popular "a zone and a half" rule of thumb was not found in any source opened, so it appears
// only as a text conflict, never as a number.
//
// THE ROW (shared with gardenstart.js — keep it exactly):
//   {key, place, season, act, from:"MM-DD", to:"MM-DD", sure, src?, note?, why?, wraps?:true}
//   key    "<place>-<season>", then "-2", "-3"… for further windows, in the order the rows are made
//   place  "gh" (in the greenhouse, whichever kind they own) · "frame" · "cover" (low tunnel / row cover outdoors) ·
//          "wow" (Wall-o-Water) · "jugs" (milk-jug winter sowing)
//   season "spring" | "fall" | "winter"
//   sure   "ncs" (an NC State source's own date) · "read" (another opened source's date or rule applied as written) ·
//          "calc" (worked out from opened numbers) · "guess"
//   act    what the dates are for: "sow" | "plant" | "harden" | "grow" | "hold" (hub 2026-12-01; gardenstart.js uses
//          "sow" / "plant"). Wall-o-Water set-up has no verb of its own in the list and is "hold" (it holds heat) — see report.
//   note   what to do, verb first ("Sow …", "Plant …", "Set up …", "Grow on …", "Harden …")
//   why    why this row is (or is not) the earlier one — e.g. the inner-cover condition
//   wraps  a window that crosses New Year comes back as two rows (… → 12-31 and 01-01 → …), both wraps:true, so from ≤ to
// WHAT A FAMILY OWNS (garden/place.has): {shelf, mat, gh:"none"|"unheated"|"35"|"45"|"60", glazing?:"poly1"|"poly2"|"pc"|
//   "glass", cover?:"none"|"ag19"|"ag30"|"ag50"|"ag70" (row cover INSIDE the house), frame?, tunnel? (low tunnel or row cover
//   outdoors), wow?, jugs?}
// API (window.HA_GARDEN_GH / module.exports):
//   dayLength(lat, "MM-DD") → hours · shortDays(lat) → {from, to, first10h, last10h} | null
//   ghRows(crop, pack, profile, has) → rows · ghNotes(crop, pack, profile, has) → notes · ghAdvice(…) → {rows, notes}
//   insideLow(outsideLowF, has, sky?, place?) → {f, parts:[…], sure} · okTonight(crop, insideF, opts?) → {say, why, …}
//   protectsTo(cover) → the row-cover / Wall-o-Water entry · rules() → every rule entry {id, sure, src} (for counts and tests)
//   SOURCES, NO_CROP_YET, LEVELS, STRUCT, PROTECT, CHILL

(function () {
"use strict";

// ── SOURCES (same style as the pack's). how: "opened" = research C opened the page and read the number there; "snippet" =
// a search excerpt only; "research" = research C's own working; "computed" = plain astronomy. ncState: an NC State source,
// the only kind a "ncs" row may cite.
const SOURCES = {
  CEFS:     { how:"opened", ncState:true, t:"NC State CEFS, High Tunnel Production and Management (slides): zone 8a planting dates for a single-layer tunnel managed with row covers; days under 10 hours ~Dec 1 → ~Jan 10", u:"https://cefs.ncsu.edu/wp-content/uploads/High-Tunnel-Production-and-Management.pdf" },
  NCS:      { how:"opened", ncState:true, t:"NC State Extension AG-756-01, Central NC Planting Calendar (2016)", u:"https://content.ces.ncsu.edu/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs" },
  NCSAPPE:  { how:"opened", ncState:true, t:"NC Extension Gardener Handbook, Appendix E: Season Extenders and Greenhouses", u:"https://content.ces.ncsu.edu/appendix-e-season-extenders-and-greenhouses" },
  NCSBUN:   { how:"opened", ncState:true, t:"NC State Buncombe County, Frost and Freeze Protection for Vegetables", u:"https://buncombe.ces.ncsu.edu/news/frost-and-freeze-protection-for-vegetables/" },
  JSSWIN:   { how:"opened", t:"Johnny's Selected Seeds, Winter Growing Guide (2023) — charts calibrated in Maine (44.5°N)", u:"https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dwf22321ac/assets/information/winter-growing-guide.pdf" },
  JSSRC:    { how:"opened", t:"Johnny's Selected Seeds, Row Covers Comparison Chart (2021)", u:"https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dw02981d54/assets/information/row-covers-comparison-chart.pdf" },
  PURRC:    { how:"opened", t:"Purdue Vegetable Crops Hotline, How much warmth row covers provide at extreme cold nights", u:"https://vegcropshotline.org/article/how-much-warmth-row-covers-provide-at-extreme-cold-nights/" },
  USUEXT:   { how:"opened", t:"Utah State Extension, Extending the Garden Season", u:"https://extension.usu.edu/yardandgarden/research/extending-the-garden-season.pdf" },
  VT:       { how:"opened", t:"Virginia Tech 426-331, Virginia's Home Garden Vegetable Planting Guide", u:"https://pubs.ext.vt.edu/426/426-331/426-331.html" },
  UNR:      { how:"opened", t:"Univ. Nevada Reno Extension, high tunnel environment (pub 8280)", u:"https://extension.unr.edu/publication.aspx?PubID=8280" },
  UKHT:     { how:"opened", t:"Univ. Kentucky, High Tunnel Tomatoes", u:"https://publications.mgcafe.uky.edu/sites/publications.ca.uky.edu/files/hightunneltomatoes.pdf" },
  CFSA:     { how:"opened", t:"Carolina Farm Stewardship Assn., high tunnel tomatoes (2023)", u:"https://www.carolinafarmstewards.org/?p=17475" },
  UGAPSG:   { how:"opened", t:"UGA Extension B1566, Constructing a Passive Solar Greenhouse for Season Extension (2024)", u:"https://fieldreport.caes.uga.edu/publications/B1566/constructing-a-passive-solar-greenhouse-for-season-extension/" },
  NCATSHADE:{ how:"opened", t:"NCAT, Using Shade Cloth in the South", u:"https://www.ncat.org/blog/using-shade-cloth-in-the-south/" },
  NCATWIN:  { how:"opened", t:"NCAT, Crop selection and planting schedules for winter high tunnel production", u:"https://www.ncat.org/blog/crop-selection-and-planting-schedules-for-winter-high-tunnel-production/" },
  UDEL:     { how:"opened", t:"U. Delaware Weekly Crop Update, after Mid-Atlantic Commercial Vegetable Recommendations Table A-4", u:"https://sites.udel.edu/weeklycropupdate/?p=24042" },
  UC:       { how:"opened", t:"UC ANR GN154, seed germination temperatures (Harrington data; the pack's second printing)", u:"https://ucanr.edu/sites/ucmgplacer/files/345143.pdf" },
  OSU:      { how:"opened", t:"Oregon State Extension, Soil temperature conditions for vegetable seed germination (Harrington data)", u:"https://extension.oregonstate.edu/es/gardening/soil-compost/soil-temperature-conditions-vegetable-seed-germination" },
  ISUEARLY: { how:"opened", t:"Iowa State, Tips for Earlier Yields in the Home Vegetable Garden", u:"https://yardandgarden.extension.iastate.edu/how-to/tips-earlier-yields-home-vegetable-garden" },
  CORNPROT: { how:"opened", t:"Cornell, Protecting Plants for Earlier Plantings", u:"https://cals.cornell.edu/school-integrative-plant-science/school-sections/horticulture-section/outreach-and-extension/pandemic-vegetable-gardening/pandemic-vegetable-gardening-2020-archive/protecting-plants-for-earlier-plantings" },
  CCEWS:    { how:"opened", t:"Cornell Coop. Ext. Orleans, Winter Sowing 101", u:"https://cce.cornell.edu/orleans/winter-sowing-101" },
  ILLWS:    { how:"opened", t:"Illinois Extension, How to try winter sowing (2024)", u:"https://extension.illinois.edu/blogs/over-garden-fence/2024-01-15-how-try-winter-sowing" },
  SESE:     { how:"opened", t:"Southern Exposure Seed Exchange, What to sow in January (2012)", u:"https://www.southernexposure.com/blog/2012/01/what-to-sow-in-january/" },
  SDSU:     { how:"opened", t:"South Dakota State Extension, Fall frost tolerance of common vegetables", u:"https://extension.sdstate.edu/fall-frost-tolerance-common-vegetables" },
  VGN:      { how:"snippet", t:"Vegetable Growers News (Apr 2026), double-poly high tunnel: about +2°F at night (search excerpt only)", u:"" },
  USASK:    { how:"snippet", t:"Univ. Saskatchewan, Wall-o-Water: 3–4°C, up to 3 weeks earlier (search excerpt only)", u:"" },
  SNIP:     { how:"snippet", t:"search excerpts quoted in research C (chilling injury: Maryland, Cornell-linked, Ontario; seedling light: Massey, MSU; glazing heat loss: MSU, Arkansas; celery cold bolting)", u:"" },
  resC:     { how:"research", t:"research_C_starting.md (Garden research 2026-12-01), the research pass's own working", u:"" },
  SUN:      { how:"computed", t:"sunrise equation (Spencer declination, −0.833° horizon); reproduces research C §0.1 to the minute", u:"" },
};

// ── dates: month-day only (they repeat every year), on a 365-day year.
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
function mdToN(md) { const m = /^(\d\d)-(\d\d)$/.exec(String(md || "")); if (!m) return NaN; let n = +m[2]; for (let i = 0; i < +m[1] - 1; i++) n += MDAYS[i]; return n; }
function nToMd(n) { n = ((Math.round(n) - 1) % 365 + 365) % 365 + 1; let m = 0; while (n > MDAYS[m]) { n -= MDAYS[m]; m++; } return String(m + 1).padStart(2, "0") + "-" + String(n).padStart(2, "0"); }
function addDays(md, k) { return nToMd(mdToN(md) + k); }

// ── day length (research C §0.1 [C]; matches its 11 samples and its 9 h 44 min shortest day at 35.69°N to the minute).
const RAD = Math.PI / 180;
function declination(n) { // Spencer (1971), radians; n = day of the year
  const g = 2 * Math.PI / 365 * (n - 1);
  return 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
    - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
}
function hoursOn(lat, n) {
  const d = declination(n), c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(d)) / (Math.cos(lat * RAD) * Math.cos(d));
  if (c >= 1) return 0; if (c <= -1) return 24;
  return 2 * Math.acos(c) / RAD / 15;
}
function dayLength(lat, md) { const n = mdToN(md); return (typeof lat !== "number" || !isFinite(lat) || !isFinite(n)) ? null : hoursOn(lat, n); }
// shortDays(lat): the run of days under 10 hours of daylight (Johnny's "Persephone period": plants under cover barely grow).
// {from: first short day, to: last short day, last10h: the day before, first10h: the day after} — or null when no day of the
// year is that short (south of about 33°N). Works in either hemisphere; the run may cross New Year.
function shortDays(lat) {
  if (typeof lat !== "number" || !isFinite(lat) || Math.abs(lat) >= 66) return null; // polar: not a garden question here
  const short = []; for (let n = 1; n <= 365; n++) short.push(hoursOn(lat, n) < 10);
  if (!short.some(Boolean)) return null;
  let start = -1; for (let n = 0; n < 365; n++) if (short[n] && !short[(n + 364) % 365]) { start = n; break; }
  let end = start; while (short[(end + 1) % 365]) end = (end + 1) % 365;
  return { from: nToMd(start + 1), to: nToMd(end + 1), last10h: nToMd(start), first10h: nToMd(end + 2), src: "SUN", sure: "calc" };
}

// ── what the house is kept at. keptF is the night floor the heater holds (research C §2.b–d: F ≥35–40, C ≥45–50, W ≥60–65;
// the floor used is the bottom of each band). An unheated house has no floor; for the "sprout it first" note it is compared
// at 40°F, the cool-season air minimum (Utah State) and CEFS's cool-season base temperature — my choice, see the report.
const LEVELS = {
  none:     { label:"no greenhouse" },
  unheated: { label:"unheated greenhouse or hoop house", keptF:null, germRefF:40 },
  "35":     { label:"kept just above freezing (35–40°F)", keptF:35, germRefF:35, tier:"F" },
  "45":     { label:"kept cool (45–50°F)", keptF:45, germRefF:45, tier:"C" },
  "60":     { label:"kept warm (60–65°F nights)", keptF:60, germRefF:60, tier:"W" },
};
function norm(has) {
  const h = Object.assign({}, has || {});
  if (!LEVELS[h.gh]) h.gh = "none";
  if (["poly1", "poly2", "pc", "glass"].indexOf(h.glazing) < 0) h.glazing = null;
  if (["ag19", "ag30", "ag50", "ag70"].indexOf(h.cover) < 0) h.cover = "none";
  h.frame = !!h.frame; h.tunnel = !!h.tunnel; h.wow = !!h.wow; h.jugs = !!h.jugs; h.shelf = !!h.shelf; h.mat = !!h.mat;
  return h;
}
const heated = h => h.gh === "35" || h.gh === "45" || h.gh === "60";

// ── NC State CEFS zone 8a high-tunnel planting dates [V] ("single layer of plastic and managed with row covers").
// Month words → dates (my reading): mid-Jan = 01-15, mid-Feb = 02-15, late Feb = 02-20, early Mar = 03-10, mid-Oct = 10-15,
// mid-Nov = 11-15, early Aug = 08-10.
const CEFS_WIN = [
  { id:"cefs-cool-spring", cool:true,  season:"spring", from:"01-15", to:"02-15", sure:"ncs", src:"CEFS", t:"cool-season, spring early planting: mid-January – mid-February" },
  { id:"cefs-warm-spring", cool:false, season:"spring", from:"02-20", to:"03-10", sure:"ncs", src:"CEFS", t:"warm-season, spring early planting: late February – early March (with row cover inside)" },
  { id:"cefs-cool-fall",   cool:true,  season:"fall",   from:"10-15", to:"11-15", sure:"ncs", src:"CEFS", t:"cool-season, fall late planting: mid-October – mid-November" },
  { id:"cefs-warm-fall",   cool:false, season:"fall",   from:"07-01", to:"08-10", sure:"ncs", src:"CEFS", t:"warm-season, fall late planting: July – early August" },
];
// Without an inner cover the warm-season spring window is NOT given (CEFS assumes the cover; the house alone adds 0–3°F).
// Instead the row opens about a month before the NC State garden date (NC State Gardener Handbook App. E: a tunnel gains
// warm crops "about a month"), never before the end of the with-cover window.
const NOCOVER = { id:"nocover-warm-spring", gainDays:28, notBefore:"03-11", sure:"calc", src:"NCSAPPE",
  t:"warm-season crops without an inner cover: from about a month before the NC State garden date, never before Mar 11" };
// Research C's own caution for crops that take chill worse than tomatoes (§2.a "app default" [I]) — carried as a note on the
// NC State row, not as a date: peppers/eggplant ~Mar 15 – Apr 1, cucurbits ~Apr 1.
const LATER_WARM = { id:"later-warm", sure:"guess", src:"resC",
  pepper:"Research C's own reading (no source gives it): peppers take chill worse than tomatoes, so about Mar 15 – Apr 1 is safer.",
  eggplant:"Research C's own reading (no source gives it): eggplant takes chill worse than tomatoes, so about Mar 15 – Apr 1 is safer.",
  Cucurbitaceae:"Research C's own reading (no source gives it): cucumbers, melons and squash need nights of 55–60°F, so about Apr 1 is safer.",
  conflict:"NC State CEFS gives one late-Feb – early-Mar window for all warm-season crops; research C thinks it fits tomatoes best." };

// ── Johnny's winter charts [V rule], dated from the last 10-hour day this latitude has (research C §2.a: [I] dates). Weeks are
// [earliest, latest] before the last 10-hour day. ids not in the NC pack match the extra-crops pack (hub 2026-12-01): Johnny's "chicory" is that pack's `radicchio`.
// claytonia and wild arugula are in Johnny's charts but in no pack yet (NO_CROP_YET): their rules stay, match nothing today,
// and start working when a later pack adds a crop with that id.
const JSS_HARVEST = [ // sow for picking through the winter
  { id:"jss-h-kale",      crops:["kale"],         wk:[15,13], what:"full-size kale" },
  { id:"jss-h-chicory",   crops:["radicchio"],    wk:[16,13], what:"chicory (radicchio)" }, // Johnny's says "chicory"
  { id:"jss-h-carrot",    crops:["carrot"],       wk:[13,12], what:"carrots" },
  { id:"jss-h-bunching",  crops:["onion-green"],  wk:[13,12], what:"bunching onions" },
  { id:"jss-h-lettuce",   crops:["lettuce-head", "lettuce-leaf"], wk:[11,10], what:"full-size lettuce" },
  { id:"jss-h-pacchoi",   crops:["pac-choi"],     wk:[10,8],  what:"full-size pac choi" },
  { id:"jss-h-cilantro",  crops:["cilantro"],     wk:[10,8],  what:"full-size cilantro" },
  { id:"jss-h-chard",     crops:["swiss-chard"],  wk:[10,9],  what:"full-size chard" },
  { id:"jss-h-turnip",    crops:["turnip"],       wk:[10,9],  what:"turnips" },
  { id:"jss-h-tatsoi",    crops:["tatsoi"],       wk:[9,8],   what:"full-size tatsoi" },
  { id:"jss-h-raab",      crops:["broccoli-raab"], wk:[9,8],  what:"broccoli raab / choi sum (transplants)" },
  { id:"jss-h-wildarug",  crops:["wild-arugula"], wk:[9,8],   what:"wild arugula" }, // NO_CROP_YET
  { id:"jss-h-mache",     crops:["mache"],        wk:[9,8],   what:"mâche" },
  { id:"jss-h-spinach",   crops:["spinach"],      wk:[8,7],   what:"full-size spinach", conflict:"Johnny's text elsewhere says 35–50 days before the last 10-hour day (a later, wider window); the chart's 8–7 weeks is used." },
  { id:"jss-h-claytonia", crops:["claytonia"],    wk:[8,7],   what:"claytonia" }, // NO_CROP_YET
  { id:"jss-h-babykale",  crops:["kale"],         wk:[7,6],   what:"baby kale" },
  { id:"jss-h-babycil",   crops:["cilantro"],     wk:[7,6],   what:"baby cilantro" },
  { id:"jss-h-babylet",   crops:["lettuce-leaf"], wk:[7,6],   what:"baby-leaf lettuce" },
  { id:"jss-h-babychard", crops:["swiss-chard"],  wk:[7,6],   what:"baby chard" },
  { id:"jss-h-radish",    crops:["radish"],       wk:[7,5],   what:"radishes" },
  { id:"jss-h-babyspin",  crops:["spinach"],      wk:[6,5],   what:"baby spinach" },
  { id:"jss-h-babybras",  crops:["mustard"],      wk:[6,5],   what:"baby-leaf brassicas (mustard greens taken as one — my mapping)" },
  { id:"jss-h-arugula",   crops:["arugula"],      wk:[6,5],   what:"salad arugula" },
  { id:"jss-h-mizuna",    crops:["mizuna"],       wk:[5,4],   what:"baby mizuna" },
].map(r => Object.assign(r, { sure:"calc", src:"JSSWIN" }));
const JSS_OVER = [ // sow to overwinter for early-spring picking
  { id:"jss-o-claytonia", crops:["claytonia"],    wk:[8,7],   what:"claytonia" }, // NO_CROP_YET
  { id:"jss-o-kale",      crops:["kale"],         wk:[7,6],   what:"full-size kale" },
  { id:"jss-o-chicory",   crops:["radicchio"],    wk:[9,8],   what:"chicory (radicchio)" }, // Johnny's says "chicory"
  { id:"jss-o-wildarug",  crops:["wild-arugula"], wk:[9,8],   what:"wild arugula" }, // NO_CROP_YET
  { id:"jss-o-carrot",    crops:["carrot"],       wk:[13,10], what:"carrots" },
  { id:"jss-o-bunching",  crops:["onion-green"],  wk:[12,8],  what:"bunching onions" },
  { id:"jss-o-baby",      crops:["spinach", "mustard", "kale", "arugula"], wk:[3,1], what:"baby brassicas, spinach, baby kale or salad arugula" },
].map(r => Object.assign(r, { sure:"calc", src:"JSSWIN" }));
// Johnny's: "or wait and sow at the first 10-hour day" (some growers find no gain in sowing earlier). One week from that day.
const JSS_AFTER = { id:"jss-after", crops:["spinach", "mustard", "kale", "arugula"], days:7, sure:"calc", src:"JSSWIN",
  t:"sow again at the first 10-hour day (the week that starts then)" };

// crop ids the rule tables name that no pack has yet (Johnny's charts have them; research B has no rows for them).
const NO_CROP_YET = ["claytonia", "wild-arugula"];

// ── heated levels (research C §2.b–d; its [I] cells marked calc where it names the opened numbers it built them from,
// guess where it gives none).
const HEAT = [
  { id:"f-growon", act:"grow", lv:["35"], season:"winter", from:"12-01", to:"01-31", sure:"guess", src:"resC",
    crops:["onion-bulb", "onion-green", "leek", "celery", "artichoke-globe", "cabbage", "lettuce-head", "lettuce-leaf"],
    note:"Grow on seedlings that were sprouted indoors: slow but safe above freezing." },
  { id:"f-harden", act:"harden", lv:["35"], season:"spring", from:"02-01", to:"02-14", sure:"guess", src:"resC",
    who:"cool brassicas the NC State calendar sets out from Feb 15", note:"Harden off brassica transplants here for the Feb 15 garden date." },
  { id:"c-seedlings", act:"sow", lv:["45", "60"], season:"winter", within:["12-01", "02-28"], sure:"calc", src:"resC",
    who:"cool-season transplant crops (start indoors or either)", note:"Sow and grow the seedlings here (these dates: the NC State garden date less the weeks as a seedling).",
    basis:"Utah State: cool-season crops need 40°F air at least, 50–80°F ideal; research C §1.4: sow = garden date − weeks in the cell" },
  { id:"c-harden-tunnel", act:"harden", lv:["45"], season:"spring", from:"02-13", to:"02-19", sure:"guess", src:"resC",
    crops:["tomato", "pepper", "eggplant"], note:"Harden seedlings (grown under lights) here for a week before they go into an unheated tunnel in late February." },
  { id:"c-harden-field", act:"harden", lv:["45"], season:"spring", before:[14, 1], sure:"guess", src:"resC",
    crops:["tomato", "pepper", "eggplant"], note:"Harden seedlings here for the two weeks before the NC State garden date." },
  { id:"w-tomato", act:"sow", lv:["60"], season:"spring", from:"01-15", to:"02-01", sure:"calc", src:"UDEL", crops:["tomato"],
    note:"Sow tomatoes here for planting into an unheated tunnel in late Feb – early Mar (5–6 weeks as a seedling, Delaware; NC State's tunnel date)." },
  { id:"w-pepper", act:"sow", lv:["60"], season:"spring", from:"01-20", to:"02-28", sure:"guess", src:"resC", crops:["pepper", "eggplant"],
    note:"Sow peppers and eggplant here.", also:"Southern Exposure: start long-season hot peppers at the end of January." },
  { id:"w-cucurbit", act:"sow", lv:["60"], season:"spring", from:"02-20", to:"03-31", sure:"guess", src:"resC", family:"Cucurbitaceae",
    note:"Sow cucumbers, melons and squash here (they need 65°F nights as seedlings)." },
  { id:"w-basil-okra", act:"sow", lv:["60"], season:"spring", from:"03-12", to:"04-03", sure:"calc", src:"resC", crops:["basil", "okra"],
    note:"Sow basil and okra here (the indoor dates: May 1 garden date less 4–6 weeks)." },
];

// ── other methods (research C §3)
const OTHER = [
  { id:"frame-spring", act:"plant", place:"frame", season:"spring", early:[28, 1], sure:"read", src:"USUEXT", also:"VT",
    t:"cold frame: plant cool-season crops 2–4 weeks before the garden date (Utah State 'medium' protection; Virginia Tech: two to four weeks)" },
  { id:"frame-fall", act:"plant", place:"frame", season:"fall", late:[1, 28], sure:"read", src:"VT",
    t:"cold frame: the fall planting window runs 2–4 weeks later (Virginia Tech)" },
  { id:"frame-onion", act:"sow", place:"frame", season:"fall", from:"11-01", to:"12-31", sure:"read", src:"SESE", crops:["onion-bulb"],
    t:"onion seed in a cold frame as early as November (Southern Exposure); the end is NC State's onion-seed window" },
  { id:"frame-artichoke", act:"sow", place:"frame", season:"winter", from:"01-01", to:"01-31", sure:"read", src:"SESE", crops:["artichoke-globe", "rhubarb"],
    t:"sow in January and grow the seedlings in a cold frame so the cold makes them bud the first year (Southern Exposure)" },
  { id:"cover-spring", act:"plant", place:"cover", season:"spring", early:[28, 1], sure:"read", src:"VT", also:"USUEXT",
    t:"row cover or low tunnel outdoors: plant 2–4 weeks before the garden date (Virginia Tech; Utah State low–medium)" },
  { id:"cover-fall", act:"plant", place:"cover", season:"fall", late:[1, 28], sure:"read", src:"VT",
    t:"row cover or low tunnel outdoors: the fall planting window runs 2–4 weeks later, cool-season crops only (Virginia Tech)" },
  { id:"wow-setup", act:"hold", place:"wow", season:"spring", early:[56, 42], sure:"calc", src:"ISUEARLY", crops:["tomato"],
    t:"set up the Wall-o-Water 6–8 weeks before the garden date and fill it a week before planting (Iowa State)" },
  { id:"wow-plant", act:"plant", place:"wow", season:"spring", early:[28, 14], sure:"calc", src:"USUEXT", crops:["tomato"],
    t:"plant tomatoes inside Wall-o-Waters 2–4 weeks before the garden date (Utah State 'medium'; Virginia study: first ripe tomato 11 days sooner)",
    conflict:"Iowa State: protects to 16°F · Saskatchewan (snippet): 3–4°C and up to 3 weeks earlier · Iowa: did not work well for muskmelon" },
  // milk-jug winter sowing: research C §3.1 scaled Cornell's northern timing to NC by hand ([I]) → guess.
  { id:"jugs-stratify", act:"sow", place:"jugs", season:"winter", from:"12-21", to:"01-31", sure:"guess", src:"resC", crops:["artichoke-globe", "rhubarb", "strawberry-annual", "strawberry-matted"],
    t:"winter-sow seed that wants cold from the solstice (Cornell: perennials from the solstice)" },
  { id:"jugs-hardy", act:"sow", place:"jugs", season:"spring", from:"01-15", to:"02-28", sure:"guess", src:"resC",
    crops:["kale", "collards", "cabbage", "broccoli", "lettuce-head", "lettuce-leaf", "spinach", "onion-green", "onion-bulb", "leek", "parsley", "swiss-chard"],
    t:"hardy cool-season crops; seedlings are ready 6–8 weeks later, matching NC State's Feb 15 – Apr 1 garden dates" },
  { id:"jugs-half", act:"sow", place:"jugs", season:"spring", from:"03-01", to:"03-31", sure:"guess", src:"resC",
    crops:["lettuce-head", "lettuce-leaf", "swiss-chard", "beet", "dill", "cilantro"], t:"half-hardy and quick crops" },
  { id:"jugs-tender", act:"sow", place:"jugs", season:"spring", from:"03-15", to:"04-10", sure:"guess", src:"resC", crops:["tomato", "pepper", "basil", "tomatillo"],
    t:"tender crops last: they come up only as the soil warms (tomato 50°F, pepper 60°F)",
    conflict:"Cornell: vegetables in Feb or March, tomatoes last · one view (snippet): most vegetables are less suited to jugs" },
];

// ── night offsets for the inside-low estimate (research C §2.f, §5.3). `f` is °F added to the outside low on a clear, still
// night. The "+4–8°F / a zone and a half" rule of thumb is NOT here as a number: it was not found in any source opened.
const STRUCT = {
  poly1: { f:1, sure:"calc", src:"UNR", t:"single-poly house: measured 0 to +3°F at night, sometimes colder (Nevada, Utah, Kentucky); +1 used" },
  poly2: { f:3, sure:"quoted", src:"VGN", t:"double-poly house: about 2°F more than single poly (snippet)" },
  pc:    { f:4, sure:"guess", src:"resC", t:"twin-wall polycarbonate: lower heat loss than poly (snippet U-values); +4 is research C's call" },
  glass: { f:1, sure:"guess", src:"resC", t:"single glass: about the heat loss of single poly (snippet U-values); +1 is research C's call" },
  frame: { f:4, sure:"guess", src:"resC", t:"sealed cold frame, soil-sided: +4 is research C's call (no study found)" },
  tunnel:{ f:3, sure:"calc", src:"USUEXT", t:"low tunnel outdoors: Utah State 2–4°F; +3 used" },
  cloudy:{ f:2, sure:"guess", src:"resC", t:"cloudy or windy night: less heat radiates away; +2 is research C's call" },
  noGlazing: "glazing not set: single poly assumed (the least protection)",
  claim: { sure:"guess", src:"resC", t:"The popular rule of thumb that an unheated house is worth \"a zone and a half\" was not found in any source opened; the measured nights disagree with it." },
};
// Row covers (Johnny's chart [V]) and the other covers, as data. deltaF = °F of frost protection; toF = protects down to.
const PROTECT = {
  ag15: { oz:0.45, deltaF:null, light:90, use:"insect barrier, no frost protection", src:"JSSRC", sure:"read" },
  ag19: { oz:0.55, deltaF:[2,4], mid:3, light:85, use:"frost protection and overwintering", src:"JSSRC", sure:"read" },
  ag30: { oz:0.9,  deltaF:[4,6], mid:5, light:70, use:"overwintering in moderate climates", src:"JSSRC", sure:"read" },
  ag50: { oz:1.5,  deltaF:[6,8], mid:7, light:50, use:"heavy freeze protection", src:"JSSRC", sure:"read" },
  ag70: { oz:2.0,  deltaF:[8,null], mid:8, light:30, use:"overwintering in harsh climates (8°F or more)", src:"JSSRC", sure:"read" },
  wow:  { toF:16, src:"ISUEARLY", sure:"read", use:"Wall-o-Water around one tomato plant", conflict:"Saskatchewan (snippet): 3–4°C of protection, up to 3 weeks earlier" },
  cloche: { toF:[29,30], src:"ISUEARLY", sure:"read", use:"hot cap or cloche; take it off once days stay above 60°F (Utah State)" },
  floating: { toF:[24,28], src:"USUEXT", sure:"read", use:"most row covers (generic): freeze protection to 24–28°F" },
  // the inner cover's effect fades as nights get milder: Purdue measured about +12°F with the tunnel near 0°F and almost
  // nothing with it near 50°F. The estimate uses Johnny's midpoints at full strength up to 40°F outside, then fades to 0 by 50°F.
  fade: { fullAtOrBelowF:40, goneAtF:50, src:"PURRC", sure:"calc", t:"Purdue: about +12°F at the coldest, little or none near 50°F" },
};
function protectsTo(cover) { const p = PROTECT[cover]; return p ? Object.assign({ id: cover }, p) : null; }

// ── chill limits for warm crops (research C §2.0 proposed tiers [I, built on snippet chilling numbers]); basil from SDSU [V].
const CHILL = {
  tomato:        { surviveF:35, noDamageF:50, sure:"guess", src:"resC", t:"tomato: lives above about 35°F, no chill damage at 50°F or more" },
  pepper:        { surviveF:35, noDamageF:55, sure:"guess", src:"resC", t:"pepper: no chill damage at 55°F or more; recovers from chill worse than tomato (snippet)" },
  eggplant:      { surviveF:35, noDamageF:55, sure:"guess", src:"resC", t:"eggplant: no chill damage at 55°F or more" },
  Cucurbitaceae: { surviveF:35, noDamageF:55, sure:"guess", src:"resC", t:"cucumbers, melons, squash: chill-injured at 55°F or below (snippet)" },
  basil:         { surviveF:35, noDamageF:50, sure:"read", src:"SDSU", t:"basil: blackens in the 40s °F" },
  warm:          { surviveF:35, noDamageF:50, sure:"guess", src:"resC", t:"frost-tender crop: treated like tomato" },
};
const UNHARDENED_ADD_F = 4;   // research C §3.8: seedlings straight from indoors take frost ~4°F worse [I, no source]
const ESTIMATE_MARGIN_F = 2;  // my margin for an estimate on a clear night: within 2°F of the damage point is "risk"

// ── notes that are always on (as data). Filled in per crop / per house by ghNotes().
const NOTE_RULES = [
  { id:"mat", sure:"read", src:"OSU", t:"sprout on a heat mat or indoors, then move to the greenhouse — when the seed's germination minimum (or its heat-mat set point) is above what the house keeps" },
  { id:"summer", from:"05-01", to:"09-30", sure:"guess", src:"resC", t:"May – September the greenhouse is a shaded holding area, not a growing space",
    fact:{ t:"a Southeast greenhouse ran about 20°F above the open field in Jun–Aug, and vents at 85°F could not cool it", src:"UGAPSG", sure:"read" } },
  { id:"coolroom", from:"06-01", to:"09-15", sure:"guess", src:"resC", crops:["lettuce-head", "lettuce-leaf", "spinach", "endive-escarole"],
    t:"sprout lettuce, spinach and endive seed in a cool room (75°F or less), not in the summer greenhouse (thermodormancy)" },
  { id:"vent", sure:"read", src:"NCSAPPE", t:"open the vents when it passes 85–90°F (tomatoes and peppers: above 90°F for hours)" },
  { id:"open-night", sure:"read", src:"CFSA", t:"leave it open at night when the low is forecast at 50°F or more" },
  { id:"pause", sure:"calc", src:"SUN", t:"days under 10 hours: plants under cover barely grow; sow nothing new, pick what is there, sow again from the first 10-hour day",
    agree:{ t:"NC State CEFS: under 10 hours around December 1, over 10 hours around January 10", src:"CEFS", sure:"ncs" } },
  { id:"gain", sure:"read", src:"UNR", t:"unheated, the house is only about 0–3°F warmer than outside at night (sometimes colder); days run 10–15°F warmer",
    conflict:STRUCT.claim.t },
  { id:"cover-inside", sure:"read", src:"JSSRC", t:"the row cover inside adds a few degrees on the coldest nights, less as nights get milder (Purdue)" },
  { id:"no-cover", sure:"read", src:"CEFS", t:"NC State's tunnel dates assume a row cover inside the house on cold nights; you have none ticked" },
  { id:"light", sure:"quoted", src:"SNIP", t:"December and January light is weak: seedlings stretch unless lights add to it (about 13 mol a day for tomato and pepper seedlings)" },
  { id:"chill", sure:"guess", src:"resC", t:"warm-season seedlings in a house kept below their chill limit" },
  { id:"slow", sure:"calc", src:"UDEL", t:"seedlings grow slowly below Delaware's minimum night for good transplant growth" },
  { id:"lettuce", sure:"read", src:"JSSWIN", crops:["lettuce-head", "lettuce-leaf"], t:"lettuce fares best in a partly heated house or under a low tunnel inside an unheated one; pick it before the coldest weeks after the solstice" },
  { id:"celery-cold", sure:"quoted", src:"SNIP", crops:["celery"], t:"young celery kept cold can bolt later (how cold and how long: not found)" },
];

// ── helpers on a crop
const more = c => (c && c.more) || {};
const startOf = c => (more(c).start && more(c).start.v) || null;
const transplantable = c => startOf(c) === "indoors" || startOf(c) === "either";
const vegetative = c => startOf(c) === "vegetative";
const perennial = c => c && c.kind === "perennial";
const inHouseOk = c => c && !perennial(c) && (!vegetative(c) || c.id === "potato");
const cells = c => (c && c.ncs && Array.isArray(c.ncs.cells)) ? c.ncs.cells : [];
const COLS = ["01-01","01-15","02-01","02-15","03-01","03-15","04-01","04-15","05-01","05-15","06-01","06-15",
              "07-01","07-15","08-01","08-15","09-01","09-15","10-01","10-15","11-01","11-15","12-01","12-15"];
const anyCell = (c, a, b) => cells(c).some((x, i) => x && i >= a && i <= b);
const hasSpring = c => anyCell(c, 0, 9);          // something planted Jan 1 – May 31
const hasFall = c => anyCell(c, 12, 23);          // something planted Jul 1 onward
function wins(c, pack) { try { return (pack && typeof pack.windows === "function" && c && c.ncs) ? pack.windows(c) : []; } catch (e) { return []; } }
function springStart(c, pack, code) { // earliest NC State spring window (not one that wraps from the fall), optionally one code
  const w = wins(c, pack).filter(x => x.season === "spring" && !x.wrap && (!code || x.code === code)).sort((a, b) => mdToN(a.from) - mdToN(b.from));
  return w.length ? w[0].from : null;
}
function fallEnd(c, pack) {
  const w = wins(c, pack).filter(x => x.season === "fall" && !x.wrap).sort((a, b) => mdToN(b.to) - mdToN(a.to));
  return w.length ? w[0].to : null;
}
const nightMin = c => (more(c).nightMinF && typeof more(c).nightMinF.v === "number") ? more(c).nightMinF.v : null;
const chillOf = c => CHILL[c.id] || (c.family && CHILL[c.family]) || CHILL.warm;
function matterOf(c, ids, fam) { return (ids && ids.indexOf(c.id) >= 0) || (fam && c.family === fam); }

// ── building rows. A window that crosses New Year is split in two (both wraps:true), like the pack does.
function push(out, place, season, fromN, toN, f) {
  const from = nToMd(fromN), to = nToMd(toN);
  const base = { place, season, act: f.act, sure: f.sure, src: f.src };
  ["note", "why"].forEach(k => { if (f[k]) base[k] = f[k]; });
  if (mdToN(from) <= mdToN(to)) out.push(Object.assign({}, base, { from, to }));
  else { out.push(Object.assign({}, base, { from, to: "12-31", wraps: true })); out.push(Object.assign({}, base, { from: "01-01", to, wraps: true })); }
}
function keyed(rows) {
  const n = {};
  return rows.map(r => { const k = r.place + "-" + r.season; n[k] = (n[k] || 0) + 1; const o = { key: n[k] === 1 ? k : k + "-" + n[k] }; ["place", "season", "act", "from", "to", "sure", "src", "note", "why", "wraps"].forEach(f => { if (r[f] !== undefined) o[f] = r[f]; }); return o; });
}
const fmt = md => { const M = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]; const n = mdToN(md); const s = nToMd(n); return M[+s.slice(0, 2) - 1] + " " + (+s.slice(3)); };
const sdOf = profile => (profile && typeof profile.lat === "number") ? shortDays(profile.lat) : null;
// day numbers measured from Dec 1 so a Dec → Feb span compares in order
const winterN = md => { const n = mdToN(md); return n >= 335 ? n - 365 : n; };

// ── the greenhouse rows
function ghPart(c, pack, profile, h, out) {
  const level = LEVELS[h.gh], sd = sdOf(profile);
  const coverOn = h.cover !== "none";
  // 1 · NC State CEFS planting windows
  if (inHouseOk(c)) {
    if (c.cool && hasSpring(c)) {
      const w = CEFS_WIN[0];
      push(out, "gh", "spring", mdToN(w.from), mdToN(w.to), { act: "plant", sure: w.sure, src: w.src,
        note: "Plant or sow into the greenhouse." + (more(c).frost && more(c).frost.v && more(c).frost.v.cls === "tender" ? " The leaves are killed near 32°F: cover them if frost comes after they are up." : ""),
        why: (!heated(h) && !coverOn) ? "NC State's tunnel dates assume a row cover inside on the coldest nights; without one, check each cold night's estimate." : undefined });
      if (sd && mdToN(sd.to) - mdToN(w.from) >= 7 && mdToN(sd.to) < 120) out[out.length - 1].note += " Days stay under 10 hours until " + fmt(sd.to) + ", so growth is very slow until then.";
    }
    if (!c.cool && transplantable(c) && hasSpring(c)) {
      const w = CEFS_WIN[1];
      const later = LATER_WARM[c.id] || (c.family && LATER_WARM[c.family]) || null;
      if (heated(h)) {
        push(out, "gh", "spring", mdToN(w.from), mdToN(w.to), { act: "plant", sure: w.sure, src: w.src, note: "Plant into the greenhouse.",
          why: "NC State's late-Feb date assumes a row cover inside the house; your heat (kept at least " + level.keptF + "°F) does that job. A cover still helps on the coldest nights." });
      } else if (coverOn) {
        push(out, "gh", "spring", mdToN(w.from), mdToN(w.to), { act: "plant", sure: w.sure, src: w.src,
          note: "Plant into the greenhouse and keep the row cover over them at night." + (later ? " " + later : ""),
          why: "With your row cover inside the house (" + h.cover.toUpperCase().replace("AG", "AG-") + "): NC State's tunnel date assumes one." });
      } else {
        const s = springStart(c, pack);
        if (s) {
          const from = Math.max(mdToN(s) - NOCOVER.gainDays, mdToN(NOCOVER.notBefore)), to = mdToN(s) - 1;
          if (from <= to) push(out, "gh", "spring", from, to, { act: "plant", sure: NOCOVER.sure, src: NOCOVER.src, note: "Plant into the greenhouse.",
            why: "No row cover inside the house: NC State's late-Feb – early-Mar tunnel date assumes one, and the house alone is only about 0–3°F warmer than outside at night. So this waits until about a month before the garden date (" + fmt(s) + "). With a row cover inside, it would open Feb 20." });
        }
      }
    }
    if (c.cool && hasFall(c)) { const w = CEFS_WIN[2]; push(out, "gh", "fall", mdToN(w.from), mdToN(w.to), { act: "plant", sure: w.sure, src: w.src, note: "Plant or sow into the greenhouse for late-fall and winter picking." }); }
    if (!c.cool && transplantable(c) && anyCell(c, 12, 15)) { const w = CEFS_WIN[3]; push(out, "gh", "fall", mdToN(w.from), mdToN(w.to), { act: "plant", sure: w.sure, src: w.src, note: "Plant into the greenhouse for a fall crop." }); }
  }
  // 2 · Johnny's winter charts (any house: the limit is daylight, not heat)
  if (sd) {
    const last = mdToN(sd.last10h);
    JSS_HARVEST.concat(JSS_OVER).forEach(r => {
      if (r.crops.indexOf(c.id) < 0) return;
      const over = r.id.indexOf("jss-o-") === 0;
      let note = "Sow " + r.what + " " + (over ? "to overwinter for early-spring picking" : "for picking through the winter") + " (Johnny's chart, made in Maine; NC's warmer fall may speed growth).";
      if (r.conflict) note += " " + r.conflict;
      push(out, "gh", "winter", last - r.wk[0] * 7, last - r.wk[1] * 7, { act: "sow", sure: r.sure, src: r.src, note });
    });
    if (JSS_AFTER.crops.indexOf(c.id) >= 0) {
      const f = mdToN(sd.first10h);
      push(out, "gh", "winter", f, f + JSS_AFTER.days - 1, { act: "sow", sure: JSS_AFTER.sure, src: JSS_AFTER.src, note: "Sow again at the first 10-hour day (" + fmt(sd.first10h) + "): Johnny's says sowing earlier often gains nothing." });
    }
  }
  // 3 · heated levels
  HEAT.forEach(r => {
    if (r.lv.indexOf(h.gh) < 0) return;
    if (r.id === "f-harden") { if (!(c.cool && c.family === "Brassicaceae" && transplantable(c) && /T/.test(cells(c)[3] || ""))) return; }
    else if (r.id === "c-seedlings") {
      if (!(c.cool && transplantable(c) && inHouseOk(c))) return;
      const wk = more(c).weeks && more(c).weeks.v; const set = springStart(c, pack, "T") || springStart(c, pack);
      if (!wk || !set) return;
      const a = Math.max(winterN(addDays(set, -wk[1] * 7)), winterN(r.within[0])), b = Math.min(winterN(addDays(set, -wk[0] * 7)), winterN(r.within[1]));
      if (a > b || winterN(addDays(set, -wk[1] * 7)) > winterN(set)) return;
      push(out, "gh", r.season, a, b, { act: r.act, sure: r.sure, src: r.src, note: r.note + " Garden date " + fmt(set) + ", " + wk[0] + "–" + wk[1] + " weeks as a seedling." });
      return;
    }
    else if (!matterOf(c, r.crops, r.family)) return;
    else if (r.family && !transplantable(c)) return;
    if (r.before) {
      const s = springStart(c, pack); if (!s) return;
      push(out, "gh", r.season, mdToN(s) - r.before[0], mdToN(s) - r.before[1], { act: r.act, sure: r.sure, src: r.src, note: r.note + " (garden date " + fmt(s) + ")" });
      return;
    }
    push(out, "gh", r.season, mdToN(r.from), mdToN(r.to), { act: r.act, sure: r.sure, src: r.src, note: r.note + (r.also && c.id === "pepper" ? " " + r.also : "") });
  });
}

function otherPart(c, pack, profile, h, out) {
  const sd = sdOf(profile);
  const capFall = n => (sd ? Math.min(n, mdToN(sd.last10h)) : n);
  OTHER.forEach(r => {
    if ((r.place === "frame" && !h.frame) || (r.place === "cover" && !h.tunnel) || (r.place === "wow" && !h.wow) || (r.place === "jugs" && !h.jugs)) return;
    if (r.crops) { if (r.crops.indexOf(c.id) < 0) return; }
    else if (!inHouseOk(c) || c.id === "potato") return;
    const note = r.t.charAt(0).toUpperCase() + r.t.slice(1) + "." + (r.conflict ? " (" + r.conflict + ")" : "");
    if (r.early) {
      if (r.place === "frame" && !c.cool) return; // cold frames are for cool-weather crops (NC State App. E)
      const s = springStart(c, pack); if (!s) return;
      push(out, r.place, r.season, mdToN(s) - r.early[0], mdToN(s) - r.early[1], { act: r.act, sure: r.sure, src: r.src, note: note + " Garden date " + fmt(s) + "." });
    } else if (r.late) {
      if (!c.cool) return; // a warm crop planted later than NC State's last date would not finish before frost
      const e = fallEnd(c, pack); if (!e) return;
      const from = mdToN(e) + r.late[0], to = capFall(mdToN(e) + r.late[1]);
      if (from <= to) push(out, r.place, r.season, from, to, { act: r.act, sure: r.sure, src: r.src, note: note + " NC State's window ends " + fmt(e) + "." + (sd && to === mdToN(sd.last10h) ? " Stops at the last 10-hour day." : "") });
    } else push(out, r.place, r.season, mdToN(r.from), mdToN(r.to), { act: r.act, sure: r.sure, src: r.src, note });
  });
}

function ghRows(crop, pack, profile, has) {
  const h = norm(has), out = [];
  if (!crop) return [];
  if (h.gh !== "none") ghPart(crop, pack, profile, h, out);
  otherPart(crop, pack, profile, h, out);
  return keyed(out);
}

// ── the always-on notes for one crop and house: [{id, text, sure, src, from?, to?, conflict?, also?}]
function ghNotes(crop, pack, profile, has) {
  const h = norm(has), out = [], level = LEVELS[h.gh];
  if (!crop || h.gh === "none") return out;
  const R = id => NOTE_RULES.find(r => r.id === id);
  const add = (id, text, extra) => { const r = R(id); out.push(Object.assign({ id, text, sure: r.sure, src: r.src }, r.from ? { from: r.from, to: r.to } : {}, extra || {})); };
  const m = more(crop), germ = m.germ && m.germ.v, mat = m.heatMat && m.heatMat.v ? m.heatMat : null;
  const ref = level.germRefF;
  const needsMin = germ && typeof germ.min === "number" && germ.min > ref;
  const needsMat = mat && mat.v === "yes" && Array.isArray(mat.setF) && mat.setF[0] > ref;
  if (needsMin || needsMat) {
    const where = h.mat ? "on your heat mat" : "on a heat mat or somewhere warm indoors";
    add("mat", "Sprout the seed " + where + ", then move the seedlings to the greenhouse: " +
      (needsMin ? "it needs at least " + germ.min + "°F soil to come up" : "it comes up best at " + mat.setF[0] + "–" + mat.setF[1] + "°F") +
      ", and this house " + (level.keptF != null ? "is kept at " + level.keptF + "°F." : "is not heated."),
      { src: needsMin ? (m.germ.src || "OSU") : "UDEL", sure: needsMin ? (m.germ.sure === "read" ? "read" : "calc") : "read" });
  }
  { const r = R("summer"); add("summer", "May – September the greenhouse is a shaded holding area, not a growing space: shade cloth outside (30–50%), vents wide open, wet the floor in the morning. Heat-lovers (peppers, eggplant, okra, basil) can stay if it is well vented.", { also: r.fact }); }
  if (R("coolroom").crops.indexOf(crop.id) >= 0) add("coolroom", "June 1 – September 15: sprout this seed in a cool room (75°F or less), not in the summer greenhouse. Warm soil keeps it from coming up.");
  add("vent", "Open the vents when it passes 85–90°F.");
  add("open-night", "Leave it open at night when the low is forecast at 50°F or more.");
  if (h.gh === "unheated") {
    add("gain", "Unheated, the house is only about 0–3°F warmer than outside at night, sometimes colder. Days run 10–15°F warmer.", { conflict: STRUCT.claim.t });
    add(h.cover !== "none" ? "cover-inside" : "no-cover", h.cover !== "none"
      ? "Your row cover inside (" + h.cover.toUpperCase().replace("AG", "AG-") + ") adds about " + PROTECT[h.cover].deltaF[0] + (PROTECT[h.cover].deltaF[1] ? "–" + PROTECT[h.cover].deltaF[1] : "+") + "°F on the coldest nights, less as nights get milder."
      : "NC State's tunnel dates assume a row cover inside the house on cold nights; you have none ticked, so warm-season crops wait longer.");
    const sd = sdOf(profile);
    if (sd) add("pause", "Days are under 10 hours " + fmt(sd.from) + " – " + fmt(sd.to) + ": plants barely grow. Sow nothing new, pick what is there, and sow again from " + fmt(sd.first10h) + ".",
      { from: sd.from, to: sd.to, agree: R("pause").agree });
  } else {
    add("light", "December and January light is weak: seedlings stretch unless lights add to it.", { from: "12-01", to: "01-31" });
  }
  if (!crop.cool && heated(h)) {
    const ch = chillOf(crop);
    if (level.keptF < ch.noDamageF) add("chill", level.keptF < 40
      ? crop.name + " seedlings live above " + ch.surviveF + "–40°F but are chill-stressed below " + ch.noDamageF + "°F: do not hold them in a house kept at " + level.keptF + "°F."
      : crop.name + " seedlings hold at " + level.keptF + "°F but are chill-stressed below " + ch.noDamageF + "°F and grow slowly: keep nights at " + ch.noDamageF + "°F or more if you can.",
      { src: ch.src, sure: ch.sure });
  }
  const nm = nightMin(crop);
  if (heated(h) && nm != null && level.keptF < nm && (crop.cool || level.keptF >= chillOf(crop).noDamageF))
    add("slow", crop.name + " seedlings grow slowly here: Delaware's minimum night for good transplant growth is " + nm + "°F and this house is kept at " + level.keptF + "°F.");
  if (R("lettuce").crops.indexOf(crop.id) >= 0) add("lettuce", h.gh === "unheated"
    ? "Lettuce fares best in a partly heated house or under a low tunnel inside an unheated one; pick it before the coldest weeks after the solstice."
    : "A house kept above freezing makes winter lettuce reliable (Johnny's: lettuce fares best partly heated).");
  if (R("celery-cold").crops.indexOf(crop.id) >= 0 && (h.gh === "unheated" || h.gh === "35")) add("celery-cold", "Young celery kept cold can bolt later; how cold and for how long was not found.");
  return out;
}
function ghAdvice(crop, pack, profile, has) { return { rows: ghRows(crop, pack, profile, has), notes: ghNotes(crop, pack, profile, has) }; }

// ── tonight's coldest temperature at plant level (research C §2.f estimator [I]).
// insideLow(outsideLowF, has, sky?, place?) → {f, parts:[{t, f, src, sure}], sure:"guess", place}
//   sky: "clear" (clear and still — the colder case, used when not given) | "cloudy" | "windy"
//   place: "gh" (default when they own one) | "frame" | "tunnel" | "open"
function insideLow(outsideLowF, has, sky, place) {
  const h = norm(has);
  if (typeof outsideLowF !== "number" || !isFinite(outsideLowF)) return null;
  place = place || (h.gh !== "none" ? "gh" : h.frame ? "frame" : h.tunnel ? "tunnel" : "open");
  const parts = [{ t: "forecast low outside", f: outsideLowF, src: "forecast", sure: "forecast" }];
  let f = outsideLowF;
  const add = (t, d, src, sure) => { parts.push({ t, f: d, src, sure }); f += d; };
  if (place === "gh" && h.gh !== "none") {
    const g = h.glazing || "poly1", s = STRUCT[g];
    add(s.t + (h.glazing ? "" : " (" + STRUCT.noGlazing + ")"), s.f, s.src, s.sure);
  } else if (place === "frame") add(STRUCT.frame.t, STRUCT.frame.f, STRUCT.frame.src, STRUCT.frame.sure);
  else if (place === "tunnel") add(STRUCT.tunnel.t, STRUCT.tunnel.f, STRUCT.tunnel.src, STRUCT.tunnel.sure);
  if (place !== "open" && (sky === "cloudy" || sky === "windy")) add(STRUCT.cloudy.t, STRUCT.cloudy.f, STRUCT.cloudy.src, STRUCT.cloudy.sure);
  if (place !== "open" && !(sky === "cloudy" || sky === "windy")) parts.push({ t: "clear, still night assumed (the colder case)" + (sky ? "" : ": no sky given"), f: 0, src: "resC", sure: "guess" });
  if (place === "gh" && h.gh !== "none" && h.cover !== "none") {
    const p = PROTECT[h.cover], fd = PROTECT.fade;
    const k = outsideLowF <= fd.fullAtOrBelowF ? 1 : outsideLowF >= fd.goneAtF ? 0 : (fd.goneAtF - outsideLowF) / (fd.goneAtF - fd.fullAtOrBelowF);
    const d = Math.round(p.mid * k * 10) / 10;
    add("row cover inside, " + h.cover.toUpperCase().replace("AG", "AG-") + ": Johnny's " + p.deltaF[0] + (p.deltaF[1] ? "–" + p.deltaF[1] : "+") + "°F, " + p.mid + " used" +
      (k < 1 ? ", faded to " + d + " because the night is milder (Purdue)" : "") + " (Purdue measured about +12°F on the very coldest nights; not counted)", d, k < 1 ? "PURRC" : "JSSRC", "calc");
  }
  if (place === "gh" && heated(h) && f < LEVELS[h.gh].keptF) {
    parts.push({ t: "the heater keeps it at least " + LEVELS[h.gh].keptF + "°F", f: LEVELS[h.gh].keptF - f, src: "family", sure: "set" });
    f = LEVELS[h.gh].keptF;
  }
  return { f: Math.round(f), parts, sure: "guess", place };
}

// okTonight(crop, insideF, {young?}) → {say:"ok"|"risk"|"no", why, src, sure, limits}
//   young: seedlings straight from indoors, not hardened (+4°F to every limit, research C §3.8 [I])
function okTonight(crop, insideF, opts) {
  if (!crop || typeof insideF !== "number" || !isFinite(insideF)) return null;
  const young = !!(opts && opts.young), add = young ? UNHARDENED_ADD_F : 0, nm = nightMin(crop);
  const fr = (more(crop).frost && more(crop).frost.v) || {};
  const hi = v => Array.isArray(v) ? Math.max.apply(null, v) : v;
  let cls = fr.cls, fallback = false;
  if (!cls) { cls = crop.cool ? "semi-hardy" : "tender"; fallback = true; }
  const tag = (young ? " (not yet hardened: +" + add + "°F)" : "") + (fallback ? " (no frost number in the pack; treated as " + cls + ")" : "");
  if (cls === "tender") {
    const ch = chillOf(crop), surv = ch.surviveF + add, noD = ch.noDamageF + add;
    const limits = { surviveF: surv, noDamageF: noD, nightMinF: nm };
    if (insideF < surv) return { say: "no", why: insideF + "°F is below the " + surv + "°F " + crop.name.toLowerCase() + " need just to live through the night (frost-tender: damaged about 31–33°F)" + tag + ".", src: ch.src, sure: ch.sure, limits };
    if (insideF < noD) return { say: "risk", why: insideF + "°F is above freezing but below " + noD + "°F: chill damage and stalled growth" + tag + ".", src: ch.src, sure: ch.sure, limits };
    return { say: "ok", why: insideF + "°F is at or above " + noD + "°F" + (nm != null && insideF < nm ? "; seedlings grow slowly below " + nm + "°F (Delaware)" : "") + tag + ".", src: ch.src, sure: ch.sure, limits };
  }
  const dmg = (hi(fr.damageF) != null ? hi(fr.damageF) : (cls === "hardy" ? 26 : 30)) + add, kill = (hi(fr.killF) != null ? hi(fr.killF) : (cls === "hardy" ? 24 : 26)) + add;
  const limits = { killF: kill, damageF: dmg, marginF: ESTIMATE_MARGIN_F, nightMinF: nm };
  const src = fallback ? "resC" : (more(crop).frost.src || "resC"), sure = fallback ? "guess" : (more(crop).frost.sure || "calc");
  if (insideF <= kill) return { say: "no", why: insideF + "°F is at or below " + kill + "°F, where " + cls + " " + crop.name.toLowerCase() + " are killed" + tag + ".", src, sure, limits };
  if (insideF <= dmg + ESTIMATE_MARGIN_F) return { say: "risk", why: insideF + "°F is within " + ESTIMATE_MARGIN_F + "°F of " + dmg + "°F, where " + crop.name.toLowerCase() + " start to be damaged; the estimate can be that far off on a clear night" + tag + ".", src, sure, limits };
  return { say: "ok", why: insideF + "°F is above the " + dmg + "°F damage point for " + cls + " " + crop.name.toLowerCase() + (nm != null && insideF < nm ? "; seedlings grow slowly below " + nm + "°F (Delaware)" : "") + tag + ".", src, sure, limits };
}

// every rule entry, flat: {id, table, sure, src}
function rules() {
  const out = [];
  const take = (table, list) => list.forEach(r => out.push(Object.assign({ id: r.id, table, sure: r.sure, src: r.src }, r.crops ? { crops: r.crops.slice() } : {}, r.act ? { act: r.act } : {})));
  take("CEFS", CEFS_WIN); take("NOCOVER", [NOCOVER]); take("LATER_WARM", [LATER_WARM]);
  take("JSS_HARVEST", JSS_HARVEST); take("JSS_OVER", JSS_OVER); take("JSS_AFTER", [JSS_AFTER]);
  take("HEAT", HEAT); take("OTHER", OTHER); take("NOTES", NOTE_RULES);
  take("STRUCT", Object.keys(STRUCT).filter(k => STRUCT[k] && STRUCT[k].src).map(k => Object.assign({ id: "struct-" + k }, STRUCT[k])));
  take("PROTECT", Object.keys(PROTECT).map(k => Object.assign({ id: "protect-" + k }, PROTECT[k])));
  take("CHILL", Object.keys(CHILL).map(k => Object.assign({ id: "chill-" + k }, CHILL[k])));
  return out;
}

const API = {
  SOURCES, NO_CROP_YET, LEVELS, STRUCT, PROTECT, CHILL, CEFS_WIN, NOCOVER, JSS_HARVEST, JSS_OVER, JSS_AFTER, HEAT, OTHER, NOTE_RULES,
  dayLength, shortDays, ghRows, ghNotes, ghAdvice, insideLow, okTonight, protectsTo, rules,
  _internal: { mdToN, nToMd, addDays, norm, declination, hoursOn }
};
if (typeof window !== "undefined") window.HA_GARDEN_GH = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENGH_END
