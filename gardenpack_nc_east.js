// GARDENPACK_NC_EAST_START — 🌱 Garden step 12 part C (hub brief 2026-12-03, PLAN_garden_2026-12-01.md §4.13): NC State's
// eastern calendar as data, in the same shape as gardenpack_nc_central.js, so a family in the Coastal Plain can later see
// NC State's own published dates for their region instead of worked-out ones. Nothing loads this file yet (not index.html,
// not sw.js, not garden.js); the Node tests require() it (test_garden_pack_ew.js).
//
// SOURCE (every `ncs` value): NC State Extension AG-756-02, "Eastern North Carolina Planting Calendar for Annual Vegetables, Fruits, and Herbs",
// Table 1 (Bradley, Gunter, Sherk, Driscoll, Lauderdale, Glen; web page "Publication date: June 15, 2016"; PDF footer 07/16, © 2016).
//   https://content.ces.ncsu.edu/eastern-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs
//   PDF: the page's own PDF link, https://content.ces.ncsu.edu/show_ep3_pdf/<timestamp>/23246/ (timestamp from
//   https://content.ces.ncsu.edu/api/timestamp/). Both read 2026-12-03. Facts only (codes, days, inches); no prose copied.
// HOW IT WAS READ: the web page's Table 1 (an HTML table: 56 rows × 24 half-month columns, days and spacing), parsed cell by
// cell; the PDF's text layer placed by page coordinates (the table pages are rotated: the half-month columns run along the
// page's height); the two compared cell by cell. The same parser reproduces gardenpack_nc_central.js from NC State's central
// web page with no difference in any cell, days or spacing figure. Result: the web table and the PDF agree on every cell but one (left out below), apart from two print-only marks.
// Print-only marks (read as the web table has them):
//   · summer squash May 1: the PDF prints "S. T" where the web table has "S,T" (the same misprint is in the central PDF) — read
//   as S,T
//   · broccoli days: the PDF text layer reads "T =7 0–80" (a spacing split of "70–80"); the web table, and the central and
//   western calendars, say T = 70–80
// LEFT OUT (the two readings disagree; neither is picked — hub 2026-12-03 "leave each out and list both readings"):
//   · Asparagus, Feb 1 column (crowns): the PDF shows C, the web table shows nothing. Checked on the rendered PDF page (the C is
//   there) and in the web page's HTML (the cell is empty). Left out: cells[2] is null, and ncs.unread lists both readings. Read
//   without it, asparagus crowns go in Feb 15 – Mar 31; with the PDF, Feb 1 – Mar 31.
//   · Watermelon, days to harvest from transplants: web "T = 60–72", PDF "T = 62–72" (NC State's central calendar prints 62–72 on
//   both). Left out: days has S only, and ncs.unread lists both readings.
// Days to harvest, spacing, the ** mark (start indoors) and the * mark (best in a pot) read the same on all three NC State
// web tables for every row (watermelon's transplant days aside). The web table prints garlic's days as "180-210"; written
// "180–210" here as in the central pack.
//
// THE SHAPE: as gardenpack_nc_central.js (pack {id, name, source, region, cols, seedlingWeeks, sources, crops, windows(),
// codesOf(), byId()}; crop {id, name, emoji, family, familySrc, kind, cool, coolNote?, ncs, more}), with two additions:
//   · ncs.unread  [{col, web, pdf} | {days, web, pdf}] — what was left out and both readings; a left-out cell is null
//                 (windows() treats it as empty, so no date comes from it);
//   · moreFrom    "nc-central" — this pack carries NC State's rows only. Every crop's `more` is {} here: the non-NC-State
//                 numbers (germination, seedling weeks, frost class, seed life) are not regional and live in
//                 gardenpack_nc_central.js's MORE block under the same crop id. A later step that loads this pack joins
//                 them by id; without that join gardenstart.js falls back to seedlingWeeks 6–8 and does not move tender
//                 crops for "play it safe".
// Crop ids, names, emoji, families and cool/warm are the central pack's (the three tables list the same 56 rows in the same
// order; the web tables spell rutabaga "Rutabega").

(function () {
"use strict";

const COLS = ["01-01","01-15","02-01","02-15","03-01","03-15","04-01","04-15","05-01","05-15","06-01","06-15",
              "07-01","07-15","08-01","08-15","09-01","09-15","10-01","10-15","11-01","11-15","12-01","12-15"];

const SOURCES = {
  NCS: { how:"opened",  t:"NC State Extension AG-756-02, Eastern North Carolina Planting Calendar (2016; PDF footer 07/16)", u:"https://content.ces.ncsu.edu/eastern-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs" },
  N2:  { how:"summary", t:"NC Extension Gardener Handbook, ch. 16 Vegetable Gardening (research B had a tool summary of the page)", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  N3:  { how:"summary", t:"NC State AG-12, Vegetable Gardening: A Beginner's Guide (2023; research B had a tool summary of the page)", u:"https://content.ces.ncsu.edu/home-vegetable-gardening-a-quick-reference-guide" }
};

const CROPS = [
  { id:"artichoke-globe", name:"Globe artichoke", emoji:"🌿", family:"Asteraceae", familySrc:"N2", kind:"perennial", cool:true, coolNote:"my call: frost-tolerant perennial planted around the frost date",
    ncs:{ row:"Artichokes, globe", cells:["","","","","","T","T","T","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{T:"1 year"}, space:"30", note:"" } },
  { id:"jerusalem-artichoke", name:"Jerusalem artichoke", emoji:"🌻", family:"Asteraceae", familySrc:"N3", kind:"perennial", cool:true, coolNote:"my call: hardy perennial tuber",
    ncs:{ row:"Artichokes, Jerusalem", cells:["","","","","","Tu","Tu","Tu","","","","","","","","","","","","","","","",""], indoorsOnly:false, days:{Tu:"6–8 months"}, space:"9–12", note:"* best kept in a pot: it spreads" } },
  { id:"arugula", name:"Arugula", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Arugula", cells:["","","S","S","S","S","","","","","","","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"40–50"}, space:"6–9", note:"" } },
  { id:"asparagus", name:"Asparagus", emoji:"🌱", family:"Asparagaceae", familySrc:"N2", kind:"perennial", cool:true, coolNote:"my call: hardy perennial (Purdue: hardy)",
    ncs:{ row:"Asparagus", cells:["","",null,"C","C","C","","","","","","","","","","","","","","","","C","C","C"], indoorsOnly:false, days:{C:"2 years"}, space:"18", note:"", unread:[{ col:"02-01", web:"", pdf:"C" }] } },
  { id:"basil", name:"Basil", emoji:"🌿", family:"Lamiaceae", familySrc:"botany", kind:"herb", cool:false, coolNote:"my call: tender annual, killed by frost",
    ncs:{ row:"Basil", cells:["","","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","",""], indoorsOnly:false, days:{T:"14–35", S:"50–75"}, space:"2–8", note:"" } },
  { id:"lima-bean-bush", name:"Lima beans, bush", emoji:"🫘", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, lima/ bush", cells:["","","","","","","","S","S","S","S","S","S","S","","","","","","","","","",""], indoorsOnly:false, days:{S:"65–80"}, space:"6", note:"" } },
  { id:"lima-bean-pole", name:"Lima beans, pole", emoji:"🫘", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, lima/ pole", cells:["","","","","","","","S","S","S","S","","","S","","","","","","","","","",""], indoorsOnly:false, days:{S:"75–95"}, space:"6", note:"" } },
  { id:"snap-bean-bush", name:"Snap beans, bush", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, snap/ bush", cells:["","","","","","S","S","S","S","S","S","","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"50–55"}, space:"2", note:"" } },
  { id:"snap-bean-pole", name:"Snap beans, pole", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Beans, snap/ pole", cells:["","","","","","","S","S","S","S","S","S","S","S","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"65–70"}, space:"6", note:"" } },
  { id:"beet", name:"Beets", emoji:"🟣", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Beets", cells:["","","","","S","S","S","","","","","","","S","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"55–60"}, space:"2", note:"" } },
  { id:"broccoli", name:"Broccoli", emoji:"🥦", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Broccoli", cells:["","","","T","T","T","T","","","","","","","","T","T","T","","","","","","",""], indoorsOnly:false, days:{T:"70–80"}, space:"18", note:"" } },
  { id:"brussels-sprouts", name:"Brussels sprouts", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Brussels sprouts", cells:["","","","","","","","","","","","","T","T","T","T","","","","","","","",""], indoorsOnly:true, days:{T:"40–50", S:"90–100"}, space:"14–18", note:"" } },
  { id:"cabbage", name:"Cabbage", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cabbage", cells:["","","T","T","T","T","T","","","","","","","T","T","T","T","","","","","","",""], indoorsOnly:true, days:{T:"63–75", S:"90–120"}, space:"12", note:"" } },
  { id:"chinese-cabbage", name:"Chinese cabbage", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cabbage, Chinese", cells:["","","","","","S,T","","","","","","","","","S","S","","T","T","","","","",""], indoorsOnly:false, days:{T:"45–55", S:"75–85"}, space:"12", note:"" } },
  { id:"carrot", name:"Carrots", emoji:"🥕", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Carrots", cells:["","","S","S","S","S","","","","","","S","S","S","S","S","S","","","","","","",""], indoorsOnly:false, days:{S:"75–80"}, space:"2", note:"" } },
  { id:"cauliflower", name:"Cauliflower", emoji:"🥦", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Cauliflower", cells:["","","","T","T","T","T","","","","","","","","S,T","S,T","S,T","S,T","","","","","",""], indoorsOnly:false, days:{T:"55–65", S:"85–95"}, space:"18", note:"" } },
  { id:"celery", name:"Celery", emoji:"🥬", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Celery", cells:["","","","T","T","T","","","","","","T","T","T","T","","","","","","","","",""], indoorsOnly:true, days:{T:"40–70", S:"120–150"}, space:"6–8", note:"" } },
  { id:"swiss-chard", name:"Swiss chard", emoji:"🥬", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Chard, Swiss", cells:["","","","","S,T","S,T","S,T","S,T","","","","","","","S,T","S,T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"32–42", S:"60–70"}, space:"6", note:"" } },
  { id:"cilantro", name:"Cilantro", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"herb", cool:true, coolNote:"my call: research B says cool-season in practice; NC State windows are Feb–Mar and Sep",
    ncs:{ row:"Cilantro", cells:["","","S","S","S","S","","","","","","","","","","","","S","S","","","","",""], indoorsOnly:false, days:{S:"50–55"}, space:"2–4", note:"" } },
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
    ncs:{ row:"Kale", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","S,T","S,T","S,T","S,T","S","","","","",""], indoorsOnly:false, days:{T:"14–22", S:"40–50"}, space:"6", note:"" } },
  { id:"kohlrabi", name:"Kohlrabi", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Kohlrabi", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","S,T","S,T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"22–32", S:"50–60"}, space:"4", note:"" } },
  { id:"leek", name:"Leeks", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Leek", cells:["","","","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","","",""], indoorsOnly:false, days:{T:"50–80", S:"120–150"}, space:"4", note:"" } },
  { id:"lettuce-head", name:"Lettuce, head", emoji:"🥬", family:"Asteraceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Lettuce, head", cells:["","","S","S","S","T","T","T","","","","","","","","S","S","T","T","","","","",""], indoorsOnly:false, days:{T:"45–60", S:"70–85"}, space:"10", note:"" } },
  { id:"lettuce-leaf", name:"Lettuce, leaf", emoji:"🥬", family:"Asteraceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Lettuce, leaf", cells:["","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","S,T","S,T","S,T","S,T","S","","","","",""], indoorsOnly:false, days:{T:"15–25", S:"40–50"}, space:"6", note:"" } },
  { id:"cantaloupe", name:"Cantaloupe", emoji:"🍈", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Melons, cantaloupe", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","",""], indoorsOnly:false, days:{T:"57–62", S:"85–90"}, space:"24", note:"" } },
  { id:"watermelon", name:"Watermelon", emoji:"🍉", family:"Cucurbitaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Melons, watermelon", cells:["","","","","","","","S,T","S,T","S,T","S,T","S,T","","","","","","","","","","","",""], indoorsOnly:false, days:{S:"90–100"}, space:"60", note:"", unread:[{ days:"T", web:"60–72", pdf:"62–72" }] } },
  { id:"mustard", name:"Mustard greens", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Mustard", cells:["","","","S","S","S","S","S","S","S","S","S","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"30–40"}, space:"2", note:"" } },
  { id:"okra", name:"Okra", emoji:"🌱", family:"Malvaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Okra", cells:["","","","","","","","","S,T","S,T","","","","","S","S","","","","","","","",""], indoorsOnly:false, days:{T:"18–28", S:"60–70"}, space:"12", note:"" } },
  { id:"onion-bulb", name:"Onions, bulb", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Onions, bulb", cells:["S","S","S","S","S,B","S,B","","","","","","","","","S","S","S","S","S","S","S","S","S","S"], indoorsOnly:false, days:{B:"75–105", S:"90–120"}, space:"4", note:"" } },
  { id:"onion-green", name:"Onions, green", emoji:"🧅", family:"Amaryllidaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Onions, green", cells:["","","S","S","S,T","S,T","","","","","","","","","","T","S,T","","","","","","",""], indoorsOnly:false, days:{T:"42–56", S:"60–70"}, space:"1–2", note:"" } },
  { id:"pac-choi", name:"Pac choi (bok choy)", emoji:"🥬", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Pac choi/ bok choy", cells:["","","","","","T","","","","","","","","","","T","T","T","","","","","",""], indoorsOnly:true, days:{T:"30–75", S:"45–90"}, space:"7–12", note:"" } },
  { id:"parsley", name:"Parsley", emoji:"🌿", family:"Apiaceae", familySrc:"N2", kind:"herb", cool:true, coolNote:"my call: biennial; NC State windows are Feb–Apr and Aug–Sep",
    ncs:{ row:"Parsley", cells:["","","","S,T","S,T","S,T","S,T","","","","","","","","S,T","S,T","S,T","S,T","S","","","","",""], indoorsOnly:false, days:{T:"33", S:"75"}, space:"9–12", note:"" } },
  { id:"parsnip", name:"Parsnips", emoji:"🥕", family:"Apiaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Parsnips", cells:["","","","S","S","S","S","S","S","","","","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"100–130"}, space:"3–4", note:"" } },
  { id:"peanut", name:"Peanuts", emoji:"🥜", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:false,
    ncs:{ row:"Peanuts", cells:["","","","","","","","","S","S","","","","","","","","","","","","","",""], indoorsOnly:false, days:{S:"145–160"}, space:"6–8", note:"" } },
  { id:"pea-bush", name:"Peas, bush", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Peas, bush", cells:["S","S","S","S","S","S","","","","","","","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"54–60"}, space:"4", note:"" } },
  { id:"pea-vining", name:"Peas, vining", emoji:"🫛", family:"Fabaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Peas, vining", cells:["S","S","S","S","S","S","","","","","","","","","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"54–72"}, space:"2–3", note:"" } },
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
  { id:"rutabaga", name:"Rutabaga", emoji:"🌱", family:"Brassicaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Rutabaga", cells:["","","S","S","S","S","S","","","","","","S","S","S","S","S","S","","","","","",""], indoorsOnly:false, days:{S:"70–80"}, space:"4", note:"" } },
  { id:"spinach", name:"Spinach", emoji:"🥬", family:"Amaranthaceae", familySrc:"N2", kind:"vegetable", cool:true,
    ncs:{ row:"Spinach", cells:["","","","S","S","S","S","S","S","S","S","S","","","S","S","S","S","S","","","","",""], indoorsOnly:false, days:{S:"50–60"}, space:"6", note:"" } },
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
CROPS.forEach(c => { c.more = {}; });

// ── windows(crop): the same rule as gardenpack_nc_central.js — a cell starting on the 1st runs to the 14th, one starting on
//   the 15th to the month's end; neighbouring cells with the same code join; a window starting before Jun 15 is "spring";
//   a row running across New Year comes back as two windows marked wrap:true. A null (left-out) cell gives no code.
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
  id: "nc-east",
  name: "Eastern North Carolina (NC State)",
  source: { title: "Eastern North Carolina Planting Calendar for Annual Vegetables, Fruits, and Herbs", pub: "AG-756-02",
            year: 2016, url: "https://content.ces.ncsu.edu/eastern-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs",
            pdf: "https://content.ces.ncsu.edu/show_ep3_pdf/<timestamp>/23246/",
            read: "2026-12-03" },
  region: "North Carolina, eastern (Coastal Plain)",
  cols: COLS,
  seedlingWeeks: [6, 8],
  moreFrom: "nc-central",
  sources: SOURCES,
  crops: CROPS,
  windows, codesOf, byId
};
if (typeof window !== "undefined") { window.HA_GARDEN_PACKS = window.HA_GARDEN_PACKS || {}; window.HA_GARDEN_PACKS["nc-east"] = PACK; }
if (typeof module !== "undefined" && module.exports) module.exports = PACK;
})();
// GARDENPACK_NC_EAST_END
