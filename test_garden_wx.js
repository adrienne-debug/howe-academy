// 🌱 GARDENWX — the checker for the Garden weather rules (PLAN_garden_2026-12-01.md §4.9; her words 2026-12-01: "look at
// the weather and say this would be a good day or a cooler day to be outside to pull weeds or to do different things").
// gardenwx.js is pure functions + rule tables + ONE fetch function; nothing in the app loads it yet, so this checks it alone:
//   · the two adapters reproduce the saved sample answers (test_fixtures/garden_wx_*.json: NWS and Open-Meteo for Raleigh city
//     centre, fetched once 2026-12-01; the NWS files keep only the fields the adapter reads, values untouched);
//   · built forecasts: a July heat week, a rainy spell then dry days, a clear calm April night at 34°F, a January hard freeze,
//     and forecasts with fields missing;
//   · pulling and hoeing want opposite weather; no job is "good" in thunder or at a feels-like of 91°F+; sowing reads each
//     crop's own soil minimum from the pack; frost picks out tomato but not kale at 34°F with the right sureness; a greenhouse
//     tomato goes through HA_GARDEN_GH.insideLow; missing data gives "can't tell", never a verdict;
//   · every rule has a src in SOURCES and an honest sure ("read" only from an opened source);
//   · fetchForecast uses only the injected fetch, asks exactly the expected URLs, sends no personal detail, asks Open-Meteo
//     nothing unless turned on, never retries;
//   · purity (no database, timers, page, storage or clock) and not wired into index.html or sw.js.
//   run: node test_garden_wx.js
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenwx.js");
const RAW = fs.readFileSync(FILE, "utf8");
let W = {}; try { W = require(FILE); } catch (e) { console.log("  (gardenwx.js did not load: " + e.message + ")"); }
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const G = require(path.join(__dirname, "gardengh.js"));
const PACK0 = JSON.stringify(P.crops);
const FX = f => JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "garden_wx_" + f + ".json"), "utf8"));
const tomato = P.byId("tomato"), kale = P.byId("kale"), lettuce = P.byId("lettuce-leaf"), basil = P.byId("basil");
const T = (f, ...a) => { try { return f(...a); } catch (e) { return { threw: e.message }; } };
const fn = n => typeof W[n] === "function";
const L = f => { try { return f(); } catch (e) { return false; } };   // a check that throws (a missing function) counts as failed, not a crash
const CANT = "can't tell";

// ── a forecast builder: hourly values from a function of (dayIndex, hour); days summed from the hours ──────────────────
function addDays(date, k) { const d = new Date(date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
function build(o) {
  const hours = [];
  for (let i = 0; i < o.n; i++) { const date = addDays(o.start, i);
    for (let h = 0; h < 24; h++) { const v = o.hour(i, h, date); hours.push(Object.assign({ t: date + "T" + String(h).padStart(2, "0") + ":00" }, v)); } }
  const days = [];
  for (let i = 0; i < o.n; i++) { const date = addDays(o.start, i), hs = hours.filter(x => x.t.slice(0, 10) === date);
    const t = hs.map(x => x.tempF).filter(x => typeof x === "number");
    days.push({ date, lowF: t.length ? Math.min(...t) : null, highF: t.length ? Math.max(...t) : null,
      rainIn: hs.every(x => typeof x.rainIn === "number") ? Math.round(hs.reduce((s, x) => s + x.rainIn, 0) * 100) / 100 : null,
      rainProb: Math.max(0, ...hs.map(x => x.rainProb || 0)), hours: 24 }); }
  const fc = { place: { lat: 35.78, lon: -78.64 }, made: o.start + "T05:00", source: "test", hours, days, past: o.past || [] };
  if (o.soil) fc.soil = days.map((d, i) => ({ date: d.date, f4in: typeof o.soil === "function" ? o.soil(i) : o.soil }));
  return fc;
}
const curve = (lo, hi, h) => lo + (hi - lo) * Math.max(0, Math.sin(Math.PI * (h - 6) / 18));   // low at 6 am, high about 3 pm
const dry = { rainIn: 0, rainProb: 5, thunder: false };

// A · July heat week (Mon 2026-07-13). Soaking rain the day before. Day 2 has thunder morning and evening; day 4 is so hot
// the morning already feels 91°F+ by 6 am.
const JULY = build({ start: "2026-07-13", n: 7, past: [6, 7, 8, 9, 10, 11, 12].map(d => ({ date: "2026-07-" + String(d).padStart(2, "0"), rainIn: d === 12 ? 0.8 : 0 })),
  hour: (i, h) => {
    const lo = i === 4 ? 88 : 66, hi = i === 4 ? 104 : 94, t = Math.round(curve(lo, hi, h)), feels = t >= 80 ? t + 4 : t;
    const thunder = i === 2 && ((h >= 6 && h < 10) || (h >= 17 && h < 21));
    return Object.assign({}, dry, { tempF: t, feelsF: feels, windMph: 6, cloudPct: 20, rh: 60, thunder, rainProb: thunder ? 50 : 5 });
  } });
// B · a rainy spell, then dry, sunny, breezy days (Mon 2026-05-04): 1.1 in on Fri, 0.8 in on Sun, then nothing.
const SPELL = build({ start: "2026-05-04", n: 7, past: [{ date: "2026-04-30", rainIn: 0.4 }, { date: "2026-05-01", rainIn: 1.1 }, { date: "2026-05-02", rainIn: 0 }, { date: "2026-05-03", rainIn: 0.8 }],
  hour: (i, h) => Object.assign({}, dry, { tempF: Math.round(curve(50, 72, h)), feelsF: Math.round(curve(50, 72, h)), windMph: 9, cloudPct: 10, rh: 50 }), soil: 58 });
// C · a clear, calm April night at 34°F (Tue 2026-04-14 → Wed morning)
const APRIL = build({ start: "2026-04-14", n: 3,
  hour: (i, h) => { const night = (i === 0 && h >= 18) || (i === 1 && h <= 9);
    const t = i === 1 && h === 6 ? 34 : night ? 38 : Math.round(curve(40, 66, h));
    return Object.assign({}, dry, { tempF: t, feelsF: t, windMph: night ? 2 : 6, cloudPct: night ? 5 : 20, rh: 70 }); } });
// D · a January hard freeze (Mon 2026-01-19): lows 15°F, a day that stays at 28°F
const JAN = build({ start: "2026-01-19", n: 4,
  hour: (i, h) => { const t = i === 0 ? Math.round(curve(15, 28, h)) : Math.round(curve(15, 34, h)); return Object.assign({}, dry, { tempF: t, feelsF: t, windMph: 3, cloudPct: 0, rh: 50 }); } });

// ── 1 · adapters reproduce the sample answers
console.log("── 1 · adapters (fixtures: NWS + Open-Meteo, Raleigh city centre) ──");
const pt = FX("nws_points"), hj = FX("nws_hourly"), gj = FX("nws_grid"), om = FX("openmeteo");
const N = fn("fromNWS") ? T(W.fromNWS, pt, hj, gj) : null, NH = fn("fromNWS") ? T(W.fromNWS, pt, hj) : null;
const per = hj.properties.periods;
ok("fromNWS: one hour per NWS hourly period (" + per.length + "), on the place's own clock", N && N.hours && N.hours.length === per.length && N.hours[0].t === per[0].startTime.slice(0, 13) + ":00", N && N.hours && N.hours[0]);
ok("…each hour's °F, chance of rain and humidity are the period's own", N && N.hours && per.every((p, i) => N.hours[i].tempF === p.temperature && N.hours[i].rainProb === p.probabilityOfPrecipitation.value && N.hours[i].rh === p.relativeHumidity.value));
ok("…wind \"5 to 10 mph\" style text read as mph (every period)", N && N.hours && per.every((p, i) => N.hours[i].windMph === Math.max(...p.windSpeed.match(/\d+/g).map(Number))));
const c2f = c => c * 9 / 5 + 32;
const minV = gj.properties.minTemperature.values;
ok("…the grid's nightly minimum becomes the low of the morning it ends on (" + minV[0].validTime + " → 2026-12-02: " + Math.round(c2f(minV[0].value)) + "°F)",
  N && N.days && N.days.find(d => d.date === "2026-12-02").lowF === Math.round(c2f(minV[0].value)) && N.days.find(d => d.date === "2026-12-03").lowF === Math.round(c2f(minV[1].value)), N && N.days);
const at = (fc, t) => fc && fc.hours && fc.hours.find(h => h.t === t);
const h18 = at(N, "2026-12-04T18:00"), p18 = per.find(p => p.startTime.slice(0, 13) === "2026-12-04T18");
ok("…\"" + p18.shortForecast + "\" (NWS's own words) marks thunder that hour", h18 && h18.thunder === true, h18);
ok("…feels-like and cloud come from the grid (°C → °F): first hour " + Math.round(c2f(gj.properties.apparentTemperature.values.find(v => Date.parse(v.validTime.split("/")[0]) <= Date.parse(per[0].startTime) && Date.parse(per[0].startTime) < Date.parse(v.validTime.split("/")[0]) + 3600000 * 1).value)) + "°F",
  N && N.hours[0] && typeof N.hours[0].feelsF === "number" && typeof N.hours[0].cloudPct === "number");
const lastQ = gj.properties.quantitativePrecipitation.values.slice(-1)[0], qEnd = Date.parse(lastQ.validTime.split("/")[0]) + 6 * 3600000;
ok("…rain amounts stop where NWS's stop (" + new Date(qEnd).toISOString().slice(0, 13) + "Z): later hours have none, not zero", N && N.hours.filter(h => Date.parse(h.t + ":00-05:00") >= qEnd).every(h => h.rainIn === undefined) && N.hours.some(h => typeof h.rainIn === "number"));
ok("…a 6-hour rain amount is spread over its hours and sums back (" + gj.properties.quantitativePrecipitation.values.filter(v => v.value > 0).map(v => v.value + " mm").join(", ") + ")",
  N && Math.abs(N.hours.filter(h => h.rainIn).reduce((s, h) => s + h.rainIn, 0) - gj.properties.quantitativePrecipitation.values.reduce((s, v) => s + v.value, 0) / 25.4) < 0.01);
ok("…NWS gives no past rain and no soil temperature: past is [], soil absent", N && Array.isArray(N.past) && N.past.length === 0 && N.soil === undefined);
ok("…without the grid: feels-like, cloud and rain amount are left unknown (not zero); thunder from NWS's words", NH && NH.hours.every(h => h.feelsF === undefined && h.cloudPct === undefined && h.rainIn === undefined) && NH.hours.find(h => h.t === "2026-12-04T18:00").thunder === true);
ok("…the first day (it starts at 8 pm) has no high, no low and says how many hours it has", N && N.days[0].hours === 4 && N.days[0].highF === null && N.days[0].lowF === null, N && N.days[0]);
ok("…place from the points answer, made from the hourly answer", N && N.place.lat === 35.7796 && N.place.lon === -78.6382 && N.made === hj.properties.generatedAt && N.source === "nws");

const O = fn("fromOpenMeteo") ? T(W.fromOpenMeteo, om) : null;
const today = om.current.time.slice(0, 10), iT = om.daily.time.indexOf(today);
ok("fromOpenMeteo: today (" + today + ") from current.time; the " + iT + " days before it become past rain", O && O.past && O.past.length === iT && O.past.every((p, i) => p.date === om.daily.time[i] && Math.abs(p.rainIn - om.daily.precipitation_sum[i]) < 0.006), O && O.past);
ok("…forecast days keep Open-Meteo's own lows and highs (" + om.daily.temperature_2m_min.slice(iT).join(", ") + ")", O && O.days && O.days.length === om.daily.time.length - iT && O.days.every((d, k) => d.lowF === om.daily.temperature_2m_min[iT + k] && d.highF === om.daily.temperature_2m_max[iT + k]));
const oi = om.hourly.time.indexOf(today + "T00:00");
ok("…hours start at today's midnight and carry feels-like, rain, wind, cloud, humidity as given", O && O.hours && O.hours.length === om.hourly.time.length - oi && O.hours.every((h, k) => h.feelsF === om.hourly.apparent_temperature[oi + k] && h.rainIn === om.hourly.precipitation[oi + k] && h.windMph === om.hourly.wind_speed_10m[oi + k]));
ok("…weather codes 95–99 = thunder, others not", O && O.hours.every((h, k) => h.thunder === (om.hourly.weather_code[oi + k] >= 95 && om.hourly.weather_code[oi + k] <= 99)));
const s6 = om.hourly.soil_temperature_6cm.slice(oi, oi + 24), s18 = om.hourly.soil_temperature_18cm.slice(oi, oi + 24);
const want4 = Math.round(s6.reduce((s, x, i) => s + x + (s18[i] - x) / 3, 0) / 24 * 10) / 10;
ok("…soil at 4 in: read between the 6 cm and 18 cm layers, the day's mean (today " + want4 + "°F)", O && O.soil && O.soil[0].date === today && O.soil[0].f4in === want4, O && O.soil && O.soil[0]);
const OT = fn("fromOpenMeteo") ? T(W.fromOpenMeteo, Object.assign({}, om, { current: undefined }), { today: "2026-11-28" }) : null;
ok("…opts.today stands in when the answer has no current time", OT && OT.past && OT.past.length === 4 && OT.days[0].date === "2026-11-28");
const OC = fn("fromOpenMeteo") ? T(W.fromOpenMeteo, { latitude: 1, longitude: 2, current: { time: "2026-01-01T09:00" }, hourly_units: { temperature_2m: "°C", precipitation: "mm", wind_speed_10m: "km/h" },
  hourly: { time: ["2026-01-01T09:00"], temperature_2m: [10], precipitation: [25.4], wind_speed_10m: [16.09344] }, daily: { time: [] } }) : null;
ok("…metric answers are converted (10°C → 50°F, 25.4 mm → 1 in, 16.09 km/h → 10 mph)", OC && OC.hours[0].tempF === 50 && OC.hours[0].rainIn === 1 && OC.hours[0].windMph === 10, OC && OC.hours);
const CB = fn("combine") ? T(W.combine, N, O) : null;
ok("combine(NWS, Open-Meteo): past rain and soil from Open-Meteo; NWS hours never overwritten; this morning's hours added and marked", CB && CB.past.length === iT && CB.soil && CB.source === "nws+open-meteo" &&
  N.hours.every(h => at(CB, h.t) === h) && CB.hours.filter(h => h.from === "open-meteo").length === 20 && CB.days[0].hours === 24, CB && CB.days && CB.days[0]);
ok("…and with nothing to add it returns the NWS forecast as it was", fn("combine") && W.combine(N, null) === N);

// ── 2 · heat and cool hours
console.log("── 2 · heat bands and cool hours ──");
const band = f => fn("heat") ? W.heat(f).band : null;
ok("heat(): NWS bands — 79 none · 80 caution · 90 extreme caution · 103 danger · 125 extreme danger", band(79) === "none" && band(80) === "caution" && band(89) === "caution" && band(90) === "extreme-caution" && band(103) === "danger" && band(125) === "extreme-danger");
ok("…full sun is a note (up to 15°F), never added to the number", fn("heat") && /15°F/.test(W.heat(95).note) && W.heat(95).feelsF === 95 && W.heat(95).band === "extreme-caution");
ok("…no feels-like → can't tell", fn("heat") && W.heat(null).band === CANT && W.heat(undefined).band === CANT);
const ch = fn("coolHours") ? T(W.coolHours, JULY, "2026-07-13") : null;
const want = JULY.hours.filter(h => h.t.startsWith("2026-07-13") && +h.t.slice(11, 13) >= 5 && +h.t.slice(11, 13) <= 21 && h.feelsF < 85).map(h => h.t);
ok("coolHours(July Monday, 85): exactly the hours feeling under 85°F (" + want.map(t => t.slice(11, 13)).join(",") + ")", ch && JSON.stringify(ch.hours) === JSON.stringify(want), ch);
ok("…and says when it gets too hot (\"too hot after 10 am\")", ch && ch.tooHotAfter === "10 am" && /too hot after 10 am/.test(ch.why), ch && ch.why);
ok("…a lower limit (80) gives fewer hours", fn("coolHours") && W.coolHours(JULY, "2026-07-13", 80).hours.length < want.length);

// ── 3 · the jobs: pull vs hoe, heat, thunder
console.log("── 3 · pull vs hoe, heat, thunder ──");
const BD = (fc, job, o) => fn("bestDays") ? T(W.bestDays, fc, job, o) : null;
const dayOf = (b, date) => b && b.days && b.days.find(d => d.date === date);
const pS = BD(SPELL, "pull"), hS = BD(SPELL, "hoe");
ok("pull is GOOD the day after a soaking rain (Mon, after 0.8 in Sunday) and says why in plain words", dayOf(pS, "2026-05-04") && dayOf(pS, "2026-05-04").say === "good" && /soft soil: it rained yesterday/.test(dayOf(pS, "2026-05-04").why.join(" ")), dayOf(pS, "2026-05-04"));
ok("…hoe is NOT good that day (rain yesterday: cut weeds root again)", dayOf(hS, "2026-05-04") && dayOf(hS, "2026-05-04").say === "no" && /root again/.test(dayOf(hS, "2026-05-04").why.join(" ")), dayOf(hS, "2026-05-04"));
ok("on a dry, sunny, breezy day with no rain ahead (Thu) hoe is GOOD", dayOf(hS, "2026-05-07") && dayOf(hS, "2026-05-07").say === "good", dayOf(hS, "2026-05-07"));
ok("…and pull is not good that day (dry soil: water the bed first)", dayOf(pS, "2026-05-07") && dayOf(pS, "2026-05-07").say === "ok" && /water the bed/.test(dayOf(pS, "2026-05-07").why.join(" ")), dayOf(pS, "2026-05-07"));
ok("pull and hoe are two jobs, never one (JOBS has both, separately)", W.JOBS && W.JOBS.pull && W.JOBS.hoe && W.JOBS.pull !== W.JOBS.hoe && !W.JOBS["pull-hoe"] && !W.JOBS.weed);
const SPELLR = build({ start: "2026-05-04", n: 4, past: [{ date: "2026-05-03", rainIn: 0 }, { date: "2026-05-02", rainIn: 0 }],
  hour: (i, h) => Object.assign({}, dry, { tempF: 70, feelsF: 70, windMph: 9, cloudPct: 10, rh: 50, rainIn: i === 2 && h === 14 ? 0.3 : 0, rainProb: i === 2 ? 70 : 5 }) });
ok("hoe is not good when rain is coming within 2 days (\"rain coming Wednesday\")", L(() => { const b = BD(SPELLR, "hoe"), d = dayOf(b, "2026-05-05"); return d && d.say === "no" && /rain coming Wednesday/.test(d.why.join(" ")); }), dayOf(BD(SPELLR, "hoe"), "2026-05-05"));
const JOBNAMES = ["pull", "hoe", "dig", "sow", "plantout", "water", "feed", "spray", "pick", "prune", "mulch"];
ok("all eleven jobs exist", JOBNAMES.every(j => W.JOBS && W.JOBS[j]), W.JOBS && Object.keys(W.JOBS));
const opts = { crop: tomato, soil: "loam" };
const julyAll = JOBNAMES.map(j => [j, BD(JULY, j, opts)]);
const goodIn = (b, date) => { const d = dayOf(b, date); if (!d) return null; return d.say === "good" ? d.best : Object.keys(d.windows).filter(w => d.windows[w].say === "good"); };
ok("no job is good during thunder: July Wednesday, thunder morning and evening → no window good, every job", julyAll.every(([j, b]) => { const d = dayOf(b, "2026-07-15"); return d && d.say !== "good" && Object.keys(d.windows).every(w => d.windows[w].say !== "good"); }),
  julyAll.map(([j, b]) => [j, dayOf(b, "2026-07-15") && dayOf(b, "2026-07-15").say]));
ok("…and it says to stay in until 30 minutes after the last thunder", /30 minutes after the last thunder/.test(JSON.stringify(dayOf(julyAll[0][1], "2026-07-15"))));
ok("no job is good at a feels-like of 91°F or more: July Friday (91°F+ before 6 am) → no window good, every job", julyAll.every(([j, b]) => { const d = dayOf(b, "2026-07-17"); return d && Object.keys(d.windows).every(w => d.windows[w].say !== "good"); }),
  julyAll.map(([j, b]) => [j, dayOf(b, "2026-07-17") && dayOf(b, "2026-07-17").windows]));
const winHrs = { morning: [6, 10], evening: [17, 21] };
ok("…checked hour by hour across the whole July week: any window holding an hour at 91°F+ is never good, for any job", julyAll.every(([j, b]) => b && b.days && b.days.length && b.days.every(d => Object.keys(d.windows).every(w => {
  const hot = JULY.hours.some(h => h.t.startsWith(d.date) && +h.t.slice(11, 13) >= winHrs[w][0] && +h.t.slice(11, 13) < winHrs[w][1] && h.feelsF >= 91);
  return !hot || d.windows[w].say !== "good"; }))));
const pJ = BD(JULY, "pull");
ok("hot July Monday, pull: good in the cool morning (soft soil after Sunday's 0.8 in), \"too hot after 10 am\"", dayOf(pJ, "2026-07-13") && dayOf(pJ, "2026-07-13").say === "good" && dayOf(pJ, "2026-07-13").best === "morning" && dayOf(pJ, "2026-07-13").why.indexOf("too hot after 10 am") >= 0, dayOf(pJ, "2026-07-13"));
ok("…its evening is no (feels 91°F+ at 5 pm)", dayOf(pJ, "2026-07-13") && dayOf(pJ, "2026-07-13").windows.evening.say === "no" && /too hot: feels like/.test(dayOf(pJ, "2026-07-13").windows.evening.why.join(" ")));
ok("every day says which fields it used and which rules", pJ && pJ.days.every(d => Array.isArray(d.used) && d.used.length && Array.isArray(d.rules) && d.rules.every(r => W.RULES.some(x => x.id === r))));

// ── 4 · sow, dig, water, feed, spray, the rest
console.log("── 4 · sow (each crop's own soil minimum), dig, water and the rest ──");
const germCrops = P.crops.filter(c => c.more && c.more.germ && c.more.germ.v && typeof c.more.germ.v.min === "number");
ok("soilOk uses each crop's own pack minimum (" + germCrops.length + " crops with more.germ)", fn("soilOk") && germCrops.every(c => W.soilOk(c, 70).minF === c.more.germ.v.min && W.soilOk(c, 70).src === c.more.germ.src && W.soilOk(c, 70).sure === c.more.germ.sure));
ok("…below a crop's minimum → no; at or above → not no (every germ crop, at min−1 and min)", fn("soilOk") && germCrops.every(c => W.soilOk(c, c.more.germ.v.min - 1).say === "no" && W.soilOk(c, c.more.germ.v.min).say !== "no"));
const peanut = P.byId("peanut");
ok("…crops with only more.soil (peanut, 60–65°F) use that", fn("soilOk") && W.soilOk(peanut, 59).say === "no" && W.soilOk(peanut, 62).say === "ok" && W.soilOk(peanut, 70).say === "good" && W.soilOk(peanut, 62).minF === 60);
ok("…no soil number in the pack → can't tell; no soil reading → can't tell, naming the minimum", fn("soilOk") && W.soilOk(P.byId("arugula"), 60).say === CANT && W.soilOk(tomato, null).say === CANT && /50°F/.test(W.soilOk(tomato, null).why));
const sowAt55 = c => dayOf(BD(SPELL, "sow", { crop: c }), "2026-05-07");
ok("sow at 55°F soil: spinach (35°F) not no · tomato (50°F) not no · pepper (60°F) no · cucumber (60°F) no", sowAt55(P.byId("spinach")) && sowAt55(P.byId("spinach")).say !== "no" && sowAt55(tomato).say !== "no" && sowAt55(P.byId("pepper")).say === "no" && sowAt55(P.byId("cucumber")).say === "no",
  ["spinach", "tomato", "pepper", "cucumber"].map(id => [id, sowAt55(P.byId(id)) && sowAt55(P.byId(id)).say]));
const SPELL58 = Object.assign({}, SPELL, { soil: SPELL.soil.map(s => Object.assign({}, s, { f4in: 55 })) });
const sowP = dayOf(BD(SPELL58, "sow", { crop: P.byId("pepper") }), "2026-05-07");
ok("…and the reason names the soil and the crop's own minimum (\"soil too cold: 55°F (peppers: at least 60°F)\")", sowP && sowP.say === "no" && /soil too cold: 55°F \(peppers: at least 60°F\)/.test(sowP.why.join(" ")), sowP);
ok("…no crop → can't tell (\"pick a crop\")", L(() => { const d = dayOf(BD(SPELL, "sow"), "2026-05-07"); return d && d.say === CANT && /pick a crop/.test(d.why.join(" ")); }));
const STORM = build({ start: "2026-05-04", n: 4, past: [{ date: "2026-05-03", rainIn: 0 }], soil: 65,
  hour: (i, h) => Object.assign({}, dry, { tempF: 70, feelsF: 70, windMph: 6, cloudPct: 40, rh: 60, rainIn: i === 2 && h >= 12 && h < 18 ? 0.25 : 0, rainProb: i === 2 ? 90 : 5 }) });
ok("sow: heavy rain coming (1.5 in Wednesday) → no, it can wash seed out", L(() => { const d = dayOf(BD(STORM, "sow", { crop: P.byId("snap-bean-bush") }), "2026-05-04"); return d && d.say === "no" && /wash seed out/.test(d.why.join(" ")); }), dayOf(BD(STORM, "sow", { crop: P.byId("snap-bean-bush") }), "2026-05-04"));
ok("feed: \"rain coming Wednesday: wait to feed\" before 1.5 in", L(() => { const d = dayOf(BD(STORM, "feed"), "2026-05-05"); return d && d.say === "no" && /rain coming Wednesday: wait to feed/.test(d.why.join(" ")); }), dayOf(BD(STORM, "feed"), "2026-05-05"));
const wkS = fn("workable") ? [W.workable(SPELL, "clay", "2026-05-04"), W.workable(SPELL, "clay", "2026-05-07"), W.workable(SPELL, "clay", "2026-05-08"), W.workable(SPELL, "sandy", "2026-05-05"), W.workable(SPELL, undefined, "2026-05-06")] : [];
ok("workable / dig, clay: Mon no (0.8 in yesterday) · Thu ok (5 dry days since 1.1 in) · Fri good (6… 7 dry days)", wkS.length && wkS[0].say === "no" && wkS[1].say === "ok" && wkS[1].dryDays === 5 && W.workable(SPELL, "clay", "2026-05-09").say === "good", wkS.map(w => [w.date, w.say, w.dryDays, w.why]));
ok("…sandy soil is good after 3 dry days (Tue); unknown soil in between says so (can't tell, \"set your soil kind\")", wkS.length && wkS[3].say === "good" && wkS[4].say === CANT && /set your soil kind/.test(wkS[4].why) && wkS[4].soilKind === "unknown", wkS.slice(3));
ok("dig in January: a day that stays at 28°F → no (ground may be frozen)", L(() => { const d = dayOf(BD(JAN, "dig", { soil: "clay" }), "2026-01-19"); return d && d.say === "no" && /frozen/.test(d.why.join(" ")); }));
const DRYWK = build({ start: "2026-07-13", n: 2, past: [6, 7, 8, 9, 10, 11, 12].map(d => ({ date: "2026-07-" + String(d).padStart(2, "0"), rainIn: d === 12 ? 0.3 : 0 })),
  hour: () => Object.assign({}, dry, { tempF: 75, feelsF: 75, windMph: 5, cloudPct: 20, rh: 60 }) });
ok("water: after 0.8 in yesterday → no (\"skip watering\"); July Thursday with 0.8 in this week → no (\"enough for now\"); a week with 0.3 in → good, water about 0.7 in", L(() => {
  const a = dayOf(BD(SPELL, "water"), "2026-05-04"), b = dayOf(BD(JULY, "water"), "2026-07-16"), c = dayOf(BD(DRYWK, "water"), "2026-07-13");
  return a && a.say === "no" && /skip watering/.test(a.why.join(" ")) && b && b.say === "no" && /had 0.8 in of rain this week: enough for now/.test(b.why.join(" ")) &&
    c && c.say === "good" && c.best === "morning" && /water about 0.7 in/.test(c.why.join(" ")); }), [dayOf(BD(SPELL, "water"), "2026-05-04"), dayOf(BD(JULY, "water"), "2026-07-16"), dayOf(BD(DRYWK, "water"), "2026-07-13")]);
ok("spray: dusk is the good window; morning only ok", L(() => { const d = dayOf(BD(SPELL, "spray"), "2026-05-06"); return d && d.best === "evening" && d.windows.evening.say === "good" && d.windows.morning.say === "ok"; }), dayOf(BD(SPELL, "spray"), "2026-05-06"));
ok("prune before a hard freeze below 20°F → no (January)", L(() => { const d = dayOf(BD(JAN, "prune"), "2026-01-19"); return d && d.say === "no" && /hard freeze/.test(d.why.join(" ")); }));
ok("plant out tomatoes before a 34°F night → no (\"wait to plant tomatoes out\")", L(() => { const d = dayOf(BD(APRIL, "plantout", { crop: tomato }), "2026-04-14"); return d && d.say === "no" && /wait to plant tomatoes out/.test(d.why.join(" ")); }));
ok("pick beans on a wet day → no (\"wet … plants spread disease\")", L(() => { const d = dayOf(BD(SPELLR, "pick", { crop: P.byId("snap-bean-bush") }), "2026-05-06"); return d && d.say === "no" && /spread disease/.test(d.why.join(" ")); }));
ok("an unknown job → no days, says so", L(() => { const b = BD(SPELL, "juggle"); return b && b.days.length === 0 && /no such job/.test(b.notes[0]); }));

// ── 5 · frost
console.log("── 5 · frost tonight ──");
const FR = fn("frostTonight") ? T(W.frostTonight, APRIL, [tomato, lettuce, kale, { crop: tomato, gh: true }], { gh: "unheated" }, { gh: G }) : null;
const n0 = FR && FR[0], cr = id => n0 && n0.crops.filter(c => c.id === id);
ok("34°F clear, calm April night: low 34°F, clear and still, the 3–4°F drop shown as a range (30–31°F), marked a guess", n0 && n0.lowF === 34 && n0.clearCalm === true && JSON.stringify(n0.rangeF) === "[30,31]" && n0.rangeSure === "guess" && /30–31°F/.test(n0.why), n0);
ok("…tomato: cover (tender at 36°F: the plan's own rule → sure guess)", cr("tomato") && cr("tomato")[0].say === "cover" && cr("tomato")[0].sure === "guess" && cr("tomato")[0].src === "PLAN", cr("tomato"));
ok("…kale: not covered (hardy, below 25°F: NC State → sure read)", cr("kale") && cr("kale")[0].say === "ok" && cr("kale")[0].sure === "read" && cr("kale")[0].src === "NCSMAD", cr("kale"));
ok("…lettuce: not covered (semi-hardy, below 30°F: NC State → read); the range 30–31 does not reach it", cr("lettuce-leaf") && cr("lettuce-leaf")[0].say === "ok" && cr("lettuce-leaf")[0].sure === "read", cr("lettuce-leaf"));
const ghExp = G.insideLow(34, { gh: "unheated" }, "clear"), ghOk = G.okTonight(tomato, ghExp.f, {});
ok("…a greenhouse tomato uses HA_GARDEN_GH.insideLow (" + ghExp.f + "°F inside) and okTonight (" + ghOk.say + ")", cr("tomato") && cr("tomato")[1] && cr("tomato")[1].where === "gh" && cr("tomato")[1].insideF === ghExp.f && cr("tomato")[1].sure === ghOk.sure && cr("tomato")[1].say === (ghOk.say === "no" ? "cover" : ghOk.say === "risk" ? "watch" : "ok"), cr("tomato"));
ok("…a heated greenhouse (60) keeps the tomato safe that night", L(() => { const r = W.frostTonight(APRIL, [{ crop: tomato, gh: true }], { gh: "60" }, { gh: G })[0].crops[0]; return r.say === "ok" && r.insideF === 60; }));
ok("…the forecast low itself is never lowered (34, not 30)", n0 && n0.lowF === 34 && !/low 3[01]°F/.test(n0.why));
const LETT = build({ start: "2026-04-14", n: 2, hour: (i, h) => Object.assign({}, dry, { tempF: i === 1 && h === 6 ? 32 : 40, feelsF: 40, windMph: 2, cloudPct: 0, rh: 70 }) });
ok("lettuce at a clear, calm 32°F: \"watch\" (the range 28–29 dips below 30)", L(() => { const r = W.frostTonight(LETT, [lettuce], {}, { gh: G })[0].crops[0]; return r.say === "watch" && /28–29°F/.test(r.why); }));
const FJ = fn("frostTonight") ? T(W.frostTonight, JAN, [tomato, lettuce, kale], {}, { gh: G }) : null;
ok("January 15°F: tomato, lettuce and kale all → cover", FJ && FJ[0].crops.every(c => c.say === "cover"), FJ && FJ[0]);
ok("a crop with no frost class in the pack (basil) → can't tell, with the safe-side hint", L(() => { const r = W.frostTonight(APRIL, [basil], {}, { gh: G })[0].crops[0]; return r.say === CANT && /no frost class/.test(r.why) && /36°F/.test(r.why); }));
ok("the pack is not changed by any call (after every frost, sow and soil call above)", fn("frostTonight") && fn("soilOk") && fn("bestDays") && JSON.stringify(P.crops) === PACK0);

// ── 6 · missing data → can't tell
console.log("── 6 · missing fields: can't tell, never a guessed value ──");
const NOPAST = build({ start: "2026-05-04", n: 3, hour: () => Object.assign({}, dry, { tempF: 70, feelsF: 70, windMph: 8, cloudPct: 10, rh: 50 }) });
ok("no past rain: pull on the first day → can't tell (\"no record of the rain\")", L(() => { const d = dayOf(BD(NOPAST, "pull"), "2026-05-04"); return d && d.say === CANT && /no record of the rain/.test(d.why.join(" ")) && d.unknown.length; }), dayOf(BD(NOPAST, "pull"), "2026-05-04"));
ok("…water on the first day → can't tell, and says to dig 2–3 in to check", L(() => { const d = dayOf(BD(NOPAST, "water"), "2026-05-04"); return d && d.say === CANT && /dig 2–3 in/.test(d.why.join(" ")); }));
ok("no soil temperature: sow → can't tell (\"soil temperature not known\")", L(() => { const d = dayOf(BD(NOPAST, "sow", { crop: tomato }), "2026-05-05"); return d && d.say === CANT && /soil temperature not known/.test(d.why.join(" ")); }));
const HOTNOFEELS = build({ start: "2026-07-13", n: 2, past: [{ date: "2026-07-12", rainIn: 0.8 }], hour: (i, h) => ({ tempF: 88, rainIn: 0, rainProb: 5, thunder: false, windMph: 6, cloudPct: 20, rh: 60 }) });
ok("no feels-like at 88°F air → can't tell (the heat index is not assumed)", L(() => { const d = dayOf(BD(HOTNOFEELS, "pull"), "2026-07-13"); return d && d.say === CANT && /feels-like temperature not known/.test(d.why.join(" ")); }), dayOf(BD(HOTNOFEELS, "pull"), "2026-07-13"));
ok("…but under 80°F the air temperature stands in (NWS: no heat index below 80)", fn("coolHours") && W.coolHours(build({ start: "2026-05-04", n: 1, hour: () => ({ tempF: 70 }) }), "2026-05-04").hours.length === 17);
const NOTHUNDER = build({ start: "2026-05-04", n: 2, past: [{ date: "2026-05-03", rainIn: 0.8 }], hour: () => ({ tempF: 70, feelsF: 70, rainIn: 0, rainProb: 5, windMph: 8, cloudPct: 10, rh: 50 }) });
ok("no thunder field → not \"good\" (capped at ok) and the reason says thunder could not be judged", L(() => { const d = dayOf(BD(NOTHUNDER, "pull"), "2026-05-04"); return d && d.say === "ok" && /thunder/.test(d.unknown.join(" ")); }), dayOf(BD(NOTHUNDER, "pull"), "2026-05-04"));
const NOSKY = build({ start: "2026-04-14", n: 2, hour: (i, h) => ({ tempF: i === 1 && h === 6 ? 34 : 40, feelsF: 40, rainIn: 0 }) });
ok("no cloud or wind at night: frost still shows the possible range, but says sky and wind are not known (clearCalm null)", L(() => { const n = W.frostTonight(NOSKY, [tomato], {}, { gh: G })[0]; return n.clearCalm === null && /not known/.test(n.why) && JSON.stringify(n.rangeF) === "[30,31]"; }));
ok("no hours for a night and no next-day low → can't tell for every crop", L(() => { const fc = { hours: [], days: [{ date: "2026-04-14" }], past: [] }, n = W.frostTonight(fc, [tomato, kale], {}, { gh: G })[0]; return n.lowF === null && n.crops.every(c => c.say === CANT); }));
ok("rainSoon: an hour with no rain amount → in is null (not 0) and the count says so", fn("rainSoon") && L(() => { const r = W.rainSoon(N, 72, "2026-12-04T00:00"); return r.in === null && r.unknownIn > 0 && r.covered === 72; }));
ok("rainSoon on a full forecast sums the hours (STORM Wednesday 1.5 in)", fn("rainSoon") && W.rainSoon(STORM, 24, "2026-05-06T00:00").in === 1.5 && W.rainSoon(STORM, 24, "2026-05-06T00:00").firstWet === "2026-05-06T00:00");
ok("dryDaysSince: 5 dry days since 1.1 in by Thursday; unknown before the record → days null, atLeast counted", fn("dryDaysSince") && W.dryDaysSince(SPELL, { date: "2026-05-07", minIn: 1 }).days === 5 && W.dryDaysSince(NOPAST, { date: "2026-05-06", minIn: 0.25 }).days === null && W.dryDaysSince(NOPAST, { date: "2026-05-06", minIn: 0.25 }).atLeast === 2);
ok("a forecast with nothing in it: every job → no days, no throw", fn("bestDays") && JOBNAMES.every(j => { const b = T(W.bestDays, {}, j, {}); return b && Array.isArray(b.days) && b.days.length === 0; }));
const EMPTYDAY = { hours: [], days: [{ date: "2026-05-04" }], past: [] };
ok("…a day with no hours at all → can't tell for every job (never good)", fn("bestDays") && JOBNAMES.every(j => { const d = W.bestDays(EMPTYDAY, j, { crop: tomato, soil: "clay" }).days[0]; return d && d.say === CANT; }), JOBNAMES.map(j => [j, fn("bestDays") && W.bestDays(EMPTYDAY, j, { crop: tomato }).days[0].say]));

// ── 7 · rules: src, sure, honesty
console.log("── 7 · every rule: src in SOURCES, honest sure ──");
const R = fn("rules") ? W.rules() : [];
const SURES = ["read", "quoted", "calc", "guess"];
ok("rules() lists the rule table (" + R.length + " rules), ids unique", R.length >= 30 && new Set(R.map(r => r.id)).size === R.length);
ok("every rule has a src in SOURCES and a valid sure", R.length && R.every(r => W.SOURCES[r.src] && SURES.indexOf(r.sure) >= 0), R.filter(r => !(W.SOURCES[r.src] && SURES.indexOf(r.sure) >= 0)));
ok("no rule is \"read\" unless its source was opened", R.length && R.every(r => r.sure !== "read" || W.SOURCES[r.src].how === "opened"), R.filter(r => r.sure === "read" && W.SOURCES[r.src].how !== "opened"));
ok("a \"quoted\" rule cites a snippet or practitioner source; a \"guess\" cites the research's or plan's own working", R.length > 0 && R.every(r => (r.sure !== "quoted" || ["snippet", "practitioner"].indexOf(W.SOURCES[r.src].how) >= 0) && (r.sure !== "guess" || W.SOURCES[r.src].how === "research")));
ok("research E's tags kept: tender 36°F guess · semi-hardy 30 and hardy 25 read · clear-and-calm guess · pull after rain read · clay 5–7 days quoted · hoe quoted", L(() => { const g = id => (R.find(r => r.id === id) || {}).sure;
  return g("frost-tender") === "guess" && g("frost-semi") === "read" && g("frost-hardy") === "read" && g("frost-clear") === "guess" && g("pull-rain") === "read" && g("dig-clay") === "quoted" && g("hoe-dry") === "quoted"; }));
ok("every source has how + text; an opened one has a link", Object.keys(W.SOURCES || {}).length && Object.keys(W.SOURCES).every(k => W.SOURCES[k].how && W.SOURCES[k].t && (W.SOURCES[k].how !== "opened" || /^https:\/\//.test(W.SOURCES[k].u))));
ok("every rule a job cites exists, and every finding's rule is in the table", !!W.JOBS && Object.keys(W.JOBS).every(j => W.JOBS[j].rules.every(id => R.some(r => r.id === id))));
const cnt = {}; R.forEach(r => { cnt[r.sure] = (cnt[r.sure] || 0) + 1; }); console.log("     rules by sureness: " + JSON.stringify(cnt));

// ── 8 · fetchForecast: only the injected fetch, the expected requests, no personal detail
console.log("── 8 · fetchForecast ──");
function fakeFetch(map, log) {
  return (url, init) => { log.push({ url, headers: (init && init.headers) || {} });
    const k = Object.keys(map).find(p => url.indexOf(p) === 0); const v = k ? map[k] : null;
    if (v && v.status) return Promise.resolve({ ok: false, status: v.status, json: () => Promise.resolve({}) });
    return Promise.resolve(v ? { ok: true, status: 200, json: () => Promise.resolve(JSON.parse(JSON.stringify(v))) } : { ok: false, status: 404, json: () => Promise.resolve({}) }); };
}
const MAP = { "https://api.weather.gov/points/": pt, [pt.properties.forecastHourly]: hj, [pt.properties.forecastGridData]: gj, "https://api.open-meteo.com/": om };
const realFetch = global.fetch; let globalHits = 0; global.fetch = () => { globalHits++; return Promise.reject(new Error("global fetch used")); };
(async () => {
  if (!fn("fetchForecast")) { ok("fetchForecast exists", false); return; }
  const log1 = []; const r1 = await W.fetchForecast(35.77961234, -78.6382, { fetch: fakeFetch(MAP, log1), browser: false });
  ok("default: asks NWS only — points (4 decimals), then hourly + grid; Open-Meteo is not asked (OPEN_METEO_OK false)", W.OPEN_METEO_OK === false && log1.length === 3 && log1[0].url === "https://api.weather.gov/points/35.7796,-78.6382" &&
    log1.slice(1).map(x => x.url).sort().join(" ") === [pt.properties.forecastHourly, pt.properties.forecastGridData].sort().join(" ") && !log1.some(x => /open-meteo/.test(x.url)), log1.map(x => x.url));
  ok("…the result is the NWS forecast (156 hours, ok)", r1.ok && r1.fc.source === "nws" && r1.fc.hours.length === per.length && r1.errors.length === 0, r1.errors);
  const sent = JSON.stringify(log1);
  ok("…a generic User-Agent outside a browser, with no personal detail (no @, no name, no ZIP, NWS_CONTACT empty)", log1.every(x => x.headers["User-Agent"] === W.NWS_USER_AGENT) && W.NWS_CONTACT === "" &&
    !/@|howe|adrienne|andrew|lincoln|ellis|lucy|julian|28159|spencer|salisbury|rowan/i.test(sent + W.NWS_USER_AGENT), log1[0].headers);
  const log2 = []; await W.fetchForecast(35.7796, -78.6382, { fetch: fakeFetch(MAP, log2), browser: true });
  ok("…in a browser no User-Agent is set (the browser sends its own; an extra header would add a CORS preflight)", log2.every(x => !("User-Agent" in x.headers)) && log2.every(x => x.headers.Accept === "application/geo+json"));
  const log3 = []; const r3 = await W.fetchForecast(35.7796, -78.6382, { fetch: fakeFetch(MAP, log3), browser: false, openMeteo: true });
  const omAsk = log3.filter(x => /open-meteo/.test(x.url));
  ok("turned on (openMeteo:true): one Open-Meteo request, the one omUrl builds (soil, past 7 days, current time)", omAsk.length === 1 && omAsk[0].url === W.omUrl(35.7796, -78.6382) && /soil_temperature_6cm/.test(omAsk[0].url) && /past_days=7/.test(omAsk[0].url) && /current=/.test(omAsk[0].url), omAsk);
  ok("…and the forecast is NWS + Open-Meteo's past rain and soil", r3.ok && r3.fc.source === "nws+open-meteo" && r3.fc.past.length === iT && r3.fc.soil && r3.fc.soil.length);
  const log4 = []; await W.fetchForecast(35.7796, -78.6382, { fetch: fakeFetch(MAP, log4), browser: false, point: pt });
  ok("a saved points answer skips the points call (2 requests)", log4.length === 2 && !log4.some(x => /\/points\//.test(x.url)));
  const log5 = []; const r5 = await W.fetchForecast(35.7796, -78.6382, { fetch: fakeFetch({ "https://api.weather.gov/points/": { status: 500 } }, log5), browser: false });
  ok("a failure: one request, no retry, ok:false with plain words", log5.length === 1 && r5.ok === false && r5.fc === null && /answered 500/.test(r5.errors.join(" ")), r5);
  const log6 = []; const r6 = await W.fetchForecast(51.5, -0.12, { fetch: fakeFetch({ "https://api.weather.gov/points/": { properties: {} } }, log6), browser: false });
  ok("outside the US: says NWS covers the US only", r6.ok === false && /US only/.test(r6.errors.join(" ")) && log6.length === 1, r6);
  const log7 = []; const r7 = await W.fetchForecast(35.7796, -78.6382, { fetch: fakeFetch({ "https://api.weather.gov/points/": { properties: { forecastHourly: "https://evil.example/x", forecastGridData: "https://evil.example/y" } } }, log7), browser: false });
  ok("a points answer pointing off api.weather.gov is not followed", r7.ok === false && log7.length === 1);
  const log8 = []; const r8 = await W.fetchForecast(null, -78, { fetch: fakeFetch(MAP, log8) });
  ok("no location → no request at all", r8.ok === false && log8.length === 0);
  ok("the global fetch was never used", globalHits === 0);
  global.fetch = realFetch;
})().catch(e => { ok("fetchForecast ran without throwing", false, e.message); global.fetch = realFetch; }).then(() => {
  // ── 9 · purity and wiring
  console.log("── 9 · purity and wiring ──");
  const block = RAW.slice(RAW.indexOf("// GARDENWX_START"), RAW.indexOf("// GARDENWX_END"));
  ok("GARDENWX_START / _END each appear once, the block holds all the code", RAW.split("// GARDENWX_START").length === 2 && RAW.split("// GARDENWX_END").length === 2 && RAW.trim().endsWith("// GARDENWX_END"));
  const code = RAW.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  const banned = ["db.", "firebase", "setInterval", "setTimeout", "requestAnimationFrame", "document.", "localStorage", "sessionStorage", "indexedDB", "Date.now", "new Date(", "Math.random", "XMLHttpRequest", "innerHTML"].filter(w => code.indexOf(w) >= 0);
  ok("no database, timer, page, storage, clock or randomness anywhere in the code", banned.length === 0, banned);
  const fStart = code.indexOf("function fetchForecast("), fEnd = code.indexOf("\nconst API", fStart);
  const outside = code.slice(0, fStart) + code.slice(fEnd);
  ok("fetch is used only inside fetchForecast", fStart > 0 && fEnd > fStart && !/\bfetch\s*\(/.test(outside) && !/\bf\s*\(u/.test(outside));
  ok("no loop retries inside fetchForecast (no while / for)", !/\bwhile\s*\(|\bfor\s*\(/.test(code.slice(fStart, fEnd)));
  ok("registers window.HA_GARDEN_WX and module.exports", /window\.HA_GARDEN_WX = API/.test(RAW) && /module\.exports = API/.test(RAW));
  const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
  ok("index.html and sw.js do not mention gardenwx (nothing loads it yet)", !/gardenwx|HA_GARDEN_WX/i.test(idx) && !/gardenwx|HA_GARDEN_WX/i.test(sw));
  ok("no family or place name in the rules or reasons", !/howe|adrienne|lincoln|ellis|lucy|julian|28159|spencer|salisbury|rowan/i.test(code));
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
