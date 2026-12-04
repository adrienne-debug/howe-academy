// GARDENCARE_NC_CENTRAL_START — 🌱 Garden: the care-and-pest calendar for the central NC Piedmont (PLAN_garden_2026-12-01.md
// §4.8 last paragraph, §5 step 11), as data. Her words 2026-12-01: a Garden area for the central NC Piedmont with "all the categories of
// what someone who has a garden would" do — pest watch, side-dressing, watering, the fruit calendar, soil test timing — with
// honest labels on how sure each item is (an arrival date read on an NC State page is not the same as a rule of thumb).
// Nothing loads this file yet: a later step reads window.HA_GARDEN_CARE["nc-central"]; test_garden_care.js require()s it.
// No screen, no database, no clock: every helper takes the date and the crop packs as arguments.
//
// SOURCE: GARDEN_research_2026-12-01/research_E_workload.md §1d (watering), §1e (fertilizing, side-dress, soil test, lime),
// §1f (pest and disease scouting, central NC), §1g (perennial and fruit care), its source list and "Gaps"; and
// research_B_crops.md §6, the "Other tasks (sourced)" column only (the sow / plant-out columns come from the packs).
// Facts only; none of any publication's prose. Each source below is marked exactly as the research saw it.
//
// WHAT IS HERE
//   watch    pests and diseases the research could put a time on: {id, name, kind, crops?, families?, general?, when, phases?,
//            look, act, src, sure, note?, conflict?, more?, seen?}
//              kind     insect | disease | animal
//              crops    crop ids from gardenpack_nc_central.js / gardenpack_nc_central_extra.js
//              families plant families, resolved against both packs (Cucurbitaceae → cucumber, squash, melons …)
//              general  true = the research names no host crop (Japanese beetle); watchList leaves these out unless asked
//              when     {months:[1–12], from?:"MM-DD", to?:"MM-DD", text, sure?, src?, note?} — `text` keeps the research's
//                       phrase; when.sure/src are given only where the MONTHS were worked out by this file from a phrase
//                       ("early spring") — see PHRASES; otherwise the months are the source's own.
//              look/act plain words from the research; null with lookWhy / actWhy where the research gives nothing.
//   unknown  pests the research could NOT time for central NC (its "not verified this pass" rows and Gaps §3), with what is
//            missing. Never in `watch`. The research's own hunches ride along as `guess`, labelled guess.
//   feed     side-dressing, soil test, lime, compost, cover crops (§1e): {id, crops? | families? | season? | (none = general),
//            topic, when, text, src, sure, note?, timing?, also?, conflict?}. Rates only where the research quotes a source.
//   water    watering facts (§1d): {id, crops? | families?, text, v?, months?, src, sure, note?}
//   fruit    fruit-care facts from §1g that gardenpack_nc_central_extra.js does NOT already hold (each checked against the
//            pack's prune / feed / harvest / soil first): {id, crops, topic, months?, from?, to?, text, src, sure, note?, conflict?}
//            A `conflict` names the pack field that says otherwise; both sides are kept.
//   months   research B §6 "Other tasks (sourced)", one task each: {id, month (the row it sits in), months? (the range the
//            task itself states), text, crops? | groups? | families?, src, sure, note?, inPack?, conflict?}
//            inPack "<cropId>.<field>" = the extra pack already holds this fact; a screen can show one of the two.
//   helpers  watchList(cropIds, "MM-DD", packs, opts) · thisMonth(month, cropIds, packs, opts) · careFor(cropId, packs) · byId(id)
//            `packs` is the window.HA_GARDEN_PACKS object or an array of packs; nothing is read from the page.
//
// SURENESS (sure) — the packs' labels, never upgraded:
//   read          the research opened the page and read it there (research E [V]; research B / appendix A "opened").
//   quoted        the research had only a tool summary of the page or a search excerpt (E [V-s]; B "(sum)", "snippet").
//   other-region  advice written for somewhere else (Sow True Seed, Asheville mountains; other states' degree days).
//   calc          worked out by a stated rule (this file's PHRASES; research B's INFERRED month placement).
//   guess         the research's own judgement with nothing behind it (E [I]; B INFERRED with no rule).
// Two passes saw the same page differently in two places (Handbook ch. 16; the Quick Reference): research E opened them,
// research B had tool summaries. Each item keeps the label of the research it came from (EGH16 / QREF from E; N2 / N3 from B).

(function () {
"use strict";

// how: opened | summary (a tool's summary of an opened page) | snippet (a search excerpt only) | research (a research
// pass's own working). region: where the advice is for. by: which research file cites it (E or B).
const SOURCES = {
  EGH16:   { how:"opened",  region:"NC", by:"E", t:"NC Extension Gardener Handbook ch. 16, Vegetable Gardening", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  QREF:    { how:"opened",  region:"NC", by:"E", t:"NC State, Home Vegetable Gardening: A Quick Reference Guide", u:"https://content.ces.ncsu.edu/home-vegetable-gardening-a-quick-reference-guide" },
  WILKES:  { how:"opened",  region:"NC", by:"E", t:"Wilkes County Extension, Watering Wisely (2025)", u:"https://wilkes.ces.ncsu.edu/2025/06/watering-wisely-how-much-your-summer-vegetable-garden-really-needs" },
  NCCOUNTY:{ how:"snippet", region:"NC", by:"E", t:"an NC State county article on watering by crop stage — search excerpt only", u:"" },
  PENDERW: { how:"snippet", region:"NC", by:"E", t:"Pender County Extension, How to Water Vegetables and Herbs (2013) — search excerpt only", u:"https://pender.ces.ncsu.edu/2013/08/how-to-water-vegetables-and-herbs" },
  CUCURB:  { how:"opened",  region:"NC", by:"E", t:"NC State, Pests of Cucurbits", u:"https://content.ces.ncsu.edu/pests-of-cucurbits" },
  ENTO:    { how:"opened",  region:"NC", by:"E", t:"NC State Entomology, Cucurbit Insect Management in North Carolina", u:"https://entomology.ces.ncsu.edu/cucurbit-insect-management-in-north-carolina/" },
  BURKESVB:{ how:"opened",  region:"NC", by:"E", t:"Burke County Extension, Squash Vine Borer (2021)", u:"https://burke.ces.ncsu.edu/2021/05/squash-vine-borer-early-vegetable-garden-pest/" },
  SVBGDD:  { how:"snippet", region:"OH/WI/AR/MA", by:"E", t:"Ohio, Wisconsin, Arkansas and UMass squash vine borer fact sheets (degree days) — search excerpts only", u:"" },
  CDM25:   { how:"opened",  region:"NC", by:"E", t:"NC State Plant Pathology, downy mildew confirmed on cucumbers in eastern NC (2025)", u:"https://plantpathology.ces.ncsu.edu/2025/06/downy-mildew-confirmed-on-cucumbers-in-eastern-north-carolina/" },
  CDMSNIP: { how:"snippet", region:"NC", by:"E", t:"NC State downy mildew first-detection reports for other years — search excerpts only", u:"" },
  CRUC:    { how:"opened",  region:"NC", by:"E", t:"NC State, Pests of Crucifers", u:"https://content.ces.ncsu.edu/insect-and-related-pests-of-vegetables/pests-of-crucifers" },
  JB:      { how:"opened",  region:"NC", by:"E", t:"NC State, Japanese Beetle", u:"https://content.ces.ncsu.edu/japanese-beetle" },
  JBCO:    { how:"snippet", region:"NC", by:"E", t:"Lee County and Rowan County Extension pages on Japanese beetles — search excerpts only", u:"" },
  SEPT:    { how:"snippet", region:"NC", by:"E", t:"NC State, Septoria Leaf Spot of Tomato; Clemson HGIC — search excerpts only", u:"https://content.ces.ncsu.edu/septoria-leaf-spot-of-tomato" },
  EBLIGHT: { how:"snippet", region:"PA/IL", by:"E", t:"Penn State and Illinois pages on early blight — search excerpts only", u:"" },
  STOKES:  { how:"snippet", region:"NC", by:"E", t:"Stokes County Extension on Colorado potato beetle — search excerpt only", u:"" },
  S1:      { how:"opened",  region:"NC", by:"E", t:"NC Extension Gardener Handbook ch. 14, Small Fruits", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/14-small-fruits" },
  S5:      { how:"opened",  region:"NC", by:"E", t:"NC State, Growing Blueberries in the Home Garden", u:"https://content.ces.ncsu.edu/growing-blueberries-in-the-home-garden" },
  S14:     { how:"opened",  region:"NC", by:"E", t:"NC State, Fig Culture in North Carolina", u:"https://content.ces.ncsu.edu/fig-culture-in-north-carolina" },
  FIGHUB:  { how:"opened",  region:"NC", by:"hub", seen:"2026-12-01", t:"NC State AG-109, Fig Culture in North Carolina (reviewed/revised May 7 2026), opened by the hub session to settle the Brown Turkey harvest order", u:"https://content.ces.ncsu.edu/fig-culture-in-north-carolina" },
  S15:     { how:"opened",  region:"NC", by:"E", t:"NC Extension Gardener Handbook ch. 15, Tree Fruit and Nuts", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/15-tree-fruit-and-nuts" },
  // research B §6 (and its appendix A for the S-codes)
  N2:      { how:"summary", region:"NC", by:"B", t:"NC Extension Gardener Handbook ch. 16 (research B had a tool summary)", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  N4:      { how:"summary", region:"NC", by:"B", t:"NC State HIL, Winterizing the Herb Garden (rev. Dec 13 2024; tool summary)", u:"https://content.ces.ncsu.edu/publication/winterizing-the-herb-garden" },
  N7:      { how:"opened",  region:"NC", by:"B", t:"NC State, Winter Annual Cover Crops (tables read from the raw HTML)", u:"https://content.ces.ncsu.edu/publication/winter-annual-cover-crops" },
  N8:      { how:"summary", region:"NC", by:"B", t:"NC State AG-806, Growing Food (2017; tool summary)", u:"https://content.ces.ncsu.edu/growing-food" },
  N9:      { how:"summary", region:"NC", by:"B", t:"NC State Extension Gardener, Fall Vegetable Garden (Hatch, Oct 16 2020; tool summary)", u:"https://extensiongardener.ces.ncsu.edu/2020/10/fall-vegetable-garden/" },
  N10:     { how:"summary", region:"NC", by:"B", t:"NC State CALS, A CALS Guide to Winter Gardening (Jan 30 2023; tool summary)", u:"https://cals.ncsu.edu/news/a-cals-guide-to-winter-gardening" },
  R1:      { how:"summary", region:"NC", by:"B", t:"Salisbury Post, Rowan County Extension garden calendar (Blackwelder, Mar 27 2009; tool summary)", u:"https://www.salisburypost.com/?p=34212" },
  R2:      { how:"summary", region:"NC", by:"B", t:"Salisbury Post, Rowan County Extension on frost and tomatoes (Albertson, Apr 6 2018; tool summary)", u:"https://www.salisburypost.com/?p=325323" },
  R3:      { how:"summary", region:"NC", by:"B", t:"Salisbury Post, Rowan County fall frost date (Dec 1 2009; tool summary)", u:"https://salisburypost.com/?p=42817" },
  ST:      { how:"summary", region:"NC-mtn", by:"B", t:"Sow True Seed (Asheville NC), Zone 7 monthly guide (tool summary; mountain location)", u:"https://sowtrueseed.com/blogs/monthly-garden-schedule-by-zone/zone-7-monthly-garden-calendar-chores-and-planting-guide" },
  MONTG:   { how:"snippet", region:"NC", by:"B", t:"Montgomery County Extension on January planting — search excerpt only", u:"" },
  HIL8001: { how:"snippet", region:"NC", by:"B", t:"NC State fall-garden leaflet HIL-8001 (archived copy blank when fetched) — search summary only", u:"" },
  S4:      { how:"opened",  region:"NC", by:"B", t:"NC State, Growing Strawberries in Childcare Center Gardens", u:"https://content.ces.ncsu.edu/growing-strawberries-in-childcare-center-gardens" },
  S6:      { how:"opened",  region:"NC", by:"B", t:"Salisbury Post, Rowan County Extension column on blueberries (Feb 2021)", u:"https://salisburypost.com/?p=495852" },
  S10:     { how:"opened",  region:"NC", by:"B", t:"NC State Muscadine Grape Production Guide (PDF via pdftotext)", u:"https://content.ces.ncsu.edu/pdf/muscadine-grape-production-guide/2025-09-03/AG-sible_021120.pdf" },
  S16:     { how:"opened",  region:"NC", by:"B", t:"NC State, North Carolina Production Guide for Smaller Orchard Plantings", u:"https://content.ces.ncsu.edu/north-carolina-production-guide-for-smaller-orchard-plantings" },
  S22:     { how:"opened",  region:"NC", by:"B", t:"NC State, Home Garden Asparagus Production", u:"https://content.ces.ncsu.edu/home-garden-asparagus-production" },
  resE:    { how:"research", region:"", by:"E", t:"research_E_workload.md (Garden research 2026-12-01), the research pass's own working [I]", u:"" },
  resB:    { how:"research", region:"", by:"B", t:"research_B_crops.md (Garden research 2026-12-01), the research pass's own working (INFERRED)", u:"" },
  mine:    { how:"research", region:"", by:"",  t:"this file's own reading of a season phrase into months (PHRASES below)", u:"" }
};

const SURES = ["read", "quoted", "other-region", "calc", "guess"];
const KINDS = ["insect", "disease", "animal"];

// PHRASES — the only place this file turns words into months. Used where a source gives a season phrase and no month; the
// item then carries when.sure "calc", when.src "mine". Frost: Rowan's first fall frost is the third week of October (R3).
const PHRASES = {
  "early spring":          [3, 4],
  "spring onward":         [3, 4, 5, 6, 7, 8, 9, 10],
  "fall":                  [9, 10, 11],
  "vines run, until frost":[4, 5, 6, 7, 8, 9, 10]   // vines start to run when the squash vine borer moths come (April, CUCURB)
};
const PH = (key, text) => ({ months: PHRASES[key], text: text, sure: "calc", src: "mine", note: "months read from \"" + key + "\" by this file's PHRASES" });

// ── WATCH (research E §1f) ─────────────────────────────────────────────────────────────────────────────────────────────
const WATCH = [
  { id:"cucumber-beetle", name:"Cucumber beetles (striped and spotted)", kind:"insect", families:["Cucurbitaceae"],
    when:{ months:[3,4,5,6,7,8,9,10,11], text:"from late March, when the adults leave their winter sites, through harvest" },
    phases:[ { months:[3], text:"adults leave their winter sites in late March" },
             { months:[4,5,6], text:"eggs, late April to early June" },
             { months:[6,7], text:"first new generation of adults, late June to early July" },
             { months:[9,10,11], text:"second generation, September to November" } ],
    look:"striped or spotted beetles on young plants; they carry bacterial wilt",
    act:"cone screens or row cover on young plants, from the time they come out through harvest",
    src:"CUCURB", sure:"read", note:"also NC State Entomology (ENTO)" },

  { id:"squash-vine-borer", name:"Squash vine borer", kind:"insect", crops:["squash-summer","squash-winter"],
    when:{ months:[4,5,6,8], text:"moths come out in April, just as squash vines start to run; second generation larvae in August" },
    phases:[ { months:[4], text:"moths come out in April" },
             { months:[4,5], text:"eggs, April–May" },
             { months:[5,6], text:"Burke County times treatment for late May to early June" },
             { months:[8], text:"second generation larvae in August (Burke County also treats in early August)" } ],
    look:"sawdust-like frass at the base of the stem",
    act:"slit the stem, take out the larva and mound moist soil over the wound; destroy vines after harvest; stagger plantings; do not plant squash where it grew last season",
    src:"CUCURB", sure:"read", note:"Burke County (BURKESVB) for the treatment timing",
    more:{ gdd:{ v:"about 750–1,000 degree days (base 50 °F) from Jan 1", src:"SVBGDD", sure:"other-region", note:"Arkansas 750–1,000, Wisconsin and Massachusetts 900, Ohio 1,000; research E's own call: start checking at about 750 in NC (guess)" } } },

  { id:"squash-bug", name:"Squash bug", kind:"insect", families:["Cucurbitaceae"],
    when:PH("vines run, until frost", "flies in when the vines start to run in spring; one generation; feeds until frost"),
    look:"adults and egg masses",
    act:"hand-pick adults and egg masses; lay boards as traps and collect under them in the morning; clear plant debris",
    src:"CUCURB", sure:"read", note:"the research files it under cucurbits and names no single crop" },

  { id:"pickleworm", name:"Pickleworm", kind:"insect", families:["Cucurbitaceae"],
    when:{ months:[7,8,9], text:"flies up from Florida; in the Raleigh area by early July; control rarely needed before August; damage common August–September" },
    phases:[ { months:[7], text:"arrives in the Raleigh area by early July" },
             { months:[8,9], text:"damage common August–September; two full generations and part of a third" } ],
    look:"caterpillars, in the flowers first",
    act:"plant a few summer squash as sentinels (the caterpillars go to their flowers first); if spraying, spray in late afternoon to spare the bees",
    src:"CUCURB", sure:"read", note:"also NC State Entomology (ENTO)" },

  { id:"spider-mite", name:"Twospotted spider mites", kind:"insect", families:["Cucurbitaceae"],
    when:{ months:[7,8], text:"most often July–August, in hot, dry weather" },
    look:null, lookWhy:"the research does not describe them",
    act:"treat as needed; pyrethroid sprays make mites flare",
    src:"ENTO", sure:"read", note:"from NC State's cucurbit insect page; the research names no other crops" },

  { id:"downy-mildew-cucurbit", name:"Downy mildew of cucurbits", kind:"disease", families:["Cucurbitaceae"],
    when:{ months:[6,7], text:"first found in NC in early to mid June in several years (eastern NC); suspected in Rowan County by early July 2025" },
    seen:[ { date:"2025-06-10", what:"confirmed on cucumbers, eastern NC", src:"CDM25", sure:"read" },
           { date:"2025-07-07", what:"suspected in Rowan County", src:"CDM25", sure:"read" },
           { date:"2023-06-01", what:"first NC detection that year", src:"CDMSNIP", sure:"quoted" },
           { date:"2021-07-26", what:"first NC detection that year, on squash", src:"CDMSNIP", sure:"quoted" },
           { date:"2014-06-09", what:"first NC detection that year", src:"CDMSNIP", sure:"quoted" } ],
    look:"angular yellow spots on the leaves",
    act:"sign up for the cucurbit downy mildew (ipmPIPE) alerts; scout the leaves",
    src:"CDM25", sure:"read", note:"the months come from first-detection dates in given years, not a fixed calendar" },

  { id:"imported-cabbageworm", name:"Imported cabbageworm", kind:"insect", families:["Brassicaceae"],
    when:PH("early spring", "adults in early spring; 3–4 generations a year"),
    look:"green worms on the plants",
    act:"treat at about 1 worm per plant and repeat in 5–7 days",
    src:"CRUC", sure:"read" },

  { id:"cabbage-looper", name:"Cabbage looper", kind:"insect", families:["Brassicaceae"],
    when:PH("spring onward", "from spring on; 3 or more generations in NC"),
    look:null, lookWhy:"the research does not describe it",
    act:null, actWhy:"the research gives no step",
    src:"CRUC", sure:"read" },

  { id:"harlequin-bug", name:"Harlequin bug", kind:"insect", families:["Brassicaceae"],
    when:PH("early spring", "adults come out in early spring and lay eggs about 2 weeks later; 2–4 generations in NC"),
    look:"adults in early spring, eggs about 2 weeks later",
    act:"remove weeds and debris; treat at first appearance",
    src:"CRUC", sure:"read",
    conflict:{ src:"CRUC", v:PH("fall", "another NC State page calls it mostly a fall problem"), note:"research E §1f keeps both; the second page is not named" } },

  { id:"flea-beetle", name:"Flea beetles", kind:"insect", families:["Brassicaceae"],
    when:PH("early spring", "come out in early spring and attack seedlings; 2 or more generations"),
    look:"damage on seedlings",
    act:"cover seedbeds with row cover",
    src:"CRUC", sure:"read" },

  { id:"japanese-beetle", name:"Japanese beetle", kind:"insect", general:true,
    when:{ months:[6,7], text:"pupate in June; most adults in July" },
    look:null, lookWhy:"the research does not describe them or name host crops",
    act:"do not use traps: they draw in more beetles than they catch",
    src:"JB", sure:"read",
    conflict:{ src:"JBCO", v:{ months:[5,6,7,8], text:"start late May–June, mid-June in most of NC, peak July–August; about 1,000 degree days, early June in central NC" }, sure:"quoted" } },
];

// ── UNKNOWN: the research could not time these for central NC (§1f "not verified this pass"; Gaps §3) ──────────────────
const UNKNOWN = [
  { id:"colorado-potato-beetle", name:"Colorado potato beetle", kind:"insect", crops:["potato"],
    missing:"no NC State timing page opened (Gaps §3)",
    known:[ { text:"adults spend the winter 5–10 in deep in field edges", src:"STOKES", sure:"quoted" } ],
    guess:{ text:"come out as the potatoes come up (April)", src:"resE", sure:"guess" } },
  { id:"hornworm", name:"Tomato hornworm", kind:"insect", crops:["tomato"],
    missing:"no NC State timing page opened (Gaps §3)",
    guess:{ text:"June–September", src:"resE", sure:"guess" } },
  { id:"corn-earworm", name:"Corn earworm", kind:"insect", crops:["sweet-corn"],
    missing:"no NC State timing page opened (Gaps §3)",
    guess:{ text:"worst on late-planted corn (July on)", src:"resE", sure:"guess" } },
  { id:"stink-bug", name:"Stink bugs", kind:"insect", crops:["tomato"],
    missing:"not verified this pass",
    guess:{ text:"July–September on tomatoes", src:"resE", sure:"guess" } },
  { id:"southern-blight", name:"Southern blight", kind:"disease", crops:["tomato"],
    missing:"no NC State timing page opened (Gaps §3); NC State's tomato disease list was named but not read",
    lookAt:"https://vegetables.ces.ncsu.edu/tomatoes-diseases",
    guess:{ text:"hot (over 85 °F), humid midsummer, at the soil line; June–August in the Piedmont", src:"resE", sure:"guess" } },
  { id:"bacterial-wilt-tomato", name:"Bacterial wilt (tomato)", kind:"disease", crops:["tomato"],
    missing:"no NC State timing page opened (Gaps §3)", lookAt:"https://vegetables.ces.ncsu.edu/tomatoes-diseases" },
  { id:"late-blight", name:"Late blight", kind:"disease", crops:["tomato"],
    missing:"not verified this pass", lookAt:"https://vegetables.ces.ncsu.edu/tomatoes-diseases" },
  { id:"septoria-leaf-spot", name:"Septoria leaf spot (tomato)", kind:"disease", crops:["tomato"],
    missing:"weather and crop stage only, no months for central NC",
    known:[ { text:"moderate temperatures and plenty of rain; starts on the lower leaves after fruit set", src:"SEPT", sure:"quoted" },
            { text:"mulch to stop soil splash; rotate on 3 years; no overhead watering", src:"SEPT", sure:"quoted" } ] },
  { id:"early-blight", name:"Early blight (tomato)", kind:"disease", crops:["tomato"],
    missing:"\"spring onward, needs wet leaves\" from other states' pages only; no central NC timing",
    known:[ { text:"from spring on; needs a wet leaf surface; same cultural steps as Septoria", src:"EBLIGHT", sure:"quoted" } ] },
  { id:"aphid-cucurbit", name:"Aphids (cucurbits)", kind:"insect", families:["Cucurbitaceae"],
    missing:"the source gives \"as needed\", no time of year",
    known:[ { text:"stylet oil or reflective mulch; pyrethroid sprays make aphids flare", src:"ENTO", sure:"read" } ] },
  { id:"diamondback-moth", name:"Diamondback moth", kind:"insect", families:["Brassicaceae"],
    missing:"the source gives 5–6 generations a year in NC, no months",
    known:[ { text:"destroy crop debris", src:"CRUC", sure:"read" } ] },
  { id:"voles", name:"Voles", kind:"animal",
    missing:"not verified this pass",
    guess:{ text:"under thick mulch in winter", src:"resE", sure:"guess" } },
  { id:"rabbits", name:"Rabbits", kind:"animal",
    missing:"not verified this pass",
    guess:{ text:"on spring seedlings", src:"resE", sure:"guess" } },
];

// ── FEED (research E §1e; NC Extension Gardener Handbook ch. 16 unless noted) ────────────────────────────────────────────
const FEED = [
  { id:"soil-test", topic:"soil test", when:{ text:"every 2–3 years" },
    text:"test the soil every 2–3 years; aim for pH 6.0–6.5", src:"EGH16", sure:"read" },
  { id:"lime-fall", topic:"lime",
    when:PH("fall", "several months before planting: lime in fall for spring crops"),
    text:"lime as the soil test says, several months ahead of planting", src:"EGH16", sure:"read",
    also:[ { text:"this matters most on Piedmont clay, which is naturally acid", src:"resE", sure:"guess" } ] },
  { id:"compost", topic:"compost", when:{ text:"before planting; again in spring and fall" },
    text:"work in 2–3 in of compost before planting, and again each spring and fall", src:"EGH16", sure:"read" },
  { id:"sidedress-midway", topic:"side-dress",
    crops:["snap-bean-bush","snap-bean-pole","lima-bean-bush","lima-bean-pole","cabbage","pepper","potato","squash-summer","squash-winter","sweet-corn"],
    when:{ stage:"about midway to maturity", times:1, text:"once, about midway to maturity" },
    text:"side-dress 1 level Tbsp of a high-nitrogen fertilizer per plant", src:"EGH16", sure:"read",
    note:"the source says beans, cabbage, peppers, potatoes, squash and sweet corn; \"beans\" is read here as the snap and lima rows" },
  { id:"sidedress-fruiting", topic:"side-dress", crops:["tomato","eggplant","okra"],
    when:{ times:[2,3], text:"2–3 times a season" },
    text:"side-dress tomatoes, eggplant and okra 2–3 times a season", src:"EGH16", sure:"read",
    timing:{ text:"first at first fruit set (about 3–4 weeks after transplanting), then every 3–4 weeks", src:"resE", sure:"guess" } },
  { id:"band-cucurbit", topic:"side-dress", crops:["cucumber","cantaloupe"],
    when:{ text:"when side-dressing" },
    text:"put the fertilizer in a band 6 in from the base of the plant", src:"EGH16", sure:"read" },
  { id:"fall-nitrogen", topic:"side-dress", season:"fall",
    when:{ weeksAfter:[3,6], text:"3 and 6 weeks after planting" },
    text:"fall crops: nitrogen 3 weeks and 6 weeks after planting", src:"EGH16", sure:"read" },
  { id:"sandy-soil", topic:"side-dress", when:{ text:"on sandy soil or after heavy rain" },
    text:"side-dress more often on sandy soil or after heavy rain", src:"EGH16", sure:"read" },
  { id:"blossom-end-rot", topic:"lime", when:{ text:"when blossom-end rot shows up" },
    text:"against blossom-end rot, lime to pH 6.5–6.8", src:"EGH16", sure:"read", note:"the Handbook's questions section",
    also:[ { text:"keep watering even", src:"resE", sure:"guess" } ] },
  { id:"cover-crop-fall", topic:"cover crop",
    when:{ months:[9,10], from:"09-15", to:"10-20", text:"September 15 – October 20 in the Piedmont" },
    text:"sow fall cover crops; winter rye at 1–2 lb per 1,000 sq ft", src:"EGH16", sure:"read",
    conflict:{ where:"gardenpack_nc_central_extra.js cereal-rye.rate", v:"2–4 lb per 1,000 sq ft (Clemson, quoted); Southern Exposure 4–6 lb", note:"the rye rate differs; both kept" } },
];

// ── WATER (research E §1d) ─────────────────────────────────────────────────────────────────────────────────────────────
const WATER = [
  { id:"weekly", v:{ inPerWeek:1 }, text:"about 1 in a week, rain included; water only what the rain did not give",
    src:"EGH16", sure:"read", note:"also the Quick Reference (QREF) and Wilkes County (WILKES)" },
  { id:"by-stage", v:{ startIn:[0.5,1], matureIn:[1,1.5] }, text:"½–1 in a week at the start, rising to 1–1½ in as crops mature",
    src:"NCCOUNTY", sure:"quoted" },
  { id:"sandy-heat", v:{ maxIn:2 }, text:"up to 2 in a week on deep sandy soil or in a heat wave", src:"PENDERW", sure:"quoted" },
  { id:"gallons", v:{ galPerSqFtPerIn:0.623 }, text:"1 in of water is about ⅔ gal per sq ft (0.623), so 100 sq ft takes about 66 gal",
    src:"WILKES", sure:"read" },
  { id:"spigot", v:{ hoursPer1000SqFt:[1.5,2] }, text:"a house spigot takes 1½–2 hours to put 1 in on 1,000 sq ft", src:"EGH16", sure:"read" },
  { id:"deep", text:"wet the soil about 6 in deep; water deeply and seldom, not a daily sprinkle; clay holds water longer than sand",
    src:"EGH16", sure:"read" },
  { id:"check", text:"dig 2–3 in: if the soil is moist, don't water; time a sprinkler to 1 in with a tuna can or rain gauge; pause timers in rainy weeks",
    src:"WILKES", sure:"read" },
  { id:"time-of-day", text:"early morning is best, late evening is all right; avoid mid-afternoon; overhead watering wets the leaves and invites disease",
    src:"WILKES", sure:"read" },
  { id:"new-plants", text:"new seeds and transplants: water every day until they are established, if it doesn't rain", src:"QREF", sure:"read" },
  { id:"blueberry", families:["Ericaceae"], text:"watering is essential in years 1–2; in raised peat and sand beds, 2–3 times a week in dry spells, but not more often than every 2 days (root rot)",
    src:"S5", sure:"read", note:"research E cites the Handbook ch. 14 and the blueberry page together" },
  { id:"blackberry", crops:["blackberry"], v:{ galPerDayPerPlant:2 }, text:"water when rain is under 1 in a week; drip about 2 gal a day per mature plant while the berries develop",
    src:"S1", sure:"read" },
  { id:"containers", months:[7,8], text:"containers: every day in summer, often twice a day in July–August for small pots", src:"resE", sure:"guess" },
  { id:"rain-skip", v:{ waterIfShortIn:0.4, skipAfterRainIn:0.5, skipHours:24 },
    text:"water only when the week is short by 0.4 in or more; skip watering for 24 hours after 0.5 in of rain",
    src:"resE", sure:"guess", note:"research E's own rule, worked from the 1 in a week figure; the thresholds have no source" },
];

// ── FRUIT: §1g facts the extra pack does not hold (each checked against gardenpack_nc_central_extra.js first) ────────────
const BLUES = ["blueberry-rabbiteye", "blueberry-southern-highbush"];
const FRUIT = [
  { id:"blueberry-buds", crops:BLUES, topic:"prune", text:"remove at least a third of the flower buds", src:"S1", sure:"read",
    note:"research E's shorthand from the Handbook; check the page for which plants and when" },
  { id:"blueberry-shb-prune", crops:["blueberry-southern-highbush"], topic:"prune", months:[11,12,1,2,3],
    text:"dormant, November–March; late winter is best", src:"S1", sure:"read",
    conflict:{ where:"gardenpack_nc_central_extra.js blueberry-southern-highbush.prune", v:{ months:[2,3], text:"late winter" }, src:"S5", sure:"read" } },
  { id:"blueberry-feed-year1", crops:BLUES, topic:"feed",
    text:"year 1: keep feeding about every 6 weeks until mid-August on the coast or mid-July in the mountains (no Piedmont date given)",
    src:"S1", sure:"read", note:"the pack has \"about every 6 weeks\" but not when to stop" },
  { id:"blueberry-feed-rain", crops:BLUES, topic:"feed", text:"bearing plants: about 4 in of rain or watering between feedings", src:"S1", sure:"read" },
  { id:"blueberry-mulch", crops:BLUES, topic:"mulch", text:"3–5 in of pine bark or pine needles, adding about 1 in a year; avoid hardwood mulch", src:"S1", sure:"read" },
  { id:"blueberry-sulfur", crops:BLUES, topic:"soil",
    text:"if the pH is above 5.0 (highbush) or 5.3 (rabbiteye), add sulfur: 2 lb of wettable sulfur per 100 sq ft for each pH unit on clay, 3–4 months before planting",
    src:"S5", sure:"read", note:"research E cites the Handbook ch. 14 and the blueberry page together" },
  { id:"blueberry-clay-mound", crops:BLUES, topic:"soil", text:"on clay, plant on a mound at least 6 in high", src:"S5", sure:"read" },
  { id:"blackberry-mulch", crops:["blackberry"], topic:"mulch", text:"pine straw, wood chips or clean straw", src:"S1", sure:"read" },
  { id:"muscadine-mulch", crops:["muscadine"], topic:"mulch", text:"4–6 in of mulch; keep 1–2 ft clear for 2 years", src:"S1", sure:"read",
    note:"research E's shorthand; check the Handbook for what is kept clear" },
  { id:"muscadine-wire", crops:["muscadine"], topic:"trellis", text:"a single wire 5–6 ft high", src:"S1", sure:"read" },
  { id:"fig-mulch", crops:["fig"], topic:"mulch", text:"mulch with leaves or pine straw; don't cultivate around it (shallow roots)", src:"S14", sure:"read" },
  // settled 2026-12-01: research E and appendix A each had half of this; the hub opened NC State's page and read both crops
  { id:"fig-harvest-order", crops:["fig"], topic:"harvest", months:[7,8],
    v:{ celeste:"starts to ripen in mid-July",
        brownTurkeyLight:"a light first crop of large figs, about 2 weeks before Celeste",
        brownTurkeyHeavy:"a heavy main crop of medium-sized figs, 2–3 weeks after Celeste" },
    text:"Celeste starts in mid-July; Brown Turkey bears twice: a light crop of large figs about 2 weeks before Celeste, then a heavy crop of medium figs 2–3 weeks after",
    src:"FIGHUB", sure:"read",
    note:"the extra pack's own fig harvest text is still the older half-reading (only the early crop, \"before Celeste\"); the pack is in main and unchanged here" },
  { id:"fruit-prune-order", crops:["apple","cherry","peach","plum-japanese","plum-european"], topic:"prune",
    text:"late winter: prune apples first, then cherries, peaches and plums", src:"S15", sure:"read" },
  { id:"apple-pear-thin", crops:["apple","pear-european"], topic:"thin", text:"thin the fruit at nickel size to 6–8 in apart", src:"S15", sure:"read",
    note:"research E gives one row for apple and pear" },
  { id:"apple-pear-pollinizer", crops:["apple","pear-european"], topic:"pollination", text:"cross-pollinizers ideally 50–100 ft apart and blooming together",
    src:"S15", sure:"read", note:"research E gives one row for apple and pear" },
  { id:"pear-feed", crops:["pear-european"], topic:"feed", text:"late winter, at least 6 in from the trunk; soil test about every 2 years", src:"S15", sure:"read",
    note:"research E gives one row for apple and pear; the pack has this for apple only" },
  { id:"pear-summer-prune", crops:["pear-european"], topic:"prune", text:"no summer pruning after the end of July", src:"S15", sure:"read",
    note:"research E gives one row for apple and pear; the pack has it for apple" },
  { id:"peach-thin", crops:["peach"], topic:"thin", text:"thin the blossoms after full bloom", src:"S15", sure:"read" },
  { id:"strawberry-mulch", crops:["strawberry-matted","strawberry-annual"], topic:"mulch", months:[2],
    text:"pine needles or straw in February (central NC)", src:"S1", sure:"read" },
  { id:"strawberry-pick", crops:["strawberry-matted","strawberry-annual"], topic:"harvest",
    text:"ripe about 30 days after bloom; pick every other day", src:"S1", sure:"read" },
  { id:"strawberry-matted-feed", crops:["strawberry-matted"], topic:"feed", months:[8,9], from:"08-15", to:"09-15",
    text:"one month after planting, and again August 15 – September 15", src:"S1", sure:"read",
    note:"the pack puts this Handbook line on the annual-system strawberry; the matted row has only the Rowan agent's August 10-10-10 (quoted)" },
];

// ── MONTHS: research B §6 "Other tasks (sourced)", December through November ─────────────────────────────────────────────
const BEANS = ["snap-bean-bush","snap-bean-pole","lima-bean-bush","lima-bean-pole"];
const MONTHS = [
  // December
  { id:"dec-keep-harvesting", month:12, text:"keep harvesting collards, kale, cabbage and Brussels sprouts", crops:["collards","kale","cabbage","brussels-sprouts"], src:"ST", sure:"other-region" },
  { id:"dec-mulch-figs", month:12, text:"mulch figs and tender perennials", crops:["fig"], src:"S14", sure:"read",
    note:"the fig page says late fall; research B files it in December. The herb leaflet (N4, quoted): 3–6 in of mulch after the first hard freeze" },
  { id:"dec-soil-rotation", month:12, text:"test the soil and plan the rotation by plant family", src:"N2", sure:"guess", note:"the timing is research B's own (INFERRED)" },
  // January
  { id:"jan-cool-crops-out", month:1, text:"some cool-weather crops can go in outside in the Piedmont in January, typically by late January", src:"MONTG", sure:"quoted" },
  { id:"jan-prune-fruit-trees", month:1, text:"dormant-prune fruit trees in late winter: apples and pecans first", crops:["apple","pecan"], groups:["tree-fruit"], src:"S15", sure:"read", inPack:"apple.prune" },
  { id:"jan-prune-muscadines", month:1, months:[1,2,3], text:"prune muscadines, January–March", crops:["muscadine"], src:"S10", sure:"read", inPack:"muscadine.prune",
    conflict:{ where:"gardenpack_nc_central_extra.js muscadine.prune", v:"late February – early March (the Handbook)", src:"S1", sure:"read", note:"already a conflict in the pack" } },
  { id:"jan-prune-blueberries", month:1, months:[11,12,1,2,3], text:"prune blueberries, November–March", families:["Ericaceae"], src:"S5", sure:"read", inPack:"blueberry-rabbiteye.prune" },
  // February
  { id:"feb-early-sowing", month:2, text:"radishes, peas and spinach can go in as early as mid-to-late February", crops:["radish","pea-bush","pea-vining","spinach"], src:"N10", sure:"quoted" },
  { id:"feb-peach-leaf-curl", month:2, months:[2,3], text:"dormant copper spray against peach leaf curl, February–March", crops:["peach"], src:"S16", sure:"read", note:"appendix A cites S16 and S17" },
  { id:"feb-plant-blueberries", month:2, months:[2,3], text:"plant bare-root blueberries, February–March", families:["Ericaceae"], src:"S5", sure:"read", inPack:"blueberry-rabbiteye.plantWhen" },
  { id:"feb-prune-raspberries", month:2, text:"prune raspberries in late February", crops:["raspberry"], src:"S1", sure:"read", inPack:"raspberry.prune" },
  // March
  { id:"mar-plant-strawberries", month:3, months:[3,4], text:"plant matted-row strawberries, March–April", crops:["strawberry-matted"], src:"S1", sure:"read", inPack:"strawberry-matted.plantWhen" },
  { id:"mar-plant-brambles", month:3, text:"plant blackberries and raspberries in early spring", crops:["blackberry","raspberry"], src:"S1", sure:"read", inPack:"blackberry.plantWhen" },
  { id:"mar-feed-asparagus", month:3, text:"fertilize asparagus before the spears come up", crops:["asparagus"], src:"S22", sure:"read",
    note:"appendix A: about Mar 1 in the east, 2 weeks later elsewhere; again after cutting" },
  // April
  { id:"apr-last-frost", month:4, text:"average last spring frost about April 15 (Rowan County Extension)", src:"R2", sure:"quoted", note:"also R1 (2009)" },
  { id:"apr-tomatoes-may1", month:4, text:"hold off planting tomatoes until May 1 (Rowan County Extension, 2018)", crops:["tomato"], src:"R2", sure:"quoted",
    conflict:{ where:"gardenpack_nc_central.js tomato (NC State calendar)", v:"transplants from April 15", note:"the 2009 Rowan column says mid-April too" } },
  { id:"apr-tomatoes-mid-april", month:4, text:"set tomato plants in mid-April (Rowan County Extension, 2009)", crops:["tomato"], src:"R1", sure:"quoted" },
  { id:"apr-spray-fruit-trees", month:4, text:"fruit trees are sprayed every 10–14 days (Rowan County Extension, 2009)", groups:["tree-fruit"], src:"R1", sure:"quoted" },
  { id:"apr-kill-cover-crops", month:4, text:"kill winter cover crops mid to late April in the Piedmont", groups:["cover"], src:"N7", sure:"read", inPack:"crimson-clover.kill" },
  // May
  { id:"may-warm-season-by-may10", month:5, text:"plant warm-season vegetables by May 10", src:"R1", sure:"quoted" },
  { id:"may-keep-harvesting-cool", month:5, text:"keep harvesting cool-season crops", src:"R1", sure:"quoted" },
  { id:"may-peas-underway", month:5, text:"garden peas should be coming in", crops:["pea-bush","pea-vining"], src:"R1", sure:"quoted" },
  { id:"may-mulch", month:5, text:"mulch", src:"R1", sure:"quoted" },
  { id:"may-edamame-sweet-potato", month:5, months:[5,6], text:"edamame and sweet potatoes go in from mid-May to June", crops:["edamame","sweet-potato"], src:"N8", sure:"quoted", inPack:"edamame.win" },
  { id:"may-strawberry-harvest", month:5, text:"strawberry harvest begins, early May in the Piedmont", crops:["strawberry-matted","strawberry-annual"], src:"S1", sure:"read", inPack:"strawberry-matted.harvest" },
  // June
  { id:"jun-renovate-strawberries", month:6, text:"renovate strawberry beds", crops:["strawberry-matted"], src:"R1", sure:"quoted", inPack:"strawberry-matted.prune" },
  { id:"jun-plant-pumpkins", month:6, text:"plant pumpkins early in June", crops:["pumpkin"], src:"R1", sure:"quoted" },
  { id:"jun-mulch-tomatoes-beans", month:6, text:"mulch tomatoes and beans", crops:["tomato"].concat(BEANS), src:"R1", sure:"quoted" },
  { id:"jun-blossom-end-rot", month:6, text:"even watering and lime against blossom-end rot", src:"R1", sure:"quoted" },
  { id:"jun-spray-evening", month:6, text:"spray in the evening, to spare the bees", src:"R1", sure:"quoted" },
  { id:"jun-harvest-garlic-onions", month:6, text:"harvest garlic and onions", crops:["garlic","onion-bulb"], src:"ST", sure:"other-region" },
  { id:"jun-blueberry-harvest", month:6, months:[6,7], text:"blueberry harvest, mid-June through July", crops:["blueberry-rabbiteye"], src:"S6", sure:"read", inPack:"blueberry-rabbiteye.harvest" },
  // July
  { id:"jul-summer-peak", month:7, text:"summer vegetables peak around July 4", src:"R1", sure:"quoted" },
  { id:"jul-water-morning", month:7, text:"water early in the morning", src:"R1", sure:"quoted" },
  { id:"jul-drip", month:7, text:"use drip irrigation", src:"R1", sure:"quoted" },
  { id:"jul-fall-planting-starts", month:7, months:[7,8], text:"July and August are the main planting times for the fall garden", src:"HIL8001", sure:"quoted" },
  { id:"jul-rabbiteye-shoots", month:7, text:"rabbiteye blueberries: cut back over-vigorous shoots in late July", crops:["blueberry-rabbiteye"], src:"S5", sure:"read", inPack:"blueberry-rabbiteye.prune" },
  // August
  { id:"aug-main-fall-planting", month:8, text:"August is the main planting time for fall gardens", src:"N2", sure:"quoted" },
  { id:"aug-60-80-day-crops", month:8, text:"crops of 60–80 days go in around August 1 in the NC Piedmont", src:"N2", sure:"quoted",
    note:"research E opened the same chapter and reads the same (shorter crops by Sept 1)" },
  { id:"aug-fall-seed-deeper", month:8, text:"fall seed goes 1½–2 times deeper than in spring", src:"N2", sure:"quoted" },
  { id:"aug-fall-sidedress", month:8, text:"side-dress fall crops with nitrogen 3 and 6 weeks after planting", src:"N2", sure:"quoted", note:"also feed: fall-nitrogen (research E, read)" },
  { id:"aug-direct-seed-cole", month:8, text:"direct-seed turnips, broccoli, cabbage and cauliflower", crops:["turnip","broccoli","cabbage","cauliflower"], src:"R1", sure:"quoted" },
  { id:"aug-late-tomatoes", month:8, text:"plant late tomatoes, green beans and squash for fall", crops:["tomato","snap-bean-bush","snap-bean-pole","squash-summer"], src:"R1", sure:"quoted" },
  { id:"aug-feed-strawberries", month:8, text:"fertilize strawberries (10-10-10)", crops:["strawberry-matted"], src:"R1", sure:"quoted", inPack:"strawberry-matted.feed" },
  { id:"aug-insects", month:8, text:"expect heavy insect pressure", src:"R1", sure:"quoted" },
  { id:"aug-herbs-no-feed", month:8, text:"no fertilizer on herbs after early August", groups:["herb"], src:"N4", sure:"quoted", inPack:"general (herbs)" },
  { id:"aug-muscadine-harvest", month:8, months:[8,9,10], text:"muscadine harvest begins", crops:["muscadine"], src:"S1", sure:"read", inPack:"muscadine.harvest" },
  // September
  { id:"sep-quick-crops", month:9, text:"quick crops such as turnips and leafy greens can wait until about September 1", src:"N2", sure:"quoted" },
  { id:"sep-cover-crop-windows", month:9, text:"cover crops: crimson clover Aug 25 – Oct 1; rye and small grains Sep 15 – Oct 15", groups:["cover"], src:"N7", sure:"read", inPack:"crimson-clover.win" },
  { id:"sep-cover-crop-handbook", month:9, text:"fall cover crops between September 15 and October 20", src:"N2", sure:"quoted", inPack:"general (cover)" },
  { id:"sep-spinach-lettuce", month:9, text:"spinach and lettuce sown directly in September", crops:["spinach","lettuce-leaf","lettuce-head"], src:"N8", sure:"quoted" },
  { id:"sep-harvest-pumpkins", month:9, text:"harvest pumpkins and winter squash before frost", crops:["pumpkin","squash-winter"], src:"R1", sure:"quoted" },
  { id:"sep-plant-cover", month:9, text:"plant a cover crop such as wheat or clover", src:"R1", sure:"quoted", inPack:"general (cover)" },
  { id:"sep-plant-strawberries", month:9, months:[9,10], text:"annual-system strawberries: plant mid-September to early October", crops:["strawberry-annual"], src:"S4", sure:"read", inPack:"strawberry-annual.plantWhen" },
  // October
  { id:"oct-first-frost", month:10, text:"average first fall frost: the third week of October (Rowan County)", src:"R3", sure:"quoted" },
  { id:"oct-plant-garlic-onions", month:10, text:"plant garlic, spinach and onions now (Piedmont and coastal plain) for a spring harvest", crops:["garlic","spinach","onion-bulb"], src:"N9", sure:"quoted" },
  { id:"oct-season-extenders", month:10, text:"have season extenders ready by the end of October", src:"N9", sure:"quoted" },
  { id:"oct-frost-protection", month:10, text:"a few hours of frost protection can stretch the season 2 to 3 more weeks", src:"N9", sure:"quoted" },
  { id:"oct-garlic-mid", month:10, text:"plant garlic around mid-October", crops:["garlic"], src:"N8", sure:"quoted" },
  { id:"oct-green-tomatoes", month:10, text:"cover green tomatoes, or pick them to ripen indoors", crops:["tomato"], src:"N9", sure:"quoted" },
  { id:"oct-pumpkin-dip", month:10, text:"pumpkins: dip in a 10% bleach solution", crops:["pumpkin"], src:"N9", sure:"quoted" },
  { id:"oct-pecan-harvest", month:10, months:[10,11,12], text:"pecan harvest, October–December", crops:["pecan"], src:"S15", sure:"read", inPack:"pecan.harvest" },
  // November
  { id:"nov-clear-annual-herbs", month:11, text:"remove dead annual herbs after a hard frost", groups:["herb"], src:"N4", sure:"quoted" },
  { id:"nov-mulch-after-freeze", month:11, text:"add 3–6 in of mulch after the first hard freeze", src:"N4", sure:"quoted", inPack:"general (herbs)" },
  { id:"nov-rosemary-verbena", month:11, text:"cut rosemary and lemon verbena back and mulch them 4–5 in", crops:["rosemary","lemon-verbena"], src:"N4", sure:"quoted" },
  { id:"nov-plant-potted-blueberries", month:11, months:[11,12], text:"plant potted rabbiteye blueberries, November–December", crops:["blueberry-rabbiteye"], src:"S5", sure:"read", inPack:"blueberry-rabbiteye.plantWhen" },
  { id:"nov-plant-fruit-trees", month:11, months:[11,12], text:"plant fruit trees from late fall into early winter", groups:["tree-fruit"], src:"S15", sure:"read", inPack:"apple.plantWhen" },
  { id:"nov-cole-roots-mulch", month:11, text:"leave cole crops and root crops in the ground under mulch", src:"ST", sure:"other-region" },
];

// ── helpers (pure: packs and dates are arguments) ─────────────────────────────────────────────────────────────────────
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const pad = n => (n < 10 ? "0" : "") + n;
function doy(md) { const m = +md.slice(0, 2), d = +md.slice(3, 5); let n = 0; for (let i = 0; i < m - 1; i++) n += MDAYS[i]; return n + d - 1; }
function packList(packs) {
  if (!packs) return [];
  const list = Array.isArray(packs) ? packs : Object.keys(packs).map(k => packs[k]);
  return list.filter(p => p && Array.isArray(p.crops));
}
function findCrop(id, packs) {
  const list = packList(packs);
  for (let i = 0; i < list.length; i++) {
    const p = list[i], c = p.crops.filter(x => x.id === id)[0];
    if (c) return { crop: c, pack: p };
  }
  return null;
}
// a season crop only (a vegetable or herb of the cool or warm season): fruit, perennials and cover crops never count as
// "fall crops", even when they have a fall planting window
function hasSeason(crop, pack, season) {
  if (crop.cool === null || crop.cool === undefined || crop.kind === "perennial" || crop.life === "perennial" || crop.group === "cover") return false;
  const wins = typeof pack.windows === "function" && crop.ncs ? pack.windows(crop) : (crop.win || crop.plantWhen || []);
  return wins.some(w => w.season === season);
}
// every crop id an entry is about: its crops, plus every crop in the packs of its families / groups / season
function hostsOf(e, packs) {
  const out = new Set(e.crops || []);
  if (e.families || e.groups || e.season) {
    packList(packs).forEach(p => p.crops.forEach(c => {
      if (e.families && e.families.indexOf(c.family) >= 0) out.add(c.id);
      if (e.groups && (e.groups.indexOf(c.group) >= 0 || e.groups.indexOf(c.kind) >= 0)) out.add(c.id);
      if (e.season && hasSeason(c, p, e.season)) out.add(c.id);
    }));
  }
  return Array.from(out);
}
const isGeneral = e => !e.crops && !e.families && !e.groups && !e.season;
function hit(e, ids, packs) { return hostsOf(e, packs).filter(id => ids.indexOf(id) >= 0); }
function monthsOf(when) { return (when && when.months) || []; }
// days from "MM-DD" t until the entry's time starts (0 = already on); null if it has no time
function daysUntil(when, t) {
  if (!when) return null;
  if (when.from && when.to) {
    const a = doy(when.from), b = doy(when.to);
    const on = a <= b ? (t >= a && t <= b) : (t >= a || t <= b);
    return on ? 0 : (a - t + 365) % 365;
  }
  const ms = monthsOf(when); if (!ms.length) return null;
  const m = +String(t.md).slice(0, 2);
  if (ms.indexOf(m) >= 0) return 0;
  return Math.min.apply(null, ms.map(x => (doy(pad(x) + "-01") - t.d + 365) % 365));
}
function phaseAt(e, month) {
  const ps = e.phases || []; for (let i = 0; i < ps.length; i++) if (ps[i].months.indexOf(month) >= 0) return ps[i];
  return null;
}

// watchList: what to watch for now and in the next 30 days on these crops, soonest first.
// opts.general true also returns entries with no named host crop (Japanese beetle).
function watchList(cropIds, md, packs, opts) {
  const ids = cropIds || [], t = { md: md, d: doy(md) }, out = [];
  WATCH.forEach(e => {
    let crops = [];
    if (e.general) { if (!(opts && opts.general)) return; }
    else { crops = hit(e, ids, packs); if (!crops.length) return; }
    const n = daysUntil(e.when, t);
    if (n === null || n > 30) return;
    const startMonth = n === 0 ? +md.slice(0, 2) : monthOfDoy((t.d + n) % 365);
    const ph = phaseAt(e, startMonth);
    out.push({ id: e.id, name: e.name, kind: e.kind, status: n === 0 ? "now" : "soon", inDays: n, crops: crops,
      when: e.when, phase: ph ? ph.text : null, look: e.look, act: e.act, src: e.src, sure: e.sure,
      note: e.note || null, conflict: e.conflict || null });
  });
  return out.sort((a, b) => a.inDays - b.inDays || (a.name < b.name ? -1 : 1));
}
function monthOfDoy(d) { let n = 0; for (let i = 0; i < 12; i++) { n += MDAYS[i]; if (d < n) return i + 1; } return 12; }

// thisMonth: the month's tasks for these crops plus the general ones, as one list:
//   task (research B §6) · feed (this file, with months) · fruit (this file) · watch (pests on in that month) ·
//   pack-prune / pack-feed / pack-harvest (the crop's own pack values whose months include this one, unchanged; `pack`
//   names which pack's SOURCES table its src belongs to). opts.general false leaves out the general items.
function thisMonth(month, cropIds, packs, opts) {
  const ids = cropIds || [], gen = !(opts && opts.general === false), out = [];
  const take = (type, e, months) => {
    if (months.indexOf(month) < 0) return;
    const general = isGeneral(e) || e.general;
    const crops = general ? [] : hit(e, ids, packs);
    if (general ? !gen : !crops.length) return;
    out.push({ type: type, id: e.id, text: e.text || e.name, crops: crops, src: e.src, sure: e.sure, pack: "nc-central-care",
      note: e.note || null, inPack: e.inPack || null, conflict: e.conflict || null, when: e.when || null });
  };
  MONTHS.forEach(e => take("task", e, e.months || [e.month]));
  FEED.forEach(e => take("feed", e, monthsOf(e.when)));
  FRUIT.forEach(e => take("fruit", e, e.months || []));
  WATER.forEach(e => take("water", e, e.months || []));
  WATCH.forEach(e => take("watch", e, monthsOf(e.when)));
  ids.forEach(id => {
    const f = findCrop(id, packs); if (!f) return;
    ["prune", "feed", "harvest"].forEach(k => {
      const v = f.crop[k]; const ms = v && v.v && v.v.months;
      if (ms && ms.indexOf(month) >= 0) out.push({ type: "pack-" + k, id: id + "." + k, text: v.v.text, crops: [id], src: v.src, sure: v.sure, pack: f.pack.id,
        note: v.note || null, conflict: v.conflict || null, value: v });
    });
  });
  return out;
}

// careFor: one crop's care. The pack's own prune / feed / harvest / plantWhen come back unchanged (the same values),
// with this file's items for that crop beside them. Returns null for an id in neither pack.
function careFor(cropId, packs) {
  const f = findCrop(cropId, packs); if (!f) return null;
  const c = f.crop, ids = [cropId], mine = list => list.filter(e => !isGeneral(e) && !e.general && hit(e, ids, packs).length);
  return {
    id: c.id, name: c.name, pack: f.pack.id,
    fromPack: { prune: c.prune || null, feed: c.feed || null, harvest: c.harvest || null, plantWhen: c.plantWhen || null },
    watch: mine(WATCH), unknown: mine(UNKNOWN), feed: mine(FEED), water: mine(WATER), fruit: mine(FRUIT), tasks: mine(MONTHS)
  };
}

const LISTS = { watch: WATCH, unknown: UNKNOWN, feed: FEED, water: WATER, fruit: FRUIT, months: MONTHS };
function byId(id) {
  const ks = Object.keys(LISTS);
  for (let i = 0; i < ks.length; i++) { const e = LISTS[ks[i]].filter(x => x.id === id)[0]; if (e) return e; }
  return null;
}

const CARE = {
  id: "nc-central",
  name: "Central North Carolina — garden care and pest calendar",
  region: "North Carolina, central (Piedmont)",
  built: "2026-12-01",
  sures: SURES, kinds: KINDS, phrases: PHRASES, sources: SOURCES,
  watch: WATCH, unknown: UNKNOWN, feed: FEED, water: WATER, fruit: FRUIT, months: MONTHS,
  watchList, thisMonth, careFor, byId, hostsOf
};
if (typeof window !== "undefined") { window.HA_GARDEN_CARE = window.HA_GARDEN_CARE || {}; window.HA_GARDEN_CARE["nc-central"] = CARE; }
if (typeof module !== "undefined" && module.exports) module.exports = CARE;
})();
// GARDENCARE_NC_CENTRAL_END
