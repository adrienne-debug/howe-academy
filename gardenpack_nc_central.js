// GARDENPACK_NC_CENTRAL_START — 🌱 Garden step 0 (PLAN_garden_2026-12-01.md §4.3, §4.4, §5): the built-in crop table for
// the NC Piedmont, as data. Her words 2026-12-01: the NC State central-NC planting calendar is the source she trusts, so its
// dates are preloaded word for word; a family can later change any date and their change wins (a later step, not this file).
// Step 0 changes nothing in the app: nothing loads this file yet. Later, garden.js loads it lazily and reads
// window.HA_GARDEN_PACKS["nc-central"]; the Node tests require() it (test_garden_pack.js).
//
// SOURCE (the `ncs` part of every crop): NC State Extension AG-756-01, "Central North Carolina Planting Calendar for Annual
// Vegetables, Fruits, and Herbs", Table 1 (Bradley, Gunter, Sherk, Driscoll; 07/16, © 2016 NC State University).
//   https://content.ces.ncsu.edu/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs
//   PDF copy read: https://uncggardens.uncg.edu/wp-content/uploads/2024/04/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs.pdf
//   Read 2026-12-01. Facts only (codes, days, inches); none of the publication's prose is copied.
// HOW IT WAS READ (a third reading, done before looking at the two research transcriptions):
//   · the PDF's own text layer, word by word with page coordinates: every code placed in the half-month column whose centre it
//     sits on (all codes within 0.2 of a column width of a centre);
//   · the rendered page images (pages 3–5 at 200 dpi), every row checked by eye against that placement;
//   · NC State's web page, which carries Table 1 as an HTML table: all 1,344 cells (56 rows × 24 columns), every days figure
//     and every spacing figure match the PDF;
//   · then research_B_crops.md §2.2 and research_C_starting.md §1.1 (GARDEN_research_2026-12-01/) compared cell by cell:
//     all three readings agree on every cell. No cell needed `check:true`.
// What the table says about itself: dates are for planting OUT in the garden; to grow your own transplants, sow 6–8 weeks
// before the T date (`seedlingWeeks` below). Mid-window plantings do best; the edges succeed less often.
//
// THE SHAPE
//   pack  {id, name, source, region, cols, seedlingWeeks, sources, crops, windows(), codesOf(), byId()}
//   cols  the 24 half-month column starts, "MM-DD" (Jan 1, Jan 15, … Dec 15)
//   crop  {id, name, emoji, family, familySrc, kind, cool, coolNote?, ncs, more}
//     family     plant family for rotation, from the NC Extension Gardener Handbook ch. 16 (N2) or AG-12 (N3) as research B
//                cites them; "botany" = research B's own inference (basil). Beet, chard and spinach: the Handbook writes
//                "Amaranthaceae/Chenopodiaceae" (Chenopodiaceae is now inside Amaranthaceae); stored as Amaranthaceae.
//     kind       vegetable | herb | perennial
//     cool       true = cool-season (takes some frost), false = warm-season; research B §3.1's season column, and where a
//                crop is not in that column the call is mine and `coolNote` says so.
//     ncs        the NC State row, kept apart: {row (as printed), cells (24 strings, "" or the code(s) exactly as the cell
//                shows: S seed · T transplant · B bulb or set · C crown · Tu tuber, combined with a comma), indoorsOnly (the
//                ** mark: start seed indoors, never direct-seed), days (days to harvest by code, as printed; a bare figure
//                is from seed), space (inches between plants, as printed), note}
//                The cells are the ground truth; start/end dates are never typed by hand: windows() derives them.
//     more       the numbers later steps need that are NOT NC State's — see the MORE block below for its rules.
// Five places where the Handbook's copy of this table (Table 16-4) prints a different number are noted as comments on
// those rows (cabbage, celery, collards, both onions); AG-756-01 is kept in every case.

(function () {
"use strict";

const COLS = ["01-01","01-15","02-01","02-15","03-01","03-15","04-01","04-15","05-01","05-15","06-01","06-15",
              "07-01","07-15","08-01","08-15","09-01","09-15","10-01","10-15","11-01","11-15","12-01","12-15"];

// Every source code a `more` value (or a family) may cite. how: "opened" = the research pass opened the page and read the
// number there; "summary" = the research had only a fetch tool's summary of the page (research B marks these "(sum)"), so a
// value from it is at most "quoted"; "snippet" = only a search-result excerpt; "research" = the research file's own working
// (calc / guess). Research C's sources are all opened or [S] snippets; of research B's summarized pages only N2 and N3 are
// cited here.
const SOURCES = {
  NCS:    { how:"opened",   t:"NC State Extension AG-756-01, Central NC Planting Calendar (2016)", u:"https://content.ces.ncsu.edu/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs" },
  N2:     { how:"summary",  t:"NC Extension Gardener Handbook, ch. 16 Vegetable Gardening (research B had a tool summary of the page)", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  N3:     { how:"summary",  t:"NC State AG-12, Vegetable Gardening: A Beginner's Guide (2023; research B had a tool summary of the page)", u:"https://content.ces.ncsu.edu/home-vegetable-gardening-a-quick-reference-guide" },
  OSU:    { how:"opened",   t:"Oregon State Extension, Soil temperature conditions for vegetable seed germination (Harrington 1954 data)", u:"https://extension.oregonstate.edu/gardening/techniques/soil-temperature-conditions-vegetable-seed-germination" },
  UC:     { how:"opened",   t:"UC ANR GN154, seed germination temperatures and days to emergence (Harrington 1954 data)", u:"https://ucanr.edu/sites/ucmgplacer/files/345143.pdf" },
  UDEL:   { how:"opened",   t:"U. Delaware Weekly Crop Update, after Mid-Atlantic Commercial Vegetable Recommendations Table A-4", u:"https://sites.udel.edu/weeklycropupdate/?p=24042" },
  ISU:    { how:"opened",   t:"Iowa State, Germination Requirements for Annuals and Vegetables", u:"https://yardandgarden.extension.iastate.edu/how-to/germination-requirements-annuals-and-vegetables" },
  CLEM:   { how:"opened",   t:"Clemson HGIC, Starting Seeds Indoors", u:"https://hgic.clemson.edu/factsheet/starting-seeds-indoors/" },
  JSS:    { how:"opened",   t:"Johnny's Selected Seeds, Seed-Starting Date Calculator (archived crop table)", u:"https://www.johnnyseeds.com/growers-library/seed-planting-schedule-calculator-OLD.html" },
  JSSPOT: { how:"opened",   t:"Johnny's Selected Seeds, Potato Greensprouting Instructions", u:"https://www.johnnyseeds.com/growers-library/vegetables/potatoes/potatoes-greensprouting-instructions.html" },
  JSSWIN: { how:"opened",   t:"Johnny's Selected Seeds, Winter Growing Guide (2023)", u:"https://www.johnnyseeds.com/on/demandware.static/-/Library-Sites-JSSSharedLibrary/default/dwf22321ac/assets/information/winter-growing-guide.pdf" },
  VTFALL: { how:"opened",   t:"Virginia Tech 426-334, fall vegetable gardening", u:"https://pubs.ext.vt.edu/426/426-334/426-334.html" },
  ILL:    { how:"opened",   t:"Illinois Extension, Will My Seeds Still Grow? (seed life, 2021)", u:"https://extension.illinois.edu/sites/default/files/infosheet_seed_viability.pdf" },
  CSU:    { how:"opened",   t:"Colorado State 7.221, Storing Vegetable and Flower Seeds", u:"https://extension.colostate.edu/resource/storing-vegetable-and-flower-seeds/" },
  NCSBUN: { how:"opened",   t:"NC State Buncombe County, Frost and Freeze Protection for Vegetables", u:"https://buncombe.ces.ncsu.edu/news/frost-and-freeze-protection-for-vegetables/" },
  SDSU:   { how:"opened",   t:"South Dakota State Extension, Fall frost tolerance of common vegetables", u:"https://extension.sdstate.edu/fall-frost-tolerance-common-vegetables" },
  USUEXT: { how:"opened",   t:"Utah State Extension, Extending the Garden Season", u:"https://extension.usu.edu/yardandgarden/research/extending-the-garden-season.pdf" },
  SNIP:   { how:"snippet",  t:"search-result excerpts quoted in research C (UC Master Gardener parsley; lettuce priming; sweet-potato slips WSU/Clemson/UNH; artichoke chilling JSS/CT AES)", u:"" },
  resB:   { how:"research", t:"research_B_crops.md (Garden research 2026-12-01), the research pass's own working", u:"" },
  resC:   { how:"research", t:"research_C_starting.md (Garden research 2026-12-01), the research pass's own working", u:"" }
};

const CROPS = [
  { id:"artichoke-globe", name:"Globe artichoke", emoji:"🌿", family:"Asteraceae", familySrc:"N2", kind:"perennial", cool:true, coolNote:"my call: frost-tolerant perennial planted around the frost date",
    ncs:{ row:"Artichokes, globe", cells:["","","","","","T","T","T","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{T:"1 year"}, space:"30", note:"" } },
  { id:"jerusalem-artichoke", name:"Jerusalem artichoke", emoji:"🌻", family:"Asteraceae", familySrc:"N3", kind:"perennial", cool:true, coolNote:"my call: hardy perennial tuber",
    ncs:{ row:"Artichokes, Jerusalem", cells:["","","","","","Tu","Tu","Tu","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{Tu:"6–8 months"}, space:"9–12", note:"* best kept in a pot: it spreads" } },
  { id:"arugula", name:"Arugula", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Arugula", cells:["","","S","S","S","S","","","","","","","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"40–50"}, space:"6–9", note:"" } },
  { id:"asparagus", name:"Asparagus", emoji:"🌱", family:"Asparagaceae", familySrc:"N2", kind:"perennial", cool:true, coolNote:"my call: hardy perennial (Purdue: hardy)",
    ncs:{ row:"Asparagus", cells:["","","","C","C","C","","","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{C:"2 years"}, space:"18", note:"" } },
  { id:"basil", name:"Basil", emoji:"🌿", family:"Lamiaceae", familySrc:"botany", kind:"herb", cool:false, coolNote:"my call: tender annual, killed by frost",
    ncs:{ row:"Basil", cells:["","","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","",""], indoorsOnly:false, days:{T:"14–35", S:"50–75"}, space:"2–8", note:"" } },
  { id:"lima-bean-bush", name:"Lima beans, bush", emoji:"🫘", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, lima/ bush", cells:["","","","","","","","S","S","S","S","S","S","S","","","","","","","","","",""], indoorsOnly:false, days:{S:"65–80"}, space:"6", note:"" } },
  { id:"lima-bean-pole", name:"Lima beans, pole", emoji:"🫘", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, lima/ pole", cells:["","","","","","","","S","S","S","S","","","S","","","","","","","","","",""], indoorsOnly:false, days:{S:"75–95"}, space:"6", note:"" } },
  { id:"snap-bean-bush", name:"Snap beans, bush", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, snap/ bush", cells:["","","","","","S","S","S","S","S","S","S","S","S","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"50–55"}, space:"2", note:"" } },
  { id:"snap-bean-pole", name:"Snap beans, pole", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, snap/ pole", cells:["","","","","","","S","S","S","S","S","S","S","S","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"65–70"}, space:"6", note:"" } },
  { id:"beet", name:"Beets", emoji:"🟣", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Beets", cells:["","","","","S","S","S","","","","","","","S","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"55–60"}, space:"2", note:"" } },
  { id:"broccoli", name:"Broccoli", emoji:"🥦", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Broccoli", cells:["","","","T","T","T","T","","","","","","","","T","T","T","","","","","","",""], indoorsOnly:false, days:{T:"70–80"}, space:"18", note:"" } },
  { id:"brussels-sprouts", name:"Brussels sprouts", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Brussels sprouts", cells:["","","","","","","","","","","","","T","T","T","T","","","","","","","",""], indoorsOnly:true, days:{T:"40–50", S:"90–100"}, space:"14–18", note:"" } },
  // Handbook Table 16-4 prints S = 90–100 days; AG-756-01 prints 90–120. AG-756-01 kept.
  { id:"cabbage", name:"Cabbage", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cabbage", cells:["","","T","T","T","T","T","","","","","","","T","T","T","T","","","","","","",""], indoorsOnly:true, days:{T:"63–75", S:"90–120"}, space:"12", note:"" } },
  { id:"chinese-cabbage", name:"Chinese cabbage", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cabbage, Chinese", cells:["","","","","","S,T","","","","","","","","","S","S","","T","T","","","","",""], indoorsOnly:false, days:{T:"45–55", S:"75–85"}, space:"12", note:"" } },
  { id:"carrot", name:"Carrots", emoji:"🥕", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Carrots", cells:["","","S","S","S","S","","","","","","S","S","S","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"75–80"}, space:"2", note:"" } },
  { id:"cauliflower", name:"Cauliflower", emoji:"🥦", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cauliflower", cells:["","","","S,T","S,T","S,T","S,T","","","","","","","","S,T","S,T","S,T","S,T","","","","","",""], indoorsOnly:false, days:{T:"55–65", S:"85–95"}, space:"18", note:"" } },
  // Handbook Table 16-4 prints T = 60–70 days; AG-756-01 prints 40–70. AG-756-01 kept.
  { id:"celery", name:"Celery", emoji:"🥬", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Celery", cells:["","","","T","T","T","","","","","","T","T","T","T","","","","","","","","",""], indoorsOnly:true, days:{T:"40–70", S:"120–150"}, space:"6–8", note:"" } },
  { id:"swiss-chard", name:"Swiss chard", emoji:"🥬", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Chard, Swiss", cells:["","","","","S,T","S,T","S,T","S,T","","","","","","","S,T","S,T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"32–42", S:"60–70"}, space:"6", note:"" } },
  { id:"cilantro", name:"Cilantro", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"herb", cool:true, coolNote:"my call: research B says cool-season in practice; NC State windows are Feb–Mar and Sep",
    ncs:{ row:"Cilantro", cells:["","","S","S","S","S","","","","","","","","","","","","S","","","","","",""], indoorsOnly:false, days:{S:"50–55"}, space:"2–4", note:"" } },
  // Handbook Table 16-4 prints T = 32–73 days; AG-756-01 prints 32–72. AG-756-01 kept.
  { id:"collards", name:"Collard greens", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Collard greens", cells:["","","","T","T","T","T","T","T","T","T","T","","S,T","S,T","S,T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"32–72", S:"60–100"}, space:"18", note:"" } },
  { id:"sweet-corn", name:"Sweet corn", emoji:"🌽", family:"Poaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Corn, sweet", cells:["","","","","","S","S","S","S","S","","","","","","","","","","","","","",""], indoorsOnly:false, days:{S:"85–90"}, space:"12", note:"" } },
  { id:"cucumber", name:"Cucumbers", emoji:"🥒", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Cucumbers", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","",""], indoorsOnly:false, days:{T:"28–37", S:"56–65"}, space:"12", note:"" } },
  { id:"dill", name:"Dill", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"herb", cool:true, coolNote:"my call: NC State windows are mid-March and Aug–early Sep only",
    ncs:{ row:"Dill", cells:["","","","","","S","","","","","","","","","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"40–55"}, space:"2–4", note:"" } },
  { id:"eggplant", name:"Eggplant", emoji:"🍆", family:"Solanaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Eggplant", cells:["","","","","","","","T","T","T","T","","","","T","T","","","","","","","",""], indoorsOnly:true, days:{T:"90–95", S:"150–155"}, space:"24", note:"" } },
  { id:"florence-fennel", name:"Florence fennel", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Fennel, Florence", cells:["","","","","S","S","S","S","","","","","S","S","S","S","","","","","","","",""], indoorsOnly:false, days:{S:"60–90"}, space:"6–12", note:"" } },
  { id:"garlic", name:"Garlic", emoji:"🧄", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Garlic", cells:["","","","","","","","","","","","","","","","","","B","B","B","B","B","",""], indoorsOnly:false, days:{B:"180–210"}, space:"4–6", note:"" } },
  { id:"kale", name:"Kale", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Kale", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","S,T","S,T","S,T","S,T","","","","","",""], indoorsOnly:false, days:{T:"14–22", S:"40–50"}, space:"6", note:"" } },
  { id:"kohlrabi", name:"Kohlrabi", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Kohlrabi", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","S,T","S,T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"22–32", S:"50–60"}, space:"4", note:"" } },
  { id:"leek", name:"Leeks", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Leek", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","","",""], indoorsOnly:false, days:{T:"50–80", S:"120–150"}, space:"4", note:"" } },
  { id:"lettuce-head", name:"Lettuce, head", emoji:"🥬", family:"Asteraceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Lettuce, head", cells:["","","S","S","S","T","T","T","","","","","","","","S","S","T","T","","","","",""], indoorsOnly:false, days:{T:"45–60", S:"70–85"}, space:"10", note:"" } },
  { id:"lettuce-leaf", name:"Lettuce, leaf", emoji:"🥬", family:"Asteraceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Lettuce, leaf", cells:["","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","S,T","S,T","S,T","S,T","","","","","",""], indoorsOnly:false, days:{T:"15–25", S:"40–50"}, space:"6", note:"" } },
  { id:"cantaloupe", name:"Cantaloupe", emoji:"🍈", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Melons, cantaloupe", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","",""], indoorsOnly:false, days:{T:"57–62", S:"85–90"}, space:"24", note:"" } },
  { id:"watermelon", name:"Watermelon", emoji:"🍉", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Melons, watermelon", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","","",""], indoorsOnly:false, days:{T:"62–72", S:"90–100"}, space:"60", note:"" } },
  { id:"mustard", name:"Mustard greens", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Mustard", cells:["","","","S","S","S","S","S","S","S","S","S","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"30–40"}, space:"2", note:"" } },
  { id:"okra", name:"Okra", emoji:"🌱", family:"Malvaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Okra", cells:["","","","","","","","","S,T","S,T","","","","","S","S","","","","","","","",""], indoorsOnly:false, days:{T:"18–28", S:"60–70"}, space:"12", note:"" } },
  // Handbook Table 16-4 prints "B=75-10" (a misprint of 75–105). AG-756-01 kept.
  { id:"onion-bulb", name:"Onions, bulb", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Onions, bulb", cells:["S","S","S","S","S,B","S,B","","","","","","","","","S","S","S","S","S","S","S","S","S","S"], indoorsOnly:false, days:{B:"75–105", S:"90–120"}, space:"4", note:"" } },
  // Handbook Table 16-4 prints T = 42–50 days; AG-756-01 prints 42–56. AG-756-01 kept.
  { id:"onion-green", name:"Onions, green", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Onions, green", cells:["","","S","S","S,T","S,T","","","","","","","","","","T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"42–56", S:"60–70"}, space:"1–2", note:"" } },
  { id:"pac-choi", name:"Pac choi (bok choy)", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Pac choi/ bok choy", cells:["","","","","","T","","","","","","","","","","T","T","T","","","","","",""], indoorsOnly:true, days:{T:"30–75", S:"45–90"}, space:"7–12", note:"" } },
  { id:"parsley", name:"Parsley", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"herb", cool:true, coolNote:"my call: biennial; NC State windows are Feb–Apr and Aug–Sep",
    ncs:{ row:"Parsley", cells:["","","","S,T","S,T","S,T","S,T","","","","","","","","S,T","S,T","S,T","S,T","","","","","",""], indoorsOnly:false, days:{T:"33", S:"75"}, space:"9–12", note:"" } },
  { id:"parsnip", name:"Parsnips", emoji:"🥕", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Parsnips", cells:["","","","S","S","S","S","S","S","","","","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"100–130"}, space:"3–4", note:"" } },
  { id:"peanut", name:"Peanuts", emoji:"🥜", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Peanuts", cells:["","","","","","","","","S","S","","","","","","","","","","","","","",""], indoorsOnly:false, days:{S:"145–160"}, space:"6–8", note:"" } },
  { id:"pea-bush", name:"Peas, bush", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Peas, bush", cells:["S","S","S","S","S","S","S","","","","","","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"54–60"}, space:"4", note:"" } },
  { id:"pea-vining", name:"Peas, vining", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Peas, vining", cells:["S","S","S","S","S","S","S","","","","","","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"54–72"}, space:"2–3", note:"" } },
  { id:"southern-pea", name:"Southern peas (field peas)", emoji:"🫘", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Peas, field/ southern", cells:["","","","","","S","S","S","S","S","S","S","","","S","S","","","","","","","",""], indoorsOnly:false, days:{S:"55–65"}, space:"4", note:"" } },
  { id:"pepper", name:"Peppers", emoji:"🫑", family:"Solanaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Peppers", cells:["","","","","","","","T","T","T","T","","","","T","","","","","","","","",""], indoorsOnly:true, days:{T:"75–80", S:"145–150"}, space:"18", note:"" } },
  { id:"potato", name:"Potatoes (Irish)", emoji:"🥔", family:"Solanaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Potatoes, Irish", cells:["","","","Tu","Tu","Tu","","","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{Tu:"95–120"}, space:"10", note:"" } },
  { id:"sweet-potato", name:"Sweet potatoes", emoji:"🍠", family:"Convolvulaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Potatoes, sweetpotatoes", cells:["","","","","","","","","T","T","T","T","T","","","","","","","","","","",""], indoorsOnly:false, days:{T:"95–125"}, space:"10", note:"" } },
  { id:"pumpkin", name:"Pumpkins", emoji:"🎃", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Pumpkin", cells:["","","","","","","","S","S","S","S","S","S","","","","","","","","","","",""], indoorsOnly:false, days:{S:"115–120"}, space:"48", note:"" } },
  { id:"radish", name:"Radishes", emoji:"🌱", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Radishes", cells:["","","S","S","S","S","S","S","S","S","S","S","","","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"20–25"}, space:"1", note:"" } },
  // the NC State web page spells the row "Rutabega"; the PDF prints "Rutabaga".
  { id:"rutabaga", name:"Rutabaga", emoji:"🌱", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Rutabaga", cells:["","","S","S","S","S","S","","","","","","S","S","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"70–80"}, space:"4", note:"" } },
  { id:"spinach", name:"Spinach", emoji:"🥬", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Spinach", cells:["","","","S","S","S","S","S","S","S","S","S","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"50–60"}, space:"6", note:"" } },
  // the PDF prints the May 1 cell as "S. T" (a typo); the NC State web table prints S,T there. Stored as S,T.
  { id:"squash-summer", name:"Summer squash", emoji:"🥒", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Squash, summer", cells:["","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","",""], indoorsOnly:false, days:{T:"30–40", S:"50–60"}, space:"24", note:"" } },
  { id:"squash-winter", name:"Winter squash", emoji:"🎃", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Squash, winter", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","",""], indoorsOnly:false, days:{T:"42–67", S:"70–95"}, space:"36", note:"" } },
  { id:"sunflower", name:"Sunflowers", emoji:"🌻", family:"Asteraceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Sunflower", cells:["","","","","","S","S","S","S","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{S:"55–110"}, space:"9–24", note:"" } },
  { id:"tomato", name:"Tomatoes", emoji:"🍅", family:"Solanaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Tomatoes", cells:["","","","","","","","T","T","T","T","T","T","","T","","","","","","","","",""], indoorsOnly:true, days:{T:"75–85", S:"125–135"}, space:"18", note:"" } },
  { id:"turnip", name:"Turnips", emoji:"🌱", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Turnips", cells:["","","S","S","S","S","S","S","S","S","S","S","","","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"55–60"}, space:"2", note:"" } },
];

// ── MORE: the numbers later steps need that are NOT NC State's (weeks as a seedling, start class, germination, heat mat,
// light, pre-treatment, seedling night minimum, soil warmth, frost, seed life). Taken from research_C_starting.md §1.3–§1.7,
// §3.7, §3.8 and research_B_crops.md §3–§4 (appendix B §3). Every value is {v, src, sure, note?, conflict?}:
//   sure "read"   the research opened the source and read the number there ([V])            — src is an "opened" source
//        "quoted" the number came from a search excerpt only ([S]); open the page before trusting it
//        "calc"   worked out from read numbers (a union of ranges, a group rule, the lower of two) ([C] / derived [I])
//        "guess"  the research's own judgement with no source behind it (unsourced [I])
//   conflict {src, v | note} = a second source that says something else. Both are kept; nothing is picked silently.
// A value the research does not have is left out, never made up.
//   start    {v: indoors | either | direct | vegetative, c: research C's own label, why/whySure for "direct"}
//   weeks    [min, max] weeks from sowing to setting out
//   germ     soil °F {min, best:[lo,hi], opt, max}; v is Oregon State's printing (the one research C used), and UC's
//            printing of the same 1954 Harrington data sits in `conflict` wherever the two differ (most rows)
//   emerge   days to come up at 50/59/68/77/86 °F soil; "none" = little or no germination; a missing key = not tested
//   heatMat  {v: yes | no | optional | mild, setF: the germination set point °F when a source gives one}
//   light    cover (¼–½ in) | barely (cover very thinly) | surface (press in, don't cover)
//   nightMinF seedling minimum night °F while growing transplants (dayF beside it)
//   soil     direct-sow soil warmth for warm crops Harrington does not print
//   frost    hardened plants: {cls: tender | semi-hardy | hardy, damageF, killF} by research C's rule (calc) — tender 33/32,
//            semi-hardy 28–30/26, hardy 26/20–24 — plus `seen`, the source groups each crop is named in (read)
//   seedYears years seed keeps in cool, dry storage
const MORE = {
  "artichoke-globe": {
    start: {v:"indoors", c:"IND (needs chill)", src:"resC", sure:"calc"},
    weeks: {v:[8,12], src:"JSS", sure:"read"},
    heatMat: {v:"yes", src:"resC", sure:"guess", note:"warm"},
    light: {v:"cover", src:"resC", sure:"guess"},
    pretreat: {v:"chill seedlings about 10 days below 50 °F so they bud the first year", src:"SNIP", sure:"quoted"},
  },
  "arugula": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only", whySure:"read"},
  },
  "asparagus": {
    start: {v:"vegetative", c:"crowns (NCS C)", src:"resC", sure:"calc"},
    weeks: {v:[10,12], src:"resC", sure:"guess", note:"only when grown from seed; NC State plants crowns"},
    germ: {v:{min:50, best:[60,85], opt:75, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:50, best:[75,85], max:95}}},
    emerge: {v:{"50":53, "59":24, "68":15, "77":10, "86":11}, src:"OSU", sure:"read"},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "basil": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[5,6], src:"ISU", sure:"read", note:"Johnny's 6"},
    heatMat: {v:"yes", src:"resC", sure:"calc", note:"research C groups basil with tomatoes; UDEL gives no set point"},
    light: {v:"cover", src:"ISU", sure:"read"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"chill damage in the 40s °F", src:"SDSU"}]},
  },
  "beet": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"usually direct-sown; can be started indoors or plugged (multigerm clusters)", whySure:"calc"},
    weeks: {v:[5,6], src:"JSS", sure:"read", note:"optional; Johnny's: usually direct-sown"},
    germ: {v:{min:40, best:[50,85], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    emerge: {v:{"50":17, "59":10, "68":6, "77":5, "86":4}, src:"OSU", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "broccoli": {
    start: {v:"indoors", c:"IND/EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,7], src:"UDEL", sure:"read", note:"ISU 4–6 · CLEM 5–7", conflict:{src:"JSS", v:[3,4], note:"Johnny's 3–4"}},
    germ: {v:{min:40, best:[60,85], max:95}, src:"UC", sure:"read"},
    heatMat: {v:"optional", src:"UDEL", sure:"read", setF:[60,85]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[65,70], src:"UDEL", sure:"read"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"},{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "brussels-sprouts": {
    start: {v:"indoors", c:"IND (**), fall only", src:"resC", sure:"calc"},
    weeks: {v:[4,7], src:"resC", sure:"calc", note:"ISU 4–6 · CLEM 5–7"},
    germ: {v:{min:40, best:[60,85]}, src:"UC", sure:"calc", note:"UC cabbage row used for the cabbage group (research B)"},
    heatMat: {v:"optional", src:"resC", sure:"calc", note:"brassica group"},
    light: {v:"cover", src:"ISU", sure:"read"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"best after several 24–28 °F freezes", src:"SDSU"},{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "cabbage": {
    start: {v:"indoors", c:"IND (**)", src:"resC", sure:"calc"},
    weeks: {v:[4,7], src:"resC", sure:"calc", note:"UDEL 6–7 · ISU 4–6 · CLEM 5–7"},
    germ: {v:{min:40, opt:85, max:100}, src:"OSU", sure:"read", note:"OSU prints the best range as \"45–5\", a misprint: research C reads it 45–85, research B guesses 45–95; best range left out of v", conflict:{src:"UC", v:{min:40, best:[60,85], max:95}}},
    emerge: {v:{"50":15, "59":9, "68":6, "77":4, "86":3}, src:"OSU", sure:"read"},
    heatMat: {v:"optional", src:"UDEL", sure:"read", setF:[60,85]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[65,65], src:"UDEL", sure:"read"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"},{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "cantaloupe": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[2,4], src:"resC", sure:"calc", note:"UDEL 2–4 · ISU 3–4 · CLEM 3–5"},
    germ: {v:{min:60, best:[75,95], opt:90, max:100}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[75,85], max:105}}},
    emerge: {v:{"68":8, "77":4, "86":3}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[75,85]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:65, dayF:[70,75], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:5, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "carrot": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"the root is the harvest; moving the seedling forks or stunts it", whySure:"guess"},
    germ: {v:{min:40, best:[45,85], opt:80, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    emerge: {v:{"50":17, "59":10, "68":7, "77":6, "86":6}, src:"OSU", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "cauliflower": {
    start: {v:"indoors", c:"IND/EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,8], src:"resC", sure:"calc", note:"UDEL 6–8 · ISU 4–6 · CLEM 5–7"},
    germ: {v:{min:40, best:[45,85], opt:80, max:100}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    emerge: {v:{"50":19, "59":10, "68":6, "77":5, "86":4}, src:"OSU", sure:"read"},
    heatMat: {v:"optional", src:"UDEL", sure:"read", setF:[65,85]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[65,70], src:"UDEL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"},{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "celery": {
    start: {v:"indoors", c:"IND (**)", src:"resC", sure:"calc"},
    weeks: {v:[10,12], src:"ISU", sure:"read", note:"Johnny's 10–12 too"},
    germ: {v:{min:40}, src:"UC", sure:"read", note:"UC: celery needs diffuse light, 85 °F day / 70 °F night"},
    emerge: {v:{"50":16, "59":12, "68":7, "77":"none", "86":"none"}, src:"UC", sure:"read"},
    heatMat: {v:"mild", src:"ISU", sure:"read", setF:[70,75]},
    light: {v:"barely", src:"ISU", sure:"read"},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "chinese-cabbage": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,6], src:"resC", sure:"guess", note:"no source gives it"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "cilantro": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only; bolts when the root is stressed", whySure:"guess"},
  },
  "collards": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,7], src:"resC", sure:"calc", note:"ISU 4–6 · CLEM 5–7 · JSS 4–6 (kale/collards row)"},
    germ: {v:{min:40, best:[60,85]}, src:"UC", sure:"calc", note:"UC cabbage row used for the cabbage group (research B)"},
    heatMat: {v:"optional", src:"resC", sure:"calc", note:"brassica group"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}]},
    seedYears: {v:5, src:"ILL", sure:"read"},
  },
  "cucumber": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[2,5], src:"resC", sure:"calc", note:"UDEL 2–4 · ISU 3–4 · CLEM 3–5"},
    germ: {v:{min:60, best:[60,95], opt:95, max:105}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[65,95], max:105}}},
    emerge: {v:{"50":"none", "59":13, "68":6, "77":4, "86":3}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[65,90]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:65, dayF:[70,75], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:5, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "dill": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only; bolts when the root is stressed (ISU: 5–6 weeks indoors possible)", whySure:"guess"},
    weeks: {v:[5,6], src:"ISU", sure:"read", note:"optional; normally direct-sown"},
    heatMat: {v:"no", src:"ISU", sure:"read", setF:[65,70]},
    light: {v:"surface", src:"ISU", sure:"read"},
  },
  "eggplant": {
    start: {v:"indoors", c:"IND (**)", src:"resC", sure:"calc"},
    weeks: {v:[6,9], src:"resC", sure:"calc", note:"UDEL 6–9 · ISU 6–8 · CLEM 6–8"},
    germ: {v:{min:60, best:[75,90], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[75,85], max:95}}},
    emerge: {v:{"59":13, "68":8, "77":5}, src:"OSU", sure:"read", conflict:{src:"UC", v:{"68":13.1, "77":8.1, "86":5.3}}, note:"the two printings sit one column apart (OSU 13/8/5 days at 59/68/77 °F, UC 13.1/8.1/5.3 at 68/77/86 °F); not settled"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[80,90]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:65, dayF:[70,85], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "florence-fennel": {
    start: {v:"direct", c:"DIR", src:"N2", sure:"calc", why:"NC State gives seed only; fennel transplants poorly (Handbook herbs text, via research B's tool summary)", whySure:"quoted"},
    seedYears: {v:4, src:"ILL", sure:"read"},
  },
  "garlic": {
    start: {v:"vegetative", c:"cloves, DIR", src:"resC", sure:"calc"},
    germ: {v:{min:32, best:[65,85], max:95}, src:"UC", sure:"read", note:"UC prints a garlic row; garlic is planted as cloves"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"light frost, 28–32 °F", src:"SDSU"}]},
  },
  "jerusalem-artichoke": {
    start: {v:"vegetative", c:"vegetative", src:"resC", sure:"calc"},
  },
  "kale": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,7], src:"resC", sure:"calc", note:"ISU 4–6 · CLEM 5–7 · JSS 4–6"},
    germ: {v:{min:40, best:[60,85]}, src:"UC", sure:"calc", note:"UC cabbage row used for the cabbage group (research B)"},
    heatMat: {v:"optional", src:"resC", sure:"calc", note:"brassica group"},
    light: {v:"cover", src:"ISU", sure:"read"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"moderate freeze, 24–28 °F", src:"SDSU"},{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}], conflict:{src:"SDSU", note:"SDSU: 24–28 °F · NC State Buncombe: below 26 °F (time below freezing and hardening explain the gap, per NC State Buncombe)"}},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "kohlrabi": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,6], src:"JSS", sure:"read", note:"Johnny's: usually direct-sown, can be started indoors"},
    heatMat: {v:"optional", src:"resC", sure:"calc", note:"brassica group"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "leek": {
    start: {v:"indoors", c:"IND/EITHER", src:"resC", sure:"calc"},
    weeks: {v:[8,10], src:"JSS", sure:"read"},
    germ: {v:{min:32, best:[65,85], max:95}, src:"UC", sure:"read"},
    heatMat: {v:"optional", src:"resC", sure:"calc", note:"onion row"},
    light: {v:"barely", src:"resC", sure:"calc", note:"onion row"},
    seedYears: {v:2, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "lettuce-head": {
    start: {v:"indoors", c:"IND/EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,6], src:"UDEL", sure:"read", note:"NC State lettuce page agrees; CLEM 5–7"},
    germ: {v:{min:35, best:[40,80], opt:75, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:32, best:[60,75], max:85}}},
    emerge: {v:{"50":7, "59":4, "68":3, "77":2, "86":2}, src:"OSU", sure:"read"},
    heatMat: {v:"no", src:"UDEL", sure:"read", setF:[60,70], note:"germinates best near 75 °F, poorly at 85–95 °F (Harrington)"},
    light: {v:"barely", src:"SNIP", sure:"quoted", note:"light helps; surface-sow or cover very thinly; one trial found dark germination"},
    pretreat: {v:"primed seed copes better with hot soil", src:"SNIP", sure:"quoted"},
    nightMinF: {v:40, dayF:[60,65], src:"UDEL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:3, src:"resC", sure:"calc", conflict:{src:"ILL", note:"Illinois 6 years · Colorado State 1 years"}, note:"research C picks 3 and asks for a germination test (10 seeds on a damp towel)"},
  },
  "lettuce-leaf": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,6], src:"UDEL", sure:"read", note:"UDEL's lettuce row"},
    germ: {v:{min:35, best:[40,80], opt:75, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:32, best:[60,75], max:85}}},
    emerge: {v:{"50":7, "59":4, "68":3, "77":2, "86":2}, src:"OSU", sure:"read"},
    heatMat: {v:"no", src:"UDEL", sure:"read", setF:[60,70], note:"germinates best near 75 °F, poorly at 85–95 °F (Harrington)"},
    light: {v:"barely", src:"SNIP", sure:"quoted", note:"light helps; surface-sow or cover very thinly; one trial found dark germination"},
    pretreat: {v:"primed seed copes better with hot soil", src:"SNIP", sure:"quoted"},
    nightMinF: {v:40, dayF:[60,65], src:"UDEL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:3, src:"resC", sure:"calc", conflict:{src:"ILL", note:"Illinois 6 years · Colorado State 1 years"}, note:"research C picks 3 and asks for a germination test (10 seeds on a damp towel)"},
  },
  "lima-bean-bush": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    germ: {v:{min:60, best:[75,85], max:85}, src:"UC", sure:"read", conflict:{src:"OSU", v:{min:60, best:[60,85], opt:80, max:95}}, note:"OSU prints one \"Bean\" row for all beans"},
    emerge: {v:{"50":"none", "59":30.5, "68":17.6, "77":6.5, "86":6.7}, src:"UC", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees; listed as \"Bean\""},
  },
  "lima-bean-pole": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    germ: {v:{min:60, best:[75,85], max:85}, src:"UC", sure:"read", conflict:{src:"OSU", v:{min:60, best:[60,85], opt:80, max:95}}, note:"OSU prints one \"Bean\" row for all beans"},
    emerge: {v:{"50":"none", "59":30.5, "68":17.6, "77":6.5, "86":6.7}, src:"UC", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees; listed as \"Bean\""},
  },
  "mustard": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only", whySure:"read"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read"},
  },
  "okra": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[4,6], src:"JSS", sure:"read", note:"Johnny's: usually direct-sown, can be started indoors"},
    germ: {v:{min:60, best:[85,95], max:105}, src:"UC", sure:"read"},
    emerge: {v:{"50":"none", "59":27.2, "68":17.4, "77":12.5, "86":6.8}, src:"UC", sure:"read"},
    heatMat: {v:"yes", src:"resC", sure:"guess", note:"warm"},
    light: {v:"cover", src:"resC", sure:"guess"},
    pretreat: {v:"soak seed overnight", src:"resC", sure:"guess"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:2, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "onion-bulb": {
    start: {v:"indoors", c:"IND (or NCS direct S)", src:"resC", sure:"calc"},
    weeks: {v:[8,12], src:"resC", sure:"calc", note:"UDEL 9–12 · ISU 8–10 · JSS 8–10; Handbook 10–12 (research B)"},
    germ: {v:{min:35, best:[50,95], opt:75, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:32, best:[65,85], max:95}}},
    emerge: {v:{"50":13, "59":7, "68":5, "77":4, "86":4}, src:"OSU", sure:"read"},
    heatMat: {v:"optional", src:"UDEL", sure:"read", setF:[65,85]},
    light: {v:"barely", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[65,70], src:"UDEL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:1, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "onion-green": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[8,10], src:"resC", sure:"guess", note:"no source gives it"},
    germ: {v:{min:35, best:[50,95], opt:75, max:95}, src:"OSU", sure:"calc", conflict:{src:"UC", v:{min:32, best:[65,85], max:95}}, note:"the bulb-onion row, used for green onions (research B \"as bulb onion\")"},
    emerge: {v:{"50":13, "59":7, "68":5, "77":4, "86":4}, src:"OSU", sure:"calc", note:"the bulb-onion row, used for green onions (research B \"as bulb onion\")"},
    light: {v:"barely", src:"resC", sure:"calc", note:"onion row"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:1, src:"ILL", sure:"calc", note:"Colorado State agrees; the onion row"},
  },
  "pac-choi": {
    start: {v:"indoors", c:"IND (**)", src:"resC", sure:"calc"},
    weeks: {v:[3,5], src:"resC", sure:"guess", note:"no source gives it"},
  },
  "parsley": {
    start: {v:"indoors", c:"IND/EITHER", src:"resC", sure:"calc"},
    weeks: {v:[6,10], src:"resC", sure:"calc", note:"ISU 6–8 · JSS 9–10"},
    germ: {v:{min:40, best:[50,85], opt:75, max:90}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    emerge: {v:{"50":29, "59":17, "68":14, "77":13, "86":12}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"ISU", sure:"read", setF:[70,75]},
    light: {v:"cover", src:"ISU", sure:"read"},
    pretreat: {v:"soak seed overnight; slow to come up (10–28 days)", src:"SNIP", sure:"quoted"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}], conflict:{src:"SDSU", note:"SDSU: light frost (28–32 °F) · NC State Buncombe: below 26 °F (time below freezing and hardening explain the gap, per NC State Buncombe)"}},
    seedYears: {v:1, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "parsnip": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"the root is the harvest; moving the seedling forks or stunts it", whySure:"guess"},
    germ: {v:{min:35, best:[50,70], opt:65, max:85}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:32, best:[65,75], max:85}}},
    emerge: {v:{"50":27, "59":19, "68":14, "77":15, "86":32}, src:"OSU", sure:"read"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"best after several 24–28 °F freezes", src:"SDSU"}]},
    seedYears: {v:1, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "pea-bush": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance; peas can be pre-sprouted", whySure:"guess"},
    germ: {v:{min:40, best:[40,75], opt:75, max:85}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,75], max:85}}},
    emerge: {v:{"50":13, "59":9, "68":7, "77":6, "86":6}, src:"OSU", sure:"read"},
    light: {v:"cover", src:"resC", sure:"calc"},
    pretreat: {v:"pre-sprout before sowing (shortens a fall sowing by 2–5 days)", src:"VTFALL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "pea-vining": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance; peas can be pre-sprouted", whySure:"guess"},
    germ: {v:{min:40, best:[40,75], opt:75, max:85}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,75], max:85}}},
    emerge: {v:{"50":13, "59":9, "68":7, "77":6, "86":6}, src:"OSU", sure:"read"},
    light: {v:"cover", src:"resC", sure:"calc"},
    pretreat: {v:"pre-sprout before sowing (shortens a fall sowing by 2–5 days)", src:"VTFALL", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "peanut": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    soil: {v:{minF:[60,65], goodF:70}, src:"USUEXT", sure:"calc", note:"warm-season default (Utah State: soil 60 °F minimum, 70–75 ideal)"},
  },
  "pepper": {
    start: {v:"indoors", c:"IND (**)", src:"resC", sure:"calc"},
    weeks: {v:[7,10], src:"resC", sure:"calc", note:"UDEL 7–9 · ISU 6–8 · CLEM 8–10; long-season hot peppers 10–12 (research C, inferred)"},
    germ: {v:{min:60, best:[65,95], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[65,75], max:95}}},
    emerge: {v:{"50":"none", "59":25, "68":12, "77":8, "86":8}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[80,90]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[70,75], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:2, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "potato": {
    start: {v:"vegetative", c:"chit (pre-sprout)", src:"resC", sure:"calc"},
    pretreat: {v:"green-sprout seed pieces 1–2 weeks at 65–70 °F, then hold at 50 °F", src:"JSSPOT", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"the foliage is damaged at about 31–33 °F", src:"NCSBUN"}]},
  },
  "pumpkin": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only; can be transplanted at 3–4 weeks (Johnny's)", whySure:"read"},
    weeks: {v:[3,4], src:"JSS", sure:"read", note:"only if transplanting; ISU 3–4 · CLEM 3–5"},
    germ: {v:{min:60, best:[70,90], opt:95, max:100}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[85,95], max:105}}},
    heatMat: {v:"yes", src:"resC", sure:"calc", note:"cucurbit group (research C)"},
    light: {v:"cover", src:"ISU", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", note:"not in either list by name; research C's tender rule applied (SDSU: a very light frost at most)", seen:[{t:"a very light frost at most; 35 °F nights are fine if days reach 70 °F", src:"SDSU"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "radish": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"the root is the harvest; moving the seedling forks or stunts it", whySure:"guess"},
    germ: {v:{min:40, best:[45,90], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    emerge: {v:{"50":11, "59":6, "68":4, "77":3, "86":3}, src:"OSU", sure:"read"},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:4, src:"resC", sure:"calc", conflict:{src:"ILL", note:"Illinois 5 years · Colorado State 4 years"}, note:"the lower of the two"},
  },
  "rutabaga": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"the root is the harvest; moving the seedling forks or stunts it", whySure:"guess"},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "snap-bean-bush": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    germ: {v:{min:60, best:[60,85], opt:80, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[75,85], max:95}}, note:"OSU prints one \"Bean\" row"},
    emerge: {v:{"50":"none", "59":16, "68":11, "77":8, "86":6}, src:"OSU", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees; listed as \"Bean\""},
  },
  "snap-bean-pole": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    germ: {v:{min:60, best:[60,85], opt:80, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[75,85], max:95}}, note:"OSU prints one \"Bean\" row"},
    emerge: {v:{"50":"none", "59":16, "68":11, "77":8, "86":6}, src:"OSU", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees; listed as \"Bean\""},
  },
  "southern-pea": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    soil: {v:{minF:[60,65], goodF:70}, src:"USUEXT", sure:"calc", note:"warm-season default (Utah State: soil 60 °F minimum, 70–75 ideal)"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
  },
  "spinach": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only; plugs grown to two true leaves are an accepted exception (Johnny's winter guide)", whySure:"read"},
    weeks: {v:[4,6], src:"JSS", sure:"read", note:"plugs only; normally direct-sown"},
    germ: {v:{min:35, best:[45,75], opt:70, max:85}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:32, best:[65,75], max:75}}},
    emerge: {v:{"50":12, "59":7, "68":6, "77":5, "86":6}, src:"OSU", sure:"read"},
    heatMat: {v:"no", src:"JSSWIN", sure:"read", note:"germination falls off above 75 °F"},
    light: {v:"cover", src:"resC", sure:"calc"},
    pretreat: {v:"water the bed before sowing to cool the soil", src:"JSSWIN", sure:"read"},
    frost: {v:{cls:"hardy", damageF:26, killF:[20,24]}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"survives below 26 °F for longer (often the low 20s)", src:"NCSBUN"}], conflict:{src:"SDSU", note:"SDSU: light frost (28–32 °F) · NC State Buncombe: survives below 26 °F (time below freezing and hardening explain the gap, per NC State Buncombe)"}},
    seedYears: {v:3, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "squash-summer": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[2,4], src:"resC", sure:"calc", note:"UDEL 2–4 · ISU 3–4 · CLEM 3–5"},
    germ: {v:{min:60, best:[70,95], opt:95, max:100}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[85,95], max:105}}},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[85,95]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:65, dayF:[70,75], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "squash-winter": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[2,4], src:"resC", sure:"calc", note:"research C treats it as summer squash; no source row for winter squash"},
    germ: {v:{min:60, best:[70,95], opt:95, max:100}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[85,95], max:105}}, note:"the sources print one \"Squash\" row"},
    heatMat: {v:"yes", src:"resC", sure:"calc", note:"cucurbit group (research C)"},
    light: {v:"cover", src:"ISU", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"},{t:"a very light frost at most; 35 °F nights are fine if days reach 70 °F", src:"SDSU"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees; listed as \"Squash\""},
  },
  "sunflower": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"NC State gives seed only", whySure:"read"},
  },
  "sweet-corn": {
    start: {v:"direct", c:"DIR", src:"ISU", sure:"calc", why:"large seed that comes up fast; corn and beans dislike root disturbance", whySure:"guess"},
    germ: {v:{min:50, best:[60,95], opt:95, max:105}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:50, best:[65,95], max:105}}},
    emerge: {v:{"50":22, "59":12, "68":7, "77":4, "86":4}, src:"OSU", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:2, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "sweet-potato": {
    start: {v:"vegetative", c:"IND (bed roots)", src:"resC", sure:"calc"},
    pretreat: {v:"bed roots near 80 °F 6–8 weeks before planting; slips ready in 6–10 weeks; store roots are often sprout-inhibited", src:"SNIP", sure:"quoted"},
    soil: {v:{minF:65}, src:"SNIP", sure:"quoted", note:"soil above 65 °F before planting slips (Clemson / UNH snippets)"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
  },
  "swiss-chard": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[5,6], src:"JSS", sure:"read"},
    germ: {v:{min:40, best:[50,85], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[65,85], max:95}}},
    frost: {v:{cls:"semi-hardy", damageF:[28,30], killF:26}, src:"resC", sure:"calc", seen:[{t:"light frost, 28–32 °F", src:"SDSU"},{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "tomato": {
    start: {v:"indoors", c:"IND (NCS **)", src:"resC", sure:"calc"},
    weeks: {v:[5,8], src:"resC", sure:"calc", note:"UDEL 5–6 · ISU 5–7 · CLEM 6–8"},
    germ: {v:{min:50, best:[60,85], opt:85, max:95}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:50, best:[65,85], max:95}}},
    emerge: {v:{"50":43, "59":14, "68":8, "77":6, "86":6}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[70,80]},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:60, dayF:[65,75], src:"UDEL", sure:"read"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "turnip": {
    start: {v:"direct", c:"DIR", src:"NCS", sure:"calc", why:"the root is the harvest; moving the seedling forks or stunts it", whySure:"guess"},
    germ: {v:{min:40, best:[60,105], opt:85, max:105}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:40, best:[60,95], max:105}}},
    emerge: {v:{"50":5, "59":3, "68":2, "77":1, "86":1}, src:"OSU", sure:"read"},
    frost: {v:{cls:null}, src:"resC", sure:"calc", note:"no number in the research; the source groups are below", seen:[{t:"takes a hard freeze, 26–31 °F, for a limited time", src:"NCSBUN"},{t:"moderate freeze, 24–28 °F", src:"SDSU"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
  "watermelon": {
    start: {v:"either", c:"EITHER", src:"resC", sure:"calc"},
    weeks: {v:[3,4], src:"UDEL", sure:"read", note:"seedless 4–6 (UDEL); ISU 3–4 · CLEM 3–5"},
    germ: {v:{min:60, best:[70,95], opt:95, max:105}, src:"OSU", sure:"read", conflict:{src:"UC", v:{min:60, best:[75,95], max:105}}},
    emerge: {v:{"68":12, "77":5, "86":4}, src:"OSU", sure:"read"},
    heatMat: {v:"yes", src:"UDEL", sure:"read", setF:[80,90], note:"seedless 85–90"},
    light: {v:"cover", src:"ISU", sure:"read"},
    nightMinF: {v:65, dayF:[70,75], src:"UDEL", sure:"read", note:"seedless 72–75 °F day"},
    frost: {v:{cls:"tender", damageF:33, killF:32}, src:"resC", sure:"calc", seen:[{t:"damaged at about 31–33 °F", src:"NCSBUN"}]},
    seedYears: {v:4, src:"ILL", sure:"read", note:"Colorado State agrees"},
  },
};
CROPS.forEach(c => { c.more = MORE[c.id] || {}; });

// ── windows(crop): the NC State cells → planting windows {how, code, season, from, to, wrap?}.
//   · a cell that starts on the 1st runs to the 14th; one that starts on the 15th runs to the month's last day (Feb = 28;
//     dates are month-day so they repeat every year);
//   · neighbouring cells with the same code join into one window, so a row that never breaks through the summer
//     (bush snap beans Mar 15 → Sep 30) is ONE window;
//   · season: a window that starts before Jun 15 is "spring", one that starts Jun 15 or later is "fall" (carrots' and
//     celery's second windows open Jun 15; no window opens between Jun 1 and Jun 14);
//   · each code is its own window: an "S,T" cell counts for both seed and transplant;
//   · bulb-onion seed is the one row that runs across New Year (Aug 1 → Mar 31 without a break); it comes back as two
//     windows (Aug 1–Dec 31 "fall", Jan 1–Mar 31 "spring") both marked wrap:true, so from ≤ to always holds and a later
//     step can draw them as one.
const HOW = { S:"seed", T:"transplant", B:"bulb", C:"crown", Tu:"tuber" };
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
function codesOf(cell) { return cell ? String(cell).split(",") : []; }
function colEnd(i) { const m = Math.floor(i / 2); return COLS[i].slice(0, 3) + (i % 2 === 0 ? "14" : String(MDAYS[m])); }
function windows(crop) {
  const cells = (crop && crop.ncs && crop.ncs.cells) || [];
  const out = [];
  Object.keys(HOW).forEach(code => {
    const on = cells.map(c => codesOf(c).indexOf(code) >= 0);
    const runs = [];
    for (let i = 0; i < on.length; i++) {
      if (!on[i]) continue;
      if (i > 0 && on[i - 1]) { runs[runs.length - 1].b = i; continue; }
      runs.push({ a: i, b: i });
    }
    const wraps = runs.length > 1 && on[0] && on[on.length - 1];
    runs.forEach((r, k) => {
      const w = { how: HOW[code], code, season: COLS[r.a] < "06-15" ? "spring" : "fall", from: COLS[r.a], to: colEnd(r.b) };
      if (wraps && (k === 0 || k === runs.length - 1)) w.wrap = true;
      out.push(w);
    });
  });
  return out.sort((x, y) => (x.from < y.from ? -1 : x.from > y.from ? 1 : 0));
}
function byId(id) { for (let i = 0; i < CROPS.length; i++) if (CROPS[i].id === id) return CROPS[i]; return null; }

const PACK = {
  id: "nc-central",
  name: "Central North Carolina (NC State)",
  source: { title: "Central North Carolina Planting Calendar for Annual Vegetables, Fruits, and Herbs", pub: "AG-756-01",
            year: 2016, url: "https://content.ces.ncsu.edu/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs",
            pdf: "https://uncggardens.uncg.edu/wp-content/uploads/2024/04/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs.pdf",
            read: "2026-12-01" },
  region: "North Carolina, central (Piedmont)",
  cols: COLS,
  seedlingWeeks: [6, 8],
  sources: SOURCES,
  crops: CROPS,
  windows, codesOf, byId
};
if (typeof window !== "undefined") { window.HA_GARDEN_PACKS = window.HA_GARDEN_PACKS || {}; window.HA_GARDEN_PACKS["nc-central"] = PACK; }
if (typeof module !== "undefined" && module.exports) module.exports = PACK;
})();
// GARDENPACK_NC_CENTRAL_END
