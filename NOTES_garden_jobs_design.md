# Garden step 7: family jobs and the calendar. Design note (STAGE 1, for the hub's yes)

Branch `claude/garden-jobs-design`, cut from `origin/main` aaf1db31. No code was written. File references are to that commit.
Read: repo `CLAUDE.md`; PLAN §1 (Jobs for people, Family calendar, 🔴 NOW), §4.1, §4.6, §4.11, §4.13, §4.14;
`seasons.js`, `seasonkid.js`, `tripjobs.js`, `tripkid.js`, `garden.js`, the SEASONKID, TRIPKID, GARDEN, EVHOLD and Kids' Corner
code in `index.html`, and the tests that pin them.

---

## 0. The idea in five lines

- Each sent job gets one record, **`garden/jobs/<jid>`**, written on Mom's or Dad's tap from 📅 This week. The job's one home is
  This week (§4.1); every other place shows a copy that points back with `gd:"<jid>"`.
- The copies: `momday/<iso>/todos/gd<jid>`, `dadday/<iso>/todos/gd<jid>`, `gardenJobs/<kid>/<jid>` (the plan's node, §4.13) and
  `calendar/events/<evId>`.
- **One new door**, in a new file `gardenjobs.js`. It writes one multi-path update, and `GJ_OK` refuses any path that is not one of
  those five.
- Ticks come back the way trips does it (`tripjobs.js:244-264`). While the Garden page is open on Mom's or Dad's device, a ticked
  copy marks the garden line done. It calls the **existing garden write** through a small hook in `garden.js`, so the write goes
  through `garden.js put()`, `GD_OK` and its validators. Nothing is ever paid this way.
- The kid's page is a second new file, `gardenkid.js`, loaded on the kids' tab by a hook of about 0.8 KB in `index.html`. It reads
  `gardenJobs/<that kid>` only. It never reads `garden/` and never loads `garden.js`.

---

## 1. Which garden lines can become a job

Only a line that is **drawn on This week right now**. The 📤 Send button exists only on those lines, so no job can be made up.

| This week line | Where it is drawn | Its id today | Becomes a job? |
|---|---|---|---|
| A start / sow / plant-out line: ⏰ last call, ✅ do now, 🔜 coming up, 🕰 still time | `lineHTML` garden.js:559-576 | `crop\|ck\|year` (lineMap, :562) | **Yes** |
| 🌧 Missed: the window has closed | same | same | **No.** Its window has closed, so there is nothing to do this week. Its "next chance" becomes a line of its own when that window opens. |
| 🌱 Growing now: a seedling's next step (late, due or soon), and the folded "later on" steps | `growHTML` :433-441 | `pid` + `step` (`gdnStepAsk`, :851) | **Yes** |
| 🧰 Steps to do: an upkeep line or one of her own steps that is due or soon | `upItemHTML` :1886-1902 | `crop\|key\|pid` or `crop\|key\|year` (upMap, :1888) | **Yes** |
| 👀 Watch for: pests and disease | :1880-1882 | (none; there is no Done) | **No.** It has no Done, so there is nothing to tick back. |

So the hub's pick stands, minus 🌧 missed and 👀 watch lines (reasons above).

---

## 2. To my list / to Dad's list

**Who may send:** Mom or Dad (`can()`, garden.js:997). On a kid's device nothing renders, because the Garden page itself is
"🔒 Mom and Dad only" (index.html:8555).

**The garden-side record**: a new node under `garden/`, so it needs the hub's OK (see §6):

```
garden/jobs/<jid>  {k:"s"|"g"|"u", t, to:"mom"|"dad"|<kidId>|"cal", day:"YYYY-MM-DD", by:"mom"|"dad", ts,
                    crop, key?, year?, pid?, step?, season?, how?, f?,     ← exactly what the garden's own Done write needs
                    ev?:<calendar event id>, mk?:"YYYY-MM-DD"}             ← mk = the day a tick on the copy marked the garden
```

- `k:"s"` (a start line): crop, key (= ck), year, season, how (= row.place), and f = `{plant:"out",harden:"harden"}[row.act]||"sown"`.
  These are the same fields `gdnStartSave` writes (garden.js:908-917).
- `k:"g"` (a seedling step): pid, step, and f = `DID[step]`, or `"done"`.
- `k:"u"` (upkeep or her own step): crop, key, and either pid or year.
- `jid` = `"j"` + base36 time + random. Same shape as tripjobs `rid()` (tripjobs.js:127).

**The copy** has the same shape as the seasons and trips copies (seasons.js:1038, tripjobs.js:415), with prefix `gd`:

```
momday/<today>/todos/gd<jid>   {text, done:false, ts, src:"garden", gd:"<jid>"}
dadday/<day>/todos/gd<jid>     {text, done:false, ts, src:"garden", gd:"<jid>"}   day = today, or a day she picks (up to the line's last day)
```

- `text` = the line's own plain words plus "(🌱 Garden)", at most 120 letters. Example: "🍅 Tomatoes: plant out (🌱 Garden)".
- Each send is ONE update: the record plus the copy. On Dad's list a later day simply shows up on that day, because `tdRunning`
  hides later days (index.html:14407). His list needs no new code.
- Mom's list and Dad's list draw these as ordinary to-dos. A tick there flips `done` and `doneOn` on the copy
  (`momdayToggleTodo` index.html:14388; `ddTodoToggle` does the same). **No `index.html` change is needed for either list.**

**How a tick on the copy marks the garden line done.** This is the trips sync (tripjobs.js:244-264), run only while the Garden page
is open on Mom's device (`momHere() && !_kioskD()`) or on Dad's link, and never in a dry run. It waits for one fresh read of
`momday` and `dadday` (the guard at tripjobs.js:283-284). Then, for each job whose copy is `done` while the garden line is not
done yet, it calls a new `garden.js` hook, `markDone(job, day)` (day = the copy's `doneOn`). The hook makes exactly the write that
line's own button makes:

| k | The existing button | The write (through `garden.js put()`, so `GD_OK` and the validators still apply) |
|---|---|---|
| s | ✓ Started / ✓ Planted, `gdnStartSave` :908 | `put("garden/plantings/j<jid>", {crop, year, season, how, key, did:{[f]:day}, ts})`. The id comes from the jid **on purpose**, so if two grown-up devices sync at the same moment they write the same record and never make two plantings. It is skipped when `doneFor(crop,key,year)` already says it is done (:270). |
| g | the step button, `gdnStepSave` :854 | `put("garden/plantings/<pid>/did/<f>", day)`. One field. `put()` already refuses a planting that isn't there (:162). |
| u | ✓ Done, `gdnUpDoneSave` :2001 | `put("garden/plantings/<pid>/own/<key>", day)` or `put("garden/stepdone/<crop>/<key>/<year>", day)`. One field. |

The day follows the button's own rules: never in the future, and never before the planting was started. Afterwards the job gets
`mk:day` (written through the jobs door), so the sync never repeats it. This week then shows the line as done, and the "📤 Jobs
sent" row says "✓ done from Dad's list, Dec 4".

**If the garden line is done first** (she taps ✓ on This week, or in Every step): the sync sees the line is done while a Mom or Dad
copy is still unticked. It ticks the copy (`done:true, doneOn:today`), so the copy is crossed off today and gone tomorrow. That is
the same thing her own tick does, and it is what seasons does for her list (seasons.js:1019). Nothing is deleted, so nobody sees a
line silently vanish.

**Un-tick on a copy** after the garden was marked: **the garden is left as it is.** A garden change is undone only in the garden,
where its ↩ Undo already lives (`gdnStepUndo` :875, ✓ Done lately :578, 🗑 Remove). The job row shows "un-ticked on Mom's list:
the garden still says done". (This is simpler than trips' `via` un-do, and it can never delete a planting with later steps on it.)

**Take back:** a ✕ on the job row removes the record and an *unticked* copy in one update. A copy someone already ticked stays;
it is history.

**A copy deleted from the list** (✕ on Mom's or Dad's own list) while not done: the sync removes the job record, so the line can
be sent again. This replaces seasons' `dadOn` / `list` bookkeeping.

---

## 3. To a kid

**Who may send:** **Mom only** (`momHere() && !_kioskD()`), checked both in the button and in the door. Stars are wages.

**The node and record** are the plan's §4.13, unchanged:

```
gardenJobs/<kid>/<jid>  {t, show:"YYYY-MM-DD", due:"YYYY-MM-DD", stars?, gd:"<jid>", ts}   ← Mom's device, ONE update with garden/jobs/<jid>
                        + done:"YYYY-MM-DD", bid?                                           ← written only by the kid's own tick
```

- `t` = the words the kid sees. They are prefilled from the line (crop + act, e.g. "🫘 Beans: pick them"), and **Mom edits them
  before sending**: at most 60 letters, kid-sized ("Water the seed trays").
- `show` = today, or a later day she picks, but no later than `due`.
- `due` = the line's last day (start line: `it.end`; seedling step: the step's end; upkeep: the window's end or the due day). The
  kid sees it as "by Friday".
- `stars`: a number box that **starts empty**. Mom types it; 0 or empty means none; whole numbers 0–50 (the seasons and trips
  limit). Nothing is ever preloaded.

**Where the kid sees it:** Kids' Corner gets a tile, "🌱 Garden jobs · 2", **only when that kid has a job showing** (`show ≤ today`,
and either not done or done today). It sits with ✨ Our plans and 🧳 Our trip. Tapping it opens a small page:

- Each job shows big words, "⭐ 2", "by Friday", and a big **✓ I did it!** button.
- A done job reads "✓ Done! ⭐ 2 saved until Mom checks it" while it is held, or "⭐ 2 in your bank" once paid.
- On the same day, "Oops, not yet" un-ticks it.
- Nothing else: the page shows no garden data, no dates beyond "by …", and no other kid's jobs.

**What the kid can do:** tick done and un-tick, and nothing else. The kid's door checks every path, a copy of seasonkid's `okJob`
(seasonkid.js:113-117). It allows only `gardenJobs/<this kid>/<jid>/done` (today or null) and `…/bid`, and only on that kid's own
job once it is showing.

**Reads on the kid's device:** `gardenJobs/<this kid>` only. That is a separate top-level node, never under `garden/`, and the page
never loads `garden.js`. The tile's count is ONE `once` read, kept for 60 s, the same way `skJobsN` works (index.html:48328-48334),
but it lives inside `gardenkid.js`, not `index.html`. While the page is open it adds one listener on `gardenJobs/<kid>`, which
`gardenKidStop()` drops.

**How stars are paid and held:** word for word `skJob` (seasonkid.js:254-262) and `tripJobBank` (tripjobs.js:147-152):

- **tick** → only if `stars > 0` and the job has no `bid` yet: `bid = bankDirect(kid, stars, "🌱 "+t, choreVerifyOn(kid))`
  (index.html:7156, 7126). The bid goes into the SAME update that writes `done`. `bankDirect` puts `held:true` on the entry when
  that kid's chore check is on, so it waits in Mom's held list exactly like that kid's chores, and is released or ✗'d there.
- **un-tick** of a job holding a bid → `cuUnpay(kid, bid, label)` (index.html:19653), or else `bankDirectRemove(kid, bid)`, and
  `bid:null` in the same update. A re-tick pays once more, never twice over.
- A dry run never touches the bank.

**Nothing else ever pays.** Mom's ✓ on the garden line never pays the kid. That is different from seasons, where `snTodoTick` pays
the kid when Mom ticks the original (seasons.js:1023-1025); see §6. The sync never pays either (the trips rule, tripjobs.js:63-64).

**Ticking back:** a kid's `done` reaches the garden through the same sync as in §2 (`markDone` with the kid's `done` day). The kid's
tick is final for the garden. If Mom later ✗'s the held stars, the bank changes but the garden does not.

**Undo / take back:** while the kid has not ticked it, Mom's ✕ on the job row removes `gardenJobs/<kid>/<jid>` and the record in
one update. Once ticked, it is history: no take back, and the stars are handled only in the held list or the bank. **The sync never
removes or changes a kid's job.** If the garden line gets done by a grown-up first, the kid's job stays and can still be ticked and
paid; Mom can ✕ it if she wants. This differs from seasons' `kidPlanUp`, which nulls a kid's unticked job "done here"
(seasons.js:330-334); see §6.

**Wording** (kid-safe, plain): "🌱 Garden jobs", "I did it!", "Oops, not yet", "by Friday", "Mom will check it". Nothing tells a
child how to do the job beyond the words Mom typed.

---

## 4. On the calendar

**The one event**, the calendar's own record shape. `calSaveEvent` writes exactly these keys (index.html:48556), and so does
seasons' `eventFor` (seasons.js:753-755):

```
calendar/events/<evId>  {title, date:"YYYY-MM-DD", time:"", who:"family", emoji:"🌱", addedBy:"mom"|"dad"}
evId = "ev_" + YYYYMMDD + "_" + 5 random   (seasons' newEvId, seasons.js:757)
```

- `title` = the line's words (at most 60).
- `date` = a day she picks. It defaults to the line's start day, or today if that has passed.
- `who` = "family", or one kid if she picks one: the calendar's own choices (index.html:48536-48538). Every device shows family
  events, **kids' devices included**, so the title is visible to kids on the calendar. That is the calendar, not `garden/`, but it
  is the hub's call (§6).
- It is written by **the jobs door** in ONE update with `garden/jobs/<jid>` `{to:"cal", ev:<evId>, day}`. Mom or Dad may do this.

**How it is removed:** ✕ on the job row writes one update: `calendar/events/<evId>: null` and `garden/jobs/<jid>: null`.

- If she deleted the event in the calendar herself, the row says "taken off the calendar" and the sync drops the record.
- If she moved it in the calendar, the row shows the calendar's date. **The calendar stays the truth**, as in seasons, where the
  date is never stored on the idea (seasons.js:23-24).
- A garden line being done never removes its calendar date. A date is a date, and she ✕'s it if she wants.

**Proof it cannot move school or touch `week*/tasks`:**

1. Scheduler code reads a family event only when it is **held**: `evHeld(e)` returns null unless `e.hold===true` with `mins`
   (index.html:11013). `evHoldFor` filters on `hold===true` (:11015). The EVHOLD readers are generation, packAround, the
   school-end guard and lunchOf (comment at :11006-11008). The event above has no `hold` and no `mins`, and the door's checker
   **refuses an event object with any key outside {title, date, time, who, emoji, addedBy}**, and refuses any field path under an
   event. So `hold` and `mins` can never be written.
2. The door never calls `evHoldRelay` or `relayWeek` (seasons only calls `relay()` because its events can be held,
   seasons.js:176). A test will assert that `gardenjobs.js` names neither.
3. `GJ_OK` (below) has no `week*`, `config/`, `settings/`, `curriculum/` or `calendar/(vacations|holidays|coops|kidOverrides|
   coopMomDays)` path. Only `calendar/events/<one id>` is allowed, as a whole record or null. Tests will pin that each of those
   paths is refused.
4. The other readers of events only *display* them: `calUpcoming`, `calEventsOn`, the Board and the peek
   (index.html:10921-10960).

**The jobs door:**

```
GJ_OK = /^(garden\/jobs\/[A-Za-z0-9_-]+(\/(mk|day|ev))?
        |(momday|dadday)\/\d{4}-\d{2}-\d{2}\/todos\/gd[A-Za-z0-9_-]+(\/(done|doneOn|text))?
        |gardenJobs\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+
        |calendar\/events\/ev_\d{8}_[a-z0-9]+)$/
```

Plus per-area checks:

- A kid id must be in the roster, and any `gardenJobs` path needs `momHere() && !_kioskD()`.
- Stars must be an integer from 0 to 50.
- An event has only the six keys.
- Every path needs Mom or Dad (`can()`).
- It writes only when `db && !_dryRun()`.
- It mirrors into `momdayData` and `daddayData` in memory only, **no HA_LS write** (see §6).

---

## 5. What changes, with byte counts

**`index.html`** has **1,963 bytes left** in the page-size budget. That is `perf_budget.json` 8,690,615 + 61,440 slack, against
8,750,092 now on aaf1db31, and six sessions are sharing it. My part is **about 0.8 KB**:

| What | Where | Bytes (about) |
|---|---|---|
| A new `GARDENKID_START … _END` block **right after `GARDEN_END`**. It holds a two-line comment (her answer, the plan, "reads nothing") and one function, `gdkTile(k)`, the `tkTileHTML` loader pattern (index.html:48367-48372). That pattern: Garden off → ''; file loaded → `gardenKidTile(k)`; otherwise fetch `gardenkid.js` once, cache-busted on Pages; a failed load waits 60 s; on load, redraw the kids' tab. **No db read, no listener in the block.** | after :8572 | ~620 |
| Kids' Corner page slot: append `else if(window.gardenKidOn&&gardenKidOn(k)) h+=gardenKidPage(k);` to the end of the existing line | :48275 | ~65 |
| Kids' Corner tile: append `if(typeof gdkTile==="function") h+=gdkTile(k);` to the **same** tile line | :48278 | ~45 |
| Mom's list, Dad's list, calendar, NOW, scheduler | none | 0 |

Why the block is not placed elsewhere:

- It can't sit inside GARDEN: `test_garden.js:407` forbids `setTimeout` in that block.
- It can't sit between TRIPKID_END and TRIPFACE_START: `test_trip_face.js:48` needs them adjacent.
- It can't go into SEASONKID, which is at its 3 KB cap (index.html:5319).

**`garden.js`** is not mine until the hub says so. About 2.5–3 KB:

- `FILES.jobs = {f:"gardenjobs.js", ok:()=>!!window.HA_GARDEN_JOBS}`, loaded only when This week is drawn for Mom or Dad and
  never for the NOW line.
- A 📤 Send button on the three line kinds, inside `lineHTML`, `growHTML` / `stepBtns` and `upItemHTML`. It calls `gdjSend(ref)`,
  or shows the job's chip ("📤 On Dad's list · Thu", "🧒 Sent to <name> · ⭐ 2", "📅 Dec 9").
- A "📤 Jobs sent" fold at the end of This week, drawn by `gardenjobs.js`.
- A ctx handed to `gardenjobs.js`: role, roster, the line facts, `isDone(job)` and `markDone(job, day)`, which call the existing
  code paths and `put()`.

`GD_OK` does **not** change: `garden/jobs` is written by the jobs door, the way `tripjobs.js` has its own `TPJ_OK` next to
`trips.js put()`.

**New files**:

- `gardenjobs.js`: the Mom/Dad side, prefix `gdj` / `gdj-`. It is not `gdn`, so `test_window_names.js` 5d stays true without
  adding it to `GARDEN_PARTS`.
- `gardenkid.js`: the kid page, prefix `gdk` / `gdk-` (`gk…` is taken: index.html has gkBefore, gkBelow and gkTier at :79413).
- `test_garden_jobs.js` and `test_garden_kid.js`. Each file is marked `// GARDENJOBS_START … _END` and `// GARDENKID_START … _END`.

`sw.js` caches no lazy file by name, so it needs nothing.

**Existing tests that cover the code I would touch** (to run in stage 2, plus the whole suite in a scratch copy):

- `test_perf_budget.js`: the bytes above.
- `test_tripkid.js:468` and `test_seasons_3.js:274`: Kids' Corner regexes. Appending to the end of both lines keeps them matching.
- `test_kc_lists.js:91`: the tile calls must stay on ONE line between the toggle and `kcModeBodyHTML`.
- `test_trophy_shelf.js:38,340`: it renders the Corner in a stub world, so every call is `typeof` / `window.` guarded.
- `test_gifts_wishes.js`.
- The Corner stubs: `test_kc_uniform.js`, `test_kc_leave_close.js`, `test_kk_return_close.js`, `test_render_soon.js`,
  `test_currcard.js`, `test_bigmeal*.js`.
- `test_window_names.js`: new window names, and the prefix rule.
- `test_garden.js` and every `test_garden_*` once the `garden.js` hooks land.
- `test_area_switches.js`: unchanged.
- `test_lazy_split.js` and `test_src.js`: they glob root `*.js`.

---

## 6. What I would NOT build, and where the old patterns are unsafe to copy

**Not built:**

- **No automatic sends.** Seasons' `dadSync` puts to-dos on Dad's list by itself (seasons.js:313-328). Garden lines have no "who",
  so every copy is a tap. The plan's §1 says "Dad's automatically", but the hub's brief and her answers say a tap; this needs the
  hub's word.
- No garden lines on 🔴 NOW for jobs, no repeating calendar events, no held (⏰) garden events, no time-of-day on the event (date only).
- No job editing after sending (✕ and send again).
- No kid-sent jobs, and no job for 🌧 missed or 👀 watch lines.
- No job for another family's names. The roster is read at run time.
- No Firebase rules change. I cannot see the RTDB rules from here. `gardenJobs` is a new top-level node written from a kid's device,
  the same way `seasonJobs` is, so it should be allowed if `seasonJobs` is. **The hub should confirm.**

**Unsafe to copy as is:**

1. **Seasons' to-do mirror writes `momday_data` / `ha_dadday` to localStorage on every write** (seasons.js:160, 163). Full
   localStorage has already logged a device out (memory: AUTHDIAG). Copy tripjobs instead: memory only, never in a dry run
   (tripjobs.js:174-176).
2. **Seasons pays a kid when Mom ticks the original** (seasons.js:1023-1025). For garden, only the kid's own tick pays. That avoids
   wages from a grown-up's garden tap, and double pay when two devices are open.
3. **Seasons' `kidPlanUp` deletes a kid's unticked job** when its line is done elsewhere (seasons.js:333-334). A kid could be
   outside doing it. For garden, a kid's job is removed only by Mom's ✕.
4. **Trips' un-tick-undoes-the-job (`via`)** (tripjobs.js:249-250). Applied to garden it would delete plantings or step days. The
   garden is undone only in the garden.
5. **A tick that creates a planting with a random id** (`gdnStartSave` uses `rid()`, garden.js:913). Two grown-up devices syncing
   at once would make two plantings. The planting id comes from the jid (`j<jid>`).
6. **Seasons' `eventFor` and `apply()` carry the hold machinery** (`relay`, `hold` / `mins`). Garden copies only the six plain keys
   and never relays.
7. **The SEASONKID tile does its 60 s read from `index.html`**, and that block is at its cap. Garden's count lives in the lazy file.

**Open for the hub:**

- (a) The new node `garden/jobs/<jid>`. It is not in plan §4.13. It is the one home that makes the copies point back.
- (b) Kids see a garden event's title on the family calendar.
- (c) Taps for Dad's list, rather than automatic sends.
- (d) The ~0.8 KB in `index.html` against the 1,963 bytes left that the six sessions share, or a re-measure.
- (e) Firebase rules for `gardenJobs`.
- (f) Order for stage 2. My pick:
  1. `gardenjobs.js` + its test, with no hooks (the door, the records, the sync, all pure and tested).
  2. `gardenkid.js` + the `index.html` hook.
  3. The `garden.js` hooks, when it is my turn on `garden.js`.
