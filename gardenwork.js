// GARDENWORK_START — 🌱 Garden work-and-weeds model (PLAN_garden_2026-12-01.md §4.7, §4.8, §4.13). Her words 2026-12-01:
// "with these things planted, it would be this much work and this much weeds and all that, and be able to use the grid-like
// system to then move things around, and say when each part of the garden would need to have the weeds pulled".
// So: for each planting in each space, each week → minutes of weeding, watering, care, picking and one-time jobs; the
// season's total and its heaviest week; when each space's weeding is due (and how much worse it gets when it is late);
// and the season before and after a change (move a planting, mulch a bed), so a screen can show the hours change as
// things are moved on the grid.
//
// HONEST ABOUT HOW SURE: no university publishes minutes-per-bed for home gardens. Every number here is research E's
// starting estimate (GARDEN_research_2026-12-01/research_E_workload.md, Part 4), carried with the research's own tag:
//   [V] opened and read → "read"   [V-s] search excerpt only → "quoted"   [P] practitioner → "quoted" + note
//   "practitioner estimate"   [I] inferred → "guess"   worked out from a read number by a stated rule → "calc".
// Where research E gives no number at all, the value is mine, its src is "MINE" and its note says so. A family's logged
// minutes tune the numbers (tune / tuned below); the built-in table is never changed.
//
// Pure functions only: no screen, no database, no network, no timers, no storage, never the clock; dates are passed in as
// "YYYY-MM-DD". Region packs (gardenpack_*.js) are passed in ctx.packs, never looked up. Nothing in the app loads this yet
// (a later step's garden page will). Node: require() it; browser: window.HA_GARDEN_WORK.
//
// INPUTS (plan §4.13 shapes)
//   space     {id, name?, kind, w, l (feet) | sqft?, count? (containers: w/l/sqft is one pot's size, × count), mulch:"bare"|"organic"|"fabric"|"living", water:"hand"|"drip"|"overhead"|
//              "none", raised?:bool, yearBuilt?:yyyy, tarp?:[{on:"YYYY-MM-DD", off:"YYYY-MM-DD"}]}
//             kind: rows · bed · container · greenhouse · cold-frame · herb · perennial · berry · vines · trees · shelf …;
//             compost, barrel, potting, tools, fence, path are not growing spaces (no work counted).
//   planting  {id, crop, space, area? (sq ft) | cells?:{x,y,w,h} | (whole space; shared evenly with any other unsized planting
//              growing there at the same time, see SHAREDBED), qty?, how?:"indoors"|"direct"|"plant"|"gh",
//              year?, season?, trellis?, prep?:false, planted?:"YYYY" (perennials),
//              did:{sown?, out?, first?, done?}, plan:{sown?, out?, first?, done?}}   did wins over plan.
//   ctx       {packs:[pack, …] (or pack), profile?:{firstFrost:"MM-DD"}, weather?:{"<weekStartISO>":{rain (in, last 7 days),
//              soilF (°F at 4 in)}}, coef? (a tuned table; default COEF), lastWeeded?:{<spaceId>:"YYYY-MM-DD"}, dueAt?:"today" (weedDue judges the space as it is today),
//              weekStartDay? (0 Sun … 6 Sat; default 1 Monday)}
//   spaces / plantings may be arrays or objects keyed by id (the database shape).
//
// OUTPUTS: minutes (one decimal). Each part: {what, kind, minutes, because, sure}; `sure` on a result is its weakest
// part's (read > quoted > calc > guess).

(function () {
"use strict";

// ── where the numbers come from. how: opened (research E opened the page and read the number there) · snippet (a search
// excerpt only) · research (research E's own working, or mine). kind: practitioner marks growers' and authors' estimates.
const SOURCES = {
  RESE:     { how:"research", t:"research_E_workload.md Part 4 (Garden research 2026-12-01): the research pass's own starting estimates", u:"" },
  MINE:     { how:"research", t:"gardenwork.js: my own call where research E gives no number (each such value's note says so)", u:"" },
  THRESH:   { how:"snippet", kind:"practitioner", t:"Thresh Seed blog, Garden planning (search excerpt): weeding 100 sq ft 20–30 min a week", u:"https://www.threshseed.com/blogs/news/garden-planning-cutting-the-right-sized-garden" },
  STOREY:   { how:"snippet", kind:"practitioner", t:"Storey, How Much Garden? (search excerpt): 100–200 sq ft ½–1 h a week, all tasks", u:"https://www.hachettebookgroup.com/storey/how-much-garden/" },
  SCRIBD:   { how:"snippet", kind:"practitioner", t:"An untitled garden guide on Scribd (search excerpt; weak): 100 sq ft about 1 h to prepare, 1 h to plant", u:"" },
  STEVENS:  { how:"snippet", kind:"study", t:"Stevens et al. 1984, HortScience 19(5):665 (abstract only; its minutes table could not be opened)", u:"https://journals.ashs.org/view/journals/hortsci/19/5/article-p665.xml" },
  EORG:     { how:"opened", t:"eOrganic, Knock Weeds Out at Critical Times (Schonbeck)", u:"https://eorganic.org/node/2596" },
  NCSONION: { how:"opened", t:"NC State Extension, Weed Management in Onions", u:"https://content.ces.ncsu.edu/weed-management-in-onions" },
  OMAFRA:   { how:"snippet", t:"Ontario OMAFRA critical weed-free periods (page down; search excerpt)", u:"https://www.ontario.ca/page/weed-management-carrots" },
  CALAG:    { how:"snippet", t:"California Agriculture 45(1):11, bell pepper weed-free period (search excerpt)", u:"https://dx.doi.org/10.3733/ca.v045n01p11" },
  PFI:      { how:"opened", t:"Practical Farmers of Iowa 2020, landscape fabric vs straw mulch in tomatoes", u:"https://practicalfarmers.org/research/comparing-landscape-fabric-vs-straw-mulch-in-tomatoes/" },
  KPU:      { how:"snippet", t:"Kwantlen Polytechnic student project, mulch and weeding time in cabbage (search excerpt)", u:"https://www.kpu.ca/agriculture/student-research/Alles" },
  UMASS:    { how:"opened", t:"UMass Extension, Tarping for Vegetable Crops", u:"https://www.umass.edu/agriculture-food-environment/vegetable/fact-sheets/tarping-for-vegetable-crops" },
  NCHORT:   { how:"opened", t:"NC State Horticulture, \"It's mighty cold out there but weeds don't mind\" (2020)", u:"https://horticulture.ces.ncsu.edu/2020/02/its-mighty-cold-out-there-but-weeds-dont-mind/" },
  WAYNE:    { how:"snippet", t:"NC State Wayne County, Think about summer weeds now (search excerpt)", u:"https://wayne.ces.ncsu.edu/2022/03/think-about-summer-weeds-in-your-lawn-now" },
  EGH16:    { how:"opened", t:"NC State Extension Gardener Handbook, ch. 16 Vegetable Gardening", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  EGH14:    { how:"opened", t:"NC State Extension Gardener Handbook, ch. 14 Small Fruits", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/14-small-fruits" },
  NCSQG:    { how:"opened", t:"NC State, Home Vegetable Gardening: A Quick Reference Guide", u:"https://content.ces.ncsu.edu/home-vegetable-gardening-a-quick-reference-guide" },
  WILKES:   { how:"opened", t:"NC State Wilkes County, Watering wisely (2025)", u:"https://wilkes.ces.ncsu.edu/2025/06/watering-wisely-how-much-your-summer-vegetable-garden-really-needs" },
  NCCOUNTY: { how:"snippet", t:"An NC State county article on vegetable watering (search excerpt): ½–1 in a week at first, 1–1½ in as crops mature", u:"" },
  WSU:      { how:"opened", t:"WSU Skagit Master Gardeners, Square Foot Gardening (citing Gilkeson): close leaves shade out weeds", u:"https://wpcdn.web.wsu.edu/wp-extension/uploads/sites/2056/2018/10/Square-Foot-Gardening.pdf" }
};
const SURES = ["read", "quoted", "calc", "guess"];
const SURE_RANK = { ncs: 5, read: 4, quoted: 3, calc: 2, guess: 1 };
const PRACT = "practitioner estimate";

// ── COEF: every coefficient as data {v, unit, src, sure, why, note?, also?, tune?}. tune:false = a yardstick (1.0), a
// threshold or a unit conversion: a family's factor never changes it. `also` lists further sources that back the idea
// (not the number). Keys are what a family's saved factors use: {[coefKey]: factor}.
const C = (v, unit, src, sure, why, x) => Object.assign({ v, unit, src, sure, why }, x || {});
const COEF = {
  // weeding: Weed = A × w0 × P × mulch × bed × water × stage × crop
  "w0":               C(0.25, "min per sq ft per week", "THRESH", "quoted", "weeding 25 min per 100 sq ft a week on bare ground at the peak: the middle of growers' 20–30 min", { note: PRACT, also: [{ src: "STOREY", note: "½–1 h a week for 100–200 sq ft, all tasks" }] }),
  "pMonth":           C([0.2, 0.3, 0.6, 0.9, 1.2, 1.3, 1.2, 1.0, 0.8, 0.6, 0.4, 0.2], "× by month, Jan…Dec", "RESE", "guess", "how fast weeds come in each month in the NC Piedmont (1 = a typical peak week), built from the soil-temperature triggers", { also: [{ src: "NCHORT", note: "crabgrass comes up as the soil nears 60°F" }, { src: "WAYNE", note: "crabgrass at about 55°F soil" }] }),
  "pSoilF":           C([45, 55, 60, 65], "°F soil at 4 in: band edges", "WAYNE", "quoted", "the soil temperatures where cool-season weeds give way to crabgrass (55–60°F) and goosegrass and pigweed (60–65°F)", { tune: false, also: [{ src: "NCHORT", note: "60°F (read)" }] }),
  "pSoil":            C([0.2, 0.5, 0.9, 1.2, 1.3], "× for soil <45, 45–55, 55–60, 60–65, >65°F", "RESE", "guess", "weed pressure from the soil temperature when the forecast gives it (from September on, never above that month's figure)"),
  "rainFlush":        C(1.2, "×", "RESE", "guess", "a flush of new weeds in the week after a soaking rain"),
  "rainFlushIn":      C(0.5, "in of rain", "RESE", "guess", "how much rain counts as a soaking", { tune: false }),
  "mulch.bare":       C(1.0, "×", "RESE", "calc", "bare soil is the yardstick", { tune: false }),
  "mulch.organic":    C(0.4, "×", "RESE", "guess", "straw, leaves or chips 2–4 in deep: about 40% of bare", { also: [{ src: "PFI", note: "straw took more than twice fabric's weeding time (read)" }, { src: "KPU", note: "mulched beds took less weeding than bare" }] }),
  "mulch.fabric":     C(0.2, "×", "RESE", "guess", "fabric or plastic: about 20% of bare (only the holes and edges)", { also: [{ src: "PFI", note: "fabric under half of straw's weeding time, but 69 min more a bed to lay and lift (read)" }] }),
  "mulch.living":     C(0.6, "×", "RESE", "guess", "living mulch: about 60% of bare (mowing it, not pulling)"),
  "mulch.tarp":       C(0.3, "×", "RESE", "guess", "the first weeks after a tarp comes off: about 30% of bare", { also: [{ src: "UMASS", note: "about 3 weed-free weeks after the tarp is lifted (read)" }] }),
  "tarpWeeks":        C(3, "weeks", "UMASS", "read", "a tarped bed stays nearly weed-free for about 3 weeks after the tarp comes off", { tune: false }),
  "bed.ground":       C(1.0, "×", "RESE", "calc", "in-ground rows are the yardstick", { tune: false }),
  "bed.raised1":      C(0.6, "×", "RESE", "guess", "a raised bed in its first year, filled with weed-free mix"),
  "bed.raised":       C(0.8, "×", "RESE", "guess", "an older raised bed: weed seeds build back up"),
  "bed.container":    C(0.1, "×", "RESE", "guess", "pots and grow bags: almost no weed seeds"),
  "bed.greenhouse":   C(0.6, "×", "MINE", "guess", "beds inside a greenhouse or cold frame: no blown-in seed, but the soil's own seeds still come up", { note: "mine: research E gives no greenhouse figure; set like a first-year raised bed" }),
  "irrig.wet":        C(1.0, "×", "RESE", "calc", "hand or overhead watering wets all the soil: the yardstick", { tune: false }),
  "irrig.drip":       C(0.8, "×", "RESE", "guess", "drip or soaker hose leaves the soil between plants dry, so fewer weeds sprout"),
  "stage.cwfp":       C(1.3, "×", "RESE", "guess", "a young crop in its weed-free weeks: weeds must be kept small", { also: [{ src: "EORG", note: "weeds that come up with the crop start to compete after about 2–3 weeks (read)" }] }),
  "stage.canopy":     C(0.5, "×", "RESE", "guess", "the crop's leaves now shade the soil", { also: [{ src: "WSU", note: "close leaves shade out weeds (read)" }] }),
  "stage.harvest":    C(0.6, "×", "RESE", "guess", "picking season: big plants, fewer new weeds"),
  "stage.bare":       C(1.0, "×", "RESE", "guess", "empty soil still grows weeds and drops their seed unless it is weeded or covered"),
  "stage.perennial":  C(0.6, "×", "RESE", "guess", "an established perennial row (the figure research E's worked example uses for blackberries)"),
  "cwfp.vigorous":    C(5, "weeks", "EORG", "calc", "tomato, squash, cucumber, snap beans, transplanted cabbage family: weed-free the first 4–6 weeks (5 is the middle)"),
  "cwfp.longer":      C(8, "weeks", "CALAG", "quoted", "peppers (and eggplant) need longer: at least 8 weeks weed-free", { also: [{ src: "EORG", note: "eggplant and pepper \"a little longer\" than 4–6 weeks (read)" }] }),
  "cwfp.slow":        C(8, "weeks", "EORG", "read", "carrots, onions and other slow, low crops: at least the first half of their life, 8 weeks or more"),
  "cwfp.lettuce":     C(3, "weeks", "OMAFRA", "quoted", "lettuce and early cabbage: the first 3 weeks"),
  "cwfp.whole":       C(52, "weeks", "NCSONION", "read", "bulb onions (and garlic, shallots, leeks by the same reasoning): weed-free the whole season — they stand no competition", { tune: false, note: "NC State's page gives 4–6 weeks but cites a Texas study that onions can withstand no competition; Ontario says the whole season (excerpt). Whole season kept." }),
  "cwfp.default":     C(6, "weeks", "MINE", "guess", "a crop the weed-free table does not name", { note: "mine: between the vigorous 4–6 and the slow 8+" }),
  "weedC.fine":       C(2.0, "×", "RESE", "guess", "carrots, onions, parsley and direct-sown greens: slow, fiddly hand-weeding between tiny plants", { also: [{ src: "EORG", note: "slow crops need weeding \"early and often\" (read)" }, { src: "STEVENS", note: "carrots, onions and lettuce among the least labor-efficient crops" }] }),
  "weedC.mid":        C(1.2, "×", "RESE", "guess", "beans, beets, lettuce: a little fiddly"),
  "weedC.std":        C(1.0, "×", "RESE", "calc", "transplanted fruiting crops, corn, potatoes, squash: the yardstick", { tune: false }),
  "weedC.perennial":  C(0.8, "×", "RESE", "guess", "perennials: settled roots and a mulched row"),
  "weedC.cover":      C(0.3, "×", "MINE", "guess", "a cover crop shades out most weeds", { note: "mine: research E gives no cover-crop figure" }),
  // care: Care = A × c0 × K (look-overs, tying, thinning, pinching)
  "c0":               C(0.05, "min per sq ft per week", "RESE", "guess", "a look-over for pests and problems: about 2–3 minutes a bed"),
  "care.low":         C(0.5, "×", "RESE", "guess", "potatoes, corn, winter squash, garlic, onions, roots: little to tend", { also: [{ src: "STEVENS", note: "sweet corn, potatoes among the most labor-efficient crops" }] }),
  "care.med":         C(1.0, "×", "RESE", "calc", "cabbage family, peppers, cucumbers, summer squash, beans: the yardstick", { tune: false }),
  "care.high":        C(3.0, "×", "RESE", "guess", "staked tomatoes, trellised cucumbers and pole beans: tying and pruning, about 1–2 min a plant a week"),
  // harvest: picks a week × minutes a pick (per 32 sq ft, or per plant for fruit)
  "picks.cucumber":   C(4.5, "picks a week", "EGH16", "calc", "cucumbers: pick 4–5 times a week (4.5 is the middle)"),
  "picks.okra":       C(3.5, "picks a week", "EGH16", "calc", "okra: at least every other day at the peak"),
  "picks.squash":     C(3, "picks a week", "EGH16", "calc", "summer squash: every 2–3 days"),
  "picks.beans":      C(2.5, "picks a week", "RESE", "guess", "snap beans: about every 2–3 days (NC State gives no number)"),
  "picks.peas":       C(2.5, "picks a week", "MINE", "guess", "peas: picked like beans", { note: "mine: research E gives no pea figure" }),
  "picks.slicer":     C(2.5, "picks a week", "RESE", "guess", "slicing tomatoes: 2–3 picks a week"),
  "picks.peppers":    C(1.5, "picks a week", "RESE", "guess", "peppers and eggplant: 1–2 picks a week"),
  "picks.greens":     C(1.5, "picks a week", "RESE", "guess", "cut-and-come-again greens: 1–2 cuts a week"),
  "picks.herbs":      C(1.5, "picks a week", "MINE", "guess", "herbs: snipped like greens", { note: "mine" }),
  "picks.berries":    C(3, "picks a week", "RESE", "guess", "blackberries, raspberries, blueberries: about 3 picks a week"),
  "picks.strawberry": C(3.5, "picks a week", "EGH14", "calc", "strawberries: pick every other day"),
  "picks.trees":      C(1, "picks a week", "MINE", "guess", "tree fruit and grapes: about one pick a week in season", { note: "mine" }),
  "picks.default":    C(2, "picks a week", "MINE", "guess", "a crop the tables do not name", { note: "mine" }),
  "perPick.beans":    C(12, "min per pick per 32 sq ft", "RESE", "guess", "beans: the slowest to pick, many small pods", { also: [{ src: "STEVENS", note: "beans the least harvest-efficient crops" }] }),
  "perPick.peas":     C(12, "min per pick per 32 sq ft", "MINE", "guess", "peas: picked like beans", { note: "mine" }),
  "perPick.slicer":   C(5, "min per pick per 32 sq ft", "RESE", "guess", "slicing tomatoes: big fruit, quick to pick"),
  "perPick.okra":     C(5, "min per pick per 32 sq ft", "RESE", "guess", "okra pods at 2–3 in"),
  "perPick.cucumber": C(4, "min per pick per 32 sq ft", "RESE", "guess", "cucumbers"),
  "perPick.squash":   C(3, "min per pick per 32 sq ft", "RESE", "guess", "summer squash: few, big fruit"),
  "perPick.peppers":  C(3, "min per pick per 32 sq ft", "RESE", "guess", "peppers"),
  "perPick.greens":   C(8, "min per pick per 32 sq ft", "RESE", "guess", "greens: cutting and rinsing leaves"),
  "perPick.herbs":    C(4, "min per pick per 32 sq ft", "MINE", "guess", "herbs: a few snips", { note: "mine" }),
  "perPick.strawberry": C(8, "min per pick per 32 sq ft", "MINE", "guess", "strawberries: low and small", { note: "mine" }),
  "perPick.blackberry": C(2, "min per pick per plant", "RESE", "guess", "a mature erect blackberry at the peak: 1.5–3 min a pick"),
  "perPick.bush":     C(3, "min per pick per plant", "MINE", "guess", "a blueberry or other fruit bush", { note: "mine" }),
  "perPick.tree":     C(10, "min per pick per plant", "MINE", "guess", "a fruit tree, vine or nut tree in season", { note: "mine" }),
  "perPick.default":  C(5, "min per pick per 32 sq ft", "MINE", "guess", "a crop the tables do not name", { note: "mine" }),
  "pickWeeks.tomato": C(14, "weeks", "MINE", "guess", "tomatoes keep producing to frost (used when no first-frost date is given)", { note: "mine: research E's example picks Jun 29 → Oct 19" }),
  "pickWeeks.pepper": C(12, "weeks", "MINE", "guess", "peppers and eggplant pick to frost (used when no frost date is given)", { note: "mine" }),
  "pickWeeks.okra":   C(10, "weeks", "MINE", "guess", "okra picks to frost (used when no frost date is given)", { note: "mine" }),
  "pickWeeks.cucumber": C(6, "weeks", "MINE", "guess", "cucumbers", { note: "mine" }),
  "pickWeeks.squash": C(8, "weeks", "MINE", "guess", "summer squash (until borers or mildew)", { note: "mine" }),
  "pickWeeks.bushBeans": C(3, "weeks", "MINE", "guess", "bush beans: one flush", { note: "mine" }),
  "pickWeeks.poleBeans": C(6, "weeks", "MINE", "guess", "pole beans", { note: "mine" }),
  "pickWeeks.peas":   C(3, "weeks", "MINE", "guess", "peas", { note: "mine" }),
  "pickWeeks.greens": C(6, "weeks", "MINE", "guess", "cut-and-come-again greens", { note: "mine" }),
  "pickWeeks.herbs":  C(10, "weeks", "MINE", "guess", "annual herbs", { note: "mine" }),
  "pickWeeks.berries": C(5, "weeks", "MINE", "guess", "a berry season", { note: "mine: research E's example picks blackberries Jun 1 → Jul 6" }),
  "pickWeeks.strawberry": C(4, "weeks", "MINE", "guess", "strawberries", { note: "mine" }),
  "pickWeeks.trees":  C(4, "weeks", "MINE", "guess", "a fruit tree's picking", { note: "mine" }),
  "pickWeeks.default": C(6, "weeks", "MINE", "guess", "a crop the tables do not name", { note: "mine" }),
  "pick.ramp":        C(0.5, "×", "MINE", "guess", "the first week of picking: only a few are ready", { note: "mine: research E's example ramps up and tails off" }),
  "pick.tail":        C(0.6, "×", "MINE", "guess", "the last third of the picking weeks: tailing off", { note: "mine" }),
  "once":             C(0.78, "min per sq ft", "RESE", "guess", "a crop dug or cut all at once: 20–30 min for a 32 sq ft bed of carrots, topped and rinsed"),
  // watering: Water = if deficit ≥ 0.4 in: hand 0.623 × A × deficit ÷ gpm + 1; drip 2; containers by the day
  "waterTarget":      C(1.0, "in a week", "EGH16", "read", "about 1 inch of water a week, rain included", { also: [{ src: "WILKES" }, { src: "NCSQG" }] }),
  "waterTargetSummer": C(1.25, "in a week", "NCCOUNTY", "quoted", "1–1½ in a week as fruiting crops mature (June–August)"),
  "galPerSqftIn":     C(0.623, "gal per sq ft per inch", "WILKES", "read", "one inch of water is 0.623 gallons on each square foot", { tune: false }),
  "gpm":              C(5, "gallons a minute", "EGH16", "calc", "a house spigot puts 1 in on 1,000 sq ft in 1.5–2 h: about 5–7 gallons a minute (the low end)"),
  "deficitMin":       C(0.4, "in", "RESE", "guess", "water only when the week is short by 0.4 in or more", { tune: false }),
  "deficit.normal":   C([0, 0, 0.3, 0.3, 0.3, 0.7, 0.7, 0.7, 0.3, 0.3, 0, 0], "in short, by month (no rain data)", "RESE", "guess", "a normal year when no rain is given: short 0.7 in a week June–August, 0.3 (no watering) in spring and fall", { note: "research E's worked-example assumption; the winter zeros are mine. Real rain replaces it." }),
  "water.setup":      C(1, "min", "RESE", "guess", "getting the hose out and putting it away"),
  "water.drip":       C(2, "min a space", "RESE", "guess", "turning on and checking a drip line: 1–3 min"),
  "water.overhead":   C(2, "min a space", "MINE", "guess", "setting and moving a sprinkler", { note: "mine: research E counts hand and drip only" }),
  "water.container":  C(0.5, "min per sq ft of pots per day", "RESE", "guess", "pots dry out: water them every day in summer"),
  "water.containerCoolDays": C(3, "days a week", "MINE", "guess", "pots in a cooler week (short of water, but less than 0.4 in)", { note: "mine" }),
  "water.moist":      C(0.0625, "min per sq ft per day", "RESE", "guess", "keeping a seed bed moist until it comes up: about 3 min a day for a 32 sq ft bed (with the hose minute)"),
  "water.moistWeeks": C(2, "weeks", "RESE", "guess", "small seeds sown outside: keep moist about 14 days", { tune: false, also: [{ src: "NCSQG", note: "new seeds and transplants: water daily until established if no rain (read)" }] }),
  "water.in":         C(0.125, "min per sq ft", "RESE", "guess", "watering transplants in: about 5 min for a 32 sq ft bed (with the hose minute)"),
  // one-time jobs (date-anchored)
  "job.prep":         C(0.6, "min per sq ft", "SCRIBD", "quoted", "readying a bed before planting (weed, compost, rake): about 1 h per 100 sq ft", { note: PRACT + "; research E's example uses 20–30 min a 32 sq ft bed" }),
  "job.prepLead":     C(14, "days before planting", "RESE", "guess", "beds are readied about 2 weeks ahead", { tune: false }),
  "job.plant":        C(0.6, "min per sq ft", "SCRIBD", "quoted", "sowing or planting out: about 1 h per 100 sq ft", { note: PRACT }),
  "job.thin":         C(0.6, "min per sq ft", "RESE", "guess", "thinning seedlings: about 20 min for a 32 sq ft bed, about 2 weeks after sowing"),
  "job.thinAt":       C(14, "days after sowing", "RESE", "guess", "when thinning happens", { tune: false }),
  "job.stake":        C(0.9, "min per sq ft", "RESE", "guess", "setting stakes, cages or trellis: about 30 min for a 32 sq ft bed, the week before planting"),
  "job.mulch":        C(0.45, "min per sq ft", "RESE", "guess", "spreading straw or leaves: about 15 min for a 32 sq ft bed, after the soil warms"),
  "job.mulchAt":      C(14, "days after planting", "RESE", "guess", "mulch goes on once the plants are up and the soil is warm", { tune: false }),
  "job.side":         C(4, "min per 32 sq ft (+ the hose minute)", "RESE", "guess", "side-dressing a bed: 3–5 min"),
  "side.fruit":       C([3, 7, 11], "weeks after planting", "RESE", "guess", "tomatoes, eggplant, okra: 2–3 side-dressings, the first at fruit set (about 3–4 weeks) then every 3–4 weeks", { tune: false, also: [{ src: "EGH16", note: "2–3 side-dressings a season (read)" }] }),
  "side.mid":         C(0.5, "share of the days to harvest", "EGH16", "read", "beans, cabbage family, peppers, potatoes, squash, sweet corn: one side-dressing about midway to maturity", { tune: false }),
  "side.fall":        C([3, 6], "weeks after planting", "EGH16", "read", "fall crops: feed at 3 and 6 weeks after planting", { tune: false }),
  "job.cleanup":      C(1.0, "min per sq ft", "RESE", "guess", "pulling spent plants and stakes at the end: research E's example takes 40 min for a 32 sq ft tomato bed"),
  "job.clear":        C(0.2, "min per sq ft", "MINE", "guess", "clearing the bed after a crop that was harvested all at once", { note: "mine" }),
  "job.pruneCane":    C(5.5, "min per plant", "RESE", "guess", "late winter: cut blackberry laterals to 12–18 in and tie the canes (40 min for 7 plants)"),
  "job.floricane":    C(6.5, "min per plant", "RESE", "guess", "after picking: cut out the canes that fruited (45 min for 7 plants)"),
  "job.tip":          C(1.5, "min per plant", "RESE", "guess", "summer: tip the new canes (10 min for 7 plants)"),
  "job.feed":         C(5, "min a row or bed", "RESE", "guess", "fertilizing a perennial row (split early spring and after picking for blackberries)"),
  "job.mulchTop":     C(0.25, "min per sq ft", "RESE", "guess", "topping up a perennial row's mulch once a year: 15 min for 60 sq ft"),
  "job.pruneWoody":   C(5, "min per plant", "MINE", "guess", "late-winter pruning of a bush, vine or young tree", { note: "mine: research E times only blackberries" }),
  // weeding due (research E's scheduler hooks) and the price of being late
  "due.peak":         C(7, "days", "RESE", "guess", "weed every 7 days while a crop is young or weeds are at their peak", { also: [{ src: "EORG", note: "weeds start to compete after about 2–3 weeks; cultivate before they pass 1 in (read)" }] }),
  "due.mid":          C(10, "days", "RESE", "guess", "every 10 days in the middle of the year"),
  "due.cool":         C(14, "days", "RESE", "guess", "every 14 days in the cool months or under a closed canopy"),
  "due.cold":         C(21, "days", "RESE", "guess", "every 21 days in the coldest months or under mulch in the cool months"),
  "due.pPeak":        C(1.0, "weed pressure", "RESE", "guess", "pressure at or above this is the peak", { tune: false }),
  "due.pMid":         C(0.6, "weed pressure", "RESE", "guess", "below this is the cool months", { tune: false }),
  "due.pCold":        C(0.4, "weed pressure", "MINE", "guess", "below this is the coldest months", { tune: false, note: "mine: research E gives 14–21 days without saying which" }),
  "overdue.w1":       C(2, "× at a week late", "RESE", "guess", "weeding a week late takes about twice as long"),
  "overdue.w2":       C(5, "× at two weeks late or more", "RESE", "guess", "two weeks late (weeds 2–3 in or taller) takes about five times as long", { also: [{ src: "EORG", note: "2–3 in weeds need much more soil-disturbing work (read)" }] })
};

// ── crop classes: which coefficients a crop uses. C weeding difficulty · K care · cwfp weed-free weeks · harvest mode
// (repeat | once | none) with picks/perPick/weeks keys · side-dressing pattern · thin, moist (keep the seed bed moist),
// stake, fruiting (gets the summer water target), toFrost (picks to the first frost), perennial, jobs (cane | woody | mulch).
const K = (o) => Object.assign({ C: "weedC.std", K: "care.med", cwfp: "cwfp.default", harvest: "none", side: null }, o);
const CLASSES = {
  "tomato":        K({ name: "staked tomatoes", K: "care.high", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.slicer", perPick: "perPick.slicer", weeks: "pickWeeks.tomato", toFrost: true, side: "fruit", stake: true, fruiting: true }),
  "pepper":        K({ name: "peppers", cwfp: "cwfp.longer", harvest: "repeat", picks: "picks.peppers", perPick: "perPick.peppers", weeks: "pickWeeks.pepper", toFrost: true, side: "mid", fruiting: true }),
  "eggplant":      K({ name: "eggplant", cwfp: "cwfp.longer", harvest: "repeat", picks: "picks.peppers", perPick: "perPick.peppers", weeks: "pickWeeks.pepper", toFrost: true, side: "fruit", fruiting: true }),
  "okra":          K({ name: "okra", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.okra", perPick: "perPick.okra", weeks: "pickWeeks.okra", toFrost: true, side: "fruit", fruiting: true }),
  "cucumber":      K({ name: "cucumbers", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.cucumber", perPick: "perPick.cucumber", weeks: "pickWeeks.cucumber", side: "mid", fruiting: true, trellisK: "care.high" }),
  "squash":        K({ name: "summer squash", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.squash", perPick: "perPick.squash", weeks: "pickWeeks.squash", side: "mid", fruiting: true }),
  "vine-once":     K({ name: "winter squash, pumpkins and melons", K: "care.low", cwfp: "cwfp.vigorous", harvest: "once", side: "mid", fruiting: true }),
  "beans-bush":    K({ name: "bush beans", C: "weedC.mid", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.beans", perPick: "perPick.beans", weeks: "pickWeeks.bushBeans", side: "mid" }),
  "beans-pole":    K({ name: "pole beans", C: "weedC.mid", K: "care.high", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.beans", perPick: "perPick.beans", weeks: "pickWeeks.poleBeans", side: "mid", stake: true }),
  "dry-beans":     K({ name: "dry beans", C: "weedC.mid", K: "care.low", cwfp: "cwfp.vigorous", harvest: "once", side: "mid" }),
  "peas":          K({ name: "peas", C: "weedC.mid", harvest: "repeat", picks: "picks.peas", perPick: "perPick.peas", weeks: "pickWeeks.peas" }),
  "peas-vine":     K({ name: "vining peas", C: "weedC.mid", K: "care.high", harvest: "repeat", picks: "picks.peas", perPick: "perPick.peas", weeks: "pickWeeks.peas", stake: true }),
  "corn":          K({ name: "corn", K: "care.low", cwfp: "cwfp.vigorous", harvest: "once", side: "mid" }),
  "potato":        K({ name: "potatoes and other dug crops", K: "care.low", cwfp: "cwfp.vigorous", harvest: "once", side: "mid" }),
  "head":          K({ name: "cabbage-family heads and other transplants cut once", Cdirect: "weedC.mid", cwfp: "cwfp.vigorous", harvest: "once", side: "mid" }),
  "greens":        K({ name: "cut-and-come-again greens", C: "weedC.mid", Cdirect: "weedC.fine", cwfp: "cwfp.vigorous", harvest: "repeat", picks: "picks.greens", perPick: "perPick.greens", weeks: "pickWeeks.greens", side: "mid", moist: true }),
  "lettuce":       K({ name: "head lettuce and chicories", C: "weedC.mid", Cdirect: "weedC.fine", cwfp: "cwfp.lettuce", harvest: "once", moist: true }),
  "root-fine":     K({ name: "carrots, parsnips and other slow roots", C: "weedC.fine", K: "care.low", cwfp: "cwfp.slow", harvest: "once", thin: true, moist: true }),
  "root-quick":    K({ name: "radishes", C: "weedC.fine", K: "care.low", cwfp: "cwfp.lettuce", harvest: "once", thin: true, moist: true }),
  "root-mid":      K({ name: "beets, turnips and other roots", C: "weedC.mid", K: "care.low", cwfp: "cwfp.vigorous", harvest: "once", thin: true, moist: true }),
  "allium":        K({ name: "bulb onions, garlic, shallots, leeks", C: "weedC.fine", K: "care.low", cwfp: "cwfp.whole", harvest: "once" }),
  "allium-green":  K({ name: "green onions", C: "weedC.fine", K: "care.low", cwfp: "cwfp.slow", harvest: "repeat", picks: "picks.greens", perPick: "perPick.greens", weeks: "pickWeeks.greens" }),
  "herb":          K({ name: "annual herbs", C: "weedC.mid", Cdirect: "weedC.fine", harvest: "repeat", picks: "picks.herbs", perPick: "perPick.herbs", weeks: "pickWeeks.herbs", moist: true }),
  "herb-fine":     K({ name: "parsley", C: "weedC.fine", harvest: "repeat", picks: "picks.herbs", perPick: "perPick.herbs", weeks: "pickWeeks.herbs", moist: true }),
  "herb-perennial": K({ name: "perennial herbs", C: "weedC.perennial", K: "care.low", harvest: "repeat", picks: "picks.herbs", perPick: "perPick.herbs", weeks: "pickWeeks.herbs", perennial: true, jobs: "mulch" }),
  "perennial-veg": K({ name: "perennial vegetables", C: "weedC.perennial", K: "care.low", harvest: "once", perennial: true, jobs: "mulch" }),
  "cane":          K({ name: "blackberries and raspberries", C: "weedC.perennial", K: "care.low", harvest: "repeat", picks: "picks.berries", perPick: "perPick.blackberry", weeks: "pickWeeks.berries", perPlant: true, perennial: true, jobs: "cane" }),
  "bush-fruit":    K({ name: "blueberries and other fruit bushes", C: "weedC.perennial", K: "care.low", harvest: "repeat", picks: "picks.berries", perPick: "perPick.bush", weeks: "pickWeeks.berries", perPlant: true, perennial: true, jobs: "woody" }),
  "strawberry":    K({ name: "strawberries", C: "weedC.mid", harvest: "repeat", picks: "picks.strawberry", perPick: "perPick.strawberry", weeks: "pickWeeks.strawberry", jobs: "mulch" }),
  "vine-fruit":    K({ name: "grapes, muscadines and kiwi", C: "weedC.perennial", K: "care.low", harvest: "repeat", picks: "picks.trees", perPick: "perPick.tree", weeks: "pickWeeks.trees", perPlant: true, perennial: true, jobs: "woody" }),
  "tree":          K({ name: "fruit and nut trees", C: "weedC.perennial", K: "care.low", harvest: "repeat", picks: "picks.trees", perPick: "perPick.tree", weeks: "pickWeeks.trees", perPlant: true, perennial: true, jobs: "woody" }),
  "flower":        K({ name: "flowers", K: "care.low" }),
  "cover":         K({ name: "cover crops", C: "weedC.cover", K: "care.low" }),
  "default":       K({ name: "an average vegetable", C: "weedC.mid", harvest: "repeat", picks: "picks.default", perPick: "perPick.default", weeks: "pickWeeks.default" })
};
const CROP_CLASS = {
  // NC State's 56 (gardenpack_nc_central.js)
  "tomato": "tomato", "pepper": "pepper", "eggplant": "eggplant", "okra": "okra", "cucumber": "cucumber", "squash-summer": "squash",
  "squash-winter": "vine-once", "pumpkin": "vine-once", "cantaloupe": "vine-once", "watermelon": "vine-once",
  "snap-bean-bush": "beans-bush", "lima-bean-bush": "beans-bush", "southern-pea": "beans-bush", "snap-bean-pole": "beans-pole", "lima-bean-pole": "beans-pole",
  "pea-bush": "peas", "pea-vining": "peas-vine", "sweet-corn": "corn", "potato": "potato", "sweet-potato": "potato", "peanut": "potato",
  "broccoli": "head", "cabbage": "head", "cauliflower": "head", "brussels-sprouts": "head", "kohlrabi": "head", "chinese-cabbage": "head",
  "celery": "head", "florence-fennel": "head",
  "collards": "greens", "kale": "greens", "swiss-chard": "greens", "mustard": "greens", "lettuce-leaf": "greens", "spinach": "greens",
  "arugula": "greens", "pac-choi": "greens", "lettuce-head": "lettuce",
  "carrot": "root-fine", "parsnip": "root-fine", "radish": "root-quick", "beet": "root-mid", "turnip": "root-mid", "rutabaga": "root-mid",
  "onion-bulb": "allium", "garlic": "allium", "leek": "allium", "onion-green": "allium-green",
  "basil": "herb", "cilantro": "herb", "dill": "herb", "parsley": "herb-fine",
  "asparagus": "perennial-veg", "artichoke-globe": "perennial-veg", "jerusalem-artichoke": "perennial-veg", "sunflower": "flower",
  // the extra pack's vegetables (gardenpack_nc_central_extra.js); its other groups are classed by group below
  "dry-bean": "dry-beans", "edamame": "beans-bush", "yardlong-bean": "beans-pole", "broccoli-raab": "greens", "tatsoi": "greens",
  "mizuna": "greens", "komatsuna": "greens", "celeriac": "head", "popcorn": "corn", "endive-escarole": "lettuce", "radicchio": "lettuce",
  "gourd-edible": "squash", "mache": "greens", "malabar-spinach": "greens", "new-zealand-spinach": "greens", "honeydew": "vine-once",
  "shallot": "allium", "daikon": "root-mid", "tomatillo": "pepper", "ground-cherry": "pepper", "amaranth-greens": "greens",
  "cress": "greens", "salsify": "root-fine",
  "blackberry": "cane", "raspberry": "cane", "strawberry-annual": "strawberry", "strawberry-matted": "strawberry"
};
const GROUP_CLASS = { "small-fruit": "bush-fruit", "vine": "vine-fruit", "tree-fruit": "tree", "nut": "tree", "flower": "flower",
  "cover": "cover", "perennial-veg": "perennial-veg" };

// ── dates: whole days since 1970-01-01, by arithmetic (no Date object) ──
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function dayNum(y, m, d) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function civil(z) {
  z += 719468;
  const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp + (mp < 10 ? 3 : -9);
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}
const pad = n => (n < 10 ? "0" : "") + n;
function isoDay(iso) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(typeof iso === "string" ? iso : "");
  if (!m) return NaN;
  const y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > (mo === 2 && isLeap(y) ? 29 : MDAYS[mo - 1])) return NaN;
  return dayNum(y, mo, d);
}
function dayIso(n) { const c = civil(n); return c.y + "-" + pad(c.m) + "-" + pad(c.d); }
function mdDay(y, md) {                                    // "MM-DD" in year y → day number ("02-29" → Feb 28 in a common year)
  const m = /^(\d\d)-(\d\d)$/.exec(typeof md === "string" ? md : "");
  if (!m) return NaN;
  const mo = +m[1]; let d = +m[2];
  if (mo < 1 || mo > 12 || d < 1) return NaN;
  const max = mo === 2 && isLeap(y) ? 29 : MDAYS[mo - 1];
  if (d > max) { if (mo === 2 && d === 29) d = 28; else return NaN; }
  return dayNum(y, mo, d);
}
const weekday = n => ((n + 4) % 7 + 7) % 7;                // 0 Sunday … 6 Saturday
const r1 = x => Math.round(x * 10) / 10;
const fmtMin = m => (m >= 60 ? Math.floor(m / 60) + " h " + Math.round(m % 60) + " min" : Math.round(m) + " min");

// ── small readers ──
const coefOf = ctx => (ctx && ctx.coef) || COEF;
const cv = (T, k) => (T[k] ? T[k].v : COEF[k].v);
const cs = (T, k) => (T[k] ? T[k].sure : COEF[k].sure);
function weakest(list) { let s = null; list.forEach(x => { if (x && (s === null || SURE_RANK[x] < SURE_RANK[s])) s = x; }); return s || "guess"; }
function listOf(x) { if (!x) return []; if (Array.isArray(x)) return x.filter(Boolean); return Object.keys(x).map(k => Object.assign({ id: k }, x[k])); }
function packsOf(ctx) { const p = ctx && (ctx.packs || ctx.pack); return !p ? [] : Array.isArray(p) ? p : [p]; }
function findCrop(id, packs) {
  for (const p of packs) {
    if (p && typeof p.byId === "function") { const c = p.byId(id); if (c) return { crop: c, pack: p }; }
    else if (p && Array.isArray(p.crops)) { const c = p.crops.find(x => x.id === id); if (c) return { crop: c, pack: p }; }
  }
  return null;
}

// classOf(cropId, packs) → {key, cls, crop, pack, by:"crop"|"base"|"group"|"kind"|"default", fallback, why?}
function classOf(cropId, packs) {
  const f = findCrop(cropId, packs || []);
  const crop = f && f.crop;
  const name = (crop && crop.name) || String(cropId || "this crop");
  if (CROP_CLASS[cropId]) return { key: CROP_CLASS[cropId], cls: CLASSES[CROP_CLASS[cropId]], crop, pack: f && f.pack, by: "crop", fallback: false };
  // a family's "kind of" crop (garden.js own crops: crop._base = its parent's id) works like its parent; its own days, spacing and
  // windows still come from the crop itself (GARDENWORKHOOK 2026-12-03)
  if (crop && crop._base && CROP_CLASS[crop._base]) { const k = CROP_CLASS[crop._base]; return { key: k, cls: CLASSES[k], crop, pack: f.pack, by: "base", fallback: false, why: name + " is counted like the crop it is a kind of" }; }
  if (crop) {
    if (crop.group === "herb") { const k = crop.life === "perennial" ? "herb-perennial" : "herb"; return { key: k, cls: CLASSES[k], crop, pack: f.pack, by: "group", fallback: false, why: name + " is counted as " + CLASSES[k].name + " (its group in the crop list)" }; }
    if (GROUP_CLASS[crop.group]) { const k = GROUP_CLASS[crop.group]; return { key: k, cls: CLASSES[k], crop, pack: f.pack, by: "group", fallback: false, why: name + " is counted as " + CLASSES[k].name + " (its group in the crop list)" }; }
    if (crop.kind === "perennial") return { key: "perennial-veg", cls: CLASSES["perennial-veg"], crop, pack: f.pack, by: "kind", fallback: false, why: name + " is counted as a perennial vegetable" };
    if (crop.kind === "herb") return { key: "herb", cls: CLASSES.herb, crop, pack: f.pack, by: "kind", fallback: false, why: name + " is counted as an annual herb" };
    return { key: "default", cls: CLASSES.default, crop, pack: f.pack, by: "default", fallback: true, why: name + " is not in the work tables yet: counted as an average vegetable" };
  }
  return { key: "default", cls: CLASSES.default, crop: null, pack: null, by: "default", fallback: true, why: name + " is not in the crop list: counted as an average vegetable" };
}

// ── spaces ──
const NOT_GROWING = /^(compost|barrel|rain|potting|tool|fence|path|shed|spigot|bin)/i;
// A container group's w/l/sqft is ONE container's size and count is how many (gardenspaces.js); only a container kind reads count,
// so no other kind's area (or estimate) can change. GARDENWORKPAGE 2026-12-03: "a group of 5 bags counts as 5".
const POTS = /^(container|pot|bag|planter|tub)/i;
function spaceArea(s) {
  if (!s) return 0;
  const one = s.sqft > 0 ? +s.sqft : (+s.w || 0) * (+s.l || 0), n = +s.count;
  return one > 0 ? one * (POTS.test(String(s.kind || "")) && Number.isInteger(n) && n >= 1 ? n : 1) : 0;
}
function mulchOf(s) {
  const m = String((s && s.mulch) || "bare").toLowerCase();
  if (/^(organic|straw|leaf|leaves|chips?|wood|bark|pine|compost|hay|grass)/.test(m)) return "organic";
  if (/^(fabric|plastic|landscape|cloth)/.test(m)) return "fabric";
  if (/^(living|clover|cover)/.test(m)) return "living";
  return "bare";
}
function waterOf(s) {
  const w = String((s && s.water) || "hand").toLowerCase();
  if (/^(drip|soaker)/.test(w)) return "drip";
  if (/^(overhead|sprinkler)/.test(w)) return "overhead";
  if (/^(none|rain)/.test(w)) return "none";
  return "hand";
}
// spaceType(space, year) → {cat: ground|raised|container|greenhouse|indoor|none, bedKey}
function spaceType(s, year) {
  const k = String((s && s.kind) || "bed").toLowerCase();
  if (NOT_GROWING.test(k)) return { cat: "none", bedKey: null };
  if (/^(shelf|indoor|light)/.test(k)) return { cat: "indoor", bedKey: null };
  if (POTS.test(k)) return { cat: "container", bedKey: "bed.container" };
  if (/^(greenhouse|hoop|tunnel|cold)/.test(k)) return { cat: "greenhouse", bedKey: "bed.greenhouse" };
  const raised = s.raised === true || (s.raised !== false && /^(bed|raised|sfg|square)/.test(k));
  if (raised) {
    const yb = +s.yearBuilt;
    return { cat: "raised", bedKey: yb && year && year - yb < 1 ? "bed.raised1" : "bed.raised" };
  }
  return { cat: "ground", bedKey: "bed.ground" };
}
function tarpState(s, day, T) {                            // → "on" | "after" (within tarpWeeks of lifting) | null
  const list = Array.isArray(s && s.tarp) ? s.tarp : [];
  let st = null;
  for (const t of list) {
    const on = isoDay(t && t.on), off = isoDay(t && t.off);
    if (isNaN(on)) continue;
    if (day >= on && (isNaN(off) || day <= off)) return "on";
    if (!isNaN(off) && day > off && day <= off + 7 * cv(T, "tarpWeeks")) st = "after";
  }
  return st;
}

// ── weed pressure for a week (month table, or the soil temperature when the forecast gives it; a soaking rain adds a flush) ──
function pressure(ws, ctx) {
  const T = coefOf(ctx), mid = civil(ws + 3), mo = mid.m - 1;
  const wx = ctx && ctx.weather && ctx.weather[dayIso(ws)];
  let p = cv(T, "pMonth")[mo], key = "pMonth", because = "weeds in " + MON[mo];
  if (wx && typeof wx.soilF === "number" && isFinite(wx.soilF)) {
    const edges = cv(T, "pSoilF"), vals = cv(T, "pSoil");
    let i = 0; while (i < edges.length && wx.soilF >= edges[i]) i++;
    let ps = vals[i];
    if (mo >= 8 && ps > p) ps = p;
    p = ps; key = "pSoil"; because = "soil at " + Math.round(wx.soilF) + "°F";
  }
  let flush = false;
  if (wx && typeof wx.rain === "number" && wx.rain >= cv(T, "rainFlushIn")) { p *= cv(T, "rainFlush"); flush = true; }
  return { p, key, flush, month: mo, because };
}
function pWord(p, mo) {
  if (p >= 1.2) return "weeds at their peak";
  if (p >= 0.9) return "weeds growing fast";
  if (p >= 0.6) return mo >= 7 ? "weeds slowing down" : "weeds waking up";
  return "weeds slow in the cool months";
}
const MULCH_WORD = { bare: "bare soil", organic: "straw or leaf mulch: about 40% of bare", fabric: "fabric: about 20% of bare (holes and edges only)", living: "living mulch: about 60% of bare (mowing, not pulling)" };

// ── water: how short the week is ──
function deficit(ws, ctx, cat, fruitingNow) {
  const T = coefOf(ctx), mo = civil(ws + 3).m - 1;
  const target = fruitingNow && mo >= 5 && mo <= 7 ? cv(T, "waterTargetSummer") : cv(T, "waterTarget");
  if (cat === "greenhouse" || cat === "indoor") return { d: target, because: "no rain reaches it: " + target + " in a week by hand", keys: [fruitingNow && mo >= 5 && mo <= 7 ? "waterTargetSummer" : "waterTarget"] };
  const wx = ctx && ctx.weather && ctx.weather[dayIso(ws)];
  if (wx && typeof wx.rain === "number" && isFinite(wx.rain)) {
    const d = Math.max(0, target - wx.rain);
    return { d, because: wx.rain + " in of rain against " + target + " in needed", keys: [fruitingNow && mo >= 5 && mo <= 7 ? "waterTargetSummer" : "waterTarget"] };
  }
  const d = cv(T, "deficit.normal")[mo];
  return { d, because: "a normal " + MON[mo] + " (no rain given): about " + d + " in short", keys: ["deficit.normal"] };
}

// ── a planting's year: when it starts, when picking runs, when it ends ──
function parseDays(s) {
  if (s == null) return null;
  const t = String(typeof s === "object" ? s.v : s);
  if (/year/i.test(t)) return null;
  const m = /(\d+)/.exec(t);
  if (!m) return null;
  return /month/i.test(t) ? +m[1] * 30 : +m[1];
}
const HOWCODE = { direct: ["S"], seed: ["S"], plant: ["T", "B", "C", "Tu"], indoors: ["T"], gh: ["T"], transplant: ["T"], bulb: ["B"], crown: ["C"], tuber: ["Tu"] };
function daysFor(crop, fromSown) {
  if (!crop) return { days: null };
  if (crop.ncs && crop.ncs.days) {
    const order = fromSown ? ["S", "T", "B", "C", "Tu"] : ["T", "B", "C", "Tu", "S"];
    for (const code of order) { const d = parseDays(crop.ncs.days[code]); if (d) return { days: d, code, sure: "ncs" }; }
    return { days: null };
  }
  if (crop.days) { const d = parseDays(crop.days); if (d) return { days: d, code: null, sure: crop.days.sure || "guess" }; }
  return { days: null };
}
function dated(p, k) { const a = p && p.did && p.did[k], b = p && p.plan && p.plan[k]; const x = isoDay(a); return !isNaN(x) ? x : isoDay(b); }
function windowStart(p, crop, pack) {                       // no dates: the middle of the pack's window for this season and way
  if (!crop || !(+p.year)) return null;
  const y = +p.year, codes = HOWCODE[p.how] || ["S", "T", "B", "C", "Tu"];
  if (pack && typeof pack.windows === "function" && crop.ncs) {
    const ws = pack.windows(crop).filter(w => codes.indexOf(w.code) >= 0 && (!p.season || w.season === p.season));
    if (ws.length) { const a = mdDay(y, ws[0].from), b = mdDay(y, ws[0].to); if (!isNaN(a) && !isNaN(b) && b >= a) return { day: a + Math.floor((b - a) / 2), sown: ws[0].code === "S", why: "no dates yet: the middle of the crop list's " + ws[0].how + " window" }; }
  }
  const win = Array.isArray(crop.win) ? crop.win.filter(w => w.from && w.to && !w.where && (!p.season || w.season === p.season)) : [];
  if (win.length) { const a = mdDay(y, win[0].from), b = mdDay(y, win[0].to); if (!isNaN(a) && !isNaN(b) && b >= a) return { day: a + Math.floor((b - a) / 2), sown: win[0].how === "seed", why: "no dates yet: the middle of the crop list's window" }; }
  return null;
}
function harvestMonths(crop) { const h = crop && crop.harvest && crop.harvest.v; return h && Array.isArray(h.months) && h.months.length ? h.months : null; }

// timeline(planting, packs, year, ctx) → {ok, start, sown, first, end, hFrom, hTo, perennial, established, young, notes[], plantedYear}
function timeline(p, ci, year, ctx) {
  const T = coefOf(ctx), cls = ci.cls, crop = ci.crop, notes = [];
  const perennial = !!cls.perennial || (crop && (crop.life === "perennial" || crop.kind === "perennial") && cls.perennial !== false && ci.key !== "strawberry");
  const out = dated(p, "out"), sownD = dated(p, "sown");
  let start = !isNaN(out) ? out : sownD, sown = isNaN(out) && !isNaN(sownD);
  if (p && p.how === "direct" && !isNaN(sownD)) { start = sownD; sown = true; }
  let startWhy = null;
  if (isNaN(start)) {
    const w = windowStart(p, crop, ci.pack);
    if (w) { start = w.day; sown = w.sown; startWhy = w.why; notes.push(w.why); }
  }
  if (perennial) {
    const py = +p.planted || (!isNaN(start) ? civil(start).y : null);
    const established = !py || year > py;                  // planted this year → not yet established
    const firstCropYrs = crop && crop.firstCrop && typeof crop.firstCrop.v === "number" ? crop.firstCrop.v : null;
    const young = py && firstCropYrs ? year - py < firstCropYrs : false;
    const pStart = !established && !isNaN(start) ? start : dayNum(year, 1, 1);
    const pEnd = !isNaN(dated(p, "done")) ? dated(p, "done") : dayNum(year, 12, 31);
    let hFrom = NaN, hTo = NaN;
    const months = harvestMonths(crop);
    if (cls.harvest !== "none" && !young && months) {
      hFrom = dayNum(year, months[0], 1);
      const wk = cv(T, cls.weeks || "pickWeeks.default");
      hTo = cls.harvest === "once" ? hFrom + 6 : hFrom + wk * 7 - 1;
      const lastM = months[months.length - 1], monthsEnd = dayNum(year, lastM, lastM === 2 && isLeap(year) ? 29 : MDAYS[lastM - 1]);
      if (hTo > monthsEnd && cls.harvest !== "once") hTo = Math.max(monthsEnd, hFrom + 6);
    } else if (cls.harvest !== "none") notes.push(young ? "too young to pick this year" : "the crop list gives no picking months: no picking time counted");
    if (!isNaN(dated(p, "first"))) { const f = dated(p, "first"); const len = !isNaN(hTo) ? hTo - hFrom : 7 * cv(T, cls.weeks || "pickWeeks.default") - 1; hFrom = f; hTo = f + len; }
    return { ok: true, start: pStart, sown: false, first: hFrom, end: pEnd, hFrom, hTo, perennial: true, established, young, plantedYear: py, notes };
  }
  if (isNaN(start)) return { ok: false, notes: ["no dates yet: not counted"], perennial: false };
  const dd = daysFor(crop, sown);
  let first = dated(p, "first");
  if (isNaN(first) && dd.days) first = start + dd.days;
  if (isNaN(first) && cls.harvest !== "none") notes.push("no days-to-harvest in the crop list: no picking time counted");
  const done = dated(p, "done");
  let hFrom = NaN, hTo = NaN, end;
  if (cls.harvest === "repeat" && !isNaN(first)) {
    hFrom = first;
    const ff = ctx && ctx.profile && ctx.profile.firstFrost;
    const frostDay = cls.toFrost && ff ? mdDay(civil(first).y, ff) : NaN;
    hTo = !isNaN(frostDay) && frostDay > first + 6 ? frostDay : first + 7 * cv(T, cls.weeks) - 1;
    end = hTo;
  } else if (cls.harvest === "once" && !isNaN(first)) { hFrom = first; hTo = first + 6; end = hTo; }
  else end = !isNaN(first) ? first + 27 : start + 119;
  if (!isNaN(done)) { end = done; if (!isNaN(hTo) && hTo > done) hTo = done; if (!isNaN(hFrom) && hFrom > done) { hFrom = NaN; hTo = NaN; } }
  return { ok: true, start, sown, first, end, hFrom, hTo, perennial: false, established: false, young: false, days: dd.days, startWhy, notes };
}

// ── one-time jobs for a planting in a year: [{day, what, kind, minutes, because, keys}] ──
function jobs(p, space, ci, tl, A, year, ctx) {
  const T = coefOf(ctx), cls = ci.cls, out = [], st = spaceType(space, year), name = (ci.crop && ci.crop.name) || String(p.crop);
  const qty = +p.qty > 0 ? +p.qty : plantsIn(ci.crop, A);
  const add = (day, what, kind, minutes, because, keys) => { if (!isNaN(day) && minutes > 0) out.push({ day, what, kind, minutes, because, keys }); };
  if (!tl.ok) return out;
  if (tl.perennial) {
    const inYear = md => mdDay(year, md);
    if (cls.jobs === "cane") {
      add(inYear("02-15"), "prune laterals and tie canes", "oneOff", qty * cv(T, "job.pruneCane"), qty + " plants × " + cv(T, "job.pruneCane") + " min, late winter", ["job.pruneCane"]);
      add(inYear("03-01"), "feed (first half)", "oneOff", cv(T, "job.feed"), "early spring feeding", ["job.feed"]);
      if (!isNaN(tl.hTo)) { add(tl.hTo + 7, "cut out the canes that fruited", "oneOff", qty * cv(T, "job.floricane"), qty + " plants × " + cv(T, "job.floricane") + " min, after picking", ["job.floricane"]);
        add(tl.hTo + 7, "feed (second half)", "oneOff", cv(T, "job.feed"), "feeding just after picking", ["job.feed"]); }
      add(inYear("08-01"), "tip the new canes", "oneOff", qty * cv(T, "job.tip"), qty + " plants × " + cv(T, "job.tip") + " min", ["job.tip"]);
    } else if (cls.jobs === "woody") {
      add(inYear("02-15"), "late-winter pruning", "oneOff", qty * cv(T, "job.pruneWoody"), qty + " plants × " + cv(T, "job.pruneWoody") + " min", ["job.pruneWoody"]);
      add(inYear("03-01"), "feed", "oneOff", cv(T, "job.feed"), "spring feeding", ["job.feed"]);
    }
    if (st.cat !== "container" && st.cat !== "indoor") add(inYear("03-08"), "top up the mulch", "oneOff", A * cv(T, "job.mulchTop"), Math.round(A) + " sq ft × " + cv(T, "job.mulchTop") + " min, once a year", ["job.mulchTop"]);
    if (!tl.established && tl.start > dayNum(year, 1, 1)) add(tl.start, "plant " + name, "oneOff", A * cv(T, "job.plant"), Math.round(A) + " sq ft × " + cv(T, "job.plant") + " min", ["job.plant"]);
    return out;
  }
  const s = tl.start;
  if (p.prep !== false && st.cat !== "indoor") add(s - cv(T, "job.prepLead"), "ready the bed for " + name, "oneOff", A * cv(T, "job.prep"), Math.round(A) + " sq ft × " + cv(T, "job.prep") + " min (weed, compost, rake), 2 weeks ahead", ["job.prep"]);
  if (cls.stake || (p.trellis && cls.trellisK)) add(s - 7, "set stakes, cages or trellis", "oneOff", A * cv(T, "job.stake"), Math.round(A) + " sq ft × " + cv(T, "job.stake") + " min", ["job.stake"]);
  add(s, (tl.sown ? "sow " : "plant out ") + name, "oneOff", A * cv(T, "job.plant"), Math.round(A) + " sq ft × " + cv(T, "job.plant") + " min", ["job.plant"]);
  if (!tl.sown) add(s, "water the new plants in", "water", cv(T, "water.setup") + A * cv(T, "water.in"), "new transplants need a soaking the day they go out", ["water.setup", "water.in"]);
  if (cls.thin && tl.sown) add(s + cv(T, "job.thinAt"), "thin the seedlings", "oneOff", A * cv(T, "job.thin"), Math.round(A) + " sq ft × " + cv(T, "job.thin") + " min, about 2 weeks after sowing", ["job.thin"]);
  if (mulchOf(space) === "organic" && st.cat !== "container" && st.cat !== "indoor") add(s + cv(T, "job.mulchAt"), "spread the mulch", "oneOff", A * cv(T, "job.mulch"), Math.round(A) + " sq ft × " + cv(T, "job.mulch") + " min, once the soil is warm", ["job.mulch"]);
  // side-dressing: fruiting pattern, else fall crops at 3 and 6 weeks, else once midway
  const sideMin = cv(T, "water.setup") + cv(T, "job.side") * A / 32;
  const fall = civil(s).m > 6 || (civil(s).m === 6 && civil(s).d >= 15);
  let sideDays = [], sideKey = null;
  if (cls.side === "fruit") { sideDays = cv(T, "side.fruit").map(w => s + 7 * w); sideKey = "side.fruit"; }
  else if (fall) { sideDays = cv(T, "side.fall").map(w => s + 7 * w); sideKey = "side.fall"; }
  else if (cls.side === "mid" && tl.days) { sideDays = [s + Math.round(tl.days * cv(T, "side.mid"))]; sideKey = "side.mid"; }
  sideDays.filter(d => d <= tl.end).forEach((d, i) => add(d, "side-dress" + (sideDays.length > 1 ? " #" + (i + 1) : ""), "oneOff", sideMin,
    sideKey === "side.fall" ? "fall crops: feed at 3 and 6 weeks" : sideKey === "side.mid" ? "once, about midway to harvest" : "fruiting crops: 2–3 times a season", ["job.side", "water.setup", sideKey]));
  if (cls.harvest === "repeat" || cls.toFrost || cls.stake) add(tl.end, "pull the spent plants and clean up", "oneOff", A * cv(T, "job.cleanup"), Math.round(A) + " sq ft × " + cv(T, "job.cleanup") + " min", ["job.cleanup"]);
  else add(tl.end, "clear the bed", "oneOff", A * cv(T, "job.clear"), Math.round(A) + " sq ft × " + cv(T, "job.clear") + " min", ["job.clear"]);
  return out;
}
function plantsIn(crop, A) {                                // plants in A sq ft from the crop list's spacing (in-row inches, squared)
  let s = null;
  if (crop && crop.ncs && crop.ncs.space) s = parseDays(crop.ncs.space);
  else if (crop && crop.space && crop.space.inRow) s = parseDays(crop.space.inRow.v);
  if (!s) return Math.max(1, Math.round(A / 4));
  return Math.max(1, Math.round(A / Math.pow(s / 12, 2)));
}
function plantingArea(p, space) {
  if (+p.area > 0) return +p.area;
  if (p.cells && +p.cells.w > 0 && +p.cells.h > 0) return +p.cells.w * +p.cells.h;
  return spaceArea(space);
}
// SHAREDBED_START — the hub's check 2026-12-03: two crops in one 4×8 bed with no sizes came to 33 min a week against 12.8 for one,
// because each was charged the whole bed. Until the map gives plantings their own squares most beds look like that, so: worked out
// week by week, among the plantings in the ground in that space that week — when two or more of them have no size of their own,
// they split evenly what the sized ones in the ground that week leave (never below zero). A spring carrot and a fall carrot never
// share; tomatoes beside them share only the weeks they overlap with whichever carrot is there then (the hub's rule 2026-12-03).
// A one-time job dated before its planting goes in (readying the bed, stakes) or after it ends takes the share the planting has in
// its first or last week. A planting alone in its space comes out exactly as before. The hub's rule 2026-12-03 (for the map's
// half-finished state — tomatoes placed on 2 × 2 squares, peppers not yet): ONE unsized planting beside sized ones also gets only
// what they leave, not the whole bed again; where they fill the bed it gets nothing (A 0) and the page says so in plain words.
// Weeding is by area, so the bed's weeding is counted once; looking over and picking stay per crop, on its share.
function ownSize(p) { return +p.area > 0 || !!(p.cells && +p.cells.w > 0 && +p.cells.h > 0); }
// bedShares(space, plantings, weekStartDay, year, ctx) → Map planting → {A (sq ft), n (unsized plantings sharing), rest (sized ones
// in the ground took their part first)}; a planting alone in the space that week is left out (it uses plantingArea as before)
function bedShares(space, mine, ws, year, ctx) {
  const SA = spaceArea(space), packs = packsOf(ctx), L = [], out = new Map();
  mine.forEach(p => { if (!p || !p.crop) return; const tl = timeline(p, classOf(p.crop, packs), year, ctx); if (tl.ok) L.push({ p, s: tl.start, e: tl.end, own: ownSize(p), A: plantingArea(p, space) }); });
  L.forEach(x => {
    if (x.own) return;
    const on = x.s <= ws + 6 && x.e >= ws, a = on ? ws : x.s > ws + 6 ? x.s : x.e - 6, z = a + 6;   // this week, or its first / last week
    const here = L.filter(y => y.s <= z && y.e >= a), u = here.filter(y => !y.own).length, sized = here.filter(y => y.own).reduce((t, y) => t + y.A, 0);
    if (u >= 2 || sized > 0) out.set(x.p, { A: Math.max(0, SA - sized) / u, n: u, rest: sized > 0 });
  });
  return out;
}
// SHAREDBED_END

// ── weekMinutes: one planting, one week ──
function weekMinutes(planting, space, weekStartISO, ctx) { return weekInner(planting, space, weekStartISO, ctx || {}, 1); }
function zero(extra) { return Object.assign({ weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0, total: 0, parts: [], sure: "guess", active: false }, extra || {}); }
function weekInner(p, space, weekStartISO, ctx, share, bed) {   // bed: this planting's SHAREDBED share, from spaceWeek
  const ws = isoDay(weekStartISO);
  if (isNaN(ws)) return zero({ error: "not a date: " + weekStartISO });
  if (!p || !p.crop) return zero({ error: "no crop" });
  const T = coefOf(ctx), we = ws + 6, year = civil(ws + 3).y, packs = packsOf(ctx);
  const ci = classOf(p.crop, packs), cls = ci.cls;
  const cropInfo = { id: p.crop, name: (ci.crop && ci.crop.name) || String(p.crop), cls: ci.key, fallback: ci.fallback };
  if (ci.why) cropInfo.why = ci.why;
  const st = spaceType(space || {}, year);
  if (!space) return zero({ crop: cropInfo, error: "no space" });
  if (st.cat === "none") return zero({ crop: cropInfo, note: "not a growing space" });
  const A = bed ? bed.A : plantingArea(p, space);
  const tl = timeline(p, ci, year, ctx);
  const res = zero({ crop: cropInfo, area: r1(A), notes: tl.notes.slice() });
  if (bed) res.shared = { n: bed.n, rest: bed.rest, full: !(bed.A > 0) };
  if (ci.fallback) res.notes.unshift(ci.why);
  if (!tl.ok) return res;
  if (bed && !(A > 0)) { res.active = tl.start <= we && tl.end >= ws; return res; }   // SHAREDBED: no room left this week — nothing counted
  const parts = [];
  const push = (kind, what, minutes, because, keys) => { if (minutes > 0) parts.push({ what, kind, minutes: r1(minutes), because, sure: weakest(keys.map(k => cs(T, k))), _m: minutes }); };
  // one-time jobs dated inside this week (also those of next/previous year's perennial calendar are in `year`)
  jobs(p, space, ci, tl, A, year, ctx).forEach(j => { if (j.day >= ws && j.day <= we) push(j.kind, j.what, j.minutes, j.because, j.keys); });
  const active = tl.start <= we && tl.end >= ws;
  res.active = active;
  if (active) {
    const mid = ws + 3, weeksIn = (mid - tl.start) / 7;
    // weeding
    const pr = pressure(ws, ctx), mk = mulchOf(space), tarp = tarpState(space, mid, T);
    if (tarp !== "on" && st.bedKey) {
      const mKey = tarp === "after" ? "mulch.tarp" : "mulch." + mk;
      const iKey = waterOf(space) === "drip" ? "irrig.drip" : "irrig.wet";
      let sKey;
      if (tl.perennial && tl.established) sKey = "stage.perennial";
      else if (weeksIn < cv(T, cls.cwfp)) sKey = "stage.cwfp";
      else if (!isNaN(tl.hFrom) && we >= tl.hFrom && ws <= tl.hTo) sKey = "stage.harvest";
      else sKey = "stage.canopy";
      const cKey = cls.Cdirect && tl.sown ? cls.Cdirect : cls.C;
      const m = A * cv(T, "w0") * pr.p * cv(T, mKey) * cv(T, st.bedKey) * cv(T, iKey) * cv(T, sKey) * cv(T, cKey);
      const bits = [(tarp === "after" ? "just off the tarp: about 30% of bare" : MULCH_WORD[mk]) + " in " + MON[pr.month] + ": " + pWord(pr.p, pr.month)];
      if (pr.key === "pSoil") bits.push(pr.because);
      if (pr.flush) bits.push("a flush of new weeds after the rain");
      if (sKey === "stage.cwfp") bits.push(cv(T, cls.cwfp) >= 52 ? "keep it weed-free all season" : "its first " + cv(T, cls.cwfp) + " weeks must stay weed-free");
      if (sKey === "stage.canopy") bits.push("leaves now shade the soil");
      if (sKey === "stage.harvest") bits.push("picking season");
      if (cKey === "weedC.fine") bits.push(cropInfo.name + " are slow to hand-weed (about double)");
      if (st.cat === "raised") bits.push(st.bedKey === "bed.raised1" ? "a new raised bed" : "a raised bed");
      if (st.cat === "container") bits.push("pots hardly grow weeds");
      if (iKey === "irrig.drip") bits.push("drip keeps the paths dry");
      push("weed", "weed " + cropInfo.name, m, bits.join("; "), ["w0", pr.key, mKey, st.bedKey, iKey, sKey, cKey]);
    }
    // watering (the hose minute and a drip or sprinkler check are shared by the plantings in the space)
    const fruitingNow = cls.fruiting && !isNaN(tl.hFrom) && we >= tl.hFrom;
    const wkind = waterOf(space), mo = civil(mid).m;
    const dormant = tl.perennial && (mo <= 2 || mo >= 11);
    if (!dormant) {
      const df = deficit(ws, ctx, st.cat, fruitingNow);
      if (st.cat === "container") {
        const days = df.d >= cv(T, "deficitMin") ? 7 : df.d > 0 ? cv(T, "water.containerCoolDays") : 0;
        if (days) push("water", "water the pots", days * Math.max(cv(T, "water.container") * A, 0.5 * share), days + " days × " + cv(T, "water.container") + " min a sq ft of pots; " + df.because, df.keys.concat(["water.container", days === 7 ? "deficitMin" : "water.containerCoolDays"]));
      } else if (wkind !== "none" && df.d >= cv(T, "deficitMin")) {
        if (wkind === "hand") push("water", "water by hand", cv(T, "galPerSqftIn") * A * df.d / cv(T, "gpm") + cv(T, "water.setup") * share, r1(df.d) + " in on " + Math.round(A) + " sq ft at " + cv(T, "gpm") + " gal a minute; " + df.because, df.keys.concat(["galPerSqftIn", "gpm", "water.setup"]));
        else if (wkind === "drip") push("water", "run and check the drip", cv(T, "water.drip") * share, "drip does the watering: a few minutes to check it; " + df.because, df.keys.concat(["water.drip"]));
        else push("water", "set the sprinkler", cv(T, "water.overhead") * share, "the sprinkler does the watering: a few minutes to set it; " + df.because, df.keys.concat(["water.overhead"]));
      }
      if (cls.moist && tl.sown && weeksIn >= -0.5 && weeksIn < cv(T, "water.moistWeeks") && st.cat !== "container")
        push("water", "keep the seed bed moist", 7 * (cv(T, "water.setup") * share + cv(T, "water.moist") * A), "small seeds dry out: a light watering every day until they come up", ["water.setup", "water.moist"]);
    }
    // care
    const careOn = !tl.perennial || (mo >= 3 && mo <= 10);
    if (careOn) {
      const kKey = p.trellis && cls.trellisK ? cls.trellisK : cls.K;
      push("care", kKey === "care.high" ? "tie, prune and look over" : "look over", A * cv(T, "c0") * cv(T, kKey),
        kKey === "care.high" ? "staked or trellised plants: tying and pruning, about 3× a look-over" : kKey === "care.low" ? "a quick look for pests and problems (an easy crop)" : "a look for pests and problems", ["c0", kKey]);
    }
    // harvest
    if (!isNaN(tl.hFrom) && we >= tl.hFrom && ws <= tl.hTo) {
      if (cls.harvest === "once") {
        if (tl.hFrom >= ws && tl.hFrom <= we) push("harvest", "harvest all of the " + cropInfo.name, A * cv(T, "once"), "harvested all at once: about " + Math.round(32 * cv(T, "once")) + " min for 32 sq ft", ["once"]);
      } else if (cls.harvest === "repeat") {
        const n = Math.max(1, Math.ceil((tl.hTo - tl.hFrom + 1) / 7)), i = Math.max(0, Math.floor((ws - tl.hFrom + 3) / 7));
        let curve = 1, ck = null;
        if (n > 2 && i === 0) { curve = cv(T, "pick.ramp"); ck = "pick.ramp"; }
        else if (n > 2 && i >= Math.ceil(n * 2 / 3)) { curve = cv(T, "pick.tail"); ck = "pick.tail"; }
        const scale = cls.perPlant ? (+p.qty > 0 ? +p.qty : plantsIn(ci.crop, A)) : A / 32;
        const picks = cv(T, cls.picks), per = cv(T, cls.perPick);
        push("harvest", "pick " + cropInfo.name, picks * per * scale * curve,
          picks + " picks a week × " + per + " min " + (cls.perPlant ? "a plant × " + scale + " plants" : "per 32 sq ft") + (ck === "pick.ramp" ? "; the first week, only a few ready" : ck === "pick.tail" ? "; tailing off" : ""),
          [cls.picks, cls.perPick].concat(ck ? [ck] : []));
      }
    }
  }
  return finish(res, parts);
}
function finish(res, parts) {
  const sum = k => parts.filter(x => x.kind === k).reduce((a, x) => a + x._m, 0);
  res.weed = r1(sum("weed")); res.water = r1(sum("water")); res.care = r1(sum("care")); res.harvest = r1(sum("harvest")); res.oneOff = r1(sum("oneOff"));
  res.total = r1(parts.reduce((a, x) => a + x._m, 0));
  res._raw = { weed: sum("weed"), water: sum("water"), care: sum("care"), harvest: sum("harvest"), oneOff: sum("oneOff") };
  res.parts = parts.map(x => ({ what: x.what, kind: x.kind, minutes: x.minutes, because: x.because, sure: x.sure }));
  res.sure = weakest(parts.map(x => x.sure));
  return res;
}
const KINDS = ["weed", "water", "care", "harvest", "oneOff"];
function strip(r) { const o = Object.assign({}, r); delete o._raw; return o; }

// ── spaceWeek: every planting in one space, plus the empty soil, plus the price of being late when ctx.lastWeeded says so ──
function spaceWeek(space, plantings, weekStartISO, ctx) {
  ctx = ctx || {};
  const ws = isoDay(weekStartISO), T = coefOf(ctx);
  const mine = listOf(plantings).filter(p => !space || p.space == null || p.space === space.id);
  const out = { space: space && space.id, name: space && (space.name || space.id), start: weekStartISO, weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0, total: 0, plantings: [], parts: [], notes: [], sure: "guess" };
  if (isNaN(ws) || !space) { out.error = isNaN(ws) ? "not a date: " + weekStartISO : "no space"; return out; }
  const year = civil(ws + 3).y, st = spaceType(space, year), SA = spaceArea(space);
  if (st.cat === "none") { out.notes.push("not a growing space: no garden work counted"); return out; }
  if (!SA) out.notes.push("this space has no size yet");
  // active area this week (to share the hose minute and find the empty soil)
  const packs = packsOf(ctx), act = [], bed = bedShares(space, mine, ws, year, ctx);
  mine.forEach(p => { const ci = classOf(p.crop, packs), tl = timeline(p, ci, year, ctx); if (tl.ok && tl.start <= ws + 6 && tl.end >= ws) act.push({ p, A: bed.has(p) ? bed.get(p).A : plantingArea(p, space) }); });
  const actA = act.reduce((a, x) => a + x.A, 0);
  const raw = { weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0 };
  mine.forEach(p => {
    const a = act.find(x => x.p === p);
    const r = weekInner(p, space, weekStartISO, ctx, a && actA > 0 ? a.A / actA : 1, bed.get(p));
    KINDS.forEach(k => { raw[k] += r._raw ? r._raw[k] : 0; });
    out.plantings.push(Object.assign({ id: p.id }, strip(r)));
  });
  // the empty soil grows weeds too (none under a tarp, none indoors)
  const idle = Math.max(0, SA - actA), mid = ws + 3, tarp = tarpState(space, mid, T);
  let idleParts = [];
  if (idle > 0.01 && st.bedKey) {
    if (tarp === "on") out.notes.push("under a tarp: nothing grows");
    else {
      const pr = pressure(ws, ctx), mk = mulchOf(space), mKey = tarp === "after" ? "mulch.tarp" : "mulch." + mk, iKey = waterOf(space) === "drip" ? "irrig.drip" : "irrig.wet";
      const m = idle * cv(T, "w0") * pr.p * cv(T, mKey) * cv(T, st.bedKey) * cv(T, iKey) * cv(T, "stage.bare") * cv(T, "weedC.std");
      idleParts.push({ what: "weed the empty soil", kind: "weed", minutes: r1(m), _m: m, because: "empty " + (tarp === "after" ? "soil just off the tarp" : MULCH_WORD[mk]) + " in " + MON[pr.month] + " still grows weeds (" + pWord(pr.p, pr.month) + ")" + (actA ? "; " + Math.round(idle) + " sq ft not planted this week" : ""),
        sure: weakest(["w0", pr.key, mKey, st.bedKey, iKey, "stage.bare"].map(k => cs(T, k))) });
      raw.weed += m;
    }
  }
  // weeding left late costs more
  const lw = ctx.lastWeeded && ctx.lastWeeded[space.id];
  if (lw) {
    const due = weedDue(space, mine, lw, weekStartISO, ctx);
    if (due.factor > 1) { const extra = raw.weed * (due.factor - 1); raw.weed += extra; idleParts.push({ what: "catch up on late weeding", kind: "weed", minutes: r1(extra), _m: extra, because: due.why, sure: due.sure }); }
    out.due = due;
  }
  out.parts = idleParts.map(x => ({ what: x.what, kind: x.kind, minutes: x.minutes, because: x.because, sure: x.sure }));
  KINDS.forEach(k => { out[k] = r1(raw[k]); });
  out.total = r1(KINDS.reduce((a, k) => a + raw[k], 0));
  out._raw = raw;
  out.sure = weakest(out.plantings.map(x => x.total > 0 ? x.sure : null).concat(idleParts.map(x => x.sure)));
  return out;
}

// ── gardenWeek: all spaces ──
function gardenWeek(spaces, plantings, weekStartISO, ctx) {
  ctx = ctx || {};
  const S = listOf(spaces), P = listOf(plantings), ids = {};
  S.forEach(s => { ids[s.id] = true; });
  const out = { start: weekStartISO, weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0, total: 0, hours: 0, spaces: [], skipped: [], sure: "guess" };
  P.forEach(p => { if (!ids[p.space]) out.skipped.push({ id: p.id, crop: p.crop, why: p.space ? "its space is not in the list" : "not placed in a space yet" }); });
  const raw = { weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0 };
  S.forEach(s => {
    const r = spaceWeek(s, P.filter(p => p.space === s.id), weekStartISO, ctx);
    KINDS.forEach(k => { raw[k] += r._raw ? r._raw[k] : 0; });
    out.spaces.push(strip(r));
  });
  KINDS.forEach(k => { out[k] = r1(raw[k]); });
  const tot = KINDS.reduce((a, k) => a + raw[k], 0);
  out.total = r1(tot); out.hours = Math.round(tot / 6) / 10; out.says = fmtMin(tot) + " this week";
  out._raw = raw;
  out.sure = weakest(out.spaces.map(x => x.total > 0 ? x.sure : null));
  return out;
}

// ── season: 52 weeks from the first week-start day on or after Jan 1 ──
function weekStarts(year, ctx) {
  const wd = ctx && ctx.weekStartDay != null ? ((+ctx.weekStartDay % 7) + 7) % 7 : 1;
  let d = dayNum(+year, 1, 1); while (weekday(d) !== wd) d++;
  const out = []; for (let i = 0; i < 52; i++) out.push(dayIso(d + 7 * i));
  return out;
}
function season(spaces, plantings, year, ctx) {
  ctx = Object.assign({}, ctx || {}); delete ctx.lastWeeded;          // a season assumes weeding is done on time
  const S = listOf(spaces), P = listOf(plantings);
  const byKind = { weed: 0, water: 0, care: 0, harvest: 0, oneOff: 0 }, bySpace = {}, weeks = [];
  S.forEach(s => { bySpace[s.id] = 0; });
  let skipped = [];
  weekStarts(year, ctx).forEach((iso, i) => {
    const g = gardenWeek(S, P, iso, ctx);
    if (i === 0) skipped = g.skipped;
    KINDS.forEach(k => { byKind[k] += g._raw[k]; });
    const bs = {};
    g.spaces.forEach(sp => { const t = KINDS.reduce((a, k) => a + (sp[k] || 0), 0); bs[sp.space] = r1(t); });
    S.forEach((s, j) => { bySpace[s.id] += KINDS.reduce((a, k) => a + g.spaces[j][k], 0); });
    weeks.push({ start: iso, total: g.total, weed: g.weed, water: g.water, care: g.care, harvest: g.harvest, oneOff: g.oneOff, bySpace: bs });
  });
  const total = KINDS.reduce((a, k) => a + byKind[k], 0);
  let heavy = weeks[0], light = weeks[0];
  weeks.forEach(w => { if (w.total > heavy.total) heavy = w; if (w.total < light.total) light = w; });
  const bk = {}; KINDS.forEach(k => { bk[k] = r1(byKind[k]); });
  const bsp = {}; Object.keys(bySpace).forEach(k => { bsp[k] = r1(bySpace[k]); });
  return { year: +year, weeks, total: r1(total), hours: Math.round(total / 6) / 10, byKind: bk, bySpace: bsp,
    heaviest: { start: heavy.start, total: heavy.total }, lightest: { start: light.start, total: light.total }, skipped,
    says: "about " + fmtMin(total) + " for the year; the heaviest week (" + heavy.start + ") about " + fmtMin(heavy.total) + ", the lightest about " + fmtMin(light.total),
    sure: "guess", limits: LIMITS.map(x => x.what) };
}

// ── weedDue: when this space next needs weeding, and how much longer it takes when it's late ──
function weedDue(space, plantings, lastWeededISO, todayISO, ctx) {
  ctx = ctx || {};
  const T = coefOf(ctx), today = isoDay(todayISO), last = isoDay(lastWeededISO);
  if (isNaN(today)) return { dueISO: null, intervalDays: null, overdueDays: 0, factor: 1, why: "not a date: " + todayISO, sure: "guess" };
  const year = civil(today).y, st = spaceType(space || {}, year);
  if (!space || st.cat === "none" || st.cat === "indoor") return { dueISO: null, intervalDays: null, overdueDays: 0, factor: 1, why: "no weeding in this space", sure: "calc" };
  if (isNaN(last)) return { dueISO: todayISO, intervalDays: null, overdueDays: 0, factor: 1, why: "no weeding logged yet: due now", sure: "guess" };
  // the state of the space when it was last weeded — or, with ctx.dueAt "today", as it is on todayISO (GARDENWORKPAGE 2026-12-03:
  // the page's reason then matches the crop's stage shown beside it; the default is unchanged)
  const at = ctx.dueAt === "today" ? today : last, packs = packsOf(ctx), wsAt = at - ((weekday(at) + 6) % 7);
  const pr = pressure(wsAt, ctx);
  const mine = listOf(plantings).filter(p => p.space == null || p.space === space.id);
  let young = false, canopy = false;
  mine.forEach(p => {
    const ci = classOf(p.crop, packs), tl = timeline(p, ci, civil(at).y, ctx);
    if (!tl.ok || tl.start > at || tl.end < at) return;
    if (tl.perennial && tl.established) { canopy = true; return; }
    if ((at - tl.start) / 7 < cv(T, ci.cls.cwfp)) young = true; else canopy = true;
  });
  const mulched = cv(T, "mulch." + mulchOf(space)) <= cv(T, "mulch.organic");
  let key, why;
  if (st.cat === "container") { key = "due.cold"; why = "pots hardly grow weeds"; }
  else if (young) { key = "due.peak"; why = "a young crop in its weed-free weeks"; }
  else if (pr.p >= cv(T, "due.pPeak")) { key = "due.peak"; why = "weeds at their peak in " + MON[pr.month]; }
  else if (pr.p < cv(T, "due.pMid") || canopy) {
    const cold = pr.p < cv(T, "due.pCold") || (pr.p < cv(T, "due.pMid") && mulched);
    key = cold ? "due.cold" : "due.cool";
    why = pr.p < cv(T, "due.pMid") ? (cold && mulched ? "cool months under mulch" : cold ? "the coldest months" : "the cool months") : "the crop's leaves shade the soil";
  } else { key = "due.mid"; why = "the middle of the season"; }
  const interval = cv(T, key), due = last + interval, over = Math.max(0, today - due);
  const w1 = cv(T, "overdue.w1"), w2 = cv(T, "overdue.w2");
  const factor = over <= 0 ? 1 : over <= 7 ? 1 + (w1 - 1) * over / 7 : over <= 14 ? w1 + (w2 - w1) * (over - 7) / 7 : w2;
  const f = Math.round(factor * 10) / 10;
  return { dueISO: dayIso(due), intervalDays: interval, overdueDays: over, factor: f,
    why: "every " + interval + " days: " + why + (over > 0 ? "; " + over + " days late, so it takes about " + f + "× as long" : ""),
    sure: weakest([cs(T, key)].concat(over > 0 ? [cs(T, "overdue.w1"), cs(T, "overdue.w2")] : [])) };
}

// ── whatIf: the season before and after one change ──
//   change: {move:{planting, to}} · {space, mulch} · {space, water} · {space, set:{…}} · {add: planting} · {remove: plantingId}
function whatIf(spaces, plantings, change, year, ctx) {
  const S0 = listOf(spaces), P0 = listOf(plantings);
  const S1 = JSON.parse(JSON.stringify(S0)), P1 = JSON.parse(JSON.stringify(P0));
  const c = change || {};
  let did = null;
  if (c.move && c.move.planting != null) {
    const p = P1.find(x => x.id === c.move.planting), to = S1.find(x => x.id === c.move.to);
    if (p && to) { p.space = to.id; if (p.cells) delete p.cells; if (+p.area > spaceArea(to) && spaceArea(to) > 0) p.area = spaceArea(to); did = "move " + p.crop + " to " + (to.name || to.id); }
  } else if (c.add && c.add.crop) { P1.push(JSON.parse(JSON.stringify(c.add))); did = "add " + c.add.crop; }
  else if (c.remove != null) { const i = P1.findIndex(x => x.id === c.remove); if (i >= 0) { did = "remove " + P1[i].crop; P1.splice(i, 1); } }
  else if (c.space != null) {
    const s = S1.find(x => x.id === c.space);
    if (s) {
      const set = Object.assign({}, c.set || {}); if (c.mulch) set.mulch = c.mulch; if (c.water) set.water = c.water;
      Object.assign(s, set); did = (s.name || s.id) + ": " + Object.keys(set).map(k => k + " " + set[k]).join(", ");
    }
  }
  const before = season(S0, P0, year, ctx), after = did ? season(S1, P1, year, ctx) : before;
  const diff = r1(after.total - before.total), byKind = {}, bySpace = {};
  KINDS.forEach(k => { byKind[k] = r1(after.byKind[k] - before.byKind[k]); });
  Object.keys(Object.assign({}, before.bySpace, after.bySpace)).forEach(k => { bySpace[k] = r1((after.bySpace[k] || 0) - (before.bySpace[k] || 0)); });
  const h = Math.round(diff / 6) / 10;
  return { change: did, ok: !!did, before, after, diffMinutes: diff, diffHours: h, diffByKind: byKind, diffBySpace: bySpace,
    says: !did ? "nothing changed" : did + ": " + (diff === 0 ? "no change in the year's work" : (diff < 0 ? "about " + fmtMin(-diff) + " less" : "about " + fmtMin(diff) + " more") + " for the year"), sure: "guess" };
}

// ── tuning to a family's own logged minutes (research E: k_new = 0.8·k + 0.2·(logged/predicted)·k), bounded ──
const TUNE = { weight: 0.2, ratioMin: 0.5, ratioMax: 2, factorMin: 0.25, factorMax: 4 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function step(logged, predicted) {
  if (!(predicted > 0) || !(logged >= 0) || !isFinite(logged) || !isFinite(predicted)) return 1;
  return (1 - TUNE.weight) + TUNE.weight * clamp(logged / predicted, TUNE.ratioMin, TUNE.ratioMax);
}
function tuneFactor(factor, logged, predicted) {           // a family's saved factor for one coefficient → the next one
  const f = +factor > 0 ? +factor : 1;
  return Math.round(clamp(f * step(logged, predicted), TUNE.factorMin, TUNE.factorMax) * 1000) / 1000;
}
function tune(coef, loggedMinutes, predictedMinutes) {     // a coefficient (or a bare number) → the gently adjusted one
  if (typeof coef === "number") return Math.round(coef * step(loggedMinutes, predictedMinutes) * 1e6) / 1e6;
  if (!coef || coef.tune === false) return coef;
  const base = coef.base != null ? coef.base : coef.v;
  const f0 = coef.factor != null ? coef.factor : 1;
  const f1 = tuneFactor(f0, loggedMinutes, predictedMinutes);
  return Object.assign({}, coef, { base, factor: f1, v: scale(base, f1) });
}
function scale(v, f) { return Array.isArray(v) ? v.map(x => Math.round(x * f * 1e6) / 1e6) : Math.round(v * f * 1e6) / 1e6; }
function tuned(table, family) {                             // the built-in table with a family's {[coefKey]: factor} applied; table untouched
  const src = table || COEF, out = {};
  Object.keys(src).forEach(k => {
    const c = src[k], f = family && family[k];
    if (c.tune !== false && typeof f === "number" && isFinite(f) && f > 0 && f !== 1) {
      const ff = clamp(f, TUNE.factorMin, TUNE.factorMax);
      out[k] = Object.assign({}, c, { base: c.v, factor: ff, v: scale(c.v, ff), note: (c.note ? c.note + "; " : "") + "tuned to this family's logged time (×" + ff + ")" });
    } else out[k] = c;
  });
  return out;
}

// ── what the model does not know (for the screen to say plainly) ──
const LIMITS = [
  { what: "No study measured these minutes", why: "no university publishes minutes per bed for home gardens; the best study (Stevens 1984) could not be opened. Every number is a starting estimate until your own times tune it." },
  { what: "Your soil's weed seeds", why: "a bed that went to seed last year can grow many times the weeds of a clean one; the model assumes an average seed bank." },
  { what: "Slope and soil", why: "sloped, rocky or heavy clay ground is slower to work and holds water differently; the model assumes a level, workable bed." },
  { what: "Shade", why: "a shady bed grows fewer weeds and dries out slower; the model does not know your hours of sun." },
  { what: "How fast you work", why: "a practised gardener with a sharp hoe is quicker than a beginner or a child; your logged times fix this." },
  { what: "Tools", why: "a stirrup hoe on small weeds is much quicker than pulling by hand; the model assumes a mix." },
  { what: "This year's weather", why: "without the rain and soil temperature passed in, it assumes a normal Piedmont year." },
  { what: "Pests and disease", why: "an outbreak (squash bugs, hornworms, blight) adds time the model only counts as a weekly look-over." },
  { what: "Big plots and machines", why: "the weeding figure is hand work in a 100–200 sq ft garden; long rows worked with a tiller or wheel hoe, and empty ground that is mowed or tilled rather than weeded, take far less time than this counts." },
  { what: "Getting there", why: "walking to a far bed, dragging hose to it and putting tools away are only counted as a minute or two." },
  { what: "The rest of the region", why: "weed months are set for the NC Piedmont; another region needs its own month table." }
];

const API = { COEF, SOURCES, SURES, CLASSES, CROP_CLASS, LIMITS, TUNE,
  weekMinutes, spaceWeek, gardenWeek, season, weedDue, whatIf, tune, tuneFactor, tuned,
  classOf, spaceArea, spaceType, plantingArea, weekStarts, isoDay, dayIso };
if (typeof window !== "undefined") window.HA_GARDEN_WORK = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENWORK_END
