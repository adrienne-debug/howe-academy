# NOTES — 🔭 WKPROJ (future weeks "as they would be")

The long header of the `WKPROJ_START … WKPROJ_END` block of `index.html`, kept here so the page stays small (the block keeps a
short header that points here). Test: `test_week_projection_proof.js`. Hunks: `test_fixtures/week_projection_changes.json`.

```
🔭 WKPROJ_START — FUTURE WEEKS "AS THEY WOULD BE" (her ask 2026-12-01: the Week view as one chain she can arrow through, the
coming weeks laid out by the rules — "a projection of how it would be", without day-of changes like a kid being behind; her
yes 2026-12-01 to this step: "Yes, build it" — the builder's pretend mode, no screen yet).
NOTHING calls this yet and NOTHING is drawn. A future week is never stored and never becomes a real card: the real week
still builds itself on its own Sunday (AUTOBUILD), exactly as before. This block only ANSWERS, from memory, "what would the
builder lay for the calendar weeks ahead if every card were done on its day?" — with the SAME builder (generateWeek and all
it calls), in a pretend mode that writes nothing: no database write, no _debug line, no localStorage, no timer; weekData,
checked, WK, ha_active_wk, gwResult / gwConfig / gwCursors and the curriculum are never touched; gwCommit is never called.
  · THE DOOR — generateWeek(cfg) with cfg.pretend = a context {cards, done, days, seq, log} runs wkpjGenerate: the context
    is in _wkpj for that one synchronous build and gone again in `finally`. With no cfg.pretend, _wkpj is null and every hook
    below is skipped — every existing path is byte-for-byte what it was (test_week_projection_proof.js builds the same
    weeks on this file and on a copy with the block and hooks stripped: identical).
  · WHAT IS PRETENDED (the five things the proof of 2026-12-01 found the builder needs; each is one tagged hook line):
    1. the DAYS of a plan-backed subject come from ONE plan projection made today (planMaterialize with the board's dealt
       cards taken out — the very call the Grid's derived column makes), kept for the whole chain (_gwPlanDatesInner). A
       projection made again per week starts from TODAY, so with the pretend-done lessons taken out it ran out weeks early.
    2. "DONE" = really done + the lessons on the board's still-open cards (today and later — "as planned") + the lessons on
       the weeks projected before (lidDoneSet). Asked, never stored: currData.done is not touched. Lanes read the same
       answer (lnOpenCount → lidDoneIdx), so a book that finishes inside the window hands off to the next one.
    3. the day's ORDER is the plan's: prNeed (a daily missed 2+ days, the most-behind lessons first — the live week's
       checks, i.e. the day-of change she does not want here) answers 0; dbg collects into the context instead of pushing
       to _debug; the builder's own scratch (_gwConsumedCards, _gwPjMs, cbBacklogStash) is put back afterwards. dbg and
       prNeed are swapped for the run rather than edited (other tests slice both by text).
    4. a PAGE BOOK with a finish-by date is re-averaged the way the real build's pgAutoApplyAll("weekly") would — by the
       pure pgAutoChunk on a pretend copy of the list (its 4th argument), ids by the pure _lidAlign; the list is not written.
    5. a sequenced subject with NO plan finds its place by counting check-offs (paceAutoCount): the pretend cards are
       counted exactly like checked cards of the board (same keyword test, same one-per-lesson rule).
  · THE WALKER — wkpjChain({weeks, saved, from}) walks CALENDAR weeks in order (the chain matters: a lesson a week could
    not hold is served first by the next one, and the no-plan count and the page books run on from week to week):
      a plan week         → {kind:"plan", monday:<ISO>, wn, days:{monday:<ISO>,…}, cards:[…], rolled, dropped, skips, notes}
      no plan week        → {kind:"break", monday, name, start, end} — her calendar's own break (_bwlBreak), "" when none
      a numbered week with every day off → {kind:"off", monday, wn, why, name, start, end}; the next week takes its lessons
      past the plan's last week → the walk stops (end:"plan-end").
    A lane that hands off inside a week (the book that is up runs out there): the next book's cards for the days left are
    in that week too, marked handoff:true — as the real check-off deals them — and the following weeks run on from them.
    Every week carries its ISO Monday and ISO days (never the year-less "January 4"). A projected card has NO id (its id
    was minted from the board's counter and means nothing) and carries pretend:true — nothing may key on it or check it off.
  · NOT READY — wkpjChain answers {ready:false, why} and does nothing when the curriculum, the week, Mastery's rhythm or
    the archive has not arrived. It never starts the archive download itself (it only reads the flag): the caller
    decides. (generateWeek's own door keeps its own archive check, as for every build.) A future week's saved settings (weekConfig/<wn>: sitter, Saturday, late start) are only
    in memory for the board's week — the caller reads weekConfig once and passes it as `saved`; without it the week is
    built from the defaults and says settings:"unknown".
Known differences from the real build, each pinned in the test: ids (above); when a lesson rolled over a week boundary the
real build puts that subject first in its day (the live order rule), the projection keeps the plan's order.
```

## WKVIEW — the Week page shows the weeks ahead (2026-12-01)

The long header of the `WKVIEW_START … WKVIEW_END` block. Tests: `test_week_view_projected.js`; hunks: `test_fixtures/week_view_changes.json`.

```
Mom's Day ▸ 🗓 Schedule ▸ Week. Her "Yes, start it" (2026-12-01) to "the Week view showing the projected weeks"; and "i could see
some families wanting to print the whole year of notebooks to get them binded" → the walk reaches the END OF THE PLAN.
Hub defaults until she says otherwise: only Mom sees it (wkvOn: Mom mode on, not Dad's link, not a household); the label is "Projected".

› from "This week" walks FORWARD by CALENDAR week (wkvFwd = how many). Before, › stepped by week NUMBER and jumped over a break.
For the calendar week of Monday m (wkvMon):
  · its cards already exist in weekN/tasks (built, or parked) → drawn by the old page exactly as before (mpSchWkOtherHTML), "read-only";
  · a plan week not built → the projection (wkpjChain) under the banner
    "Projected — if every lesson is done on its day. It will change." — drawn by the SAME old function (its second argument),
    so it is the same read-only grid and day list; a projected card has no id; nothing can be checked off, moved or edited;
  · no plan week → "No school — <her calendar's break>, <dates>", or "No school week planned";
  · a numbered week with every day off → "No school — every day of Week N is off (…)";
  · the plan's last week → "· end of the plan", › disabled.
‹ on this page steps back one calendar week; at 0 the old page draws itself (this week, past weeks, "Last school week": untouched).

THE CHAIN (wkvMem) — memory only, never storage, never the database. Built lazily: one more week on the tap; the first look
ahead and any rebuild far out are worked out off the tap, six weeks a step, under "Working out the weeks ahead… (n of m)".
The walker carries on from where it stopped (wkpjChain {keep, state}). Thrown away when wkvSig changes: the day, the board's
week, its open cards (id@day) and check count, the curriculum's lastEdit and done count, the calendar, the rules, the hand-made
days, weekConfig as read, whether the full past-weeks record has arrived, the practice rhythm. A plain repaint keeps it.
(The past weeks themselves are not read here — test_archive_core.js lists every function that does; a week that closes changes WK.)

READS: the old page's own once() of weekN/tasks|checked|meta (is the week built already? — asked once per week, again when the
board's week or the day changes), and ONE once() of weekConfig each time she steps in from this week (a sitter day or a Saturday
already set for a future week is in its projection). A change to weekConfig made elsewhere while she is looking ahead shows the
next time she steps in. NOT READY (archive / week / practice plan / plan not loaded): a calm line; for the archive the page asks
for it (archiveWhenAll) and paints again when it arrives.

WRITES: none.

Old page, left as it is (found while testing, not from this block): a week with no cards reached by week NUMBER (Mom's lens
closed, Dad's link) re-reads weekN on every paint and never reaches "hasn't been built yet".
```
