# Garden: where a family's frost dates come from (plan step 12, part D, 2026-12-03)

A written comparison only. **No code here calls anything**, and no page changes. It answers one question: how does the
Garden page get a family's two frost dates (and, if wanted, a hardiness zone) when they live outside central NC?
`gardencal_frost.js` needs only `lastFreeze` / `firstFreeze`, the place's median last spring and first fall 32 °F nights.

Privacy rule that decides ties (Adrienne): the Garden page may talk to exactly **two** outside services, the **National
Weather Service** and **Open-Meteo**. Each gets **only a location rounded to 2 decimals** (`gardenwxpage.js`). Anything else
sent anywhere needs her yes, relayed by the hub.

Labels: **read** = read on the named page or file on 2026-12-03 · **calc** = measured or worked out here · **guess** =
judgement, or a fact not confirmed on a page this pass.

---

## The finding that changes the question

**The page already has a location, so it doesn't need a ZIP for the frost dates.** `gardenwxpage.js` keeps the garden's spot
as `{lat, lon}` rounded to 2 decimals. Mom sets it with "📍 Use this device's location" or by typing it, and it is stored
before anything is sent. The NOAA normals give frost dates per **station**, with each station's latitude and longitude. The
nearest station to that spot can be found **on the device**, from a bundled station table, with nothing sent anywhere. A ZIP
code would only be a roundabout way to a location the page already holds.

So the options below include a fourth, which the brief didn't name: **0. bundled NOAA station table + the spot the page
already has.**

## The NOAA source (asked in the brief)

| | |
|---|---|
| **Which free NOAA source has per-station frost dates** | NOAA NCEI **U.S. Climate Normals 1991–2020, annual/seasonal product**. Fields `ANN-TMIN-PRBLST-T32FP50` (median last spring 32 °F night) and `ANN-TMIN-PRBFST-T32FP50` (median first fall 32 °F night), plus 28 °F / 36 °F and the 10 % / 90 % dates. **read** (part A) |
| Where | one CSV per station: `https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/<station>.csv`; all stations in one archive, `…/1991-2020/archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz` (54 MB, 15,616 files). **read** |
| Coverage | 7,305 stations have some value; **6,949 have both 32 °F medians**: 6,783 in the lower 48 states, 163 in Alaska, 2 in Hawaii, 1 just over the border in Canada. A place with no freezing nights (most of Hawaii, south Florida) has no frost dates, and `gardencal_frost.js` says so instead of guessing. **calc** |
| **Can it be bundled** | Size, yes: lat/lon (2 decimals) + spring + fall for all 6,949 stations is **146 KB raw, 51 KB gzipped**. Adding elevation, the late (10 %) spring date and the early (90 %) fall date makes it **227 KB raw, 82 KB gzipped**. **calc** (measured on the real archive). Licence: a US federal (NOAA) product. I found no use restriction in the files I read, but I did not read a terms page for it this pass. **guess**: confirm NCEI's citation request before shipping. |
| **How a ZIP (or spot) maps to a station** | NOAA does not publish a ZIP → station table. Map it yourself: take the **nearest station with both dates**, on the device. In the lower 48, the median distance between neighbouring stations is **17 km** (90th percentile 32 km) **calc**, so the nearest station is usually within about 10–20 km. Caveat: in the mountains, the nearest station can sit hundreds of metres higher or lower than the garden. Its frost dates then belong to a different climate (in NC the mountain median is 20 days later in spring than the Piedmont's). A safer rule is the median of the 3–5 nearest stations, flagged when their dates spread more than about 10 days, plus the family's own correction (option 3). |
| Hardiness zone | Not in the normals. A zone is the mean yearly *coldest* night, a different statistic. If a zone is wanted, it needs its own table (option 1). The frost-date engine does not use a zone. |

---

## The options

### 0. Bundled NOAA station table + the spot the page already has (new; not in the brief)

- **What is sent:** **nothing.** The nearest-station search runs on the device against a bundled file.
- **Size:** about **51–82 KB gzipped** (above). It could load lazily, only on the Garden page, the way the pack files are meant to.
- **Data source / licence:** NOAA NCEI normals 1991–2020 (public US government data; citation to confirm).
- **Cost:** none.
- **Accuracy:** NOAA's own median for a station that is usually within 10–20 km. Weaker in steep terrain (see the caveat).
  Shown as "from the NOAA station at <name>, <km> away", so the family can see where it came from.
- **Needs:** Mom to have set the garden spot (she already does this for the weather lines). Without a spot, fall back to option 3.

### 1. Bundled ZIP table (ZIP → lat/lon at 2 decimals, plus hardiness zone)

- **What is sent:** nothing.
- **Data source / licence:**
  - **Location:** US Census Bureau **Gazetteer ZCTA file**, latest `2026_Gaz_zcta_national.zip` (about 1.0 MB zipped;
    "based on 2020 Census blocks"). Columns: GEOID, GEOIDFQ, ALAND, AWATER, ALAND_SQMI, AWATER_SQMI, INTPTLAT, INTPTLONG.
    **read** (census.gov gazetteer page and record layout). The Census pages I read state no terms of use. US federal
    works are generally public domain: **guess**, to confirm. ZCTAs are Census areas built from ZIP codes, not USPS ZIP codes
    themselves. Some ZIPs (PO boxes, single buildings) have no ZCTA. **guess** (not stated on the pages read).
  - **Zone:** USDA Plant Hardiness Zone Map 2023, ZIP-code file as published in bulk by the PRISM Climate Group (Oregon State).
    The PRISM project page and its terms-of-use PDF both **returned 404 on 2026-12-03**, so its redistribution terms (credit,
    logos, use inside an app) are **not read**. They must be read before bundling it. The USDA map site says nothing about
    bulk reuse. **read** (the 404s and the USDA page). A third-party mirror, phzmapi.org, offers the same data as bulk
    `/all.csv` / `/all.json`. Its page says it is "derived from" PRISM's bulk files, is "not the official" USDA map, and is
    free with no attribution required (code MIT). **read**. A mirror's terms are not PRISM's.
- **Size:** about 33,800 ZCTAs (row count not stated on the pages read; **guess**). Measured on a synthetic table of 33,791
  rows in the same shape **calc**:

  | Columns | Raw | Gzipped |
  |---|---|---|
  | ZIP, lat, lon (2 decimals), zone | 762 KB | **279 KB** |
  | same, ZIPs sorted and stored as differences | 628 KB | 209 KB |
  | ZIP, zone only | 308 KB | 104 KB |

  Real data compresses a little better than random numbers (neighbouring ZIPs sit close together), so treat these as upper
  bounds.
- **Cost:** none.
- **Weak points:** 3–5× the size of option 0 for a less direct answer. It still needs the station table to turn the location
  into frost dates. It still has gaps (PO-box ZIPs, missing zones). The zone file's terms are unread.

### 2. An app lookup (ask a service at the moment of use)

| Service | Exactly what is sent | Gives back | Cost / terms | Allowed today? |
|---|---|---|---|---|
| **Open-Meteo geocoding** `https://geocoding-api.open-meteo.com/v1/search?name=<ZIP>&countryCode=US` | the **ZIP text** in the URL, plus what any browser request carries (the asking site, the device's internet address) | lat/lon, place name, `postcodes`, timezone, population; data "based on GeoNames" **read** | free without a key for non-commercial use; commercial use needs an `apikey` **read**; data licence on Open-Meteo's /en/licence page (not read this pass) | **No.** Open-Meteo is approved only for a **2-decimal location**. A ZIP is a different piece of data (it names a town), so sending it needs her yes. |
| **phzmapi.org** `GET https://phzmapi.org/<ZIP>.json` | the **ZIP** in the URL path, plus the browser basics | zone, temperature range, lat/lon strings; "not every U.S. ZIP code is in this dataset" (404 otherwise) **read** | free, no key, no attribution, no rate limit stated **read**; unofficial (built by a third party, Frostline) | **No.** A new outside service. |
| **Zippopotam.us** `GET https://api.zippopotam.us/us/<ZIP>` | the ZIP in the path | place name, lat/lon (**guess**: its page came back empty on 2026-12-03, so nothing about it was read) | not read | **No.** A new outside service. |
| NOAA NCEI per-station CSV (above) | the **station id** in the path (it reveals the area, like a ZIP) | that station's normals | free | **No.** A new outside service. And the whole table is small enough to bundle (option 0). |
| **NWS** `api.weather.gov/points/{lat},{lon}` (already used) | the 2-decimal spot (already approved) | forecast office, grid, nearby observation stations | free | Already approved, but it gives no frost normals, so it doesn't help here. |

- **Weak points:** each lookup tells an outside service where the family is (a ZIP narrows it to a town). None of them is
  approved for that. And the answer still needs the station table to become frost dates.

### 3. Ask the family for the two dates

- **What is sent:** nothing. Mom types two dates ("median last spring freeze", "median first fall freeze"), saved with the
  garden's place record the way the spot is.
- **Where to point them** (links, not calls):
  - NOAA's normals for their nearest station, via NCEI's U.S. Climate Normals page
    (`https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals`, link to be confirmed when written into the
    page). Read the 32 °F spring / fall dates at 50 %.
  - Or their state's Extension service (the land-grant university's garden pages), which usually prints a "last frost /
    first frost" table.
- **Weak points:** extra work for the family, and mixed thresholds. Many Extension tables give a 36 °F "frost" date or a
  "frost-free date". Part A found one county column about 13 days off the 32 °F median at each end. The page would have to
  ask plainly for the **32 °F freeze, middle year** and say why. Typing errors are possible, but the engine rejects impossible
  pairs.
- **Strength:** the family's own knowledge wins, which the plan wants anyway ("a family can change any date and their change
  wins").

---

## Pick

**Option 0 as the default, with option 3 as the override and the fallback.** No ZIP, no new outside service.

1. **Privacy decides it, and option 0 sends nothing.** It reuses the 2-decimal spot the page already stores for the weather
   lines (her approved rule). The station search runs on the device. Option 2 fails the privacy rule for every service listed
   (each would need her yes). Options 0, 1 and 3 all pass it, so the tie is broken on the next two points.
2. **It is the most direct source.** NOAA's own 32 °F medians for a nearby station are exactly the anchor `gardencal_frost.js`
   counts from (`NOTES_garden_offsets.md` §1). A ZIP table (option 1) only gets to a location, which the page already has.
3. **It is small.** About 51 KB gzipped (82 KB with elevation and the safe 10 % date, which "play it safe" could use), against
   about 209–279 KB for a ZIP + zone table that still needs the station table behind it.
4. **Option 3 stays on the screen next to it.** "From the NOAA station at <name>, <km> away: Apr 2 / Nov 3. Change." A family
   in a frost pocket or on a ridge, or one with no spot set, types its own two dates, and those win.
5. **A hardiness zone isn't needed** for any date the engine makes. If a later step wants one for perennials, option 1's zone
   column is the route. Its PRISM terms must be read first: they were unreachable this pass.

Before building option 0, a later step would need to:
- confirm NCEI's citation and terms for the normals;
- decide the station rule (nearest, or the median of the nearest 3–5 with a spread warning) and test it on NC's three
  regions against `REGION_ANCHORS`;
- show the station name and distance beside the dates;
- keep the "worked out, not a published date" label on every window. `NOTES_garden_frost_calc.md` shows why: worked-out
  windows can be weeks off in the mountains.

None of that is done here.

## Seen, not changed

- The Census gazetteer page lists a 2026 file. The ZCTAs inside are still 2020-census areas.
- Zippopotam.us and the PRISM pages could not be read on 2026-12-03 (an empty page and two 404s). Every claim about them
  above is marked **guess** or "not read".
