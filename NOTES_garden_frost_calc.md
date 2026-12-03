# Garden — worked-out windows against NC State's published ones (plan step 12, part B, 2026-12-03)

`gardencal_frost.js` turns a published region calendar plus a place's two median 32 °F nights into **worked-out** planting
windows (rule in `NOTES_garden_offsets.md` §1; anchors in §1.1). This note checks how close those worked-out windows come to
dates NC State actually publishes. Every table below is the code's own output (`compare()`), and `test_garden_cal_frost.js`
checks that every row and every "off by more than a week" sentence here is what the code says. **No offset was tuned to make
a table look better** (hub, 2026-12-03).

**Nothing on any screen changes because of this note**, and no page loads `gardencal_frost.js` yet.

How to read the tables: **Rule** = the window's two edges as days from the frost dates, measured on NC State's central calendar
(Apr 2 / Nov 3), e.g. "+13 d spring → −112 d fall" = from 13 days after the last spring freeze to 112 days before the first fall
freeze. **How far off** compares the worked-out window with the published one: start and end differences, plus any stretch inside
the window where one plants and the other doesn't. Over 7 days it says **off by more than a week**. All worked-out windows are
**calc**; all published windows are **read** (the three pack files).

## 1. Summary

| Test | Anchors used (spring / fall) | Windows compared | Exact | Within a week | Off by more than a week | Median miss | 90th pct | Worst |
|---|---|---|---|---|---|---|---|---|
| Central → central (round trip) | Apr 2 / Nov 3 | 119 | **119** | 119 | 0 | 0 d | 0 d | 0 d |
| Central → eastern NC, vs NC State's **eastern** calendar (AG-756-02) | Mar 27 / Nov 11 | 118 | 0 | 54 | **64** | 8 d | 8 d | 47 d |
| Central → western NC, vs NC State's **western** calendar (AG-756-03) | Apr 22 / Oct 21 | 97 | 0 | 3 | **94** | 20 d | 71 d | 122 d |

What this says, in plain words:

- **The method itself is exact.** Measured from its own region's frost dates and laid back on them, NC State's central calendar
  comes back window for window (119 of 119). Any miss below comes from the published calendars, not from arithmetic.
- **Eastern NC: worked out is 6–8 days off almost everywhere, because NC State didn't move its dates.** NOAA's coastal-plain
  medians are 6 days earlier in spring and 8 days later in fall than the Piedmont's. So every worked-out window moves 6 days
  earlier (spring edges) or 8 days later (fall edges). NC State's eastern calendar keeps the central dates for 106 of 119 windows
  (its text says coastal gardeners can stretch up to two weeks each way). That is why 63 windows miss by exactly 8 days, 54 by
  exactly 6, and the summary median is 8. The one large miss is **bush snap beans**: NC State's central calendar plants them
  straight through Mar 15 – Sep 30, the eastern one stops Jun 15 – Jul 31, and the worked-out window keeps planting through that
  gap (47 days).
- **Western NC: worked out is usually 3 weeks or more off.** NOAA's mountain medians are 20 days later in spring and 13 days
  earlier in fall than the Piedmont's. NC State's western calendar moves much further, and it also makes the windows
  **shorter**. Compared with the worked-out window, the published one starts a median 10 days later and ends a median 18 days
  earlier in spring; in fall it starts 13 days later and ends 17 days earlier. 48 of 97 windows miss by more than three weeks.
  On top of that, the worked-out pack offers **13 windows NC State's western calendar doesn't have at all**: fall tomatoes,
  peppers, eggplant, celery, chard, cilantro, both peas, southern peas, transplanted lettuce in both seasons, and pole limas'
  short second window. These are mostly warm-season fall plantings that NC State leaves out in the mountains. A frost-date
  shift can't know that.
- **What that means for step 12.** Worked-out windows are honest only as a *starting estimate*. They come within about a week
  where a place's climate differs from the base region mainly by its frost dates (eastern NC). They can be weeks off where it
  differs in other ways too: shorter, cooler summers in the mountains. Where a published regional calendar exists, it should
  win, as the three NC packs now allow. Where it doesn't, the worked-out label ("worked out, not a published date … kept the
  same distance from the frost dates") should stay on every date. A page might add a plain caution such as "can be weeks off
  in the mountains" (a later step's call, not made here).

Items listed below the tables, so nothing is silently dropped:

- **Eastern.** *Published, not worked out:* asparagus crowns in fall (Nov 15 – Dec 31): central has no fall asparagus window,
  so there is nothing to carry over. *Worked out, not published:* cauliflower seed in spring (NC State's eastern calendar has
  transplants only in spring).
- **Western.** *Published, not worked out:* asparagus crowns in fall (as eastern). *Worked out, not published:* the 13 windows
  named above.
- **Cut at the year's edge (eastern):** bush and vining peas open Jan 1 in central NC. With an earlier spring, the worked-out
  window would open Dec 26, so it opens Jan 1, and the window's note says it was cut by 6 days. Before this was fixed, the
  window was dropped.

## 2. Central NC: worked out from Apr 2 / Nov 3 vs NC State's central calendar (AG-756-01)

| Crop | Kind · season | Rule (days from the frost dates, measured on central NC) | NC State central (published) | Worked out | How far off |
|---|---|---|---|---|---|
| Globe artichoke | T · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 15 – Apr 30 | matches |
| Jerusalem artichoke | Tu · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 15 – Apr 30 | matches |
| Arugula | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Feb 1 – Mar 31 | matches |
| Arugula | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Asparagus | C · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 15 – Mar 31 | matches |
| Basil | S · spring | +29 d spring → −95 d fall | May 1 – Jul 31 | May 1 – Jul 31 | matches |
| Basil | T · spring | +29 d spring → −95 d fall | May 1 – Jul 31 | May 1 – Jul 31 | matches |
| Lima beans, bush | S · spring | +13 d spring → −95 d fall | Apr 15 – Jul 31 | Apr 15 – Jul 31 | matches |
| Lima beans, pole | S · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 15 – Jun 14 | matches |
| Lima beans, pole | S · fall | −111 d fall → −95 d fall | Jul 15 – Jul 31 | Jul 15 – Jul 31 | matches |
| Snap beans, bush | S · spring | −18 d spring → −34 d fall | Mar 15 – Sep 30 | Mar 15 – Sep 30 | matches |
| Snap beans, pole | S · spring | −1 d spring → −34 d fall | Apr 1 – Sep 30 | Apr 1 – Sep 30 | matches |
| Beets | S · spring | −32 d spring → +12 d spring | Mar 1 – Apr 14 | Mar 1 – Apr 14 | matches |
| Beets | S · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 15 – Sep 14 | matches |
| Broccoli | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 15 – Apr 14 | matches |
| Broccoli | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Brussels sprouts | T · fall | −125 d fall → −64 d fall | Jul 1 – Aug 31 | Jul 1 – Aug 31 | matches |
| Cabbage | T · spring | −60 d spring → +12 d spring | Feb 1 – Apr 14 | Feb 1 – Apr 14 | matches |
| Cabbage | T · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 15 – Sep 14 | matches |
| Chinese cabbage | S · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 15 – Mar 31 | matches |
| Chinese cabbage | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 1 – Aug 31 | matches |
| Chinese cabbage | T · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 15 – Mar 31 | matches |
| Chinese cabbage | T · fall | −49 d fall → −20 d fall | Sep 15 – Oct 14 | Sep 15 – Oct 14 | matches |
| Carrots | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Feb 1 – Mar 31 | matches |
| Carrots | S · fall | +74 d spring → −50 d fall | Jun 15 – Sep 14 | Jun 15 – Sep 14 | matches |
| Cauliflower | S · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 15 – Apr 14 | matches |
| Cauliflower | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Cauliflower | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 15 – Apr 14 | matches |
| Cauliflower | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Celery | T · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 15 – Mar 31 | matches |
| Celery | T · fall | +74 d spring → −81 d fall | Jun 15 – Aug 14 | Jun 15 – Aug 14 | matches |
| Swiss chard | S · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Mar 1 – Apr 30 | matches |
| Swiss chard | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Swiss chard | T · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Mar 1 – Apr 30 | matches |
| Swiss chard | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Cilantro | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Feb 1 – Mar 31 | matches |
| Cilantro | S · fall | −49 d fall → −34 d fall | Sep 15 – Sep 30 | Sep 15 – Sep 30 | matches |
| Collard greens | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Collard greens | T · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 15 – Sep 14 | matches |
| Collard greens | S · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 15 – Sep 14 | matches |
| Sweet corn | S · spring | −18 d spring → +59 d spring | Mar 15 – May 31 | Mar 15 – May 31 | matches |
| Cucumbers | S · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 15 – Aug 14 | matches |
| Cucumbers | T · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 15 – Aug 14 | matches |
| Dill | S · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 15 – Mar 31 | matches |
| Dill | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Eggplant | T · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 15 – Jun 14 | matches |
| Eggplant | T · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 1 – Aug 31 | matches |
| Florence fennel | S · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Mar 1 – Apr 30 | matches |
| Florence fennel | S · fall | −125 d fall → −64 d fall | Jul 1 – Aug 31 | Jul 1 – Aug 31 | matches |
| Garlic | B · fall | −49 d fall → +27 d fall | Sep 15 – Nov 30 | Sep 15 – Nov 30 | matches |
| Kale | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Kale | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Kale | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Kale | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Kohlrabi | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Kohlrabi | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Kohlrabi | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Kohlrabi | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Leeks | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Leeks | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Lettuce, head | S · spring | −60 d spring → −19 d spring | Feb 1 – Mar 14 | Feb 1 – Mar 14 | matches |
| Lettuce, head | S · fall | −80 d fall → −50 d fall | Aug 15 – Sep 14 | Aug 15 – Sep 14 | matches |
| Lettuce, head | T · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 15 – Apr 30 | matches |
| Lettuce, head | T · fall | −49 d fall → −20 d fall | Sep 15 – Oct 14 | Sep 15 – Oct 14 | matches |
| Lettuce, leaf | S · spring | −60 d spring → +28 d spring | Feb 1 – Apr 30 | Feb 1 – Apr 30 | matches |
| Lettuce, leaf | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Lettuce, leaf | T · spring | −60 d spring → +28 d spring | Feb 1 – Apr 30 | Feb 1 – Apr 30 | matches |
| Lettuce, leaf | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Cantaloupe | S · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 15 – Jul 14 | matches |
| Cantaloupe | T · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 15 – Jul 14 | matches |
| Watermelon | S · spring | +13 d spring → +89 d spring | Apr 15 – Jun 30 | Apr 15 – Jun 30 | matches |
| Watermelon | T · spring | +13 d spring → +89 d spring | Apr 15 – Jun 30 | Apr 15 – Jun 30 | matches |
| Mustard greens | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Mustard greens | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Okra | S · spring | +29 d spring → +59 d spring | May 1 – May 31 | May 1 – May 31 | matches |
| Okra | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 1 – Aug 31 | matches |
| Okra | T · spring | +29 d spring → +59 d spring | May 1 – May 31 | May 1 – May 31 | matches |
| Onions, bulb | S · spring | New Year → −2 d spring | Jan 1 – Mar 31 | Jan 1 – Mar 31 | matches |
| Onions, bulb | S · fall | −94 d fall → year end | Aug 1 – Dec 31 | Aug 1 – Dec 31 | matches |
| Onions, bulb | B · spring | −32 d spring → −2 d spring | Mar 1 – Mar 31 | Mar 1 – Mar 31 | matches |
| Onions, green | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Feb 1 – Mar 31 | matches |
| Onions, green | S · fall | −63 d fall → −50 d fall | Sep 1 – Sep 14 | Sep 1 – Sep 14 | matches |
| Onions, green | T · spring | −32 d spring → −2 d spring | Mar 1 – Mar 31 | Mar 1 – Mar 31 | matches |
| Onions, green | T · fall | −80 d fall → −50 d fall | Aug 15 – Sep 14 | Aug 15 – Sep 14 | matches |
| Pac choi (bok choy) | T · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 15 – Mar 31 | matches |
| Pac choi (bok choy) | T · fall | −80 d fall → −34 d fall | Aug 15 – Sep 30 | Aug 15 – Sep 30 | matches |
| Parsley | S · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 15 – Apr 14 | matches |
| Parsley | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Parsley | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 15 – Apr 14 | matches |
| Parsley | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Parsnips | S · spring | −46 d spring → +42 d spring | Feb 15 – May 14 | Feb 15 – May 14 | matches |
| Parsnips | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Peanuts | S · spring | +29 d spring → +59 d spring | May 1 – May 31 | May 1 – May 31 | matches |
| Peas, bush | S · spring | −91 d spring → +12 d spring | Jan 1 – Apr 14 | Jan 1 – Apr 14 | matches |
| Peas, bush | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Peas, vining | S · spring | −91 d spring → +12 d spring | Jan 1 – Apr 14 | Jan 1 – Apr 14 | matches |
| Peas, vining | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 1 – Sep 30 | matches |
| Southern peas (field peas) | S · spring | −18 d spring → +89 d spring | Mar 15 – Jun 30 | Mar 15 – Jun 30 | matches |
| Southern peas (field peas) | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 1 – Aug 31 | matches |
| Peppers | T · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 15 – Jun 14 | matches |
| Peppers | T · fall | −94 d fall → −81 d fall | Aug 1 – Aug 14 | Aug 1 – Aug 14 | matches |
| Potatoes (Irish) | Tu · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 15 – Mar 31 | matches |
| Sweet potatoes | T · spring | +29 d spring → −112 d fall | May 1 – Jul 14 | May 1 – Jul 14 | matches |
| Pumpkins | S · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 15 – Jul 14 | matches |
| Radishes | S · spring | −60 d spring → +89 d spring | Feb 1 – Jun 30 | Feb 1 – Jun 30 | matches |
| Radishes | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
| Rutabaga | S · spring | −60 d spring → +12 d spring | Feb 1 – Apr 14 | Feb 1 – Apr 14 | matches |
| Rutabaga | S · fall | −125 d fall → −34 d fall | Jul 1 – Sep 30 | Jul 1 – Sep 30 | matches |
| Spinach | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 15 – Jun 30 | matches |
| Spinach | S · fall | −94 d fall → −20 d fall | Aug 1 – Oct 14 | Aug 1 – Oct 14 | matches |
| Summer squash | S · spring | −1 d spring → −81 d fall | Apr 1 – Aug 14 | Apr 1 – Aug 14 | matches |
| Summer squash | T · spring | −1 d spring → −81 d fall | Apr 1 – Aug 14 | Apr 1 – Aug 14 | matches |
| Winter squash | S · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 15 – Aug 14 | matches |
| Winter squash | T · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 15 – Aug 14 | matches |
| Sunflowers | S · spring | −18 d spring → +42 d spring | Mar 15 – May 14 | Mar 15 – May 14 | matches |
| Tomatoes | T · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 15 – Jul 14 | matches |
| Tomatoes | T · fall | −94 d fall → −81 d fall | Aug 1 – Aug 14 | Aug 1 – Aug 14 | matches |
| Turnips | S · spring | −60 d spring → +89 d spring | Feb 1 – Jun 30 | Feb 1 – Jun 30 | matches |
| Turnips | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 1 – Sep 14 | matches |
## 3. Eastern NC: worked out from central NC with the coastal-plain medians (Mar 27 / Nov 11) vs NC State's eastern calendar

Eastern pack: `gardenpack_nc_east.js`. Asparagus there is read without its left-out Feb 1 cell (PDF C, web empty), so its
spring crowns are Feb 15 – Mar 31 on both sides.

| Crop | Kind · season | Rule (days from the frost dates, measured on central NC) | NC State eastern (published) | Worked out | How far off |
|---|---|---|---|---|---|
| Globe artichoke | T · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 9 – Apr 24 | start 6 days early, end 6 days early |
| Jerusalem artichoke | Tu · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 9 – Apr 24 | start 6 days early, end 6 days early |
| Arugula | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Jan 26 – Mar 25 | start 6 days early, end 6 days early |
| Arugula | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Asparagus | C · fall | — | Nov 15 – Dec 31 | — | published, but not worked out here |
| Asparagus | C · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 9 – Mar 25 | start 6 days early, end 6 days early |
| Basil | S · spring | +29 d spring → −95 d fall | May 1 – Jul 31 | Apr 25 – Aug 8 | **start 6 days early, end 8 days late — off by more than a week** |
| Basil | T · spring | +29 d spring → −95 d fall | May 1 – Jul 31 | Apr 25 – Aug 8 | **start 6 days early, end 8 days late — off by more than a week** |
| Lima beans, bush | S · spring | +13 d spring → −95 d fall | Apr 15 – Jul 31 | Apr 9 – Aug 8 | **start 6 days early, end 8 days late — off by more than a week** |
| Lima beans, pole | S · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 9 – Jun 8 | start 6 days early, end 6 days early |
| Lima beans, pole | S · fall | −111 d fall → −95 d fall | Jul 15 – Jul 31 | Jul 23 – Aug 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Snap beans, bush | S · spring | −18 d spring → −34 d fall | Mar 15 – Jun 14 + Aug 1 – Oct 14 | Mar 9 – Oct 8 | **start 6 days early, end 6 days early; worked out it runs on through Jun 15 – Jul 31, when the published calendar has no planting — off by more than a week** |
| Snap beans, pole | S · spring | −1 d spring → −34 d fall | Apr 1 – Oct 14 | Mar 26 – Oct 8 | start 6 days early, end 6 days early |
| Beets | S · spring | −32 d spring → +12 d spring | Mar 1 – Apr 14 | Feb 23 – Apr 8 | start 6 days early, end 6 days early |
| Beets | S · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Broccoli | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 9 – Apr 8 | start 6 days early, end 6 days early |
| Broccoli | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Brussels sprouts | T · fall | −125 d fall → −64 d fall | Jul 1 – Aug 31 | Jul 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Cabbage | T · spring | −60 d spring → +12 d spring | Feb 1 – Apr 14 | Jan 26 – Apr 8 | start 6 days early, end 6 days early |
| Cabbage | T · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Chinese cabbage | S · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 9 – Mar 25 | start 6 days early, end 6 days early |
| Chinese cabbage | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Chinese cabbage | T · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 9 – Mar 25 | start 6 days early, end 6 days early |
| Chinese cabbage | T · fall | −49 d fall → −20 d fall | Sep 15 – Oct 14 | Sep 23 – Oct 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Carrots | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Jan 26 – Mar 25 | start 6 days early, end 6 days early |
| Carrots | S · fall | +74 d spring → −50 d fall | Jun 15 – Sep 14 | Jun 9 – Sep 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Cauliflower | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 9 – Apr 8 | start 6 days early, end 6 days early |
| Cauliflower | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Cauliflower | S · spring | −46 d spring → +12 d spring | — | Feb 9 – Apr 8 | worked out, but the published calendar has no such window |
| Cauliflower | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Celery | T · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 9 – Mar 25 | start 6 days early, end 6 days early |
| Celery | T · fall | +74 d spring → −81 d fall | Jun 15 – Aug 14 | Jun 9 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Swiss chard | S · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Feb 23 – Apr 24 | start 6 days early, end 6 days early |
| Swiss chard | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Swiss chard | T · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Feb 23 – Apr 24 | start 6 days early, end 6 days early |
| Swiss chard | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Cilantro | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Jan 26 – Mar 25 | start 6 days early, end 6 days early |
| Cilantro | S · fall | −49 d fall → −34 d fall | Sep 15 – Oct 14 | Sep 23 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Collard greens | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Collard greens | T · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Collard greens | S · fall | −111 d fall → −50 d fall | Jul 15 – Sep 14 | Jul 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Sweet corn | S · spring | −18 d spring → +59 d spring | Mar 15 – May 31 | Mar 9 – May 25 | start 6 days early, end 6 days early |
| Cucumbers | S · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 9 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Cucumbers | T · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 9 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Dill | S · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 9 – Mar 25 | start 6 days early, end 6 days early |
| Dill | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Eggplant | T · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 9 – Jun 8 | start 6 days early, end 6 days early |
| Eggplant | T · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Florence fennel | S · spring | −32 d spring → +28 d spring | Mar 1 – Apr 30 | Feb 23 – Apr 24 | start 6 days early, end 6 days early |
| Florence fennel | S · fall | −125 d fall → −64 d fall | Jul 1 – Aug 31 | Jul 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Garlic | B · fall | −49 d fall → +27 d fall | Sep 15 – Nov 30 | Sep 23 – Dec 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Kale | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Kale | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Kale | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Kale | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Kohlrabi | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Kohlrabi | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Kohlrabi | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Kohlrabi | T · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Leeks | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Leeks | T · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Lettuce, head | S · spring | −60 d spring → −19 d spring | Feb 1 – Mar 14 | Jan 26 – Mar 8 | start 6 days early, end 6 days early |
| Lettuce, head | S · fall | −80 d fall → −50 d fall | Aug 15 – Sep 14 | Aug 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Lettuce, head | T · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 9 – Apr 24 | start 6 days early, end 6 days early |
| Lettuce, head | T · fall | −49 d fall → −20 d fall | Sep 15 – Oct 14 | Sep 23 – Oct 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Lettuce, leaf | S · spring | −60 d spring → +28 d spring | Feb 1 – Apr 30 | Jan 26 – Apr 24 | start 6 days early, end 6 days early |
| Lettuce, leaf | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Lettuce, leaf | T · spring | −60 d spring → +28 d spring | Feb 1 – Apr 30 | Jan 26 – Apr 24 | start 6 days early, end 6 days early |
| Lettuce, leaf | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Cantaloupe | S · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 9 – Jul 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Cantaloupe | T · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 9 – Jul 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Watermelon | S · spring | +13 d spring → +89 d spring | Apr 15 – Jun 30 | Apr 9 – Jun 24 | start 6 days early, end 6 days early |
| Watermelon | T · spring | +13 d spring → +89 d spring | Apr 15 – Jun 30 | Apr 9 – Jun 24 | start 6 days early, end 6 days early |
| Mustard greens | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Mustard greens | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Okra | S · spring | +29 d spring → +59 d spring | May 1 – May 31 | Apr 25 – May 25 | start 6 days early, end 6 days early |
| Okra | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Okra | T · spring | +29 d spring → +59 d spring | May 1 – May 31 | Apr 25 – May 25 | start 6 days early, end 6 days early |
| Onions, bulb | S · spring | New Year → −2 d spring | Jan 1 – Mar 31 | Jan 1 – Mar 25 | start matches, end 6 days early |
| Onions, bulb | S · fall | −94 d fall → year end | Aug 1 – Dec 31 | Aug 9 – Dec 31 | **start 8 days late, end matches — off by more than a week** |
| Onions, bulb | B · spring | −32 d spring → −2 d spring | Mar 1 – Mar 31 | Feb 23 – Mar 25 | start 6 days early, end 6 days early |
| Onions, green | S · spring | −60 d spring → −2 d spring | Feb 1 – Mar 31 | Jan 26 – Mar 25 | start 6 days early, end 6 days early |
| Onions, green | S · fall | −63 d fall → −50 d fall | Sep 1 – Sep 14 | Sep 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Onions, green | T · spring | −32 d spring → −2 d spring | Mar 1 – Mar 31 | Feb 23 – Mar 25 | start 6 days early, end 6 days early |
| Onions, green | T · fall | −80 d fall → −50 d fall | Aug 15 – Sep 14 | Aug 23 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Pac choi (bok choy) | T · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Mar 9 – Mar 25 | start 6 days early, end 6 days early |
| Pac choi (bok choy) | T · fall | −80 d fall → −34 d fall | Aug 15 – Sep 30 | Aug 23 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Parsley | S · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 9 – Apr 8 | start 6 days early, end 6 days early |
| Parsley | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Parsley | T · spring | −46 d spring → +12 d spring | Feb 15 – Apr 14 | Feb 9 – Apr 8 | start 6 days early, end 6 days early |
| Parsley | T · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Parsnips | S · spring | −46 d spring → +42 d spring | Feb 15 – May 14 | Feb 9 – May 8 | start 6 days early, end 6 days early |
| Parsnips | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Peanuts | S · spring | +29 d spring → +59 d spring | May 1 – May 31 | Apr 25 – May 25 | start 6 days early, end 6 days early |
| Peas, bush | S · spring | −91 d spring → +12 d spring (cut at the year's edge) | Jan 1 – Mar 31 | Jan 1 – Apr 8 | **start matches, end 8 days late — off by more than a week** |
| Peas, bush | S · fall | −94 d fall → −34 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 8 | **start 8 days late, end 6 days early — off by more than a week** |
| Peas, vining | S · spring | −91 d spring → +12 d spring (cut at the year's edge) | Jan 1 – Mar 31 | Jan 1 – Apr 8 | **start matches, end 8 days late — off by more than a week** |
| Peas, vining | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Aug 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Southern peas (field peas) | S · spring | −18 d spring → +89 d spring | Mar 15 – Jun 30 | Mar 9 – Jun 24 | start 6 days early, end 6 days early |
| Southern peas (field peas) | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Aug 9 – Sep 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Peppers | T · spring | +13 d spring → +73 d spring | Apr 15 – Jun 14 | Apr 9 – Jun 8 | start 6 days early, end 6 days early |
| Peppers | T · fall | −94 d fall → −81 d fall | Aug 1 – Aug 14 | Aug 9 – Aug 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Potatoes (Irish) | Tu · spring | −46 d spring → −2 d spring | Feb 15 – Mar 31 | Feb 9 – Mar 25 | start 6 days early, end 6 days early |
| Sweet potatoes | T · spring | +29 d spring → −112 d fall | May 1 – Jul 14 | Apr 25 – Jul 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Pumpkins | S · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 9 – Jul 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Radishes | S · spring | −60 d spring → +89 d spring | Feb 1 – Jun 30 | Jan 26 – Jun 24 | start 6 days early, end 6 days early |
| Radishes | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Rutabaga | S · spring | −60 d spring → +12 d spring | Feb 1 – Apr 14 | Jan 26 – Apr 8 | start 6 days early, end 6 days early |
| Rutabaga | S · fall | −125 d fall → −34 d fall | Jul 1 – Sep 30 | Jul 9 – Oct 8 | **start 8 days late, end 8 days late — off by more than a week** |
| Spinach | S · spring | −46 d spring → +89 d spring | Feb 15 – Jun 30 | Feb 9 – Jun 24 | start 6 days early, end 6 days early |
| Spinach | S · fall | −94 d fall → −20 d fall | Aug 1 – Oct 14 | Aug 9 – Oct 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Summer squash | S · spring | −1 d spring → −81 d fall | Apr 1 – Aug 14 | Mar 26 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Summer squash | T · spring | −1 d spring → −81 d fall | Apr 1 – Aug 14 | Mar 26 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Winter squash | S · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 9 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Winter squash | T · spring | +13 d spring → −81 d fall | Apr 15 – Aug 14 | Apr 9 – Aug 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Sunflowers | S · spring | −18 d spring → +42 d spring | Mar 15 – May 14 | Mar 9 – May 8 | start 6 days early, end 6 days early |
| Tomatoes | T · spring | +13 d spring → −112 d fall | Apr 15 – Jul 14 | Apr 9 – Jul 22 | **start 6 days early, end 8 days late — off by more than a week** |
| Tomatoes | T · fall | −94 d fall → −81 d fall | Aug 1 – Aug 14 | Aug 9 – Aug 22 | **start 8 days late, end 8 days late — off by more than a week** |
| Turnips | S · spring | −60 d spring → +89 d spring | Feb 1 – Jun 30 | Jan 26 – Jun 24 | start 6 days early, end 6 days early |
| Turnips | S · fall | −94 d fall → −50 d fall | Aug 1 – Sep 14 | Aug 9 – Sep 22 | **start 8 days late, end 8 days late — off by more than a week** |
## 4. Western NC: worked out from central NC with the mountain medians (Apr 22 / Oct 21) vs NC State's western calendar

Western pack: `gardenpack_nc_west.js`.

| Crop | Kind · season | Rule (days from the frost dates, measured on central NC) | NC State western (published) | Worked out | How far off |
|---|---|---|---|---|---|
| Globe artichoke | T · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Apr 4 – May 20 | **start 20 days late, end 20 days late — off by more than a week** |
| Jerusalem artichoke | Tu · spring | −18 d spring → +28 d spring | Mar 15 – Apr 30 | Apr 4 – May 20 | **start 20 days late, end 20 days late — off by more than a week** |
| Arugula | S · spring | −60 d spring → −2 d spring | Apr 1 – Apr 30 | Feb 21 – Apr 20 | **start 39 days early, end 10 days early — off by more than a week** |
| Arugula | S · fall | −94 d fall → −34 d fall | Aug 1 – Sep 30 | Jul 19 – Sep 17 | **start 13 days early, end 13 days early — off by more than a week** |
| Asparagus | C · fall | — | Nov 15 – Dec 31 | — | published, but not worked out here |
| Asparagus | C · spring | −46 d spring → −2 d spring | Mar 15 – May 14 | Mar 7 – Apr 20 | **start 8 days early, end 24 days early — off by more than a week** |
| Basil | S · spring | +29 d spring → −95 d fall | May 15 – Jul 31 | May 21 – Jul 18 | **start 6 days late, end 13 days early — off by more than a week** |
| Basil | T · spring | +29 d spring → −95 d fall | May 15 – Jul 31 | May 21 – Jul 18 | **start 6 days late, end 13 days early — off by more than a week** |
| Lima beans, bush | S · spring | +13 d spring → −95 d fall | May 1 – Jun 14 | May 5 – Jul 18 | **start 4 days late, end 34 days late — off by more than a week** |
| Lima beans, pole | S · spring | +13 d spring → +73 d spring | May 1 – Jun 14 | May 5 – Jul 1 | **start 4 days late, end 17 days late — off by more than a week** |
| Lima beans, pole | S · fall | −111 d fall → −95 d fall | — | Jul 2 – Jul 18 | worked out, but the published calendar has no such window |
| Snap beans, bush | S · spring | −18 d spring → −34 d fall | May 1 – Jul 14 | Apr 4 – Sep 17 | **start 27 days early, end 65 days late — off by more than a week** |
| Snap beans, pole | S · spring | −1 d spring → −34 d fall | May 1 – Jul 14 | Apr 21 – Sep 17 | **start 10 days early, end 65 days late — off by more than a week** |
| Beets | S · spring | −32 d spring → +12 d spring | Apr 1 – May 14 | Mar 21 – May 4 | **start 11 days early, end 10 days early — off by more than a week** |
| Beets | S · fall | −111 d fall → −50 d fall | Jul 1 – Jul 31 | Jul 2 – Sep 1 | **start 1 day late, end 32 days late — off by more than a week** |
| Broccoli | T · spring | −46 d spring → +12 d spring | Apr 15 – May 31 | Mar 7 – May 4 | **start 39 days early, end 27 days early — off by more than a week** |
| Broccoli | T · fall | −94 d fall → −50 d fall | Jul 15 – Aug 14 | Jul 19 – Sep 1 | **start 4 days late, end 18 days late — off by more than a week** |
| Brussels sprouts | T · fall | −125 d fall → −64 d fall | Jul 1 – Jul 31 | Jun 18 – Aug 18 | **start 13 days early, end 18 days late — off by more than a week** |
| Cabbage | T · spring | −60 d spring → +12 d spring | Mar 1 – Apr 14 | Feb 21 – May 4 | **start 8 days early, end 20 days late — off by more than a week** |
| Cabbage | T · fall | −111 d fall → −50 d fall | Jul 1 – Aug 14 | Jul 2 – Sep 1 | **start 1 day late, end 18 days late — off by more than a week** |
| Chinese cabbage | S · spring | −18 d spring → −2 d spring | Apr 1 – Apr 30 | Apr 4 – Apr 20 | **start 3 days late, end 10 days early — off by more than a week** |
| Chinese cabbage | S · fall | −94 d fall → −64 d fall | Aug 1 – Aug 31 | Jul 19 – Aug 18 | **start 13 days early, end 13 days early — off by more than a week** |
| Chinese cabbage | T · fall | −49 d fall → −20 d fall | Aug 1 – Aug 31 | Sep 2 – Oct 1 | **start 32 days late, end 31 days late — off by more than a week** |
| Chinese cabbage | T · spring | −18 d spring → −2 d spring | Apr 1 – Apr 30 | Apr 4 – Apr 20 | **start 3 days late, end 10 days early — off by more than a week** |
| Carrots | S · spring | −60 d spring → −2 d spring | Mar 1 – May 31 | Feb 21 – Apr 20 | **start 8 days early, end 41 days early — off by more than a week** |
| Carrots | S · fall | +74 d spring → −50 d fall | Jul 15 – Aug 14 | Jul 5 – Sep 1 | **start 10 days early, end 18 days late — off by more than a week** |
| Cauliflower | S · spring | −46 d spring → +12 d spring | Apr 1 – Apr 30 | Mar 7 – May 4 | **start 25 days early, end 4 days late — off by more than a week** |
| Cauliflower | S · fall | −94 d fall → −34 d fall | Jul 15 – Aug 14 | Jul 19 – Sep 17 | **start 4 days late, end 34 days late — off by more than a week** |
| Cauliflower | T · spring | −46 d spring → +12 d spring | Apr 1 – Apr 30 | Mar 7 – May 4 | **start 25 days early, end 4 days late — off by more than a week** |
| Cauliflower | T · fall | −94 d fall → −34 d fall | Jul 15 – Aug 14 | Jul 19 – Sep 17 | **start 4 days late, end 34 days late — off by more than a week** |
| Celery | T · spring | −46 d spring → −2 d spring | Apr 15 – Jun 30 | Mar 7 – Apr 20 | **start 39 days early, end 71 days early — off by more than a week** |
| Celery | T · fall | +74 d spring → −81 d fall | — | Jul 5 – Aug 1 | worked out, but the published calendar has no such window |
| Swiss chard | S · spring | −32 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 21 – May 20 | **start 6 days late, end 20 days late — off by more than a week** |
| Swiss chard | S · fall | −94 d fall → −50 d fall | — | Jul 19 – Sep 1 | worked out, but the published calendar has no such window |
| Swiss chard | T · spring | −32 d spring → +28 d spring | Mar 15 – Apr 30 | Mar 21 – May 20 | **start 6 days late, end 20 days late — off by more than a week** |
| Swiss chard | T · fall | −94 d fall → −50 d fall | — | Jul 19 – Sep 1 | worked out, but the published calendar has no such window |
| Cilantro | S · spring | −60 d spring → −2 d spring | Apr 1 – Jun 30 | Feb 21 – Apr 20 | **start 39 days early, end 71 days early — off by more than a week** |
| Cilantro | S · fall | −49 d fall → −34 d fall | — | Sep 2 – Sep 17 | worked out, but the published calendar has no such window |
| Collard greens | S · spring | −111 d fall → −50 d fall | Apr 1 – Aug 14 | Jul 2 – Sep 1 | **start 92 days late, end 18 days late — off by more than a week** |
| Collard greens | T · spring | −46 d spring → +89 d spring + −111 d fall → −50 d fall | Apr 1 – Aug 14 | Mar 7 – Jul 1 + Jul 2 – Sep 1 | **start 25 days early, end 18 days late — off by more than a week** |
| Sweet corn | S · spring | −18 d spring → +59 d spring | Apr 15 – Jun 30 | Apr 4 – Jun 20 | **start 11 days early, end 10 days early — off by more than a week** |
| Cucumbers | S · spring | +13 d spring → −81 d fall | May 15 – Jul 31 | May 5 – Aug 1 | **start 10 days early, end 1 day late — off by more than a week** |
| Cucumbers | T · spring | +13 d spring → −81 d fall | May 15 – Jul 31 | May 5 – Aug 1 | **start 10 days early, end 1 day late — off by more than a week** |
| Dill | S · spring | −18 d spring → −2 d spring | Apr 1 – May 14 | Apr 4 – Apr 20 | **start 3 days late, end 24 days early — off by more than a week** |
| Dill | S · fall | −94 d fall → −50 d fall | Aug 1 – Aug 31 | Jul 19 – Sep 1 | **start 13 days early, end 1 day late — off by more than a week** |
| Eggplant | T · spring | +13 d spring → +73 d spring | May 15 – Jul 14 | May 5 – Jul 4 | **start 10 days early, end 10 days early — off by more than a week** |
| Eggplant | T · fall | −94 d fall → −64 d fall | — | Jul 19 – Aug 18 | worked out, but the published calendar has no such window |
| Florence fennel | S · spring | −32 d spring → +28 d spring | Apr 1 – Apr 30 | Mar 21 – May 20 | **start 11 days early, end 20 days late — off by more than a week** |
| Florence fennel | S · fall | −125 d fall → −64 d fall | Jul 15 – Aug 14 | Jun 18 – Aug 18 | **start 27 days early, end 4 days late — off by more than a week** |
| Garlic | B · fall | −49 d fall → +27 d fall | Sep 1 – Nov 14 | Sep 2 – Nov 17 | start 1 day late, end 3 days late |
| Kale | S · spring | −46 d spring → +89 d spring | Mar 15 – Apr 30 | Mar 7 – Jul 18 | **start 8 days early, end 79 days late — off by more than a week** |
| Kale | S · fall | −94 d fall → −34 d fall | Aug 1 – Aug 31 | Jul 19 – Sep 17 | **start 13 days early, end 17 days late — off by more than a week** |
| Kale | T · spring | −46 d spring → +89 d spring | Mar 15 – Apr 30 | Mar 7 – Jul 18 | **start 8 days early, end 79 days late — off by more than a week** |
| Kale | T · fall | −94 d fall → −34 d fall | Aug 1 – Aug 31 | Jul 19 – Sep 17 | **start 13 days early, end 17 days late — off by more than a week** |
| Kohlrabi | S · spring | −46 d spring → +89 d spring + −94 d fall → −50 d fall | Apr 1 – Jun 14 + Jul 15 – Aug 14 | Mar 7 – Jul 18 + Jul 19 – Sep 1 | **start 25 days early, end 18 days late; worked out it runs on through Jun 15 – Jul 14, when the published calendar has no planting — off by more than a week** |
| Kohlrabi | T · spring | −46 d spring → +89 d spring + −94 d fall → −50 d fall | Apr 1 – Jun 14 + Jul 15 – Aug 14 | Mar 7 – Jul 18 + Jul 19 – Sep 1 | **start 25 days early, end 18 days late; worked out it runs on through Jun 15 – Jul 14, when the published calendar has no planting — off by more than a week** |
| Leeks | S · spring | −46 d spring → +89 d spring | Apr 1 – Jul 31 | Mar 7 – Jul 20 | **start 25 days early, end 11 days early — off by more than a week** |
| Leeks | T · spring | −46 d spring → +89 d spring | Apr 1 – Jul 31 | Mar 7 – Jul 20 | **start 25 days early, end 11 days early — off by more than a week** |
| Lettuce, head | S · spring | −60 d spring → −19 d spring | Mar 15 – Apr 30 | Feb 21 – Apr 3 | **start 22 days early, end 27 days early — off by more than a week** |
| Lettuce, head | S · fall | −80 d fall → −50 d fall | Jul 15 – Aug 31 | Aug 2 – Sep 1 | **start 18 days late, end 1 day late — off by more than a week** |
| Lettuce, head | T · spring | −18 d spring → +28 d spring | — | Apr 4 – May 20 | worked out, but the published calendar has no such window |
| Lettuce, head | T · fall | −49 d fall → −20 d fall | — | Sep 2 – Oct 1 | worked out, but the published calendar has no such window |
| Lettuce, leaf | S · spring | −60 d spring → +28 d spring | Mar 15 – Apr 14 | Feb 21 – May 20 | **start 22 days early, end 36 days late — off by more than a week** |
| Lettuce, leaf | S · fall | −94 d fall → −34 d fall | Jul 15 – Aug 31 | Jul 19 – Sep 17 | **start 4 days late, end 17 days late — off by more than a week** |
| Lettuce, leaf | T · spring | −60 d spring → +28 d spring | Mar 15 – Apr 14 | Feb 21 – May 20 | **start 22 days early, end 36 days late — off by more than a week** |
| Lettuce, leaf | T · fall | −94 d fall → −34 d fall | Jul 15 – Aug 31 | Jul 19 – Sep 17 | **start 4 days late, end 17 days late — off by more than a week** |
| Cantaloupe | S · spring | +13 d spring → −112 d fall | May 15 – Jul 14 | May 5 – Jul 1 | **start 10 days early, end 13 days early — off by more than a week** |
| Cantaloupe | T · spring | +13 d spring → −112 d fall | May 15 – Jul 14 | May 5 – Jul 1 | **start 10 days early, end 13 days early — off by more than a week** |
| Watermelon | S · spring | +13 d spring → +89 d spring | May 15 – Jun 30 | May 5 – Jul 20 | **start 10 days early, end 20 days late — off by more than a week** |
| Watermelon | T · spring | +13 d spring → +89 d spring | May 15 – Jun 30 | May 5 – Jul 20 | **start 10 days early, end 20 days late — off by more than a week** |
| Mustard greens | S · spring | −46 d spring → +89 d spring + −94 d fall → −34 d fall | Mar 15 – Jun 30 + Jul 15 – Sep 14 | Mar 7 – Jul 18 + Jul 19 – Sep 17 | **start 8 days early, end 3 days late; worked out it runs on through Jul 1 – Jul 14, when the published calendar has no planting — off by more than a week** |
| Okra | S · spring | +29 d spring → +59 d spring + −94 d fall → −64 d fall | May 15 – Jul 31 | May 21 – Jun 20 + Jul 19 – Aug 18 | **start 6 days late, end 18 days late; worked out it leaves out Jun 21 – Jul 18, when the published calendar plants — off by more than a week** |
| Okra | T · spring | +29 d spring → +59 d spring | May 15 – Jul 31 | May 21 – Jun 20 | **start 6 days late, end 41 days early — off by more than a week** |
| Onions, bulb | S · spring | New Year → −2 d spring | Feb 15 – Mar 31 | Jan 1 – Apr 20 | **start 45 days early, end 20 days late — off by more than a week** |
| Onions, bulb | S · fall | −94 d fall → year end | Aug 1 – Aug 31 | Jul 19 – Dec 31 | **start 13 days early, end 122 days late — off by more than a week** |
| Onions, bulb | B · spring | −32 d spring → −2 d spring | Mar 1 – Mar 31 | Mar 21 – Apr 20 | **start 20 days late, end 20 days late — off by more than a week** |
| Onions, green | S · spring | −60 d spring → −2 d spring | Feb 15 – Apr 14 | Feb 21 – Apr 20 | start 6 days late, end 6 days late |
| Onions, green | S · fall | −63 d fall → −50 d fall | Sep 1 – Sep 14 | Aug 19 – Sep 1 | **start 13 days early, end 13 days early — off by more than a week** |
| Onions, green | T · spring | −32 d spring → −2 d spring | Mar 1 – Apr 14 | Mar 21 – Apr 20 | **start 20 days late, end 6 days late — off by more than a week** |
| Onions, green | T · fall | −80 d fall → −50 d fall | Aug 15 – Sep 30 | Aug 2 – Sep 1 | **start 13 days early, end 29 days early — off by more than a week** |
| Pac choi (bok choy) | T · spring | −18 d spring → −2 d spring | Mar 15 – Mar 31 | Apr 4 – Apr 20 | **start 20 days late, end 20 days late — off by more than a week** |
| Pac choi (bok choy) | T · fall | −80 d fall → −34 d fall | Aug 15 – Sep 30 | Aug 2 – Sep 17 | **start 13 days early, end 13 days early — off by more than a week** |
| Parsley | S · spring | −46 d spring → +12 d spring + −94 d fall → −34 d fall | Apr 1 – Aug 14 | Mar 7 – May 4 + Jul 19 – Sep 17 | **start 25 days early, end 34 days late; worked out it leaves out May 5 – Jul 18, when the published calendar plants — off by more than a week** |
| Parsley | T · spring | −46 d spring → +12 d spring + −94 d fall → −34 d fall | Apr 1 – Aug 14 | Mar 7 – May 4 + Jul 19 – Sep 17 | **start 25 days early, end 34 days late; worked out it leaves out May 5 – Jul 18, when the published calendar plants — off by more than a week** |
| Parsnips | S · spring | −46 d spring → +42 d spring + −94 d fall → −34 d fall | Apr 1 – Aug 14 | Mar 7 – Jun 3 + Jul 19 – Sep 17 | **start 25 days early, end 34 days late; worked out it leaves out Jun 4 – Jul 18, when the published calendar plants — off by more than a week** |
| Peanuts | S · spring | +29 d spring → +59 d spring | May 1 – May 31 | May 21 – Jun 20 | **start 20 days late, end 20 days late — off by more than a week** |
| Peas, bush | S · spring | −91 d spring → +12 d spring | Feb 15 – Apr 14 | Jan 21 – May 4 | **start 25 days early, end 20 days late — off by more than a week** |
| Peas, bush | S · fall | −94 d fall → −34 d fall | — | Jul 19 – Sep 17 | worked out, but the published calendar has no such window |
| Peas, vining | S · spring | −91 d spring → +12 d spring | Feb 15 – Apr 14 | Jan 21 – May 4 | **start 25 days early, end 20 days late — off by more than a week** |
| Peas, vining | S · fall | −94 d fall → −34 d fall | — | Jul 19 – Sep 17 | worked out, but the published calendar has no such window |
| Southern peas (field peas) | S · spring | −18 d spring → +89 d spring | May 1 – Jun 30 | Apr 4 – Jul 18 | **start 27 days early, end 18 days late — off by more than a week** |
| Southern peas (field peas) | S · fall | −94 d fall → −64 d fall | — | Jul 19 – Aug 18 | worked out, but the published calendar has no such window |
| Peppers | T · spring | +13 d spring → +73 d spring | May 15 – Jun 30 | May 5 – Jul 4 | **start 10 days early, end 4 days late — off by more than a week** |
| Peppers | T · fall | −94 d fall → −81 d fall | — | Jul 19 – Aug 1 | worked out, but the published calendar has no such window |
| Potatoes (Irish) | Tu · spring | −46 d spring → −2 d spring | Mar 15 – Apr 14 | Mar 7 – Apr 20 | **start 8 days early, end 6 days late — off by more than a week** |
| Sweet potatoes | T · spring | +29 d spring → −112 d fall | Jun 1 – Jun 30 | May 21 – Jul 1 | **start 11 days early, end 1 day late — off by more than a week** |
| Pumpkins | S · spring | +13 d spring → −112 d fall | May 15 – Jun 30 | May 5 – Jul 1 | **start 10 days early, end 1 day late — off by more than a week** |
| Radishes | S · spring | −60 d spring → +89 d spring | Mar 1 – Apr 30 | Feb 21 – Jul 18 | **start 8 days early, end 79 days late — off by more than a week** |
| Radishes | S · fall | −94 d fall → −50 d fall | Aug 1 – Aug 31 | Jul 19 – Sep 1 | **start 13 days early, end 1 day late — off by more than a week** |
| Rutabaga | S · spring | −60 d spring → +12 d spring | Mar 1 – Apr 14 | Feb 21 – May 4 | **start 8 days early, end 20 days late — off by more than a week** |
| Rutabaga | S · fall | −125 d fall → −34 d fall | Jul 15 – Aug 14 | Jun 18 – Sep 17 | **start 27 days early, end 34 days late — off by more than a week** |
| Spinach | S · spring | −46 d spring → +89 d spring | Mar 1 – May 31 | Mar 7 – Jul 18 | **start 6 days late, end 48 days late — off by more than a week** |
| Spinach | S · fall | −94 d fall → −20 d fall | Aug 1 – Aug 31 | Jul 19 – Oct 1 | **start 13 days early, end 31 days late — off by more than a week** |
| Summer squash | S · spring | −1 d spring → −81 d fall | May 15 – Jul 31 | Apr 21 – Aug 1 | **start 24 days early, end 1 day late — off by more than a week** |
| Summer squash | T · spring | −1 d spring → −81 d fall | May 15 – Jul 31 | Apr 21 – Aug 1 | **start 24 days early, end 1 day late — off by more than a week** |
| Winter squash | S · spring | +13 d spring → −81 d fall | May 15 – Jun 30 | May 5 – Aug 1 | **start 10 days early, end 32 days late — off by more than a week** |
| Winter squash | T · spring | +13 d spring → −81 d fall | May 15 – Jun 30 | May 5 – Aug 1 | **start 10 days early, end 32 days late — off by more than a week** |
| Sunflowers | S · spring | −18 d spring → +42 d spring | Mar 15 – May 14 | Apr 4 – Jun 3 | **start 20 days late, end 20 days late — off by more than a week** |
| Tomatoes | T · spring | +13 d spring → −112 d fall | May 1 – Jun 30 | May 5 – Jul 1 | start 4 days late, end 1 day late |
| Tomatoes | T · fall | −94 d fall → −81 d fall | — | Jul 19 – Aug 1 | worked out, but the published calendar has no such window |
| Turnips | S · spring | −60 d spring → +89 d spring + −94 d fall → −50 d fall | Mar 1 – Apr 30 + Jul 15 – Aug 14 | Feb 21 – Jul 18 + Jul 19 – Sep 1 | **start 8 days early, end 18 days late; worked out it runs on through May 1 – Jul 14, when the published calendar has no planting — off by more than a week** |
## 5. Choices in `gardencal_frost.js` worth knowing

- **Only NC State's windows are carried over.** `gardenpack_nc_central_extra.js` (the 15 crops NC State leaves out) is not a
  base for worked-out windows. Its dates were worked out by research B from its Apr 15 / Oct 21 anchor, with guesses mixed in
  (`NOTES_garden_offsets.md` §5). Re-laying a guess on another place would make a second-hand guess look worked out. If wanted
  later, §5's corrected offsets can feed it crop by crop, with the guess label kept.
- **Days to harvest, spacing and the indoors (\*\*) mark stay on the worked-out crops.** These are NC State's figures for central
  NC. They are the same on all three NC State tables, but they are not frost-dependent and are not re-checked for other places.
- **The worked-out crops carry no NC State cells** (`ncs.cells` is removed). `gardengh.js` reads cells directly (its
  `cells()` helper) to place its greenhouse and cover rows. Leaving central's cells on a worked-out crop would have put
  central-NC half-months on another place's screen without a label.
- **`gardengh.js`'s fixed-date rows** (heat-mat and jug dates) were worked out from central NC's dates and weather. They are
  not touched here and would need re-deriving per region (`NOTES_garden_offsets.md` §2).
- **Year's edge.** The published tables run Jan 1 – Dec 31. A worked-out window reaching past either end is cut there, and its
  note says by how many days. A window falling wholly outside the year is listed in `skipped` with why. The bulb-onion seed
  window that wraps New Year keeps its Dec 31 / Jan 1 cut and is not shifted.
- **A spring window that would run into the same crop's fall window** is cut the day before the fall one opens, and says so.
- **Matching in `compare()`** is by overlap within a crop and code, so a window that changes season label at the Jun 15 split
  still meets its partner. A worked-out window spanning two published ones is one row whose gap counts as the miss.
