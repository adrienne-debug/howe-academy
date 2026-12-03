# Garden — one frost anchor for every week-offset (plan step 12, part A, 2026-12-03)

Plan `PLAN_garden_2026-12-01.md` §4.12 names the flaw: three research passes counted their "N weeks before / after the last
frost" from three different dates. This note finds every such offset in the merged garden files and the research, says which
date each was counted from, states **one** anchor rule, and gives every offset again from that rule.

**Nothing on any screen changes because of this note.** Central-NC families see NC State's fixed calendar dates, which are not
offsets. No merged file's numbers were changed. The corrected offsets are for places that have no published calendar (part B,
`gardencal_frost.js`).

Labels used below: **read** = the number was read on the named page or data file · **calc** = worked out from read numbers by
the rule shown · **guess** = a judgement with no source behind it.

---

## 1. The one anchor rule

| | The rule |
|---|---|
| **Spring anchor** | the **median last spring 32 °F night**: NOAA NCEI *U.S. Climate Normals 1991–2020*, the **annual/seasonal** product, field **`ANN-TMIN-PRBLST-T32FP50`**, at the place's station |
| **Fall anchor** | the **median first fall 32 °F night**: same product, field **`ANN-TMIN-PRBFST-T32FP50`** |
| Where the data is | one CSV per station, `https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/<station>.csv`, or every station at once in `…/1991-2020/archive/us-climate-normals_1991-2020_v1.0.1_annualseasonal_multivariate_by-station_c20230404.tar.gz` (54 MB; 15,615 stations; read 2026-12-03) |
| Percentile meaning | `P50` = the middle year: half of years have a 32 °F night after the spring date (before the fall date). `P10` in spring = the late, safe date: only 1 year in 10 freezes after it. `P90` in spring = the early date. NOAA's own readme words this confusingly ("Earliest date on which the last frost-freeze … will occur given probability"); the order of the numbers settles it: at Raleigh-Durham airport spring `P90` Mar 15, `P50` Mar 31, `P10` Apr 16. **read** |
| Which edge uses which anchor | a window edge on or before **Jun 30** is counted from the spring anchor; an edge from **Jul 1** on, from the fall anchor. This is the split research B already used (its "Jan–Jun vs Jul–Dec"). The two halves of a window cut at New Year (bulb-onion seed, Aug 1 → Mar 31) keep their Dec 31 / Jan 1 cut and are not shifted. |
| Units | **days**, not rounded weeks. Research B rounded to the nearest half week, which moves a date by up to 3½ days; days give back the published window exactly. Weeks are shown beside, to one decimal, for reading only. |
| Why 32 °F, the median | The plan's pick (§4.12). It is the one frost number NOAA publishes for every station; 36 °F "frost" and 28 °F "hard freeze" are in the same file for later use. |

### 1.1 The anchor value for NC State's central calendar (what the offsets are measured from)

To turn NC State's **fixed** central-NC dates into offsets, they must be measured from the anchor rule's value **for the region
the calendar serves**, not for one place in it.

| Choice | Spring | Fall | Basis |
|---|---|---|---|
| **Used here: the central-NC region** | **Apr 2** | **Nov 3** | median over the **73** NC stations in the 1991–2020 normals that have both 32 °F P50 dates and stand **90–460 m** above sea level (the Piedmont band: below it is the Coastal Plain, above it the mountains). **calc** from read data. Tighter bands give the same answer within a day (61 stations, also limited to 78.0–81.5 °W: Apr 1 / Nov 4; 53 stations at 120–400 m: Apr 1 / Nov 3). The three big Piedmont airports: Raleigh-Durham Mar 31 / Nov 4, Greensboro Mar 30 / Nov 5, Charlotte Mar 30 / Nov 3 (**read**). |
| The plan's pick (§4.12) | Apr 6 | Oct 30 | one station's values (plan §3.1) |
| Research B's anchor | Apr 15 | Oct 21 | a county Extension column's "frost-free date" and "third week of October" (research B §0) — a 36 °F-type frost date, not a 32 °F freeze |
| Research C's anchor | Apr 2 | Oct 30 | precip.ai's ZIP page ("long-term normals"; no station, threshold or percentile given) |

**Done differently from the brief:** the plan's pick of the rule (NOAA 32 °F, median) is kept, but its value is taken for the
whole central region (Apr 2 / Nov 3) instead of one station (Apr 6 / Oct 30). The standing wish is "nothing shaped around one
family", and NC State's calendar is for every central-NC garden. The difference is the same for every offset, so switching is one
line: **with the plan's single-station value, subtract 4 days from every spring offset below and add 4 days to every fall
offset.** The hub decides.

Same rule, the other two NC regions (for part B's test): **mountains** (stations ≥ 460 m, 41 stations) Apr 22 / Oct 21 ·
**coastal plain** (< 90 m, 73 stations) Mar 27 / Nov 11. **calc**.

A finding to keep in mind: the late, safe 32 °F date (`P10`) for the same 73 Piedmont stations is **Apr 19** (median), and NC State
opens its tender crops (tomatoes, peppers, eggplant, melons, cucumbers, lima beans) on **Apr 15**. So the calendar's tender date
sits at about the 1-in-10 late freeze, not at the median. Offsets measured from the median carry that margin with them as a fixed number of days (+13 for tender crops). That works where the late freeze trails the median by about as much as in the Piedmont (17 days there; 16 in the NC mountains; 14 on the NC coast) and would be too small where it trails by more. Not acted on; the brief asks for one anchor.

---

## 2. Every offset found, and the date it was counted from

| Where | What kind of offset | Counted from | What happens under the one rule |
|---|---|---|---|
| research B §7.1 (118 windows: every NC State central row) | NC State's fixed windows turned into "± weeks from LSF/FFF", half-week steps | **LSF Apr 15, FFF Oct 21** (county Extension "frost-free date", "third week of October") | **re-measured** from Apr 2 / Nov 3: spring offsets move **13 days later**, fall offsets **13 days earlier** (table §3). I re-derived all 118 printed values from the merged pack with research B's own rule: **all 118 match** (no arithmetic slips). |
| research B §7.2 (simplified rules) | the §7.1 numbers again, plus a few "portable" picks from other sources | Apr 15 / Oct 21, plus Purdue's and Southern Exposure's own frost dates | §7.1 rows: as §3. The other picks: §4. |
| research B §7.3 (15 crops NC State omits) | mixed: Clemson and Southern Exposure dates and NC State cover-crop dates measured from **Apr 15 / Oct 21**, Southern Exposure's from **its own Apr 15 / Oct 15**, plus guesses written as offsets | four different dates | **re-measured** from each source's own region (§5) |
| research B §3.0, §7.2 "Calc" (last fall sowing) | Virginia Tech's count-back formula: days to harvest + 14 (fall factor) + 14 (frost-tender factor) before the first frost | the formula: "the average date of the first killing frost" (Virginia Tech 426-334, **read** 2026-12-03; no temperature given); research B applied it at Oct 21 | the **number of days stays** (it is a rule, not a date); it is now counted from the fall anchor, which in central NC is Nov 3, so research B's "Calc" dates move 13 days later. |
| research B §3.0 frost classes | Purdue HO-186 (summarised, not read word for word): hardy 4–6 wk before LSF, semi-hardy 2–4 wk before, tender after, very tender ≥ 2 wk after | Purdue's "average last frost" (threshold not stated in what research B had) | numbers stay; counted from the spring anchor; sureness at most **guess** for the anchor part |
| research C §0.1, §1.4, §1.8, §4, §5.5 | NC State's cells as weeks from LSF/FFF (cell **starts**; a window's end shown as its last cell's start) | **LSF Apr 2, FFF Oct 30** (precip.ai) | spring: Apr 2 is the region value, so C's spring numbers stand (apart from using cell starts for ends: up to 16 days short); fall: **4 days earlier** (Oct 30 → Nov 3). One slip: C prints Jun 15 as −19.4 wk FFF; it is −19.6 (137 days). The other 23 cell-start values check. |
| research C §1.3, §1.4 (Johnny's) | set-out "1–2 wk after", "4 wk before" the frost-free date, per crop | Johnny's calculator's own "frost-free date" (research C: later than the median last frost; its threshold is not given); C turned them into dates with Apr 2 | numbers stay; counted from the spring anchor; **guess** for the anchor part |
| research C §1.8, §5.4 (fall formula) | Virginia Tech count-back, as above | C applied it at Oct 30 | numbers stay; counted from Nov 3 in central NC |
| research C §2–§4, `gardengh.js` JSS_HARV / JSS_OVER / JSS_AFTER | Johnny's winter-growing weeks before the **last 10-hour day** | day length at the place's latitude | **not a frost offset**: unaffected (portable by latitude through `shortDays(lat)`) |
| `gardenstart.js` indoors rows | sow = plant-out date − weeks as a seedling (6–8, or the crop's own) | the **pack's own plant-out date** | **not a frost offset**: unaffected; it follows whatever plant-out date a pack gives, published or worked out |
| `gardenstart.js` `PROFILES["nc-central"]` | lastFreeze Apr 6, lastFrost Apr 18, frostFree Apr 15, safe May 1, firstFrost Oct 22, firstFreeze Oct 30 | one station (plan §3.1) | not offsets. On screen: all six are shown on ⚙ My garden; `safe` drives play-it-safe; `firstFreeze` decides how long a picked warm-season crop counts as maybe still out for the ❄️ Frost tonight line (`garden.js` `wxMayBeOut`). See §7. |
| `gardengh.js` OTHER (frame, cover, Wall-o-Water) | "2–4 weeks before / after the garden date", "6–8 weeks before" | the **pack's own window** | not a frost offset: unaffected |
| `gardengh.js` HEAT and jugs rows | fixed dates (e.g. "w-basil-okra" Mar 12 – Apr 3; jugs Jan 15 – Feb 28) | worked out from NC State's central dates and central-NC weather | not offsets, but **central-NC only**: for another region they would need re-deriving from that region's dates (not done; no page uses them elsewhere yet) |
| `gardenflow.js` | harden off 7–14 days before planting out; pot up 3–5 weeks after sowing | the planting / sowing date | not a frost offset |
| `gardencare_nc_central.js` | months; "until frost"; items "average last spring frost about April 15", "first fall frost: the third week of October" | a county Extension column (research B R2, R3) | quoted statements, not offsets; they use the 36 °F-type frost, not the anchor. See §7. |
| `gardenpack_nc_central_extra.js` | dates research B worked out from §7.3 offsets at **Apr 15 / Oct 21** (dry beans, popcorn, buckwheat, Malabar / New Zealand spinach / amaranth, mâche), and many "after the last frost (about Apr 15)" windows | Apr 15 / Oct 21 | not changed (central-NC dates on screen; brief). Their one-anchor values are in §5. |
| `gardenwx.js`, `gardenwork.js`, `gardenspaces.js`, `gardenwxpage.js` | none (forecast thresholds and minutes, not calendar offsets) | — | — |

---

## 3. NC State central calendar, every window, from the one anchor

Every NC State central window (all 56 rows, 119 windows as `gardenpack_nc_central.js` `windows()` returns them; bulb-onion seed
is one window split at New Year). "Research B" is §7.1 as printed (anchor Apr 15 / Oct 21, half weeks). **Corrected** = days from
the central-region anchor (spring Apr 2, fall Nov 3), with the anchor each edge uses. Measuring a published window from its own
region's anchor gives the published window back exactly — that is the test in part B. Source of every window: NC State
AG-756-01 Table 1 (**read**, merged pack). Every corrected value: **calc**.

| Crop (NC State row) | What | NC State window | Research B, as printed (Apr 15 / Oct 21) | **Corrected** (Apr 2 / Nov 3), days · weeks |
|---|---|---|---|---|
| Artichokes, globe | transplant · spring | Mar 15 – Apr 30 | −4.5 wk LSF → +2 wk LSF | −18 d (−2.6 wk) spring → +28 d (+4 wk) spring |
| Artichokes, Jerusalem | tuber · spring | Mar 15 – Apr 30 | −4.5 wk LSF → +2 wk LSF | −18 d (−2.6 wk) spring → +28 d (+4 wk) spring |
| Arugula | seed · spring | Feb 1 – Mar 31 | −10.5 wk LSF → −2 wk LSF | −60 d (−8.6 wk) spring → −2 d (−0.3 wk) spring |
| Arugula | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Asparagus | crown · spring | Feb 15 – Mar 31 | −8.5 wk LSF → −2 wk LSF | −46 d (−6.6 wk) spring → −2 d (−0.3 wk) spring |
| Basil | seed · spring | May 1 – Jul 31 | +2.5 wk LSF → −11.5 wk FFF | +29 d (+4.1 wk) spring → −95 d (−13.6 wk) fall |
| Basil | transplant · spring | May 1 – Jul 31 | +2.5 wk LSF → −11.5 wk FFF | +29 d (+4.1 wk) spring → −95 d (−13.6 wk) fall |
| Beans, lima/ bush | seed · spring | Apr 15 – Jul 31 | ±0 wk LSF → −11.5 wk FFF | +13 d (+1.9 wk) spring → −95 d (−13.6 wk) fall |
| Beans, lima/ pole | seed · spring | Apr 15 – Jun 14 | ±0 wk LSF → +8.5 wk LSF | +13 d (+1.9 wk) spring → +73 d (+10.4 wk) spring |
| Beans, lima/ pole | seed · fall | Jul 15 – Jul 31 | −14 wk FFF → −11.5 wk FFF | −111 d (−15.9 wk) fall → −95 d (−13.6 wk) fall |
| Beans, snap/ bush | seed · spring | Mar 15 – Sep 30 | −4.5 wk LSF → −3 wk FFF | −18 d (−2.6 wk) spring → −34 d (−4.9 wk) fall |
| Beans, snap/ pole | seed · spring | Apr 1 – Sep 30 | −2 wk LSF → −3 wk FFF | −1 d (−0.1 wk) spring → −34 d (−4.9 wk) fall |
| Beets | seed · spring | Mar 1 – Apr 14 | −6.5 wk LSF → ±0 wk LSF | −32 d (−4.6 wk) spring → +12 d (+1.7 wk) spring |
| Beets | seed · fall | Jul 15 – Sep 14 | −14 wk FFF → −5.5 wk FFF | −111 d (−15.9 wk) fall → −50 d (−7.1 wk) fall |
| Broccoli | transplant · spring | Feb 15 – Apr 14 | −8.5 wk LSF → ±0 wk LSF | −46 d (−6.6 wk) spring → +12 d (+1.7 wk) spring |
| Broccoli | transplant · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Brussels sprouts | transplant · fall | Jul 1 – Aug 31 | −16 wk FFF → −7.5 wk FFF | −125 d (−17.9 wk) fall → −64 d (−9.1 wk) fall |
| Cabbage | transplant · spring | Feb 1 – Apr 14 | −10.5 wk LSF → ±0 wk LSF | −60 d (−8.6 wk) spring → +12 d (+1.7 wk) spring |
| Cabbage | transplant · fall | Jul 15 – Sep 14 | −14 wk FFF → −5.5 wk FFF | −111 d (−15.9 wk) fall → −50 d (−7.1 wk) fall |
| Cabbage, Chinese | seed · spring | Mar 15 – Mar 31 | −4.5 wk LSF → −2 wk LSF | −18 d (−2.6 wk) spring → −2 d (−0.3 wk) spring |
| Cabbage, Chinese | transplant · spring | Mar 15 – Mar 31 | −4.5 wk LSF → −2 wk LSF | −18 d (−2.6 wk) spring → −2 d (−0.3 wk) spring |
| Cabbage, Chinese | seed · fall | Aug 1 – Aug 31 | −11.5 wk FFF → −7.5 wk FFF | −94 d (−13.4 wk) fall → −64 d (−9.1 wk) fall |
| Cabbage, Chinese | transplant · fall | Sep 15 – Oct 14 | −5 wk FFF → −1 wk FFF | −49 d (−7 wk) fall → −20 d (−2.9 wk) fall |
| Carrots | seed · spring | Feb 1 – Mar 31 | −10.5 wk LSF → −2 wk LSF | −60 d (−8.6 wk) spring → −2 d (−0.3 wk) spring |
| Carrots | seed · fall | Jun 15 – Sep 14 | +8.5 wk LSF → −5.5 wk FFF | +74 d (+10.6 wk) spring → −50 d (−7.1 wk) fall |
| Cauliflower | seed · spring | Feb 15 – Apr 14 | −8.5 wk LSF → ±0 wk LSF | −46 d (−6.6 wk) spring → +12 d (+1.7 wk) spring |
| Cauliflower | transplant · spring | Feb 15 – Apr 14 | −8.5 wk LSF → ±0 wk LSF | −46 d (−6.6 wk) spring → +12 d (+1.7 wk) spring |
| Cauliflower | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Cauliflower | transplant · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Celery | transplant · spring | Feb 15 – Mar 31 | −8.5 wk LSF → −2 wk LSF | −46 d (−6.6 wk) spring → −2 d (−0.3 wk) spring |
| Celery | transplant · fall | Jun 15 – Aug 14 | +8.5 wk LSF → −9.5 wk FFF | +74 d (+10.6 wk) spring → −81 d (−11.6 wk) fall |
| Chard, Swiss | seed · spring | Mar 1 – Apr 30 | −6.5 wk LSF → +2 wk LSF | −32 d (−4.6 wk) spring → +28 d (+4 wk) spring |
| Chard, Swiss | transplant · spring | Mar 1 – Apr 30 | −6.5 wk LSF → +2 wk LSF | −32 d (−4.6 wk) spring → +28 d (+4 wk) spring |
| Chard, Swiss | seed · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Chard, Swiss | transplant · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Cilantro | seed · spring | Feb 1 – Mar 31 | −10.5 wk LSF → −2 wk LSF | −60 d (−8.6 wk) spring → −2 d (−0.3 wk) spring |
| Cilantro | seed · fall | Sep 15 – Sep 30 | −5 wk FFF → −3 wk FFF | −49 d (−7 wk) fall → −34 d (−4.9 wk) fall |
| Collard greens | transplant · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Collard greens | seed · fall | Jul 15 – Sep 14 | −14 wk FFF → −5.5 wk FFF | −111 d (−15.9 wk) fall → −50 d (−7.1 wk) fall |
| Collard greens | transplant · fall | Jul 15 – Sep 14 | −14 wk FFF → −5.5 wk FFF | −111 d (−15.9 wk) fall → −50 d (−7.1 wk) fall |
| Corn, sweet | seed · spring | Mar 15 – May 31 | −4.5 wk LSF → +6.5 wk LSF | −18 d (−2.6 wk) spring → +59 d (+8.4 wk) spring |
| Cucumbers | seed · spring | Apr 15 – Aug 14 | ±0 wk LSF → −9.5 wk FFF | +13 d (+1.9 wk) spring → −81 d (−11.6 wk) fall |
| Cucumbers | transplant · spring | Apr 15 – Aug 14 | ±0 wk LSF → −9.5 wk FFF | +13 d (+1.9 wk) spring → −81 d (−11.6 wk) fall |
| Dill | seed · spring | Mar 15 – Mar 31 | −4.5 wk LSF → −2 wk LSF | −18 d (−2.6 wk) spring → −2 d (−0.3 wk) spring |
| Dill | seed · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Eggplant | transplant · spring | Apr 15 – Jun 14 | ±0 wk LSF → +8.5 wk LSF | +13 d (+1.9 wk) spring → +73 d (+10.4 wk) spring |
| Eggplant | transplant · fall | Aug 1 – Aug 31 | −11.5 wk FFF → −7.5 wk FFF | −94 d (−13.4 wk) fall → −64 d (−9.1 wk) fall |
| Fennel, Florence | seed · spring | Mar 1 – Apr 30 | −6.5 wk LSF → +2 wk LSF | −32 d (−4.6 wk) spring → +28 d (+4 wk) spring |
| Fennel, Florence | seed · fall | Jul 1 – Aug 31 | −16 wk FFF → −7.5 wk FFF | −125 d (−17.9 wk) fall → −64 d (−9.1 wk) fall |
| Garlic | bulb/set · fall | Sep 15 – Nov 30 | −5 wk FFF → +5.5 wk FFF | −49 d (−7 wk) fall → +27 d (+3.9 wk) fall |
| Kale | seed · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Kale | transplant · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Kale | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Kale | transplant · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Kohlrabi | seed · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Kohlrabi | transplant · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Kohlrabi | seed · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Kohlrabi | transplant · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Leek | seed · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Leek | transplant · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Lettuce, head | seed · spring | Feb 1 – Mar 14 | −10.5 wk LSF → −4.5 wk LSF | −60 d (−8.6 wk) spring → −19 d (−2.7 wk) spring |
| Lettuce, head | transplant · spring | Mar 15 – Apr 30 | −4.5 wk LSF → +2 wk LSF | −18 d (−2.6 wk) spring → +28 d (+4 wk) spring |
| Lettuce, head | seed · fall | Aug 15 – Sep 14 | −9.5 wk FFF → −5.5 wk FFF | −80 d (−11.4 wk) fall → −50 d (−7.1 wk) fall |
| Lettuce, head | transplant · fall | Sep 15 – Oct 14 | −5 wk FFF → −1 wk FFF | −49 d (−7 wk) fall → −20 d (−2.9 wk) fall |
| Lettuce, leaf | seed · spring | Feb 1 – Apr 30 | −10.5 wk LSF → +2 wk LSF | −60 d (−8.6 wk) spring → +28 d (+4 wk) spring |
| Lettuce, leaf | transplant · spring | Feb 1 – Apr 30 | −10.5 wk LSF → +2 wk LSF | −60 d (−8.6 wk) spring → +28 d (+4 wk) spring |
| Lettuce, leaf | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Lettuce, leaf | transplant · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Melons, cantaloupe | seed · spring | Apr 15 – Jul 14 | ±0 wk LSF → −14 wk FFF | +13 d (+1.9 wk) spring → −112 d (−16 wk) fall |
| Melons, cantaloupe | transplant · spring | Apr 15 – Jul 14 | ±0 wk LSF → −14 wk FFF | +13 d (+1.9 wk) spring → −112 d (−16 wk) fall |
| Melons, watermelon | seed · spring | Apr 15 – Jun 30 | ±0 wk LSF → +11 wk LSF | +13 d (+1.9 wk) spring → +89 d (+12.7 wk) spring |
| Melons, watermelon | transplant · spring | Apr 15 – Jun 30 | ±0 wk LSF → +11 wk LSF | +13 d (+1.9 wk) spring → +89 d (+12.7 wk) spring |
| Mustard | seed · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Mustard | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Okra | seed · spring | May 1 – May 31 | +2.5 wk LSF → +6.5 wk LSF | +29 d (+4.1 wk) spring → +59 d (+8.4 wk) spring |
| Okra | transplant · spring | May 1 – May 31 | +2.5 wk LSF → +6.5 wk LSF | +29 d (+4.1 wk) spring → +59 d (+8.4 wk) spring |
| Okra | seed · fall | Aug 1 – Aug 31 | −11.5 wk FFF → −7.5 wk FFF | −94 d (−13.4 wk) fall → −64 d (−9.1 wk) fall |
| Onions, bulb | seed · spring | Jan 1 – Mar 31 | New Year split → −2 wk LSF | New Year split (not shifted) → −2 d (−0.3 wk) spring |
| Onions, bulb | bulb/set · spring | Mar 1 – Mar 31 | −6.5 wk LSF → −2 wk LSF | −32 d (−4.6 wk) spring → −2 d (−0.3 wk) spring |
| Onions, bulb | seed · fall | Aug 1 – Dec 31 | −11.5 wk FFF → New Year split | −94 d (−13.4 wk) fall → New Year split (not shifted) |
| Onions, green | seed · spring | Feb 1 – Mar 31 | −10.5 wk LSF → −2 wk LSF | −60 d (−8.6 wk) spring → −2 d (−0.3 wk) spring |
| Onions, green | transplant · spring | Mar 1 – Mar 31 | −6.5 wk LSF → −2 wk LSF | −32 d (−4.6 wk) spring → −2 d (−0.3 wk) spring |
| Onions, green | transplant · fall | Aug 15 – Sep 14 | −9.5 wk FFF → −5.5 wk FFF | −80 d (−11.4 wk) fall → −50 d (−7.1 wk) fall |
| Onions, green | seed · fall | Sep 1 – Sep 14 | −7 wk FFF → −5.5 wk FFF | −63 d (−9 wk) fall → −50 d (−7.1 wk) fall |
| Pac choi/ bok choy | transplant · spring | Mar 15 – Mar 31 | −4.5 wk LSF → −2 wk LSF | −18 d (−2.6 wk) spring → −2 d (−0.3 wk) spring |
| Pac choi/ bok choy | transplant · fall | Aug 15 – Sep 30 | −9.5 wk FFF → −3 wk FFF | −80 d (−11.4 wk) fall → −34 d (−4.9 wk) fall |
| Parsley | seed · spring | Feb 15 – Apr 14 | −8.5 wk LSF → ±0 wk LSF | −46 d (−6.6 wk) spring → +12 d (+1.7 wk) spring |
| Parsley | transplant · spring | Feb 15 – Apr 14 | −8.5 wk LSF → ±0 wk LSF | −46 d (−6.6 wk) spring → +12 d (+1.7 wk) spring |
| Parsley | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Parsley | transplant · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Parsnips | seed · spring | Feb 15 – May 14 | −8.5 wk LSF → +4 wk LSF | −46 d (−6.6 wk) spring → +42 d (+6 wk) spring |
| Parsnips | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Peanuts | seed · spring | May 1 – May 31 | +2.5 wk LSF → +6.5 wk LSF | +29 d (+4.1 wk) spring → +59 d (+8.4 wk) spring |
| Peas, bush | seed · spring | Jan 1 – Apr 14 | −15 wk LSF → ±0 wk LSF | −91 d (−13 wk) spring → +12 d (+1.7 wk) spring |
| Peas, bush | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Peas, vining | seed · spring | Jan 1 – Apr 14 | −15 wk LSF → ±0 wk LSF | −91 d (−13 wk) spring → +12 d (+1.7 wk) spring |
| Peas, vining | seed · fall | Aug 1 – Sep 30 | −11.5 wk FFF → −3 wk FFF | −94 d (−13.4 wk) fall → −34 d (−4.9 wk) fall |
| Peas, field/ southern | seed · spring | Mar 15 – Jun 30 | −4.5 wk LSF → +11 wk LSF | −18 d (−2.6 wk) spring → +89 d (+12.7 wk) spring |
| Peas, field/ southern | seed · fall | Aug 1 – Aug 31 | −11.5 wk FFF → −7.5 wk FFF | −94 d (−13.4 wk) fall → −64 d (−9.1 wk) fall |
| Peppers | transplant · spring | Apr 15 – Jun 14 | ±0 wk LSF → +8.5 wk LSF | +13 d (+1.9 wk) spring → +73 d (+10.4 wk) spring |
| Peppers | transplant · fall | Aug 1 – Aug 14 | −11.5 wk FFF → −9.5 wk FFF | −94 d (−13.4 wk) fall → −81 d (−11.6 wk) fall |
| Potatoes, Irish | tuber · spring | Feb 15 – Mar 31 | −8.5 wk LSF → −2 wk LSF | −46 d (−6.6 wk) spring → −2 d (−0.3 wk) spring |
| Potatoes, sweetpotatoes | transplant · spring | May 1 – Jul 14 | +2.5 wk LSF → −14 wk FFF | +29 d (+4.1 wk) spring → −112 d (−16 wk) fall |
| Pumpkin | seed · spring | Apr 15 – Jul 14 | ±0 wk LSF → −14 wk FFF | +13 d (+1.9 wk) spring → −112 d (−16 wk) fall |
| Radishes | seed · spring | Feb 1 – Jun 30 | −10.5 wk LSF → +11 wk LSF | −60 d (−8.6 wk) spring → +89 d (+12.7 wk) spring |
| Radishes | seed · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |
| Rutabaga | seed · spring | Feb 1 – Apr 14 | −10.5 wk LSF → ±0 wk LSF | −60 d (−8.6 wk) spring → +12 d (+1.7 wk) spring |
| Rutabaga | seed · fall | Jul 1 – Sep 30 | −16 wk FFF → −3 wk FFF | −125 d (−17.9 wk) fall → −34 d (−4.9 wk) fall |
| Spinach | seed · spring | Feb 15 – Jun 30 | −8.5 wk LSF → +11 wk LSF | −46 d (−6.6 wk) spring → +89 d (+12.7 wk) spring |
| Spinach | seed · fall | Aug 1 – Oct 14 | −11.5 wk FFF → −1 wk FFF | −94 d (−13.4 wk) fall → −20 d (−2.9 wk) fall |
| Squash, summer | seed · spring | Apr 1 – Aug 14 | −2 wk LSF → −9.5 wk FFF | −1 d (−0.1 wk) spring → −81 d (−11.6 wk) fall |
| Squash, summer | transplant · spring | Apr 1 – Aug 14 | −2 wk LSF → −9.5 wk FFF | −1 d (−0.1 wk) spring → −81 d (−11.6 wk) fall |
| Squash, winter | seed · spring | Apr 15 – Aug 14 | ±0 wk LSF → −9.5 wk FFF | +13 d (+1.9 wk) spring → −81 d (−11.6 wk) fall |
| Squash, winter | transplant · spring | Apr 15 – Aug 14 | ±0 wk LSF → −9.5 wk FFF | +13 d (+1.9 wk) spring → −81 d (−11.6 wk) fall |
| Sunflower | seed · spring | Mar 15 – May 14 | −4.5 wk LSF → +4 wk LSF | −18 d (−2.6 wk) spring → +42 d (+6 wk) spring |
| Tomatoes | transplant · spring | Apr 15 – Jul 14 | ±0 wk LSF → −14 wk FFF | +13 d (+1.9 wk) spring → −112 d (−16 wk) fall |
| Tomatoes | transplant · fall | Aug 1 – Aug 14 | −11.5 wk FFF → −9.5 wk FFF | −94 d (−13.4 wk) fall → −81 d (−11.6 wk) fall |
| Turnips | seed · spring | Feb 1 – Jun 30 | −10.5 wk LSF → +11 wk LSF | −60 d (−8.6 wk) spring → +89 d (+12.7 wk) spring |
| Turnips | seed · fall | Aug 1 – Sep 14 | −11.5 wk FFF → −5.5 wk FFF | −94 d (−13.4 wk) fall → −50 d (−7.1 wk) fall |

---

## 4. Research B §7.2: the picks that are not NC State's

| Crop | Research B §7.2, as printed | What it was counted from | **Corrected** | Sure |
|---|---|---|---|---|
| Snap bean bush, snap bean pole, sweet corn | "Portable: start 0 wk" | Purdue's "plant after the last frost" for tender crops, applied at Apr 15 | **0 d** from the spring anchor (the rule's number); NC State's own start, re-measured, is −18 d (bush, corn) / −1 d (pole) | guess (Purdue's "last frost" threshold not read) |
| Summer squash, southern peas | "Portable +2 wk" | Purdue "very tender: ≥ 2 wk after", at Apr 15 | **+14 d** spring | guess |
| Spinach, spring | "Portable cap about 0 wk (C1 ends Apr 15, V1 7b ends Apr 1)" | Clemson Piedmont-SC date and a Virginia Tech zone-table date, both measured from Apr 15 | Clemson's Apr 15 re-measured from the SC Piedmont anchor (Mar 29, §5) = **+17 d**; Virginia Tech's zone tables give a frost range, not a station date, so its Apr 1 **cannot be re-measured** (left out) | calc (Clemson); — (VT) |
| Lima bean, bush | "0 wk (SE: +2 wk)" | Southern Exposure May 7, measured from Apr 15 | SE's May 7 from the SE-region anchor (Apr 10, §5) = **+27 d**. (Audit: May 7 − Apr 15 is +3.1 wk, not +2.) | calc |
| Tomato | "Transplant 0 wk start (… advice +2 wk [R2])" (county name left out) | a county column's fixed "hold off until May 1" | May 1 from the central anchor = **+29 d** (the same date as `gardenstart.js`'s play-it-safe `safe`) | calc |
| Sunflower | "−4.5 → +4 wk (SE continues to about +12 wk)" | SE's Jul 7, measured from SE's Apr 15 | SE's Jul 7 from the SE-region **fall** anchor (Oct 29) = **−114 d** fall | calc |
| Peas | "practical start about −8 wk" | research B's own judgement, at Apr 15 | Apr 15 − 8 wk = Feb 18 → **−43 d** spring | guess |
| Radish, turnip, mustard | "practical about +4 wk" (end of spring) | research B's own judgement, at Apr 15 | May 13 → **+41 d** spring | guess |
| Bush / pole snap bean, lima, cucumber, summer and winter squash, cantaloupe | "Calc −12 / −14 / −15.5 / −13 / −12.5 / −17.5 / −17 wk" (last fall sowing) | Virginia Tech's count-back formula | the **same number of days**, from the fall anchor (a rule, not a date) | calc |

## 5. Research B §7.3: crops NC State omits

Each source's dates are re-measured from **its own region's** anchor (same NOAA rule, median of the stations named):
**NC Piedmont** Apr 2 / Nov 3 (§1.1) · **SC Piedmont** (Clemson HGIC 1256's Piedmont column): **Mar 29 / Nov 6**, 48 SC stations at
90–460 m (Greer / Greenville-Spartanburg airport alone: Mar 28 / Nov 7) · **central Virginia** (Southern Exposure, Mineral VA):
**Apr 10 / Oct 29**, the 14 stations within 60 km. Southern Exposure states its own frost dates as Apr 15 / Oct 15, so its fall
"frost" sits 14 days before the 32 °F median there. The nearest single station runs late (Apr 26 / Oct 20); the 14 stations range
Apr 7 – Apr 26. **calc** from read data.

Research B's own guesses written as offsets from its Apr 15 / Oct 21 are turned back into the dates research B meant for central
NC and re-measured from Apr 2 / Nov 3 — that keeps what research B said for central NC and puts it on the one anchor.

| Crop | Research B §7.3, as printed | The date(s) behind it | **Corrected** (days) | Sure |
|---|---|---|---|---|
| Edamame | +3 → +9 wk after LSF | Clemson Piedmont May 1 – Jun 15 | **+33 → +78** spring (SC anchor) | calc (Clemson was a tool summary: research B "sum") |
| Dry beans | +1 → +11 wk after LSF; Calc last ≈ 16 wk before FFF | research B's guess: Apr 22 – Jul 1 | **+20** spring **→ −125** fall; Calc: −112 d (formula) | guess |
| Endive / escarole | seed 4.5 wk before → 0 at LSF; fall 13 → 5 wk before FFF | SE Mar 15 – Apr 15; Jul 21 – Sep 15 | **−26 → +5** spring; **−100 → −44** fall (SE anchor). Audit: on SE's own Oct 15 the fall run is −12.3 → −4.3 wk, not 13 → 5 | calc |
| Radicchio | fall only, as endive | SE "see Endive" | as endive fall: **−100 → −44** | calc |
| Celeriac | transplant +2 → +7 wk after LSF (SE) | SE May 1 – Jun 1 | **+21 → +52** spring (SE anchor) | calc |
| Tatsoi, mizuna, komatsuna | as mustard | analogy | as mustard's NC State windows (§3) | guess |
| Mâche | fall 8 → 2 wk before FFF | research B's guess: Aug 26 – Oct 7 | **−69 → −27** fall | guess |
| Malabar spinach, New Zealand spinach, amaranth | +2 → +10 wk after LSF | research B's guess: Apr 29 – Jun 24 | **+27 → +83** spring | guess |
| Tomatillo, ground cherry | as tomato | SE "similar to tomatoes" | as tomato (§3) | guess |
| Popcorn | as sweet corn, stop by +6 wk | research B's guess: end May 27 | sweet corn's start, end **+55** spring | guess |
| Shallot, multiplier onion | +0 → +3.5 wk after FFF | SE Oct 15 – Nov 15 | **−14 → +17** fall (SE anchor) | calc |
| Garlic (SE cross-check) | 0 → +4.5 wk after FFF | SE Oct 15 – Nov 15 | **−14 → +17** fall (SE anchor); NC State's own garlic window is in §3 | calc |
| Buckwheat | LSF → 4 wk before FFF | SE's words "any time between last spring frost and 1 month prior to first fall frost", on SE's Apr 15 / Oct 15 | **+5 → −44** (SE's stated frost dates measured from the SE anchor; −30 d before SE's Oct 15). Research B's central dates Apr 15 – Sep 20 re-measured: +13 → −44 | calc |
| Crimson clover | 8 → 3 wk before FFF | NC State cover crops, Piedmont row: Aug 25 – Oct 1 | **−70 → −33** fall | calc |
| Cereal rye / small grains | 5 → 1 wk before FFF; to +3.5 wk possible | NC State, Piedmont: preferred Sep 15 – Oct 15, possible to Nov 15 | **−49 → −19** fall; possible to **+12** | calc |

---

## 6. What NC State's other two calendars say about offsets (a preview of part B)

NC State publishes three calendars (AG-756-01 central, -02 eastern, -03 western); all three web tables were opened on
2026-12-03. Comparing them window by window against central (119 windows):

| | Spring starts | Spring ends | Fall starts | Fall ends | Unchanged windows |
|---|---|---|---|---|---|
| **Eastern** (coastal plain: NOAA median 6 days earlier in spring, 8 days later in fall than the Piedmont) | never moved | 67 of 71 unchanged | never moved | 39 of 47 unchanged; 8 run 15 days later | **106 of 119** |
| **Western** (mountains: NOAA median 20 days later in spring, 13 days earlier in fall) | median **30 days later** (15–60) | mixed (−60 to +45) | median unchanged (−45 to +30) | median **30 days earlier** | 10 of 119 (19 central windows have no western window of the same kind and season) |

So NC State does **not** simply slide its calendar by the frost-date difference: the eastern calendar is the central one (its text
adds "gardeners at the coast can plant up to two weeks earlier in the spring and two weeks later in the fall"), and the western one
moves about half again as far as the frost dates do. Frost-anchored offsets carried from central to another place will therefore
be off by a week or more in places that differ from the Piedmont the way the mountains do. Part B measures this crop by crop.

## 7. Seen and not changed

- `gardenstart.js` (`PROFILES`, comment) and `gardenpack_nc_central_extra.js` (header) name the family's ZIP and town, and
  `gardencare_nc_central.js` names their county in two item texts and its source list. The repo rule is "no family's name, town or
  ZIP in code". Not mine to change (no edits to merged files); flagged.
- `PROFILES["nc-central"]` holds one station's frost dates (Apr 6 / Oct 30 …) as the default for **every** central-NC family. The
  region's value by the same NOAA rule is Apr 2 / Nov 3 (36 °F: Apr 15 / Oct 26). No planting date depends on it, but it is on
  screen: ⚙ My garden shows all six dates, and `firstFreeze` sets how long a picked warm-season crop counts as maybe still out
  for the ❄️ Frost tonight line. (Corrected 2026-12-03 in part D: an earlier version of this line said only `safe` was used.)
- `gardencare_nc_central.js` items `apr-last-frost` ("about April 15") and `oct-first-frost` ("the third week of October") are a
  county column's 36 °F-type frost dates, about 13 days off the 32 °F medians in either direction. They are quoted honestly, but a
  page showing them beside the anchor dates would show two "last frost" dates two weeks apart.
- Research B §7.3 endive (13 → 5 wk) and §7.2 lima (+2 wk) don't match the Southern Exposure dates they cite (12.3 → 4.3, +3.1).
  Research C's Jun 15 = −19.4 wk FFF should be −19.6. None of these reached a merged file as a number.

## 8. How to check this note

- The NOAA archive above → one row per station of `ANN-TMIN-PRBLST/PRBFST-T{28,32,36}FP{10,50,90}`, 7,305 stations with any
  value, 6,949 with both 32 °F medians. Medians as stated in §1.1 and §5.
- §3 is generated from `gardenpack_nc_central.js` `windows()` with the rule in §1; the research-B column is re-computed with
  research B's own rule and compared with its printed §7.1 (118 of 118 equal).
- `gardencal_frost.js` (part B) computes the same numbers, and `test_garden_cal_frost.js` checks every corrected value in §3 against it. How the worked-out windows compare with NC State's eastern and western calendars: `NOTES_garden_frost_calc.md`.
