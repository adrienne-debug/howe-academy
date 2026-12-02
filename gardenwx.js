// GARDENWX_START — 🌱 Garden: the weather rules — "is today a good day for this garden job?" (PLAN_garden_2026-12-01.md §4.9).
// Her words 2026-12-01: "look at the weather and say this would be a good day or a cooler day to be outside to pull weeds or
// to do different things." Her standing wishes, kept here: every rule says where it came from (`src`) and how sure it is
// (`sure`); a missing forecast field is said out loud ("can't tell"), never filled in with a made-up value; nothing is shaped
// around one family or one place (any latitude/longitude the forecast services cover).
// Nothing in the app loads this file yet. Later, garden.js loads it lazily and reads window.HA_GARDEN_WX; the Node test
// require()s it (test_garden_wx.js). Everything is a pure function of what is passed in (the forecast, the crops, "now"), with
// ONE exception: fetchForecast(), the only function that touches the network, and nothing calls it yet.
//
// RESEARCH (read 2026-12-01): GARDEN_research_2026-12-01/research_E_workload.md Part 2 (2a heat, 2b soil and pull-vs-hoe,
// the 2c–2g rule table, the frost frame) and research_A_climate.md Part B §B4 (forecast sources). Research E's tags map to
// `sure` exactly as the hub set them:
//   [V] opened → "read" · [V-s] search excerpt → "quoted" · [P] practitioner → "quoted" + note "practitioner" ·
//   [I] inferred → "guess". A crop's own number (soil minimum, frost class) keeps the pack's `src`/`sure`.
// A "read" rule may only cite a source marked how:"opened" (the test checks this).
//
// ── THE FORECAST SHAPE (what every rule reads; both adapters produce it) ─────────────────────────────────────────────────
//   fc = { place:{lat, lon}, made:"ISO" | null, source:"nws" | "open-meteo" | "nws+open-meteo",
//          hours:[{ t:"YYYY-MM-DDTHH:00" (the place's own clock), tempF, feelsF, rainProb (0–100), rainIn, windMph, cloudPct,
//                   rh, thunder? (true = thunder expected that hour), thunderProb? (0–100, NWS only) }],
//          days:[{ date:"YYYY-MM-DD", lowF, highF, rainIn, rainProb, hours? (how many forecast hours the day has) }],
//          past:[{ date, rainIn }]   up to 7 days back; may be empty (NWS gives none),
//          soil?:[{ date, f4in, minF?, maxF? }]   soil temperature at 4 in (10 cm); absent when unknown (NWS gives none) }
//   Any field may be missing (undefined / null): every rule then says what it could not judge. Nothing is guessed in.
//   days[].lowF is the coldest temperature of that calendar date (mostly the early morning). "Tonight" is read from the hours
//   (6 pm → 9 am next morning); only when those hours are missing does it fall back to the next date's lowF.
//
// ── WHAT EACH SERVICE GIVES AND LACKS (read 2026-12-01; one sample each for Raleigh city centre in test_fixtures/) ─────────
//   NWS api.weather.gov — free, "open data, free to use for any purpose"; US places only. Three calls: /points/{lat},{lon}
//     → its forecastHourly URL (156 hourly periods ≈ 6.5 days: °F, chance of rain, dewpoint, humidity, wind as text "5 mph" or
//     "5 to 10 mph", a short forecast "Showers And Thunderstorms Likely") and its forecastGridData URL (raw layers in °C, km/h,
//     mm, each value over an ISO-8601 span "start/PT6H": apparentTemperature, skyCover, quantitativePrecipitation (rain amount;
//     in the sample it reached only ~3 days ahead — later hours are left unknown, not zero), probabilityOfThunder,
//     min/maxTemperature, weather …).
//     LACKS: soil temperature (none at all) · past rain (the forecast starts now; NWS station observations carry an
//     hourly-rain field but it is empty at many stations, so it is not used) · rain amounts beyond the grid's QPF horizon.
//     Past rain can come from Open-Meteo's past_days (when it is turned on) or, later, a family's own rain-gauge entry;
//     with neither, every rule that needs it says "can't tell".
//     TERMS: a User-Agent "is required to identify your application"; contact details are optional (NWS can then reach you
//     about a security event). Rate limit not published; when limited "retry after … typically within 5 seconds" — this file
//     never retries. Grid ids can change, so a saved /points answer should be refreshed now and then.
//   Open-Meteo api.open-meteo.com — one call; 16 days ahead, past_days up to 92; hourly feels-like, rain amount and chance,
//     cloud, wind, humidity, WMO weather code (95–99 = thunderstorm), soil temperature at 0/6/18/54 cm. Times are local with
//     ONE fixed UTC offset for the whole answer (a daylight-saving change inside the window shifts later hours by one).
//     LACKS: a thunder probability (only the code) · official watches/warnings. Its soil temperature is a model value.
//     TERMS: free only for non-commercial use ("subscriptions or display advertisements" = commercial; a paid plan then):
//     under 10,000 calls a day, 5,000 an hour, 600 a minute. Data CC BY 4.0: a credit and link next to wherever the data is
//     shown (their example: "Weather data by Open-Meteo.com"). So OPEN_METEO_OK is false: nothing asks Open-Meteo until a
//     caller turns it on.
//
// ── API (window.HA_GARDEN_WX / module.exports) ─────────────────────────────────────────────────────────────────────────
//   fromNWS(pointJson, hourlyJson, gridJson?) → fc · fromOpenMeteo(json, {today?}) → fc · combine(fc, extra) → fc
//   heat(feelsF) → {band, label, …} · coolHours(fc, date, limitF=85) → {hours, spans, tooHotAfter, …}
//   frostTonight(fc, crops, has, {gh: HA_GARDEN_GH}) → nights · bestDays(fc, job, {crop, soil, oil}) → {job, days, …}
//   soilOk(crop, soilF) · workable(fc, soilKind, date?) · rainSoon(fc, hours, fromT?) · dryDaysSince(fc, {date, minIn})
//   fetchForecast(lat, lon, {fetch, openMeteo, point, browser}) → Promise<{ok, fc, errors, asked}>   (the one impure function)
//   rules() → every rule {id, job, sure, src} · SOURCES · JOBS · OPEN_METEO_OK · NWS_USER_AGENT · NWS_CONTACT · CREDIT

(function () {
"use strict";

// ── SOURCES. how: "opened" = research E (or A) opened the page and read it there; "snippet" = a search excerpt only;
// "practitioner" = a grower's / non-academic estimate; "research" = the research pass's or the plan's own working.
const SOURCES = {
  NWSHI:   { how:"opened", t:"National Weather Service, Heat Index (bands: caution 80–90°F, extreme caution 90–103, danger 103–124, extreme danger 125+; values are for shade, full sun adds up to 15°F)", u:"https://www.weather.gov/ama/heatindex" },
  NWSLT:   { how:"opened", t:"National Weather Service, Lightning Safety (\"When Thunder Roars, Go Indoors\"; wait 30 minutes after the last thunder)", u:"https://www.weather.gov/safety/lightning-safety-overview" },
  OSHAHI:  { how:"snippet", t:"OSHA heat index risk levels (under 91°F lower; 91–103 moderate …) — search excerpts", u:"https://www.osha.gov/heat/heat-index/protective-high" },
  ISUWEED: { how:"opened", t:"Iowa State Extension, Organic Methods of Weed Control (pull 1–2 days after a thorough rain, or water 24–48 h ahead)", u:"https://yardandgarden.extension.iastate.edu/how-to/organic-methods-weed-control" },
  HOESNIP: { how:"snippet", t:"extension excerpt via search + garden.org: hoe when the soil is dry to slightly moist, sunny and breezy, no rain for about 2 days; never right after rain (weeds re-root)", u:"" },
  MSUCLAY: { how:"snippet", t:"Mississippi State Extension: high-clay soils may need 5–7 days after rain before working (page was 404 when opened; excerpt only)", u:"" },
  WETSOIL: { how:"snippet", t:"Ask Extension / Purdue \"Resist the Urge to Work Wet Soil\": squeeze test — crumbles = ready, mud ball = too wet (excerpts)", u:"" },
  EGH16:   { how:"opened", t:"NC Extension Gardener Handbook ch. 16, Vegetable Gardening (transplant on a cloudy day or early evening; harvest in the morning after the dew dries; organic mulch after the soil warms)", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening" },
  EGH15:   { how:"opened", t:"NC Extension Gardener Handbook ch. 15, Tree Fruit and Nuts (prune in late winter; early pruning lowers cold hardiness before a hard freeze)", u:"https://content.ces.ncsu.edu/extension-gardener-handbook/15-tree-fruit-and-nuts/" },
  NCSCAL:  { how:"opened", t:"NC State AG-756-01 Central NC Planting Calendar (delay spring planting until soils warm)", u:"https://content.ces.ncsu.edu/central-north-carolina-planting-calendar-for-annual-vegetables-fruits-and-herbs" },
  NCSQG:   { how:"opened", t:"NC State Home Vegetable Gardening Quick Reference (water new seeds and transplants daily until established if no rain)", u:"https://content.ces.ncsu.edu/home-vegetable-gardening-a-quick-reference-guide" },
  WILKES:  { how:"opened", t:"NC State Wilkes Co., Watering Wisely (about 1 in a week including rain; ⅔ gallon per sq ft per inch; early morning best, late evening OK; dig 2–3 in to check)", u:"https://wilkes.ces.ncsu.edu/2025/06/watering-wisely-how-much-your-summer-vegetable-garden-really-needs" },
  UMNPOL:  { how:"opened", t:"U. Minnesota Extension, Pesticides and pollinators (spray at dusk/evening when bees are not foraging; not on open blooms)", u:"https://extension.umn.edu/pollinators/pesticides" },
  CSUOIL:  { how:"opened", t:"Colorado State Extension, Insect Control: Horticultural Oils (no oil sprays above about 100°F or on drought-stressed plants)", u:"https://extension.colostate.edu/resource/insect-control-horticultural-oils" },
  NCSMAD:  { how:"opened", t:"NC State Madison Co., How do I protect my garden from frost? (semi-hardy: cover below 30°F; hardy: below 25°F)", u:"https://madison.ces.ncsu.edu/2020/05/how-do-i-protect-my-garden-from-frost/" },
  NWSAPI:  { how:"opened", t:"National Weather Service API documentation (User-Agent required; contact optional; open data, free for any use; rate limit not public)", u:"https://www.weather.gov/documentation/services-web-api" },
  OMTERMS: { how:"opened", t:"Open-Meteo terms and licence (free for non-commercial use, call limits; data CC BY 4.0 with a credit and link)", u:"https://open-meteo.com/en/terms" },
  OMDOCS:  { how:"opened", t:"Open-Meteo forecast API docs (variables, past_days 0–92, forecast_days 0–16, WMO weather codes 95–99 thunderstorm)", u:"https://open-meteo.com/en/docs" },
  resE:    { how:"research", t:"research_E_workload.md (Garden research 2026-12-01), the research pass's own working ([I])", u:"" },
  PLAN:    { how:"research", t:"PLAN_garden_2026-12-01.md §4.9, the plan's own rule (\"my rule\")", u:"" },
  CHOICE:  { how:"research", t:"a choice made in gardenwx.js where the research did not settle a number (listed in the build report)", u:"" },
};

const CANT = "can't tell";
const SAYS = ["good", "ok", "no", CANT];
const OPEN_METEO_OK = false;   // Open-Meteo's free tier is non-commercial only: off until a caller turns it on (opts.openMeteo)
// NWS asks automated clients to identify the app. Generic on purpose: no family, person or place in it.
const NWS_USER_AGENT = "garden-weather/1.0 (homeschool family app)";
// NWS says contact details are optional ("we can contact you if your string is associated to a security event"). Left
// empty on purpose: her rule is no personal contact detail. If NWS ever requires one, a site address (never a person's
// email) goes here and is appended to the User-Agent.
const NWS_CONTACT = "";
const CREDIT = {
  nws: { t:"Forecast: National Weather Service", u:"https://www.weather.gov/" },
  "open-meteo": { t:"Weather data by Open-Meteo.com", u:"https://open-meteo.com/", licence:"CC BY 4.0", must:"show the credit with a link next to wherever the data is shown" },
};

// ── THE RULES (one row per rule; the job functions below cite these ids). job "all" = applies to every job.
const RULES = [
  // heat and thunder (2a)
  { id:"heat-bands",   job:"all",  sure:"read",  src:"NWSHI",  t:"heat-index bands: caution 80–90°F · extreme caution 90–103 · danger 103–124 · extreme danger 125+" },
  { id:"heat-sun",     job:"all",  sure:"read",  src:"NWSHI",  t:"the numbers are for shade; full sun can add up to 15°F (said as a note, never added to the number)" },
  { id:"heat-91",      job:"all",  sure:"quoted",src:"OSHAHI", t:"a feels-like of 91°F or more is past the lower-risk band: no job is a good idea that hour" },
  { id:"heat-85",      job:"all",  sure:"guess", src:"resE",   t:"heavy jobs (pull, hoe, dig, mulch, plant out) are best under a feels-like of 85°F; 85–90 is short work only" },
  { id:"thunder",      job:"all",  sure:"read",  src:"NWSLT",  t:"thunder in the forecast: stay indoors, and wait 30 minutes after the last thunder" },
  { id:"thunder-30",   job:"all",  sure:"guess", src:"resE",   t:"a thunder chance of 30% or more counts as thunder" },
  { id:"windows",      job:"all",  sure:"guess", src:"CHOICE", t:"morning = 6–10 am, evening = 5–9 pm (research E: June–August often leaves about 6–10 am and 7–8:30 pm)" },
  // pull (2b, table)
  { id:"pull-rain",    job:"pull", sure:"read",  src:"ISUWEED",t:"pull weeds 1–2 days after a thorough rain, or water the bed 24–48 hours ahead" },
  { id:"pull-soak",    job:"pull", sure:"guess", src:"resE",   t:"a soaking rain is 0.5 in or more in a day" },
  { id:"pull-mud",     job:"pull", sure:"quoted",src:"MSUCLAY",t:"clay is still muddy the day after 1 in or more of rain" },
  { id:"squeeze",      job:"all",  sure:"quoted",src:"WETSOIL",t:"squeeze a handful: if it crumbles it is ready; if it stays a mud ball it is too wet" },
  // hoe
  { id:"hoe-dry",      job:"hoe",  sure:"quoted",src:"HOESNIP",t:"hoe when the soil is dry to slightly moist, sunny and breezy, with no rain for about 2 days; never right after rain (cut weeds root again)" },
  { id:"hoe-limits",   job:"hoe",  sure:"guess", src:"resE",   t:"numbers: no 0.25 in of rain the day before; no 0.1 in or 40% chance in the next 48 h; wind 5–15 mph; cloud over 75% or humidity 85%+ slows drying" },
  // dig
  { id:"dig-clay",     job:"dig",  sure:"quoted",src:"MSUCLAY",t:"clay needs about 5–7 dry days after an inch of rain before digging or walking on beds" },
  { id:"dig-sandy",    job:"dig",  sure:"guess", src:"resE",   t:"sandy or loam soil needs about 3 dry days after an inch of rain" },
  { id:"dig-frozen",   job:"dig",  sure:"guess", src:"CHOICE", t:"a day that stays at or below 32°F: the ground may be frozen" },
  // sow
  { id:"sow-soil",     job:"sow",  sure:"read",  src:"NCSCAL", t:"wait for warm enough soil; each crop's own minimum comes from its pack entry (more.germ / more.soil, with that entry's src and sure)" },
  { id:"sow-rain",     job:"sow",  sure:"guess", src:"resE",   t:"light rain (under 0.5 in) in the next 48 h waters seed in; 1 in or more in a day within 3 days washes seed out and crusts the soil" },
  { id:"sow-wind",     job:"sow",  sure:"guess", src:"resE",   t:"hot dry wind (90°F+ and 15 mph+) dries the seedbed" },
  // plant out
  { id:"plant-cloudy", job:"plantout", sure:"read", src:"EGH16", t:"set plants out on a cloudy day or in the early evening" },
  { id:"plant-wind",   job:"plantout", sure:"guess",src:"resE",  t:"wind over 15 mph is too much for new transplants" },
  { id:"plant-frost5", job:"plantout", sure:"guess",src:"PLAN",  t:"tender plants: no night at 36°F or below in the next 5 nights" },
  { id:"cloudy-60",    job:"plantout", sure:"guess",src:"CHOICE",t:"a cloudy morning is 60% cloud cover or more" },
  // water
  { id:"water-week",   job:"water", sure:"read", src:"WILKES", t:"about 1 in of water a week, rain included; ⅔ gallon a square foot for an inch" },
  { id:"water-time",   job:"water", sure:"read", src:"WILKES", t:"water early in the morning; late evening is OK; not mid-afternoon" },
  { id:"water-check",  job:"water", sure:"read", src:"WILKES", t:"dig 2–3 in down: if it is moist, don't water" },
  { id:"water-new",    job:"water", sure:"read", src:"NCSQG",  t:"new seeds and transplants: water daily until they take hold, if no rain" },
  { id:"water-skip",   job:"water", sure:"guess",src:"resE",   t:"skip after 0.5 in of rain the day before, or when 0.5 in is 60%+ likely in the next 24 h; water only when this week is 0.4 in or more short" },
  // feed
  { id:"feed-rain",    job:"feed", sure:"guess", src:"resE",   t:"feed before light rain (0.25–1 in in the next 48 h waters it in); 1 in or more coming washes it away" },
  // spray
  { id:"spray-dusk",   job:"spray", sure:"read", src:"UMNPOL", t:"spray at dusk when bees are not out; never on open flowers" },
  { id:"spray-oil",    job:"spray", sure:"read", src:"CSUOIL", t:"no oil sprays above about 100°F or on drought-stressed plants" },
  { id:"spray-limits", job:"spray", sure:"guess",src:"resE",   t:"wind 3–10 mph; no 0.25 in of rain within a day; 40–85°F; still mornings let spray drift" },
  // pick
  { id:"pick-dew",     job:"pick", sure:"read",  src:"EGH16",  t:"pick in the morning after the dew dries" },
  { id:"pick-rain",    job:"pick", sure:"guess", src:"resE",   t:"pick ripe tomatoes before 1 in of rain (they crack); leave wet bean plants alone; pick tender crops before a freeze" },
  // prune
  { id:"prune-freeze", job:"prune", sure:"read", src:"EGH15",  t:"don't prune right before a hard freeze below 20°F (pruning lowers cold hardiness)" },
  { id:"prune-wet",    job:"prune", sure:"guess",src:"resE",   t:"prune on a dry day: disease spreads on wet wood" },
  // mulch
  { id:"mulch-warm",   job:"mulch", sure:"read", src:"EGH16",  t:"mulch warm-season crops after the soil warms" },
  { id:"mulch-60",     job:"mulch", sure:"guess",src:"CHOICE", t:"\"warm\" soil is taken as 60°F at 4 in" },
  { id:"mulch-hot",    job:"mulch", sure:"guess",src:"resE",   t:"mulch before a hot, dry spell" },
  // frost (cover tonight)
  { id:"frost-tender", job:"frost", sure:"guess",src:"PLAN",   t:"tender plants: cover at a forecast low of 36°F or below", cls:"tender", atOrBelowF:36 },
  { id:"frost-semi",   job:"frost", sure:"read", src:"NCSMAD", t:"semi-hardy plants: cover below 30°F", cls:"semi-hardy", belowF:30 },
  { id:"frost-hardy",  job:"frost", sure:"read", src:"NCSMAD", t:"hardy plants: cover below 25°F", cls:"hardy", belowF:25 },
  { id:"frost-clear",  job:"frost", sure:"guess",src:"resE",   t:"a clear, still night (wind under 5 mph) can run 3–4°F colder than forecast: shown as a range, never folded into the number" },
  { id:"clear-30",     job:"frost", sure:"guess",src:"CHOICE", t:"\"clear\" is 30% cloud cover or less overnight" },
];
const RULE = {}; RULES.forEach(r => { RULE[r.id] = r; });
function rules() { return RULES.map(r => ({ id: r.id, job: r.job, sure: r.sure, src: r.src, t: r.t })); }

// ── small pure helpers: dates as "YYYY-MM-DD", hours as "YYYY-MM-DDTHH:00" on the place's own clock
const r1 = x => Math.round(x * 10) / 10;
const r2 = x => Math.round(x * 100) / 100;
const num = x => typeof x === "number" && isFinite(x);
const c2f = c => c * 9 / 5 + 32;
const p2 = n => String(n).padStart(2, "0");
function dayNum(date) { // days since 1970-01-01 (proleptic Gregorian), from "YYYY-MM-DD"
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(date || "")); if (!m) return NaN;
  let y = +m[1]; const mo = +m[2], d = +m[3]; y -= mo <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400, doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function numDay(z) {
  z += 719468; const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp + (mp < 10 ? 3 : -9), y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return y + "-" + p2(m) + "-" + p2(d);
}
const addDays = (date, k) => numDay(dayNum(date) + k);
const WEEKDAY = ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"]; // 1970-01-01 was a Thursday
const weekday = date => WEEKDAY[((dayNum(date) % 7) + 7) % 7];
const dateOf = t => String(t).slice(0, 10);
const hourOf = t => +String(t).slice(11, 13);
function addHours(t, h) { const n = dayNum(dateOf(t)) * 24 + hourOf(t) + h; return numDay(Math.floor(n / 24)) + "T" + p2(((n % 24) + 24) % 24) + ":00"; }
function clock(h) { h = ((h % 24) + 24) % 24; return h === 0 ? "midnight" : h === 12 ? "noon" : (h % 12) + (h < 12 ? " am" : " pm"); }
const todayOf = fc => (fc && fc.days && fc.days[0] && fc.days[0].date) || (fc && fc.hours && fc.hours[0] && dateOf(fc.hours[0].t)) || null;
// "today" / "yesterday" / "tomorrow" next to the forecast's first day, else the weekday name
function dayWord(fc, date) {
  const t = todayOf(fc), k = t ? dayNum(date) - dayNum(t) : NaN;
  return k === 0 ? "today" : k === -1 ? "yesterday" : k === 1 ? "tomorrow" : weekday(date);
}
const nightWord = (fc, date) => { const w = dayWord(fc, date); return w === "today" ? "tonight" : w === "tomorrow" ? "tomorrow night" : w === "yesterday" ? "last night" : w + " night"; };
const hoursOf = (fc, date) => ((fc && fc.hours) || []).filter(h => dateOf(h.t) === date);
function hourMap(fc) { const m = {}; ((fc && fc.hours) || []).forEach(h => { m[h.t] = h; }); return m; }
const dayRec = (fc, date) => ((fc && fc.days) || []).find(d => d.date === date) || null;
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const vals = (hs, k) => hs.map(h => h[k]).filter(num);
const inch = x => (x >= 0.995 ? r1(x) : r2(x)) + " in";

// the rain that fell (past) or is forecast on one date → {in, prob, from, partial} | null
function dayRain(fc, date) {
  const p = ((fc && fc.past) || []).find(d => d.date === date);
  if (p && num(p.rainIn)) return { in: p.rainIn, prob: null, from: "past", partial: false };
  const d = dayRec(fc, date);
  if (d && num(d.rainIn)) return { in: d.rainIn, prob: num(d.rainProb) ? d.rainProb : null, from: "forecast", partial: num(d.hours) && d.hours < 24 };
  return null;
}
// the most recent day before `date` with at least minIn of rain, looking back up to `back` days
function lastRain(fc, date, minIn, back) {
  back = back || 7;
  for (let k = 1; k <= back; k++) {
    const dd = addDays(date, -k), r = dayRain(fc, dd);
    if (r && r.in >= minIn) return { known: true, daysAgo: k, date: dd, in: r.in, from: r.from };
    if (!r || r.partial) return { known: false, atLeast: k - 1 };   // no record (or only part of the day) → stop honestly
  }
  return { known: true, daysAgo: null, atLeast: back };
}

// ── dryDaysSince(fc, {date, minIn=0.25, back=7}) → {date, minIn, days|null, atLeast, lastRain|null, why}
// days = whole dry days between the last rain of minIn or more and `date` (rain yesterday → 0). null when not known.
function dryDaysSince(fc, opts) {
  const o = opts || {}, date = o.date || todayOf(fc), minIn = num(o.minIn) ? o.minIn : 0.25;
  if (!date) return { date: null, minIn, days: null, atLeast: 0, lastRain: null, why: "no forecast days" };
  const lr = lastRain(fc, date, minIn, o.back || 7);
  if (lr.known && lr.daysAgo) return { date, minIn, days: lr.daysAgo - 1, atLeast: lr.daysAgo - 1, lastRain: { date: lr.date, in: lr.in, from: lr.from },
    why: (lr.daysAgo - 1) + " dry day" + (lr.daysAgo - 1 === 1 ? "" : "s") + " since " + inch(lr.in) + " of rain " + dayWord(fc, lr.date) };
  if (lr.known) return { date, minIn, days: null, atLeast: lr.atLeast, lastRain: null, why: "no rain of " + inch(minIn) + " in the last " + lr.atLeast + " days" };
  return { date, minIn, days: null, atLeast: lr.atLeast, lastRain: null,
    why: lr.atLeast ? "no rain of " + inch(minIn) + " in the " + lr.atLeast + " day" + (lr.atLeast === 1 ? "" : "s") + " on record; nothing known before that" : "no record of the rain before " + dayWord(fc, date) };
}

// ── rainSoon(fc, hours=48, fromT?) → {from, hours, covered, in|null, maxProb|null, firstWet|null, short, unknownIn}
// sums the forecast hours [fromT, fromT + hours). in is null when any covered hour has no rain amount (unknownIn counts them).
function rainSoon(fc, hours, fromT) {
  hours = num(hours) ? hours : 48;
  const H = (fc && fc.hours) || [], m = hourMap(fc), from = fromT || (H[0] && H[0].t);
  if (!from) return { from: null, hours, covered: 0, in: null, maxProb: null, firstWet: null, short: true, unknownIn: 0 };
  let covered = 0, sum = 0, unknownIn = 0, maxProb = null, firstWet = null;
  for (let i = 0; i < hours; i++) {
    const h = m[addHours(from, i)]; if (!h) continue; covered++;
    if (num(h.rainIn)) sum += h.rainIn; else unknownIn++;
    if (num(h.rainProb)) maxProb = maxProb === null ? h.rainProb : Math.max(maxProb, h.rainProb);
    if (!firstWet && ((num(h.rainProb) && h.rainProb >= 40) || (num(h.rainIn) && h.rainIn >= 0.05))) firstWet = h.t;
  }
  return { from, hours, covered, in: covered && !unknownIn ? r2(sum) : null, partIn: r2(sum), maxProb, firstWet, short: covered < hours, unknownIn };
}

// ── heat(feelsF) → {band, label, feelsF, sure, src, note}. NWS's own bands; "none" under 80°F.
function heat(feelsF) {
  const note = "These are shade numbers: in full sun it can feel up to 15°F hotter (NWS).";
  if (!num(feelsF)) return { band: CANT, label: "feels-like temperature not known", feelsF: null, sure: "read", src: "NWSHI", note };
  const b = feelsF >= 125 ? ["extreme-danger", "extreme danger"] : feelsF >= 103 ? ["danger", "danger"] : feelsF >= 90 ? ["extreme-caution", "extreme caution"] :
    feelsF >= 80 ? ["caution", "caution: tiring"] : ["none", "no heat caution"];
  return { band: b[0], label: b[1], feelsF, sure: "read", src: "NWSHI", note };
}
// the feels-like for an hour: feelsF; under 80°F the heat index equals the air temperature (NWS), so tempF stands in there.
function feelsOf(h) { if (!h) return null; if (num(h.feelsF)) return h.feelsF; if (num(h.tempF) && h.tempF < 80) return h.tempF; return null; }

// ── coolHours(fc, date, limitF=85) → {date, limitF, hours:[t], spans:[{from, to}], tooHotAfter|null, unknown, why}
function coolHours(fc, date, limitF) {
  limitF = num(limitF) ? limitF : 85;
  const hs = hoursOf(fc, date).filter(h => hourOf(h.t) >= 5 && hourOf(h.t) <= 21);
  const cool = [], spans = []; let unknown = 0, tooHotAfter = null, cur = null;
  hs.forEach(h => {
    const f = feelsOf(h), hr = hourOf(h.t);
    if (f === null) { unknown++; cur = null; return; }
    if (f < limitF) { cool.push(h.t); if (cur && cur.toH === hr) { cur.toH = hr + 1; cur.to = clock(hr + 1); } else { cur = { from: clock(hr), to: clock(hr + 1), fromH: hr, toH: hr + 1 }; spans.push(cur); } }
    else { cur = null; if (tooHotAfter === null && hr >= 6) tooHotAfter = clock(hr); }
  });
  const why = !hs.length ? "no hourly forecast for " + date : tooHotAfter ? "too hot after " + tooHotAfter + " (feels like " + limitF + "°F or more)" :
    unknown === hs.length ? "feels-like not known" : "under " + limitF + "°F all day";
  return { date, limitF, hours: cool, spans: spans.map(s => ({ from: s.from, to: s.to })), tooHotAfter, unknown, why };
}

// ── soilOk(crop, soilF) → {say, why, minF, best, src, sure, conflict?}
// the crop's own minimum: more.germ (Harrington's data, OSU's printing) or, for crops it lacks, more.soil (warm-season direct sow).
function soilNeed(crop) {
  const m = (crop && crop.more) || {};
  if (m.germ && m.germ.v && num(m.germ.v.min)) return { minF: m.germ.v.min, best: m.germ.v.best || null, maxF: num(m.germ.v.max) ? m.germ.v.max : null, src: m.germ.src, sure: m.germ.sure, conflict: m.germ.conflict || null, from: "germ" };
  if (m.soil && m.soil.v && m.soil.v.minF != null) { const mn = m.soil.v.minF; return { minF: Array.isArray(mn) ? mn[0] : mn, okF: Array.isArray(mn) ? mn[1] : null, best: num(m.soil.v.goodF) ? [m.soil.v.goodF, null] : null, maxF: null, src: m.soil.src, sure: m.soil.sure, from: "soil" }; }
  return null;
}
function soilOk(crop, soilF) {
  const nm = crop && crop.name ? crop.name.toLowerCase() : "this crop", need = soilNeed(crop);
  if (!need) return { say: CANT, why: "the crop list has no soil temperature for " + nm, minF: null, best: null, src: null, sure: null };
  const base = { minF: need.minF, best: need.best, src: need.src, sure: need.sure }; if (need.conflict) base.conflict = need.conflict;
  if (!num(soilF)) return Object.assign({ say: CANT, why: "soil temperature not known (" + nm + ": at least " + need.minF + "°F at 4 in)" }, base);
  const s = Math.round(soilF);
  if (soilF < need.minF) return Object.assign({ say: "no", why: "soil too cold: " + s + "°F (" + nm + ": at least " + need.minF + "°F)" }, base);
  if (need.maxF !== null && soilF > need.maxF) return Object.assign({ say: "no", why: "soil too hot: " + s + "°F, over " + need.maxF + "°F for " + nm }, base);
  if (need.okF && soilF < need.okF) return Object.assign({ say: "ok", why: "soil " + s + "°F: just warm enough for " + nm + " (" + need.minF + "–" + need.okF + "°F)" }, base);
  if (need.best && num(need.best[0]) && soilF < need.best[0]) return Object.assign({ say: "ok", why: "soil " + s + "°F: warm enough for " + nm + ", but slow to come up (best from " + need.best[0] + "°F)" }, base);
  if (need.best && num(need.best[1]) && soilF > need.best[1]) return Object.assign({ say: "ok", why: "soil " + s + "°F: warmer than best for " + nm + " (best to " + need.best[1] + "°F)" }, base);
  return Object.assign({ say: "good", why: "soil warm enough: " + s + "°F (" + nm + ": at least " + need.minF + "°F)" }, base);
}
const soilOn = (fc, date) => { const s = ((fc && fc.soil) || []).find(x => x.date === date); return s && num(s.f4in) ? s.f4in : null; };

// frost class of a crop (the pack's more.frost.v.cls) → {cls, rule, fallback}
function frostClass(crop) {
  const fr = crop && crop.more && crop.more.frost && crop.more.frost.v, cls = fr && fr.cls;
  if (cls === "tender") return { cls, rule: RULE["frost-tender"] };
  if (cls === "semi-hardy") return { cls, rule: RULE["frost-semi"] };
  if (cls === "hardy") return { cls, rule: RULE["frost-hardy"] };
  return { cls: null, rule: null };
}
const needsCover = (rule, f) => rule.atOrBelowF != null ? f <= rule.atOrBelowF : f < rule.belowF;
const limitWord = rule => rule.atOrBelowF != null ? "at " + rule.atOrBelowF + "°F or below" : "below " + rule.belowF + "°F";

// ── one night: the hours 6 pm on `date` → 9 am the next morning. When the evening has already begun (the forecast starts
// at 8 pm, say), the rest of the night counts, as long as midnight → 8 am (the coldest part) is all there.
function nightLow(fc, date) {
  const m = hourMap(fc), hs = [];
  for (let i = 0; i < 15; i++) { const h = m[addHours(date + "T18:00", i)]; if (h) hs.push(h); }
  const temps = vals(hs, "tempF"), core = [];
  for (let i = 6; i < 15; i++) core.push(m[addHours(date + "T18:00", i)]);
  if (core.every(Boolean) && hs.length && temps.length === hs.length) {
    const cl = vals(hs, "cloudPct"), wd = vals(hs, "windMph"), n = hs.length;
    const clear = cl.length === n ? avg(cl) <= 30 : null, calm = wd.length === n ? avg(wd) < 5 : null;
    return { f: Math.min.apply(null, temps), from: "hours", hours: n, clear, calm, cloudPct: cl.length === n ? Math.round(avg(cl)) : null, windMph: wd.length === n ? r1(avg(wd)) : null };
  }
  const nx = dayRec(fc, addDays(date, 1));
  if (nx && num(nx.lowF)) return { f: nx.lowF, from: "day", clear: null, calm: null, cloudPct: null, windMph: null };
  return null;
}

// ── frostTonight(fc, crops, has, opts) → [{date, night, lowF, lowFrom, clearCalm, rangeF, rangeSure, crops:[…], why}]
// crops: crop objects from a pack, or {crop, gh:true, young?} for a crop in the greenhouse. has: what the family owns
// (garden/place.has, as gardengh.js reads it). opts.gh: the greenhouse module (window.HA_GARDEN_GH) — taken as an argument
// so this file loads nothing. opts.nights: how many nights (default: every forecast day).
function frostTonight(fc, crops, has, opts) {
  const o = opts || {}, GH = o.gh || null, days = (fc && fc.days) || [];
  const list = (crops || []).map(c => (c && c.crop) ? c : { crop: c, gh: false }).filter(x => x.crop);
  const n = num(o.nights) ? Math.min(o.nights, days.length) : days.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const date = days[i].date, nl = nightLow(fc, date), night = nightWord(fc, date);
    if (!nl) { out.push({ date, night, lowF: null, lowFrom: null, clearCalm: null, rangeF: null, rangeSure: null, crops: list.map(x => ({ id: x.crop.id, name: x.crop.name, say: CANT, why: "no forecast low for " + night, where: x.gh ? "gh" : "open" })), why: "no forecast low for " + night }); continue; }
    const cc = nl.clear === true && nl.calm === true ? true : (nl.clear === false || nl.calm === false) ? false : null;
    const rangeF = cc === false ? null : [nl.f - 4, nl.f - 3];
    const rows = list.map(x => {
      const c = x.crop, nm = c.name ? c.name.toLowerCase() : c.id;
      if (x.gh) {
        if (!GH || typeof GH.insideLow !== "function") return { id: c.id, name: c.name, say: CANT, why: "greenhouse rules not loaded", where: "gh" };
        const sky = cc === true ? "clear" : nl.cloudPct !== null && nl.cloudPct >= 70 ? "cloudy" : nl.windMph !== null && nl.windMph >= 10 ? "windy" : undefined;
        const ins = GH.insideLow(nl.f, has || {}, sky), ok = ins && GH.okTonight(c, ins.f, { young: !!x.young });
        if (!ins || !ok) return { id: c.id, name: c.name, say: CANT, why: "greenhouse estimate not available", where: "gh" };
        const say = ok.say === "no" ? "cover" : ok.say === "risk" ? "watch" : "ok";
        return { id: c.id, name: c.name, say, why: "in the greenhouse about " + ins.f + "°F (outside " + nl.f + "°F): " + ok.why, where: "gh", insideF: ins.f, inside: ins, src: ok.src, sure: ok.sure };
      }
      const fc0 = frostClass(c);
      if (!fc0.rule) return { id: c.id, name: c.name, say: CANT, where: "open", cls: null,
        why: "the crop list has no frost class for " + nm + (c.cool === false ? " (a warm-season crop: covering it at 36°F is the safe side)" : "") };
      const r = fc0.rule;
      if (needsCover(r, nl.f)) return { id: c.id, name: c.name, say: "cover", where: "open", cls: fc0.cls, limitF: r.atOrBelowF != null ? r.atOrBelowF : r.belowF, rule: r.id, src: r.src, sure: r.sure,
        why: "cover " + nm + " " + night + ": low " + nl.f + "°F (" + fc0.cls + " plants: cover " + limitWord(r) + ")" };
      if (rangeF && needsCover(r, rangeF[0])) return { id: c.id, name: c.name, say: "watch", where: "open", cls: fc0.cls, limitF: r.atOrBelowF != null ? r.atOrBelowF : r.belowF, rule: r.id, src: r.src, sure: r.sure,
        why: "low " + nl.f + "°F, but " + (cc ? "a clear, still night" : "if the night is clear and still it") + " can drop to " + rangeF[0] + "–" + rangeF[1] + "°F: cover " + nm + " to be safe" };
      return { id: c.id, name: c.name, say: "ok", where: "open", cls: fc0.cls, limitF: r.atOrBelowF != null ? r.atOrBelowF : r.belowF, rule: r.id, src: r.src, sure: r.sure,
        why: nm + " fine " + night + ": low " + nl.f + "°F (" + fc0.cls + ": cover " + limitWord(r) + ")" };
    });
    out.push({ date, night, lowF: nl.f, lowFrom: nl.from, clearCalm: cc, rangeF, rangeSure: rangeF ? "guess" : null,
      why: "low " + nl.f + "°F " + night + (rangeF ? (cc ? "; clear and still, so it may reach " : "; sky or wind not known: if clear and still, ") + rangeF[0] + "–" + rangeF[1] + "°F (a guess)" : ""), crops: rows });
  }
  return out;
}

// ── workable(fc, soilKind, date?) → {date, say, why, dryDays, needDays, soilKind, rules}
// soilKind: "clay" | "loam" | "sandy" | anything else = unknown (then a middle answer is "can't tell", and it says why).
function workable(fc, soilKind, date) {
  date = date || todayOf(fc);
  const kind = soilKind === "clay" || soilKind === "loam" || soilKind === "sandy" ? soilKind : "unknown";
  const need = kind === "clay" ? [5, 7] : kind === "unknown" ? [3, 7] : [3, 3];
  const rulesUsed = [kind === "clay" ? "dig-clay" : kind === "unknown" ? "dig-clay" : "dig-sandy"].concat(kind === "unknown" ? ["dig-sandy"] : []);
  const res = (say, why) => ({ date, say, why, dryDays: dd.days, needDays: need, soilKind: kind, rules: rulesUsed });
  const dd = dryDaysSince(fc, { date, minIn: 1, back: 8 }), y = dayRain(fc, addDays(date, -1)), d = dayRec(fc, date);
  if (d && num(d.highF) && d.highF <= 32) { rulesUsed.push("dig-frozen"); return res("no", "the ground may be frozen: " + dayWord(fc, date) + " stays at " + d.highF + "°F"); }
  if (y && !y.partial && y.in >= 0.5 && !(dd.days !== null && dd.days === 0)) return res("no", "soft, wet soil: " + inch(y.in) + " of rain " + dayWord(fc, addDays(date, -1)));
  const kindWord = kind === "unknown" ? "" : kind + " ";
  if (dd.days !== null) {
    const r = dd.lastRain, since = inch(r.in) + " of rain " + dayWord(fc, r.date);
    if (dd.days < need[0]) return res("no", "too wet to dig: " + since + " (" + kindWord + "soil needs " + (need[0] === need[1] ? need[0] : need[0] + "–" + need[1]) + " dry days)");
    if (dd.days < need[1]) return kind === "unknown"
      ? res(CANT, dd.days + " dry days since " + since + ": depends on your soil (clay needs 5–7, sandy soil about 3); set your soil kind, or squeeze a handful: dig if it crumbles")
      : res("ok", dd.days + " dry days since " + since + ": squeeze a handful first; dig if it crumbles");
    return res("good", dd.days + " dry days since " + since + ": dry enough to dig");
  }
  if (dd.atLeast >= need[1]) return res("good", "no heavy rain in the last " + dd.atLeast + " days: dry enough to dig");
  if (kind !== "unknown" && dd.atLeast >= need[0] && need[0] === need[1]) return res("good", "no heavy rain in the last " + dd.atLeast + " days");
  return res(CANT, dd.why + (kind === "unknown" ? "; soil kind not set either" : ""));
}

// ── THE JOB ENGINE ────────────────────────────────────────────────────────────────────────────────────────────────────
// A finding: {say: good|ok|no|?, why, rule, fields, need} — "?" = could not judge; need:true means the verdict depends on it.
// A window or day: any "no" → no; else a needed "?" → can't tell; else any "ok" or optional "?" → ok; else good.
const F = (say, why, rule, fields, need) => ({ say, why, rule, fields: fields || [], need: !!need });
function verdict(fs) {
  if (fs.some(f => f.say === "no")) return "no";
  if (fs.some(f => f.say === "?" && f.need)) return CANT;
  if (fs.some(f => f.say === "ok" || f.say === "?")) return "ok";
  return "good";
}
const RANK = { good: 0, ok: 1 }; RANK[CANT] = 2; RANK.no = 3;
const ORDER = { no: 0, "?": 1, ok: 2, good: 3 };
function whyList(fs) { const seen = {}; return fs.slice().sort((a, b) => ORDER[a.say] - ORDER[b.say]).map(f => f.why).filter(w => w && !seen[w] && (seen[w] = 1)); }
const WINDOWS = { morning: [6, 10], evening: [17, 21] };

// hour-window checks every job shares: heat, thunder, rain falling in the window
function windowFindings(fc, date, name, job) {
  const [a, b] = WINDOWS[name], m = hourMap(fc), hs = [];
  for (let h = a; h < b; h++) { const x = m[date + "T" + p2(h) + ":00"]; if (x) hs.push(x); }
  const word = name === "morning" ? "morning" : "evening";
  if (!hs.length) return [F("?", "no hourly forecast for " + dayWord(fc, date) + " " + word, "windows", ["hours"], true)];
  const fs = [], fe = hs.map(feelsOf);
  if (fe.some(x => x === null)) fs.push(F("?", "feels-like temperature not known for " + dayWord(fc, date) + " " + word, "heat-91", ["feelsF"], true));
  else {
    const mx = Math.max.apply(null, fe), at = hs[fe.indexOf(mx)];
    if (mx >= 91) fs.push(F("no", "too hot: feels like " + Math.round(mx) + "°F at " + clock(hourOf(at.t)), "heat-91", ["feelsF"]));
    else if (job.heavy && mx >= 85) fs.push(F("ok", "warm: feels like " + Math.round(mx) + "°F by " + clock(hourOf(at.t)) + "; keep it short", "heat-85", ["feelsF"]));
    else fs.push(F("good", "cool enough: feels like " + Math.round(mx) + "°F at most", job.heavy ? "heat-85" : "heat-91", ["feelsF"]));
  }
  const th = hs.find(h => h.thunder === true);
  if (th) fs.push(F("no", "thunder in the forecast at " + clock(hourOf(th.t)) + ": stay indoors until 30 minutes after the last thunder", "thunder", ["thunder"]));
  else if (hs.some(h => h.thunder !== true && h.thunder !== false)) fs.push(F("?", "the forecast does not say whether thunder is likely", "thunder", ["thunder"], false));
  if (job.wet) {
    const wet = hs.find(h => (num(h.rainProb) && h.rainProb >= 60) || (num(h.rainIn) && h.rainIn >= 0.1));
    if (wet) fs.push(F(job.wet, "rain likely at " + clock(hourOf(wet.t)), "windows", ["rainProb", "rainIn"]));
  }
  const pref = job.windows[name];
  if (pref === "ok") fs.push(F("ok", job.why && job.why[name] || (name + " is the second-best time"), job.windowRule || "windows", []));
  else if (pref === "good" && job.why && job.why[name]) fs.push(F("good", job.why[name], job.windowRule || "windows", []));
  if (job.win) job.win(fc, date, name, hs).forEach(f => fs.push(f));
  return fs;
}
const daytime = (fc, date) => hoursOf(fc, date).filter(h => hourOf(h.t) >= 9 && hourOf(h.t) < 17);
const cropName = c => c && c.name ? c.name.toLowerCase() : "this crop";

const JOBS = {
  pull: { heavy: true, wet: "ok", windows: { morning: "good", evening: "good" }, rules: ["pull-rain", "pull-soak", "pull-mud", "squeeze", "heat-85"],
    day(fc, date, o) {
      const lr = lastRain(fc, date, 0.5, 7), fs = [];
      if (lr.known && lr.daysAgo === 1 && lr.in >= 1) {
        const w = inch(lr.in) + " of rain " + dayWord(fc, lr.date);
        if (o.soil === "clay") fs.push(F("no", "soil still muddy: " + w + " (clay)", "pull-mud", ["past", "days.rainIn"]));
        else if (o.soil === "sandy") fs.push(F("good", "soft soil: " + w, "pull-rain", ["past", "days.rainIn"]));
        else fs.push(F("ok", "maybe still muddy after " + w + ": squeeze a handful; if it stays a mud ball, wait a day", "squeeze", ["past", "days.rainIn"]));
      } else if (lr.known && (lr.daysAgo === 1 || lr.daysAgo === 2)) fs.push(F("good", "soft soil: it rained " + dayWord(fc, lr.date) + " (" + inch(lr.in) + ")", "pull-rain", ["past", "days.rainIn"]));
      else if (lr.known && lr.daysAgo) fs.push(F("ok", "soil drying out: the last soaking rain was " + dayWord(fc, lr.date) + "; water the bed a day ahead and weeds pull easier", "pull-rain", ["past", "days.rainIn"]));
      else if (lr.atLeast >= 2) fs.push(F("ok", "dry soil: no soaking rain in the last " + lr.atLeast + " days; water the bed a day or two ahead, then pull", "pull-rain", ["past", "days.rainIn"]));
      else fs.push(F("?", "no record of the rain before " + dayWord(fc, date) + ": can't tell how soft the soil is", "pull-rain", ["past"], true));
      return fs;
    } },
  hoe: { heavy: true, wet: "no", windows: { morning: "good", evening: "ok" }, why: { evening: "morning is better: cut weeds dry out in the day's sun" }, rules: ["hoe-dry", "hoe-limits", "heat-85"],
    day(fc, date) {
      const fs = [], y = dayRain(fc, addDays(date, -1));
      if (!y || (y.partial && y.in < 0.25)) fs.push(F("?", "rain " + dayWord(fc, addDays(date, -1)) + " not known", "hoe-limits", ["past"], true));
      else if (y.in >= 0.25) fs.push(F("no", "soft soil: it rained " + dayWord(fc, addDays(date, -1)) + " (" + inch(y.in) + "); cut weeds would root again", "hoe-dry", ["past", "days.rainIn"]));
      const rs = rainSoon(fc, 48, date + "T06:00");
      if (!rs.covered) fs.push(F("?", "no forecast for the next 2 days", "hoe-limits", ["hours"], true));
      else if ((rs.partIn >= 0.1) || (num(rs.maxProb) && rs.maxProb >= 40)) fs.push(F("no", "rain coming " + (rs.firstWet ? dayWord(fc, dateOf(rs.firstWet)) : "soon") + ": cut weeds would root again", "hoe-dry", ["rainIn", "rainProb"]));
      else if (rs.short) fs.push(F("ok", "no rain seen, but the forecast ends before 2 days are up", "hoe-limits", ["rainIn", "rainProb"]));
      else if (rs.in === null) fs.push(F("?", "rain chances are low, but the rain amount is not known", "hoe-limits", ["rainIn"], false));
      else fs.push(F("good", "no rain for 2 days: cut weeds dry out", "hoe-dry", ["rainIn", "rainProb"]));
      const dt = daytime(fc, date), cl = vals(dt, "cloudPct"), wd = vals(dt, "windMph"), rh = vals(dt, "rh");
      if (!dt.length || cl.length < dt.length) fs.push(F("?", "how sunny it will be is not known", "hoe-limits", ["cloudPct"]));
      else if (avg(cl) > 75) fs.push(F("ok", "cloudy: cut weeds dry slower", "hoe-limits", ["cloudPct"]));
      else fs.push(F("good", avg(cl) <= 30 ? "sunny" : "some sun", "hoe-dry", ["cloudPct"]));
      if (!dt.length || wd.length < dt.length) fs.push(F("?", "wind not known", "hoe-limits", ["windMph"]));
      else if (avg(wd) < 5) fs.push(F("ok", "still air: cut weeds dry slower", "hoe-limits", ["windMph"]));
      else if (avg(wd) > 15) fs.push(F("ok", "very windy (" + Math.round(avg(wd)) + " mph)", "hoe-limits", ["windMph"]));
      else fs.push(F("good", "a breeze (" + Math.round(avg(wd)) + " mph)", "hoe-dry", ["windMph"]));
      if (dt.length && rh.length === dt.length && avg(rh) >= 85) fs.push(F("ok", "damp, humid air: cut weeds dry slower", "hoe-limits", ["rh"]));
      return fs;
    } },
  dig: { heavy: true, wet: "no", windows: { morning: "good", evening: "good" }, rules: ["dig-clay", "dig-sandy", "dig-frozen", "squeeze", "heat-85"],
    day(fc, date, o) { const w = workable(fc, o.soil, date); return [F(w.say === CANT ? "?" : w.say, w.why, w.rules[0], ["past", "days.rainIn", "days.highF"], true)]; } },
  sow: { heavy: false, wet: "ok", windows: { morning: "good", evening: "good" }, rules: ["sow-soil", "sow-rain", "sow-wind"],
    day(fc, date, o) {
      const fs = [];
      if (!o.crop) fs.push(F("?", "pick a crop: each one needs its own soil warmth", "sow-soil", ["crop"], true));
      else { const s = soilOk(o.crop, soilOn(fc, date)); fs.push(F(s.say === CANT ? "?" : s.say, s.why + (s.src ? "" : ""), "sow-soil", ["soil"], true)); }
      let heavy = null, unknownDay = false;
      for (let k = 0; k < 3; k++) { const d = dayRec(fc, addDays(date, k)); if (!d || !num(d.rainIn)) { unknownDay = true; continue; } if (d.rainIn >= 1 && !heavy) heavy = d; }
      if (heavy) fs.push(F("no", "heavy rain coming " + dayWord(fc, heavy.date) + " (" + inch(heavy.rainIn) + "): it can wash seed out and crust the soil", "sow-rain", ["days.rainIn"]));
      else {
        const rs = rainSoon(fc, 48, date + "T06:00");
        if (rs.partIn >= 0.05 && rs.partIn < 0.5) fs.push(F("good", "light rain coming " + dayWord(fc, dateOf(rs.firstWet || date)) + ": it waters the seed in", "sow-rain", ["rainIn"]));
        else if (rs.in === null || unknownDay) fs.push(F("?", "rain amounts for the next days not known", "sow-rain", ["rainIn"]));
        else if (rs.in < 0.05) fs.push(F("ok", "no rain coming: water the seed in", "sow-rain", ["rainIn"]));
      }
      const d = dayRec(fc, date), wd = vals(daytime(fc, date), "windMph");
      if (d && num(d.highF) && d.highF >= 90 && wd.length && Math.max.apply(null, wd) >= 15) fs.push(F("ok", "hot, dry wind dries the seedbed", "sow-wind", ["highF", "windMph"]));
      return fs;
    } },
  plantout: { heavy: true, wet: "ok", windows: { morning: "good", evening: "good" }, why: { evening: "early evening: plants settle in overnight" }, windowRule: "plant-cloudy", rules: ["plant-cloudy", "plant-wind", "plant-frost5", "cloudy-60", "heat-85"],
    win(fc, date, name, hs) {
      if (name !== "morning") return [];
      const cl = vals(hs, "cloudPct");
      if (cl.length < hs.length) return [F("?", "how cloudy the morning is not known", "plant-cloudy", ["cloudPct"])];
      return avg(cl) >= 60 ? [F("good", "cloudy morning: easy on new plants", "plant-cloudy", ["cloudPct"])] : [F("ok", "sunny morning: early evening is easier on new plants", "plant-cloudy", ["cloudPct"])];
    },
    day(fc, date, o) {
      const fs = [], wd = vals(daytime(fc, date), "windMph");
      if (wd.length && Math.max.apply(null, wd) > 15) fs.push(F("no", "too windy for new plants (" + Math.round(Math.max.apply(null, wd)) + " mph)", "plant-wind", ["windMph"]));
      if (!o.crop) { fs.push(F("?", "pick a crop to check frost ahead", "plant-frost5", ["crop"])); return fs; }
      const fc0 = frostClass(o.crop), tender = fc0.cls === "tender" || (!fc0.cls && o.crop.cool === false);
      if (!tender) return fs;
      let unknown = 0;
      for (let k = 0; k < 5; k++) {
        const nd = addDays(date, k), nl = nightLow(fc, nd);
        if (!nl) { unknown++; continue; }
        if (nl.f <= 36) { fs.push(F("no", "frost risk " + nightWord(fc, nd) + " (" + nl.f + "°F): wait to plant " + cropName(o.crop) + " out", "plant-frost5", ["tempF", "days.lowF"])); return fs; }
      }
      if (unknown) fs.push(F("?", "the forecast does not reach 5 nights ahead: check the frost before planting " + cropName(o.crop) + " out", "plant-frost5", ["tempF"]));
      else fs.push(F("good", "no frost in the next 5 nights", "plant-frost5", ["tempF"]));
      if (!fc0.cls) fs.push(F("ok", "the crop list has no frost class for " + cropName(o.crop) + ": treated as tender", "plant-frost5", ["crop"]));
      return fs;
    } },
  water: { heavy: false, wet: "no", windows: { morning: "good", evening: "ok" }, why: { morning: "early morning is best", evening: "late evening is OK; morning is better" }, windowRule: "water-time", rules: ["water-week", "water-time", "water-check", "water-new", "water-skip"],
    day(fc, date) {
      const fs = [], yd = addDays(date, -1), y = dayRain(fc, yd);
      if (y && !y.partial && y.in >= 0.5) { fs.push(F("no", "it rained " + dayWord(fc, yd) + " (" + inch(y.in) + "): skip watering", "water-skip", ["past", "days.rainIn"])); return fs; }
      const rs = rainSoon(fc, 24, date + "T06:00");
      if (rs.partIn >= 0.5 && num(rs.maxProb) && rs.maxProb >= 60) { fs.push(F("no", "rain coming " + dayWord(fc, dateOf(rs.firstWet || date)) + ": wait to water", "water-skip", ["rainIn", "rainProb"])); return fs; }
      let wk = 0, missing = 0;
      for (let k = 1; k <= 7; k++) { const r = dayRain(fc, addDays(date, -k)); if (!r || r.partial) missing++; else wk += r.in; }
      if (missing) fs.push(F("?", "the rain of the last week is not known: dig 2–3 in down; water if it is dry", "water-check", ["past"], true));
      else if (1 - wk < 0.4) fs.push(F("no", "had " + inch(wk) + " of rain this week: enough for now", "water-skip", ["past", "days.rainIn"]));
      else fs.push(F("good", "only " + inch(wk) + " of rain this week: water about " + inch(1 - wk) + " (⅔ gallon a square foot for each inch)", "water-week", ["past", "days.rainIn"]));
      return fs;
    } },
  feed: { heavy: false, wet: null, windows: { morning: "good", evening: "good" }, rules: ["feed-rain"],
    day(fc, date) {
      const rs = rainSoon(fc, 48, date + "T06:00");
      if (!rs.covered) return [F("?", "no forecast for the next 2 days", "feed-rain", ["hours"], true)];
      if (rs.partIn >= 1) return [F("no", "heavy rain coming " + dayWord(fc, dateOf(rs.firstWet || date)) + ": wait to feed (it washes away)", "feed-rain", ["rainIn"])];
      if (rs.in === null || rs.short) return [F("?", "the rain amount for the next 2 days is not known", "feed-rain", ["rainIn"], true)];
      if (rs.in >= 0.25) return [F("good", "light rain coming " + dayWord(fc, dateOf(rs.firstWet || date)) + ": it waters the feed in", "feed-rain", ["rainIn"])];
      return [F("ok", "little or no rain coming: water it in after", "feed-rain", ["rainIn"])];
    } },
  spray: { heavy: false, wet: "no", windows: { morning: "ok", evening: "good" }, why: { morning: "bees are out by mid-morning: dusk is better", evening: "dusk: the bees are done for the day" }, windowRule: "spray-dusk", rules: ["spray-dusk", "spray-oil", "spray-limits"],
    win(fc, date, name, hs) {
      const fs = [], wd = vals(hs, "windMph"), tp = vals(hs, "tempF");
      if (wd.length < hs.length) fs.push(F("?", "wind not known", "spray-limits", ["windMph"], true));
      else if (Math.max.apply(null, wd) > 10) fs.push(F("no", "too windy to spray (" + Math.round(Math.max.apply(null, wd)) + " mph): it drifts", "spray-limits", ["windMph"]));
      else if (name === "morning" && avg(wd) < 3) fs.push(F("ok", "still morning air lets spray drift", "spray-limits", ["windMph"]));
      if (tp.length === hs.length && tp.length) {
        const hi = Math.max.apply(null, tp), lo = Math.min.apply(null, tp);
        if (this.oil && hi > 100) fs.push(F("no", "too hot for an oil spray (" + Math.round(hi) + "°F)", "spray-oil", ["tempF"]));
        else if (hi > 85) fs.push(F("no", "too hot to spray (" + Math.round(hi) + "°F)", "spray-limits", ["tempF"]));
        else if (lo < 40) fs.push(F("no", "too cold to spray (" + Math.round(lo) + "°F)", "spray-limits", ["tempF"]));
      } else fs.push(F("?", "temperature not known", "spray-limits", ["tempF"], true));
      return fs;
    },
    day(fc, date) {
      const rs = rainSoon(fc, 24, date + "T17:00");
      if (rs.partIn >= 0.25) return [F("no", "rain coming " + dayWord(fc, dateOf(rs.firstWet || date)) + ": it washes the spray off", "spray-limits", ["rainIn"])];
      if (rs.in === null) return [F("?", "rain amount for the next day not known", "spray-limits", ["rainIn"], true)];
      return [F("good", "no rain for a day after", "spray-limits", ["rainIn"])];
    } },
  pick: { heavy: false, wet: "ok", windows: { morning: "good", evening: "ok" }, why: { morning: "morning, once the dew dries", evening: "morning is the best time to pick" }, windowRule: "pick-dew", rules: ["pick-dew", "pick-rain"],
    day(fc, date, o) {
      const fs = [], c = o.crop, id = c && c.id ? c.id : "";
      if (/bean|pea/.test(id)) {
        const y = dayRain(fc, addDays(date, -1)), dt = daytime(fc, date), wet = dt.some(h => num(h.rainProb) && h.rainProb >= 50);
        if ((y && y.in >= 0.1) || wet) fs.push(F("no", "wet " + cropName(c) + " plants spread disease: wait till they dry", "pick-rain", ["rainIn", "rainProb"]));
      }
      for (let k = 0; k < 2; k++) { const d = dayRec(fc, addDays(date, k)); if (d && num(d.rainIn) && d.rainIn >= 1 && (!c || id === "tomato")) { fs.push(F("good", "pick ripe tomatoes before " + dayWord(fc, d.date) + "'s heavy rain: they crack", "pick-rain", ["days.rainIn"])); break; } }
      for (let k = 0; k < 2; k++) { const nd = addDays(date, k), nl = nightLow(fc, nd); if (nl && nl.f <= 32) { fs.push(F("good", "pick the tender crops before " + nightWord(fc, nd) + "'s freeze (" + nl.f + "°F)", "pick-rain", ["tempF"])); break; } }
      return fs;
    } },
  prune: { heavy: false, wet: "no", windows: { morning: "good", evening: "good" }, rules: ["prune-freeze", "prune-wet"],
    day(fc, date) {
      const fs = [], d = dayRec(fc, date);
      if (d && ((num(d.rainProb) && d.rainProb >= 50) || (num(d.rainIn) && d.rainIn >= 0.1))) fs.push(F("ok", "wet day: disease spreads on wet wood; a dry day is better", "prune-wet", ["rainProb", "days.rainIn"]));
      let unknown = 0;
      for (let k = 0; k < 5; k++) { const nd = addDays(date, k), nl = nightLow(fc, nd); if (!nl) { unknown++; continue; }
        if (nl.f < 20) { fs.push(F("no", "a hard freeze (" + nl.f + "°F) is coming " + nightWord(fc, nd) + ": prune after it", "prune-freeze", ["tempF"])); return fs; } }
      if (unknown) fs.push(F("?", "the forecast does not reach 5 nights ahead: check for a hard freeze below 20°F", "prune-freeze", ["tempF"]));
      return fs;
    } },
  mulch: { heavy: true, wet: "ok", windows: { morning: "good", evening: "good" }, rules: ["mulch-warm", "mulch-60", "mulch-hot", "heat-85"],
    day(fc, date, o) {
      const fs = [];
      if (o.crop && o.crop.cool === false) {
        const s = soilOn(fc, date);
        if (s === null) fs.push(F("?", "soil temperature not known: mulch " + cropName(o.crop) + " after the soil warms", "mulch-warm", ["soil"], true));
        else if (s < 60) fs.push(F("no", "soil still cool (" + Math.round(s) + "°F): mulch " + cropName(o.crop) + " after it warms", "mulch-60", ["soil"]));
        else fs.push(F("good", "soil warm (" + Math.round(s) + "°F)", "mulch-warm", ["soil"]));
      }
      let hot = 0, rain = 0, seen = 0;
      for (let k = 0; k < 5; k++) { const d = dayRec(fc, addDays(date, k)); if (!d || !num(d.highF) || !num(d.rainIn)) continue; seen++; if (d.highF >= 90) hot++; rain += d.rainIn; }
      if (seen >= 3 && hot >= 2 && rain < 0.25) fs.push(F("good", "hot, dry days ahead: mulch keeps the water in", "mulch-hot", ["days.highF", "days.rainIn"]));
      return fs;
    } },
};

// ── bestDays(fc, job, opts) → {job, days:[{date, day, say, best, why, used, unknown, rules, windows}], notes, rules, cantJudge}
// opts: {crop (a pack crop: sow, plantout, pick, mulch), soil: "clay"|"loam"|"sandy" (pull, dig), oil:true (spray)}
function bestDays(fc, job, opts) {
  const J = JOBS[job], o = opts || {};
  if (!J) return { job, days: [], notes: ["no such job: " + job], rules: [], cantJudge: [] };
  const days = (fc && fc.days) || [], out = [];
  const jctx = Object.assign({}, J, { oil: !!o.oil });
  days.forEach(d => {
    const date = d.date, dayF = J.day(fc, date, o), wins = {};
    let best = null;
    Object.keys(WINDOWS).forEach(name => {
      if (J.windows[name] === "no") return;
      const fs = dayF.concat(windowFindings(fc, date, name, jctx)), say = verdict(fs);
      wins[name] = { say, why: whyList(fs), findings: fs };
      if (!best || RANK[say] < RANK[wins[best].say]) best = name;
    });
    const all = best ? wins[best].findings : dayF, ch = coolHours(fc, date, 85);
    const why = whyList(all); if (J.heavy && ch.tooHotAfter && wins.morning && wins.morning.say !== "no") why.push("too hot after " + ch.tooHotAfter);
    const used = {}, rulesUsed = {}; all.forEach(f => { f.fields.forEach(x => { used[x] = 1; }); rulesUsed[f.rule] = 1; });
    const sayAll = best ? wins[best].say : verdict(dayF);
    Object.keys(wins).forEach(k => { delete wins[k].findings; });
    out.push({ date, day: weekday(date), dayWord: dayWord(fc, date), say: sayAll, best: sayAll === "no" || sayAll === CANT ? null : best,
      why, used: Object.keys(used), unknown: all.filter(f => f.say === "?").map(f => f.why), rules: Object.keys(rulesUsed), windows: wins });
  });
  const notes = ["Feels-like numbers are for shade: in full sun it can feel up to 15°F hotter (NWS)."];
  if (job === "spray") notes.push("Never spray open flowers: bees visit them.");
  if (job === "water") notes.push("New seeds and transplants: water every day until they take hold, if it doesn't rain (NC State).");
  if (job === "pull" || job === "hoe") notes.push("Pulling and hoeing want opposite weather: pull after rain, hoe when it is dry.");
  if ((job === "dig" || job === "pull") && !(o.soil === "clay" || o.soil === "loam" || o.soil === "sandy")) notes.push("Soil kind not set: clay and sandy soil dry out at different speeds.");
  const cant = {}; out.forEach(x => x.unknown.forEach(u => { cant[u] = 1; }));
  return { job, days: out, notes, rules: J.rules.concat(["heat-91", "thunder", "windows"]), cantJudge: Object.keys(cant) };
}

// ── ADAPTERS (pure) ──────────────────────────────────────────────────────────────────────────────────────────────────
// ISO-8601 span "2026-12-01T17:00:00+00:00/P2DT7H" → {start ms, hours}
function span(vt) {
  const parts = String(vt || "").split("/"), start = Date.parse(parts[0]);
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(parts[1] || "");
  if (!isFinite(start) || !m) return null;
  return { start, hours: (+(m[1] || 0)) * 24 + (+(m[2] || 0)) + Math.ceil((+(m[3] || 0)) / 60) };
}
const HOUR = 3600000;
function mphOf(s) { const n = String(s || "").match(/\d+(\.\d+)?/g); return n ? Math.max.apply(null, n.map(Number)) : null; }   // "5 to 10 mph" → 10 (the higher)
// one grid layer → {ms: value per hour}; amounts (QPF) are spread evenly over their span
function layer(L, conv, spread) {
  const out = {}; if (!L || !Array.isArray(L.values)) return out;
  L.values.forEach(v => { const s = span(v.validTime); if (!s || !s.hours) return;
    const val = v.value === null || v.value === undefined ? null : conv ? conv(v.value) : v.value;
    for (let i = 0; i < s.hours; i++) out[s.start + i * HOUR] = val === null ? null : spread ? val / s.hours : val; });
  return out;
}
function daysFromHours(hours, extraLow) {
  const by = {}; hours.forEach(h => { (by[dateOf(h.t)] = by[dateOf(h.t)] || []).push(h); });
  return Object.keys(by).sort().map(date => {
    const hs = by[date], hrs = hs.map(h => hourOf(h.t)), t = vals(hs, "tempF"), rp = vals(hs, "rainProb"), ri = hs.map(h => h.rainIn);
    const hasDay = [10, 11, 12, 13, 14, 15, 16, 17].every(x => hrs.indexOf(x) >= 0), hasMorn = [0, 1, 2, 3, 4, 5, 6, 7, 8].every(x => hrs.indexOf(x) >= 0);
    const d = { date, hours: hs.length };
    d.highF = hasDay && t.length === hs.length ? Math.max.apply(null, t) : null;
    d.lowF = extraLow && num(extraLow[date]) ? extraLow[date] : hasMorn && t.length === hs.length ? Math.min.apply(null, t.filter((x, i) => hourOf(hs[i].t) <= 9)) : null;
    d.rainIn = ri.every(num) ? r2(ri.reduce((s, x) => s + x, 0)) : null;
    d.rainProb = rp.length ? Math.max.apply(null, rp) : null;
    return d;
  });
}

// fromNWS(pointJson, hourlyJson, gridJson?) → fc. The hourly periods are the spine (their own clock and offset); the grid
// adds feels-like, cloud, rain amount and thunder by matching instants. Without the grid those fields are left unknown.
function fromNWS(point, hourly, grid) {
  const pp = (point && point.properties) || {}, geo = point && point.geometry && point.geometry.coordinates;
  const place = { lat: geo ? Math.round(geo[1] * 1e4) / 1e4 : null, lon: geo ? Math.round(geo[0] * 1e4) / 1e4 : null };
  const hp = (hourly && hourly.properties) || {}, periods = Array.isArray(hp.periods) ? hp.periods : [];
  const gp = (grid && grid.properties) || null;
  const G = gp ? {
    feels: layer(gp.apparentTemperature, c2f), sky: layer(gp.skyCover), qpf: layer(gp.quantitativePrecipitation, mm => mm / 25.4, true),
    thun: layer(gp.probabilityOfThunder), wx: layer(gp.weather, v => Array.isArray(v) && v.some(w => w && /thunder/.test(w.weather || "")) ? 1 : 0),
  } : null;
  const offs = [];   // instant → the local label, from each period's own offset (daylight saving handled by NWS)
  const hours = periods.map(p => {
    const t = String(p.startTime).slice(0, 13) + ":00", ms = Date.parse(p.startTime);
    offs.push({ ms, off: Date.parse(String(p.startTime).slice(0, 19) + "Z") - ms });
    const unit = p.temperatureUnit === "C" ? "C" : "F", h = { t };
    if (num(p.temperature)) h.tempF = unit === "C" ? r1(c2f(p.temperature)) : p.temperature;
    const pop = p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value; if (num(pop)) h.rainProb = pop;
    const rh = p.relativeHumidity && p.relativeHumidity.value; if (num(rh)) h.rh = rh;
    const w = mphOf(p.windSpeed); if (w !== null) h.windMph = w;
    const textThunder = /thunder/i.test(p.shortForecast || "");
    if (G) {
      if (num(G.feels[ms])) h.feelsF = r1(G.feels[ms]);
      if (num(G.sky[ms])) h.cloudPct = G.sky[ms];
      if (num(G.qpf[ms])) h.rainIn = Math.round(G.qpf[ms] * 1000) / 1000;
      if (num(G.thun[ms])) h.thunderProb = G.thun[ms];
      if (num(h.thunderProb) || num(G.wx[ms]) || textThunder) h.thunder = textThunder || G.wx[ms] === 1 || (num(h.thunderProb) && h.thunderProb >= 30);
    } else if (p.shortForecast) h.thunder = textThunder;   // NWS names thunderstorms in its short text when they are expected
    return h;
  });
  // the grid's nightly minimum (spans ~7 pm → 9 am local): kept as the low of the date its span ends on
  const lows = {};
  if (gp && gp.minTemperature && Array.isArray(gp.minTemperature.values) && offs.length) {
    const last = offs[offs.length - 1].off;
    gp.minTemperature.values.forEach(v => { const s = span(v.validTime); if (!s || !num(v.value)) return;
      const end = s.start + s.hours * HOUR - HOUR, o = offs.find(x => x.ms === end), off = o ? o.off : last;
      const iso = numDay(Math.floor((end + off) / 86400000)); lows[iso] = Math.round(c2f(v.value)); });
  }
  return { place, made: hp.generatedAt || hp.updateTime || null, source: "nws", hours, days: daysFromHours(hours, lows), past: [],
    tz: pp.timeZone || null };
}

// fromOpenMeteo(json, {today?}) → fc. "today" comes from json.current.time (fetchForecast asks for it) or opts.today;
// dates before it become `past`, the rest are forecast. Units are read from *_units and converted when they are metric.
function fromOpenMeteo(json, opts) {
  const o = opts || {}, H = (json && json.hourly) || {}, D = (json && json.daily) || {}, hu = (json && json.hourly_units) || {}, du = (json && json.daily_units) || {};
  const today = o.today || (json && json.current && json.current.time ? dateOf(json.current.time) : null);
  const tF = (u, x) => !num(x) ? null : /C/.test(u || "") ? r1(c2f(x)) : x;
  const toIn = (u, x) => !num(x) ? null : /mm/.test(u || "") ? x / 25.4 : /cm/.test(u || "") ? x / 2.54 : x;
  const mph = (u, x) => !num(x) ? null : /km/.test(u || "") ? r1(x / 1.609344) : /m\/s/.test(u || "") ? r1(x * 2.236936) : /kn/.test(u || "") ? r1(x * 1.150779) : x;
  const time = Array.isArray(H.time) ? H.time : [], hours = [], soilBy = {};
  const s6 = H.soil_temperature_6cm || [], s18 = H.soil_temperature_18cm || [];
  time.forEach((tt, i) => {
    const t = String(tt).slice(0, 13) + ":00";
    if (num(s6[i]) && num(s18[i])) { const f = tF(hu.soil_temperature_6cm, s6[i]) + (tF(hu.soil_temperature_18cm, s18[i]) - tF(hu.soil_temperature_6cm, s6[i])) * (10 - 6) / (18 - 6);
      (soilBy[dateOf(t)] = soilBy[dateOf(t)] || []).push(f); }
    if (today && dateOf(t) < today) return;
    const h = { t }, set = (k, v) => { if (v !== null && v !== undefined) h[k] = v; };
    set("tempF", tF(hu.temperature_2m, (H.temperature_2m || [])[i]));
    set("feelsF", tF(hu.apparent_temperature, (H.apparent_temperature || [])[i]));
    const pp = (H.precipitation_probability || [])[i]; if (num(pp)) h.rainProb = pp;
    const pr = toIn(hu.precipitation, (H.precipitation || [])[i]); if (pr !== null) h.rainIn = Math.round(pr * 1000) / 1000;
    set("windMph", mph(hu.wind_speed_10m, (H.wind_speed_10m || [])[i]));
    const cc = (H.cloud_cover || [])[i]; if (num(cc)) h.cloudPct = cc;
    const rh = (H.relative_humidity_2m || [])[i]; if (num(rh)) h.rh = rh;
    const wc = (H.weather_code || [])[i]; if (num(wc)) h.thunder = wc >= 95 && wc <= 99;
    hours.push(h);
  });
  const days = [], past = [];
  (Array.isArray(D.time) ? D.time : []).forEach((date, i) => {
    const rain = toIn(du.precipitation_sum, (D.precipitation_sum || [])[i]);
    if (today && date < today) { past.push({ date, rainIn: rain === null ? null : r2(rain) }); return; }
    const pr = (D.precipitation_probability_max || [])[i];
    days.push({ date, lowF: tF(du.temperature_2m_min, (D.temperature_2m_min || [])[i]), highF: tF(du.temperature_2m_max, (D.temperature_2m_max || [])[i]),
      rainIn: rain === null ? null : r2(rain), rainProb: num(pr) ? pr : null, hours: hours.filter(h => dateOf(h.t) === date).length });
  });
  // soil at 4 in (10 cm): read between the 6 cm and 18 cm model layers, the day's mean (min and max kept). Whole days only.
  const soil = Object.keys(soilBy).sort().filter(d => (!today || d >= today) && soilBy[d].length === 24)
    .map(d => ({ date: d, f4in: r1(avg(soilBy[d])), minF: r1(Math.min.apply(null, soilBy[d])), maxF: r1(Math.max.apply(null, soilBy[d])) }));
  const fc = { place: { lat: json && num(json.latitude) ? json.latitude : null, lon: json && num(json.longitude) ? json.longitude : null },
    made: json && json.current && json.current.time ? json.current.time : null, source: "open-meteo", hours, days, past, tz: (json && json.timezone) || null };
  if (soil.length) fc.soil = soil;
  return fc;
}

// combine(fc, extra) → fc with extra's past rain and soil filled in where fc has none (NWS + Open-Meteo), and — because NWS
// starts at the current hour — the hours of today that NWS no longer shows (this morning) taken from extra, each marked
// `from`, so "did it rain this morning?" has an answer. NWS hours are never overwritten; nothing else mixes.
function combine(fc, extra) {
  if (!fc) return extra || null; if (!extra) return fc;
  const out = Object.assign({}, fc); let mixed = false;
  if (!(fc.past && fc.past.length) && extra.past && extra.past.length) { out.past = extra.past.slice(); mixed = true; }
  if (!(fc.soil && fc.soil.length) && extra.soil && extra.soil.length) { out.soil = extra.soil.slice(); mixed = true; }
  const first = fc.hours && fc.hours[0];
  if (first && extra.hours) {
    const early = extra.hours.filter(h => dateOf(h.t) === dateOf(first.t) && h.t < first.t).map(h => Object.assign({}, h, { from: extra.source }));
    if (early.length) {
      out.hours = early.concat(fc.hours);
      const d0 = daysFromHours(out.hours.filter(h => dateOf(h.t) === dateOf(first.t)))[0], old0 = fc.days && fc.days[0];
      if (old0 && old0.date === d0.date && num(old0.lowF) && !num(d0.lowF)) d0.lowF = old0.lowF;
      out.days = [d0].concat((fc.days || []).filter(d => d.date !== d0.date));
      mixed = true;
    }
  }
  if (mixed) out.source = fc.source + "+" + extra.source;
  return out;
}

// the Open-Meteo request (pure; fetchForecast uses it, the test reads it)
function omUrl(lat, lon, days) {
  const d = Math.max(1, Math.min(16, num(days) ? Math.round(days) : 7));
  return "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m" +
    "&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,weather_code,cloud_cover,wind_speed_10m,soil_temperature_6cm,soil_temperature_18cm" +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max" +
    "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&past_days=7&forecast_days=" + d;
}

// ── fetchForecast(lat, lon, opts) → Promise<{ok, fc, errors, asked}> — THE ONE IMPURE FUNCTION. Nothing calls it yet.
// opts: fetch (injected; defaults to the global one) · openMeteo (true to also ask Open-Meteo; default OPEN_METEO_OK=false) ·
//   point (a saved /points answer, to skip that call — NWS says grid ids can change, so refresh it now and then) ·
//   browser (true = leave the User-Agent to the browser: Chrome does not let a page set it, and an extra header would add a
//   CORS preflight; default: true when a window exists) · days (Open-Meteo forecast days, 1–16, default 7).
// One try per call: no retry loop, no timers, nothing stored. A failure comes back as plain words in `errors`.
function fetchForecast(lat, lon, opts) {
  const o = opts || {}, f = o.fetch || (typeof fetch === "function" ? fetch : null), asked = [], errors = [];
  if (!f) return Promise.resolve({ ok: false, fc: null, errors: ["no way to reach the internet here"], asked });
  if (!num(lat) || !num(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return Promise.resolve({ ok: false, fc: null, errors: ["no garden location saved"], asked });
  const la = Math.round(lat * 1e4) / 1e4, lo = Math.round(lon * 1e4) / 1e4;   // NWS redirects points with more than 4 decimals
  const browser = o.browser != null ? !!o.browser : typeof window !== "undefined";
  const headers = { Accept: "application/geo+json" };
  if (!browser) headers["User-Agent"] = NWS_USER_AGENT + (NWS_CONTACT ? " (" + NWS_CONTACT + ")" : "");
  const get = (u, h) => { asked.push(u); return f(u, h ? { headers: h } : {}).then(r => { if (!r || !r.ok) throw new Error("the weather service answered " + (r ? r.status : "nothing")); return r.json(); }); };
  const NWS = "https://api.weather.gov/";
  const pointP = o.point ? Promise.resolve(o.point) : get(NWS + "points/" + la + "," + lo, headers);
  const nwsP = pointP.then(pt => {
    const p = (pt && pt.properties) || {};
    if (!(typeof p.forecastHourly === "string" && p.forecastHourly.indexOf(NWS) === 0)) throw new Error("the National Weather Service has no forecast for this place (it covers the US only)");
    const gridU = typeof p.forecastGridData === "string" && p.forecastGridData.indexOf(NWS) === 0 ? p.forecastGridData : null;
    return Promise.all([get(p.forecastHourly, headers), gridU ? get(gridU, headers).catch(e => { errors.push("NWS details: " + e.message); return null; }) : null])
      .then(([hj, gj]) => fromNWS(pt, hj, gj));
  }).catch(e => { errors.push("NWS: " + e.message); return null; });
  const useOM = o.openMeteo != null ? !!o.openMeteo : OPEN_METEO_OK;
  const omP = useOM ? get(omUrl(la, lo, o.days)).then(j => fromOpenMeteo(j)).catch(e => { errors.push("Open-Meteo: " + e.message); return null; }) : Promise.resolve(null);
  return Promise.all([nwsP, omP]).then(([n, m]) => { const fc = n ? combine(n, m) : m; return { ok: !!fc, fc, errors, asked }; });
}

const API = {
  SOURCES, RULES, JOBS, WINDOWS, OPEN_METEO_OK, NWS_USER_AGENT, NWS_CONTACT, CREDIT, CANT, SAYS,
  fromNWS, fromOpenMeteo, combine, omUrl, fetchForecast,
  heat, coolHours, frostTonight, bestDays, soilOk, workable, rainSoon, dryDaysSince, rules,
  _internal: { dayNum, numDay, addDays, addHours, weekday, dayWord, nightLow, lastRain, dayRain, verdict, span, mphOf, feelsOf, soilNeed, frostClass, soilOn }
};
if (typeof window !== "undefined") window.HA_GARDEN_WX = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENWX_END
