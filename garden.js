// GARDENPAGE_START — 🌱 Mom's Day ▸ 🌱 Garden (and Dad's Day ▸ 🌱 Garden on his own link). Plan steps 1 and 2 of
// PLAN_garden_2026-12-01.md (§4.1–§4.6, §4.12–§4.14). Her words 2026-12-01: "making sure the seeds are started and when they need
// to be started is going to be the most important thing, since we are in December … the greenhouses, if they're heated versus
// unheated, matters as well"; the dates "preloaded, but if a person would like to change those dates, they could. And then those
// dates would stay in theirs … for the years to come"; "each person can updates a change of dates for their own apps"; "your picks
// are great" (its own tab, NC State's dates word for word with a "play it safe" switch, Mom and Dad only); and, about what a family
// owns, "but remember other people have the other things" — every setup is offered and works, nothing defaults to any one family's.
//
// THE PAGE, three sections (no "coming soon" tabs for later steps):
//   This week   🌱 Growing now first (GARDENSTEPS 2026-12-01, below), then what to do now for the crops the family picked, from
//               gardenstart.thisWeek (greenhouse, frame and cover rows come in through moreRows from gardengh.ghRows): ⏰ last call ·
//               ✅ do now · 🔜 coming up · 🕰 still time for a later planting · 🌧 missed, kindly, with the next chance — only a window
//               that closed AFTER the crop was picked (the pick's ts); one that had already closed is no miss. Each line: ✓ Started
//               (or ✓ Planted) and 💤 Not this week. A window NC State gives across New Year (bulb-onion seed, Aug 1 – Mar 31) comes
//               from the engine as two halves; the line and the card show it once, whole (GARDENSTEPS B).
//   Growing now GARDENSTEPS 2026-12-01 (plan step 3; her words: when she marks something started, the later steps follow HER real
//               date): one line per planting with its NEXT step from gardenflow.js (what, the dates, how sure, the plain note),
//               most urgent first, steps more than a week off folded; a button marks that step done on a chosen day (default
//               today) and everything after it re-plans from that day. Tapping the crop opens the planting's whole chain: every
//               step with its dates, badge and note, done ticks with ↩ Undo, late()'s kind sentence, "we don't have a number for
//               this" where a figure is missing (never a guess), and the one home for 🏁 Finished, ＋ another batch and 🗑 Remove.
//   Crops       NC State's 56, then "More crops" (the extra pack, loaded only when opened or when one of them is picked). Tick =
//               picked; spring / fall / both. A crop's card puts every way to start it side by side (💡 indoors · 🌱 seed in the
//               ground · 🪴 plant out · 🏠 greenhouse · frames and covers) for what the family has, or every way at once.
//               ✏️ Your own crops (GARDENOWN 2026-12-02, below): ＋ Add my own crop — a kind of a crop that's here (it starts as
//               that crop's card and follows it for anything not changed; it sits under it: "Tomatoes ▸ Cherokee Purple") or
//               something new (blank; only a name needed; in "🌱 My own"). Its card sets the name, mark, which crop it is a kind of,
//               each planting window, weeks from seed to planting out, days to harvest, spacing, seed life and a note; what she
//               typed says ✏️ yours, the rest keeps its source. It is picked, reminded, ✓ Started and packeted like any crop.
//   🫘 Seeds    GARDENSEEDS 2026-12-02 (below): 🛒 Need to buy (picked crops with no usable packet, soonest first, sent to the
//               ONE Shopping List as 🌱 Garden lines) and the seed catalog (packets by crop, where they are kept, seed life by
//               the kind of place, the sprout test). A crop's card only shows "Seeds: N packets", which jumps here.
//               📷 From a photo (GARDENSEEDPHOTOHOOK 2026-12-03, gardenseedphoto.js): the family's Claude key reads a packet photo
//               into lines to check; each saved line is one ordinary packet. 🧾 From a receipt: the same reader pointed at seeds —
//               the seed lines become packet lines, the rest is left alone. A seed line on a 💰 Money receipt has
//               "→ 🫘 Add to my seeds", the same check for that one line. Loaded only when one of those is tapped.
//   🥕 Harvest  GARDENHARVESTPAGE 2026-12-03 (plan step 8, below): log a picking in two taps (the crop, then Save), → Pantry on
//               her tap, and this year so far with "about $__ of food" from the family's own prices (gardenharvest.js draws it).
//               A 🌱 Growing now line gets "🥕 Picked some", which opens Harvest with that crop chosen.
//   ⚙ My garden ZIP (a plain box for now), the six frost and freeze dates (changeable), play it safe, and what the family has.
//               🧺 Spaces (GARDENSPACESPAGE 2026-12-02, plan step 5, below): the family's beds, rows, pots and other spots, and on a
//               planting's own page "📍 Where it grows" with about how many plants fit (gardenspaces.js draws both).
//               🗺 Open the map (GARDENMAPPAGE 2026-12-03, plan step 9, below): a full-page yard and bed map, gardenmap.js.
//   🌦 Weather  GARDENWXHOOK 2026-12-03 (plan step 4, below): Mom saves where the garden is (⚙ My garden, gardenwxpage.js's
//               placeHTML); This week then opens with one short weather line (tonight's low and the frost call) and folds the
//               rest under it: frost tonight, inside the greenhouse / frame / cover, soil warm enough, best days for jobs.
//   ❄️ NOW      GARDENFROSTNOW 2026-12-03 (plan §1 "🔴 NOW on Home Base": frost tonight; her "do all of them" 2026-12-03): when a
//               frost is forecast tonight and a crop of theirs out in the open is at risk, the first of the garden's NOW lines
//               on Home Base says so and opens This week. Mom's own device only; the weather files load only past its gate.
//
// DATA — this file is the only reader and the only writer of garden/; index.html never reads it. Nothing is read until the page
// or the 🔴 NOW line asks; the NOW line reads garden/picks first and goes no further for a family with no picks.
//   garden/place                {zip?, lat?, lon? (2 decimals, about a mile: GARDENWXHOOK), pack:"nc-central", frost:{…only the
//                               changed fields, "MM-DD"}, safeMode?, has:{shelf, mat, gh:"unheated"|"35"|"45"|"60", glazing, cover,
//                               frame, tunnel, wow, jugs}, ts}                                                    (Mom)
//   garden/picks/<cropId>       {on:true, spring?, fall?, ts}   — no season flag = every season                      (Mom)
//   garden/dates/<cropId>/<key> {from:"MM-DD", to:"MM-DD", by, ts} — a family's own dates: month-day, so they repeat
//                               every year; ↩ Put back removes that one record. A greenhouse row's key carries the house
//                               level ("gh-spring-kept60"), because a heated house's date is not an unheated one's.       (Mom)
//   garden/plantings/<pid>      {crop, year, season, how:<place>, key:<row key>, did:{sown|out|harden:"YYYY-MM-DD"}, ts} —
//                               ✓ Started; the line leaves This week for that window. ↩ Undo removes it; so does 🗑 Remove in
//                               the chain (its ↩ Undo puts the same record back). ＋ another batch writes a new one.  (Mom or Dad)
//   garden/plantings/<pid>/did/<step>  "YYYY-MM-DD" — one field: a step marked done (up · potted · harden · out · thinned ·
//                               first · done = finished). ↩ Undo removes that one field. Never written for a planting that
//                               isn't there.                                                                     (Mom or Dad)
//   garden/snooze/<cropId>/<key> "YYYY-MM-DD" = the day the line comes back (7 days on). ↩ Undo removes it.    (Mom or Dad)
//   garden/seeds/<id>           {crop, name?, variety, year, left, place, from?, note?, test?{day,n}, ts} — one packet; crop is a
//                               crop id, or "other" with name for anything not in the lists. ✏️ and 🗑 write the whole record
//                               (🗑's ↩ Undo puts it back); left and test are also written alone, one field.  (Mom or Dad)
//   garden/seedplaces/<id>      {name, kind:"freezer"|"fridge"|"room"|"warm"} — a place the family named once.  (Mom or Dad)
//   garden/seedneed/<cropId>    {gr, ts} — that crop's line went to the Shopping List (gr = the list line's id). (Mom or Dad)
//   The Shopping List line itself is written by the Shopping List's own grCreate (kitchen/grocery), never by this file.
//   garden/mycrops/<my-…>       {name, mark?, base?, ts, + only the fields she changed} — her own crop (GARDENOWN). ＋ Add and
//                               🗑 Remove write the record (↩ Undo puts it back); everything else is one field per edit.
//                               One that has plantings or packets is hidden (field hid), never removed.            (Mom or Dad)
//   garden/spaces/<s-…>         {name, kind, w?, l? | sqft?, count?, sun?, mulch?, water?, raised?, order, ts, hid?} — one space
//                               (GARDENSPACESPAGE). Add, ✏️, ▲▼ and 🗑 write the whole record; one a planting uses is put away
//                               (hid), never removed. ↩ Undo puts the record back.                               (Mom or Dad)
//   garden/plantings/<pid>/space "<s-…>" — one field: the planting's space; null clears it.                       (Mom or Dad)
//   🗺 the map (GARDENMAPPAGE): a space's place rides in its own record (x, y whole feet, turn:true), one whole record a move ·
//   garden/plantings/<pid>/cells {x, y, w, h} — one field: its squares in its bed (null = off the grid)       (Mom or Dad)
//   garden/perms/<pm-…>         {crop, variety?, space, x?, y?, planted:"YYYY", note?, gone?:"YYYY"} — a perennial or tree,
//                               drawn every year from planted until gone. 🗑 → gone (or removed if planted this year). (Mom or Dad)
//   garden/marks/<mk-…>         {kind, x, y, w?, l?, name?, ts} — a tree, walnut, spigot, shade, house or fence on the yard. (Mom or Dad)
//   garden/log/<l-…>            {t:"weed", space, iso, by:"mom"|"dad", mins?} — ✓ Weeded (GARDENWORKHOOK): one record, with
//                               the optional "took me __ min" on it; ↩ Undo removes it. Only "weed" in this step.     (Mom or Dad)
//   garden/harvest/<h-…>        {crop, planting?, qty, unit, iso, by, ts, pantry?} — one picking (GARDENHARVESTPAGE). Log and ✏️
//                               write the whole record; 🗑 Remove takes it away and ↩ Undo puts it back.             (Mom or Dad)
//   garden/harvest/<h-…>/pantry "YYYY-MM-DD" — one field, once, only after the Kitchen's own panAdd took the line.  (Mom or Dad)
//   garden/money/prices/<cropId> {p, unit} — the family's own price; nothing preloaded or looked up.              (Mom or Dad)
//   garden/money/receipts/<r-…> {store, iso, total?, tax?, discount?, lines:[{t, p, cat, space?, crop?, tax?, disc?}], photoCount, ts}
//                               — one garden receipt (GARDENMONEYHOOK). Save, ✏️ Change and 🗑 Remove write the whole record; ↩ Undo
//                               puts the old one back.                                                             (Mom or Dad)
//   garden/money/budget/<yyyy>  {total?, cats:{<kind>:n}} — that year's garden budget; every box empty clears it.      (Mom only)
//   gardenPhotos/<r-…>          [picture…] — a receipt's photos, only when she ticks "Keep the photos"; read only when that receipt
//                               is opened. Outside garden/, so it has its own small door, putPhoto() (GD_PHOTO).    (Mom or Dad)
//   The pantry item itself is written by the Kitchen's own panAdd (kitchen/pantry), only on the → Pantry tap, never in a dry run.
//   garden/jobs/<jid>           {k, t, to, day, by, ts, + the line's facts, ev?, mk?} — a job sent from This week (GARDENJOBSHOOK). In
//                               GD_OK, but written by gardenjobs.js's own door with its copy (momday|dadday/<day>/todos/gd<jid>,
//                               gardenJobs/<kid>/<jid> — Mom only — or ONE plain calendar/events record) in one update.  (Mom or Dad)
// One write door, put(path, value): one record per call, only the paths in GD_OK, Mom-only paths (place, picks, dates) only for
// Mom, and only when db && !_dryRun() (?dryrun=1 writes nothing). Every reminder, every date and every count is worked out each
// time, never stored. The built-in files are never changed.
//
// FILES it loads itself, on demand (cache-busted on GitHub Pages like every lazy file): gardenpack_nc_central.js (NC State's 56),
// gardenstart.js (the date engine), gardengh.js (greenhouse and covers), gardenpack_nc_central_extra.js only when "More crops"
// is opened or a picked crop is one of them, gardenflow.js (what comes next) only when the family has a planting, and
// gardencare_nc_central.js (the upkeep on a crop card, GARDENUPKEEP) only when a crop card is drawn, and gardenspaces.js
// (GARDENSPACESPAGE) only when ⚙ My garden or a planting's own page is drawn, and gardenwxpage.js (the weather on the page,
// GARDENWXHOOK) only when 📅 This week or ⚙ My garden is drawn for Mom or Dad, with gardenwx.js (the weather rules) only on
// This week once a spot is saved — and both for the 🔴 NOW line only past GARDENFROSTNOW's gate (Mom's own device, a spot, a
// crop out in the open, the family's frost season; never wake(), never a dry run), and gardenwork.js + gardenworkpage.js (Work and weeds, GARDENWORKHOOK) only when 📅 This week
// or ⚙ My garden is drawn for Mom or Dad and a space that is not put away has a planting, and gardenharvest.js (GARDENHARVESTPAGE)
// only when 🥕 Harvest is drawn, and gardenmoney.js (GARDENMONEYHOOK) only when 💰 Money is drawn or the Budget ▸ Overview card asks, and gardenmap.js (GARDENMAPPAGE) only when 🗺 Open the map is tapped, and gardenjobs.js (GARDENJOBSHOOK) only when 📅 This week is drawn with picks for Mom or Dad, and gardenseedphoto.js (GARDENSEEDPHOTOHOOK) only once 📷 or 🧾 is tapped on 🫘 Seeds — never for the 🔴 NOW line, never on a kid's device. The extra pack has no windows() of its own: xWins() below turns its dated and "like"
// windows into the engine's shape (keeping their own sureness — never NC State's); a window with only months or words makes no
// reminder and is shown as words on the card.
//
// Words (her rule: plain, for someone who has never gardened): "plant out", "seed in the ground", "sprout"; plain() rewrites the
// data's "transplant", "direct sow" and "germinate". Worked-out and best-guess dates say "about". No family's names or places.
(function(){
"use strict";
const NODES=["place","picks","dates","plantings","snooze"];
const GD_OK=/^garden\/(place|mapbg|picks\/[a-z0-9-]+|dates\/[a-z0-9-]+\/[a-z0-9-]+|plantings\/[A-Za-z0-9_-]+|plantings\/[A-Za-z0-9_-]+\/did\/(up|potted|harden|out|thinned|first|done)|snooze\/[a-z0-9-]+\/[a-z0-9-]+|seeds\/[A-Za-z0-9_-]+|seeds\/[A-Za-z0-9_-]+\/(left|test)|seedplaces\/[A-Za-z0-9_-]+|seedneed\/[a-z0-9-]+|mycrops\/my-[a-z0-9]+|mycrops\/my-[a-z0-9]+\/(name|mark|base|weeks|days|daysfrom|space|life|note|hid|win-(indoors|seed|plant|gh)-(spring|fall))|steps\/[a-z0-9-]+\/ms-[a-z0-9]+|stepoff\/[a-z0-9-]+\/[a-z0-9-]+|stepwhen\/[a-z0-9-]+\/[a-z0-9-]+|plantings\/[A-Za-z0-9_-]+\/own\/[a-z0-9-]+|stepdone\/[a-z0-9-]+\/[a-z0-9-]+\/\d{4}|spaces\/s-[a-z0-9]{4,24}|plantings\/[A-Za-z0-9_-]+\/space|log\/l-[a-z0-9]{4,24}|harvest\/h-[a-z0-9]{4,24}|harvest\/h-[a-z0-9]{4,24}\/pantry|money\/prices\/[a-z0-9-]+|money\/receipts\/r-[a-z0-9]{4,24}|money\/budget\/\d{4}|plantings\/[A-Za-z0-9_-]+\/cells|perms\/pm-[a-z0-9]{4,24}|marks\/mk-[a-z0-9]{4,24}|jobs\/[A-Za-z0-9_-]{4,40}(\/mk)?)$/;
const SEEDN=["seeds","seedplaces","seedneed"];   // GARDENSEEDS: read only when the page is open (never for the NOW line)
const MY_RE=/^my-[a-z0-9]{4,24}$/;   // GARDENOWN: her own crops' ids — never a pack id (no pack id starts "my-"; a test pins it)
const GD_MOM=/^garden\/(place|picks|dates|money\/budget)(\/|$)/;   // setting up the plan is Mom's (and 💰 the garden budget, GARDENMONEYHOOK); ✓ Started and 💤 are Mom's or Dad's
const FILES={
  pack:{f:"gardenpack_nc_central.js",ok:()=>!!pk("nc-central")},
  eng:{f:"gardenstart.js",ok:()=>!!window.HA_GARDEN_START},
  gh:{f:"gardengh.js",ok:()=>!!window.HA_GARDEN_GH},
  extra:{f:"gardenpack_nc_central_extra.js",ok:()=>!!pk("nc-central-extra")},
  flow:{f:"gardenflow.js",ok:()=>!!window.HA_GARDEN_FLOW},
  care:{f:"gardencare_nc_central.js",ok:()=>{try{return !!(window.HA_GARDEN_CARE||{})["nc-central"];}catch(e){return false;}}},   // GARDENUPKEEP: only when a card is drawn
  spaces:{f:"gardenspaces.js",ok:()=>!!window.HA_GARDEN_SPACES},   // GARDENSPACESPAGE: only for ⚙ My garden and a planting's page
  wxpage:{f:"gardenwxpage.js",ok:()=>!!window.HA_GARDEN_WXPAGE},   // GARDENWXHOOK: only for This week and ⚙ My garden (never wake()),
  wx:{f:"gardenwx.js",ok:()=>!!window.HA_GARDEN_WX},   // and only once a spot is saved; for the NOW line only past GARDENFROSTNOW's gate
  work:{f:"gardenwork.js",ok:()=>!!window.HA_GARDEN_WORK},   // GARDENWORKHOOK: only for This week and ⚙ My garden, and only
  workpage:{f:"gardenworkpage.js",ok:()=>!!window.HA_GARDEN_WORKPAGE},   // when a space has a planting (never wake())
  harvest:{f:"gardenharvest.js",ok:()=>!!window.HA_GARDEN_HARVEST},   // GARDENHARVESTPAGE: only when 🥕 Harvest is drawn (never wake())
  money:{f:"gardenmoney.js",ok:()=>!!window.HA_GARDEN_MONEY},   // GARDENMONEYHOOK: only for 💰 Money and the Budget ▸ Overview card (never wake())
  map:{f:"gardenmap.js",ok:()=>!!window.HA_GARDEN_MAP},   // GARDENMAPPAGE: only once 🗺 Open the map is tapped (never wake())
  jobs:{f:"gardenjobs.js",ok:()=>!!window.HA_GARDEN_JOBS},   // GARDENJOBSHOOK: only for 📅 This week with picks, Mom or Dad (never wake())
  seedphoto:{f:"gardenseedphoto.js",ok:()=>!!window.HA_GARDEN_SEEDPHOTO},   // GARDENSEEDPHOTO: only once 📷 / 🧾 is tapped on 🫘 Seeds (never wake())
  mapphoto:{f:"gardenmapphoto.js",ok:()=>!!window.HA_GARDEN_MAPPHOTO}   // GARDENMAPPHOTOHOOK: only once 🖼 is tapped, or the map opens with a kept picture (never wake())
};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PLACES=[["indoors","💡","Start indoors under lights"],["seed","🌱","Seed in the ground"],["plant","🪴","Plant out"],["gh","🏠","Greenhouse"],
  ["frame","🧊","Cold frame"],["cover","⛺","Row cover or low tunnel outside"],["wow","💧","Wall-o-Water"],["jugs","🥛","Milk-jug sowing"]];
const FROST=[["lastFreeze","Last freeze in spring","Half of years have no 32°F night after this day."],
  ["lastFrost","Last frost in spring","Half of years have no light frost (36°F) after this day."],
  ["frostFree","Frost-free day","After this, a frost is unlikely."],
  ["safe","Safe for tender plants","Play it safe holds tomatoes, peppers, squash and other tender plants until this day."],
  ["firstFrost","First frost in fall","Half of years have a light frost (36°F) by this day."],
  ["firstFreeze","First freeze in fall","Half of years have a 32°F night by this day."]];
const GH_LV=[["none","No greenhouse"],["unheated","Unheated (or a hoop house)"],["35","Heated, kept just above freezing (35–40°F)"],["45","Heated, kept cool (45–50°F)"],["60","Heated, kept warm (60–65°F nights)"]];
const GLAZE=[["","Not sure"],["poly1","One layer of plastic"],["poly2","Two layers of plastic"],["pc","Twin-wall polycarbonate"],["glass","Glass"]];
const INCOVER=[["none","None"],["ag19","Light"],["ag30","Medium"],["ag50","Heavy"]];
const TICKS=[["shelf","💡","A light shelf indoors (grow lights)"],["mat","🔥","A heat mat for sprouting seed"],["frame","🧊","A cold frame"],
  ["tunnel","⛺","A low tunnel or row cover outside"],["wow","💧","Wall-o-Water (water-filled sleeves around a plant)"],["jugs","🥛","Milk-jug sowing outside (winter sowing)"]];
// "show every way": every greenhouse level side by side (unheated with and without a row cover inside)
const EVERY=[{gh:"unheated",cover:"none"},{gh:"unheated",cover:"ag30"},{gh:"35"},{gh:"45"},{gh:"60"}];
const GROUPS=[["vegetable","🥬 Vegetables"],["herb","🌿 Herbs"],["perennial-veg","🌱 Perennial vegetables"],["small-fruit","🍓 Berries"],["vine","🍇 Vines"],
  ["tree-fruit","🍑 Fruit trees"],["nut","🌰 Nuts"],["flower","🌼 Edible flowers"],["cover","🟫 Cover crops"]];

let gd={place:null,picks:{},dates:{},plantings:{},snooze:{},seeds:{},seedplaces:{},seedneed:{},mycrops:{},steps:{},stepoff:{},stepwhen:{},stepdone:{},spaces:{},log:{},harvest:{},money:{},perms:{},marks:{}};
const seen={}, listening={}, fst={};
let root=null, ah="", role="mom", sec="week", card=null, cardFrom="crops", every=false, q0="", more=false;
let startAt=null, edit=null, undo=null, msg="", nowAsked=false, nowLast="", xvCache=null, chain=null, chainFrom="week", stepAt=null;
let seedForm=null, seedTest=null, placeForm=null, shopAsk=null;   // GARDENSEEDS: what is open on the Seeds tab
let ownForm=null, ownEdit=false, ownWin=null, myVer=0, myCache=null;   // GARDENOWN: the add form, the details form, the window being set
const lineMap={};

function pk(id){try{return (window.HA_GARDEN_PACKS||{})[id]||null;}catch(e){return null;}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function q(s){return esc("'"+String(s).replace(/\\/g,"\\\\").replace(/'/g,"\\'")+"'");}   // a value inside onclick="…(…)"
function today(){try{if(typeof _todayStr==="function")return _todayStr();}catch(e){}return new Date().toISOString().slice(0,10);}
function isIso(s){return /^\d{4}-\d\d-\d\d$/.test(String(s||""));}
function isMd(s){return /^\d\d-\d\d$/.test(String(s||""));}
function addDays(iso,n){const p=iso.split("-");const d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n,12));return d.toISOString().slice(0,10);}
function fmtIso(iso){return isIso(iso)?MON[+iso.slice(5,7)-1]+" "+(+iso.slice(8)):"";}
function fmtMd(md){return isMd(md)?MON[+md.slice(0,2)-1]+" "+(+md.slice(3)):"";}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function dry(){try{return typeof _dryRun==="function"&&!!_dryRun();}catch(e){return false;}}
function live(){return typeof db!=="undefined"&&!!db&&!dry();}
function toast(m){try{if(typeof gwShowToast==="function")gwShowToast(m);}catch(e){}}
function momOk(){try{return typeof momHere==="function"&&!!momHere();}catch(e){return false;}}
function dadOk(){try{return typeof _kioskD==="function"&&!!_kioskD();}catch(e){return false;}}
function isMom(){return role==="mom"&&momOk();}
function rid(){return "p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
// her rule: plain words for someone who has never gardened
function plain(t){
  return String(t==null?"":t)
    .replace(/\btransplant(?:ed)? out\b/gi,"plant out").replace(/\btransplanting\b/gi,"moving young plants").replace(/\btransplanted\b/gi,"moved")
    .replace(/\btransplants\b/gi,"young plants").replace(/\btransplant\b/gi,"young plant")
    .replace(/\bdirect[- ]sow(n|ing)?\b/gi,(m,x)=>"sow"+(x||"")+" in the ground").replace(/\bdirect[- ]seed(ed|ing)?\b/gi,(m,x)=>"seed"+(x||"")+" in the ground")
    .replace(/\bgerminat(ion|ing|es|ed|e)\b/gi,(m,x)=>({ion:"sprouting",ing:"sprouting",es:"sprouts",ed:"sprouted",e:"sprout"})[x.toLowerCase()]);
}

// ── the one write door ──
function put(path,val){
  if(typeof path!=="string"||!GD_OK.test(path)){try{console.warn("garden: refused a write outside its own records",path);}catch(e){}return false;}
  if(GD_MOM.test(path)&&!isMom()){try{console.warn("garden: that one is Mom's",path);}catch(e){}return false;}
  if(val===true?!/^garden\/stepoff\//.test(path):val!==null&&typeof val!=="string"&&(typeof val!=="object"||Array.isArray(val)))return false;   // true: only a switched-off step
  const a=path.split("/");
  if(a[1]==="plantings"&&a.length===5&&!((gd.plantings||{})[a[2]]))return false;   // a step's field only on a planting that is there
  if((a[1]==="plantings"&&a[3]==="own")||STEPN.indexOf(a[1])>=0){if(!stepPutOk(a,val))return false;}   // GARDENOWNSTEPS: Mom or Dad, a sane value
  if(SEEDN.indexOf(a[1])>=0&&!seedPutOk(a,val))return false;   // GARDENSEEDS: Mom or Dad only, and only a sane value
  if(a[1]==="mycrops"){if(!myPutOk(a,val))return false;myVer++;}   // GARDENOWN: Mom or Dad only, and only a sane value
  if(a[1]==="spaces"||(a[1]==="plantings"&&a[3]==="space")){if(!spcPutOk(a,val))return false;}   // GARDENSPACESPAGE: Mom or Dad, a sane value
  if((a[1]==="plantings"&&a[3]==="cells")||a[1]==="perms"||a[1]==="marks"){if(!mapPutOk(a,val))return false;}   // GARDENMAPPAGE: Mom or Dad, gardenmap.js's check
  if(a[1]==="log"&&!wkPutOk(a,val))return false;   // GARDENWORKHOOK: only a ✓ Weeded record, Mom or Dad
  if(a[1]==="harvest"&&!hvPutOk(a,val))return false;   // GARDENHARVESTPAGE: Mom or Dad, a sane picking
  if(a[1]==="money"&&!(a[2]==="prices"?hvPutOk(a,val):moneyPutOk(a,val)))return false;
  if(a[1]==="jobs"&&!jbPutOk(path,val))return false;   // GARDENJOBSHOOK: gardenjobs.js's own check (it sends a job and its copy in one update itself)   // money/prices → 🥕 Harvest's check; money/receipts + money/budget → 💰 Money's (GARDENMONEYHOOK)
  if(a[1]==="mapbg"&&!mphPutOk(a,val))return false;   // GARDENMAPPHOTOHOOK: Mom or Dad, gardenmapphoto.js's check
  if(a.length===2)gd[a[1]]=val===null?null:clone(val);   // GARDENPUT2 (the hub 2026-12-03): a two-part path is its own node (garden/place → gd.place; never another node into place)
  else{let c=gd[a[1]];if(!c||typeof c!=="object")c=gd[a[1]]={};for(let i=2;i<a.length-1;i++){if(!c[a[i]]||typeof c[a[i]]!=="object")c[a[i]]={};c=c[a[i]];}
    const k=a[a.length-1];if(val===null)delete c[k];else c[k]=clone(val);}   // this device sees it now; the listener confirms
  if(live()){const r=db.ref(path);if(val===null)r.remove();else r.set(val);}
  return true;
}

// ── reading: only after the page or the NOW line asks ──
function listen(k){
  if(listening[k])return;listening[k]=true;
  if(typeof db==="undefined"||!db){seen[k]=true;return;}
  try{db.ref("garden/"+k).on("value",s=>{const v=s.val();gd[k]=(v&&typeof v==="object")?v:(k==="place"?null:{});seen[k]=true;changed();});}catch(e){seen[k]=true;}
}
function allSeen(){return NODES.every(k=>seen[k])&&(!ownPickedRaw()||!!seen.mycrops);}
// GARDENOWN: a picked own crop counts only while its record is there and not hidden; hasPicks is any tick at all (it only gates reading)
function picked(id){const p=(gd.picks||{})[id];if(!(p&&p.on))return false;if(!MY_RE.test(id))return true;const r=myRec(id);return !!(r&&!r.hid);}
function hasPicks(){const P=gd.picks||{};return Object.keys(P).some(id=>!!(P[id]&&P[id].on));}
function ownPickedRaw(){const P=gd.picks||{};return Object.keys(P).some(id=>MY_RE.test(id)&&!!(P[id]&&P[id].on));}
function livePicks(){const P=gd.picks||{},o={};Object.keys(P).forEach(id=>{if(picked(id))o[id]=P[id];});return o;}
function need(k){
  const F=FILES[k];if(F.ok()){fst[k]="ok";return;}
  if(fst[k]==="loading"||fst[k]==="fail")return;
  fst[k]="loading";
  let s;try{s=document.createElement("script");}catch(e){fst[k]="fail";return;}
  let host="";try{host=location.hostname||"";}catch(e){}
  s.src=/github\.io$/.test(host)?F.f+"?v="+Date.now():F.f;
  s.onload=()=>{fst[k]=F.ok()?"ok":"fail";changed();};
  s.onerror=()=>{fst[k]="fail";changed();};
  document.head.appendChild(s);
}
function wake(){NODES.forEach(listen);if(ownPickedRaw())listen("mycrops");need("pack");need("eng");need("gh");xNeed();flowNeed();}   // own crops: read for the NOW line only when one is picked
function hasPlantings(){const P=gd.plantings||{};return Object.keys(P).some(k=>P[k]&&P[k].crop);}
function flowNeed(){if(hasPlantings())need("flow");}   // no planting → gardenflow.js is never loaded
function core(){return (FILES.pack.ok()&&FILES.eng.ok()&&FILES.gh.ok())?{B:pk("nc-central"),S:window.HA_GARDEN_START,H:window.HA_GARDEN_GH}:null;}
function xNeed(){   // the extra pack: only when "More crops" is open or a picked crop is one of them
  if(FILES.extra.ok())return;
  if(more){need("extra");return;}
  const C=core();if(!C)return;
  if(Object.keys(gd.picks||{}).some(id=>picked(id)&&!MY_RE.test(id)&&!C.B.byId(id)))need("extra");
  if(ownNeedsExtra(C))need("extra");   // GARDENOWN: a kind of one of the extra crops needs that pack to be built
}
function onPage(){try{return typeof tab!=="undefined"&&tab==="moms-plan"&&typeof mpSubView!=="undefined"&&/^(dad)?garden$/.test(mpSubView)&&!!root;}catch(e){return false;}}
function busy(){if(mapBusy())return true;try{const a=document.activeElement;return !!(a&&root&&root.contains&&root.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));}catch(e){return false;}}   // GARDENMAPPAGE: never redraw under a finger mid-drag
function changed(){
  if(!onPage())jbStop();   // GARDENJOBSHOOK: left the page — let go of the jobs' listeners
  if(nowAsked&&hasPicks())wake();else if(root){xNeed();flowNeed();}
  if(mnCardAsked)mnPatchCard();   // GARDENMONEYHOOK: the Budget ▸ Overview card fills in when its numbers arrive
  if(onPage()){if(!busy())draw();else patchMore();return;}
  if(nowAsked)nowRepaint();
}
function nowRepaint(){const s=nowSig();if(s!==nowLast){nowLast=s;try{if(typeof giftNowRepaint==="function")giftNowRepaint();}catch(e){}}}   // Home Base only (giftNowRepaint checks)

// ── the extra pack in the engine's shape (its windows keep their own sureness; never NC State's) ──
const XHOW={seed:"seed",plant:"transplant",slip:"transplant",bulb:"bulb",crown:"crown",tuber:"tuber","bare-root":"plant",container:"plant",division:"plant"};
const XCODE={seed:"S",plant:"T",slip:"T",bulb:"B",crown:"C",tuber:"Tu","bare-root":"P",container:"P",division:"P"};
const XKIND={slip:"slips",bulb:"bulbs or sets",crown:"crowns",tuber:"tubers","bare-root":"bare-root plants",container:"plants in pots",division:"divisions"};
function xWins(crop,B){
  const out=[];if(!crop)return out;
  const st=crop.more&&crop.more.start&&crop.more.start.v;
  const sowable=crop.life!=="perennial"||st==="indoors"||st==="either";   // no "start indoors" row for a tree, a bush or a bought herb plant
  (crop.win||[]).concat(crop.plantWhen||[]).forEach(w=>{
    if(!w||!XCODE[w.how])return;
    let code=XCODE[w.how];if(code==="T"&&!sowable)code="P";
    const base={how:XHOW[w.how],code,season:w.season,src:w.src,sure:w.sure};
    if(w.where==="indoors")base.where="indoors";
    const note=[XKIND[w.how]||"",w.note||""].filter(Boolean).join(" · ");
    if(isMd(w.from)&&isMd(w.to)){out.push(Object.assign(base,{from:w.from,to:w.to},note?{note}:{}));return;}
    if(w.like&&B&&typeof B.byId==="function"){
      const lc=B.byId(w.like);if(!lc)return;
      B.windows(lc).filter(x=>x.season===w.season&&(w.how==="seed"?x.code==="S":x.code!=="S")).forEach(x=>
        out.push(Object.assign({},base,{from:x.from,to:x.to,sure:"calc",note:"same dates as NC State's "+lc.name.toLowerCase()+(note?" · "+note:"")})));
    }
  });
  return out.sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);
}
function xv(C){
  const X=pk("nc-central-extra");if(!X||!C)return null;
  if(!xvCache||xvCache._x!==X)xvCache={id:X.id,name:X.name,_x:X,crops:X.crops,sources:X.sources,seedlingWeeks:[6,8],byId:id=>X.byId(id),windows:c=>xWins(c,C.B)};
  return xvCache;
}
function packsFor(C){const L=[C.B],X=xv(C);if(X)L.push(X);if(seen.mycrops)L.push(myPack(C));return L;}
function findCrop(C,id){if(MY_RE.test(String(id))){const P=myPack(C),m=P.byId(id);return m?{crop:m,pack:P,x:!m.ncs,my:true}:null;}let c=C.B.byId(id);if(c)return {crop:c,pack:C.B,x:false};const X=xv(C);c=X&&X.byId(id);return c?{crop:c,pack:X,x:true}:null;}

// ── the family's place, what it has, and its own dates ──
function prof(C){
  const p=gd.place||{},f=(p.frost&&typeof p.frost==="object")?p.frost:{},own={};
  FROST.forEach(([k])=>{if(isMd(f[k]))own[k]=f[k];});
  if(p.safeMode)own.safeMode=true;
  return C.S.profileDefault(C.B,own);
}
function hasOf(){const h=gd.place&&gd.place.has;return (h&&typeof h==="object")?clone(h):{};}
function tagOf(h){const g=h&&h.gh;if(g==="unheated")return (h.cover&&h.cover!=="none")?"unheatedcover":"unheated";return (g==="35"||g==="45"||g==="60")?"kept"+g:"";}
function withChanges(C,rows,ch,tag){
  return rows.map(r0=>{
    const r=Object.assign({},r0);r.ckey=(r.place==="gh"&&tag)?r.key+"-"+tag:r.key;
    const c=ch&&ch[r.ckey];
    if(c&&typeof c==="object"){const f=C.S.mdNorm(c.from),t=C.S.mdNorm(c.to);
      if(f||t){r.orig={from:r.from,to:r.to};r.from=f||r.from;r.to=t||r.to;r.sure="yours";if(C.S.mdToDoy(r.from)>C.S.mdToDoy(r.to))r.wraps=true;else delete r.wraps;}}
    return r;
  });
}
function moreFor(C,h){const tag=tagOf(h);return (crop,pack,pr,ch)=>crop&&crop._my?ownGh(C,crop,pr,h,ch):withChanges(C,C.H.ghRows(crop,pack,pr,h),ch,tag);}
function ghOf(C,f,pr,hh,ch){return f.crop._my?ownGh(C,f.crop,pr,hh,ch):withChanges(C,C.H.ghRows(f.crop,f.pack,pr,hh),ch,tagOf(hh));}   // GARDENOWN
function ck(r){return r.ckey||r.key;}

// ── This week ──
const START_F={plant:"out",harden:"harden"};   // ✓ Started / ✓ Planted: which did field the line's start is (GARDENJOBSHOOK uses it too)
function doneFor(crop,key,year){const P=gd.plantings||{};return Object.keys(P).some(id=>{const p=P[id];return p&&p.crop===crop&&p.key===key&&+p.year===year;});}
function snoozed(crop,key,t){const s=((gd.snooze||{})[crop]||{})[key];return isIso(s)&&t<s;}
function yearOf(C,it){
  if(it.start)return +it.start.slice(0,4);
  const y=+it.ended.slice(0,4);return C.S.mdToDoy(it.row.from)<=C.S.mdToDoy(it.ended.slice(5))?y:y-1;   // a missed window: the year it opened
}
function weekNow(t){
  const C=core();if(!C)return null;
  t=t||today();
  const h=hasOf(),w=C.S.thisWeek(livePicks(),packsFor(C),prof(C),datesFor(C),t,{has:h,moreRows:moreFor(C,h)});
  const keep=it=>{it.year=yearOf(C,it);it.ck=ck(it.row);return !doneFor(it.crop,it.ck,it.year)&&!snoozed(it.crop,it.ck,t);};
  // GARDENSTEPS B2: a miss is a window that closed on or after the day the crop was picked; one that had already closed
  // when they picked it says nothing (its next chance comes up under 🔜 when it is near). A pick with no time: as before.
  const items=w.items.filter(keep),missed=w.missed.filter(keep).filter(it=>{const s=pickDay(it.crop);return !s||it.ended>=s;});
  const rc={};items.concat(missed).forEach(it=>{it.whole=wholeOf(rc[it.crop]||(rc[it.crop]=weekRows(C,it.crop)),it.row);});
  const by=s=>items.filter(i=>i.status===s);
  return {t,last:by("last"),open:by("open"),soon:by("soon"),later:by("later"),missed,unknown:w.unknown||[],all:items};
}
function pad2(n){return (n<10?"0":"")+n;}
function pickDay(id){const p=(gd.picks||{})[id];if(!p||typeof p.ts!=="number"||!isFinite(p.ts))return "";const d=new Date(p.ts);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());}
// GARDENSTEPS B1: the rows This week used for a crop, and the other half of a window the engine split at New Year
function weekRows(C,id){
  const f=findCrop(C,id);if(!f)return [];
  const h=hasOf(),pr=prof(C),ch=chOf(C,id),pk=(gd.picks||{})[id]||{};
  const on=x=>(x!=="spring"&&x!=="fall")||(pk.spring===undefined&&pk.fall===undefined)||(x==="spring"?!!pk.spring:!!pk.fall);
  return C.S.rowsFor(f.crop,f.pack,pr,ch).concat(moreFor(C,h)(f.crop,f.pack,pr,ch)).filter(r=>C.S.placeShown(r.place,h)&&on(r.season));
}
function halfOf(rows,r){return rows.find(o=>o!==r&&o.place===r.place&&o.act===r.act&&((r.to==="12-31"&&o.from==="01-01")||(r.from==="01-01"&&o.to==="12-31")))||null;}
function wholeOf(rows,r){
  const o=halfOf(rows,r);if(!o)return null;
  const a=r.to==="12-31"?r:o,b=a===r?o:r;
  if(C_doy(b.to)>=C_doy(a.from))return null;   // the two halves would cover the whole year: leave them as they are
  return {a,b,from:a.from,to:b.to,sure:(a.sure==="yours"||b.sure==="yours")?"yours":a.sure===b.sure?a.sure:"calc",src:a.src};
}
function C_doy(md){const m=+md.slice(0,2),d=+md.slice(3);return [0,31,59,90,120,151,181,212,243,273,304,334][m-1]+d;}
function spanW(w){return about(w)+fmtMd(w.from)+" – "+fmtMd(w.to);}
function actWords(r){
  const p=r.place,a=r.act;
  if(p==="indoors")return "Start indoors under lights";
  if(p==="seed")return "Sow in the garden";
  if(p==="plant"){const k=plain(String(r.note||"").split(/ · |\. /)[0]);return /^(young plants|sets or young plants|crowns|tubers|slips|cloves|bulbs or sets|bare-root plants|plants in pots|divisions)$/.test(k)?"Plant out "+k:"Plant out";}
  if(p==="gh")return a==="sow"?"Sow in the greenhouse":a==="harden"?"Toughen up seedlings (harden off) in the greenhouse":a==="grow"?"Grow seedlings on in the greenhouse":"Plant in the greenhouse";
  if(p==="frame")return a==="sow"?"Sow in the cold frame":"Plant in the cold frame";
  if(p==="cover")return "Plant under a row cover or low tunnel";
  if(p==="wow")return a==="hold"?"Set up the Wall-o-Water":"Plant inside the Wall-o-Water";
  if(p==="jugs")return "Sow in milk jugs outside";
  return a==="sow"?"Sow":"Plant";
}
const PLACE_SHORT={indoors:"start indoors",seed:"sow in the garden",plant:"plant out",gh:"in the greenhouse",frame:"in the cold frame",cover:"under a row cover",wow:"with a Wall-o-Water",jugs:"in milk jugs"};
function noteOf(r){   // the row's note and reason, minus the "what is planted" that actWords already says
  let n=plain(r.note||"");
  if(r.place==="plant"){const k=plain(String(r.note||"").split(/ · |\. /)[0]);if(/^Plant out /.test(actWords(r))&&n.indexOf(k)===0)n=n.slice(k.length).replace(/^(\. | · )/,"");}
  return [n,plain(r.why||"")].filter(Boolean).join(" · ");
}
function about(r){return (r.sure==="calc"||r.sure==="guess")?"about ":"";}
function span(r){return about(r)+fmtMd(r.from)+" – "+fmtMd(r.to);}
function when(it){
  if(it.status==="last")return it.daysLeft===0?"Last day today":"Last call: until "+fmtIso(it.end)+" ("+it.daysLeft+(it.daysLeft===1?" day":" days")+" left)";
  if(it.status==="open")return "Now, until "+fmtIso(it.end);
  if(it.status==="soon")return "Opens "+fmtIso(it.start)+(it.daysUntil===1?" (tomorrow)":" (in "+it.daysUntil+" days)");
  if(it.status==="later")return "Still fine until "+fmtIso(it.end)+" for a later planting";
  const n=it.next;
  return "This window closed "+fmtIso(it.ended)+". "+(n?"Next chance: "+(PLACE_SHORT[n.place]||n.place)+(n.daysUntil===0?" — open now.":", from "+fmtIso(n.start)+" (in "+n.daysUntil+" days)."):"It comes round again next year.");
}
function nowList(t){const w=allSeen()?weekNow(t):null;return w?w.all.filter(i=>i.status!=="later").slice(0,3):[];}
function nowText(it){
  const a=actWords(it.row),lc=a.charAt(0).toLowerCase()+a.slice(1),head=(it.emoji?it.emoji+" ":"")+it.name+": ";
  if(it.status==="last")return head+(it.daysLeft===0?"last day to "+lc:lc+" by "+fmtIso(it.end)+" ("+it.daysLeft+(it.daysLeft===1?" day":" days")+" left)");
  if(it.status==="open")return head+lc+" now, until "+fmtIso(it.end);
  return head+lc+" from "+fmtIso(it.start)+(it.daysUntil===1?" (tomorrow)":" (in "+it.daysUntil+" days)");
}
// the 🔴 NOW lines: up to three; the most urgent next step of something already started (late, due or within a week) always
// keeps one of them — after the last calls, and never pushed off by them. k = the slots left (GARDENFROSTNOW: ❄️ frost tonight
// takes the first of the three when it shows, so k is 2 then, and the next step still keeps one)
function nowTexts(t,k){
  k=k||3;
  const L=nowList(t),T=L.map(nowText),g=growNow(t).filter(o=>o.n.status!=="waiting")[0];
  if(g)T.splice(Math.min(k-1,L.filter(i=>i.status==="last").length),0,plain(g.n.line));
  return T.slice(0,k);
}
// what Home Base shows, as one string: a change repaints it. The frost part is read from the device copy only ({ask:false}).
function nowSig(){if(!(hasPicks()&&core()))return "";const f=frostNow(false);return JSON.stringify([f.sig,nowTexts(undefined,f.line?2:3)]);}
// 🔴 NOW on Home Base (index.html's gardenNowHTML asks; Mom only — index checks momHere and Dad's link before calling)
window.gardenNowLines=function(){
  nowAsked=true;
  if(!momOk()||dadOk())return {n:0,html:""};
  listen("picks");
  if(!seen.picks||!hasPicks()){nowLast="";return {n:0,html:""};}   // a family with no picks: nothing more is read or loaded
  wake();
  const fr=frostNow(true),L=nowTexts(undefined,fr.line?2:3);nowLast=nowSig();   // GARDENFROSTNOW: never waits on the forecast
  if(!L.length&&!fr.line)return {n:0,html:""};
  let h='<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:#6b6560;margin:10px 0 6px">🌱 Garden</div>';
  if(fr.line)h+=fr.line.html;   // ❄️ frost tonight first: the one line about tonight
  L.forEach(it=>{h+='<button onclick="mpGoto(\'garden\')" style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 10px;background:#f0fdf4;border:none;border-left:3px solid #15803d;border-radius:8px;margin-bottom:6px;cursor:pointer;font-family:inherit;color:inherit">'
    +'<span style="flex:1;font-size:13px;font-weight:700">'+esc(it)+'</span><span style="font-size:11px;font-weight:800;color:#15803d;white-space:nowrap">Open ›</span></button>';});
  return {n:L.length+(fr.line?1:0),html:h};
};

// ── 🌱 Growing now: what comes next for each planting (GARDENSTEPS 2026-12-01; gardenflow.js, loaded only for a planting) ──
const DID={sprout:"up",potup:"potted",harden:"harden",plantout:"out",thin:"thinned",harvest:"first"};
const STEP_DONE={sprout:"✓ Came up",potup:"✓ Potted up",harden:"✓ Started hardening off",plantout:"✓ Planted out",thin:"✓ Thinned",harvest:"✓ First picking"};
const STEP_NAME={sprout:"Coming up",potup:"Potting up",harden:"Hardening off",plantout:"Planting out",thin:"Thinning",harvest:"First picking"};
const HOW_WORDS={indoors:"Started indoors",seed:"Sown in the garden",plant:"Planted out",gh:"Sown in the greenhouse",frame:"In the cold frame",cover:"Planted under a row cover",wow:"In a Wall-o-Water",jugs:"Sown in milk jugs"};
function startField(p){const d=(p&&p.did)||{};return isIso(d.sown)?"sown":isIso(d.out)?"out":isIso(d.harden)?"harden":null;}
function startOf(p){const k=startField(p);return k?p.did[k]:"";}
function startWords(p){
  const w=p.how==="gh"&&startField(p)==="out"?"Planted into the greenhouse":p.how==="frame"&&startField(p)==="out"?"Planted in the cold frame":(HOW_WORDS[p.how]||"Started");
  return w+" "+fmtIso(startOf(p))+(startOf(p).slice(0,4)!==today().slice(0,4)?", "+startOf(p).slice(0,4):"");
}
// gardenflow's words for a family's page: plain words, no calendar code letters, no "my guess"
function flowText(t){return plain(t).replace(/ \((S|T|B|C|Tu)\)/g,"").replace(/\bis my guess\b/g,"is a best guess");}
function cap(t){t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1);}
function rangeIso(a,b){
  if(!isIso(a))return "";if(!isIso(b)||a===b)return fmtIso(a);
  if(a.slice(0,4)!==b.slice(0,4))return fmtIso(a)+", "+a.slice(0,4)+" – "+fmtIso(b)+", "+b.slice(0,4);
  return a.slice(5,7)===b.slice(5,7)?fmtIso(a)+" – "+(+b.slice(8)):fmtIso(a)+" – "+fmtIso(b);
}
function stepWhen(x){if(x.words)return plain(x.words);const w=rangeIso(x.from,x.to);return (x.sure==="calc"||x.sure==="guess")&&!x.done?"about "+w:w;}
function rowOfPlanting(C,f,p){   // the row she started from, as it stands now (greenhouse rows for what she has now)
  const h=hasOf(),pr=prof(C),ch=chOf(C,f.crop.id);
  const rows=C.S.rowsFor(f.crop,f.pack,pr,ch).concat(moreFor(C,h)(f.crop,f.pack,pr,ch));
  const k=String(p.key||""),b=k.replace(/-(kept\d+|unheatedcover|unheated)$/,"");
  return rows.find(r=>ck(r)===k)||rows.find(r=>r.key===b)||null;
}
// the planting as gardenflow reads it; null when there are no steps to follow (hardening off, growing on, a Wall-o-Water set up)
function flowIn(C,f,p){
  if(!p||!isIso(startOf(p))||startField(p)==="harden")return null;
  const r=rowOfPlanting(C,f,p),act=r?r.act:(startField(p)==="out"?"plant":"sow");
  if(act==="harden"||act==="grow"||act==="hold")return null;
  let how=p.how;
  if(how==="frame"||how==="cover"||how==="wow"||how==="jugs")how=act==="plant"?"plant":"outside";   // planted under cover · sown outside
  const o=Object.assign({},p,{how});if(o.season==="winter")delete o.season;
  return o;
}
function chainOf(C,pid,t){   // {pid, p, f, fp, r (every step), n (the next one), s (its step)}
  const F=window.HA_GARDEN_FLOW,p=(gd.plantings||{})[pid];if(!p||!C)return null;
  const f=findCrop(C,p.crop);if(!f)return null;
  const o={pid,p,f,fp:flowIn(C,f,p),r:null,n:null,s:null};
  if(!o.fp||!F)return o;
  const pr=prof(C),ch=chOf(C,p.crop),h=hasOf(),op={has:h,moreRows:moreFor(C,h),GH:C.H};
  const r=F.stepsFor(o.fp,f.crop,f.pack,C.S,pr,ch,op);if(!r||r.error)return o;
  o.r=r;o.op=op;
  if(!(p.did&&p.did.done)){o.n=F.nextStep(o.fp,f.crop,f.pack,C.S,pr,ch,t||today(),op);if(o.n)o.s=r.steps.find(x=>x.step===o.n.step)||null;}
  return o;
}
const GRANK={late:0,due:1,soon:2,waiting:3};
function growNow(t){
  const C=core();if(!C||!FILES.flow.ok()||!allSeen())return [];
  t=t||today();
  const P=gd.plantings||{},L=[],k=o=>o.n.from||"9999";
  Object.keys(P).forEach(pid=>{const p=P[pid];if(!p||!p.crop||(p.did&&p.did.done))return;const o=chainOf(C,pid,t);if(o&&o.n&&o.s)L.push(o);});
  return L.sort((a,b)=>(GRANK[a.n.status]-GRANK[b.n.status])||(k(a)<k(b)?-1:k(a)>k(b)?1:0)||(a.f.crop.name<b.f.crop.name?-1:1));
}
function growWhen(o){
  const n=o.n;
  if(o.s.outside)return "Ready after the plant-out window closes — the note says what's next";
  if(n.status==="late")return n.step==="sprout"?"Should be up by now":"Its dates have passed — mark it when it's done";
  if(n.status==="due")return n.step==="sprout"?"Should be coming up now":"Now"+(n.daysLeft>0?", "+n.daysLeft+(n.daysLeft===1?" day":" days")+" left":", last day");
  if(n.daysUntil==null)return "";
  return n.daysUntil===1?"Tomorrow":"In "+n.daysUntil+" days";
}
function doneWord(x){return x.step==="plantout"&&/greenhouse/.test(x.act||"")?"✓ Planted in":(STEP_DONE[x.step]||"✓ Done");}
function datePick(save,min){
  return '<div class="gdn-pick">On <input type="date" id="gdn-sd" class="gdn-in" value="'+today()+'" max="'+today()+'"'+(isIso(min)&&min<=today()?' min="'+min+'"':'')+'> <button class="gdn-btn sm main" onclick="'+save+'">Save</button> <button class="gdn-btn sm" onclick="gdnStepNo()">Cancel</button></div>';
}
function stepBtns(o,x,more,quiet){
  if(stepAt===o.pid+"|"+x.step)return datePick("gdnStepSave()",startOf(o.p));
  return '<div class="gdn-btns"><button class="gdn-btn sm'+(quiet?'':' main')+'" onclick="gdnStepAsk('+q(o.pid)+','+q(x.step)+')">'+esc(doneWord(x))+'</button>'
    +(more?'<button class="gdn-btn sm" onclick="gdnChain('+q(o.pid)+')">Every step ›</button>':'')+'</div>';
}
function growHTML(C,o){
  const x=o.s,c=o.f.crop;
  let h='<div class="gdn-line grow'+(o.n.status==="late"?' late':'')+'" data-sure="'+esc(x.sure)+'">'
    +'<div class="gdn-lt"><button class="gdn-cn" onclick="gdnChain('+q(o.pid)+')">'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</button>'+badge(C,x.sure,x.src)+'</div>'
    +'<div class="gdn-act">'+esc(cap(plain(x.act)))+' <span class="gdn-win">'+esc(stepWhen(x))+'</span></div>';
  const w=growWhen(o);if(w)h+='<div class="gdn-when">'+esc(w)+'</div>';
  h+='<div class="gdn-note">'+esc(startWords(o.p))+'.'+(x.note&&x.note!==x.words?' '+esc(flowText(x.note)):'')+'</div>';
  const sb=stepBtns(o,x,true),pk=stepAt===o.pid+"|"+x.step?"":hvQuickBtn(o);   // GARDENHARVESTPAGE: 🥕 Picked some, its own string (no file load)
  const jb=stepAt===o.pid+"|"+x.step?"":jbLine({k:"g",pid:o.pid,step:x.step,f:DID[x.step],crop:o.p.crop,name:c.name,emoji:c.emoji,act:cap(plain(x.act)),start:isIso(x.from)?x.from:"",due:isIso(x.to)?x.to:""});   // GARDENJOBSHOOK
  return h+(pk?sb.replace(/<\/div>$/,pk+'</div>'):sb)+jb+'</div>';
}
function growGroupHTML(C,t){
  if(!hasPlantings())return "";
  if(!FILES.flow.ok())return fst.flow==="fail"?'<div class="gdn-sub">Couldn\'t load the next steps for what you\'ve started. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>':'<div class="gdn-sub">Loading the next steps for what you\'ve started…</div>';
  const L=growNow(t);if(!L.length)return "";
  const near=L.filter(o=>o.n.status!=="waiting"),far=L.filter(o=>o.n.status==="waiting");
  let h='<div class="gdn-h3">🌱 Growing now</div>';
  near.forEach(o=>{h+=growHTML(C,o);});
  if(far.length&&near.length){h+='<details class="gdn-miss"><summary class="gdn-h3">🌱 Next steps later on ('+far.length+')</summary>';far.forEach(o=>{h+=growHTML(C,o);});h+='</details>';}
  else far.forEach(o=>{h+=growHTML(C,o);});
  return h;
}
// a planting's whole chain: the one home for marking any step, ↩ Undo on a step, 🏁 Finished, ＋ another batch and 🗑 Remove
function chainHTML(C,pid){
  const back='<button class="gdn-btn sm" onclick="gdnBack()">← '+(chainFrom==="card"?"Card":chainFrom==="crops"?"Crops":"This week")+'</button>';
  const p=(gd.plantings||{})[pid];
  if(!p)return back+'<div class="gdn-empty">That planting isn\'t here any more.</div>';
  if(!FILES.flow.ok())return back+'<div class="gdn-empty">'+(fst.flow==="fail"?'Couldn\'t load the steps. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button>':'Loading the steps…')+'</div>';
  const o=chainOf(C,pid),c=o&&o.f?o.f.crop:null,d=p.did||{};
  let h=back+'<div class="gdn-h2">'+(c&&c.emoji?esc(c.emoji)+' ':'')+esc(c?c.name:p.crop)+'</div><div class="gdn-sub">'+esc(startWords(p))+(p.season&&SEAS[p.season]?' · for '+esc(SEAS[p.season].toLowerCase()):'')+'</div>';
  h+=spcWhereHTML(C,pid);   // GARDENSPACESPAGE: 📍 Where it grows
  if(!o||!o.r){
    h+='<div class="gdn-empty">'+(o&&!o.fp?'No steps to follow for this one: it was a one-time job.':'No steps can be worked out for this one.')+'</div>';
  }else{
    const F=window.HA_GARDEN_FLOW,lt=F.late(o.fp,c,o.f.pack,C.S,prof(C),(gd.dates||{})[p.crop]||{},o.op);
    if(lt&&lt.said)h+='<div class="gdn-hint">'+esc(cap(flowText(lt.said)))+'</div>';
    if(o.r.unusual)h+='<div class="gdn-msg">'+esc(flowText(o.r.unusual))+'</div>';
    h+=LEGEND+'<div class="gdn-chain">';
    if(startField(p)==="sown")h+='<div class="gdn-step done" data-sure="yours"><div class="gdn-rw"><b>✓ '+esc(startWords(p))+'</b> '+badge(C,"yours")+'</div></div>';
    o.r.steps.forEach(x=>{
      const k=DID[x.step],nx=o.n&&o.n.step===x.step,mine=k&&isIso(d[k])&&k!==startField(p);
      h+='<div class="gdn-step'+(x.done?' done':'')+(nx?' next':'')+'" data-sure="'+esc(x.sure)+'"><div class="gdn-rw"><b>'+(x.done?'✓ ':nx?'➜ ':'')+esc(cap(plain(x.act)))+'</b> · '+esc(stepWhen(x))+' '+badge(C,x.sure,x.src)+'</div>';
      if(x.note&&x.note!==x.words)h+='<div class="gdn-note">'+esc(flowText(x.note))+'</div>';
      if(mine)h+='<div class="gdn-orig">Marked done '+esc(fmtIso(d[k]))+' <button class="gdn-btn sm" onclick="gdnStepUndo('+q(pid)+','+q(k)+')">↩ Undo</button></div>';
      else if(!x.done&&!d.done&&k)h+=stepBtns(o,x,false,!nx);
      h+='</div>';
    });
    o.r.unknown.forEach(u=>{h+='<div class="gdn-step unknown" data-sure="none"><div class="gdn-rw"><b>'+esc(STEP_NAME[u.step]||u.step)+'</b> — we don\'t have a number for this, so there\'s no date.</div></div>';});
    h+='</div>';
    o.r.notes.forEach(n=>{h+='<div class="gdn-note">'+esc(flowText(n))+'</div>';});
  }
  h+='<div class="gdn-btns gdn-end">';
  if(isIso(d.done))h+='<span class="gdn-orig">🏁 Finished '+esc(fmtIso(d.done))+' <button class="gdn-btn sm" onclick="gdnStepUndo('+q(pid)+',\'done\')">↩ Undo</button></span>';
  else h+=stepAt===pid+"|done"?datePick("gdnStepSave()",startOf(p)):'<button class="gdn-btn sm" onclick="gdnStepAsk('+q(pid)+',\'done\')">🏁 Finished with this planting</button>';
  h+=stepAt===pid+"|again"?datePick("gdnStepSave()",""):'<button class="gdn-btn sm" onclick="gdnStepAsk('+q(pid)+',\'again\')">＋ Started another batch</button>';
  h+='<button class="gdn-btn sm" onclick="gdnRemove('+q(pid)+')">🗑 Remove — started by mistake</button></div>';
  return h;
}
function plantingsHTML(C,id){   // on a crop's card
  const P=gd.plantings||{},L=Object.keys(P).filter(k=>P[k]&&P[k].crop===id).sort((a,b)=>startOf(P[a])<startOf(P[b])?-1:1);
  if(!L.length)return "";
  let h='<div class="gdn-h3">🌱 Started</div>';
  L.forEach(pid=>{const p=P[pid],o=FILES.flow.ok()?chainOf(C,pid):null,d=p.did||{};
    const nx=isIso(d.done)?"finished "+fmtIso(d.done):o&&o.s?"next: "+plain(o.s.act)+" "+stepWhen(o.s):"";
    h+='<div class="gdn-lrow">'+esc(startWords(p))+(nx?' · '+esc(nx):'')+' <button class="gdn-btn sm" onclick="gdnChain('+q(pid)+')">Every step ›</button></div>';});
  return h;
}

// ── badges (one legend on the page). Only a row whose sure is "ncs" ever gets ✅ NC State. ──
function srcName(C,code){
  const X=pk("nc-central-extra"),S=Object.assign({},(C&&C.H&&C.H.SOURCES)||{},(C&&C.B&&C.B.sources)||{},(X&&X.sources)||{}),s=S[code];
  if(!s||!s.t)return "a named source";
  const p=s.t.split(/, | \(| — | – /);let n=p[0].trim();if(/^NC\b/.test(n)&&n.length<12&&p[1])n+=" · "+p[1].trim();   // "NC State · Winter Annual Cover Crops", never a bare "NC State"
  return n.length>44?n.slice(0,42)+"…":n;
}
function badge(C,sure,src){
  if(sure==="ncs")return '<span class="gdn-b ncs">✅ NC State</span>';
  if(sure==="yours")return '<span class="gdn-b yours">✏️ yours</span>';
  if(sure==="calc")return '<span class="gdn-b calc">📐 worked out</span>';
  if(sure==="read"||sure==="quoted"||sure==="other-region")return '<span class="gdn-b read">📗 '+esc(srcName(C,src))+'</span>';
  return '<span class="gdn-b guess">🤔 best guess</span>';
}
const LEGEND='<div class="gdn-legend">✅ NC State\'s calendar · 📗 another named source · 📐 worked out · 🤔 best guess · ✏️ yours</div>';

// ── drawing ──
function draw(){
  if(!root)return;
  root.innerHTML=ah+'<div class="gdn-wrap">'+body()+'</div>';
}
// GARDENHARVESTPAGE: the tab bar, settled for six (the hub's call 2026-12-03): three across on a phone, one row on a wider screen,
// labels short enough never to wrap inside a tab. 💰 Money (GARDENMONEYHOOK, its own step) sits right after 🥕 Harvest: six tabs,
// three and three on a phone.
const TABS=[["week","📅 This week"],["crops","🌱 Crops"],["seeds","🫘 Seeds"],["harvest","🥕 Harvest"],["money","💰 Money"],["mine","⚙ My garden"]];
function tabKey(k){return TABS.some(t=>t[0]===k)?k:"";}
function tabs(){
  const b=(k,l)=>'<button class="gdn-tab'+(sec===k&&!card?' on':'')+'" onclick="gdnSec('+q(k)+')">'+l+'</button>';
  return '<div class="gdn-tabs">'+TABS.map(t=>b(t[0],t[1])).join("")+'</div>';
}
function body(){
  if(!jbWeek())jbStop();   // GARDENJOBSHOOK: the jobs' listeners only while 📅 This week is on screen
  let h='<div class="gdn-title">🌱 Garden</div>'+tabs();
  const C=core();
  if(!C||!allSeen()){   // GARDENOWN: allSeen waits for garden/mycrops only when an own crop is picked
    if(Object.keys(FILES).some(k=>k!=="extra"&&k!=="flow"&&k!=="care"&&k!=="spaces"&&k!=="wx"&&k!=="wxpage"&&k!=="work"&&k!=="workpage"&&k!=="harvest"&&k!=="money"&&k!=="map"&&k!=="jobs"&&k!=="seedphoto"&&k!=="mapphoto"&&fst[k]==="fail"))return h+'<div class="gdn-empty">Couldn\'t load the garden lists — check the internet.<br><button class="gdn-btn" onclick="gdnRetry()">Try again</button></div>';
    return h+'<div class="gdn-empty">Opening the garden…</div>';
  }
  if(undo)h+='<div class="gdn-undo">'+esc(undo.text)+' <button class="gdn-btn sm" onclick="gdnUndoIt()">↩ Undo</button></div>';
  if(msg)h+='<div class="gdn-msg">'+esc(msg)+'</div>';
  if(mapOpen)return h+mapHTML(C);   // GARDENMAPPAGE: the full-page map, opened from ⚙ My garden ▸ 🧺 Spaces
  if(chain)return h+chainHTML(C,chain);
  if(card)return h+cardHTML(C,card);
  if(sec==="crops")return h+cropsHTML(C);
  if(sec==="mine")return h+mineHTML(C);
  if(sec==="seeds")return h+seedsHTML(C);
  if(sec==="harvest")return h+harvestHTML(C);   // GARDENHARVESTPAGE
  if(sec==="money")return h+moneyHTML();   // GARDENMONEYHOOK
  return h+weekHTML(C);
}
function weekHTML(C){
  const w=hasPicks()?weekNow():null;
  let h=wxWeek(C,w)+LEGEND;   // GARDENWXHOOK: one short weather line first, the rest folded (or "Weather is off" with ⚙ My garden)
  for(const k in lineMap)delete lineMap[k];
  if(w)jbStart();else jbStop();   // GARDENJOBSHOOK: 📤 Send only once there is a line to send
  if(!w)return h+'<div class="gdn-start"><b>Pick the crops you want to grow</b>, and this list tells you what to do each week: what to start indoors, what to sow in the garden, and what to plant out.<br><button class="gdn-btn main" onclick="gdnSec(\'crops\')">🌱 Pick crops</button></div>';
  const gg=growGroupHTML(C,w.t)+upWeekHTML(C,w.t);   // GARDENOWNSTEPS: the steps that are due, after what comes next for each planting
  const wk=wkWeekHTML(C);   // GARDENWORKHOOK: 🌿 Weeding, folded, right after 🌱 Growing now (and the steps)
  h+=gg+wk;
  const G=[["last","⏰ Last call",w.last],["open","✅ Do now",w.open],["soon","🔜 Coming up this week",w.soon],["later","🕰 Still time for a later planting",w.later],["missed","🌧 Missed — here's the next chance",w.missed]];
  let any=!!(gg||wk);
  G.forEach(([k,l,L])=>{if(!L.length)return;any=true;
    if(k==="missed"&&L.length>2){h+='<details class="gdn-miss"><summary class="gdn-h3">'+l+' ('+L.length+')</summary>';L.forEach(it=>{h+=lineHTML(C,it,k);});h+='</details>';return;}
    h+='<div class="gdn-h3">'+l+'</div>';L.forEach(it=>{h+=lineHTML(C,it,k);});});
  if(!any)h+='<div class="gdn-empty">Nothing to start or plant this week for the crops you picked. 🌿</div>';
  if(w.unknown.length)h+='<div class="gdn-sub">'+(FILES.extra.ok()?w.unknown.length+' picked crop'+(w.unknown.length===1?' is':'s are')+' not in the crop list any more.':'Loading more crops…')+'</div>';
  h+=jbList();   // GARDENJOBSHOOK: 📤 Jobs sent, the message and ↩ Undo
  h+=lateHTML(C);
  h+='<div class="gdn-sub">Dates come from NC State\'s Central North Carolina planting calendar, with indoor and greenhouse dates worked out from it.</div>';
  return h;
}
function lineHTML(C,it,k){
  const id=it.crop+"|"+it.ck+"|"+it.year;
  lineMap[id]={crop:it.crop,name:it.name,emoji:it.emoji,row:it.row,key:it.ck,year:it.year,season:it.row.season};
  const r=it.row,W=it.whole,note=W?noteW(noteOf(r)):noteOf(r),sure=W?W.sure:r.sure;
  let h='<div class="gdn-line'+(k==="missed"?' missed':'')+'" data-sure="'+esc(sure)+'">'
    +'<div class="gdn-lt"><button class="gdn-cn" onclick="gdnOpen('+q(it.crop)+')">'+(it.emoji?esc(it.emoji)+' ':'')+esc(it.name)+'</button>'+badge(C,sure,r.src)+'</div>'
    +'<div class="gdn-act">'+esc(actWords(r))+' <span class="gdn-win">'+esc(W?spanW(W):span(r))+'</span></div>'
    +'<div class="gdn-when">'+esc(when(it))+'</div>';
  if(note)h+='<div class="gdn-note">'+esc(note)+'</div>';
  const cold=k!=="missed"&&(r.act==="sow"||r.place==="indoors")?coldOf(it.crop):"";
  if(cold)h+='<div class="gdn-thaw">🧊 Seed is in the '+cold+' — let the jar warm to room temperature before you open it.</div>';
  if(startAt===id)h+='<div class="gdn-pick">Started on <input type="date" id="gdn-sd" class="gdn-in" value="'+today()+'" max="'+today()+'"> <button class="gdn-btn sm main" onclick="gdnStartSave()">Save</button> <button class="gdn-btn sm" onclick="gdnStartNo()">Cancel</button></div>';
  else h+='<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnStartAsk('+q(id)+')">'+(r.act==="plant"?"✓ Planted":"✓ Started")+'</button><button class="gdn-btn sm" onclick="gdnSnooze('+q(id)+')">💤 Not this week</button></div>';
  if(k!=="missed"&&startAt!==id)h+=jbLine({k:"s",crop:it.crop,key:it.ck,year:it.year,season:it.row.season,how:r.place,f:START_F[r.act]||"sown",name:it.name,emoji:it.emoji,act:actWords(r),start:it.start,due:it.end});   // GARDENJOBSHOOK
  return h+'</div>';
}
function lateHTML(C){   // what was ticked ✓ lately, each with ↩ Undo
  const P=gd.plantings||{},t=today(),L=Object.keys(P).filter(id=>{const p=P[id];const d=p&&p.did&&(p.did.sown||p.did.out||p.did.harden);return isIso(d)&&d<=t&&d>=addDays(t,-30);});
  if(!L.length)return "";
  let h='<details class="gdn-late"><summary>✓ Done lately ('+L.length+')</summary>';
  L.sort((a,b)=>(P[b].ts||0)-(P[a].ts||0)).forEach(id=>{const p=P[id],f=findCrop(C,p.crop),d=p.did.sown||p.did.out||p.did.harden;
    h+='<div class="gdn-lrow">'+esc(f?(f.crop.emoji?f.crop.emoji+" ":"")+f.crop.name:p.crop)+' — '+esc(PLACE_SHORT[p.how]||p.how||"")+', '+esc(fmtIso(d))+' <button class="gdn-btn sm" onclick="gdnChain('+q(id)+')">Every step ›</button></div>';});
  return h+'</details>';
}

// ── Crops ──
function seasonsOf(C,f){const s={};C.S.rowsFor(f.crop,f.pack,prof(C),{}).forEach(r=>{s[r.season]=1;});return s;}
function cropRow(C,c,pack,under){
  const on=picked(c.id),dad=!isMom(),kids=c._my?[]:ownKids(C,c.id),n=(c.name+" "+c.id+" "+(c.group||"")+" "+(under||"")+" "+kids.map(k=>k.name).join(" ")).toLowerCase();
  let h='<div class="gdn-crow'+(on?' on':'')+(under!==undefined?' gdn-own':'')+'" data-n="'+esc(n)+'"'+(q0&&n.indexOf(q0.toLowerCase())<0?' style="display:none"':'')+'>'
    +'<label class="gdn-tick"><input type="checkbox"'+(on?' checked':'')+(dad?' disabled':'')+' onchange="gdnPick('+q(c.id)+')"><span>'+(under?'▸ ':'')+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+(c._my?' <span class="gdn-b yours">✏️ yours</span>':'')+'</span></label>'
    +'<button class="gdn-btn sm" onclick="gdnOpen('+q(c.id)+')">Card ›</button>';
  if(on){const s=seasonsOf(C,{crop:c,pack});if(s.spring&&s.fall){const p=gd.picks[c.id],cur=(p.spring&&!p.fall)?"spring":(p.fall&&!p.spring)?"fall":"both";
    h+='<div class="gdn-seas">'+[["spring","Spring"],["fall","Fall"],["both","Both"]].map(([k,l])=>'<button class="gdn-chip'+(cur===k?' on':'')+'"'+(dad?' disabled':'')+' onclick="gdnSeason('+q(c.id)+','+q(k)+')">'+l+'</button>').join("")+'</div>';}}
  kids.forEach(m=>{h+=cropRow(C,m,findCrop(C,m.id).pack,c.name);});   // GARDENOWN: "Tomatoes ▸ Cherokee Purple"
  return h+'</div>';
}
function cropsHTML(C){
  const n=Object.keys(gd.picks||{}).filter(picked).length;
  let h='<div class="gdn-sub">Tick the crops you want this year'+(isMom()?'':' (Mom ticks them)')+'. Tap Card for every way to start one. '+(n?n+' picked.':'')+'</div>';
  h+='<input class="gdn-in wide" id="gdn-q" placeholder="🔎 Find a crop" value="'+esc(q0)+'" oninput="gdnFind(this.value)">';
  h+=ownListHTML(C);   // GARDENOWN
  h+='<div class="gdn-h3">✅ On NC State\'s calendar ('+C.B.crops.length+')</div><div class="gdn-clist">'+C.B.crops.map(c=>cropRow(C,c,C.B)).join("")+'</div>';
  h+='<button class="gdn-btn wide" onclick="gdnMoreToggle()">'+(more?'▾':'▸')+' More crops: herbs, fruit, greens and more</button>';
  h+='<div id="gdn-more"'+(more?'':' style="display:none"')+'><div class="gdn-sub">Not on NC State\'s calendar: their dates come from other named sources or are worked out, and each says which.</div><div id="gdn-xlist">'+xlistHTML(C)+'</div></div>';
  return h;
}
function xlistHTML(C){
  const X=xv(C);
  if(!X)return fst.extra==="fail"?'<div class="gdn-empty">Couldn\'t load more crops. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>':(more?'<div class="gdn-empty">Loading more crops…</div>':'');
  return GROUPS.map(([g,l])=>{const L=X.crops.filter(c=>c.group===g);return L.length?'<div class="gdn-h3">'+l+'</div><div class="gdn-clist">'+L.map(c=>cropRow(C,c,X)).join("")+'</div>':'';}).join("");
}
function patchMore(){try{const C=core(),x=document.getElementById("gdn-xlist");if(C&&x&&sec==="crops"&&!card)x.innerHTML=xlistHTML(C);}catch(e){}}

// ── a crop's card: every way to start it, side by side ──
function rowsOnCard(C,f){
  const pr=prof(C),h=hasOf(),ch=chOf(C,f.crop.id),groups={};
  const add=(place,r,label)=>{(groups[place]=groups[place]||[]).push({r,label});};
  C.S.rowsFor(f.crop,f.pack,pr,ch).forEach(r=>{if(every||C.S.placeShown(r.place,h))add(r.place,r);});
  if(every){
    const sigs={};
    EVERY.forEach(lv=>{const hh={gh:lv.gh,cover:lv.cover||"none",glazing:h.glazing},rows=ghOf(C,f,pr,hh,ch).filter(r=>r.place==="gh"&&!(r.mine&&lv!==EVERY[0]));
      const sig=JSON.stringify(rows.map(r=>[r.from,r.to,r.act,r.sure]));if(lv.cover==="ag30"&&sigs.unheated===sig)return;sigs[lv.gh]=sig;
      const label=GH_LV.find(x=>x[0]===lv.gh)[1]+(lv.cover==="ag30"?", with a row cover inside":"")+(tagOf(hh)===tagOf(h)?" — yours":"");
      rows.forEach(r=>add("gh",r,label));});
    ghOf(C,f,pr,{gh:"none",frame:true,tunnel:true,wow:true,jugs:true},ch).forEach(r=>add(r.place,r));
  }else{
    const lv=GH_LV.find(x=>x[0]===h.gh),label=lv&&h.gh!=="none"?lv[1]+(h.gh==="unheated"&&h.cover&&h.cover!=="none"?", with a row cover inside":""):"";
    ghOf(C,f,pr,h,ch).forEach(r=>add(r.place,r,r.place==="gh"?label:""));
  }
  // GARDENSTEPS B1: a window the engine split at New Year is one row on the card, whole; each half keeps its own ✏️ Change
  Object.keys(groups).forEach(pl=>{const L=groups[pl];
    L.forEach(x=>{if(x.gone||x.whole)return;const y=L.find(z=>z!==x&&!z.gone&&!z.whole&&z.label===x.label&&halfOf([z.r],x.r)===z.r);
      if(y){const W=wholeOf([x.r,y.r],x.r);if(W){x.whole=W;y.gone=true;}}});
    groups[pl]=L.filter(x=>!x.gone);});
  return groups;
}
const SEAS={spring:"Spring",fall:"Fall",winter:"Winter"};
function rowHTML(C,crop,x,label,r){
  const k=ck(r),isEd=edit&&edit.crop===crop.id&&edit.key===k,yours=r.sure==="yours"&&((gd.dates||{})[crop.id]||{})[k];
  let h='<div class="gdn-row'+(r.sure==="yours"?' yours':'')+'" data-sure="'+esc(r.sure)+'">'
    +'<div class="gdn-rw"><b>'+esc(SEAS[r.season]||r.season)+'</b> · '+esc(span(r))+' '+badge(C,r.sure,r.src)+'</div>'
    +'<div class="gdn-ra">'+esc(actWords(r))+'</div>';
  const note=noteOf((r.why&&r.sure!=="ncs"&&r.place==="seed"&&x&&!(crop.more&&crop.more.start))?Object.assign({},r,{why:""}):r);
  if(note)h+='<div class="gdn-note">'+esc(note)+'</div>';
  if(r.place==="indoors"&&isMd(r.late)&&r.late!==r.to)h+='<div class="gdn-note">Still fine until about '+esc(fmtMd(r.late))+' for a later planting.</div>';
  if(r.orig)h+='<div class="gdn-orig">'+(yours?'Built-in: ':'Was: ')+esc(fmtMd(r.orig.from)+" – "+fmtMd(r.orig.to))+(yours&&isMom()&&!crop._my?' <button class="gdn-btn sm" onclick="gdnPutBack('+q(crop.id)+','+q(k)+')">↩ Put back</button>':'')+'</div>';
  if(isEd)h+=editorHTML(r);
  else if(isMom()&&!crop._my)h+='<button class="gdn-btn sm" onclick="gdnEditAsk('+q(crop.id)+','+q(k)+','+q(r.from)+','+q(r.to)+')">✏️ Change</button>';
  return h+'</div>';
}
function editorHTML(r){
  const sel=(id,v,max)=>'<select class="gdn-in" id="'+id+'">'+Array.from({length:max},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>'+(max===12?MON[n-1]:n)+'</option>').join("")+'</select>';
  return '<div class="gdn-edit">From '+sel("gdn-efm",+r.from.slice(0,2),12)+sel("gdn-efd",+r.from.slice(3),31)+' to '+sel("gdn-etm",+r.to.slice(0,2),12)+sel("gdn-etd",+r.to.slice(3),31)
    +'<div class="gdn-sub">Your dates stay yours every year, for this crop only.</div><button class="gdn-btn sm main" onclick="gdnEditSave()">Save</button> <button class="gdn-btn sm" onclick="gdnEditNo()">Cancel</button></div>';
}
const ACROSS=/(^| · )one NC State window, [^·]*?across New Year/;
function noteW(n){return n.replace(ACROSS,"").replace(/^ · /,"");}   // the whole window is shown, so this note is said already
// one window across New Year, whole; each half keeps its own ✏️ Change and ↩ Put back (so a change to either still works)
function wholeRowHTML(C,crop,W){
  const a=W.a,b=W.b,mine=(gd.dates||{})[crop.id]||{};
  let h='<div class="gdn-row whole'+(W.sure==="yours"?' yours':'')+'" data-sure="'+esc(W.sure)+'">'
    +'<div class="gdn-rw"><b>'+esc(SEAS[a.season]||a.season)+' into '+esc(String(SEAS[b.season]||b.season).toLowerCase())+'</b> · '+esc(spanW(W))+' '+badge(C,W.sure,a.src)+'</div>'
    +'<div class="gdn-ra">'+esc(actWords(a))+'</div>';
  const note=noteW(noteOf(a));if(note)h+='<div class="gdn-note">'+esc(note)+'</div>';
  [a,b].forEach(r=>{const k=ck(r),yours=r.sure==="yours"&&mine[k];
    if(r.orig)h+='<div class="gdn-orig">'+(yours?'Yours: ':'Now: ')+esc(fmtMd(r.from)+" – "+fmtMd(r.to))+' · '+(yours?'built-in: ':'was: ')+esc(fmtMd(r.orig.from)+" – "+fmtMd(r.orig.to))
      +(yours&&isMom()&&!crop._my?' <button class="gdn-btn sm" onclick="gdnPutBack('+q(crop.id)+','+q(k)+')">↩ Put back</button>':'')+'</div>';
    if(edit&&edit.crop===crop.id&&edit.key===k)h+=editorHTML(r);
    else if(isMom()&&!crop._my)h+='<button class="gdn-btn sm" onclick="gdnEditAsk('+q(crop.id)+','+q(k)+','+q(r.from)+','+q(r.to)+')">✏️ Change the '+esc(fmtMd(r.from)+" – "+fmtMd(r.to))+' part</button> ';});
  return h+'</div>';
}
function factsHTML(C,f){const L=factsList(C,f);return L.length?'<div class="gdn-facts">'+L.map(t=>'<div>'+t+'</div>').join("")+'</div>':"";}
function factsList(C,f){
  const c=f.crop,m=c.more||{},L=[];
  if(!f.x&&c.ncs){
    const W={S:"from seed",T:"from young plants",B:"from sets",C:"from crowns",Tu:"from tubers"},d=c.ncs.days||{};
    const ds=Object.keys(d).map(k=>d[k]+(/^[\d–-]+$/.test(d[k])?" days":"")+" "+(W[k]||"")).join(" · ");
    if(ds)L.push('🧺 Ready to pick: '+esc(ds)+' '+badge(C,"ncs"));
    if(c.ncs.space)L.push('📏 Space: '+esc(c.ncs.space)+' inches between plants '+badge(C,"ncs"));
    if(c.ncs.note)L.push('📝 '+esc(plain(c.ncs.note.replace(/^\*+\s*/,"")))+' '+badge(C,"ncs"));
  }else{
    if(c.days&&c.days.v)L.push('🧺 Ready to pick: '+esc(c.days.v)+' days '+badge(C,c.days.sure,c.days.src));
    const s=c.space||{};
    if(s.inRow&&s.inRow.v)L.push('📏 Space: '+esc(s.inRow.v)+' inches between plants '+badge(C,s.inRow.sure,s.inRow.src));
    else if(s.sqft&&s.sqft.v)L.push('📏 '+esc(s.sqft.v)+' per square foot '+badge(C,s.sqft.sure,s.sqft.src));
    if(c.harvest&&c.harvest.v&&c.harvest.v.text)L.push('🗓 Picking time: '+esc(c.harvest.v.text)+' '+badge(C,c.harvest.sure,c.harvest.src));
    if(c.firstCrop&&c.firstCrop.v)L.push('⏳ First harvest in year '+esc(c.firstCrop.v)+' '+badge(C,c.firstCrop.sure,c.firstCrop.src));
    if(c.fit&&c.fit.v==="poor")L.push('⚠️ A poor fit here'+(c.fitWhy&&c.fitWhy.v?': '+esc(plain(c.fitWhy.v)):'')+' '+badge(C,c.fit.sure,c.fit.src));
    if(c.hardyHere&&c.hardyHere.v===false)L.push('❄️ '+esc(plain(c.hardyHere.note||"Not hardy outdoors here"))+' '+badge(C,c.hardyHere.sure,c.hardyHere.src));
    if(c.noWindow&&c.noWindow.v)L.push('🪴 '+esc(plain(c.noWindow.v))+' '+badge(C,c.noWindow.sure,c.noWindow.src));
    if(c.unverified)L.push('🤔 No trusted source gives dates for this crop yet; its dates are best guesses.');
    (c.notes||[]).forEach(n=>{if(n&&n.v)L.push('📝 '+esc(plain(n.v))+' '+badge(C,n.sure,n.src));});
  }
  const info=C.S.startInfo(c,f.pack),st=m.start&&m.start.v;
  if(st==="direct")L.push('🚫 Never start indoors: '+esc(plain(info.why||"it doesn't like being moved"))+' '+badge(C,m.start.whySure||m.start.sure,m.start.src));
  if(st==="vegetative")L.push('🥔 '+esc(plain(info.why))+'.');
  if(info.prep)L.push('🫘 Before sowing: '+esc(plain(info.prep))+' '+badge(C,info.prepSure,info.prepSrc));
  if(m.heatMat&&(m.heatMat.v==="yes"||m.heatMat.v==="mild"))L.push('🔥 Sprout the seed on a heat mat'+(Array.isArray(m.heatMat.setF)?' at '+m.heatMat.setF[0]+'–'+m.heatMat.setF[1]+'°F':'')+'. '+badge(C,m.heatMat.sure,m.heatMat.src));
  else if(m.heatMat&&m.heatMat.v==="optional")L.push('🔥 A heat mat helps it sprout but isn\'t needed. '+badge(C,m.heatMat.sure,m.heatMat.src));
  const cool=(C.H.NOTE_RULES||[]).find(r=>r.id==="coolroom");
  if(cool&&cool.crops.indexOf(c.id)>=0)L.push('❄️ June 1 – September 15: sprout this seed in a cool room (75°F or less). Warm soil keeps it from coming up. '+badge(C,cool.sure,cool.src));
  return L;
}
function fmtV(v){
  if(v==null)return "";
  if(Array.isArray(v))return v.join("–");
  if(typeof v==="object"){const p=[];if(v.min!=null)p.push("from "+v.min+"°F");if(Array.isArray(v.best))p.push("best "+v.best.join("–")+"°F");if(v.cls)p.push(v.cls);if(v.text)p.push(v.text);return p.join(", ")||"";}
  return String(v);
}
const FIELD={weeks:"Weeks as a seedling",germ:"Sprouting temperature",emerge:"Days to come up",heatMat:"Heat mat",light:"How deep to sow",frost:"Frost",seedYears:"How long seed keeps",nightMinF:"Coldest night for seedlings",start:"How to start it",days:"Days to pick",inRow:"Spacing",rows:"Row spacing"};
function conflictsHTML(C,f,notes){
  const L=[],c=f.crop,m=c.more||{};
  const one=(label,val,cf)=>{(Array.isArray(cf)?cf:[cf]).forEach(x=>{if(!x)return;const a=val&&val.src?srcName(C,val.src)+": "+(fmtV(val.v)||"as shown"):"",b=srcName(C,x.src)+": "+(x.v!==undefined?fmtV(x.v):plain(x.note||"says otherwise"));
    L.push('<div>'+esc(label)+' — '+esc(plain(a?a+" · "+b:b))+'</div>');});};
  Object.keys(m).forEach(k=>{if(m[k]&&m[k].conflict)one(FIELD[k]||k,m[k],m[k].conflict);});
  if(f.x){if(c.conflict)one("Dates",null,c.conflict);if(c.days&&c.days.conflict)one(FIELD.days,c.days,c.days.conflict);const s=c.space||{};["inRow","rows"].forEach(k=>{if(s[k]&&s[k].conflict)one(FIELD[k],s[k],s[k].conflict);});
    if(c.fitWhy&&c.fitWhy.conflict)one("Where to plant it",c.fitWhy,c.fitWhy.conflict);}
  (notes||[]).forEach(n=>{if(n.conflict)L.push('<div>Greenhouse — '+esc(plain(n.conflict))+'</div>');});
  return L.length?'<details class="gdn-late"><summary>Where sources disagree ('+L.length+')</summary><div class="gdn-sub">Both are kept; nothing is picked for you silently.</div>'+L.join("")+'</details>':"";
}
function cardHTML(C,id){
  const f=findCrop(C,id);
  if(!f)return '<button class="gdn-btn sm" onclick="gdnBack()">← Back</button><div class="gdn-empty">'+(FILES.extra.ok()?'That crop isn\'t in the list.':'Loading…')+'</div>';
  const c=f.crop,on=picked(id),h=hasOf();
  let s='<div class="gdn-top"><button class="gdn-btn sm" onclick="gdnBack()">← '+(cardFrom==="week"?"This week":"Crops")+'</button>'
    +'<label class="gdn-tick"><input type="checkbox"'+(on?' checked':'')+(isMom()?'':' disabled')+' onchange="gdnPick('+q(id)+')"><span>Growing it this year</span></label></div>';
  s+='<div class="gdn-h2">'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</div>'+(f.my?ownHeadHTML(C,f):f.x?'<div class="gdn-sub">Not on NC State\'s calendar — each date says where it comes from.</div>':'');
  s+=LEGEND+(f.my?ownFactsHTML(C,f):factsHTML(C,f))+stepsHTML(C,f,id)+seedCardLine(id)+(f.my?ownWinsHTML(C,f):ownKindBtn(c));
  s+='<label class="gdn-tick every"><input type="checkbox"'+(every?' checked':'')+' onchange="gdnEvery()"><span>Show every way to start it (every greenhouse, frame and cover), not just what I have</span></label>';
  const G=rowsOnCard(C,f);
  const texts=(c.win||[]).concat(c.plantWhen||[]).filter(w=>w&&!isMd(w.from)&&!w.like&&w.text);   // months or words only: shown, no reminder
  const tplace=w=>w.where==="indoors"?"indoors":w.how==="seed"?"seed":"plant";
  texts.forEach(w=>{if(!G[tplace(w)])G[tplace(w)]=[];});
  let g='';
  PLACES.forEach(([p,em,l])=>{
    const L=G[p]||[];if(!L.length&&!texts.some(w=>tplace(w)===p))return;
    g+='<div class="gdn-place"><div class="gdn-ph">'+em+' '+esc(l)+'</div>';
    let lab=null;
    L.forEach(({r,label,whole})=>{if(label&&label!==lab){g+='<div class="gdn-lv">'+esc(label)+'</div>';lab=label;}g+=whole?wholeRowHTML(C,c,whole):rowHTML(C,c,f.x,label,r);});
    texts.filter(w=>tplace(w)===p).forEach(w=>{g+='<div class="gdn-row text" data-sure="'+esc(w.sure)+'"><div class="gdn-rw"><b>'+esc(SEAS[w.season]||w.season)+'</b> · '+esc(plain(w.text))+' '+badge(C,w.sure,w.src)+'</div><div class="gdn-note">No exact dates, so no reminder for this one.'+(w.note?' '+esc(plain(w.note)):'')+'</div></div>';});
    if(p==="gh"&&!every&&h.gh&&h.gh!=="none"&&!(f.my&&!c._bp)){const N=C.H.ghNotes(f.my?ownGhCrop(c):c,f.pack,prof(C),h);if(N.length)g+='<div class="gdn-ghn">'+N.map(n=>'<div>'+esc(plain(n.text))+' '+badge(C,n.sure,n.src)+'</div>').join("")+'</div>';}
    g+='</div>';
  });
  s+=g?'<div class="gdn-grid">'+g+'</div>':'<div class="gdn-empty">'+(f.my&&!ownAnyWin(C,f)?'No planting windows yet — add a window to get reminders.':'No planting dates for this one'+(every?'':' with what you have')+'.')+'</div>';
  if(!every){
    const hidden=C.S.rowsFor(c,f.pack,prof(C),{}).some(r=>r.place==="indoors")&&!h.shelf;
    if(hidden)s+='<div class="gdn-hint">💡 This one can be started indoors under lights. Tick a light shelf in ⚙ My garden, or turn on "Show every way".</div>';
    s+='<div class="gdn-hint">Turn on "Show every way" to see what a heated or unheated greenhouse, a cold frame or covers would allow.</div>';
  }
  s+=conflictsHTML(C,f.my?(f.crop._bp||{crop:{more:{}},x:true}):f,(!every&&h.gh&&h.gh!=="none"&&!(f.my&&!c._bp))?C.H.ghNotes(f.my?ownGhCrop(c):c,f.pack,prof(C),h):[]);
  if(f.my)s+=ownRemoveHTML(C,f);
  return s;
}

// GARDENWXHOOK_START — 🌦 the weather on the page (plan step 4; her yes 2026-12-02 to the forecast while the Garden page is open,
// for Mom or Dad, never a kid's device or the NOW line). gardenwxpage.js draws it and owns the fetch, the device copy (HA_LS, an
// hour, never Firebase) and its gdwx… handlers; this block only hands it the page (WXP) and what the family grows (wxCtx).
// The one write is the spot: garden/place through put() (Mom only, GD_MOM; dry run writes nothing), lat/lon rounded to 2 decimals
// by gardenwxpage.withLoc before put sees them. Nothing about the forecast goes through put(). No listener is added.
const WXP={can:()=>can(),isMom:()=>isMom(),dry:()=>dry(),today:()=>today(),place:()=>gd.place,placeNext:()=>placeNext(),
  putPlace:n=>{const X=window.HA_GARDEN_WXPAGE,s=X&&X.locOf(n);if(n&&(n.lat!=null||n.lon!=null)&&!s)return false;   // only a rounded spot
    if(s){n.lat=s.lat;n.lon=s.lon;}return put("garden/place",n);},
  redraw:()=>{if(onPage()){if(!busy())draw();}else if(nowAsked)nowRepaint();},go:k=>gdnSec(k),   // off the page: Home Base, when the answer is in
  home:()=>momOk()&&!dadOk()};   // GARDENFROSTNOW: the NOW line's fetch is Mom's own device only (never Dad's link)
function wxPage(){   // gardenwxpage.js for Mom or Dad, bound to this page; null while it loads (or on any other device)
  if(!can())return null;
  if(!FILES.wxpage.ok()){need("wxpage");return null;}
  const X=window.HA_GARDEN_WXPAGE;X.bind(WXP);return X;
}
function wxSpot(){const p=gd.place;return !!(p&&typeof p.lat==="number"&&typeof p.lon==="number");}
function wxWeek(C,w){
  const X=wxPage();if(!X)return "";
  if(!wxSpot())return X.weekHTML({});   // "Weather is off": gardenwx.js is not loaded and nothing is asked
  if(!FILES.wx.ok()){need("wx");   // the rules file loads only once a spot is saved
    return fst.wx==="fail"?'<div class="gdn-msg">Couldn\'t load the garden weather. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>':X.weekHTML({});}
  return X.weekHTML(wxCtx(C,w));
}
function wxPlace(){const X=wxPage();return X?X.placeHTML():"";}
// what the weather lines need: the crops out now (a planting says where; a pick with no planting is "if you have them out", and
// only while it could really be outside — wxMayBeOut) and the sow / plant-out jobs due now
const WX_WHERE={gh:"gh",frame:"frame",cover:"tunnel",wow:"wow"};
function wxCtx(C,w){
  const W=window.HA_GARDEN_WX,h=hasOf(),P=gd.plantings||{},crops=[],had={};
  const hasIt=w=>w==="gh"?!!(h.gh&&h.gh!=="none"):w==="frame"?!!h.frame:w==="tunnel"?!!h.tunnel:true;
  Object.keys(P).forEach(pid=>{const p=P[pid];if(!p||!p.crop||(p.did&&p.did.done))return;
    const f=findCrop(C,p.crop);if(!f)return;had[p.crop]=1;
    if(p.how==="indoors"&&!(p.did&&isIso(p.did.out)))return;   // still indoors: no frost worry
    let w=WX_WHERE[p.how]||"open";if(!hasIt(w))w="open";   // a greenhouse she hasn't ticked under What you have: judged as open (the colder answer)
    crops.push({crop:f.crop,where:w,planted:true});});
  let held=0;const t=today();
  Object.keys(livePicks()).forEach(id=>{if(had[id])return;const f=findCrop(C,id);if(!f)return;
    if(wxMayBeOut(C,f,id,t))crops.push({crop:f.crop,where:"open",planted:false});else held++;});
  const jobs=[];
  if(w)w.last.concat(w.open).forEach(it=>{const pl=it.row&&it.row.place,job=pl==="seed"?"sow":pl==="plant"?"plantout":"";if(!job)return;
    const f=findCrop(C,it.crop);if(f)jobs.push({id:it.crop,crop:f.crop,name:it.name,emoji:it.emoji,job});});
  return {W,GH:C.H,has:h,crops,jobs,held,srcName:code=>srcName(C,code)};
}
// a picked crop with no planting could be outside (the hub's rule 2026-12-03, after the Dec 1 strip told her to cover peppers
// and edamame months before they go out): from the day one of its seed-in-the-ground or plant-out windows opens, until —
//   a warm-season crop (cool:false): the family's first-freeze date after that window (it stays out until frost ends it);
//   any other crop: the window's last day plus the longest days to harvest NC State gives for that way (no number: the last day).
// Picks with a planting are not asked: a planting marked out is always judged.
function wxMayBeOut(C,f,id,t){
  const c=f.crop,ff=prof(C).firstFreeze,Y=+t.slice(0,4);
  const dd=k=>{const m=String(((c.ncs||{}).days||{})[k]||"").match(/\d+/g);return m?Math.max.apply(null,m.map(Number)):0;};
  return weekRows(C,id).some(r=>{
    if((r.place!=="seed"&&r.place!=="plant")||!isMd(r.from)||!isMd(r.to))return false;
    for(const y of [Y-1,Y]){
      const a=y+"-"+r.from,b=(r.to<r.from?y+1:y)+"-"+r.to;
      let e=addDays(b,dd(r.place==="seed"?"S":"T"));
      if(c.cool===false&&isMd(ff)){e=b.slice(0,4)+"-"+ff;if(e<b)e=(+b.slice(0,4)+1)+"-"+ff;}
      if(a<=t&&t<=e)return true;
    }
    return false;});
}
// GARDENWXHOOK_END

// GARDENFROSTNOW_START — ❄️ frost tonight on Home Base's 🔴 NOW (plan §1 "🔴 NOW on Home Base" lists "frost tonight"; §4.9 "only
// when Garden or Home Base is open (no background timer)"; her "do all of them" 2026-12-03, after the hub told her the forecast
// would then be fetched while Home Base is open; the hub's gate 2026-12-03). gardenwxpage.js's nowLine makes the call — the same
// as This week's short line — and owns the fetch (one try an hour with This week, kept on this device, never Firebase).
// THE GATE, checked before either weather file loads (Home Base stays light): Mom's own device (not Dad's link), not a dry run,
// the Garden area on, a spot saved, at least one crop out in the open (wxCtx: a planting marked out, or a pick while it could
// really be outside), and the family's frost season by their own dates (prof: theirs where they changed them). Past it,
// gardenwxpage.js (~19 KB gzip) and gardenwx.js (~24 KB gzip) load; gardengh.js is already loaded by wake(). Never in wake().
// frostNow(ask) → {sig, line}: sig is "" (gate shut), "…" (files loading), "-" (no line) or the line's text — nowSig uses it, so
// Home Base repaints when the files arrive and again when the answer does (WXP.redraw). ask false: the device copy only.
const FROST_PAD=30;   // CHOICE (the hub's, 2026-12-03): days either side of the family's median frost dates that still count as
                      // frost season — NOAA's 1-in-10 dates usually sit 2–3 weeks from the median, so 30 leaves room
function frostAreaOn(){try{return typeof gardenOn!=="function"||!!gardenOn();}catch(e){return true;}}   // index.html's area switch
// frostSeason(C, t): false only between max(last frost, safe) + FROST_PAD and first frost − FROST_PAD (the year's middle, by the
// family's own dates); a date it can't read → true (can't tell: the gate stays open). Works when the frost-free stretch crosses
// New Year (south of the equator) too.
function frostSeason(C,t){
  let pr=null;try{pr=prof(C);}catch(e){pr=null;}
  if(!pr||!isMd(pr.lastFrost)||!isMd(pr.firstFrost)||!/^\d{4}-\d\d-\d\d$/.test(t))return true;
  const sp=isMd(pr.safe)&&pr.safe>pr.lastFrost&&!(pr.lastFrost>pr.firstFrost)?pr.safe:pr.lastFrost,Y=+t.slice(0,4);
  const a=addDays(Y+"-"+sp,FROST_PAD),b=addDays(Y+"-"+pr.firstFrost,-FROST_PAD);
  if(sp<pr.firstFrost)return !(a<=t&&t<=b);   // spring before fall in the calendar year: quiet in the middle
  return !(t>=a||t<=b);                        // the frost-free stretch crosses New Year
}
function frostGate(C){
  if(!momOk()||dadOk()||dry()||!frostAreaOn()||!wxSpot())return null;
  const c=wxCtx(C,null);
  if(!c.crops.some(x=>x.where==="open"))return null;
  return frostSeason(C,today())?c:null;
}
function frostNow(ask){
  const C=core();if(!C||!allSeen())return {sig:"",line:null};
  let c=null;try{c=frostGate(C);}catch(e){c=null;}
  if(!c)return {sig:"",line:null};
  if(!FILES.wxpage.ok()||!FILES.wx.ok()){if(ask){need("wxpage");need("wx");}return {sig:"…",line:null};}   // their onload calls changed()
  c.W=window.HA_GARDEN_WX;const X=window.HA_GARDEN_WXPAGE;X.bind(WXP);
  let line=null;try{line=X.nowLine(c,ask?undefined:{ask:false})||null;}catch(e){line=null;}
  return {sig:line?line.text:"-",line};
}
// GARDENFROSTNOW_END

// ── ⚙ My garden ──
function mineHTML(C){
  const p=gd.place||{},h=hasOf(),dis=isMom()?'':' disabled',base=C.S.profileDefault(C.B),pr=prof(C);
  let s=isMom()?'':'<div class="gdn-msg">Mom sets these up.</div>';
  s+='<div class="gdn-h3">📍 Where</div><input class="gdn-in" id="gdn-zip" inputmode="numeric" maxlength="5" placeholder="ZIP code" value="'+esc(p.zip||"")+'"'+dis+' onchange="gdnZip(this.value)">'
    +'<div class="gdn-sub">Dates are NC State\'s Central North Carolina (Piedmont) calendar. Calendars for other areas come later.</div>';
  s+=wxPlace();   // GARDENWXHOOK: where the garden is, for the weather (Mom saves it; Dad sees it)
  s+='<div class="gdn-h3">❄️ Frost dates</div><div class="gdn-sub">Preloaded from long-term weather records (NOAA 1991–2020) for central North Carolina. Change any to match your yard. They don\'t move NC State\'s planting dates; play it safe uses the "safe for tender plants" day.</div>';
  FROST.forEach(([k,l,why])=>{
    const v=pr[k]||"01-01",mine=p.frost&&isMd(p.frost[k]);
    const sel=(id,cur,max)=>'<select class="gdn-in" id="'+id+'"'+dis+' onchange="gdnFrostSel('+q(k)+')">'+Array.from({length:max},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===cur?' selected':'')+'>'+(max===12?MON[n-1]:n)+'</option>').join("")+'</select>';
    s+='<div class="gdn-set"><div class="gdn-sl"><b>'+esc(l)+'</b>'+(mine?' '+badge(C,"yours"):'')+'<div class="gdn-sub">'+esc(why)+(mine?' Built-in: '+esc(fmtMd(base[k])):'')+'</div></div><div>'+sel("gdn-fm-"+k,+v.slice(0,2),12)+sel("gdn-fd-"+k,+v.slice(3),31)
      +(mine&&isMom()?' <button class="gdn-btn sm" onclick="gdnFrost('+q(k)+',null)">↩</button>':'')+'</div></div>';
  });
  s+='<div class="gdn-h3">🛡 Play it safe</div><label class="gdn-tick"><input type="checkbox"'+(p.safeMode?' checked':'')+dis+' onchange="gdnSafe()"><span>Hold tomatoes, peppers and other frost-tender plants until '+esc(fmtMd(pr.safe))+' before planting them out</span></label>';
  s+='<div class="gdn-h3">🧰 What you have</div><div class="gdn-sub">Tick what you have. Each crop card then shows the ways to start it that work for you. Nothing is ticked until you tick it.</div>';
  const tick=([k,em,l])=>'<label class="gdn-tick"><input type="checkbox"'+(h[k]?' checked':'')+dis+' onchange="gdnHas('+q(k)+',this.checked)"><span>'+em+' '+esc(l)+'</span></label>';
  s+=TICKS.slice(0,2).map(tick).join("");
  const opt=(L,cur)=>L.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===(cur||L[0][0])?' selected':'')+'>'+esc(l)+'</option>').join("");
  s+='<div class="gdn-set"><div class="gdn-sl"><b>🏠 Greenhouse</b></div><select class="gdn-in" id="gdn-gh"'+dis+' onchange="gdnHas(\'gh\',this.value)">'+opt(GH_LV,h.gh||"none")+'</select></div>';
  if(h.gh&&h.gh!=="none"){
    s+='<div class="gdn-set"><div class="gdn-sl">What it\'s made of</div><select class="gdn-in"'+dis+' onchange="gdnHas(\'glazing\',this.value)">'+opt(GLAZE,h.glazing||"")+'</select></div>';
    s+='<div class="gdn-set"><div class="gdn-sl">Row cover inside it</div><select class="gdn-in"'+dis+' onchange="gdnHas(\'cover\',this.value)">'+opt(INCOVER,h.cover||"none")+'</select></div>';
  }
  s+=TICKS.slice(2).map(tick).join("");
  return s+spacesHTML(C);   // GARDENSPACESPAGE
}
function placeNext(){const n=clone(gd.place||{});n.pack="nc-central";n.ts=Date.now();return n;}

// ── what the buttons do ──
function gdnSec(k){sec=tabKey(k)||"week";hvForm=null;hvMsg="";hvPrice=null;hvPMsg="";hvOffer=null;hvAll=false;card=null;chain=null;stepAt=null;edit=null;startAt=null;msg="";seedForm=null;seedTest=null;placeForm=null;shopAsk=null;ownForm=null;ownEdit=false;ownWin=null;stepForm=null;upAt=null;spcForm=null;spcMsg="";wkMsg="";mapShut();spShut();if(sec==="seeds")need("extra");remember();draw();}
function gdnOpen(id){cardFrom=card?cardFrom:sec;card=id;chain=null;stepAt=null;edit=null;msg="";const C=core();if(C&&!findCrop(C,id))need("extra");ownEdit=false;ownWin=null;stepForm=null;upAt=null;draw();try{window.scrollTo(0,0);}catch(e){}}
function gdnBack(){if(chain){chain=null;stepAt=null;draw();return;}card=null;edit=null;ownEdit=false;ownWin=null;stepForm=null;sec=cardFrom||"crops";draw();}
function gdnChain(pid){if(!(gd.plantings||{})[pid])return;chainFrom=card?"card":sec;chain=pid;stepAt=null;startAt=null;need("flow");draw();try{window.scrollTo(0,0);}catch(e){}}
function gdnStepAsk(pid,st){if(!(gd.plantings||{})[pid]||!(DID[st]||st==="done"||st==="again"))return;stepAt=pid+"|"+st;startAt=null;draw();}
function gdnStepNo(){stepAt=null;draw();}
// a step marked done = ONE field, garden/plantings/<pid>/did/<step>; everything after it re-plans from that day
function gdnStepSave(iso){
  if(!stepAt)return;
  const i=stepAt.indexOf("|"),pid=stepAt.slice(0,i),st=stepAt.slice(i+1),p=(gd.plantings||{})[pid];
  stepAt=null;
  if(!p){draw();return;}
  if(!isIso(iso)){try{iso=(document.getElementById("gdn-sd")||{}).value;}catch(e){}}
  const t=today(),s0=startOf(p);
  if(!isIso(iso)||iso>t)iso=t;
  if(st!=="again"&&isIso(s0)&&iso<s0)iso=s0;   // never before it was started
  const C=core(),f=C&&findCrop(C,p.crop),name=f?f.crop.name:p.crop;
  if(st==="again"){
    const k=startField(p)||"sown",did={},id=rid();did[k]=iso;
    const v={crop:p.crop,year:+iso.slice(0,4)<+p.year?+iso.slice(0,4):p.year,season:p.season,how:p.how,key:p.key,did,ts:Date.now()};
    if(put("garden/plantings/"+id,v))undo={path:"garden/plantings/"+id,text:"✓ "+name+": another batch, "+fmtIso(iso)};
  }else{
    const k=st==="done"?"done":DID[st];
    if(k){const path="garden/plantings/"+pid+"/did/"+k;
      if(put(path,iso))undo={path,text:(st==="done"?"🏁 "+name+": finished":doneWord({step:st,act:""})+" — "+name)+", "+fmtIso(iso)};}
  }
  flowNeed();draw();
}
function gdnStepUndo(pid,k){
  const p=(gd.plantings||{})[pid];
  if(!p||["up","potted","harden","out","thinned","first","done"].indexOf(k)<0||k===startField(p))return;
  put("garden/plantings/"+pid+"/did/"+k,null);undo=null;draw();
}
function gdnRemove(pid){
  const p=(gd.plantings||{})[pid];if(!p||!/^[A-Za-z0-9_-]+$/.test(String(pid)))return;
  const v=clone(p),C=core(),f=C&&findCrop(C,p.crop),path="garden/plantings/"+pid;
  if(put(path,null))undo={path,val:v,text:"🗑 Removed "+(f?f.crop.name:p.crop)+" ("+startWords(p)+")"};
  chain=null;stepAt=null;draw();
}
function gdnEvery(){every=!every;draw();}
function gdnPick(id){
  if(!isMom()||!/^[a-z0-9-]+$/.test(String(id)))return;
  put("garden/picks/"+id,picked(id)?null:{on:true,ts:Date.now()});
  xNeed();draw();
}
function gdnSeason(id,which){
  if(!isMom()||!picked(id))return;
  const v={on:true,ts:(typeof gd.picks[id].ts==="number"&&gd.picks[id].ts)||Date.now()};   // keep when it was picked (GARDENSTEPS B2)
  if(which==="spring")v.spring=true;else if(which==="fall")v.fall=true;
  put("garden/picks/"+id,v);draw();
}
function gdnFind(v){
  q0=String(v||"").trim();
  if(q0&&!more){more=true;need("extra");try{const m=document.getElementById("gdn-more");if(m&&m.style)m.style.display="";}catch(e){}}
  let L=null;try{L=root&&root.querySelectorAll?root.querySelectorAll(".gdn-crow"):null;}catch(e){}
  if(L&&L.length){const t=q0.toLowerCase();L.forEach(e=>{e.style.display=!t||String(e.getAttribute("data-n")).indexOf(t)>=0?"":"none";});}
  else draw();
}
function gdnMoreToggle(){more=!more;if(more)need("extra");draw();}
function gdnStartAsk(id){if(!lineMap[id])return;startAt=id;stepAt=null;draw();}
function gdnStartNo(){startAt=null;draw();}
function gdnStartSave(iso){
  const L=lineMap[startAt];if(!L){startAt=null;draw();return;}
  if(!isIso(iso)){try{iso=(document.getElementById("gdn-sd")||{}).value;}catch(e){}}
  if(!isIso(iso)||iso>today())iso=today();
  const did={};did[START_F[L.row.act]||"sown"]=iso;
  const id=rid();
  if(put("garden/plantings/"+id,{crop:L.crop,year:L.year,season:L.season,how:L.row.place,key:L.key,did,ts:Date.now()}))
    undo={path:"garden/plantings/"+id,text:"✓ "+L.name+": "+(PLACE_SHORT[L.row.place]||L.row.place)+", "+fmtIso(iso)};
  startAt=null;flowNeed();draw();
}
function gdnSnooze(id){
  const L=lineMap[id];if(!L)return;
  const back=addDays(today(),7),path="garden/snooze/"+L.crop+"/"+L.key;
  if(put(path,back))undo={path,text:"💤 "+L.name+" is back on "+fmtIso(back)};
  draw();
}
function gdnUndoIt(){if(undo)put(undo.path,undo.val===undefined?null:undo.val);undo=null;draw();}
function gdnEditAsk(crop,key,from,to){if(!isMom()||MY_RE.test(String(crop)))return;edit={crop,key,from,to};msg="";draw();}
function gdnEditNo(){edit=null;msg="";draw();}
function gdnEditSave(from,to){
  const C=core();if(!edit||!C||!isMom())return;
  const v=id=>{try{return +(document.getElementById(id)||{}).value;}catch(e){return NaN;}};
  const md=(m,d)=>(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
  if(from===undefined){from=md(v("gdn-efm"),v("gdn-efd"));to=md(v("gdn-etm"),v("gdn-etd"));}
  const f=isMd(from)&&C.S.mdNorm(from),t=isMd(to)&&C.S.mdNorm(to);
  if(!f||!t){msg="That isn't a real day — pick another.";draw();return;}
  put("garden/dates/"+edit.crop+"/"+edit.key,{from:f,to:t,by:role,ts:Date.now()});
  edit=null;msg="";draw();
}
function gdnPutBack(crop,key){if(!isMom())return;put("garden/dates/"+crop+"/"+key,null);draw();}
function gdnZip(v){if(!isMom())return;const z=String(v||"").replace(/\D/g,"").slice(0,5),n=placeNext();if(z.length===5)n.zip=z;else delete n.zip;put("garden/place",n);draw();}
function gdnFrost(k,md){
  const C=core();if(!C||!isMom()||!FROST.some(x=>x[0]===k))return;
  const n=placeNext(),base=C.S.profileDefault(C.B),v=md?C.S.mdNorm(md):null;
  n.frost=Object.assign({},n.frost||{});
  if(!v||v===base[k])delete n.frost[k];else n.frost[k]=v;
  if(!Object.keys(n.frost).length)delete n.frost;
  put("garden/place",n);draw();
}
function gdnFrostSel(k){
  let m=NaN,d=NaN;try{m=+document.getElementById("gdn-fm-"+k).value;d=+document.getElementById("gdn-fd-"+k).value;}catch(e){}
  if(!(m>=1&&m<=12&&d>=1&&d<=31))return;
  const C=core(),md=(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
  if(C&&!C.S.mdNorm(md)){msg="That isn't a real day — pick another.";draw();return;}
  gdnFrost(k,md);
}
function gdnSafe(){if(!isMom())return;const n=placeNext();if(n.safeMode)delete n.safeMode;else n.safeMode=true;put("garden/place",n);draw();}
function gdnHas(k,v){
  if(!isMom())return;
  const n=placeNext(),h=Object.assign({},n.has||{});
  if(k==="gh"){if(GH_LV.some(x=>x[0]===v)&&v!=="none")h.gh=v;else{delete h.gh;delete h.glazing;delete h.cover;}}
  else if(k==="glazing"){if(GLAZE.some(x=>x[0]===v)&&v)h.glazing=v;else delete h.glazing;}
  else if(k==="cover"){if(INCOVER.some(x=>x[0]===v)&&v!=="none")h.cover=v;else delete h.cover;}
  else if(TICKS.some(x=>x[0]===k)){if(v)h[k]=true;else delete h[k];}
  else return;
  n.has=h;put("garden/place",n);draw();
}
function gdnRetry(){Object.keys(fst).forEach(k=>{if(fst[k]==="fail")delete fst[k];});wake();draw();}
// GARDENSEEDS_START — 🫘 Seeds, the Garden page's fourth tab (her words 2026-12-02: "Do we also have a shopping list and seed storage
// catalog? That would be another good feature to add." · "i do freeze my seeds to help them last longer"; her yes 2026-12-02 to: ONE
// Shopping List — the Kitchen one, lines marked 🌱 Garden; how much is left = Full · Some · A little · Empty, no counting; Dad can do
// everything here; Need to buy = picked crops only. And her standing rule "rememeber other perople have the other things": every kind
// of storage place is offered, each family names its own places, nothing is shaped around one freezer). PLAN_garden §4.15.
//   SEED LIFE = the packs' own seedYears (the years seed keeps in a cool, dry ROOM: Illinois Extension "Will My Seeds Still Grow?"
//   and Colorado State 7.221, with their sources and sureness; lettuce 3 where the two disagree, 6 vs 1; herbs and artichoke: no
//   figure, so no age label at all). By the kind of place:
//     cool dry room   past the years → "may be too old — test 10 seeds first"
//     freezer, fridge never "too old" from the room table: "keeps longer than the N years"; no number of our own — the sources
//                     opened 2026-12-02 (Colorado State 7.221, Illinois, Minnesota Extension, USDA ARS) give none for cold
//                     storage — so an older packet only gets the offer of a sprout test
//     warm or damp    "seed life is shorter here; test before you count on it"
//   SPROUT TEST (Illinois, read): 10 seeds on a damp paper towel; 10 sprout → sow as normal · 7–9 → sow thicker · 6 or fewer →
//   replace. A saved result settles that packet's label for a year from the day it was done (so a December test counts for the
//   January sowing). A packet's age is counted at the day the seed is needed (Need to buy) or today (the catalog).
//   THAW (Illinois, read: "allow to come to room temperature before opening"): a This week sowing line for a crop with a packet in
//   a freezer or fridge says so.
//   NEED TO BUY: a picked crop with no usable packet (none · only empty ones · too old by the room table or a failed sprout test),
//   soonest first; "by when" = the day its first start window opens, from the same rows This week uses (the family's own date
//   changes, what it has, the seasons picked). What to buy from the crop table's codes (S seed · T plants · B bulbs or sets ·
//   C crowns · Tu tubers / seed potatoes; a start indoors or a sowing is seed); a crop with no code (the extra crops): "seed or plants".
//   THE SHOPPING LIST: the same door Trips and Seasons use (trippack.js tpkShop): grFindDup / grHaveIt ask first ("already on the
//   list" · "already have it"), then grCreate({name},{k:"garden",lbl:"🌱 Garden"},null) — index.html's grSrcTxt shows the lbl. The
//   line's id is kept at garden/seedneed/<crop> so the button reads "On the Shopping List". When that line is later bought or
//   removed it is gone from the list, and the need line asks "Off the Shopping List — bought it?" (I have it — add the packet ·
//   To the list again); a packet added after the send settles it, so the old record is simply passed over (no extra write).
//   Dry run, or no Shopping List on this device: nothing is sent, and the page says so.
const SEED_KINDS=[["freezer","🧊","Freezer"],["fridge","❄️","Fridge"],["room","🏠","Cool dry room"],["warm","🌡","Warm or damp (shed, greenhouse)"]];
const SEED_LEFT=[["full","Full"],["some","Some"],["little","A little"],["empty","Empty"]];
const BUY_WORD={S:"seed",T:"plants",B:"bulbs or sets",C:"crowns",Tu:"tubers"};
function can(){return momOk()||dadOk();}
function seedsSeen(){return SEEDN.every(k=>seen[k]);}
function sid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function thisYear(){return +today().slice(0,4);}
function seedPutOk(a,val){
  if(!can())return false;
  if(a.length===4){if(!((gd.seeds||{})[a[2]]))return false;   // a field only on a packet that is there
    if(a[3]==="left")return SEED_LEFT.some(x=>x[0]===val);
    return val===null||(val&&typeof val==="object"&&isIso(val.day)&&Number.isInteger(val.n)&&val.n>=0&&val.n<=10);}
  if(val===null)return true;
  if(typeof val!=="object")return false;
  if(a[1]==="seeds")return typeof val.crop==="string"&&!!val.crop&&SEED_LEFT.some(x=>x[0]===val.left)&&Number.isInteger(val.year);
  if(a[1]==="seedplaces")return typeof val.name==="string"&&!!val.name.trim()&&SEED_KINDS.some(x=>x[0]===val.kind);
  return typeof val.gr==="string"&&!!val.gr;   // seedneed
}
function packets(crop){const S=gd.seeds||{};return Object.keys(S).filter(id=>S[id]&&(crop===undefined||S[id].crop===crop)).map(id=>Object.assign({id},S[id]));}
function placeOf(p){return (p&&p.place&&(gd.seedplaces||{})[p.place])||null;}
function kindOf(p){const pl=placeOf(p);return pl?pl.kind:"";}
function seedLife(C,id){const f=C&&findCrop(C,id),s=f&&((f.crop.more||{}).seedYears||f.crop.seedYears);return (s&&+s.v>0)?s:null;}
// {k, text, usable, test} — k: empty · tested · replace · none · cold · coldold · warm · old · ok — as it stands on day `on`
function testOn(C,t,on){return !!(t&&isIso(t.day)&&Number.isInteger(t.n)&&t.day<=on&&C.S.isoDay(on)-C.S.isoDay(t.day)<365);}
function seedLabel(C,p,on){
  on=isIso(on)?on:today();const year=+on.slice(0,4);
  if(!p||p.left==="empty")return {k:"empty",text:"",usable:false,test:false};
  const t=p.test;
  if(testOn(C,t,on)){
    const head="Sprout test "+fmtIso(t.day)+": "+t.n+" of 10 came up — ";
    if(t.n>=10)return {k:"tested",text:head+"sow as normal.",usable:true,test:false};
    if(t.n>=7)return {k:"tested",text:head+"sow thicker.",usable:true,test:false};
    return {k:"replace",text:head+"time to replace it.",usable:false,test:false};
  }
  const L=p.crop==="other"?null:seedLife(C,p.crop);
  if(!L)return {k:"none",text:"",usable:true,test:false};
  const n=+L.v,kind=kindOf(p),age=year-(+p.year||year),yrs=n+(n===1?" year":" years");
  if(kind==="freezer"||kind==="fridge"){
    const w=kind==="freezer"?"freezer":"fridge";
    return age>=n?{k:"coldold",text:"Kept in the "+w+" — keeps longer than the "+yrs+" seed keeps in a room. It's past that now, so a sprout test will tell you.",usable:true,test:true}
      :{k:"cold",text:"Kept in the "+w+" — keeps longer than the "+yrs+" seed keeps in a room.",usable:true,test:false};
  }
  if(kind==="warm")return {k:"warm",text:"Kept warm — seed life is shorter here; test before you count on it.",usable:true,test:true};
  if(age>=n)return {k:"old",text:"May be too old — test 10 seeds first.",usable:false,test:true};
  return {k:"ok",text:"Should keep through about "+((+p.year||year)+n-1)+".",usable:true,test:false};
}
function coldOf(crop){   // "freezer" | "fridge" | "" — for the thaw line on This week
  if(!seedsSeen())return "";
  const L=packets(crop).filter(p=>p.left!=="empty").map(kindOf);
  return L.indexOf("freezer")>=0?"freezer":L.indexOf("fridge")>=0?"fridge":"";
}
// the next time a row's window is open (or open now): {s, e} as "YYYY-MM-DD"
function nextOcc(C,r,t){
  const y=+t.slice(0,4),d=C.S.isoDay(t);
  for(let k=y-1;k<=y+1;k++){const s=k+"-"+r.from,e=(r.wraps?(k+1):k)+"-"+r.to;if(C.S.isoDay(e)>=d)return {s,e};}
  return null;
}
const START_ACTS=["sow","plant"];
function firstStart(C,id,t){   // the crop's first start window from today, from the rows This week uses
  let best=null;const R=weekRows(C,id);
  R.filter(r=>START_ACTS.indexOf(r.act)>=0||r.place==="indoors").forEach(r=>{
    const o=nextOcc(C,r,t);if(!o)return;
    if(r.to==="12-31"){const W=wholeOf(R,r);if(W&&W.a===r)o.e=(+o.e.slice(0,4)+1)+"-"+W.to;}   // a window across New Year is one window
    const open=o.s<=t,key=open?t:o.s;
    if(!best||key<best.key||(key===best.key&&o.e<best.e))best={key,s:o.s,e:o.e,open,row:r};
  });
  return best;
}
function buyFor(C,id,t,st){   // what to buy, from the crop table's codes
  const f=findCrop(C,id);if(!f)return "seed or plants";
  if(f.x&&!(f.my&&!f.crop._bp))return "seed or plants";   // the extra crops carry no NC State code (a crop of her own from scratch: her windows say)
  st=st||firstStart(C,id,t);const r=st&&st.row;
  if(r&&(r.place==="indoors"||r.act==="sow"))return "seed";
  let code=r&&r.code;
  if(!code&&r){   // a greenhouse, frame or cover row has no code of its own: the plant-out row's, else the season's sowing row's
    const R=C.S.rowsFor(f.crop,f.pack,prof(C),{}).filter(o=>o.season===r.season&&o.code),P=R.find(o=>o.place==="plant")||R[0];code=P&&P.code;}
  if(code==="Tu"&&(f.crop._base||id)==="potato")return "seed potatoes";
  return BUY_WORD[code]||"seed or plants";
}
function needList(C,t){
  t=t||today();
  const out=[];
  Object.keys(gd.picks||{}).filter(picked).forEach(id=>{
    const f=findCrop(C,id);if(!f)return;
    const st=firstStart(C,id,t),on=st?st.key:t,P=packets(id);
    if(P.some(p=>seedLabel(C,p,on).usable))return;
    const why=!P.length?"none":P.every(p=>p.left==="empty")?"empty":"old";
    out.push({crop:id,name:f.crop.name,emoji:f.crop.emoji||"",why,st,word:buyFor(C,id,t,st),newest:P.reduce((m,p)=>Math.max(m,+p.ts||0),0)});
  });
  return out.sort((a,b)=>(a.st?a.st.key:"9999")<(b.st?b.st.key:"9999")?-1:(a.st?a.st.key:"9999")>(b.st?b.st.key:"9999")?1:a.name<b.name?-1:1);
}
function grItemsNow(){try{return (typeof grData!=="undefined"&&grData&&grData.items)||null;}catch(e){return null;}}
function listState(n){   // "" not sent · "on" its line is on the Shopping List · "gone" it was sent and the line is gone (bought?)
  const r=(gd.seedneed||{})[n.crop];
  if(!r||!r.gr||(+r.ts||0)<n.newest)return "";
  const I=grItemsNow();
  return !I||I[r.gr]?"on":"gone";
}
function shopName(n){return n.word==="seed potatoes"?"Seed potatoes":n.name+" ("+n.word+")";}
const WHY={none:"No seed on hand",empty:"Only an empty packet",old:"Packet may be too old"};
function needWhen(n){
  const st=n.st;if(!st)return "No start date with what you have";
  const where=PLACE_SHORT[st.row.place]||"start";
  return st.open?"Needed now — "+where+" is open until "+fmtIso(st.e):"Needed by "+fmtIso(st.s)+" — "+where;
}
function askHTML(key){
  const A=shopAsk;if(!A||A.key!==key)return "";
  const k=q(key);
  return '<div class="gdn-ask">'+(A.why==="on"?"🛒 This looks like it's already on the Shopping List.":"🏠 The house may already have this"+(A.txt?" ("+esc(A.txt)+")":"")+".")+'<div class="gdn-btns">'
    +(A.why==="on"&&A.dup&&key.charAt(0)!=="+"?'<button class="gdn-btn sm" onclick="gdnSeedShopSame()">It\'s the same one</button>':'')
    +(A.why==="have"&&key.charAt(0)!=="+"?'<button class="gdn-btn sm" onclick="gdnSeedAdd('+k+')">✓ We have it — add the packet</button>':'')
    +'<button class="gdn-btn sm" onclick="'+(key.charAt(0)==="+"?'gdnSeedOther(true)':'gdnSeedShop('+k+',true)')+'">Add it anyway</button><button class="gdn-btn sm" onclick="gdnSeedShopNo()">Not now</button></div></div>';
}
function needHTML(C){
  let h='<div class="gdn-h3">🛒 Need to buy</div>';
  if(!hasPicks())return h+'<div class="gdn-sub">Pick the crops you want in 🌱 Crops, and anything you have no seed for shows up here.</div>'+otherHTML();
  const L=needList(C);
  if(!L.length)h+='<div class="gdn-sub">Nothing to buy — every crop you picked has seed on hand.</div>';
  L.forEach(n=>{
    const s=listState(n),k=q(n.crop);
    h+='<div class="gdn-line need"><div class="gdn-lt"><b>'+(n.emoji?esc(n.emoji)+' ':'')+esc(n.name)+'</b> <span class="gdn-chip2">'+esc(n.word)+'</span></div>'
      +'<div class="gdn-act">'+esc(WHY[n.why])+'</div><div class="gdn-when">'+esc(needWhen(n))+'</div>';
    if(s==="on")h+='<div class="gdn-btns"><span class="gdn-onlist">🛒 On the Shopping List</span><button class="gdn-btn sm" onclick="gdnSeedAdd('+k+')">I have it — add the packet</button></div>';
    else if(s==="gone")h+='<div class="gdn-note">Off the Shopping List now — bought it?</div><div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnSeedAdd('+k+')">I have it — add the packet</button><button class="gdn-btn sm" onclick="gdnSeedShop('+k+')">🛒 To the list again</button></div>';
    else h+='<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnSeedShop('+k+')">🛒 To the Shopping List</button><button class="gdn-btn sm" onclick="gdnSeedAdd('+k+')">I have it — add the packet</button></div>';
    h+=askHTML(n.crop)+'</div>';
  });
  return h+otherHTML();
}
function otherHTML(){
  return '<div class="gdn-other"><div class="gdn-sl"><b>＋ Something else for the garden</b><div class="gdn-sub">Seed-starting mix, trays, labels — it goes on the same Shopping List.</div></div>'
    +'<div class="gdn-pick"><input class="gdn-in" id="gdn-so" maxlength="80" placeholder="What to buy"> <button class="gdn-btn sm main" onclick="gdnSeedOther()">🛒 Add</button></div>'+askHTML("+other")+'</div>';
}
function cropNameOf(C,p){if(p.crop==="other")return p.name||"Other";const f=C&&findCrop(C,p.crop);return f?f.crop.name:(p.name||p.crop);}
function lifeHTML(C,crop){
  const L=crop==="other"?null:seedLife(C,crop);
  if(!L)return '<div class="gdn-sub">No seed-life figure for this one, so no age label.</div>';
  const n=+L.v,c=L.conflict&&L.conflict.note?String(L.conflict.note).replace(/\b1 years\b/g,"1 year"):"";
  return '<div class="gdn-sub">Seed keeps about '+n+(n===1?' year':' years')+' in a cool, dry room '+badge(C,L.sure,L.src)
    +(c?'<br>The sources disagree ('+esc(c)+'), so a sprout test is the best check.':'')+'</div>';
}
function packetHTML(C,p){
  const pl=placeOf(p),kd=pl&&SEED_KINDS.find(x=>x[0]===pl.kind),lab=seedLabel(C,p),k=q(p.id);
  let h='<div class="gdn-pk'+(p.left==="empty"?' empty':'')+'"><div class="gdn-rw"><b>'+esc(p.variety||"(no variety)")+'</b> · '+esc(p.year)
    +(pl?' · '+(kd?kd[1]+' ':'')+esc(pl.name):'')+(p.from?' · from '+esc(p.from):'')+'</div>';
  if(p.note)h+='<div class="gdn-note">'+esc(p.note)+'</div>';
  h+='<div class="gdn-left">'+SEED_LEFT.map(([v,l])=>'<button class="gdn-chip'+(p.left===v?' on':'')+'" onclick="gdnSeedLeft('+k+','+q(v)+')">'+l+'</button>').join("")+'</div>';
  if(lab.text)h+='<div class="gdn-lab '+lab.k+'">'+esc(lab.text)+'</div>';
  if(seedTest===p.id)h+='<div class="gdn-pick">🌱 Sprout test on <input type="date" id="gdn-st" class="gdn-in" value="'+today()+'" max="'+today()+'"> <select class="gdn-in" id="gdn-sn">'
    +Array.from({length:11},(_,i)=>'<option value="'+i+'"'+(i===10?' selected':'')+'>'+i+'</option>').join("")+'</select> of 10 came up <button class="gdn-btn sm main" onclick="gdnSeedTestSave()">Save</button> <button class="gdn-btn sm" onclick="gdnSeedTestNo()">Cancel</button>'
    +'<div class="gdn-sub" style="width:100%">Put 10 seeds on a damp paper towel, fold it into a bag, keep it warm, and count after the days on the packet. 10 → sow as normal · 7–9 → sow thicker · 6 or fewer → replace.</div></div>';
  else h+='<div class="gdn-btns"><button class="gdn-btn sm" onclick="gdnSeedEdit('+k+')">✏️ Change</button>'+(lab.test?'<button class="gdn-btn sm" onclick="gdnSeedTestAsk('+k+')">🌱 Sprout test</button>':'')
    +'<button class="gdn-btn sm" onclick="gdnSeedRemove('+k+')">🗑 Remove</button></div>';
  if(seedForm&&seedForm.id===p.id)h+=formHTML(C);
  return h+'</div>';
}
function lastPlace(){const P=packets().filter(p=>p.place&&(gd.seedplaces||{})[p.place]).sort((a,b)=>(+b.ts||0)-(+a.ts||0));return P.length?P[0].place:"";}
function formHTML(C){
  const F=seedForm,p=F.id?((gd.seeds||{})[F.id]||{}):{},crop=F.id?cropNameOf(C,p):(F.crop?cropNameOf(C,{crop:F.crop}):"");
  const place=F.id?(p.place||""):lastPlace(),PL=gd.seedplaces||{};
  const names=[];packsFor(C).forEach(P=>P.crops.forEach(c=>names.push(c.name)));
  let h='<div class="gdn-form"><div class="gdn-h3">'+(F.id?'✏️ Change this packet':'＋ A packet of seed')+'</div>'
    +'<label>Crop <input class="gdn-in wide" id="gdn-pc" list="gdn-crops" maxlength="60" placeholder="🔎 Type to find a crop, or any name" value="'+esc(crop)+'"></label>'
    +'<datalist id="gdn-crops">'+names.map(n=>'<option value="'+esc(n)+'">').join("")+'</datalist>'
    +'<label>Variety <input class="gdn-in wide" id="gdn-pv" maxlength="60" placeholder="e.g. Cherokee Purple" value="'+esc(p.variety||"")+'"></label>'
    +'<div class="gdn-pick"><label>Packed for <input class="gdn-in" id="gdn-py" type="number" min="1990" max="'+(thisYear()+1)+'" value="'+esc(p.year||thisYear())+'" style="width:90px"></label>'
    +'<label>How much is left <select class="gdn-in" id="gdn-pl">'+SEED_LEFT.map(([v,l])=>'<option value="'+v+'"'+((p.left||"full")===v?' selected':'')+'>'+l+'</option>').join("")+'</select></label></div>'
    +'<label>Kept in <select class="gdn-in wide" id="gdn-pp"><option value="">(not set)</option>'+Object.keys(PL).filter(i=>PL[i]).map(i=>'<option value="'+esc(i)+'"'+(i===place?' selected':'')+'>'+esc(PL[i].name)+'</option>').join("")+'</select></label>'
    +(Object.keys(PL).length?'':'<div class="gdn-sub">Name your storage places below (freezer, fridge, a cupboard…) to pick one here.</div>')
    +'<label>Where it came from (optional) <input class="gdn-in wide" id="gdn-pf" maxlength="80" value="'+esc(p.from||"")+'"></label>'
    +'<label>Note (optional) <input class="gdn-in wide" id="gdn-pn" maxlength="200" value="'+esc(p.note||"")+'"></label>'
    +'<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnSeedSave()">Save</button><button class="gdn-btn sm" onclick="gdnSeedNo()">Cancel</button></div></div>';
  return h;
}
function placesHTML(){
  const PL=gd.seedplaces||{},ids=Object.keys(PL).filter(i=>PL[i]),used=id=>packets().some(p=>p.place===id);
  let h='<div class="gdn-h3">📍 Where seeds are kept</div><div class="gdn-sub">Name each place once, then pick it for a packet. The kind of place changes how long seed keeps.</div>';
  ids.forEach(id=>{const P=PL[id],kd=SEED_KINDS.find(x=>x[0]===P.kind)||["","",""];
    h+='<div class="gdn-set"><div class="gdn-sl"><b>'+esc(P.name)+'</b><div class="gdn-sub">'+kd[1]+' '+esc(kd[2])+'</div></div><div><button class="gdn-btn sm" onclick="gdnPlaceAsk('+q(id)+')">✏️</button>'
      +(used(id)?'':' <button class="gdn-btn sm" onclick="gdnPlaceRemove('+q(id)+')">🗑</button>')+'</div></div>';
    if(placeForm===id)h+=placeFormHTML(P);});
  if(placeForm==="new")h+=placeFormHTML({});
  else h+='<button class="gdn-btn sm" onclick="gdnPlaceAsk()">＋ A place</button>';
  return h;
}
function placeFormHTML(P){
  return '<div class="gdn-form"><label>Name <input class="gdn-in wide" id="gdn-qn" maxlength="40" placeholder="e.g. Freezer box, Fridge door, Shed tin" value="'+esc(P.name||"")+'"></label>'
    +'<label>Kind <select class="gdn-in wide" id="gdn-qk">'+SEED_KINDS.map(([v,em,l])=>'<option value="'+v+'"'+((P.kind||"room")===v?' selected':'')+'>'+em+' '+esc(l)+'</option>').join("")+'</select></label>'
    +'<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnPlaceSave()">Save</button><button class="gdn-btn sm" onclick="gdnPlaceNo()">Cancel</button></div></div>';
}
function seedsHTML(C){
  if(!seedsSeen())return '<div class="gdn-empty">Opening the seed list…</div>';
  let h=needHTML(C);
  h+='<div class="gdn-h3">🫘 My seeds</div>'+spBar();   // GARDENSEEDPHOTO: ↩ Undo after packets were saved from a photo
  if(spOn())h+=spPanel(C);
  else if(seedForm&&!seedForm.id)h+=formHTML(C);else h+='<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnSeedAdd()">＋ Add a packet</button>'
    +'<button class="gdn-btn sm" onclick="gdnSeedPhoto(\'packet\')">📷 From a photo</button><button class="gdn-btn sm" onclick="gdnSeedPhoto(\'receipt\')">🧾 From a receipt</button></div>';
  const by={};packets().forEach(p=>{const k=p.crop==="other"?"other:"+String(p.name||"").toLowerCase():p.crop;(by[k]=by[k]||[]).push(p);});
  const keys=Object.keys(by).sort((a,b)=>cropNameOf(C,by[a][0]).localeCompare(cropNameOf(C,by[b][0])));
  if(!keys.length)h+='<div class="gdn-sub">No packets yet. Add each packet you have, and the list above only asks for what you still need.</div>';
  keys.forEach(k=>{const L=by[k].sort((a,b)=>(+b.year||0)-(+a.year||0)),p0=L[0],f=p0.crop!=="other"&&findCrop(C,p0.crop);
    h+='<div class="gdn-sgrp"><div class="gdn-lt"><b>'+(f&&f.crop.emoji?esc(f.crop.emoji)+' ':'')+esc(cropNameOf(C,p0))+'</b> <span class="gdn-sub" style="margin:0">'+L.length+(L.length===1?' packet':' packets')+'</span></div>'
      +lifeHTML(C,p0.crop)+L.map(p=>packetHTML(C,p)).join("")+'</div>';});
  return h+placesHTML();
}
function seedCardLine(id){   // a crop's card: read-only; adding and changing packets happen on the Seeds tab only
  if(!seedsSeen())return "";
  const n=packets(id).length;
  return '<div class="gdn-seedline"><button class="gdn-btn sm" onclick="gdnSec(\'seeds\')">🫘 Seeds: '+(n?n+(n===1?' packet':' packets'):'none on hand')+' ›</button></div>';
}
// ── what the Seeds buttons do (Mom or Dad) ──
function cropIdFor(C,txt){
  const t=String(txt||"").trim().toLowerCase();if(!t)return null;
  for(const P of packsFor(C)){const c=P.crops.find(c=>c.name.toLowerCase()===t||c.id===t);if(c)return c.id;}
  return "";
}
function val(id){try{return String((document.getElementById(id)||{}).value||"").trim();}catch(e){return "";}}
function gdnSeedAdd(crop){if(!can())return;spShut();seedForm={crop:(crop&&/^[a-z0-9-]+$/.test(crop))?crop:""};seedTest=null;shopAsk=null;msg="";if(sec!=="seeds"){sec="seeds";card=null;chain=null;}draw();}
function gdnSeedEdit(id){if(!can()||!(gd.seeds||{})[id])return;seedForm={id};seedTest=null;msg="";draw();}
function gdnSeedNo(){seedForm=null;msg="";draw();}
function gdnSeedSave(){
  const C=core();if(!can()||!seedForm||!C)return;
  const txt=val("gdn-pc").slice(0,60),cid=cropIdFor(C,txt);
  if(cid===null){msg="Type which crop it is.";draw();return;}
  const old=seedForm.id?((gd.seeds||{})[seedForm.id]||null):null;
  let y=parseInt(val("gdn-py"),10);if(!(y>=1990&&y<=thisYear()+1))y=thisYear();
  const left=SEED_LEFT.some(x=>x[0]===val("gdn-pl"))?val("gdn-pl"):"full",pl=val("gdn-pp");
  const rec={crop:cid||"other",variety:val("gdn-pv").slice(0,60),year:y,left,place:(pl&&(gd.seedplaces||{})[pl])?pl:"",ts:old&&+old.ts?+old.ts:Date.now()};
  if(!cid)rec.name=txt;
  const fr=val("gdn-pf").slice(0,80),no=val("gdn-pn").slice(0,200);if(fr)rec.from=fr;if(no)rec.note=no;
  if(old&&old.test&&old.year===y)rec.test=clone(old.test);   // a sprout test belongs to that packet
  const id=seedForm.id||sid("s"),path="garden/seeds/"+id;
  if(put(path,rec)){undo=old?{path,val:clone(old),text:"✏️ Changed "+cropNameOf(C,rec)}:{path,text:"＋ "+cropNameOf(C,rec)+(rec.variety?" · "+rec.variety:"")};seedForm=null;msg="";}
  else msg="Couldn't save that one.";
  draw();
}
function gdnSeedLeft(id,v){if(!can()||!(gd.seeds||{})[id]||!SEED_LEFT.some(x=>x[0]===v))return;put("garden/seeds/"+id+"/left",v);draw();}
function gdnSeedTestAsk(id){if(!can()||!(gd.seeds||{})[id])return;seedTest=id;seedForm=null;draw();}
function gdnSeedTestNo(){seedTest=null;draw();}
function gdnSeedTestSave(day,n){
  const id=seedTest;seedTest=null;if(!can()||!id||!(gd.seeds||{})[id]){draw();return;}
  if(!isIso(day))day=val("gdn-st");if(!isIso(day)||day>today())day=today();
  n=n===undefined?parseInt(val("gdn-sn"),10):+n;if(!(Number.isInteger(n)&&n>=0&&n<=10)){draw();return;}
  const old=(gd.seeds[id]||{}).test,path="garden/seeds/"+id+"/test";
  if(put(path,{day,n}))undo={path,val:old?clone(old):undefined,text:"🌱 Sprout test saved: "+n+" of 10"};
  draw();
}
function gdnSeedRemove(id){
  const p=(gd.seeds||{})[id];if(!can()||!p||!/^[A-Za-z0-9_-]+$/.test(String(id)))return;
  const path="garden/seeds/"+id,v=clone(p);
  if(put(path,null))undo={path,val:v,text:"🗑 Removed "+cropNameOf(core(),p)+(p.variety?" · "+p.variety:"")};
  seedForm=null;seedTest=null;draw();
}
function gdnPlaceAsk(id){if(!can())return;placeForm=(id&&(gd.seedplaces||{})[id])?id:"new";draw();}
function gdnPlaceNo(){placeForm=null;draw();}
function gdnPlaceSave(){
  if(!can()||!placeForm)return;
  const name=val("gdn-qn").slice(0,40),kind=val("gdn-qk");
  if(!name||!SEED_KINDS.some(x=>x[0]===kind)){msg="Give the place a name.";draw();return;}
  const id=placeForm==="new"?sid("k"):placeForm;
  if(put("garden/seedplaces/"+id,{name,kind})){placeForm=null;msg="";}
  draw();
}
function gdnPlaceRemove(id){
  const P=(gd.seedplaces||{})[id];if(!can()||!P||packets().some(p=>p.place===id))return;
  const path="garden/seedplaces/"+id;
  if(put(path,null))undo={path,val:clone(P),text:"🗑 Removed the place "+P.name};
  placeForm=null;draw();
}
// the Shopping List's own door, the way Trips and Seasons use it
function shopCheck(name){let dup=null,have="";try{if(typeof grFindDup==="function")dup=grFindDup(name)||null;}catch(e){}try{if(typeof grHaveIt==="function")have=grHaveIt(name)||"";}catch(e){}return {dup,have};}
function shopReady(){
  if(dry()){msg="Dry run — nothing is sent to the Shopping List.";return false;}
  if(typeof grCreate!=="function"){msg="The Shopping List isn't on this device, so nothing was sent.";return false;}
  return true;
}
function shopSend(key,name,force){   // → the list line's id, "" if nothing was sent
  if(!force){const c=shopCheck(name);if(c.dup||c.have){shopAsk={key,name,why:c.dup?"on":"have",txt:c.have,dup:(c.dup&&c.dup.kind==="item"&&c.dup.id)||""};return "";}}
  shopAsk=null;let gid="";
  try{gid=grCreate({name:String(name).slice(0,80)},{k:"garden",lbl:"🌱 Garden"},null)||"";}catch(e){gid="";}
  if(gid)toast("🛒 "+name+" → Shopping List");else msg="The Shopping List didn't take it — try again.";
  return gid;
}
function gdnSeedShop(crop,force){
  const C=core();if(!can()||!C)return;
  const n=needList(C).find(x=>x.crop===crop);if(!n){shopAsk=null;draw();return;}
  msg="";if(!shopReady()){shopAsk=null;draw();return;}
  const gid=shopSend(crop,shopName(n),!!force);
  if(gid)put("garden/seedneed/"+crop,{gr:gid,ts:Date.now()});
  draw();
}
function gdnSeedShopSame(){   // it is already on the list: remember that line, add nothing
  const A=shopAsk;shopAsk=null;if(!can()||!A||!A.dup||A.key.charAt(0)==="+"){draw();return;}
  if(dry()){msg="Dry run — nothing is saved.";draw();return;}
  put("garden/seedneed/"+A.key,{gr:A.dup,ts:Date.now()});draw();
}
function gdnSeedShopNo(){shopAsk=null;draw();}
function gdnSeedOther(force){
  if(!can())return;
  const name=force&&shopAsk&&shopAsk.key==="+other"?shopAsk.name:val("gdn-so").slice(0,80);
  if(!name){msg="Type what to buy.";draw();return;}
  msg="";if(!shopReady()){shopAsk=null;draw();return;}
  shopSend("+other",name,!!force);draw();
}
// GARDENSEEDS_END
// GARDENSEEDPHOTOHOOK_START — 📷 packets from a photo (PLAN §4.15 "The step right after it — packets from a photo", her words
// 2026-12-02 "def add to the plan"; her "do all of them" 2026-12-03). gardenseedphoto.js (HA_GARDEN_SEEDPHOTO) reads the photo
// with the family's own Claude key, matches each line to a crop, and draws the check screen; this block is the page's side:
// loading it (with the longer crop list, so matching sees both lists and the family's own crops) only when 📷 or 🧾 is tapped,
// handing it the crops, the storage places and the two narrow writes, and its redraw.
//   Writes: one ordinary packet record per saved line — put("garden/seeds/<new id>", rec), so seedPutOk checks it like the
//   "＋ Add a packet" form's; ↩ Undo removes only a packet that is there. Mom or Dad (the Seeds tab's rule); a kid's device never
//   gets here (renderGarden locks it); a dry run gets no key, so the reader is never called, and put() never reaches the database.
let spAsk=null, spWait=false, spRoot=null;
function SP(){return FILES.seedphoto.ok()?window.HA_GARDEN_SEEDPHOTO:null;}
function spOn(){const X=SP();return !!spAsk||!!(X&&X.isOpen());}
function spShut(){spAsk=null;const X=SP();if(X)X.close();}
function spCrops(C){   // both crop lists and the family's own crops (not hidden), by name
  const out=[],had={};
  packsFor(C).forEach(P=>(P.crops||[]).forEach(c=>{if(c&&c.id&&!had[c.id]){had[c.id]=1;out.push({id:c.id,name:c.name,emoji:c.emoji||""});}}));
  return out.sort((a,b)=>a.name.toLowerCase()<b.name.toLowerCase()?-1:1);
}
function spPlaces(){const PL=gd.seedplaces||{};return Object.keys(PL).filter(i=>PL[i]&&PL[i].name).map(i=>({id:i,name:PL[i].name}));}
function spSave(rec){if(!can())return "";const id=sid("s");return put("garden/seeds/"+id,rec)?id:"";}
function spUnsave(id){return can()&&/^[A-Za-z0-9_-]+$/.test(String(id))&&!!(gd.seeds||{})[id]&&put("garden/seeds/"+id,null);}
// the 💰 Money rule for a redraw a read finishing asks for: never under a box she is typing in — it waits for her next tap
function spRedraw(){
  if(!onPage()||sec!=="seeds")return;
  if(mnTyping()){spWait=true;if(spRoot!==root&&root&&typeof root.addEventListener==="function"){spRoot=root;root.addEventListener("click",()=>{if(spWait)spRedraw();});}return;}
  spWait=false;draw();
}
const SPP={can,dry,today,crops:()=>{const C=core();return C?spCrops(C):[];},places:spPlaces,lastPlace,save:spSave,unsave:spUnsave,redraw:spRedraw,
  goMoney:()=>{if(can())gdnSec("money");},
  key:()=>{if(dry())return "";try{return (typeof kitCapKey==="function"&&kitCapKey())||"";}catch(e){return "";}}};   // a dry run never reads a photo
function spPanel(C){
  need("seedphoto");need("extra");
  if(fst.seedphoto==="fail"||fst.extra==="fail")return '<div class="gdn-sub">Couldn\'t load the photo reader. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button> <button class="gdn-btn sm" onclick="gdnSeedPhotoNo()">Cancel</button></div>';
  const X=SP();
  if(!X||!FILES.extra.ok()||!seen.mycrops)return '<div class="gdn-sub">Opening the photo reader…</div>';
  X.bind(SPP);
  if(spAsk){const a=spAsk;spAsk=null;X.start(a.k,a.line);}
  return X.panelHTML();
}
function spBar(){const X=SP();if(!X)return "";X.bind(SPP);return X.barHTML();}
function gdnSeedPhoto(kind){
  if(!can()||["packet","receipt"].indexOf(kind)<0)return;
  seedForm=null;seedTest=null;shopAsk=null;msg="";if(sec!=="seeds"){sec="seeds";card=null;chain=null;}
  spAsk={k:kind};need("seedphoto");need("extra");draw();
}
function gdnSeedPhotoNo(){spShut();draw();}
// → 🫘 Add to my seeds on a seed line of a saved 💰 Money receipt (PLAN §4.10 "a seed line can become a packet"): that one line,
// checked the same way — nothing is read, nothing is saved before Save
function spFromMoney(L){
  if(!can()||!L||!String(L.text||"").trim())return;
  gdnSec("seeds");spAsk={k:"money",line:{text:String(L.text).slice(0,140),store:String(L.store||"").slice(0,80)}};need("seedphoto");need("extra");draw();
}
// GARDENSEEDPHOTOHOOK_END
// GARDENOWN_START — ✏️ Your own crops (PLAN §4.16; her words 2026-12-02: "I'd also like to add in the plan where people could add their
// own type of crop and fill in all the details in its card as well. So maybe it's a more specific of what's already in there." Her answers
// the same day: (1) yes — a "kind of" crop follows its parent's later changes unless it has its own; (2) "dad can too" — Dad adds and
// edits own crops; (3) yes — own crops sit under their parent ("Tomatoes ▸ Cherokee Purple"), blank ones in a "My own" group).
//   garden/mycrops/<my-…> {name, mark?, base?, ts, and only the fields she changed: weeks "6–8" · days "75" · daysfrom out|sow · space "18"
//   · life "3" · note · win-<indoors|seed|plant|gh>-<spring|fall> {from,to[,act]} or {off:true} · hid "YYYY-MM-DD"}. One record per crop,
//   one field per edit. Mom or Dad (not in GD_MOM); kids and other links get nothing. Picking it, its plantings and its packets use the
//   crop's id like any crop's — picking stays Mom's, as for every crop.
// HOW IT WORKS: each own crop is a crop object in a small pack of its own beside NC State's and the extra pack, so the date engine,
// greenhouse rows, This week, ✓ Started, the seedling steps and the Seeds tab all treat it like any crop. A "kind of" crop is a copy of
// its parent built fresh each time (never stored), so a later change to the parent — or the family's date change on it — carries
// through; what she set wins. Seed and plant-out windows go in as the crop's windows (indoor sowing is then worked out from them, as
// for every crop); an indoor window she sets wins over the worked-out one; a greenhouse window she sets replaces that season's
// greenhouse rows. A crop from scratch has only what she typed: no window → no dates, never a made-up one (no indoor sowing is
// worked out unless she gives the weeks from seed to planting out).
function myRec(id){const r=(gd.mycrops||{})[id];return (r&&typeof r==="object"&&typeof r.name==="string")?r:null;}
function mdOk(s){if(!isMd(s))return false;const m=+s.slice(0,2),d=+s.slice(3);return m>=1&&m<=12&&d>=1&&d<=[31,29,31,30,31,30,31,31,30,31,30,31][m-1];}
function numOk(s,lo,hi){const m=/^(\d{1,3})(?:–(\d{1,3}))?$/.exec(String(s));if(!m)return false;const a=+m[1],b=m[2]?+m[2]:a;return a>=lo&&a<=b&&b<=hi;}
function slotOk(k,v){
  if(!/^win-(indoors|seed|plant|gh)-(spring|fall)$/.test(k)||!v||typeof v!=="object"||Array.isArray(v))return false;
  if(v.off===true)return Object.keys(v).length===1;
  if(Object.keys(v).some(x=>["from","to","act"].indexOf(x)<0)||!mdOk(v.from)||!mdOk(v.to))return false;
  return v.act===undefined||(k.indexOf("win-gh-")===0&&(v.act==="sow"||v.act==="plant"));
}
function myFieldOk(k,v){
  if(v===null)return k!=="name"&&k!=="ts";
  switch(k){
    case "name":return typeof v==="string"&&!!v.trim()&&v.length<=40;
    case "mark":return typeof v==="string"&&!!v&&v.length<=8;
    case "base":return typeof v==="string"&&/^[a-z0-9-]{1,40}$/.test(v)&&!/^my-/.test(v);
    case "weeks":return typeof v==="string"&&numOk(v,1,20);
    case "days":return typeof v==="string"&&numOk(v,1,400);
    case "daysfrom":return v==="out"||v==="sow";
    case "space":return typeof v==="string"&&numOk(v,1,120);
    case "life":return typeof v==="string"&&/^\d{1,2}$/.test(v)&&+v>=1&&+v<=20;
    case "note":return typeof v==="string"&&v.length<=300;
    case "hid":return isIso(v);
    case "ts":return typeof v==="number"&&isFinite(v);
  }
  return slotOk(k,v);
}
function myPutOk(a,val){
  if(!can()||!MY_RE.test(a[2]||""))return false;
  if(a.length===3){
    if(val===null)return true;
    if(typeof val!=="object"||!myFieldOk("name",val.name)||!myFieldOk("ts",val.ts))return false;
    return Object.keys(val).every(k=>val[k]!==null&&myFieldOk(k,val[k]));
  }
  return a.length===4&&!!myRec(a[2])&&myFieldOk(a[3],val);   // a field only on a crop that is there
}
function baseOf(C,b){
  if(!b||MY_RE.test(b))return null;
  let c=C.B.byId(b);if(c)return {crop:c,pack:C.B,x:false};
  const X=xv(C);c=X&&X.byId(b);return c?{crop:c,pack:X,x:true}:null;
}
function ownNeedsExtra(C){
  if(!seen.mycrops)return false;
  return Object.keys(gd.mycrops||{}).some(id=>{const r=myRec(id);return !!(r&&r.base&&!MY_RE.test(r.base)&&!C.B.byId(r.base));});
}
function winPlace(w){return w.where==="indoors"?"indoors":w.how==="seed"?"seed":"plant";}
function nums(s){const m=/^(\d+)(?:–(\d+))?$/.exec(String(s||""));return m?[+m[1],+(m[2]||m[1])]:null;}
const SEAS2=["spring","fall"];
function ownBuild(C,id,r){
  let bp=null;
  if(r.base){bp=baseOf(C,r.base);if(!bp&&!FILES.extra.ok()&&fst.extra!=="fail")return null;}   // its parent is in the extra pack, still loading
  const pc=bp?bp.crop:null,c=Object.assign({},pc||{});
  c.id=id;c.name=r.name;c.emoji=r.mark||(pc&&pc.emoji)||"🌱";c._my=true;c._rec=r;c._bp=bp;c._base=bp?pc.id:"";
  c.more=Object.assign({},(pc&&pc.more)||{});
  if(!pc)c.more.start={v:"either"};
  const wk=nums(r.weeks);if(wk)c.more.weeks={v:wk,src:"yours",sure:"yours"};
  if(r.life)c.more.seedYears={v:+r.life,src:"yours",sure:"yours"};
  if(pc&&pc.ncs){c.ncs=Object.assign({},pc.ncs);if(r.days)delete c.ncs.days;if(r.space)delete c.ncs.space;}
  if(r.days)c.days={v:r.days,src:"yours",sure:"yours",note:r.daysfrom==="sow"?"from sowing":"from transplant"};
  if(r.space)c.space=Object.assign({},(pc&&pc.space)||{},{inRow:{v:r.space,src:"yours",sure:"yours"}});
  // windows: the parent's (its pack's own, in its own order, so the family's date changes on the parent keep their keys), hers win
  let W=bp?bp.pack.windows(pc).map(w=>Object.assign({},w)):[];
  const slotted=[],slotCh={};
  ["seed","plant"].forEach(p=>SEAS2.forEach(se=>{const v=r["win-"+p+"-"+se];if(!v)return;slotted.push(p+"-"+se);
    const old=W.filter(w=>winPlace(w)===p&&w.season===se);W=W.filter(w=>old.indexOf(w)<0);
    if(v.off)return;
    const oc=(old.find(w=>/^(T|B|C|Tu|P)$/.test(w.code))||{}).code;
    W.push({how:p==="seed"?"seed":"transplant",code:p==="seed"?"S":(oc||(pc||wk?"T":"P")),season:se,from:v.from,to:v.to,sure:"yours",src:"yours"});}));
  SEAS2.forEach(se=>{const v=r["win-indoors-"+se];if(!v)return;slotted.push("indoors-"+se);
    W=W.filter(w=>!(w.where==="indoors"&&w.season===se));
    const feeds=w=>winPlace(w)==="plant"&&w.season===se&&(w.code==="T"||w.code==="B");
    if(v.off){W=W.map(w=>feeds(w)?Object.assign({},w,{code:"P"}):w);return;}   // no indoor sowing this season: the plants are bought
    const st=c.more.start&&c.more.start.v,cls=st||(W.some(w=>w.code==="T")?"either":"direct");
    if(cls!=="direct"&&cls!=="vegetative"&&W.some(feeds))slotCh["indoors-"+se]={from:v.from,to:v.to};   // wins over the worked-out row
    else W.push({how:"seed",where:"indoors",code:"S",season:se,from:v.from,to:v.to,sure:"yours",src:"yours"});});
  SEAS2.forEach(se=>{if(r["win-gh-"+se])slotted.push("gh-"+se);});
  c._w=W;c._slotted=slotted;c._slotCh=slotCh;
  return c;
}
function myPack(C){
  const M=gd.mycrops||{},X=xv(C);
  if(myCache&&myCache.v===myVer&&myCache.m===M&&myCache.x===X&&myCache.b===C.B&&myCache.e===fst.extra)return myCache.P;
  const by={},list=[];
  const P={id:"mine",name:"Your own crops",crops:list,sources:{},seedlingWeeks:C.B.seedlingWeeks||[6,8],byId:id=>by[id]||null,windows:c=>(c&&c._w)||[]};
  Object.keys(M).forEach(id=>{if(!MY_RE.test(id))return;const r=myRec(id);if(!r)return;const c=ownBuild(C,id,r);if(!c)return;by[id]=c;if(!r.hid)list.push(c);});
  list.sort((a,b)=>a.name.toLowerCase()<b.name.toLowerCase()?-1:1);
  myCache={v:myVer,m:M,x:X,b:C.B,e:fst.extra,P};return P;
}
// the date changes a crop's rows take: a pack crop's own; an own crop's = its parent's (minus the places she set herself) + its own
function chOf(C,id){
  const own=(gd.dates||{})[id]||{};if(!MY_RE.test(String(id)))return own;
  const f=findCrop(C,id),c=f&&f.crop;if(!c)return own;
  const pc=c._base?((gd.dates||{})[c._base]||{}):{},o={};
  Object.keys(pc).forEach(k=>{if(!c._slotted.some(px=>k===px||k.indexOf(px+"-")===0))o[k]=pc[k];});
  return Object.assign(o,own,c._slotCh);
}
function datesFor(C){const D=Object.assign({},gd.dates||{});Object.keys(gd.picks||{}).forEach(id=>{if(MY_RE.test(id)&&picked(id))D[id]=chOf(C,id);});return D;}
function ownGhCrop(c){return c._bp?Object.assign({},c,{id:c._bp.crop.id,ncs:c._bp.crop.ncs}):c;}   // the greenhouse rules know crops by their own ids
function ownGh(C,c,pr,hh,ch){
  let rows=c._bp?withChanges(C,C.H.ghRows(ownGhCrop(c),myPack(C),pr,hh),ch,tagOf(hh)):[];   // from scratch: none but hers
  const r=c._rec,inHouse=!!(hh&&hh.gh&&hh.gh!=="none");
  SEAS2.forEach(se=>{const v=r["win-gh-"+se];if(!v)return;rows=rows.filter(x=>!(x.place==="gh"&&x.season===se));
    if(v.off||!inHouse)return;
    const x={key:"gh-"+se,ckey:"gh-"+se,place:"gh",season:se,act:v.act==="sow"?"sow":"plant",from:v.from,to:v.to,sure:"yours",src:"yours",mine:true};
    if(C.S.mdToDoy(x.from)>C.S.mdToDoy(x.to))x.wraps=true;rows.push(x);});
  return rows;
}
function ownKids(C,pid){return seen.mycrops?myPack(C).crops.filter(m=>m._base===pid):[];}
function ownAnyWin(C,f){const r=f.crop._rec;return !!f.crop._bp||Object.keys(r).some(k=>/^win-/.test(k)&&r[k]&&!r[k].off);}
function baseIdFor(C,txt){
  const t=String(txt||"").trim().toLowerCase();if(!t)return null;
  for(const P of [C.B,xv(C)]){if(!P)continue;const c=P.crops.find(c=>c.name.toLowerCase()===t||c.id===t);if(c)return c.id;}
  return "";
}
function poss(n){n=String(n||"");return n+(/s$/i.test(n)?"'":"'s");}   // Tomatoes' · Lettuce, leaf's
function markOf(v){const m=Array.from(String(v||"").trim());while(m.join("").length>8)m.pop();return m.join("");}
function baseNames(C){const L=[];[C.B,xv(C)].forEach(P=>{if(P)P.crops.forEach(c=>L.push(c.name));});return '<datalist id="gdn-bases">'+L.map(n=>'<option value="'+esc(n)+'">').join("")+'</datalist>';}
// ── the Crops tab: "✏️ Your own crops" (from scratch in "My own"; a kind of a crop sits under it in the list) ──
function ownListHTML(C){
  const P=myPack(C),L=P.crops,blank=L.filter(c=>!c._bp),kinds=L.filter(c=>c._bp);
  const hid=Object.keys(gd.mycrops||{}).filter(id=>{const r=MY_RE.test(id)&&myRec(id);return !!(r&&r.hid);});
  let h='<div class="gdn-h3">✏️ Your own crops'+(L.length?' ('+L.length+')':'')+'</div>';
  if(ownForm)h+=ownFormHTML(C);
  else if(can())h+='<button class="gdn-btn" onclick="gdnOwnAdd()">＋ Add my own crop</button>';
  if(!L.length&&!ownForm)h+='<div class="gdn-sub">A kind of a crop that\'s here (a tomato you like, say), or something that isn\'t in the lists.</div>';
  if(kinds.length)h+='<div class="gdn-sub">Each kind sits under its crop in the list: '+kinds.map(c=>'<button class="gdn-lnk" onclick="gdnOpen('+q(c.id)+')">'+esc(c.name)+'</button> ('+esc(c._bp.crop.name)+')').join(" · ")+'</div>';
  if(blank.length)h+='<div class="gdn-h3">🌱 My own</div><div class="gdn-clist">'+blank.map(c=>cropRow(C,c,P)).join("")+'</div>';
  if(hid.length)h+='<details class="gdn-late"><summary>Hidden ('+hid.length+')</summary><div class="gdn-sub">Hidden, not deleted: they have plantings or seed packets, and their history stays.</div>'
    +hid.map(id=>'<div class="gdn-lrow">'+esc(myRec(id).name)+(can()?' <button class="gdn-btn sm" onclick="gdnOwnShow('+q(id)+')">↩ Show again</button>':'')+'</div>').join("")+'</details>';
  return h;
}
function ownFormHTML(C){
  const b=ownForm.base?baseOf(C,ownForm.base):null;
  return '<div class="gdn-form"><div class="gdn-h3">＋ Your own crop</div>'
    +'<label>Name <input class="gdn-in wide" id="gdn-on" maxlength="40" placeholder="e.g. Cherokee Purple"></label>'
    +'<label>A kind of (leave it empty for something new) <input class="gdn-in wide" id="gdn-ob" list="gdn-bases" maxlength="60" placeholder="🔎 e.g. Tomatoes" value="'+esc(b?b.crop.name:"")+'"></label>'+baseNames(C)
    +'<label>Picture mark (optional) <input class="gdn-in" id="gdn-om" maxlength="8" placeholder="🍅" style="width:80px"></label>'
    +'<div class="gdn-sub">A kind of a crop starts as a copy of that crop\'s card — every date and number — and follows it for anything you don\'t change. Something new starts blank: add its planting windows to get reminders.</div>'
    +'<button class="gdn-btn sm main" onclick="gdnOwnSave()">Save</button> <button class="gdn-btn sm" onclick="gdnOwnNo()">Cancel</button></div>';
}
function ownKindBtn(c){return can()?'<div class="gdn-seedline"><button class="gdn-btn sm" onclick="gdnOwnAdd('+q(c.id)+')">＋ Your own kind of '+esc(c.name)+'</button></div>':'';}
// ── an own crop's card ──
function ownHeadHTML(C,f){
  const c=f.crop,b=c._bp;
  let h='<div class="gdn-sub">'+(b?'✏️ Your own kind of <button class="gdn-lnk" onclick="gdnOpen('+q(b.crop.id)+')">'+esc(b.crop.name)+'</button> — it follows '+esc(b.crop.name)+' for everything you haven\'t changed, your date changes there included.'
    :c._rec.base?'✏️ Your own crop. The crop it was a kind of isn\'t in the lists any more, so only what you filled in is here.':'✏️ Your own crop — only what you fill in is here.')+'</div>';
  if(!isMom())h+='<div class="gdn-sub">Mom ticks "Growing it this year".</div>';
  if(can())h+=ownEdit?ownEditHTML(C,f):'<button class="gdn-btn sm" onclick="gdnOwnEditAsk()">✏️ Change the details</button>';
  return h;
}
function ownFactsHTML(C,f){
  const c=f.crop,r=c._rec,b=c._bp,Y=badge(C,"yours"),PL=b?factsList(C,b):[],L=[],m=c.more||{};
  const take=(em,mine)=>{const i=PL.findIndex(t=>t.indexOf(em)===0);if(mine){if(i>=0)PL.splice(i,1);return mine;}return i>=0?PL.splice(i,1)[0]:"";};
  const d=take('🧺',r.days?'🧺 Ready to pick: '+esc(r.days)+' days from '+(r.daysfrom==="sow"?"sowing":"planting out")+' '+Y:"");if(d)L.push(d);
  const sp=take('📏',r.space?'📏 Space: '+esc(r.space)+' inches between plants '+Y:"");if(sp)L.push(sp);
  if(m.weeks&&Array.isArray(m.weeks.v))L.push('⏳ Weeks from seed to planting out: '+esc(m.weeks.v[0]===m.weeks.v[1]?m.weeks.v[0]:m.weeks.v.join("–"))+' '+badge(C,m.weeks.sure,m.weeks.src));
  if(m.seedYears&&+m.seedYears.v>0)L.push('🫙 Seed keeps about '+esc(m.seedYears.v)+(+m.seedYears.v===1?' year':' years')+' in a cool, dry room '+badge(C,m.seedYears.sure,m.seedYears.src));
  if(r.note)L.push('📝 '+esc(r.note)+' '+Y);
  PL.forEach(t=>L.push(t));
  return L.length?'<div class="gdn-facts">'+L.map(t=>'<div>'+t+'</div>').join("")+'</div>':"";
}
function ownEditHTML(C,f){
  const c=f.crop,r=c._rec,b=c._bp,pc=b?b.crop:null,pm=(pc&&pc.more)||{};
  const ph=v=>v?' placeholder="'+esc((pc?pc.name+": ":"")+v)+'"':'';
  const pw=pm.weeks&&Array.isArray(pm.weeks.v)?pm.weeks.v.join("–"):"";
  const pd=pc?(pc.ncs&&pc.ncs.days?Object.keys(pc.ncs.days).map(k=>pc.ncs.days[k]).join(" / "):(pc.days&&pc.days.v)||""):"";
  const ps=pc?((pc.ncs&&pc.ncs.space)||(pc.space&&pc.space.inRow&&pc.space.inRow.v)||""):"";
  const pl=pm.seedYears&&pm.seedYears.v?String(pm.seedYears.v):"";
  const df=r.daysfrom||(C.S.startInfo(c,f.pack).indoors?"out":"sow");
  const inp=(id,l,v,extra)=>'<label>'+l+' <input class="gdn-in wide" id="'+id+'" value="'+esc(v||"")+'"'+(extra||"")+'></label>';
  return '<div class="gdn-form"><div class="gdn-h3">✏️ About this crop</div>'
    +inp("gdn-en","Name",r.name,' maxlength="40"')
    +inp("gdn-em","Picture mark",r.mark,' maxlength="8"'+ph(pc&&pc.emoji))
    +inp("gdn-eb","A kind of (empty = its own thing)",pc?pc.name:(r.base||""),' list="gdn-bases" maxlength="60" placeholder="🔎 e.g. Tomatoes"')+baseNames(C)
    +inp("gdn-ew","Weeks from seed to planting out",r.weeks,' inputmode="numeric" maxlength="7"'+ph(pw))
    +'<div class="gdn-pick">'+inp("gdn-ed","Days to harvest",r.days,' inputmode="numeric" maxlength="7" style="width:110px"'+ph(pd))
    +'<label>counted from <select class="gdn-in" id="gdn-edf"><option value="out"'+(df==="out"?' selected':'')+'>planting out</option><option value="sow"'+(df==="sow"?' selected':'')+'>sowing</option></select></label></div>'
    +inp("gdn-es","Inches between plants",r.space,' inputmode="numeric" maxlength="7"'+ph(ps))
    +inp("gdn-el","Seed keeps (years)",r.life,' inputmode="numeric" maxlength="2"'+ph(pl))
    +inp("gdn-ex","Your note",r.note,' maxlength="300"')
    +'<div class="gdn-sub">'+(pc?'Leave a box empty to follow '+esc(pc.name)+'. ':'')+'What you type is marked ✏️ yours. A range like 6–8 is fine.</div>'
    +'<button class="gdn-btn sm main" onclick="gdnOwnEditSave()">Save</button> <button class="gdn-btn sm" onclick="gdnOwnEditNo()">Cancel</button></div>';
}
const OWN_SLOTS=[["indoors","💡","Start indoors under lights"],["seed","🌱","Seed in the ground"],["plant","🪴","Plant out"],["gh","🏠","In the greenhouse"]];
function ownWinsHTML(C,f){
  const c=f.crop,r=c._rec,b=c._bp,h=hasOf(),pr=prof(C),ch=chOf(C,c.id),gh=!!(h.gh&&h.gh!=="none");
  const R=C.S.rowsFor(c,f.pack,pr,ch).concat(gh?ghOf(C,f,pr,h,ch):[]);
  let s='<details class="gdn-wins"'+(ownWin||!ownAnyWin(C,f)?' open':'')+'><summary class="gdn-h3">🗓 Planting windows</summary><div class="gdn-sub">'
    +(b?'Each is '+esc(poss(b.crop.name))+' until you set your own. ':'')+'This week\'s reminders come from these.</div>';
  OWN_SLOTS.forEach(([p,em,l])=>SEAS2.forEach(se=>{
    const k="win-"+p+"-"+se,v=r[k];
    if(p==="gh"&&!gh&&!v)return;
    const rows=R.filter(x=>x.place===p&&x.season===se);
    const cur=v&&v.off?'None '+badge(C,"yours"):rows.length?esc(rows.map(span).join(", "))+' '+badge(C,rows[0].sure,rows[0].src)+(!v&&b?' <span class="gdn-from">'+esc(poss(b.crop.name))+'</span>':''):'<span class="gdn-from">None</span>';
    s+='<div class="gdn-wslot"><div><b>'+em+' '+esc(l)+' · '+SEAS[se]+'</b></div><div>'+cur+(p==="gh"&&!gh?' <span class="gdn-from">(no greenhouse ticked)</span>':'')+'</div>';
    if(can()){
      if(ownWin===k)s+=ownWinEditor(p,rows[0]||null,v);
      else{s+='<div class="gdn-btns"><button class="gdn-btn sm" onclick="gdnOwnWinAsk('+q(p)+','+q(se)+')">✏️ '+(rows.length||v?'Change':'Add a window')+'</button>';
        if(rows.length&&!(v&&v.off))s+='<button class="gdn-btn sm" onclick="gdnOwnWinOff('+q(p)+','+q(se)+')">✕ None</button>';
        if(v&&b)s+='<button class="gdn-btn sm" onclick="gdnOwnWinBack('+q(p)+','+q(se)+')">↩ '+esc(poss(b.crop.name))+'</button>';
        s+='</div>';}
    }
    s+='</div>';
  }));
  return s+'</details>';
}
function ownWinEditor(p,row,v){
  const f0=(v&&!v.off&&v.from)||(row&&row.from)||today().slice(5,7)+"-01",t0=(v&&!v.off&&v.to)||(row&&row.to)||f0;
  const sel=(id,cur,max)=>'<select class="gdn-in" id="'+id+'">'+Array.from({length:max},(_,i)=>i+1).map(n=>'<option value="'+n+'"'+(n===cur?' selected':'')+'>'+(max===12?MON[n-1]:n)+'</option>').join("")+'</select>';
  const act=(v&&v.act)||(row&&row.act==="sow"?"sow":"plant");
  return '<div class="gdn-edit">From '+sel("gdn-wfm",+f0.slice(0,2),12)+sel("gdn-wfd",+f0.slice(3),31)+' to '+sel("gdn-wtm",+t0.slice(0,2),12)+sel("gdn-wtd",+t0.slice(3),31)
    +(p==="gh"?' <select class="gdn-in" id="gdn-wact"><option value="plant"'+(act==="plant"?' selected':'')+'>plant in it</option><option value="sow"'+(act==="sow"?' selected':'')+'>sow in it</option></select>':'')
    +'<div class="gdn-sub">'+({indoors:"When to sow the seed indoors under lights.",seed:"When to sow the seed in the garden.",plant:"When to plant out.",gh:"When to plant or sow in the greenhouse."})[p]+' Your dates repeat every year.</div>'
    +'<button class="gdn-btn sm main" onclick="gdnOwnWinSave()">Save</button> <button class="gdn-btn sm" onclick="gdnOwnWinNo()">Cancel</button></div>';
}
function ownRemoveHTML(C,f){
  if(!can())return "";
  return '<div class="gdn-own-rm"><button class="gdn-btn sm" onclick="gdnOwnRemove()">🗑 Remove this crop</button><div class="gdn-sub">One with plantings or seed packets is hidden instead, so their history stays.</div></div>';
}
// ── what the buttons do (Mom or Dad; every write goes through put(), which checks again) ──
function ownCard(){return (card&&MY_RE.test(card)&&myRec(card))?card:null;}
function gdnOwnAdd(base){
  if(!can())return;const C=core();
  ownForm={base:(C&&base&&baseOf(C,base))?base:""};need("extra");msg="";
  if(card||sec!=="crops"){sec="crops";card=null;chain=null;remember();}
  draw();try{window.scrollTo(0,0);}catch(e){}
}
function gdnOwnNo(){ownForm=null;msg="";draw();}
function gdnOwnSave(){
  if(!can()||!ownForm)return;const C=core();if(!C)return;
  const name=val("gdn-on").replace(/\s+/g," ").slice(0,40).trim(),bt=val("gdn-ob"),mark=markOf(val("gdn-om"));
  if(!name){msg="Give it a name first.";draw();return;}
  let base="";
  if(bt){base=baseIdFor(C,bt);if(!base){msg=FILES.extra.ok()?"Pick a crop from the list for “A kind of”, or leave it empty for something new.":"The crop list is still loading — try again in a moment.";draw();return;}}
  const id="my-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),rec={name,ts:Date.now()};
  if(mark)rec.mark=mark;if(base)rec.base=base;
  if(!put("garden/mycrops/"+id,rec)){msg="Couldn't save that.";draw();return;}
  const b=base&&baseOf(C,base);
  ownForm=null;cardFrom="crops";card=id;ownEdit=false;ownWin=null;
  msg=b?"Added. It follows "+b.crop.name+" — change only what's different for yours.":"Added. Add its planting windows to get reminders.";
  draw();try{window.scrollTo(0,0);}catch(e){}
}
function gdnOwnEditAsk(){if(!can()||!ownCard())return;ownEdit=true;ownWin=null;msg="";draw();}
function gdnOwnEditNo(){ownEdit=false;msg="";draw();}
function gdnOwnEditSave(){
  const id=ownCard();if(!can()||!id)return;const r=myRec(id),C=core();if(!C)return;
  const name=val("gdn-en").replace(/\s+/g," ").slice(0,40).trim();if(!name){msg="A crop needs a name.";draw();return;}
  const nm=t=>String(t).replace(/\s/g,"").replace(/[-—]/g,"–");
  const F={name,mark:markOf(val("gdn-em")),weeks:nm(val("gdn-ew")),days:nm(val("gdn-ed")),space:nm(val("gdn-es")),life:nm(val("gdn-el")),note:val("gdn-ex").slice(0,300)};
  const bt=val("gdn-eb");let base="";
  if(bt){base=baseIdFor(C,bt);if(!base){if(bt===r.base)base=r.base;else{msg="Pick a crop from the list for “A kind of”, or leave it empty.";draw();return;}}}
  F.base=base;F.daysfrom=F.days?(val("gdn-edf")==="sow"?"sow":"out"):"";
  const bad=[["weeks","Weeks: a number like 6, or 6–8 (up to 20)."],["days","Days to harvest: a number like 75, or 70–80."],["space","Inches between plants: a number like 18."],["life","Seed keeps: a number of years, like 3."]].find(([k])=>F[k]&&!myFieldOk(k,F[k]));
  if(bad){msg=bad[1];draw();return;}
  let n=0;Object.keys(F).forEach(k=>{const v=F[k]||null,o=r[k]===undefined?null:r[k];if(v===o)return;if(put("garden/mycrops/"+id+"/"+k,v))n++;});
  ownEdit=false;msg=n?"Saved.":"Nothing changed.";draw();
}
function gdnOwnWinAsk(p,se){if(!can()||!ownCard()||!/^(indoors|seed|plant|gh)$/.test(p)||SEAS2.indexOf(se)<0)return;ownWin="win-"+p+"-"+se;ownEdit=false;msg="";draw();}
function gdnOwnWinNo(){ownWin=null;draw();}
function gdnOwnWinSave(){
  const id=ownCard();if(!can()||!id||!ownWin)return;
  const md=(m,d)=>{m=Math.min(12,Math.max(1,+m||1));d=Math.min([31,28,31,30,31,30,31,31,30,31,30,31][m-1],Math.max(1,+d||1));return pad2(m)+"-"+pad2(d);};
  const v={from:md(val("gdn-wfm"),val("gdn-wfd")),to:md(val("gdn-wtm"),val("gdn-wtd"))};
  if(ownWin.indexOf("win-gh-")===0)v.act=val("gdn-wact")==="sow"?"sow":"plant";
  put("garden/mycrops/"+id+"/"+ownWin,v);ownWin=null;draw();
}
function gdnOwnWinOff(p,se){const id=ownCard();if(!can()||!id)return;const k="win-"+p+"-"+se;put("garden/mycrops/"+id+"/"+k,myRec(id).base?{off:true}:null);ownWin=null;draw();}   // from scratch: no field = no window
function gdnOwnWinBack(p,se){const id=ownCard();if(!can()||!id)return;put("garden/mycrops/"+id+"/win-"+p+"-"+se,null);ownWin=null;draw();}
function gdnOwnRemove(){
  const id=ownCard();if(!can()||!id)return;const r=myRec(id);
  const used=Object.keys(gd.plantings||{}).some(k=>(gd.plantings[k]||{}).crop===id)||packets(id).length>0;
  if(used){if(!put("garden/mycrops/"+id+"/hid",today()))return;undo={path:"garden/mycrops/"+id+"/hid",val:null,text:"Hidden: "+r.name+" (its plantings and packets stay)."};}
  else{const keep=clone(r);if(!put("garden/mycrops/"+id,null))return;undo={path:"garden/mycrops/"+id,val:keep,text:"Removed "+r.name+"."};}
  card=null;sec="crops";ownEdit=false;ownWin=null;msg="";draw();
}
function gdnOwnShow(id){if(!can()||!myRec(id))return;put("garden/mycrops/"+id+"/hid",null);draw();}
// GARDENOWN_END
// GARDENUPKEEP_START — 📋 Steps on every crop card, part 1: the preloaded upkeep (PLAN §4.17; her words 2026-12-02: "Kind of like
// the recipe cards where you can add different steps that need to be done … it would help with maintenance"; her answer "Yes, in
// that order": preloaded upkeep and her own steps in ONE list). The card's one Steps list: the seedling chain that was there
// (🌱 Started, each planting's next step), then this place's care calendar for the crop — gardencare_nc_central.js's careFor():
// feed and side-dress, fruit care, the month tasks, the pest and disease watch windows, watering facts — and the crop's own
// prune / feed from its pack. Every line keeps the file's source and sureness as they are; nothing is invented where the file is
// silent; a conflict shows both sides; a month task the card already shows from the pack (inPack "<this crop>.<field>") shows once;
// pests the research could not time (`unknown`) are named, never given a time. A "kind of" own crop gets its parent's upkeep; one
// from scratch gets none (said in plain words — never guessed from its name). Nothing is saved here.
// LOADING: the care file (55 KB) loads only when a crop card is drawn — never for the NOW line, never for a family that never
// opens a card. A place whose pack has no care file shows the chain alone.
const CARE_FILE={"nc-central":"gardencare_nc_central.js"};   // a pack id → its care calendar (only central NC has one so far)
function careOf(C){try{return C&&CARE_FILE[C.B.id]?((window.HA_GARDEN_CARE||{})[C.B.id]||null):null;}catch(e){return null;}}
const UK_TOPIC={prune:"✂️",feed:"🌿","side-dress":"🌿",mulch:"🍂",thin:"✂️",soil:"🪨",lime:"🪨",harvest:"🧺",pollination:"🐝","cover crop":"🟫"};
const UK_KIND={insect:"🐛",disease:"🍄",animal:"🐇"};
function monthWords(ms){   // [3,4,5] → "Mar–May"; [11,12,1,2,3] → "Nov–Mar"; [3,6] → "Mar, Jun"
  if(!Array.isArray(ms)||!ms.length)return "";
  const on=m=>ms.indexOf(m)>=0,runs=[];
  if(ms.length>=12)return "all year";
  for(let m=1;m<=12;m++){if(!on(m)||on(m===1?12:m-1))continue;let e=m;while(on(e===12?1:e+1)&&(e===12?1:e+1)!==m)e=e===12?1:e+1;runs.push(e===m?MON[m-1]:MON[m-1]+"–"+MON[e-1]);}
  return runs.join(", ");
}
function sureOfSrc(K,code){   // a conflict that names a source but no sureness: read it off that source's own entry
  const s=K&&K.sources&&K.sources[code];if(!s)return "";
  if(s.how==="research")return "guess";
  if(s.region&&!/^NC$/.test(s.region))return "other-region";
  return s.how==="opened"?"read":"quoted";
}
function srcNameIn(S,code){
  const s=S&&S[code];if(!s||!s.t)return "";
  const p=s.t.split(/, | \(| — | – /);let n=p[0].trim();if(/^NC\b/.test(n)&&n.length<12&&p[1])n+=" · "+p[1].trim();   // as srcName: never a bare "NC State"
  return n.length>44?n.slice(0,42)+"…":n;
}
// NOTES FOR THE GARDENER ONLY (hub check of piece 1, 2026-12-02: "notes written for developers are showing on the card"). Many of
// the care file's notes are bookkeeping about the research passes. Nothing on a card may talk about the research, "the pack",
// "this file", §, INFERRED or shorthand: a note with any of those words is left out, unless NOTE_PLAIN below gives the caution it
// carries in plain words. "" = bookkeeping only, left out. The care file is not changed (its facts and labels stay as they are).
const NOTE_DEV=/research|\bpack\b|this file|§|INFERRED|shorthand|appendix|PHRASES|read here as/i;
const NOTE_PLAIN={
  "blueberry-buds":"Check the Handbook page for which plants and when.",
  "muscadine-mulch":"Check the Handbook for what is kept clear.",
  "mar-feed-asparagus":"About Mar 1 in the east, 2 weeks later elsewhere; again after cutting.",
  "sidedress-midway":"The source says beans, cabbage, peppers, potatoes, squash and sweet corn.",
  "dec-mulch-figs":"The fig page says late fall.",
  "spider-mite":"From NC State's page on squash-family insects; no other crops are named.",
  "apr-last-frost":"Also a 2009 county Extension column.",
  "harlequin-bug#conflict":"The second page is not named.",
  "jan-prune-muscadines#conflict":""
};
function upNote(K,key,t){
  if(Object.prototype.hasOwnProperty.call(NOTE_PLAIN,key))return NOTE_PLAIN[key];
  if(!t||NOTE_DEV.test(t))return "";
  return upText(K,t);
}
function upText(K,t){return cap(plain(String(t||"").replace(/\s*\(([A-Z][A-Za-z0-9]+)\)/g,(m,c)=>K&&K.sources&&K.sources[c]?"":m)));}   // the file's source codes in a note: dropped (the badge names the source)
// the sureness exactly as the file has it: read · quoted · written for another area · worked out · best guess
function ubadge(C,K,sure,src){
  if(sure==="calc"||sure==="guess"||sure==="yours"||sure==="ncs")return badge(C,sure,src);
  const n=(K&&srcNameIn(K.sources,src))||srcName(C,src);
  return '<span class="gdn-b read">📗 '+esc(n)+(sure==="quoted"?' · quoted':sure==="other-region"?' · written for another area':'')+'</span>';
}
function upWhere(w){return /gardenpack_nc_central\.js/.test(w)?"NC State's calendar":/gardenpack_nc_central_extra\.js/.test(w)?"The crop list":"Another source";}
function upConflict(C,K,cf,id){
  if(!cf||typeof cf!=="object")return "";
  const v=cf.v,t=typeof v==="string"?v:v&&(v.text||monthWords(v.months))||"",n=upNote(K,id+"#conflict",cf.note);
  if(!t&&!n)return "";
  const who=cf.src?ubadge(C,K,cf.sure||sureOfSrc(K,cf.src)||"read",cf.src):"";
  return '<div class="gdn-orig">↔ '+esc(cf.where?upWhere(cf.where):"Another source")+' says: '+esc(plain(t||n))+' '+who+(n&&t?' <span class="gdn-from">('+esc(n)+')</span>':'')+'</div>';
}
let upMemo={};   // careFor's answer per crop, kept while the care file and the packs are the same
function upBaseOf(f){return f.my?(f.crop._base||""):f.crop.id;}
// one crop's upkeep lines: {lines, unknown, none} — null while the care file isn't here (or this place has none)
function upkeepOf(C,f){
  const K=careOf(C);if(!K)return null;
  const id=upBaseOf(f);if(!id)return {lines:[],unknown:[],none:true};
  const PK=window.HA_GARDEN_PACKS||{},sg=Object.keys(PK).join();if(upMemo.K!==K||upMemo.sg!==sg)upMemo={K,sg,m:{}};
  const R=upMemo.m[id]!==undefined?upMemo.m[id]:(upMemo.m[id]=K.careFor(id,PK));if(!R)return {lines:[],unknown:[]};
  const pc=f.my?f.crop._bp.crop:f.crop,has=k=>!!(pc[k]&&pc[k].v);
  const shown=k=>k==="harvest"?!!(pc.harvest&&pc.harvest.v&&pc.harvest.v.text):k==="prune"||k==="feed"||k==="plantWhen"||k==="win"?has(k)||Array.isArray(pc[k]):false;
  const dup=e=>{const m=/^([a-z0-9-]+)\.([A-Za-z]+)$/.exec(e.inPack||"");return !!(m&&m[1]===id&&shown(m[2]));};   // the card shows it already
  const L=[],W=w=>w||{};
  ["prune","feed"].forEach(k=>{const v=pc[k];if(!v||!v.v)return;const t=typeof v.v==="string"?v.v:v.v.text;
    L.push({id:"pack-"+k,list:"pack",icon:UK_TOPIC[k],label:k==="prune"?"Prune":"Feed",text:t,months:v.v.months||null,more:v.v.cutoff?["Cut-off: "+v.v.cutoff]:[],src:v.src,sure:v.sure,note:v.note,conflict:v.conflict,pack:true});});
  R.feed.forEach(e=>L.push({id:e.id,list:"feed",icon:UK_TOPIC[e.topic]||"🌿",label:cap(e.topic),text:e.text,when:W(e.when).text,months:W(e.when).months,from:W(e.when).from,to:W(e.when).to,weeksAfter:W(e.when).weeksAfter,
    src:e.src,sure:e.sure,note:e.note,also:(e.timing?[e.timing]:[]).concat(e.also||[]),conflict:e.conflict}));
  R.fruit.forEach(e=>L.push({id:e.id,list:"fruit",icon:UK_TOPIC[e.topic]||"🍓",label:cap(e.topic),text:e.text,months:e.months,from:e.from,to:e.to,src:e.src,sure:e.sure,note:e.note,conflict:e.conflict}));
  R.tasks.filter(e=>!dup(e)).forEach(e=>L.push({id:e.id,list:"task",icon:"📅",label:"",text:e.text,months:e.months||[e.month],src:e.src,sure:e.sure,note:e.note,conflict:e.conflict}));
  R.water.forEach(e=>L.push({id:e.id,list:"water",icon:"💧",label:"Water",text:e.text,months:e.months,src:e.src,sure:e.sure,note:e.note}));
  R.watch.forEach(e=>L.push({id:e.id,list:"watch",icon:UK_KIND[e.kind]||"🔍",label:"Watch for "+e.name,when:W(e.when).text,months:W(e.when).months,whenSure:W(e.when).sure,whenSrc:W(e.when).src,
    look:e.look,act:e.act,src:e.src,sure:e.sure,note:e.note,conflict:e.conflict,watch:true}));
  const at=x=>x.weeksAfter?-1:x.from?+x.from.slice(0,2):Array.isArray(x.months)&&x.months.length?x.months[0]:99;
  L.forEach((x,i)=>{x.n=i;});L.sort((a,b)=>at(a)-at(b)||a.n-b.n);
  return {lines:L,unknown:R.unknown||[]};
}
function upWhen(x){
  if(x.weeksAfter)return x.when||"";
  const m=x.from&&x.to?fmtMd(x.from)+" – "+fmtMd(x.to):monthWords(x.months);
  return [m,x.when&&x.when!==m?x.when:""].filter(Boolean).join(" · ");
}
function upLineHTML(C,K,x,f,SL){
  const off=!!(SL&&SL.find(L=>L.care&&L.key===x.id&&L.off));
  let h='<div class="gdn-step gdn-upk'+(off?' gdn-off':'')+'" data-sure="'+esc(x.sure)+'" data-care="'+esc(x.id)+'"><div class="gdn-rw"><b>'+x.icon+' '+esc(x.label||cap(plain(x.text)))+'</b>';
  const w=upWhen(x);if(w)h+=' · '+esc(plain(w))+(x.whenSure?' '+ubadge(C,K,x.whenSure,x.whenSrc):'');
  h+=' '+ubadge(C,x.pack?null:K,x.sure,x.src)+'</div>';
  if(x.label&&x.text)h+='<div class="gdn-note">'+esc(cap(plain(x.text)))+'</div>';
  if(x.look)h+='<div class="gdn-note">👀 '+esc(cap(plain(x.look)))+'</div>';
  if(x.act)h+='<div class="gdn-note">🧤 '+esc(cap(plain(x.act)))+'</div>';
  (x.more||[]).forEach(t=>{h+='<div class="gdn-note">'+esc(plain(t))+'</div>';});
  (x.also||[]).forEach(a=>{if(a&&a.text&&!NOTE_DEV.test(a.text))h+='<div class="gdn-note">'+esc(cap(plain(a.text)))+' '+ubadge(C,K,a.sure,a.src)+'</div>';});
  const nt=upNote(K,x.pack?"":x.id,x.note);if(nt)h+='<div class="gdn-note gdn-from">'+esc(nt)+'</div>';
  if(x.conflict)h+=x.pack?upPackConflict(C,x.conflict):upConflict(C,K,x.conflict,x.id);
  if(SL)h+=upCtlHTML(C,f,x,SL);   // GARDENOWNSTEPS: its time on This week, ✏️ Timing, Switch off
  return h+'</div>';
}
function upPackConflict(C,cf){   // a pack field's own conflict: its source is the pack's
  return (Array.isArray(cf)?cf:[cf]).filter(Boolean).map(c=>{const v=c.v,t=typeof v==="string"?v:v&&(v.text||monthWords(v.months))||"";
    const n=c.note&&!NOTE_DEV.test(c.note)?plain(c.note):"";if(!t&&!n)return "";
    return '<div class="gdn-orig">↔ Another source says: '+esc(plain(t||n))+' '+ubadge(C,null,c.sure||"read",c.src)+'</div>';}).join("");
}
function upkeepHTML(C,f){
  if(!CARE_FILE[C.B.id])return "";   // this place has no care calendar: the chain alone
  if(!FILES.care.ok()){need("care");return '<div class="gdn-sub">'+(fst.care==="fail"?'Couldn\'t load the upkeep list. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button>':'Loading the upkeep…')+'</div>';}
  const K=careOf(C),U=upkeepOf(C,f);if(!U)return "";
  let h='<div class="gdn-h3">🧰 Upkeep</div>';
  if(U.none)return h+'<div class="gdn-sub">No upkeep is preloaded for a crop of your own from scratch — nothing is guessed from its name. Add your own steps below.</div>';
  if(!U.lines.length&&!U.unknown.length)return h+'<div class="gdn-sub">The care calendar has nothing more for '+esc(f.my?f.crop._bp.crop.name:f.crop.name)+'.</div>';
  if(f.my)h+='<div class="gdn-sub">From '+esc(f.crop._bp.crop.name)+', the crop it\'s a kind of.</div>';
  const SL=stepsOf(C,f);
  if(U.lines.length)h+='<div class="gdn-chain">'+U.lines.map(x=>upLineHTML(C,K,x,f,SL)).join("")+'</div>';
  if(U.unknown.length)h+='<div class="gdn-note">🔍 Also seen on this crop, with no time for here yet: '+esc(U.unknown.map(u=>u.name).join(", "))+'.</div>';
  return h;
}
function stepsHTML(C,f,id){   // the card's ONE Steps list: the seedling chain (as it was), then the upkeep
  const P=plantingsHTML(C,id);
  return '<div class="gdn-steps"><div class="gdn-h3">📋 Steps</div>'
    +(P||'<div class="gdn-sub">The steps for a planting — coming up, planting out, first picking — are worked out from the day you tick ✓ Started on 📅 This week.</div>')
    +upkeepHTML(C,f)+ownStepsHTML(C,f)+'</div>';
}
// GARDENUPKEEP_END
// GARDENOWNSTEPS_START — 📋 Steps on every crop card, part 2: her own steps on the same list (PLAN §4.17; her words 2026-12-02:
// "Kind of like the recipe cards where you can add different steps that need to be done. I think for all of the crops, there
// needs to be an option for that"; her answers "Yes, in that order": (1) all three kinds of "when" — after something, repeating,
// by the calendar; (2) preloaded upkeep and her own steps in ONE list, any line can be switched off; (3) Mom or Dad).
//   ＋ Add a step on every card (pack crops and own crops alike): a name, an optional note, and WHEN —
//     after   "__ days or weeks after" sowing · coming up · planting out · first picking     {after, days}
//     every   "every __ days or weeks" from one of those (the first time one interval after it), until another (or until the planting is finished) {after, every, until?}
//     cal     a date or window every year                                                   {from:"MM-DD", to:"MM-DD"}
//   Any preloaded upkeep line can be switched off, or have its timing changed for the family (✏️ yours, the calendar's one tap
//   away — the same rule as date changes). Own steps are renamed, moved (↑ ↓ — the order is the record's ts) and removed on the
//   card; Remove has ↩ Undo. A "kind of" crop gets its parent's steps (own and preloaded) and can add its own; it can switch an
//   inherited line off for itself.
//   THIS WEEK: a step that is due shows for each planting it belongs to (after / every: counted from the planting's real day;
//   while that day isn't recorded, gardenflow's planned day makes it "coming up" at most, never due or late), or once a year for the crop (cal), with ✓ Done and 💤 Not this
//   week. Done saves ONE fact, the day; a repeating step comes back counted from that day. A preloaded line is due only when
//   the care file gives it a real time (a month window, or weeks after planting); pest and disease windows show as 👀 watch
//   lines in their window, with no Done. The NOW line does not show steps and reads none of this.
// SAVED (one record or one field per write, Mom or Dad — can(); never a kid's device; never in dry run):
//   garden/steps/<cropId>/<stepId> {name, note?, after?, days?, every?, until?, from?, to?, ts} — stepId "ms-…"
//   garden/stepoff/<cropId>/<lineId> true · garden/stepwhen/<cropId>/<lineId> {after,days}|{after,every,until?}|{from,to}
//   garden/plantings/<pid>/own/<lineId> = the day · garden/stepdone/<cropId>/<lineId>/<year> = the day
// READ only while the page is open (garden/steps, stepoff, stepwhen, stepdone); the care file loads for This week only when a
// crop is picked (a due upkeep line needs it), still never for the NOW line.
const STEPN=["steps","stepoff","stepwhen","stepdone"];
const MS_RE=/^ms-[a-z0-9]{4,24}$/;   // her own steps' ids — no care id starts "ms-" (a test pins it)
const ANCH=["sow","up","out","first"];
const ANCH_W={sow:"sowing",up:"coming up",out:"planting out",first:"first picking",planted:"planting"};
let stepForm=null, upAt=null;
const upMap={};
function intOk(v,lo,hi){return typeof v==="number"&&isFinite(v)&&Math.floor(v)===v&&v>=lo&&v<=hi;}
function whenOk(v,rec){   // one of the three kinds of when, and nothing else
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  const ks=Object.keys(v).filter(k=>!rec||["name","note","ts"].indexOf(k)<0);
  const only=L=>ks.every(k=>L.indexOf(k)>=0);
  if(v.from!==undefined||v.to!==undefined)return only(["from","to"])&&mdOk(v.from)&&mdOk(v.to);
  if(ANCH.indexOf(v.after)<0)return false;
  if(v.every!==undefined)return only(["after","every","until"])&&intOk(v.every,1,365)&&(v.until===undefined||(ANCH.indexOf(v.until)>=0&&v.until!==v.after));
  return only(["after","days"])&&intOk(v.days,0,730);
}
function stepRecOk(v){
  if(!v||typeof v!=="object"||Array.isArray(v))return false;
  if(typeof v.name!=="string"||!v.name.trim()||v.name.length>60)return false;
  if(v.note!==undefined&&(typeof v.note!=="string"||v.note.length>200))return false;
  if(!intOk(v.ts,1,9e15))return false;
  return whenOk(v,true);
}
function stepPutOk(a,val){
  if(!can())return false;
  if(a[1]==="plantings")return a[3]==="own"&&(val===null||isIso(val));
  if(a[1]==="steps")return a.length===4&&MS_RE.test(a[3])&&(val===null||stepRecOk(val));
  if(a[1]==="stepoff")return a.length===4&&(val===null||val===true);
  if(a[1]==="stepwhen")return a.length===4&&(val===null||whenOk(val,false));
  if(a[1]==="stepdone")return a.length===5&&/^\d{4}$/.test(a[4])&&(val===null||isIso(val));
  return false;
}
function sid2(){return "ms-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function ownList(crop){const S=(gd.steps||{})[crop]||{};return Object.keys(S).filter(k=>MS_RE.test(k)&&S[k]&&typeof S[k]==="object"&&S[k].name).map(k=>Object.assign({id:k},S[k])).sort((a,b)=>(a.ts||0)-(b.ts||0)||(a.id<b.id?-1:1));}
function recWhen(v){
  if(!v)return null;
  if(v.from&&v.to)return {t:"cal",R:[[v.from,v.to]]};
  if(v.every)return {t:"every",a:v.after,e:v.every,u:v.until||""};
  if(v.after)return {t:"after",a:v.after,ds:[v.days||0]};
  return null;
}
function careWhen(x,fall){   // the care file's own time, when it gives a real one
  if(x.weeksAfter&&x.weeksAfter.length)return {t:"after",a:"planted",ds:x.weeksAfter.map(w=>w*7),fall:!!fall};
  if(x.from&&x.to)return {t:"cal",R:[[x.from,x.to]]};
  const ms=Array.isArray(x.months)?x.months:[];if(!ms.length||ms.length>=12)return null;
  const R=[],on=m=>ms.indexOf(m)>=0,end=[31,28,31,30,31,30,31,31,30,31,30,31];
  for(let m=1;m<=12;m++){if(!on(m)||on(m===1?12:m-1))continue;let e=m;while(on(e===12?1:e+1)&&(e===12?1:e+1)!==m)e=e===12?1:e+1;R.push([pad2(m)+"-01",pad2(e)+"-"+end[e-1]]);}
  return R.length?{t:"cal",R}:null;
}
function dur(d){return d>0&&d%7===0?(d/7)+(d===7?" week":" weeks"):d+(d===1?" day":" days");}
function whenWords(w){
  if(!w)return "";
  if(w.t==="cal")return w.R.map(r=>fmtMd(r[0])+" – "+fmtMd(r[1])).join(", ")+" every year";
  if(w.t==="every")return "every "+(w.e===1?"day":w.e===7?"week":dur(w.e))+" from "+ANCH_W[w.a]+" until "+(w.u?ANCH_W[w.u]:"the planting is finished");
  const ds=w.ds,wk=ds.every(d=>d>0&&d%7===0);
  if(ds.length===1&&!ds[0])return "at "+ANCH_W[w.a];
  return (ds.length>1&&wk?ds.map(d=>d/7).join(" and ")+" weeks":ds.map(dur).join(" and "))+" after "+ANCH_W[w.a]+(w.fall?" (fall plantings)":"");
}
// every line on a crop's Steps list: the preloaded upkeep (its parent's, for a kind of), the parent's own steps, then its own
function stepsOf(C,f){
  const id=f.crop.id,base=f.my?(f.crop._base||""):"",off=gd.stepoff||{},wh=gd.stepwhen||{},L=[];
  const offOf=k=>!!((off[id]||{})[k]||(base&&(off[base]||{})[k]));
  const her=k=>{const v=(wh[id]||{})[k]||(base&&(wh[base]||{})[k]);return whenOk(v,false)?v:null;};
  const U=upkeepOf(C,f);
  ((U&&U.lines)||[]).forEach(x=>{const e=(K=>K&&K.byId(x.id))(careOf(C)),o=careWhen(x,!!(e&&e.season==="fall")),h=her(x.id);
    L.push({key:x.id,care:true,x,watch:!!x.watch,name:x.label||cap(plain(x.text)),orig:o,her:h,mine:!!((wh[id]||{})[x.id]),when:h?recWhen(h):o,off:offOf(x.id),parentOff:!!(base&&(off[base]||{})[x.id]),fall:!!(e&&e.season==="fall")});});
  if(base)ownList(base).forEach(s=>L.push({key:s.id,own:true,from:base,s,name:s.name,when:recWhen(s),off:!!((off[id]||{})[s.id])}));
  ownList(id).forEach(s=>L.push({key:s.id,own:true,s,name:s.name,when:recWhen(s),off:false}));
  return L;
}
// ── when a line is due ──
function anchorDay(o,p,a){   // a planting's real day for an event, or the day gardenflow plans while it isn't recorded
  const d=(p&&p.did)||{},st=o&&o.r?o.r.steps:[];
  const plan=k=>{const x=st.find(y=>y.step===k);return x?(isIso(x.done)?x.done:isIso(x.from)?x.from:""):"";};
  if(a==="sow")return isIso(d.sown)?d.sown:startOf(p);
  if(a==="up")return isIso(d.up)?d.up:plan("sprout");
  if(a==="out")return isIso(d.out)?d.out:plan("plantout");
  if(a==="first")return isIso(d.first)?d.first:plan("harvest");
  if(a==="planted"){const out=anchorDay(o,p,"out");return out||startOf(p);}
  return "";
}
function anchorReal(p,a){const d=(p&&p.did)||{};return a==="sow"||(a==="planted"?isIso(d.out)||!anchorDayPlanOut(p):isIso(d[{up:"up",out:"out",first:"first"}[a]]));}
function anchorDayPlanOut(p){return p&&p.how!=="seed"&&p.how!=="plant";}   // a planting that still has a plant-out step ahead (started indoors, in the greenhouse…)
function dueOf(w,o,p,done,t){   // per planting: {day, status} of the next time, or null
  if(!w||!p||(p.did&&p.did.done))return null;
  const A=anchorDay(o,p,w.a);if(!isIso(A))return null;
  const real=anchorReal(p,w.a);
  let day="";
  if(w.t==="after"){const D=w.ds.map(d=>addDays(A,d)).find(D=>!isIso(done)||addDays(D,-7)>done);if(!D)return null;day=D;}
  else{day=addDays(isIso(done)&&done>=A?done:A,w.e);if(w.u){const U=anchorDay(o,p,w.u);if(isIso(U)&&day>U)return null;}}
  if(!real)return w.t==="after"&&day>t&&day<=addDays(t,7)?{day,status:"soon"}:null;   // from a planned day: "coming up" at most — never due before it really happens
  return day<=t?{day,status:"due"}:w.t==="after"&&day<=addDays(t,7)?{day,status:"soon"}:null;   // a repeating step comes back when it's due, not a week ahead
}
function calOf(R,t){   // a yearly window: {open, end, status:"open"|"soon"} for now or the next 7 days, else null
  const y=+t.slice(0,4),out=[];
  for(const yy of [y-1,y,y+1]){const o=yy+"-"+R[0],e=(R[0]<=R[1]?yy:yy+1)+"-"+R[1];
    if(o<=t&&t<=e)out.push({open:o,end:e,status:"open"});else if(o>t&&o<=addDays(t,7))out.push({open:o,end:e,status:"soon"});}
  return out[0]||null;
}
function upItems(C,t){   // This week: every due or soon step of every picked crop, and the watch lines open now
  const P=livePicks(),PL=gd.plantings||{},items=[],watch=[];
  Object.keys(P).forEach(id=>{
    const f=findCrop(C,id);if(!f)return;
    stepsOf(C,f).forEach(L=>{
      if(L.off||!L.when)return;
      if(snoozed(id,L.key,t))return;
      if(L.when.t==="cal"){
        L.when.R.forEach(R=>{const w=calOf(R,t);if(!w)return;
          if(L.watch){if(w.status==="open"&&!watch.some(x=>x.crop===id&&x.key===L.key))watch.push({crop:id,f,L,w});return;}
          const yr=w.open.slice(0,4),dn=((((gd.stepdone||{})[id]||{})[L.key])||{})[yr];
          if(isIso(dn)&&dn>=w.open)return;
          if(!items.some(x=>x.crop===id&&x.key===L.key&&!x.pid))items.push({crop:id,f,L,key:L.key,year:yr,day:w.status==="open"?t:w.open,status:w.status==="open"?"due":"soon",w});});
        return;
      }
      Object.keys(PL).forEach(pid=>{const p=PL[pid];if(!p||p.crop!==id)return;
        if(L.fall&&L.care&&!L.her&&p.season!=="fall")return;   // the care file's "fall crops" side-dressing: fall plantings only
        const o=FILES.flow.ok()?chainOf(C,pid,t):null,dn=(p.own||{})[L.key],d=dueOf(L.when,o,p,dn,t);
        if(d)items.push({crop:id,f,L,key:L.key,pid,p,day:d.day,status:d.status});});
    });
  });
  items.sort((a,b)=>(a.status===b.status?0:a.status==="due"?-1:1)||(a.day<b.day?-1:a.day>b.day?1:0)||(a.f.crop.name<b.f.crop.name?-1:1));
  return {items,watch};
}
function upWeekHTML(C,t){
  if(!hasPicks())return "";
  if(CARE_FILE[C.B.id]&&!FILES.care.ok())need("care");   // a due upkeep line needs the care file (This week only; never the NOW line)
  for(const k in upMap)delete upMap[k];
  const U=upItems(C,t);if(!U.items.length&&!U.watch.length)return "";
  let h='';
  if(U.items.length){h+='<div class="gdn-h3">🧰 Steps to do</div>';U.items.forEach(it=>{h+=upItemHTML(C,it,t);});}
  if(U.watch.length){h+='<details class="gdn-miss"><summary class="gdn-h3">👀 Watch for ('+U.watch.length+')</summary>';
    U.watch.forEach(x=>{const c=x.f.crop,l=x.L.x;h+='<div class="gdn-line gdn-watch" data-sure="'+esc(l.sure)+'"><div class="gdn-lt"><button class="gdn-cn" onclick="gdnOpen('+q(x.crop)+')">'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</button>'+ubadge(C,careOf(C),l.sure,l.src)+'</div>'
      +'<div class="gdn-act">'+l.icon+' '+esc(x.L.name)+' <span class="gdn-win">until '+esc(fmtIso(x.w.end))+'</span></div>'+(l.look?'<div class="gdn-note">👀 '+esc(cap(plain(l.look)))+'</div>':'')+(l.act?'<div class="gdn-note">🧤 '+esc(cap(plain(l.act)))+'</div>':'')+'</div>';});
    h+='</details>';}
  return h;
}
function upItemHTML(C,it,t){
  const c=it.f.crop,L=it.L,id=it.crop+"|"+it.key+"|"+(it.pid||it.year);
  upMap[id]={crop:it.crop,key:it.key,pid:it.pid||"",year:it.year||"",name:L.name,cname:c.name,min:it.pid?startOf(it.p):""};
  const sure=L.care?(L.her?"yours":L.x.sure):"yours";
  let h='<div class="gdn-line gdn-upl'+(it.status==="due"&&it.day<addDays(t,-7)?' late':'')+'" data-sure="'+esc(sure)+'"><div class="gdn-lt"><button class="gdn-cn" onclick="gdnOpen('+q(it.crop)+')">'+(c.emoji?esc(c.emoji)+' ':'')+esc(c.name)+'</button>'
    +(L.care&&!L.her?ubadge(C,careOf(C),L.x.sure,L.x.src):badge(C,"yours"))+'</div>'
    +'<div class="gdn-act">'+esc(L.name)+' <span class="gdn-win">'+esc(whenWords(L.when))+'</span></div>'
    +'<div class="gdn-when">'+esc(it.status==="due"?(it.w?"Now, until "+fmtIso(it.w.end):it.day===t?"Today":"Since "+fmtIso(it.day)):(it.day===addDays(t,1)?"Tomorrow":"From "+fmtIso(it.day)))+'</div>';
  if(it.pid)h+='<div class="gdn-note">'+esc(startWords(it.p))+'.</div>';
  const nt=L.own?L.s.note:"";if(nt)h+='<div class="gdn-note">'+esc(nt)+'</div>';
  if(L.care&&L.x.label&&L.x.text)h+='<div class="gdn-note">'+esc(cap(plain(L.x.text)))+'</div>';
  if(upAt===id)h+='<div class="gdn-pick">Done on <input type="date" id="gdn-ud" class="gdn-in" value="'+t+'" max="'+t+'"'+(isIso(upMap[id].min)?' min="'+upMap[id].min+'"':'')+'> <button class="gdn-btn sm main" onclick="gdnUpDoneSave()">Save</button> <button class="gdn-btn sm" onclick="gdnUpNo()">Cancel</button></div>';
  else if(can())h+='<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnUpDoneAsk('+q(id)+')">✓ Done</button><button class="gdn-btn sm" onclick="gdnUpSnooze('+q(id)+')">💤 Not this week</button></div>';
  if(upAt!==id){const J={k:"u",crop:it.crop,key:it.key,name:c.name,emoji:c.emoji,act:L.name,start:it.day,due:it.w?it.w.end:""};if(it.pid)J.pid=it.pid;else J.year=it.year;h+=jbLine(J);}   // GARDENJOBSHOOK (never a 👀 watch line)
  return h+'</div>';
}
// ── on the card ──
function upCtlHTML(C,f,x,SL){   // under a preloaded line: its time on This week, ✏️ Timing, Switch off
  const S=(SL||stepsOf(C,f)).find(L=>L.care&&L.key===x.id);if(!S)return "";
  const base=f.my?f.crop._bp&&f.crop._bp.crop.name:"";
  let h='<div class="gdn-orig">';
  if(S.off)h+=S.parentOff&&!((gd.stepoff||{})[f.crop.id]||{})[x.id]?'Switched off on '+esc(poss(base))+' card.':'Switched off for your family.'+(can()?' <button class="gdn-btn sm" onclick="gdnUpOff('+q(x.id)+',false)">Switch on</button>':'');
  else{
    h+=S.when?'📅 On This week: '+esc(whenWords(S.when))+(S.her?' '+badge(C,"yours"):''):'Not on This week — '+(x.watch?'a pest to look for, not a job':'the calendar gives it no time');
    if(S.her&&S.mine&&can())h+=' <button class="gdn-btn sm" onclick="gdnUpWhenBack('+q(x.id)+')">↩ The calendar\'s'+(S.orig?': '+esc(whenWords(S.orig)):'')+'</button>';
    if(can()&&!x.watch)h+=' <button class="gdn-btn sm" onclick="gdnUpForm('+q(x.id)+')">✏️ Timing</button>';
    if(can())h+=' <button class="gdn-btn sm" onclick="gdnUpOff('+q(x.id)+',true)">Switch off</button>';
  }
  h+='</div>';
  if(stepForm&&stepForm.care===x.id&&stepForm.crop===f.crop.id)h+=stepFormHTML(C,f);
  return h;
}
function ownStepsHTML(C,f){
  const id=f.crop.id,L=stepsOf(C,f).filter(s=>s.own),mine=L.filter(s=>!s.from);
  let h='<div class="gdn-h3">✏️ Your steps</div>';
  if(!L.length)h+='<div class="gdn-sub">Add your own, like a step on a recipe card: it shows on 📅 This week when it\'s due.</div>';
  else{h+='<div class="gdn-chain">';
    L.forEach(s=>{const i=mine.indexOf(s);
      h+='<div class="gdn-step gdn-mystep'+(s.off?' gdn-off':'')+'" data-sure="yours" data-step="'+esc(s.key)+'"><div class="gdn-rw"><b>'+esc(s.name)+'</b> · '+esc(whenWords(s.when))+' '+badge(C,"yours")+'</div>';
      if(s.s.note)h+='<div class="gdn-note">'+esc(s.s.note)+'</div>';
      if(s.from){const pn=(f.crop._bp&&f.crop._bp.crop.name)||"";h+='<div class="gdn-orig">From '+esc(poss(pn))+' card.'+(s.off?' Switched off here.':'')+(can()?' <button class="gdn-btn sm" onclick="gdnUpOff('+q(s.key)+','+(s.off?'false':'true')+')">'+(s.off?'Switch on':'Switch off')+'</button>':'')+'</div>';}
      else if(stepForm&&stepForm.id===s.key)h+=stepFormHTML(C,f);
      else if(can())h+='<div class="gdn-btns"><button class="gdn-btn sm" onclick="gdnUpForm(\'\','+q(s.key)+')">✏️ Change</button>'
        +(i>0?'<button class="gdn-btn sm" onclick="gdnUpMove('+q(s.key)+',-1)">↑</button>':'')+(i<mine.length-1?'<button class="gdn-btn sm" onclick="gdnUpMove('+q(s.key)+',1)">↓</button>':'')
        +'<button class="gdn-btn sm" onclick="gdnUpRemove('+q(s.key)+')">🗑 Remove</button></div>';
      h+='</div>';});
    h+='</div>';}
  if(stepForm&&stepForm.crop===id&&!stepForm.id&&!stepForm.care)h+=stepFormHTML(C,f);
  else if(can())h+='<button class="gdn-btn sm" onclick="gdnUpForm()">＋ Add a step</button>';
  return h;
}
function stepFormHTML(C,f){
  const F=stepForm,k=F.kind,v=F.v||{},care=!!F.care;
  const num=(id,x)=>'<input class="gdn-in" id="'+id+'" type="number" min="1" max="365" inputmode="numeric" style="width:70px" value="'+esc(x==null?"":x)+'">';
  const unit=(id,d)=>'<select class="gdn-in" id="'+id+'"><option value="1"'+(d&&d%7?' selected':'')+'>days</option><option value="7"'+(!d||d%7===0?' selected':'')+'>weeks</option></select>';
  const n=d=>d==null?"":d%7===0&&d?d/7:d;
  const anch=(id,cur,end)=>'<select class="gdn-in" id="'+id+'">'+(end?'<option value="">the planting is finished</option>':'')+ANCH.map(a=>'<option value="'+a+'"'+(a===cur?' selected':'')+'>'+ANCH_W[a]+'</option>').join("")+'</select>';
  const sel=(id,cur,max)=>'<select class="gdn-in" id="'+id+'">'+Array.from({length:max},(_,i)=>i+1).map(x=>'<option value="'+x+'"'+(x===cur?' selected':'')+'>'+(max===12?MON[x-1]:x)+'</option>').join("")+'</select>';
  let h='<div class="gdn-form">';
  if(!care)h+='<label>Step <input class="gdn-in wide" id="gdn-stn" maxlength="60" placeholder="e.g. Pinch suckers" value="'+esc(F.name||"")+'"></label>'
    +'<label>Note (optional) <input class="gdn-in wide" id="gdn-stt" maxlength="200" value="'+esc(F.note||"")+'"></label>';
  h+='<label>When <select class="gdn-in" id="gdn-stk" onchange="gdnUpKind(this.value)">'+[["after","After something"],["every","Again and again"],["cal","By the calendar, every year"]].map(([a,b])=>'<option value="'+a+'"'+(a===k?' selected':'')+'>'+b+'</option>').join("")+'</select></label><div class="gdn-pick">';
  if(k==="after")h+=num("gdn-stdn",n(v.days))+unit("gdn-stdu",v.days)+' after '+anch("gdn-sta",v.after||"out");
  else if(k==="every")h+='Every '+num("gdn-stdn",n(v.every))+unit("gdn-stdu",v.every)+' from '+anch("gdn-sta",v.after||"out")+' until '+anch("gdn-stu",v.until||"",true);
  else{const fm=v.from||"",tm=v.to||"";h+='From '+sel("gdn-stfm",fm?+fm.slice(0,2):1,12)+sel("gdn-stfd",fm?+fm.slice(3):1,31)+' to '+sel("gdn-sttm",tm?+tm.slice(0,2):1,12)+sel("gdn-sttd",tm?+tm.slice(3):15,31);}
  h+='</div><div class="gdn-sub">'+(care?'Your timing, for your family only. The calendar\'s stays one tap away.':k==="cal"?'For trees, bushes and other plants that come back: it shows once a year in this window.':'Counted for each planting of this crop, from the day you mark (until then it only shows as coming up, from the day it\'s planned for).')+'</div>'
    +'<button class="gdn-btn sm main" onclick="gdnUpSave()">Save</button> <button class="gdn-btn sm" onclick="gdnUpFormNo()">Cancel</button></div>';
  return h;
}
function stepCard(){const C=core();const f=C&&card&&findCrop(C,card);return f?{C,f}:null;}
function readWhen(k){   // the form's WHEN, as saved; null when it isn't filled in right
  const n=+val("gdn-stdn"),u=+val("gdn-stdu")||1,a=val("gdn-sta");
  if(k==="after"){const d=n*u;return isFinite(d)&&d>=0&&val("gdn-stdn")!==""&&whenOk({after:a,days:d})?{after:a,days:d}:null;}
  if(k==="every"){const e=n*u,w={after:a,every:e},un=val("gdn-stu");if(un)w.until=un;return whenOk(w)?w:null;}
  const md=(m,d)=>pad2(+val(m))+"-"+pad2(+val(d)),w={from:md("gdn-stfm","gdn-stfd"),to:md("gdn-sttm","gdn-sttd")};
  return whenOk(w)?w:null;
}
// ── what the buttons do ──
function gdnUpForm(care,id){
  const s=stepCard();if(!s||!can())return;const c=s.f.crop.id;
  if(id){const r=((gd.steps||{})[c]||{})[id];if(!r)return;stepForm={crop:c,id,name:r.name,note:r.note||"",kind:r.from?"cal":r.every?"every":"after",v:clone(r)};}
  else if(care){const L=stepsOf(s.C,s.f).find(x=>x.care&&x.key===care);if(!L)return;const h=L.her||{};
    stepForm={crop:c,care,kind:h.from?"cal":h.every?"every":h.after?"after":(L.orig&&L.orig.t==="cal"?"cal":"after"),v:h.after||h.from?clone(h):(L.orig&&L.orig.t==="cal"?{from:L.orig.R[0][0],to:L.orig.R[0][1]}:{})};}
  else stepForm={crop:c,kind:"after",v:{},name:"",note:""};
  msg="";draw();
}
function gdnUpKind(k){if(!stepForm)return;if(!stepForm.care){stepForm.name=val("gdn-stn");stepForm.note=val("gdn-stt");}stepForm.kind=["after","every","cal"].indexOf(k)>=0?k:"after";draw();}
function gdnUpFormNo(){stepForm=null;msg="";draw();}
function gdnUpSave(){
  const F=stepForm,s=stepCard();if(!F||!s||F.crop!==s.f.crop.id||!can())return;
  const w=readWhen(F.kind);
  if(!F.care){F.name=val("gdn-stn");F.note=val("gdn-stt");}
  if(!w){msg=F.kind==="cal"?"Pick a real date for both ends.":"Fill in how many days or weeks.";draw();return;}
  if(F.care){if(!put("garden/stepwhen/"+F.crop+"/"+F.care,w))return;stepForm=null;msg="";draw();return;}
  const name=val("gdn-stn"),note=val("gdn-stt");
  if(!name){msg="Give the step a name first.";F.v=w;draw();return;}
  const old=F.id?((gd.steps||{})[F.crop]||{})[F.id]:null,id=F.id||sid2();
  const r=Object.assign({name:name.slice(0,60)},note?{note:note.slice(0,200)}:{},w,{ts:old&&old.ts?old.ts:Date.now()});
  if(!put("garden/steps/"+F.crop+"/"+id,r)){msg="That step couldn't be saved.";draw();return;}
  stepForm=null;msg="";draw();
}
function gdnUpOff(key,on){const s=stepCard();if(!s||!can())return;put("garden/stepoff/"+s.f.crop.id+"/"+key,on?true:null);draw();}
function gdnUpWhenBack(key){const s=stepCard();if(!s||!can())return;put("garden/stepwhen/"+s.f.crop.id+"/"+key,null);stepForm=null;draw();}
function gdnUpMove(id,dir){   // the order is the records' ts: swap with the neighbour (two record writes)
  const s=stepCard();if(!s||!can())return;const c=s.f.crop.id,L=ownList(c),i=L.findIndex(x=>x.id===id),j=i+dir;
  if(i<0||j<0||j>=L.length)return;
  const a=L[i],b=L[j],ta=a.ts,tb=b.ts===ta?ta+dir:b.ts,rec=x=>{const r=Object.assign({},x);delete r.id;return r;};
  put("garden/steps/"+c+"/"+a.id,Object.assign(rec(a),{ts:tb}));put("garden/steps/"+c+"/"+b.id,Object.assign(rec(b),{ts:ta}));draw();
}
function gdnUpRemove(id){
  const s=stepCard();if(!s||!can())return;const c=s.f.crop.id,r=((gd.steps||{})[c]||{})[id];if(!r)return;
  const keep=clone(r);if(put("garden/steps/"+c+"/"+id,null))undo={path:"garden/steps/"+c+"/"+id,val:keep,text:"Removed the step \""+r.name+"\"."};
  stepForm=null;draw();
}
function gdnUpDoneAsk(id){if(!upMap[id]||!can())return;upAt=id;draw();}
function gdnUpNo(){upAt=null;draw();}
function gdnUpDoneSave(iso){
  const M=upMap[upAt];upAt=null;if(!M||!can()){draw();return;}
  if(!isIso(iso))iso=val("gdn-ud");
  const t=today();if(!isIso(iso)||iso>t)iso=t;if(isIso(M.min)&&iso<M.min)iso=M.min;
  const path=M.pid?"garden/plantings/"+M.pid+"/own/"+M.key:"garden/stepdone/"+M.crop+"/"+M.key+"/"+M.year;
  const was=M.pid?(((gd.plantings||{})[M.pid]||{}).own||{})[M.key]:((((gd.stepdone||{})[M.crop]||{})[M.key])||{})[M.year];
  if(put(path,iso))undo={path,val:isIso(was)?was:null,text:"✓ "+M.cname+": "+M.name+", "+fmtIso(iso)};
  draw();
}
function gdnUpSnooze(id){
  const M=upMap[id];if(!M||!can())return;
  const back=addDays(today(),7),path="garden/snooze/"+M.crop+"/"+M.key;
  if(put(path,back))undo={path,text:"💤 "+M.cname+": "+M.name+" is back on "+fmtIso(back)};
  draw();
}
// GARDENOWNSTEPS_END
// GARDENSPACESPAGE_START — 🧺 Spaces (PLAN §4.7 first paragraph, §4.13; plan step 5; her working answer to Q6 2026-12-01: the list
// first, fast on a phone, the grid map later; "dad can too"; every family owns different things, so nothing is assumed or
// preloaded). The list, the form, the chooser and the plant counts are gardenspaces.js (HA_GARDEN_SPACES, pure); this block is
// the page's side: loading it only for ⚙ My garden and a planting's own page (never This week, Crops, Seeds or the NOW line —
// none of them show a space), the ctx it draws from, the write check, and the gdnSpc… buttons. garden/spaces is listened to when
// the page opens, like the Seeds nodes; the NOW line never reads it.
//   Writes (all through put(); Mom or Dad, not in GD_MOM; kids and other links nothing; ?dryrun=1 nothing):
//   ＋ Add / ✏️ Change: one whole record (↩ Undo removes it / puts the old one back) · ▲▼: the two records that swap places ·
//   🗑 Remove: a space no planting uses → the record goes (↩ Undo puts it back); one a planting uses (any year) → put away
//   (hid = today): it leaves the list and the chooser, its plantings keep its name, ↩ Undo writes it back without hid ·
//   📍 Where it grows: garden/plantings/<pid>/space, one field (choosing "Not set" removes it).
let spcForm=null, spcMsg="";   // {sid:"new"|sid, kind, draft?} while the form is open
function SPC(){return FILES.spaces.ok()?window.HA_GARDEN_SPACES:null;}
function spcPutOk(a,val){const SP=SPC();return !!SP&&SP.putOk(a,val,{can:can(),spaces:gd.spaces||{},plantings:gd.plantings||{}});}
function spcCtx(C){return {spaces:gd.spaces||{},plantings:gd.plantings||{},year:thisYear(),can:can(),esc,q,badge:(s,src)=>badge(C,s,src),
  crop:id=>{const f=findCrop(C,id);return f?f.crop:null;},form:spcForm,msg:spcForm?spcMsg:""};}
function spcWait(){   // "" when the file and garden/spaces are in; otherwise the line to show
  need("spaces");
  if(fst.spaces==="fail")return '<div class="gdn-sub">Couldn\'t load the spaces. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>';
  return SPC()&&seen.spaces?"":'<div class="gdn-sub">Loading the spaces…</div>';
}
function spacesHTML(C){wkReady();const w=spcWait();if(w)return '<div class="gdn-h3">🧺 Spaces</div>'+w;const k=wkSpc(C);k.top=mapGoHTML()+(k.top||"");return SPC().listHTML(Object.assign(spcCtx(C),k));}   // GARDENWORKHOOK: + the work summary and each card's minutes; GARDENMAPPAGE: 🗺 Open the map first
function spcWhereHTML(C,pid){const w=spcWait();return w?"":SPC().whereHTML(spcCtx(C),pid);}
function spcVals(){let r=false;try{const c=document.getElementById("gdn-spr");r=!!(c&&c.checked);}catch(e){}
  return {name:val("gdn-spn"),kind:val("gdn-spk"),w:val("gdn-spw"),l:val("gdn-spl"),sqft:val("gdn-sps"),count:val("gdn-spc"),sun:val("gdn-spu"),mulch:val("gdn-spm"),water:val("gdn-spa"),raised:r};}
function gdnSpcAdd(){if(!can()||!SPC())return;spcForm={sid:"new",kind:"bed"};spcMsg="";draw();}
function gdnSpcEdit(id){if(!can()||!SPC()||!(gd.spaces||{})[id])return;spcForm={sid:id,kind:gd.spaces[id].kind};spcMsg="";draw();}
function gdnSpcNo(){spcForm=null;spcMsg="";draw();}
function gdnSpcKind(k){if(!spcForm)return;spcForm.draft=spcVals();spcForm.kind=String(k||"");draw();}
function gdnSpcSave(){
  const SP=SPC();if(!can()||!spcForm||!SP)return;
  const isNew=spcForm.sid==="new",old=isNew?null:(gd.spaces||{})[spcForm.sid];
  if(!isNew&&!old){spcForm=null;draw();return;}
  const id=isNew?sid("s-"):spcForm.sid,v=spcVals(),r=SP.fromForm(v,old,{order:SP.nextOrder(gd.spaces),ts:Date.now()});
  if(r.err){spcMsg=r.err;spcForm.draft=v;spcForm.kind=v.kind||spcForm.kind;draw();return;}
  const path="garden/spaces/"+id;
  if(put(path,r.rec)){undo=old?{path,val:clone(old),text:"✏️ Changed "+r.rec.name}:{path,text:"＋ "+r.rec.name};spcForm=null;spcMsg="";}
  draw();
}
function gdnSpcMove(id,dir){const SP=SPC();if(!can()||!SP)return;SP.move(gd.spaces,id,dir).forEach(w=>put(w.path,w.val));draw();}
function gdnSpcRemove(id){
  const SP=SPC();if(!can()||!SP)return;
  const R=SP.removePlan(gd.spaces,gd.plantings,id,today());
  if(R&&put(R.path,R.val))undo={path:R.path,val:R.keep,text:R.text};
  spcForm=null;draw();
}
function gdnSpcSet(pid,id){if(!can()||!SPC()||!(gd.plantings||{})[pid])return;put("garden/plantings/"+pid+"/space",id?String(id):null);draw();}
// GARDENSPACESPAGE_END
// GARDENWORKHOOK_START — ⏱ Work and weeds (PLAN §4.8, §4.13 garden/log; plan step 10; her words 2026-12-01: "this much work and
// this much weeds … and say when each part of the garden would need to have the weeds pulled"; her yes 2026-12-03 to the
// remaining steps). gardenwork.js does the estimates and gardenworkpage.js turns them into words (both HA_GARDEN_…, pure); this
// block is the page's side: loading both only for 📅 This week and ⚙ My garden, only for Mom or Dad, and only when a space that
// is not put away has a planting (never wake(), never the NOW line, a card, Crops, Seeds or a planting's page); the ctx; the
// write check; the two gdnWk… buttons. garden/log is listened to when the page opens (renderGarden), like garden/spaces.
//   On the page: 📅 This week — "🌿 Weeding" folded right after 🌱 Growing now; ⚙ My garden ▸ 🧺 Spaces — the "⏱ This plan"
//   summary under the section's intro, and each growing space's card gets its minutes and its weeding (gardenspaces.js's
//   ctx.top / ctx.more). The forecast is only what gardenwxpage.js already keeps on the device (its forecast() never fetches).
//   The one write: ✓ Weeded → garden/log/<l-…> {t:"weed", space, iso, by, mins?} through put() (Mom or Dad, not in GD_MOM; dry
//   run nothing); ↩ Undo removes it.
let wkMsg="", wkFold={weed:false,why:false};
function WKP(){return FILES.work.ok()&&FILES.workpage.ok()?window.HA_GARDEN_WORKPAGE:null;}
function wkHas(){const S=gd.spaces||{},P=gd.plantings||{};return Object.keys(P).some(k=>{const p=P[k],s=p&&p.space&&S[p.space];return !!(p&&p.crop&&s&&!s.hid);});}   // = gardenworkpage needed(): checked before the file is here
function wkOn(){return can()&&!!seen.spaces&&!!seen.plantings&&wkHas();}
function wkReady(){   // the module when both files and garden/log are in; "fail" when a file failed; null while waiting or off
  if(!wkOn())return null;
  need("work");need("workpage");
  if(fst.work==="fail"||fst.workpage==="fail")return "fail";
  return WKP()&&seen.log?WKP():null;
}
const WK_FAIL='<div class="gdn-sub">Couldn\'t load the garden work. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>';
function wkPutOk(a,val){const X=WKP();return !!X&&X.logPutOk(a,val,{can:can(),spaces:gd.spaces||{},log:gd.log||{},today:today()});}
function wkFc(){try{const X=window.HA_GARDEN_WXPAGE;return FILES.wxpage.ok()&&X&&typeof X.forecast==="function"?X.forecast():null;}catch(e){return null;}}   // only the copy already on this device
function wkCtx(C){return {W:window.HA_GARDEN_WORK,spaces:gd.spaces||{},plantings:gd.plantings||{},log:gd.log||{},packs:[C.B,pk("nc-central-extra"),myPack(C)].filter(Boolean),cropsKey:JSON.stringify(gd.mycrops||{}),
  profile:{firstFrost:prof(C).firstFrost},today:today(),can:can(),by:isMom()?"mom":"dad",esc,q,
  crop:id=>{const f=findCrop(C,id);return f?{name:f.crop.name,emoji:f.crop.emoji}:null;},forecast:wkFc(),msg:wkMsg,fold:wkFold};}
function wkWeekHTML(C){const X=wkReady();return X==="fail"?WK_FAIL:X?X.weedHTML(wkCtx(C)):"";}
function wkSpc(C){const X=wkReady();if(X==="fail")return {top:WK_FAIL};if(!X)return {};const c=wkCtx(C);return {top:X.summaryHTML(c),more:sid=>X.cardHTML(c,sid)};}
function gdnWkDone(s){
  const X=WKP(),C=core();if(!can()||!X||!C)return;
  let m="";try{const b=document.getElementById("gdn-wkm-"+s);m=b&&b.value!=null?String(b.value):"";}catch(e){}
  const R=X.weededPlan(wkCtx(C),String(s||""),{id:sid("l-"),mins:m});
  if(R.err){wkMsg=R.err;wkFold.weed=true;draw();return;}
  if(put(R.path,R.val)){undo={path:R.path,text:R.text};wkMsg="";}
  draw();
}
function gdnWkFold(k,o){if(k==="weed"||k==="why")wkFold[k]=!!o;}   // remembered in memory only; no redraw (the browser already moved it)
// GARDENWORKHOOK_END
// GARDENHARVESTPAGE_START — 🥕 Harvest (PLAN §4.1 "Harvest → pantry: your tap", §4.10 "Did the garden pay?", §4.11, §4.13; plan step 8;
// her working answer to Q10 2026-12-01: quick units — a count, "a bowl", pounds — and the value from a price list she can edit;
// "dad can too"; her yes 2026-12-03 to the remaining steps; the hub's calls 2026-12-03: a tab named 🥕 Harvest, 🧺 stays with
// Spaces, "Picked some" drawn here as its own string). gardenharvest.js (HA_GARDEN_HARVEST, pure) draws the tab and plans every
// write; this block is the page's side: loading it only when 🥕 Harvest is drawn (never wake(), the NOW line, This week, Crops,
// Seeds or ⚙ My garden), listening to garden/harvest and garden/money/prices only then, the ctx, the write check and the
// gdnHv… buttons. A kid's device never gets here (renderGarden locks it before anything is read).
//   Writes (all through put(); Mom or Dad, not in GD_MOM; ?dryrun=1 nothing): Log / ✏️ Change → garden/harvest/<h-…>, the whole
//   record (↩ Undo removes it / puts the old one back) · 🗑 Remove → null (↩ Undo puts it back) · "first picking?" Yes →
//   garden/plantings/<pid>/did/first (↩ Undo removes it) · 💲 a price → garden/money/prices/<crop> {p, unit} (↩ Undo) ·
//   🥕 → Pantry → the Kitchen's own panAdd (only on this tap; never in a dry run; never when the Kitchen area is off; never for a
//   line already sent), then garden/harvest/<h-…>/pantry = today, one field. panAdd is handed to gardenharvest.js's pantrySend,
//   which checks all of that before calling it.
let hvForm=null, hvMsg="", hvPrice=null, hvPMsg="", hvOffer=null, hvAll=false;
function HV(){return FILES.harvest.ok()?window.HA_GARDEN_HARVEST:null;}
function hvPeople(){try{return typeof ROSTER_DEF!=="undefined"&&Array.isArray(ROSTER_DEF)?ROSTER_DEF.map(k=>({id:String((k&&k.id)||""),name:String((k&&k.name)||"")})):[];}catch(e){return [];}}   // the family's own people, never a built-in name
function hvCrop(id){const C=core();const f=C&&findCrop(C,id);return f?{name:f.crop.name,emoji:f.crop.emoji}:null;}   // own crops through myPack (findCrop)
function hvBase(){return {can:can(),harvest:gd.harvest||{},prices:(gd.money||{}).prices||{},people:hvPeople(),today:today(),plantings:gd.plantings||{},crop:hvCrop};}
function hvPutOk(a,val){const X=HV();return !!X&&X.putOk(a,val,hvBase());}
function hvListen(){
  listen("harvest");
  if(listening.prices)return;listening.prices=true;   // garden/money/prices alone (listen() would file it under gd["money/prices"])
  if(typeof db==="undefined"||!db){seen.prices=true;return;}
  try{db.ref("garden/money/prices").on("value",s=>{const v=s.val();gd.money=Object.assign({},gd.money,{prices:(v&&typeof v==="object")?v:{}});seen.prices=true;changed();});}catch(e){seen.prices=true;}
}
function hvWait(){   // "" when the file and both nodes are in; otherwise the line to show
  hvListen();need("harvest");need("extra");   // the longer crop list too, so a picking of one of those crops shows its name
  if(fst.harvest==="fail")return '<div class="gdn-sub">Couldn\'t load the harvest log. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>';
  return HV()&&seen.harvest&&seen.prices?"":'<div class="gdn-sub">Opening the harvest log…</div>';
}
function hvCrops(C){const L=[],add=c=>{if(c&&c.id)L.push({id:c.id});};(C.B.crops||[]).forEach(add);const X=FILES.extra.ok()?xv(C):null;if(X)(X.crops||[]).forEach(add);(myPack(C).crops||[]).forEach(add);return L;}
function hvPantryOk(){try{return typeof panAdd==="function"&&(typeof areaOn!=="function"||!!areaOn("kitchen"));}catch(e){return false;}}   // the Kitchen area is on
function hvZone(n){try{return typeof grPlaceGuess==="function"?grPlaceGuess(n):"produce";}catch(e){return "produce";}}   // the Kitchen's own guess
function hvSpent(){const X=MONEY();return X&&seen.mreceipts?X.totals(gd.money,thisYear()).spent:undefined;}   // GARDENMONEYHOOK: 💰 Money's "spent this year", only when its receipts are already on this device (Harvest never loads them)
function hvCtx(C){return Object.assign(hvBase(),{year:thisYear(),picks:livePicks(),crops:hvCrops(C),me:isMom()?"mom":"dad",esc,q,badge:s=>badge(C,s),
  form:hvForm,msg:hvMsg,priceForm:hvPrice,priceMsg:hvPMsg,offer:hvOffer,all:hvAll,dry:dry(),pantryOk:hvPantryOk(),zoneFor:hvZone,spent:hvSpent()});}
function harvestHTML(C){const w=hvWait();return w?'<div class="gdn-h3">🥕 Harvest</div>'+w:HV().pageHTML(hvCtx(C));}
function hvQuickBtn(o){   // 🥕 Picked some on a 🌱 Growing now line: in the ground, or picking already begun
  const p=o&&o.p,d=(p&&p.did)||{};
  if(!can()||!p||!p.crop||!(d.first||d.out||(o.n&&o.n.step==="harvest")))return "";
  return '<button class="gdn-btn sm" onclick="gdnHvQuick('+q(p.crop)+')">🥕 Picked some</button>';
}
function hvVal(id){try{const e=document.getElementById(id);return e&&e.value!=null?String(e.value):"";}catch(e){return "";}}
function hvDraft(){const d={qty:hvVal("gdn-hvq"),iso:hvVal("gdn-hvd"),by:hvVal("gdn-hvb")};if(root&&String(root.innerHTML||"").indexOf('id="gdn-hvp"')>=0)d.planting=hvVal("gdn-hvp");return d;}   // planting only when the chooser was drawn
function hvVals(){return Object.assign({crop:hvForm&&hvForm.crop,unit:hvForm&&hvForm.unit},hvDraft());}
function gdnHvCrop(id){if(!can()||!HV())return;hvForm={hid:"new",crop:String(id||"")};hvMsg="";hvOffer=null;draw();}
function gdnHvUnit(u){if(!hvForm)return;hvForm.draft=hvDraft();hvForm.unit=String(u||"");draw();}
function gdnHvSave(){
  const X=HV(),C=core();if(!can()||!X||!C||!hvForm)return;
  const P=X.savePlan(hvCtx(C),hvVals(),sid("h-"),Date.now());
  if(P.err){hvMsg=P.err;hvForm.draft=hvDraft();draw();return;}
  if(put(P.path,P.val)){undo=P.undo;hvOffer=P.offer||null;hvForm=null;hvMsg="";}
  draw();
}
function gdnHvNo(){hvForm=null;hvMsg="";draw();}
function gdnHvEdit(hid){if(!can()||!HV()||!(gd.harvest||{})[hid])return;hvForm={hid:String(hid)};hvMsg="";hvOffer=null;draw();}
function gdnHvRemove(hid){
  const X=HV(),C=core();if(!can()||!X||!C)return;
  const R=X.removePlan(hvCtx(C),String(hid||""));
  if(R&&put(R.path,null))undo=R.undo;
  if(hvForm&&hvForm.hid===hid)hvForm=null;
  draw();
}
function gdnHvPantry(hid){   // the ONE place garden.js hands the Kitchen's panAdd over, and only on this tap
  const X=HV(),C=core();if(!can()||!X||!C)return;
  msg="";
  const r=X.pantrySend(hvCtx(C),String(hid||""),{panAdd:typeof panAdd==="function"?panAdd:null,put});
  if(r.ok){toast(r.toast);undo=null;}else msg=r.msg;   // the pantry keeps the item, so no ↩ Undo is left showing for it
  draw();
}
function gdnHvFirstYes(){const O=hvOffer;hvOffer=null;if(O&&can()&&put(O.path,O.val))undo={path:O.path,text:"✓ First picking marked, "+fmtIso(O.val)};draw();}
function gdnHvFirstNo(){hvOffer=null;draw();}
function gdnHvPrice(c){if(!can()||!HV())return;hvPrice=String(c||"");hvPMsg="";draw();}
function gdnHvPriceSave(){
  const X=HV(),C=core();if(!can()||!X||!C||!hvPrice)return;
  const P=X.pricePlan(hvCtx(C),hvPrice,{p:hvVal("gdn-hvpp"),unit:hvVal("gdn-hvpu")});
  if(P.err){hvPMsg=P.err;draw();return;}
  if(put(P.path,P.val)){undo=P.undo;hvPrice=null;hvPMsg="";}
  draw();
}
function gdnHvPriceNo(){hvPrice=null;hvPMsg="";draw();}
function gdnHvPriceRemove(c){const X=HV(),C=core();if(!can()||!X||!C)return;const R=X.priceRemovePlan(hvCtx(C),String(c||""));if(R&&put(R.path,null))undo=R.undo;hvPrice=null;hvPMsg="";draw();}
function gdnHvAll(){hvAll=true;draw();}
function gdnHvQuick(c){if(!can())return;sec="harvest";card=null;chain=null;stepAt=null;msg="";hvForm={hid:"new",crop:String(c||"")};hvMsg="";hvOffer=null;hvPrice=null;remember();draw();}
// GARDENHARVESTPAGE_END
// GARDENMONEYHOOK_START — 💰 Money (PLAN §4.1 "one home per control", §4.10 "Did the garden pay?", §4.14; plan step 6; her yes
// 2026-12-03 to the remaining steps; the hub's calls 2026-12-03: a 💰 Money tab right after 🥕 Harvest, the budget Mom's and the
// receipts Mom's or Dad's, "Other / not garden" never counted, "Keep the photos" off until she ticks it). gardenmoney.js
// (HA_GARDEN_MONEY) draws the tab, reads a receipt photo with the family's own Claude key and checks every value; this block is the
// page's side: loading it, and listening to garden/money/receipts and garden/money/budget, only when 💰 Money is drawn or the
// Budget ▸ Overview card asks (never wake(), the NOW line or another tab); the write check for those two paths (money/prices stays
// 🥕 Harvest's — put() sends each money path to one checker); the photo door; the redraw; and the card.
//   Writes: receipts (Mom or Dad) and the budget (Mom only; GD_MOM too) through put(); gardenPhotos/<r-…> through putPhoto() only —
//   Mom or Dad, that one pattern, never in a dry run. Reads the photos only when a receipt is opened. A kid's device never gets here
//   (renderGarden locks it before anything is read, and the card asks can() first). Totals are worked out each time, never stored.
const GD_PHOTO=/^gardenPhotos\/r-[a-z0-9]{4,24}$/;
let mnWait=false, mnRoot=null, mnCardAsked=false;
function MONEY(){return FILES.money.ok()?window.HA_GARDEN_MONEY:null;}
function mnListen(){   // two listeners, each merged into gd.money on its own key — 🥕 Harvest's gd.money.prices is never touched
  [["receipts","mreceipts"],["budget","mbudget"]].forEach(([k,s])=>{
    if(listening[s])return;listening[s]=true;
    if(typeof db==="undefined"||!db){seen[s]=true;return;}
    try{db.ref("garden/money/"+k).on("value",v=>{const x=v.val(),o={};o[k]=(x&&typeof x==="object")?x:{};gd.money=Object.assign({},gd.money,o);seen[s]=true;changed();});}catch(e){seen[s]=true;}
  });
}
function mnIn(){return !!MONEY()&&!!seen.mreceipts&&!!seen.mbudget;}
// every space (put-away ones too) and any crop the page knows, so ↩ Undo of an older receipt still passes
function moneyPutOk(a,val){const X=MONEY();return !!X&&X.putOk(a,val,{can:can(),isMom:isMom(),spaces:id=>!!(gd.spaces||{})[id],crops:id=>{const C=core();return !!(C&&findCrop(C,id));}});}
function putPhoto(rid,urls){   // the second, narrow door: gardenPhotos/<r-…> only
  const X=MONEY(),p="gardenPhotos/"+rid;
  if(!can()||!X||!GD_PHOTO.test(p)||!X.photosOk(rid,urls))return false;
  if(live()){const r=db.ref(p);if(urls===null)r.remove();else r.set(urls);}
  return true;
}
function readPhotos(rid){
  const p="gardenPhotos/"+rid;
  if(!can()||!GD_PHOTO.test(p)||typeof db==="undefined"||!db)return Promise.reject(new Error("offline"));
  try{return Promise.resolve(db.ref(p).once("value")).then(s=>s&&typeof s.val==="function"?s.val():null);}catch(e){return Promise.reject(e);}
}
function mnSpaces(){const S=gd.spaces||{};return Object.keys(S).filter(id=>S[id]&&!S[id].hid&&typeof S[id].name==="string").sort((a,b)=>((+S[a].order||0)-(+S[b].order||0))||(a<b?-1:1)).map(id=>({id,name:S[id].name}));}
function mnCrops(){
  const C=core();if(!C)return [];const ids={};
  Object.keys(livePicks()).forEach(id=>{ids[id]=1;});(myPack(C).crops||[]).forEach(c=>{if(c&&c.id)ids[c.id]=1;});
  return Object.keys(ids).map(id=>{const f=findCrop(C,id);return f?{id,name:f.crop.name,emoji:f.crop.emoji||""}:null;}).filter(Boolean).sort((a,b)=>a.name.toLowerCase()<b.name.toLowerCase()?-1:1);
}
// 💰 Money's own redraw (the hub's rule 2026-12-03). busy() counts a SELECT, and a kind / 📍 space / 🌱 crop select or the keep tick
// calls this while it still has focus, so busy() would leave the line's sum and the ✨ guess chip stale. So this skips busy() — but
// never takes a typing box from under her: if a box she types in has focus (a read or the photos finishing while she types the
// store), it waits for her next tap. Every keystroke is already kept by gardenmoney.js, so the wait loses nothing. Listener-driven
// redraws still go through busy() in changed().
function mnTyping(){try{const a=document.activeElement;return !!(a&&root&&root.contains&&root.contains(a)&&(a.tagName==="TEXTAREA"||(a.tagName==="INPUT"&&!/^(checkbox|radio|file|button|submit)$/i.test(String(a.type||"")))));}catch(e){return false;}}
function mnRedraw(){
  if(!onPage()||sec!=="money")return;
  if(mnTyping()){mnWait=true;if(mnRoot!==root&&root&&typeof root.addEventListener==="function"){mnRoot=root;root.addEventListener("click",mnFlush);}return;}
  mnWait=false;draw();
}
function mnFlush(){if(mnWait)mnRedraw();}   // her next tap anywhere on the page (after that tap's own handler has run)
const MNP={can,isMom,today,dry,money:()=>gd.money,spaces:mnSpaces,crops:mnCrops,put,putPhoto,readPhotos,redraw:mnRedraw,toSeeds:spFromMoney,
  key:()=>{if(dry())return "";try{return (typeof kitCapKey==="function"&&kitCapKey())||"";}catch(e){return "";}}};   // a dry run never reads a receipt
function moneyHTML(){
  mnListen();need("money");need("extra");   // the longer crop list too, so a line tagged with one of those crops keeps its name
  if(fst.money==="fail")return '<div class="gdn-sub">Couldn\'t load the money page. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>';
  if(!mnIn())return '<div class="gdn-sub">Opening the money…</div>';
  const X=MONEY();X.bind(MNP);return X.sectionHTML();
}
// 📊 Budget ▸ Overview (index.html's BUDGETTAB asks; Mom only there): read-only numbers, null until they are in
function mnCardHTML(){const X=MONEY();return X&&mnIn()?X.cardHTML(X.cardNumbers(gd.money,thisYear())):null;}
window.gardenMoneyCard=function(){if(!can())return null;mnCardAsked=true;mnListen();need("money");return mnCardHTML();};
window.gardenMoneyGo=function(){if(can())gdnSec("money");};   // the card's tap (index.html's gardenMoneyOpen), after it opens the Garden page
function mnPatchCard(){try{const el=document.getElementById("bud-garden"),b=el&&el.lastChild,h=b&&mnCardHTML();if(h)b.innerHTML=h;}catch(e){}}   // only while the card is on screen; no renderAll
// GARDENMONEYHOOK_END
// GARDENMAPPAGE_START — 🗺 the map (PLAN §4.7, §4.13; plan step 9; her working answer to Q6 2026-12-01: "the list first, fast on a
// phone, the grid map later"; the hub's decisions 2026-12-03: a button on ⚙ My garden ▸ 🧺 Spaces, not a tab; the garden/marks
// node; perms keep gone:"YYYY"). gardenmap.js (HA_GARDEN_MAP) draws the yard in feet and each bed in square feet, and does every
// drag, tap and check itself (its own gdmp- names, its listeners on the page's root, nothing on window); this block is the page's
// side: the button, the full-page view with a clear way back, loading the file only once the button is tapped (never wake(), never
// the 🔴 NOW line, This week, Crops or Seeds), reading garden/perms and garden/marks only while the map is open (and letting go
// when it closes), the write check (gardenmap's putOk), and holding redraws while a finger or the mouse is down on the map.
//   Writes (all through put(); Mom or Dad, not in GD_MOM; kids and other links nothing; ?dryrun=1 nothing): one per action —
//   a space placed / moved / turned / taken off → its whole garden/spaces record (gardenspaces.js's check, which keeps x, y,
//   turn) · a planting placed / moved / resized / taken off → garden/plantings/<pid>/cells · a perennial or marker added, moved,
//   changed or removed → its whole garden/perms or garden/marks record. An earlier year is read-only. ↩ Undo writes the old one back.
let mapOpen=false;
const MAP_N=["perms","marks"], mapFn={};
function MAP(){return FILES.map.ok()?window.HA_GARDEN_MAP:null;}
function mapBusy(){try{const M=MAP();return !!(mapOpen&&M&&M.busy())||mphBusy();}catch(e){return false;}}
function mapPutOk(a,val){const M=MAP(),C=core();return !!M&&M.putOk(a,val,{can:can(),spaces:gd.spaces||{},plantings:gd.plantings||{},perms:gd.perms||{},marks:gd.marks||{},year:thisYear(),
  crop:id=>{const f=C&&findCrop(C,id);return f?f.crop:null;}});}
function mapListen(){   // only while the map is open; mapShut lets go
  mphListen();
  MAP_N.forEach(k=>{
    if(mapFn[k])return;
    if(typeof db==="undefined"||!db){seen[k]=true;return;}
    mapFn[k]=s=>{const v=s.val();gd[k]=(v&&typeof v==="object")?v:{};seen[k]=true;changed();};
    try{db.ref("garden/"+k).on("value",mapFn[k]);}catch(e){seen[k]=true;}
  });
}
function mapShut(){
  if(mapOpen){try{const M=MAP();if(M)M.reset();}catch(e){}}
  mapOpen=false;mphShut();
  MAP_N.forEach(k=>{const f=mapFn[k];if(!f)return;delete mapFn[k];seen[k]=false;try{db.ref("garden/"+k).off("value",f);}catch(e){}});
}
function mapCrops(C){const X=xv(C);return C.B.crops.concat(X?X.crops:[],seen.mycrops?myPack(C).crops:[]);}
function mapPage(C){return {root:()=>root,data:()=>({spaces:gd.spaces||{},plantings:gd.plantings||{},perms:gd.perms||{},marks:gd.marks||{}}),
  year:thisYear,can,crop:id=>{const f=findCrop(C,id);return f?f.crop:null;},crops:()=>mapCrops(C),badge:(s,src)=>badge(C,s,src),srcName:c=>srcName(C,c),
  write:put,undo:u=>{undo=u||null;},redraw:draw,back:gdnMapBack,id:p=>sid(p),now:()=>Date.now(),
  picture:gdnMapPic,under:(W,H)=>{const X=mphOn();return X?X.underlayHTML(W,H):"";},underMin:()=>{const X=mphOn();return X?X.yardMin():null;}};}   // GARDENMAPPHOTOHOOK
function mapGoHTML(){
  if(!can())return "";
  return '<div class="gdn-mapgo"><button class="gdn-btn main" onclick="gdnMapOpen()">🗺 Open the map</button>'
    +'<div class="gdn-sub gdn-mapnar">The map opens on a wider screen, like a tablet or a computer. On a phone it shows a list of what is where.</div></div>';
}
function mapHTML(C){
  const back='<button class="gdn-btn sm" onclick="gdnMapBack()">← Back to My garden</button>';
  if(!can())return '<div class="gdn-empty">🔒 Mom and Dad only.</div>'+back;
  need("spaces");need("map");if(!FILES.extra.ok())need("extra");mapListen();
  if(fst.map==="fail"||fst.spaces==="fail")return '<div class="gdn-sub">Couldn\'t load the map. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>'+back;
  const M=MAP();
  if(!M||!SPC()||!seen.spaces||!seen.plantings||!MAP_N.every(k=>seen[k])||!(FILES.extra.ok()||fst.extra==="fail"))return '<div class="gdn-sub">Opening the map…</div>'+back;
  M.bind(mapPage(C));
  const X=mphDraw(C);if(X&&X.isOpen())return X.html();   // GARDENMAPPHOTOHOOK: 🖼 Start from a picture, in the map's place
  return (mphWant&&fst.mapphoto==="fail"?'<div class="gdn-msg">Couldn\'t load the picture tool. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>':"")+M.html();
}
function gdnMapOpen(){if(!can())return;spcForm=null;spcMsg="";undo=null;msg="";mapOpen=true;mapListen();draw();}
function gdnMapBack(){mapShut();sec="mine";remember();draw();}
// GARDENMAPPAGE_END
// GARDENMAPPHOTOHOOK_START — 🖼 Start from a picture (her words 2026-12-03: "Would it also be possible to upload a picture of GIS
// and AI maps out the yard for the people?"; the hub's decisions 2026-12-03: both pieces ship, ✨ only once the scale is set, its
// limits line stays; the button sits ABOVE the grid with the markers; no "estimate" field — "Bed from picture 1" is the hint).
// gardenmapphoto.js (HA_GARDEN_MAPPHOTO) does the picture, the scale, the lining up and the suggestions itself; this block is the
// page's side: loading it ONLY when 🖼 is tapped, or when the map opens and garden/mapbg has a kept picture (to draw it under the
// grid) — never wake(), never the 🔴 NOW line, never a kid's device; reading garden/mapbg only while the map is open (letting go
// when it closes); its write check; and a third narrow photo door for gardenPhotos/<mp-…>.
//   Writes (Mom or Dad, not in GD_MOM; kids and other links nothing; ?dryrun=1 nothing): garden/mapbg through put() (the file's
//   putOk) · gardenPhotos/<mp-…> through putMapPhoto() only (the file's photoOk) — a refusal from the database is seen (onFail)
//   and said plainly; the scale stays saved without the picture · an accepted suggestion: one garden/spaces or garden/marks
//   record through put(), checked by gardenspaces.js / gardenmap.js as any other.
const GD_MPHOTO=/^gardenPhotos\/mp-[a-z0-9]{4,24}$/;
let mphWant=false, mphFn=null;
function MPH(){return FILES.mapphoto.ok()?window.HA_GARDEN_MAPPHOTO:null;}
function mphOn(){return mapOpen&&can()?MPH():null;}
function mphBusy(){try{const X=mphOn();return !!(X&&X.busy());}catch(e){return false;}}
function mphPutOk(a,val){const X=MPH();return !!X&&X.putOk(a,val,{can:can(),mapbg:gd.mapbg||null});}
function putMapPhoto(id,urls,onFail){   // the third, narrow door: gardenPhotos/<mp-…> only
  const X=MPH(),p="gardenPhotos/"+id;
  if(!can()||!X||!GD_MPHOTO.test(p)||!X.photoOk(id,urls))return false;
  if(live()){const r=db.ref(p);let pr;try{pr=urls===null?r.remove():r.set(urls);}catch(e){pr=Promise.reject(e);}
    if(urls!==null&&typeof onFail==="function"&&pr&&typeof pr.then==="function")pr.then(null,e=>{try{onFail(e);}catch(x){}});}
  return true;
}
function readMapPhoto(id){
  const p="gardenPhotos/"+id;
  if(!can()||!GD_MPHOTO.test(p)||typeof db==="undefined"||!db)return Promise.reject(new Error("offline"));
  try{return Promise.resolve(db.ref(p).once("value")).then(s=>s&&typeof s.val==="function"?s.val():null);}catch(e){return Promise.reject(e);}
}
function mphListen(){   // garden/mapbg: only while the map is open (null stays null)
  if(mphFn||!can())return;
  if(typeof db==="undefined"||!db){seen.mapbg=true;return;}
  mphFn=s=>{const v=s.val();gd.mapbg=(v&&typeof v==="object")?v:null;seen.mapbg=true;changed();};
  try{db.ref("garden/mapbg").on("value",mphFn);}catch(e){seen.mapbg=true;}
}
function mphShut(){
  try{const X=MPH();if(X)X.reset();}catch(e){}
  mphWant=false;
  const f=mphFn;if(!f)return;mphFn=null;seen.mapbg=false;try{db.ref("garden/mapbg").off("value",f);}catch(e){}
}
function mphPage(C){return {root:()=>root,can,dry,data:()=>({spaces:gd.spaces||{},marks:gd.marks||{},mapbg:gd.mapbg||null}),
  write:put,putPhoto:putMapPhoto,readPhoto:readMapPhoto,id:p=>sid(p),now:()=>Date.now(),redraw:draw,back:draw,
  key:()=>{if(dry())return "";try{return (typeof kitCapKey==="function"&&kitCapKey())||"";}catch(e){return "";}}};}   // a dry run never reads a picture
function mphDraw(C){   // each draw of the open map: load the file only when wanted, then hand it the page
  const b=gd.mapbg,kept=!!(b&&typeof b==="object"&&typeof b.photo==="string");
  if(!can()||!(mphWant||kept||FILES.mapphoto.ok()))return null;
  need("mapphoto");const X=MPH();if(!X)return null;
  X.bind(mphPage(C));
  if(mphWant){mphWant=false;X.open();}else X.prime();
  return X;
}
function gdnMapPic(){if(!can()||!mapOpen)return;mphWant=true;draw();}
// GARDENMAPPHOTOHOOK_END
// GARDENJOBSHOOK_START — 📤 a garden job for someone (PLAN §1 "Jobs for people", "Family calendar", §4.1, §4.11, §4.13; plan step 7;
// her "do all of them" 2026-12-03; NOTES_garden_jobs_design.md, the hub's yes 2026-12-03: the garden/jobs node · a calendar date's
// title is seen by everyone who sees the family calendar, said next to the button · Dad's list by a tap, never by itself · a refused
// write must show, never look sent). gardenjobs.js (HA_GARDEN_JOBS) draws 📤 Send, the form and 📤 Jobs sent, owns garden/jobs and
// the copies, and sends a job with its copy in ONE update through its own door (GD_OK + its own check, Mom only for a kid); this
// block is the page's side: loading it only when 📅 This week has picks, for Mom or Dad (never wake(), never the 🔴 NOW line, never a
// kid's device — the page is Mom and Dad only); its start() (the garden/jobs listener and one per open copy) only while This week
// is on screen, stop() as soon as it isn't; each line's facts; and the garden's own Done for a job that was ticked: markDone makes
// the SAME put() the line's own button makes (✓ Started / ✓ Planted · a step's ✓ · ✓ Done), and isDone reads the same records.
// Sendable: start / sow / plant-out lines (not 🌧 missed), a planting's next step, the 🧰 steps to do (not 👀 watch). 🌿 Weeding is
// not: its ✓ Weeded records who weeded and for how long, which a tick on a list or a kid's page can't say.
let jbOn=false, jbRole="";
function JB(){return FILES.jobs.ok()?window.HA_GARDEN_JOBS:null;}
function jbWeek(){return !!root&&onPage()&&sec==="week"&&!card&&!chain&&!mapOpen;}
function jbRedraw(){if(!jbWeek()){jbStop();return;}if(!busy())draw();}
function jbCtx(){return {role,OK:GD_OK,isDone:jbIsDone,markDone:jbMark,redraw:jbRedraw};}
function jbStart(){
  if(!can())return;need("jobs");const X=JB();if(!X)return;
  if(jbOn&&jbRole!==role)jbStop();
  if(!jbOn){jbOn=true;jbRole=role;X.start(jbCtx());}
}
function jbStop(){if(!jbOn)return;jbOn=false;jbRole="";try{const X=JB();if(X)X.stop();}catch(e){}}
function jbLine(L){const X=jbOn&&JB();return X?X.lineHTML(L):"";}
function jbList(){
  if(fst.jobs==="fail")return '<div class="gdn-sub">Couldn\'t load 📤 Send. <button class="gdn-btn sm" onclick="gdnRetry()">Try again</button></div>';
  const X=jbOn&&JB();return X?X.listHTML():"";
}
function jbPutOk(path,val){const X=JB();return !!X&&typeof X.okPath==="function"&&!!X.okPath(path,val);}
function jbSent(r){const d=new Date(+r.ts||0);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate());}   // the day it was sent
// true = done in the garden · false = not yet · null = the garden can't tell yet (its records haven't arrived)
function jbIsDone(r){
  if(!r||!seen.plantings)return null;
  const P=gd.plantings||{};
  if(r.k==="s")return doneFor(r.crop,r.key,+r.year);
  if(r.k==="g"){const p=P[r.pid];if(!p)return true;const d=p.did||{};return isIso(d[r.f])||isIso(d.done);}   // gone or finished: nothing left to do
  if(r.k==="u"){
    if(r.pid){const p=P[r.pid];if(!p)return true;const v=(p.own||{})[r.key];return isIso(v)&&v>=jbSent(r);}
    if(!seen.stepdone)return null;const v=((((gd.stepdone||{})[r.crop]||{})[r.key])||{})[r.year];return isIso(v)&&v>=jbSent(r);
  }
  return null;
}
// the line's own Done, on the day the job was ticked: exactly gdnStartSave / gdnStepSave / gdnUpDoneSave's put(). A planting whose start
// day is still ahead can't have a step done yet (the step's button would move the day up to the start — never a day after today):
// that line is left alone (the hub's look-into 2026-12-03). gardenjobs.js calls this inside a try, so it never breaks a listener.
function jbMark(r,day,jid){
  if(!r||!can())return false;
  const t=today();if(!isIso(day)||day>t)day=t;
  let ok=false;
  if(r.k==="s"){if(!/^[A-Za-z0-9_-]{4,40}$/.test(String(jid||"")))return false;const did={};did[r.f||"sown"]=day;
    ok=put("garden/plantings/p"+jid,{crop:r.crop,year:+r.year,season:r.season,how:r.how,key:r.key,did,ts:Date.now()});}   // one id per job: a second sync can't plant it twice
  else if(r.k==="g"){const p=(gd.plantings||{})[r.pid];if(!p)return false;const s0=startOf(p);if(isIso(s0)&&s0>t)return false;if(isIso(s0)&&day<s0)day=s0;ok=put("garden/plantings/"+r.pid+"/did/"+r.f,day);}
  else if(r.k==="u"){
    if(r.pid){const p=(gd.plantings||{})[r.pid];if(!p)return false;const s0=startOf(p);if(isIso(s0)&&s0>t)return false;if(isIso(s0)&&day<s0)day=s0;ok=put("garden/plantings/"+r.pid+"/own/"+r.key,day);}
    else ok=put("garden/stepdone/"+r.crop+"/"+r.key+"/"+r.year,day);
  }
  if(ok)flowNeed();
  return ok;
}
// GARDENJOBSHOOK_END
function remember(){try{if(typeof HA_LS!=="undefined")HA_LS.setItem("ha_gd_sec",sec);}catch(e){}}

const GD_CSS=`
.gdn-wrap{padding:10px 12px 40px;max-width:900px;margin:0 auto;font-family:'DM Sans',sans-serif;color:var(--text,#1f2937)}
.gdn-title{font-family:'Fraunces',serif;font-size:22px;font-weight:700;margin:6px 0 8px}
.gdn-h2{font-family:'Fraunces',serif;font-size:21px;font-weight:700;margin:6px 0 2px}
.gdn-h3{font-size:14px;font-weight:800;margin:14px 0 6px}
.gdn-sub{font-size:12.5px;color:#64748b;line-height:1.45;margin:4px 0 8px}
.gdn-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.gdn-tab{flex:1 0 calc(33.333% - 4px);min-width:0;box-sizing:border-box;padding:8px 4px;border-radius:20px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font:800 12.5px 'DM Sans',sans-serif;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gdn-tab.on{background:#2B7A78;color:#fff}
@media (min-width:720px){.gdn-tabs{flex-wrap:nowrap}.gdn-tab{flex:1 1 0;font-size:13px}}   /* GARDENHARVESTPAGE: three across on a phone, one row when wider */
.gdn-legend{font-size:11.5px;color:#475569;background:#f8fafc;border-radius:10px;padding:6px 10px;margin:4px 0 8px;line-height:1.5}
.gdn-b{display:inline-block;font-size:10.5px;font-weight:800;border-radius:20px;padding:1px 7px;margin-left:4px;white-space:nowrap;vertical-align:1px}
.gdn-b.ncs{background:#dcfce7;color:#166534}.gdn-b.read{background:#e0f2fe;color:#075985;white-space:normal}.gdn-b.calc{background:#f1f5f9;color:#475569}
.gdn-b.guess{background:#fef3c7;color:#92400e}.gdn-b.yours{background:#ede9fe;color:#5b21b6}
.gdn-line{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-left:4px solid #15803d;border-radius:12px;padding:9px 11px;margin-bottom:8px}
.gdn-line.missed{border-left-color:#94a3b8;background:#f8fafc}
.gdn-line.grow{border-left-color:#0f766e}.gdn-line.grow.late{border-left-color:#b45309}
.gdn-chain{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:4px 11px;margin:8px 0}
.gdn-step{border-top:1px solid #f1f5f9;padding:8px 0}.gdn-step:first-child{border-top:none}.gdn-step.done .gdn-rw b{color:#166534}
.gdn-step.next{background:#f0fdfa;border-radius:8px;padding:8px 6px}.gdn-step.unknown .gdn-rw{color:#64748b}
.gdn-end{margin-top:14px}
.gdn-lt{display:flex;align-items:center;flex-wrap:wrap;gap:4px}
.gdn-cn{border:none;background:none;padding:0;font:800 15px 'DM Sans',sans-serif;color:inherit;cursor:pointer;text-align:left}
.gdn-act{font-size:13.5px;font-weight:700;margin-top:3px}.gdn-win{font-weight:600;color:#475569;white-space:nowrap}
.gdn-when{font-size:12.5px;color:#15803d;font-weight:700;margin-top:2px}.gdn-line.missed .gdn-when{color:#475569}
.gdn-note{font-size:12px;color:#64748b;line-height:1.4;margin-top:3px}
.gdn-btns,.gdn-pick{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:7px;font-size:12.5px}
.gdn-btn{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:7px 13px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.gdn-btn.sm{padding:5px 11px;font-size:12px}.gdn-btn.main{background:#2B7A78;border-color:#2B7A78;color:#fff}.gdn-btn.wide{display:block;width:100%;margin:12px 0 6px;text-align:left}
.gdn-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;font:600 13px 'DM Sans',sans-serif;background:#fff;color:inherit;max-width:100%}.gdn-in.wide{width:100%;box-sizing:border-box;margin-bottom:4px}
.gdn-empty{padding:22px 10px;text-align:center;color:#64748b;font-size:13px}
.gdn-start{background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:12px;padding:12px;font-size:13.5px;line-height:1.5}.gdn-start .gdn-btn{margin-top:8px}
.gdn-undo{background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:10px;padding:7px 10px;font-size:13px;font-weight:700;margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gdn-msg{background:#fffbeb;border:1.5px solid #fcd34d;color:#92400e;border-radius:10px;padding:7px 10px;font-size:13px;margin-bottom:8px}
.gdn-late{margin:12px 0;font-size:13px}.gdn-late summary{font-weight:800;cursor:pointer;color:#0f766e}.gdn-late>div{margin:5px 0;line-height:1.4}
.gdn-miss summary{cursor:pointer;color:#475569}
.gdn-lrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.gdn-clist{display:grid;grid-template-columns:1fr;gap:6px}
.gdn-crow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:11px;padding:6px 8px}
.gdn-crow.on{border-color:#86efac;background:#f0fdf4}
.gdn-tick{display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0;font-size:14px;font-weight:700;cursor:pointer;margin:4px 0}.gdn-tick input{width:20px;height:20px;flex:0 0 auto;margin:0}
.gdn-tick.every{font-size:13px;font-weight:600;background:#f8fafc;border-radius:10px;padding:8px 10px}
.gdn-seas{display:flex;gap:4px;width:100%}.gdn-chip{border:1.5px solid #cbd5e1;background:#fff;border-radius:20px;padding:3px 10px;font:800 11.5px 'DM Sans',sans-serif;color:#475569;cursor:pointer}.gdn-chip.on{background:#15803d;border-color:#15803d;color:#fff}
.gdn-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gdn-facts{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:8px 11px;margin:8px 0;font-size:13px;line-height:1.5}.gdn-facts>div{margin:3px 0}
.gdn-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:10px;align-items:start}
.gdn-place{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:9px 11px;min-width:0}
.gdn-ph{font-size:14.5px;font-weight:800;margin-bottom:4px}
.gdn-lv{font-size:12px;font-weight:800;color:#0f766e;margin:8px 0 2px;text-transform:none}
.gdn-row{border-top:1px solid #f1f5f9;padding:7px 0}.gdn-row:first-of-type{border-top:none}
.gdn-row.yours{background:#faf5ff;border-radius:8px;padding:7px 6px}
.gdn-rw{font-size:13px;line-height:1.45}.gdn-ra{font-size:12.5px;font-weight:700;color:#334155;margin:1px 0}
.gdn-orig{font-size:11.5px;color:#64748b;margin:3px 0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.gdn-row .gdn-btn{margin-top:5px}
.gdn-edit{background:#f8fafc;border-radius:10px;padding:8px;margin-top:6px;font-size:13px;display:flex;flex-wrap:wrap;gap:5px;align-items:center}.gdn-edit .gdn-sub{width:100%;margin:2px 0}
.gdn-ghn{font-size:12px;color:#475569;line-height:1.45;margin-top:6px;border-top:1px dashed #cbd5e1;padding-top:6px}.gdn-ghn>div{margin:3px 0}
.gdn-hint{font-size:12.5px;color:#0f766e;background:#f0fdfa;border-radius:10px;padding:7px 10px;margin:8px 0}
.gdn-set{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid #f1f5f9;padding:7px 0}.gdn-sl{flex:1 1 200px;font-size:13.5px}.gdn-sl .gdn-sub{margin:1px 0 0}
.gdn-thaw{font-size:12px;color:#075985;background:#f0f9ff;border-radius:8px;padding:4px 8px;margin-top:5px}
.gdn-line.need{border-left-color:#b45309}.gdn-line.need .gdn-when{color:#b45309}
.gdn-chip2{font-size:11px;font-weight:800;background:#fef3c7;color:#92400e;border-radius:20px;padding:1px 8px}
.gdn-onlist{font-size:12.5px;font-weight:800;color:#15803d}
.gdn-ask{background:#fffbeb;border-radius:10px;padding:7px 9px;margin-top:7px;font-size:12.5px}
.gdn-other{background:#f8fafc;border-radius:12px;padding:8px 11px;margin:6px 0 4px}.gdn-other .gdn-in{flex:1 1 160px}
.gdn-sgrp{background:#fff;border:1.5px solid var(--border,#e5e7eb);border-radius:12px;padding:9px 11px;margin:8px 0}
.gdn-pk{border-top:1px solid #f1f5f9;padding:8px 0}.gdn-pk.empty .gdn-rw{color:#94a3b8}
.gdn-left{display:flex;gap:5px;flex-wrap:wrap;margin-top:5px}
.gdn-lab{font-size:12px;line-height:1.4;margin-top:5px;border-radius:8px;padding:4px 8px;background:#f1f5f9;color:#334155}
.gdn-lab.old,.gdn-lab.replace{background:#fef3c7;color:#92400e}.gdn-lab.warm{background:#fff7ed;color:#9a3412}.gdn-lab.cold,.gdn-lab.coldold{background:#f0f9ff;color:#075985}.gdn-lab.tested{background:#dcfce7;color:#166534}
.gdn-form{background:#f8fafc;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px}.gdn-form label{display:block;margin:5px 0;font-weight:700}.gdn-form .gdn-pick label{display:inline-block;margin:0 8px 0 0}
.gdn-seedline{margin:6px 0}
.gdn-crow.gdn-own{width:100%;margin-left:14px;border-style:dashed;padding:4px 8px}.gdn-crow.gdn-own .gdn-tick{font-size:13px}
.gdn-lnk{background:none;border:none;padding:0;font:inherit;font-weight:800;color:#15803d;text-decoration:underline;cursor:pointer}
.gdn-wins{margin:10px 0}.gdn-wins>summary{cursor:pointer}.gdn-wslot{border-top:1px solid #f1f5f9;padding:7px 0;font-size:13px}.gdn-from{font-size:12px;color:#64748b}
.gdn-steps{margin:8px 0}.gdn-off{opacity:.55}.gdn-line.gdn-watch{border-left-color:#a16207}.gdn-line.gdn-upl{border-left-color:#7c3aed}.gdn-line.gdn-upl.late{border-left-color:#b45309}.gdn-upk .gdn-rw b{font-weight:800}
.gdn-own-rm{margin-top:16px;border-top:1px solid #f1f5f9;padding-top:10px}
.gdn-mapgo{margin:6px 0 10px}.gdn-mapnar{display:none}
@media (max-width:699px){.gdn-mapnar{display:block}}
@media (min-width:700px){.gdn-grid{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}.gdn-clist{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}}
`;
window.renderGarden=function(el,ahtml,r){
  if(!(momOk()||dadOk())){el.innerHTML=(ahtml||"")+'<div class="gdn-empty" style="padding:40px">🔒 Mom and Dad only.</div>';return;}   // nothing is read for anyone else
  role=(r==="dad"||!momOk())?"dad":"mom";
  try{if(!document.getElementById("gdn-style")){const s=document.createElement("style");s.id="gdn-style";s.textContent=GD_CSS;document.head.appendChild(s);}}catch(e){}
  if(root===null){try{const k=typeof HA_LS!=="undefined"?HA_LS.getItem("ha_gd_sec"):null;if(tabKey(k))sec=k;}catch(e){}}
  if(root!==el){edit=null;startAt=null;stepAt=null;mapShut();jbStop();}
  root=el;ah=ahtml||"";
  wake();SEEDN.forEach(listen);listen("mycrops");STEPN.forEach(listen);listen("spaces");listen("log");if(sec==="seeds")need("extra");draw();
};
// GDNNAMES (2026-12-01, the night this page went live; her report: "nothing happens when i click card on the crops"): every name this
// file puts on window starts with gdn, and every css class with gdn-. They used the shorter two-letter prefix, and gifts.js (the
// Dad-shared gifts page) already owned the open and back names under it: whichever file loaded last took both, so "Card ›" and
// "← Crops" called the gift tracker (and the other load order would have broken Dad's gifts page); the grid class was also the
// game-decks grid's in index.html. test_window_names.js now fails if any two files claim one name. A NEW handler here: gdn…,
// and grep the repo first.
Object.assign(window,{gdnSec,gdnOpen,gdnBack,gdnEvery,gdnPick,gdnSeason,gdnFind,gdnMoreToggle,gdnStartAsk,gdnStartNo,gdnStartSave,gdnSnooze,gdnUndoIt,
  gdnChain,gdnStepAsk,gdnStepNo,gdnStepSave,gdnStepUndo,gdnRemove,
  gdnSeedAdd,gdnSeedEdit,gdnSeedNo,gdnSeedSave,gdnSeedLeft,gdnSeedTestAsk,gdnSeedTestNo,gdnSeedTestSave,gdnSeedRemove,
  gdnPlaceAsk,gdnPlaceNo,gdnPlaceSave,gdnPlaceRemove,gdnSeedShop,gdnSeedShopSame,gdnSeedShopNo,gdnSeedOther,gdnSeedPhoto,gdnSeedPhotoNo,
  gdnOwnAdd,gdnOwnNo,gdnOwnSave,gdnOwnEditAsk,gdnOwnEditNo,gdnOwnEditSave,gdnOwnWinAsk,gdnOwnWinNo,gdnOwnWinSave,gdnOwnWinOff,gdnOwnWinBack,gdnOwnRemove,gdnOwnShow,
  gdnUpForm,gdnUpKind,gdnUpFormNo,gdnUpSave,gdnUpOff,gdnUpWhenBack,gdnUpMove,gdnUpRemove,gdnUpDoneAsk,gdnUpNo,gdnUpDoneSave,gdnUpSnooze,
  gdnSpcAdd,gdnSpcEdit,gdnSpcKind,gdnSpcSave,gdnSpcNo,gdnSpcMove,gdnSpcRemove,gdnSpcSet,gdnWkDone,gdnWkFold,gdnMapOpen,gdnMapBack,
  gdnHvCrop,gdnHvUnit,gdnHvSave,gdnHvNo,gdnHvEdit,gdnHvRemove,gdnHvPantry,gdnHvFirstYes,gdnHvFirstNo,gdnHvPrice,gdnHvPriceSave,gdnHvPriceNo,gdnHvPriceRemove,gdnHvAll,gdnHvQuick,
  gdnEditAsk,gdnEditNo,gdnEditSave,gdnPutBack,gdnZip,gdnFrost,gdnFrostSel,gdnSafe,gdnHas,gdnRetry});
window._gdTest={data:()=>gd,setData:d=>{gd=Object.assign({place:null,picks:{},dates:{},plantings:{},snooze:{},seeds:{},seedplaces:{},seedneed:{},mycrops:{},steps:{},stepoff:{},stepwhen:{},stepdone:{},spaces:{},log:{},harvest:{},money:{},perms:{},marks:{}},clone(d||{}));myVer++;NODES.concat(SEEDN,["mycrops"],STEPN,["spaces","log","harvest","prices","mreceipts","mbudget"]).forEach(k=>{seen[k]=true;});},
  reset:()=>{sec="week";card=null;cardFrom="crops";every=false;q0="";more=false;startAt=null;edit=null;undo=null;msg="";chain=null;stepAt=null;seedForm=null;seedTest=null;placeForm=null;shopAsk=null;ownForm=null;ownEdit=false;ownWin=null;stepForm=null;upAt=null;spcForm=null;spcMsg="";wkMsg="";wkFold={weed:false,why:false};hvForm=null;hvMsg="";hvPrice=null;hvPMsg="";hvOffer=null;hvAll=false;mapShut();jbStop();spShut();spWait=false;myVer++;for(const k in lineMap)delete lineMap[k];},
  setRoot:(el,a,r)=>{root=el;ah=a||"";if(r)role=r;},draw,put,OK:GD_OK,MOM:GD_MOM,weekNow,nowList,nowText,xWins,xv:()=>xv(core()),core,plain,actWords,badge,
  files:()=>Object.assign({},fst),seen:()=>Object.assign({},seen),listening:()=>Object.keys(listening).filter(k=>listening[k]),lines:()=>lineMap,
  growNow,nowTexts,chainOf:(pid,t)=>chainOf(core(),pid,t),chain:()=>chain,stepAt:()=>stepAt,
  seedLife:id=>seedLife(core(),id),seedLabel:(p,on)=>seedLabel(core(),p,on),needList:t=>needList(core(),t),buyWord:id=>buyFor(core(),id,today()),
  myPack:()=>myPack(core()),findCrop:id=>findCrop(core(),id),chOf:id=>chOf(core(),id),weekRows:id=>weekRows(core(),id),MY_RE,
  ownForm:()=>ownForm,ownEdit:()=>ownEdit,ownWin:()=>ownWin,myFieldOk,
  upkeepOf:id=>{const C=core();const f=C&&findCrop(C,id);return f?upkeepOf(C,f):null;},CARE_FILE,monthWords,
  stepsOf:id=>{const C=core();const f=C&&findCrop(C,id);return f?stepsOf(C,f):null;},upItems:t=>upItems(core(),t||today()),stepForm:()=>stepForm,upAt:()=>upAt,upMap:()=>upMap,MS_RE,whenOk,stepRecOk,whenWords,careWhen,
  spcForm:()=>spcForm,spcMsg:()=>spcMsg,wkMsg:()=>wkMsg,wkFold:()=>Object.assign({},wkFold),wkCtx:()=>{const C=core();return C?wkCtx(C):null;},wkOn,wxCtx:()=>{const C=core();return C?wxCtx(C,hasPicks()?weekNow():null):null;},
  hvForm:()=>hvForm,hvMsg:()=>hvMsg,hvOffer:()=>hvOffer,hvPrice:()=>hvPrice,hvCtx:()=>{const C=core();return C?hvCtx(C):null;},TABS,
  mapOpen:()=>mapOpen,mapPage:()=>{const C=core();return C?mapPage(C):null;},
  MPHOTO:GD_MPHOTO,putMapPhoto,readMapPhoto,mphWant:()=>mphWant,mphPage:()=>{const C=core();return C?mphPage(C):null;},
  jbOn:()=>jbOn,jbIsDone,jbMark,jbCtx,
  MNP,PHOTO:GD_PHOTO,putPhoto,readPhotos,mnWait:()=>mnWait,mnCrops,mnSpaces,hvSpent,
  SPP,spAsk:()=>spAsk,spWait:()=>spWait,spCrops:()=>{const C=core();return C?spCrops(C):[];},
  coldOf,seedForm:()=>seedForm,seedTest:()=>seedTest,placeForm:()=>placeForm,shopAsk:()=>shopAsk,msg:()=>msg,SEEDN,
  sec:()=>sec,card:()=>card,role:()=>role,every:()=>every,undo:()=>undo,edit:()=>edit,rowsOnCard:id=>{const C=core();const f=C&&findCrop(C,id);return f?rowsOnCard(C,f):null;},prof:()=>{const C=core();return C?prof(C):null;}};
})();
// GARDENPAGE_END
