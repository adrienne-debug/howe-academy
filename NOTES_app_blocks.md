# App blocks — the long comment notes moved out of index.html (page trim 2)

On 2026-12-01 Mom answered "Yes, quiet parts" to: "a session does the same clean-up on those two parts only, with the same
proof that no code changed". These are the long rationale comments that sat in two marked parts of `index.html`:
`FIXEDCLASS` (the fixed-class schedule code and the Family Time / units code inside it) and `STARTER_UNITS` (the starter
units). Each run of comment lines was replaced in the code by a short note — what the code below does, whose decision it was
and when, and one plain line for every trap or past live problem — that points here. Below, each section holds the ORIGINAL
lines verbatim, exactly as they stood in `index.html` (commit c9da8c72); nothing reworded. Lines that stayed in the code
(`_START` / `_END` marker lines, and a few lines kept word for word) are not repeated here.
Nothing about how the app works changed: `test_trim2_comments_only.js` proves the code is identical with comments blanked.

Search tip: each section's heading is the block's name (the same name as its `// NAME_START` marker), or, for a note that sat
between functions, the block's name · the first name defined right below it — the same text as the "§" pointer in the code.

## FIXEDCLASS

In `FIXEDCLASS`, above `const FX_DOW={monday:"Mon",tuesday:"Tue",wednesday:"Wed",thursday:"Thu",friday:"` (19 lines, verbatim):

```
// ── FIXED-TIME CLASSES ────────────────────────────────────────────
// A subject that happens at a SET CLOCK TIME on SET DATES — an online class, a lesson
// with a teacher, an elective. It is a real curriculum subject (so it lives in the Grid
// with everything else, paces, and has a Finish Line), but its card is never packed:
// it is pinned at its own time and the rest of the day packs AROUND it.
//
// The distinction that matters, and the reason a co-op could not express this:
//   co-op  = "out of the house UNTIL x"  → a forward cursor (kidStart). Can only push
//            work later, so a 2 PM co-op correctly wipes the day before it.
//   class  = "booked FROM x TO y"        → a window (packDay's ctx.busy). School still
//            happens on both sides, which is what a cursor cannot do.
//
// Shape on the subject record (curriculum/subjects/<kid>/<sk>):
//   fixedTime:"10:00 AM"            the clock time it starts
//   minutes:45                      duration (the existing field)
//   allowedDays:["Wed"]             which weekday(s) — the existing field
//   fixedDates:["2026-09-16",…]     the real dates; AUTHORITATIVE when present, so a
//                                   Wednesday class still skips Thanksgiving week
//   joinUrl:"https://…"             optional link opened from the card
```

## FIXEDCLASS · fxSplitDay

In `FIXEDCLASS`, above `function fxSplitDay(tasks,ds,dayName){` (15 lines, verbatim):

```
// ── A CLASS SURVIVES A RE-TIME ──
// The pin above lives in exactly ONE place: gwBuildDayTasks, i.e. generation. Every OTHER
// path that re-times a day — the cascade's scar re-pack and its receiving-day re-pack, the
// displacement engine, resortDayTasks — calls packAround knowing nothing about classes, so a
// 10:00 class is just a 45-minute block that lands wherever the queue reaches it. Live
// 2026-09-16: Lincoln's 10:00 German sat at 11:00 with three cards inside its own window,
// because the week was laid before the class had a time and nothing since re-pinned it.
// This is the class twin of coopApplyStart (2026-09-14, the identical bug for co-op starts):
// ONE applier every re-timer routes through, so the clock time survives a re-lay.
//
// It runs INSIDE packAround off ctx.fxDate/ctx.fxDay, so a caller opts in by naming the date
// it is packing. A ctx without fxDate is untouched and packs exactly as before.
// ⚠ A class must leave `existing` too, not just `newTasks`: seeded as existing it advances
// kidStart past its END — the co-op "out until" cursor — which would wipe the whole morning
// before a midday class. gwBuildDayTasks calls out the same trap for the same reason.
```

## FAMBLOCK

In `FIXEDCLASS` › `FAMBLOCK`, above `function famDefs(){ const r=(typeof rulesData!=="undefined"&&rulesData)||{}; ret` (21 lines, verbatim):

```
// A block of subjects the whole family (or just a few kids) does TOGETHER at one time — DeWalt: History,
// Science and Read Aloud right after lunch. Definitions live with the family rules (Settings ▸ Family rules):
//   config/rules/familyBlocks/<id> = {name, kids:[kid…], days:["Mon"…], at:"lunch"|"auto"|"1:00 PM", momLeads?,
//                                     items:[{key, name, minutes, days?:["Mon"…], kids?:[kid…]}], off?}
// An item's own kids (her ask 10/3: "only 2 kids will be doing one subject but all another") narrows it to
// those block members; its slot stays in the block's order, and anyone not in it is free for their own work.
// Each item is ONE card per member kid, every copy at the same clock time, laid back to back from the
// block's start ("lunch" = that day's lunch END, per-day override included — gwRules() ignores overrides).
// A family card behaves like a fixed-time class in everything but its subject:
//   · pinned at its time (generation + fxSplitDay in every packAround re-pack), a window for the kid AND Mom
//   · the Mom loop and the day-start shift step over it (it is held like lunch, never strung out kid by kid)
//   · day-bound (subjNoCarry): never carried, pushed, pulled forward or displaced by a blockout
//   · never healed or bumped when checked — all copies stay together
//   · MOM checks it off ONCE for everyone (her rule 10/3); a kid can't check it, their copy shows it done.
// at:"auto" (her pick 10/3 — Andrew + Kenzie's fact review "before lunch in their working day", "I like the scheduler
// picking"): the GENERATOR finds the earliest morning slot where every member is free (one combined item through the
// packer's participants path, after any first-of-day work), lays the cards there stamped famAuto, and from then on they
// HOLD like a class; a late start shifts the copies TOGETHER by the latest kid's delay (dsRetime), so they never split.
// momLeads:false = the kids do it on their own (no Mom window). Default: Mom leads.
// Cards are stamped famBlock:<id> + famItem:<key> and carry NO subjectKey — no lessons yet (step 2 adds the
// shared book pointer). Inert until a block exists: no rulesData.familyBlocks → famDayCards returns [].
```

## FAMBLOCK · famItemOf

In `FIXEDCLASS` › `FAMBLOCK`, above `function famItemOf(t){ const b=famDefs()[t&&t.famBlock]; if(!b) return null; ret` (12 lines, verbatim):

```
// ── ⭐ POINTS FOR FAMILY TIME (step C, her design 2026-10-03) ──────────────────────────────────────────────
// An item may pay points: items[i].pts = the most a kid can earn (0/absent = none), items[i].rate = who decides —
//   "mom" (default): Mom's ✓ opens ONE screen with every kid at FULL stars; she lowers anyone whose attitude or
//                    participation wasn't there ("to encourage good attitudes"), then "Done — pay everyone".
//   "each":          the kids rate each other (Andrew + Kenzie's fact review). Each kid taps their OWN card and gives the
//                    other(s) 1–5 stars; when the last rating is in, every kid is paid the stars they RECEIVED and all
//                    copies check off. Mom can still check it herself (her screen = an override).
// Pay = round(max × stars / 5), banked with bankDirect + logged with rlogAppend — exactly Together v1's money path.
// The stars + points ride on the check's history entry as its score {rating, pts, max, bid, by}, so the card can say
// "You earned 12 of 20 ⭐" (her yes) and Mom's Unmark can take the points back (bankDirectRemove by bid).
// Pending kid ratings live on the RATER's own card (WK/tasks/<id>/famGave/<kid> = stars) so every tablet sees them via
// the tasks listener; the payout runs once under a transaction lock at WK/famPaid/<block>_<item>_<day>.
```

## FAM_DRILLS

In `FIXEDCLASS` › `FAM_DRILLS`, above `function _fdJ(x){ return String(x).replace(/\\/g,"\\\\").replace(/'/g,"\\'"); } ` (4 lines, verbatim):

```
// shared time … with a button to point them to the right drills"). DeWalt's Fact Review block: Andrew + Kenzie
// quiz each other — Andrew's card opens his ➕ fact study session, Kenzie's her ✖️ one. Per item, per kid:
// items[i].study[kid] = "drill" (the whole Drills view) or "s:<sid>" (that study session). Mom sets it in
// Settings ▸ Family time; kids just tap. A session that no longer exists falls back to Drills.
```

## FAMATTEND

In `FIXEDCLASS`, above `let famAttendOff={};        // {cardId:true} — the chips flipped to "not here" i` (13 lines, verbatim):

```
// The hole: Mom's one tap on a Family Time card marked EVERY kid's copy done and paid every kid — a kid who left sick
// mid-morning was recorded present and paid. A PLANNED absence is handled at generation (smapIsKidOff drops the copy);
// this is the unplanned one. In BOTH of Mom's paths (the plain "Done — everyone" dialog in tapTask and the ⭐ famRateOpen
// screen) there is one chip per member kid, default "here"; a tap flips it to "not here". On save:
//   · every "here" copy finalizes exactly as today (the tapped card first, then the siblings — the same finalizeDone calls)
//   · every "not here" copy gets ONE targeted write, WK/tasks/<id>/famAbsent = true — never the whole tasks node — and is
//     NOT finalized and NOT paid; its card reads "wasn't here" (famRowHTML) and it never blocks that kid's day-done
//     (rtSchoolworkDone). The block still counts as taught: the ≥1-checked rule (famCellDone) and the lesson place moving
//     once (FAMLESSONS famCheckPre) are untouched.
//   · Mom's Unmark (dlg-uncheck → famUncheckSiblings) clears famAbsent on every copy — targeted removes.
//   · No chip touched → famAttendSave says false and today's path runs unchanged, byte for byte.
// Someone has to be here: the last "here" chip can't be flipped (if no one was there, the card simply stays unchecked).
// Kids were already locked out of family cards; a kid's tap on their own "wasn't here" copy only says so.
```

## FAMCELEB

In `FIXEDCLASS`, above `function famCelebOf(b){ return (b&&!b.off&&b.celeb)?String(b.celeb):""; }` (8 lines, verbatim):

```
// "it can have a add celebratory song option when making the family block" · "when mom clicks it says it's celebrating
// all the kids who are done … anyone who is left will get it again for them" · "a celebrate with just the confetti etc
// for when individual work gets done before family is done" · a kid who is behind is never named.
// config/rules/familyBlocks/<id>/celeb = "" off (nothing changes) · "confetti" · <song url from settings/celebration_songs>
// Only a block WITH a celebration counts as family for "own work done"; a block without one (Fact Review buddy work)
// is part of each kid's own work (her "a do it" 2026-10-04).
// Fire-once keys in WK/celeb_used (targeted leaves): "<kid>_<day>_own" · "fam_<block>_<day>"; the done kids also get the
// normal "<kid>_<day>" mark so their own day-done show doesn't play on top.
```

## FAMTOGETHER

In `FIXEDCLASS`, above `function famDayOfISO(ds){ try{ return ["sunday","monday","tuesday","wednesday","` (8 lines, verbatim):

```
// "can we move their fact review and eventually if no longer doing together move back to own lane … so it's always seen
// as ONE thing and not in multiple places" · "two puzzle pieces, one being each kid, in a split grid in the family grid" ·
// "it doesn't need to sit in kids' individual grids but at the top like daily, a new section" · "the estimated time each
// day still needs to include it, and it will be longer when they are helping a sibling versus doing it themselves".
// A family item made by 🧩 Do together carries from:{kid:subjectKey} — the kids' OWN subjects it replaced. Each is paused
// with pausedFor:"<block>/<item>" (the generator's own off-switch: no cards), so the work lives in ONE place; "↩ Move
// back" resumes them exactly like ▶ Resume (paused false, pausedSince cleared, planAnchor → today) and
// removes the together item. The together minutes are the item's own (may be longer than either kid's solo minutes).
```

## FAMTOGETHER · FAM_COLORS

In `FIXEDCLASS` › `FAMTOGETHER`, above `const FAM_COLORS=["#7c3aed","#0d9488","#db2777","#2563eb","#ea580c","#65a30d"];` (5 lines, verbatim):

```
// 🏡 Family Grid (her ask 10/4: "I was expecting it to look like the grid for each kid… click at the top… when it's going to
// end"; "some kind of blocking around each family group… bold line or a color"): the SAME table as a kid's Grid — a row per
// school day with week bands, a Min column, a column per family subject — and each family time BOXED as one group: a
// coloured band across its columns (name · when · who · Mom leads) and a bold border in its colour around them. The band
// opens that family time's settings; a column header opens it too (lessons per subject come next, step 2).
```

## FAMBLOCKOUT

In `FIXEDCLASS`, above `function famBoAll(){ const B=(typeof blockouts!=="undefined"&&blockouts)||{}; re` (16 lines, verbatim):

```
// A 1 PM appointment blockout left the block pinned at 1 PM with nobody there and nothing on the card said so; and
// track.missed defaulted to "skip", so the lost day was never made up unless the mom found the setting.
// Family time still happens at its time or not at all (her rule): NOTHING here moves a card to another slot or day.
//   · a blockout (timed or full-day) that covers a kid during a card's window → that kid's copy is OUT: the card reads
//     "Out — <blockout>", can't be checked (Mom's one check skips it, a tap only says so) and doesn't count toward that
//     kid's day-done. The other kids' copies are untouched.
//   · every member covered, OR a Mom-led block under Mom's own blockout (the sitter blockout = Mom away from its start
//     until she returns; or a blockout whose kids list names "mom") → the block is MISSED that day: every copy reads
//     "Missed — <why>", and the date is OWED to the make-up (famOwedList) the same day, so the next run day's card
//     already shows the doubled lesson. A checked copy means it happened — never out, never missed.
//   · famBoMarkMissed(block,item,date,why) is the hook session B calls for a Mom-off day — same owed path, no new data.
//   · a NEW lesson track defaults "If a day is missed" to "next day" for every family but Howe's (Howe keeps "skip");
//     tracks that already exist are untouched (DeWalt's two live ones keep their value until she flips them).
// Blockouts have no name of their own, so the card says the type and window ("all day", "1:00 PM–2:00 PM", "<sitter> hours").
// Everything is derived from this week's `blockouts` on demand (famBoState); the lay-time `_famOut` stamp from
// runDisplacement's family skip is display-only like `_offDay`, never stored. No blockouts → every answer is null/"".
```

## FAMLESSONS

In `FIXEDCLASS`, above `let famProgress={};` (18 lines, verbatim):

```
// An item may carry track:
//   {mode:"week", book, startDate:"YYYY-MM-DD", startWeek:7, total:34, days:{Mon:"Day 1",…,Fri:"Presidents"}, topics:{7:"…"}}
//     BY THE CALENDAR (her pick for BiblioPlan): every school week that has this subject is the NEXT book week, starting at
//     startWeek on startDate's week; each weekday has its role. A co-op Thursday simply has no card (Sarah: co-op weeks
//     drop one map/presidents day). Nothing to count — the date decides.
//   {mode:"seq", list:[{t:"Space Science L6 — Terrestrial Planets: Earth and Mars", n:3}, …]}
//     IN ORDER: n sittings per lesson ("· day 1 of 3"). ONE shared place for the whole group at famProgress/<block>/<item>/done
//     (sittings finished). Mom's ✓ moves it +1 ONCE per group (the first copy checked), Unmark moves it −1; from today on
//     the cards and the Grid read the next sittings in order, so a missed day never skips one.
// Labels are worked out when the screen draws (cards, Grid cells, header "ends"), so a week already laid needs no rebuild.
// Each check records its label on the history entry (famLabel) — the record of what was actually done.
// FAMMAKEUP (her ask 2026-10-11, DeWalt's Friday Oct 9 block skipped): track.missed = "skip" (default — today's behaviour,
//   the date decides) | "next" (the owed lesson doubles onto the next day the subject runs) | "same" (week mode only: it waits
//   for the next day with the same weekday role — a missed Presidents Friday doubles onto the next Friday). track.missedFrom =
//   the first date that counts. A past run day (kids there, not a co-op/off day) with no checked copy and nothing made up for it
//   is OWED; owed days land one per day ("Wk 7 · Presidents + Wk 8 · Presidents", never more than 2 lessons on a card — her cap)
//   on the card, the Grid cell and "Next:". Mom's one check records both (famLabel) and which day it made up (famMadeUp);
//   in-order subjects move the shared place by 2 that day. Records are read from this week and the archive — no new data.
```

## FAMMAKEUP_ROLES

In `FIXEDCLASS` › `FAMLESSONS`, above `const FAM_ROLE_MODES=["next","same","skip"];` (9 lines, verbatim):

```
// Sara skips a reading day (Day 1/2/3) → she doubles up the next day and reads both; skips a Presidents Friday → the next
// Presidents day does two. One `missed` per track couldn't say both. A week-by-week track may carry
//   track.missedByRole = {"<role>":"next"|"same"|"skip"}   keyed by the role text in track.days, e.g. {"Presidents":"same"}
// A missed day whose role has an entry uses it; every other day uses the track's own `missed`. In-order (seq) tracks ignore it.
// No missedByRole → every answer below is the track's own, so cards, Grid and "Next:" are byte-identical to before.
// "Finish last week first" (her words): the owed days are a queue, oldest first, and each open day takes the oldest one that
// lands on it — a Monday after a short week reads "Wk 8 · Day 1 + Wk 7 · Day 3 (missed …)" and the rest keep doubling forward,
// never more than 2 on a card (proven in test_fam_makeup_roles, no code of its own).
// Saved at config/rules/familyBlocks/<block>/items/<i>/track/missedByRole/<role> — one leaf per role; clearing removes the leaf.
```

## FAMPRESENCE

In `FIXEDCLASS`, above `function famPresGivable(t){ try{ return !!(t&&t.famBlock&&typeof famIsMomCard===` (18 lines, verbatim):

```
// Family Time assumed Mom is always there. Three holes, one block (momLeads:false blocks are untouched by all of it):
//  (a) MOM OFF (mlMomOff — her 2026-09-05 switch): a Mom-led family card is pinned like a class, so the Mom-off sink (which
//      only moves Mom-REQUIRED cards) never touched it — it sat there saying "Mom checks this off" while nobody could. Now every
//      Mom-led copy for today, and Mom's own row, say "⏸ Waiting on Mom" while the switch is on. NOTHING MOVES: the cards stay
//      pinned exactly as laid, and the switch clears itself overnight as it always did. If the day ends with Mom still off and
//      no copy checked, the date is OWED by the existing FAMMAKEUP rule (a run day with no checked copy and no make-up —
//      famOwedList) — proven in test_fam_presence, no new hook needed.
//  (b) HELPERS: a Mom-led family card can be GIVEN to a helper exactly like a Mom card — same "Give Grandma more today" list
//      (one row per subject, like Mom's Day), same helperGivenTo / helperHolds answer, one tick hands EVERY kid's copy. On her
//      list (the green chip) her tap opens Mom's own Done dialog: one tap fans out to every copy, a paying subject opens the
//      stars screen and pays as Mom's would (score.by = her name), and each history entry carries by:<helperId> on top of the
//      usual helper:"Grandma". The Dad helper leads from his own page the same way. Kids still can't check it.
//  (c) SITTER: on a babysitter day a Mom-led block at lunch or a clock time can sit inside the sitter's hours. "Scheduler
//      picks" blocks already land after sitterEnd (the packer seeds Mom's start there: momStart) — proven, not changed. A pinned
//      block is NOT moved (her time is her time) but its cards are stamped famSitter when the week is laid, the card says
//      "during sitter hours", and the Grid's audit strip lists it so she sees it before the day.
// Hooks (one line each): famRowHTML · famRateOpen/famRateSave · helperGivenTo · helperHolds · helperTasksToday · helperGiveCands ·
// _hlpGiveGroup · the helper's list filter · tapTask (2) · finalizeDone · gwBuildDayTasks (famCards push) · gvAuditFindings/Render.
```

## FAMDAYSTART

In `FIXEDCLASS`, above `function famDsTok(dayName){ const s=String(dayName||""); return FX_DOW[s.toLower` (17 lines, verbatim):

```
// DeWalt: Andrew's Speech is a fixed-time class, Mondays 1:00 PM for 30 min, on the computer — the very minute Family Time
// starts after lunch (1:00). Sara wants the WHOLE block to start at 1:35 on Mondays only; every other day stays at lunch.
// Data: config/rules/familyBlocks/<id>/atByDay/<Day> = "1:35 PM" (Day = Mon…Sat), ONE leaf per day, written and removed
// per day (famDsSet → famWrite). A day with an override starts there; a day without keeps block.at. Works for at:"lunch"
// and at:"<time>" blocks; for an at:"auto" block the override PINS that day at the given time (laid like a lunch block by
// famDayCards, held like a class) while the other days still auto-place (famAutoUnits skips the pinned day).
// famStartFor(block, dayName, ds) is THE resolver for the block's start — minutes from midnight (NaN = the scheduler picks):
// the day's own time, else lunch END (with the per-day lunch override), else block.at. Every reader goes through it:
// famLayout (→ famDayCards, famWindowOf for fxSplitDay / dsRetime / the Mom-loop hold / seGuard, famMinOn, famCellState,
// famWhenLabel, the preview), famAutoUnits, the Family Grid band, FAMBLOCKOUT's window and FAMPRESENCE's sitter stamp (both
// read the laid window), the celebrations (they sort the laid cards). A day's own start never changes WHICH days run
// (famRunDates / famCellState are untouched). No atByDay anywhere → every lay and every screen is byte-identical.
// Clash note, NO auto-move (her rule: family time happens at its time or not at all): a member's fixed-time class that
// overlaps the block on a day with no override shows one line under that day in the editor ("Mon: Andrew's Speech 1:00–1:30
// overlaps — set a later start?") and on the Grid audit strip of every member. Nothing moves by itself.
// Hooks (one line each): famLayout · famAutoUnits · famMinOn · famWhenLabel · famCellState · famPreviewHTML (autoOn) ·
// famRunDatesC key · famBlockEditorHTML (after Starts) · famGridHTML band · gvAuditFindings · gvAuditRender.
```

## FAMEDITORHOME

In `FIXEDCLASS`, above `let famHomeOpen=false;   // the ⚙ Family time panel on the Grid's Family chip is` (28 lines, verbatim):

```
// "A new mom never finds the Family Time editor under Settings; it belongs on the Grid where the block lives, and Add
// Subject should let her pick several kids and get a shared item instead of per-kid subjects."
// ONE editor, two doors:
//   · the Grid's 🏡 Family chip gets a "⚙ Family time" bar at the top (modelled on a kid's ⚙ Rules & day cap bar): tap to
//     open, every field the Settings editor had (famSettingsCardHTML — name · who · days · starts incl. Some days · Mom
//     leads · celebration · subjects in order with kids / minutes / points / lessons · off · delete · ＋ Add family time),
//     tap again to close, never leaving the page. The same famWrite targeted paths, the same momHere() gate.
//   · Settings ▸ Family rules keeps ONE line, "🏡 Family time — edit it on the Grid →" (famHomeDoorHTML), that opens the
//     Grid's Family chip with the panel open (famHomeGo). The old Settings render is not drawn there any more.
//   The 🏡 Together strip chips and the audit lines call famGoEdit, which now lands on the Grid panel too.
// "Who does this?" on the Add Subject sheet: a row of kid chips, the current kid pre-selected (ceAddForm.who; absent =
//   just that kid). ONE kid → the sheet behaves exactly as today (that kid's own subject, byte for byte). TWO or more →
//   Save makes ONE Family Time subject instead of per-kid subjects (famWhoSave), the same data 🧩 Do together writes:
//     · a block whose kids are EXACTLY the picks exists → the item joins it (famWrite(<id>/items, items + the new one));
//     · otherwise a new block named after the subject: config/rules/familyBlocks/<id> = {name, kids: the picks, days: the
//       sheet's days (none picked = Mon–Fri), at: the start picked on the sheet ("lunch" | "auto" | "1:00 PM"), items:[it]}.
//       momLeads is left absent = Mom leads it (the editor's own convention: absent/null = on, false = kids on their own).
//     · the item = {key, name, minutes: the sheet's Duration, track?: {mode:"seq", list:[{t,n}…]}} — the lessons the sheet
//       captured (auto-number from "start at" to Total, or the typed list; n = Days per lesson) become the item's in-order
//       lesson track. Daily tracking = no track. No points (not on the sheet).
//     · NO per-kid subject is written (curriculum/subjects/… is never touched), and nothing is paused — unlike 🧩 Do
//       together there is no existing subject to pause (no from:, no pausedFor).
//   Then the sheet closes and the Grid's Family chip opens with the panel open on that block.
// Data: config/rules/familyBlocks/<id> and config/rules/familyBlocks/<id>/items, through famWrite only (Mom only; dry run
// inert). A family with no blocks sees every kid's Grid and Settings exactly as before, apart from the door line.
// Hooks (one line each): renderFamilyRulesWrap (the door instead of the card) · renderCurrGrid's Family branch (the panel
// above the family grid) · famGoEdit (lands on the panel) · ceRenderAddSheet (the "Who does this?" row) · ceAddSave (first
// line: 2+ kids → famWhoSave handles it).
```

## SETTIME_TODAY

In `FIXEDCLASS`, above `const ST_DN=["sunday","monday","tuesday","wednesday","thursday","friday","saturd` (17 lines, verbatim):

```
// A Family Time block, or a kid's fixed-time class, moves to a new start for ONE date — from the card today (Mom lens) or from
// the Month calendar's day sheet for another day. The day packs around the moved window exactly as it does now: NO new lay or
// pack rule. Per-date leaves are read FIRST by the existing resolvers, so famLayout → famDayCards / famWindowOf / the packer /
// the family band / "Next:" / Mom's Day / the kids' cards all follow with no further change:
// Each leaf is written only when Mom sets it and removed by "Back to normal"; every write of a move goes in ONE multi-path
// update (db.ref().update) so a half-saved day can't happen; db && !_dryRun() only, so ?dryrun=1 stays inert.
// Her two decisions 10/23: (1) the moved block wins its window, AND when it runs into a kid's fixed class or lunch the sheet
// lists them with one choice per line — keep its time (work packs around both) or move it today too (its own leaf, same
// update). (2) a time already past is never laid in the past: the sheet asks "did you already do it then?" — YES writes the
// leaf and checks the family card off for every present kid at that time through the Mom ✓ path the card takes today
// (famOnce lock · famAttendPay leaves out a kid who was "not here" · famPayCard = points + history, or finalizeDone for a
// block with no points), the done time stamped as the chosen time so the card shows there (DONEAT); NO goes back to the picker.
// Kids never see any of it (momHereCards / the Mom lens); the Grid's Family editor and "Some days" (atByDay) are untouched.
// Names: sttOpen / sttClose / sttRender (the spelling test already owns stOpen / stClose / stRender — a later definition would win; review 2026-10-23).
// Hooks (one line each): famStartFor (stFamStart first) · famLayout/famDayCards carry ds · fxWindow (stFxAt first) ·
// packAround + the generator's _packCtx (stLunchCtx) · the Mom's Day projection (stLunchFor) · taskCard header (stClockHTML,
// beside MOMNOTTODAY's ✗) · calDaySheetHTML (stCalRowsHTML, School layer).
```

## FAMRES

In `FIXEDCLASS`, above `const FR_KID="_family";` (20 lines, verbatim):

```
// "Family Time items get the same resources panel once the Family Time pull requests have merged. Their supplies join the
// Sunday list under a Family heading." · "A Family Time item can carry the same minimum once the Family Time pull requests
// have merged. Mom checks those, so the countdown is hers, not the kids'."
// Resources: the LESSONRES record, unchanged, with "_family" in the kid slot —
//   curriculum/resources/_family/<sk>/<lessonKey|_subject>/<part>,  sk = fam_<blockId>_<itemKey> (the item's own stable key,
//   so a re-order or a rename keeps its resources). An item with 📚 lessons also has per-lesson records: lessonKey = "wk<n>"
//   for a week-by-week track (one per book week), "l_<slug of the lesson title>" for an in-order track (one per lesson, all
//   its sittings). lrFor / lrWrite / lrPanelHTML do all the work — Mom-only, one targeted part per write, ?dryrun=1 inert.
//   Edited from the item's row in the Family Time editor (📎 Resources · 📎 This lesson); the panel draws in its own layer
//   (#fr-panel-ov) above the editor sheet.
//   The family card: its links (one button, or "Links (n) ▾" for several) and the kids' "🎒 bring:" line; notes never show.
//   The Sunday list: a "🏡 Family" group — every family item that runs this week and next (the Family Grid's own dates and
//   who-is-there), supplies / books / orders, the same ticks (<week>/supplies/lr__family_…) and lead-time dates.
// Timer: items[i].minMin = minutes before Mom can check it (absent / 0 = off — the default, never written as a default),
//   saved as ONE leaf: config/rules/familyBlocks/<id>/items/<i>/minMin through famWrite. mmTarget returns it for the family
//   card. The countdown shows only where Mom (or the helper who leads it) sees the card; her ▶ Start on any copy is the
//   group's clock, and without one the clock is the card's laid time today ("since family time's start"). Her check follows
//   the family rule for early checks: "Not yet" waits with the minutes to go; "Let it through" lands — and never sends a
//   line, since she is the one checking (no overrun line either). A kid's tap still says "Mom checks this off".
// Nothing in the scheduler, generator, lay or Family Time placement changes; an item with nothing set looks exactly as before.
```

## SPINSOFFTODAY

In `FIXEDCLASS`, above `function sotIsoOk(iso){ return /^\d{4}-\d{2}-\d{2}$/.test(String(iso||"")); }` (18 lines, verbatim):

```
// turn the on-time spins off. So if the day got started late because of Mom or because of some other unexplained circumstance,
// I would like to be able to switch it. And it only counts for that day and it goes back to whatever the setting is after
// that. It shouldn't show up if it's already off in settings, but if it's on, then there needs to be a switch. I think it
// needs to be an all and a per kid.")
// The setting it bends: config/spin_gate/<kid> = {enabled, window} — "On-time spins only" in Settings ▸ Slot Machine.
// enabled ON = a finished task earns a 🎰 spin only when done early or within the window (showPaceToast:
// !gate.enabled || diff<=gate.window); OFF = every finished task spins. "Off for today" = OFF for ONE date: a late check-off
// on that date still spins; tomorrow reads the setting again. The day-finish bonus spin was never gated and is untouched.
// The leaf, in SETTIME_TODAY's shape, next to the setting it bends:
//   config/spin_gate/<kid>/offByDate/<YYYY-MM-DD> = true
// The gate reads it for the TASK's date only (sotOffOn(kid, dayName) → that weekday's date in the plan week); any other date
// reads the normal setting. The config/spin_gate listener already carries the whole node, so the switch shows on every device.
// Written only when Mom flips it (db && !_dryRun() — ?dryrun=1 flips on screen and writes nothing); back to on-time removes
// the leaf (null) in the same targeted update; "All" = ONE multi-path update, one leaf per shown kid, never a whole-node set.
// Shown to Mom only (momHereCards), on TODAY's day view, and only for kids whose setting is ON — a kid already OFF in Settings
// has no switch; no kid ON → nothing at all. A kid's own view shows just that kid's switch. Settings is untouched
// (spinGateFor / spinGateToggle / spinGateSetWindow / spinGateSave as before; spinGateSave's set of the node Mom edits there
// carries offByDate along because spinGate holds the live node).
```

## FIXEDDAYTIME

In `FIXEDCLASS`, above `const FDT_DN=["monday","tuesday","wednesday","thursday","friday","saturday"];` (27 lines, verbatim):

```
// SETTIME_TODAY already moves a Family Time block / a fixed class to a new start for ONE date, and its writer takes ANY date
// (sttOpen(kind,a,b,iso) — the Month day sheet opens it for other days); only the card's ⏰ was limited to today. So here:
//   · a Family Time / class card on ANOTHER day this week gets the same ⏰ → sttOpen for THAT day (its own leaf as before:
//     atByDate/<iso> · fixedTimeByDate/<iso>). Today's card keeps SETTIME_TODAY's ⏰ exactly as it is.
//   · a kid's OWN lesson/task card (any day this week, Mom lens) gets the ⏰ → this sheet: a day chip (Today, or a weekday of
//     this week still ahead) and a start time. The card is then FIXED at that time on that date — held like a class in every
//     lay (fxSplitDay in each packAround re-pack · dsRetime · the living-day lay mlQueueLay, where a Mom-required one holds Mom
//     there too · the school-end guard seGuardWeek) — and nothing else about it changes; next week lays as normal.
// The pin lives ON THE CARD, not on the subject: SETTIME's class leaf sits on curriculum/subjects, which every device reads
// ONCE at boot (db.ref("curriculum").once) — a pin there would not reach the kid's own iPad until it reloaded, and the kid's
// device is the one that must hold the card where Mom put it. week<N>/tasks is live on every device.
//   a chosen day that is not the card's own day: week<N>/tasks/<id>/day = <day> and week<N>/momMoves/<id> =
//     {mode:"push", toDay, fromDays:[], pulledFrom:<its day>, fromTime:<its time>, setTime:true, ts} — MOVETODAY's own
//     record shape, so effectiveDay, the sweep and the dialog's "↩ Undo move (back to …)" treat it as Mom's move; fromDays stays
//     EMPTY (a deliberate re-schedule: no day counts it unfinished). The card leaves its old day and lands at the time on the
//     new one; the kid's other open cards that day slide around it through the existing school-end re-lay (seGuardWeek, this
//     kid only), its paths folded into the SAME update — nothing else is re-laid.
// Collisions as SETTIME_TODAY: a class / lunch / a family block the kid is in at that time → one line each, keep its time (work
// packs around both) or move it that day too (its own leaf, same update). A past time on today → "did you already do it then?"
// — Yes writes the pin and checks the card off at that time (finalizeDone, ts = the chosen time, as stCheckAt does); No goes
// back to the picker. Lessons stay in order: a sequenced lesson is refused a day/time that would put it ahead of an earlier
// open lesson of its subject this week or behind a later one (mvtPlan's rule and wording). Day-bound cards (the notebooks,
// subjNoCarry) get a time on their own day only. Every write is ONE multi-path db.ref().update through stWrite (db &&
// !_dryRun(): with ?dryrun=1 the sheet works, memory only). Mom only (momHereCards / momHere); kids never see the ⏰.
// Names: fdt* (none existed). Hooks (one line each, typeof-guarded): taskCard (fdtClockHTML at the end of the badge slot) ·
// fxSplitDay (fdtWinOf) · dsRetime ×2, mlQueueLay movable / lunchOf / Mom's _blkIv, seGuardCtx.isClass (fdtHeld) · undoMomMove
// (fdtOnUndo: the dialog's ↩ drops the pin too).
```

## DAYTIMES

In `FIXEDCLASS`, above `function dtSd(){ return (((typeof rulesData!=="undefined"&&rulesData)||{}).schoo` (16 lines, verbatim):

```
// One DATE's own school start / finish / lunch, for the whole family. Settings ▸ School Day Times keeps the weekday rules
// (every Tuesday); this is one Tuesday. Data, beside SETTIME_TODAY's lunch leaf:
//   config/rules/schoolDay/byDate/<YYYY-MM-DD>         = {start:"11:00 AM", end:"2:00 PM"}   (only what differs; either may be missing)
//   config/rules/schoolDay/lunchByDate/<YYYY-MM-DD>/all = {start,end}                       (SETTIME_TODAY's own leaf, read the same way)
// Order everywhere: the date's own time → the weekday override → the default. The readers each kept their own copy of
// "override, else default" (about 30 of them) — every one now asks dtS / dtE / dtLunch FIRST and falls back to exactly the
// value it computed before, so with no byDate leaf anywhere (dtAny false) every lay, sweep and screen is byte-identical.
// A date in a week not built yet: nothing to move — the generator reads the date's own times when that week is built (her
// ask 4: future weeks on the calendar). A date in the week on the board: schedCascade re-lays it at once (as ⏰ SETTIME does).
// Set from: the day banner (⏰ Day times, Mom lens, any day of the week on the board) and the Month calendar's day sheet
// (School layer, any date). ONE multi-path update through stWrite (Mom only; ?dryrun=1 = this device's memory only).
// Hooks (one line each, typeof-guarded): gateStartMin · rvPlanDay · _agLunchRow · cascadeIntraWeek (closing cap, today open /
// over, the heal, the receiving days, the end-of-week stack, the bookends, the gap fill) · _mvtSchoolStartMin · stSyncCtx ·
// _mlDayEndMin · _mlLunchWin · _mlSchoolMin · dsRetime · runDisplacement (_dayStart/_dayEnd/_dayLS/_dayLE) · auditSchedule ·
// resortDayTasks · seGuardCtx (→ prExtraCtx) · reprojectSubjectWeek dayCtx · _rpRelayMode · cbBeforeSchoolToday · mstAlertsFor ·
// gwBuildDayTasks (cutoff) · gwAutoBalance · generateWeek (start + the Saturday overflow) · the day banner · calDaySheetHTML.
```

## SUNDAYCU

In `FIXEDCLASS`, above `function sucOnMap(){ const o=(((typeof rulesData!=="undefined"&&rulesData)||{}).` (17 lines, verbatim):

```
// Switch: config/rules/sundayCatchup/<kid> = true (Settings ▸ School Day Times ▸ Sunday catch-up, a chip per kid, Mom only;
// off = the leaf goes). No kid on → nothing anywhere changes (sucSet is null, effectiveDay runs exactly as before).
// What a switched-on kid gets: on a Sunday, with the COMING week on the board (its Monday is tomorrow — the Sunday auto-build
// already ran), last week's catch-up shows on Sunday's tab:
//   · every card carried over from last week (generateWeek's "(Carried from …)" cards), and
//   · per subject, as many of that subject's EARLIEST cards as the generator added catch-up sittings for it (catchup:true) —
//     the earliest, not the flagged ones, so the book order never breaks (the flagged extras sit at the END of the week).
// Derived in effectiveDay, NOTHING written: a card done on Sunday is checked there (checkedOnDay "sunday") and leaves the
// week; a card not done is back on its own weekday on Monday, exactly as built. A Mom move (momMoves) always wins.
// The Mom loop lays them live like any today's card (from the school start; ⏰ DAYTIMES sets one Sunday's own times — its
// Sunday door opens once a kid has Sunday catch-up). The cascade, the school-end guard, the catch-up pass and the 8 PM sweep
// skip Sunday as before, so nothing re-lays a Sunday card into the week.
// Hooks (one line each, typeof-guarded): effectiveDay (after the checked branch) · rulesSchoolDayCardHTML (the chips) ·
// _lidWeekdayISO (a Sunday check-off dates to the day BEFORE the week's Monday, SUNDAY_FIRST) · DAYTIMES' Sunday doors.
// Sunday's weekly times (her ask 2026-10-31: every Sunday 9–12 for Polar Express catch-up): Per-Day Overrides offers Sunday once a
// kid is switched on → config/rules/schoolDay/overrides/sunday, read by every day-name reader exactly as Saturday's is. A date's
// own ⏰ byDate leaf still wins over it.
```

## SUCPB

In `FIXEDCLASS` › `SUCPB`, above `function sucBehind(prev,tasks,on,pb){` (7 lines, verbatim):

```
// never makes a "(Carried from …)" twin (carryPlanBacked) or a catchup:true card (_pbCatch: the projection owns backlog — the new
// week simply serves the earliest undone lessons first), so Sunday's tab was EMPTY for exactly the subjects the family runs.
// Now, from the archive of the week that just closed: the lessons that week still owed — a lesson card open on its board at the
// close, or a lesson a re-lay sent "to next week" (archive.deferred, written by gwCommit from that week's relayLog) — counted per
// kid + subject among the cards the NEW week serves (so a lesson checked off on Sunday keeps its place and the count never
// shifts), and that many of the subject's earliest cards show on Sunday, exactly as a catch-up sitting does. Nothing written.
// PURE: prev = the closed week's archive entry, tasks = the board, on(kid) = the switch, pb(kid,sk) = plan-backed → {kid|sk: n}
```

## FIXEDCLASS · FX_JOIN_LEAD

In `FIXEDCLASS`, above `const FX_JOIN_LEAD=30;    // doors open this many minutes before the start` (9 lines, verbatim):

```
// ── WHEN THE DOOR IS OPEN ──
// The class row is not useful all day: at 8am he'd tap into an empty classroom, and a
// permanent button invites tapping for its own sake. So it opens shortly BEFORE the class
// and stays open until a bit AFTER it ends.
// The window is derived from the class's own time, not hard-coded, so every class she adds
// later gets a sensible door with no extra setup. German (10:00, 45 min) => 9:30-11:00.
// ⭐ The tail deliberately runs past the END, not the start: if the wifi drops at 10:35 he
// must still have a way back IN, and a window that shut at 10:30 would have stranded him
// mid-class.
```

## FIXEDCLASS · fxClassOpen

In `FIXEDCLASS`, above `let fxClassOpen=null;              // {kid,sk,title,url,taskId}` (9 lines, verbatim):

```
// ── THE CLASS SCREEN ──
// ⚠ Outschool (and most live-class sites) send `x-frame-options: SAMEORIGIN`, so the class
// CANNOT be embedded in this app — an <iframe> would render an empty box. Verified against
// the real classroom URL 2026-09-12. So the shape is: the class opens in its OWN TAB, and
// the header he navigates back with lives HERE, on a full-screen app page that stays put
// behind that tab. Tapping the card opens this; the class is one more tap. That way he is
// never stranded on a page with no way home, which a bare link would do.
// State is per-device (localStorage), because "Lincoln is in class on THIS tablet" is not
// family state and must not sync to anyone else's screen.
```

## LESSONLINK

In `FIXEDCLASS` › `LESSONLINK`, above `function llParseRef(ref){` (9 lines, verbatim):

```
// Singapore Math cards should open Nicole the Math Lady's lesson for THAT card, the way a class
// card opens its join link). Generic on purpose — any subject whose cards carry a lesson ref.
//   subject.lessonUrl   — a URL template Mom pastes, with {book} {chapter} {lesson} {ref} holes,
//                          filled from the card's lesson ref ("5B Ch.12 L2" → 5B / 12 / 2).
//   subject.lessonUrls  — { <lesson id>: url } per-lesson overrides; an override wins over the template.
//   subject.linkLabel   — the words on the button ("Nicole the Math Lady"); default "Open lesson".
// Every write is one targeted field on this one subject (ceSaveField, or lessonUrls/<id>), so
// ?dryrun=1 stays inert. Settings are Mom-only (momHere()); kids only ever see the link.
// The app never invents the site's URL pattern: the template is hers to paste.
```

## LESSONRES

In `FIXEDCLASS`, above `const LR_PARTS=["links","supplies","books","orders","notes"];` (21 lines, verbatim):

```
// books to check out, things to order, and Mom's notes. The record hangs on the lesson row the Grid already keys:
//   curriculum/resources/<kid>/<subjectKey>/<lid>      = {links:[{url,label}], supplies:[{name,qty?,kids:true|false}],
//                                                        books:[{title,by?,checkoutBy?}], orders:[{name,url?,orderBy?}], notes}  (any part absent)
//   curriculum/resources/<kid>/<subjectKey>/_subject   = the same shape — the subject default, used by every lesson of that
//                                                        subject that says nothing for that part.
// Every write is ONE targeted part — …/<lid>/<part> or …/_subject/<part> — never the whole node; Mom-only (momHere());
// db && !_dryRun() only, so ?dryrun=1 stays inert. The LESSONLINK link stays exactly as it was; `links` adds beside it, and a
// card with two or more links shows one small "Links ▾" menu instead of one button.
// Kids: a card shows ONE line — "🎒 bring: glue stick, ruler" — from the supplies whose kids flag is on. Notes are never kid-facing.
// The Sunday list (the old Supplies tab's slot) is DERIVED from the laid lessons of THIS week and NEXT: supplies, books and
// orders, grouped by kid then by kind, one tick per item per week. The 29 hard-coded Howe items are gone, not migrated (her
// decision 2026-10-23); the list starts empty. Ticks keep the <week>/supplies/<id> path; the id is kid + subject + kind + item,
// so a tick survives a re-lay. Lead-time dates (check out by, order by) are optional; the ones due within two days also sit on
// Mom's Day 🔴 Now with ✓ Got it (the tick). Staples (pencils, glue sticks, printer paper…) have no subject: supplies/staples/<id>
// = {name, state: have|low|out}, tap to cycle — the Kitchen's staples pattern, its own data; low and out ones join the list.
// 📷 From a photo: a photo (shrunk with _cbShrinkImage) or pasted text goes to Claude through the same call the Kitchen capture
// uses (kitCapAsk, the family key); the answer lands as DRAFT rows Mom ticks, each with a lesson picker pre-filled when the
// printed reference ("Lesson 12") matches a laid lesson (llParseRef), else the subject default. Nothing is written until Save;
// unticked rows are dropped. No key → the button says where to add one (Settings, as the Kitchen does).
// Nothing in the scheduler, generator or lay changes. Family Time items are untouched. A deeper Builder planner view over this
// same record is a later session.
```

## LRCACHE

In `FIXEDCLASS` › `LRCACHE`, above `const LR_CACHE_MAX_MS=5*60*1000;` (7 lines, verbatim):

```
// the home base tab from other tabs takes more time than all the others"). Measured on the live app: lrBuildList() ~1.0 s per
// call on the Mac (several seconds on her iPad) — every Home Base draw re-laid every plan-backed subject of every kid twice
// (gvDerivedColumn inside lrLaidLessons, this week + next). Her yes: "keep the due-soon list and rebuild it only when lessons,
// plans or check-offs change". The laid lessons per kid+week are kept with a fingerprint of everything the lay reads — today,
// the active week, all curriculum data (lessons, subjects, done = check-offs, plans), this week's cards, the calendar — and
// re-laid the moment any of it changes (plus at most every 5 minutes, for anything the fingerprint can't see). Supplies,
// books, staples and ticks are still read fresh on every draw. Pure: nothing is written.
```

## LRPLANNER

In `FIXEDCLASS`, above `let lrpOpen=null;   // {kid, sk} while the table is open in the Builder subject ` (10 lines, verbatim):

```
// In the Curriculum Builder's subject view, "📋 Plan resources" opens a table for that kid + subject: a first row "Subject
// default", then one row per lesson of subjects[kid][sk].lessonSeq. Columns: Lesson · Links · Supplies · Books · To order · Notes.
// Each row is keyed EXACTLY as the Grid's 📎 panel keys that lesson (lrOpenPanel): the lesson id when the subject carries
// lessonIds (lidsFor — the id at that row, the identity a plan-backed Grid cell gives), else lrKeyForText(kid,sk,text).
// A cell shows the lesson's own items; what it inherits from the subject default is faded and labelled "default" (lrFor's _from).
// Tapping a row (or a cell) opens the SAME 📎 panel for that lesson, so every edit is the existing lrAddItem / lrEditItem /
// lrRemoveItem / lrSaveNotes / lrSetSubjectDefault → lrWrite: one targeted part, Mom-only, ?dryrun=1 inert. Nothing new is
// stored. "📷 From a photo" is the existing capture (lrCapOpen) preset to this kid and subject. Mom-only throughout (the
// table carries notes). Rows wrap into stacked cells at phone width — no horizontal scroll. Scheduler, generator, lay and
// the Grid are untouched.
```

## UNITTRACK

In `FIXEDCLASS`, above `const UT_LEVELS=["little","early","middle","upper"];` (24 lines, verbatim):

```
//   record; BRIEF_units_build_2026-10-27.md T1; her go 2026-10-27 after her 14 answers of Oct 26). Her ask 2026-10-24: units
//   that reach the schedule themselves; Sara's "a box for drill cards, a box for books, a box for video clips, a box for fun
//   activities/field trips". Nothing here lays anything — Put on the schedule (T2) does; this PR gives a unit its days.
//   · THE RECORD (content, travels with the unit): unitStudies/<id>/track = {mode:"seq"|"week", perWeek, roles:{Mon:…},
//     rungLog:"kid"|"none", days:[{id, n, wk, role, t, res, cards, rungs, words, read, place, craft, note, nb, off}]} and
//     unitStudies/<id>/opening. Every part of a day is optional; res parts are cleaned with lrClean (LESSONRES's own shapes);
//     rungs and words.parts are keyed little · early · middle · upper only — a day has rungs only where Mom wrote a question
//     (her answer 3); track.rungLog = "kid" (graded and logged per kid) | "none" (absent = none: not tracked, "so it doesn't
//     feel like school", her answer 4) is read here and used by DAYCARD. No kid's name ever lives in a unit.
//   · THE POINTERS a laid card follows (read here, written by T2): a family item's in-order line carries u:{id,d}; a week-by-
//     week item carries track.unit={id,fromWeek} (wk = book week − fromWeek + 1, role = that weekday's role); a kid's subject
//     record carries unit={id} (lesson i → the day with n = i+1). utDayForTask(t) → the day, or null when nothing points.
//   · THE RESOLVER'S ONE NEW LAYER: lrFor(kid,sk,key) reads lesson's own → UNIT DAY → subject default; _from[part]="unit".
//     The family's own additions still live in curriculum/resources and lrWrite is untouched — the unit day is the shared
//     layer a family's edits never write. A craft's supplies join the day's supplies tagged craft:true. The Sunday list's
//     items keep today's lrItemId, so ticks and lead-time dates work unchanged. With no track anywhere, lrFor, lrBuildList
//     and the family cards are byte-for-byte today's (tested against HEAD's own blocks).
//   · THE 📅 DAYS SECTION on a unit's page, above the decks: one row per day (title · links · books · supplies · cards · craft)
//     read from the track; Mom-only editing through utWrite(id, dayId, part, value) = ONE targeted set of
//     unitStudies/<id>/track/days/<i>/<part> (dry-run inert). Days are appended only (utDayAdd), never re-ordered or deleted
//     — a day may be marked off. A card a day names gets ch = that day's n on the unit card (one targeted set per card) so the
//     gate T2 adds can read it. A unit with no track reads "Give this unit days and it can go on the schedule." No Put on the
//     schedule yet. unitPlanNudges skips a unit that has a track — its days are its schedule.
//   · Nothing in the scheduler, generator, lay, Grid, notebook or mastery changes. No shuffle emoji, no kid's name.
```

## UNITAUDIO

In `FIXEDCLASS`, above `const UA_MAX_MB=60;` (9 lines, verbatim):

```
//   kinda like the celebration songs but its own and in its spot"). Her SOTW and Curiosity Chronicles chapters live on her Mac; the
//   board needs a URL. The pattern is FAMCELEB's celebSongUpload — the type check, a size limit, a Storage ref, the status line — with
//   its OWN path and nothing shared: unitAudio/<unitId>/<dayId>/<safeName>; the celebration songs' songs/ path and list are untouched.
//   · On a unit day's editor in the 📅 Days table (Mom only), next to the read strand: ⬆ Upload recording — MP3 or M4A, up to
//     UA_MAX_MB (a chapter: 60 MB; the Storage rules must allow unitAudio/ at that size — needs her eyes on the first real upload).
//     On success ONE targeted set through utWrite: the day's read = {mode:"listen", what, url} (what = the day's read.what, else the
//     file's name). ✕ asks, deletes the file from Storage and clears read.url (the mode and what stay) — one set through utWrite.
//   · The day card's 🎧 Listen plays read.url (DAYCARD); a day with a link instead of an upload keeps the link.
//   · Dry run: no upload, no write — the status line says so. No kid's name in code.
```

## PUTSCHED

In `FIXEDCLASS`, above `const PS_DAYS=["Mon","Tue","Wed","Thu","Fri"];` (26 lines, verbatim):

```
//   link + the gate; BRIEF_units_build_2026-10-27.md T2; her answers 2026-10-26: 1 "a new unit goes to the whole family as a
//   Family Time subject — Mom unticks kids to make it one kid's", 5 "the start is Mom's option: a set time, or scheduler picks",
//   14 "Sara puts her Thanksgiving unit on her schedule herself"). Nothing new is laid: the track lands through the two doors the
//   app already lays days through.
//   · THE SHEET (Mom-only, on a unit with days): Who does this? (every kid pre-picked) · How often (the weekdays) · In order /
//     Week by week · Minutes · Starts (right after lunch / a set time / scheduler picks, as famWhoAt) · the first day. It refuses
//     when a family item or a kid's subject already points at this unit, and offers Open it.
//   · 2+ KIDS → the write famWhoSave makes: the item {key, name:u.title, minutes, track} joins the block whose kids are exactly
//     the picks, else a new block named after the unit (at = the start picked) — ONE famWrite of <id>/items or of the block.
//     In order: track.list = one line per day {t:"Day n — "+day.t, n:1, u:{id,d}}. Week by week: {mode:"week", book, startDate,
//     startWeek:1, total, days:roles, topics, unit:{id, fromWeek:1}} — it needs the unit's roles.
//   · 1 KID → the record the Add Subject save writes (display, device, minutes, days, allowedDays, rules, total, priority,
//     lessonSeq = "Day n — t" per day, lessonIds born with _lidAlign, timesPerWeek) plus .unit={id}, ONE set of
//     curriculum/subjects/<kid>/<sk> (+ curriculum/lastEdit as ceAddSave). Nothing else on a subject record changes shape.
//   · THE GATE: cat_gate/<deck> = {fam:<blockId>, item:<key>} for a family unit, {subject:<sk>} for one kid — one targeted set
//     per deck per kid (the path _ustWrite uses), written BEFORE the existing unitEnroll runs for a kid who is not enrolled, so
//     enroll starts only the cards whose day is open (one guarded line in unitEnroll). mastBankEligible reads a {fam,item} gate
//     from the place the card reads: in order → the day of the last line famDoneN has finished (a ×2 line needs both sittings);
//     week by week → the book week the calendar is on (famLessonMap's label) − fromWeek + 1; bank entries with ch ≤ that may
//     start. Any doubt (block or item gone, no track, no label) → the full bank, as RS4K fails open. mastGateChapter reads
//     "Day n — …" titles. GATESTART starts a {fam,item}-gated deck on the next drill save as it does a book-gated one. Mom's ▶
//     Start (mastPullItem) stays ungated. Word Roots' after:"done" gate is untouched. A staged unit (u.stages) is not enrolled
//     here — Mom enrolls each kid at their stage as today.
//   · Family cards for a unit day draw as today; the card's lesson label is the track line's t. Nothing in the generator, lay,
//     Mom loop, re-lay or Family Time placement changes. Dry run: the sheet works, the screen changes, nothing is written and the
//     enroll step (unitEnroll writes directly) is skipped. No kid's name in the block.
```

## UNITFT

In `FIXEDCLASS`, above `const UFT_DOW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];` (26 lines, verbatim):

```
//   "she clicked for tomorrow, but it showed up for today in the grid. And then there is no way that you can actually click it
//   and change the date. And even though it shows up for today, it is not in her schedule either … we definitely need things to
//   be adjustable on when they start. And so she can play with it and kind of see what it looks like … It needs to be pretty
//   adjustable.")
// The live incident (DeWalt, 2026-11-11, block fbmusz3l9q, item imwcjdfwd): psApply wrote the in-order item with NO start date
//   (the sheet's First day only reached week-by-week tracks), so famLessonMap gave Day 1 to the first run day ≥ today (Wed 11/11)
//   on all five block days (the unit's 4 a week unread); and family cards are laid only when a week is BUILT (famDayCards inside
//   gwBuildDayTasks) — nothing laid the new item into the built week6, so the Grid (drawn from the block) showed a card that
//   week6/tasks never had. The only date picker on the item afterwards was the make-up "counting from" date, which moves nothing.
// What this block does — only for a UNIT item (its lines carry u:{id,d}, or week by week track.unit) that carries track.startDate,
// track.perWeek or track.paused; every other family item lays exactly as before:
//   · THE GATE uftOnDay(b,it,dayName,ds): nothing before startDate (local "YYYY-MM-DD" strings compared as text, never a Date read
//     through UTC), nothing while paused, and in order at most perWeek of its run days in one Mon–Sun week (the first ones from
//     the start). famLayout, famAutoUnits and famCellState ask it (one tagged line each), so the week build, the re-timers, the
//     Grid, the lesson map ("Day n") and the preview all read the SAME days.
//   · THE RE-LAY: the one re-lay door, relayWeek (RELAY_START), takes {fams:[{id,key}]} — pass F (uftRelayFams) runs inside the
//     relay's lock before the sweep: the item's cards for the board week's remaining days from its start are the generator's own
//     (famDayCards); missing copies are added, open copies on a day it no longer runs come off — ONE multi-path update of
//     week<N>/tasks/<id> leaves, never the whole node. Past days, a card already checked or claimed, and today's card once its
//     time has come never change (a card is still ADDED for today when the start is today, even after its time: the Grid shows
//     today's day, so the schedule does too — Mom checks it or it is made up by the item's own "if a day is missed"). The relay's own diff writes the what-moved line ("· 6 added") and its Undo (cards + setting).
//   · psApply writes startDate (the sheet's First day) + perWeek (the unit's pace) on an in-order family item, then re-lays.
//   · "Starts on" (date) · "Runs on" (days) · "⏸ Pause / ▶ Resume" on the item, in the Family Time editor and on the unit's row in
//     the Units tab — one leaf each under config/rules/familyBlocks/<id>/items/<i>/…, through famWrite (Mom only), then the re-lay.
//   · THE PREVIEW: the Put-on sheet draws the first two weeks ("Thu 12 · Day 1") from the same gate before anything is written.
// Next week isn't built yet: the week build lays it through the same gate. ?dryrun=1 → this device's memory only.
```

## FTPAUSE

In `FIXEDCLASS` › `FTPAUSE`, above `function uftPausedOn(tr,ds){   // is this a paused day for the track?` (12 lines, verbatim):

```
//   the family does "Christmas school" in December — pause Science and History for the month, pick up where they left off in
//   January. Only a unit item could pause; her Science (in order) and History (week by week) could not.)
// One mechanism — the unit's: the leaves under config/rules/familyBlocks/<id>/items/<i>/track/ and the gate uftOnDay above:
//   · paused: true          — a pause exists (as before; alone, with no pauseFrom, it means every day — the old unit pause)
//   · pauseFrom: "YYYY-MM-DD" — the first paused day (⏸ with no date = today; never a past day)
//   · resumeOn: "YYYY-MM-DD"  — the first day back (optional; without it, paused until ▶ Resume)
//   · pausedBefore/<from>: "<resumeOn>" — an earlier pause, kept when a new one starts, so its days stay paused for good.
//   A paused day is not a run day: famLayout lays no card (the block shrinks or goes), famCellState says no, so the lesson map
//   never gives it a lesson — week by week counts only weeks it runs, in order hands the next lesson to the next run day — and
//   famOwedList never calls it missed. The dates stay after the pause is over, so past weeks keep counting right.
//   ▶ Resume after the pause began writes resumeOn = today (the paused days stay paused); before it began (or the same day)
//   it removes the leaves. Each write is famWrite (Mom only, dry-run inert) and then the one re-lay door (pass F), with an Undo.
```

## DAYCARD

In `FIXEDCLASS`, above `var dcState=null;   // {bid, key, taskId, words:{}, from} while the board is ope` (24 lines, verbatim):

```
//   BRIEF_units_build_2026-10-27.md B2; her answers 2026-10-26: 3 "rungs only on a day where Mom adds a question", 4 "logging is
//   Mom's option per unit: graded + logged per kid, or not tracked", 8 "the big screen AND an Open today's card button on each
//   kid's family card", 13 "the board = the LG StanbyME for her; Sara may use an iPad → both"). The look is the approved
//   Gathering frame: big type, one leader, one screen, the close "You anchored the day".
//   · THE VIEW: dcOpen(blockId?, taskId?) opens it on any tab (the app's chrome hides — body.dc-board, as a kid's study does);
//     🏡 Today's card on Kids' Corner's picker, 📺 Today's card on Mom's Day 🔴 Now and on the Family tab (UNITSTAB), and an
//     "Open today's card" button on each kid's family card all open the same view. For each family block running today (one at
//     a time, a strip to switch) the item's card for today; when it points at a unit day (utDayForTask) the day is drawn: title,
//     the feature (the place's or a card's picture, with its caption), the book (its title, its cover when a picture exists),
//     ▶ the video / link menu (lrLinksFor over the card's record), the activity it queues, the cards it opens (names, with
//     pictures from the unit's visuals), the rungs by level — only where Mom wrote a question — with each present kid's name
//     mapped from the roster's grade (little · early · middle · upper), the words on the screen (📜 Show the words, the parts by
//     level), the read strand (🎧 Listen plays the day's recording, else its link · 📖 Mom reads · 🗣 Recite), the note. A day
//     with none of those shows title + links only. A family item with no unit day draws as the Schedule does: title, lesson
//     label, links from FAMRES.
//   · THE CLOSE: Mom's one ✓ = the family card's existing check path — tapTask on the first open copy: the "Done — everyone"
//     dialog with FAMATTEND's not-here chips, or the ⭐ rate screen when the item pays — so finalizeDone fans out to every copy
//     as today and FAMCELEB's celebration fires from there when the block has one. Then "You anchored the day. Now off you go →"
//     back to the kids' own day. A kid's tap never checks (as today: "Mom checks this off").
//   · RUNG LOGGING: when the unit's track.rungLog is "kid", Mom taps ✓ or ✗ per kid on each rung and ONE targeted set writes
//     unitLog/<unitId>/<dayId>/<kid> = {rung, ok, at} (a new family path). "none" (the default) shows no marks, writes nothing.
//   · LIGHT: nothing at boot (functions only; the view draws when opened), no data URIs — pictures by URL — big type at TV
//     widths and on a phone, the colour-emoji font stack (.memoji) for emoji. The TV has no speech voices, so nothing here
//     speaks. Nothing in the scheduler, generator, lay or Family Time placement changes. No kid's name in code. Dry-run inert.
```

## UNITACTCHK

In `FIXEDCLASS` › `UNITACTCHK`, above `function dcActKids(u){ const en=(u&&u.enrolled)||{}; const R=(typeof ROSTER!=="u` (5 lines, verbatim):

```
//   activity off from the card instead of leaving the day for the Units page). Under 🎨 Today's activity: one small chip per kid
//   enrolled in the unit. Mom's tap calls the Units page's own ✓ Done (unitActivityDone → unitStudies/<id>/activityLog/<kid>/<key>,
//   points as there), so the card and the Units page are ONE record both ways, and tapping again un-checks the same way. Mom-only
//   (momHere(), as the Units page's ✓ Done); a kid sees each name's state (✓ done · ⏳ claimed · ○ not yet), nothing to tap.
//   No new data or path; dry run stays inert through the app's db patch. A card with no unit day or no activity draws as before.
```

## DCACTS

In `FIXEDCLASS` › `DAYCARD`, above `function dcActivities(g){` (5 lines, verbatim):

```
//   day"; Adrienne 2026-11-22: "build as many in as many sessions you need to get done. go with her answers and build"). A beta mom
//   writes two activities on one day (a younger and an older version; a draw and a build); a day's nb names only ONE, so the card
//   showed the first and the second never got a ✓. The Builder and the day editor already write day:n on every activity.
//   Now the card lists the nb one first (as before), then every other activity whose day is this day's n, in the unit's order —
//   each its own row with its own ✓ chips (UNITACTCHK). A day with one activity draws byte-identical to before. Reads only; no write.
```

## OPENING

In `FIXEDCLASS`, above `const OP_STEPS_DEFAULT=["Gather","Date","Weather","Poem","Today\u2019s card","Re` (16 lines, verbatim):

```
//   opening + roles; BRIEF_units_build_2026-10-27.md G1; her answers 2026-10-26: 5 "the start is Mom's option — a set time or scheduler
//   picks" (PUTSCHED's Starts, nothing forced), 6 "The Gathering runs week by week", 7 "the Ancients year is 18 fortnight units, each
//   put on the same Gathering item in turn"). The Gathering memory notes: anchors + one card a day, four rungs, the actual words on
//   the screen, read/listen cadence, the 7-step flow, "You anchored the day"; the Ancients note: the weather job by level, instruments
//   not composers.
//   · THE OPENING: unitStudies/<id>/opening = {steps:[…], weather:{little,early,middle,upper}, poem:{title,by,text,parts,from?,to?} or
//     poems:[…] (a new poem starts at a week — the monthly swap), sound:{name,url,from?,to?} or sounds:[…]} — edited on the Days
//     section (Mom only), ONE targeted set per part: unitStudies/<id>/opening/<part>.
//   · THE DAY CARD (DAYCARD): when the unit has an opening, before the day — the flow strip (1 Gather → 2 Date → 3 Weather → 4 Poem
//     → 5 Today's card → 6 Read-aloud → ✓), the date, the weather jobs with each present kid's name by level, the poem of this week
//     with 📜 Show the words and the parts by level, the sound's ▶ while gathering (its link; nothing speaks — the TV has no voices);
//     then the day as DAYCARD draws it.
//   · WEEK BY WEEK: a unit whose days are written in order can still be laid week by week when its track has roles — a day's week is
//     its wk, else ceil(n / perWeek); its role is its role, else the weekday's role in order (opDayWk / opDayRole, read by UNITTRACK's
//     utDayForFam and utDaysForKey and PUTSCHED's psWeekTrack). The Days table groups days by week with their roles.
//   · Nothing in the lay changes; a missed day is the track's own missed rule (FAMMAKEUP). No kid's name in code. Dry-run inert.
```

## CRAFT

In `FIXEDCLASS`, above `let crPic={};   // {<uid>|<dayId>|<stepIndex>: "Saving photo…"} while a step's p` (13 lines, verbatim):

```
//   B3; her ask 2026-10-24: "a craft section for instructions and supplies"). Read with UNITTRACK (utWrite, the Days table), UNITBUILD
//   (the Builder's day boxes), DAYCARD, LESSONRES (the Sunday list) and the pictures path to Storage (picStore).
//   · THE DAYS TABLE: a day's editor gets ✂️ Craft — title, steps one per line (📷 a photo per step, shrunk and stored by URL through
//     picStore, never a data URI in the record), supplies one per line (qty name) — saved as ONE part through utWrite(id, dayId,
//     "craft", …) (dry-run inert). A unit with one project can carry the craft on the unit as a whole: unitStudies/<id>/track/craft,
//     edited on the Days section, ONE set of that path (crTrackWrite).
//   · THE BUILDER (UNITBUILD): each day gets a fifth box, ✂️ Craft (title · steps · supplies), written into the record's day as
//     craft — the same shape; the Builder's one transaction carries it.
//   · THE SUNDAY LIST: a craft's supplies join the day's supplies through UNITTRACK's layer (utResOf tags them craft:true) the week
//     the day is laid, with the kids flag on; lrBuildList and frBuildFamily carry the tag to the row, which reads "✂️ for the craft".
//     A unit-level craft's supplies list with the unit's FIRST laid day (utDaysForKey / utDayForFam hand the track's craft to day 1).
//   · THE DAY CARD (DAYCARD): the steps as a numbered list with their photos, big type; the supplies under them.
//   · Mom-only edits, one targeted write per part, dry-run inert. No kid's name in code.
```

## UTADDACT

In `FIXEDCLASS`, above `function utaaStr(v,n){ return String(v==null?"":v).trim().slice(0,n||120); }` (12 lines, verbatim):

```
//   gratitude scavenger hunt. I can not figure out how to add things or edit the unit. I did click on the unit and the day but then
//   I could not see where I could add an activity. So is that a thing we could do??"). On main the ✚ Builder's "🎨 Activities &
//   field trips" box exists only before Save; afterwards nothing on the unit page adds an activity (the day editor skipped nb).
//   · THE DAYS TABLE (UNITTRACK's day editor, under the craft): a 🎨 Activity on this day box. A day without one takes ONE line in
//     the Builder's own shape — "title | points | a line about it" — and + Add. A day that already names one (nb.activity) shows that
//     activity's title, points and line with ✎ Save; + Add never re-points a day that has one.
//   · THE RECORD is the Builder's (ubRecord), so the day card (dcActivity) and the 🎨 Activities section read it unchanged:
//     unitStudies/<id>/activities/<next free index> = {key, title, emoji:"🎨", kind:"sheet", points (5 when blank), day:n, desc?}
//     and unitStudies/<id>/track/days/<i>/nb = {activity:key} — ONE multi-path update, both paths targeted (never a whole-node set
//     of activities or track). The key is slugged like ubSlug, suffixed _2, _3… when the unit already has it.
//   · ✎ Save writes only unitStudies/<id>/activities/<j>/title | points | desc (the changed ones, one update); nb stays.
//   · Mom-only (momHere), dry-run inert, plain kid-safe text; no interval, no listener, no kid's or family's name in code.
```

## UACTKIND

In `FIXEDCLASS`, above `const UAK_TYPES=[["notebook","\u{1F4D3}","Notebook activity"],["screen","\u{1F4F` (11 lines, verbatim):

```
//   that are currently there are for notebooks and should be called notebook activities … We need another type of activity … or
//   multiple types"; Adrienne 2026-11-22: "go with her answers and build" — labels §5 Q1, five kinds §2).
//   · ONE new field on the one record: unitStudies/<id>/activities/<i>/type = "screen" | "print" | "link" | "hands". No field =
//     📓 Notebook activity, so every activity that exists today stays exactly what it is, with no write, and draws byte-identical.
//   · THE DAY EDITOR's 🎨 box (UTADDACT) gets a row of five chips, 📓 pre-picked (or the activity's own kind on ✎). + Add puts
//     the kind into the same one update (📓 → no field: today's record, byte for byte); ✎ Save writes only
//     unitStudies/<id>/activities/<j>/type when it changed (back to 📓 → null, the field goes). Mom-only, dry-run inert (UTADDACT's).
//   · THE UNITS PAGE: the section reads "📓 Notebook activities" while every activity is one (§5 Q1); once a unit has another kind
//     it reads "🎨 Activities" and each other-kind row carries its chip. 🖨 Print and 📓 Notebook hide for 📱 and 🔗 (they would
//     print an empty box). Claims, ✓ Done, points, the day card's ✓ chips: unchanged for every kind (they read key/title/points).
//   · What each kind DOES arrives with its own slice (🔗 link next; 🖨 PDF, 🧪 supplies later). No kid's or family's name in code.
```

## UACTLINK

In `FIXEDCLASS`, above `function uakUrl(v){ const s=String(v==null?"":v).trim(); return (s.length<=500&&` (11 lines, verbatim):

```
//   for a link of a web page"; a beta mom 2026-11-20: "The kids can open the ones I mark OK" = §5 Q2 / §3.2, Adrienne 2026-11-22:
//   "go with her answers and build").
//   · THE BOX: when 🔗 is picked in the day editor's 🎨 box, an address box and one tick, "Kids may open it alone", off by default.
//     The address must start with https:// (nothing else is kept). + Add puts url (and kidOpen:true only when ticked) into
//     UTADDACT's same one update; ✎ Save writes only unitStudies/<id>/activities/<j>/url and/or …/kidOpen when they changed
//     (unticked → null). No address → nothing written, a toast says why. Picking another kind later leaves url as it was.
//   · TODAY'S CARD: the activity's row gets a big "🔗 Open: <title>" button (▶ purple when it is a video, as the day's links
//     draw), new tab, noopener. On a kid's device (Kids' Corner picked a kid, Mom mode off) the button shows ONLY when Mom ticked
//     the box; otherwise the row says "👩 Mom opens it". Mom always sees it; so does the big screen (no kid picked). Opening the
//     link never marks anything done — the ✓ chips stay the one record.
//   · Mom-only edits (UTADDACT's gate), dry-run inert; no kid's or family's name in code.
```

## UACTPRINT

In `FIXEDCLASS`, above `const UAP_PDF_MAX_MB=20;` (20 lines, verbatim):

```
//   another type of activity … or multiple types"; a beta mom 2026-11-20: reminded "The week before on my weekend list", and a family-time
//   sheet is one for everyone (§7.1 "How many to print"); her go 2026-11-22: "go with her answers and build").
//   · THE BOX: when 🖨 is picked in the day editor's 🎨 box — "📄 Add a PDF" (up to UAP_PDF_MAX_MB, a PDF only) and one tick, "One for
//     the family", off by default. The file goes to Storage pictures/units/<unitId>/activities/<key>/<name>_<stamp>.pdf (UNITDAY_EXTRAS's
//     put: content type PDF, cached a year); the record keeps only the https link. A failed upload is refused and said plainly
//     ("Didn't save: …") — never a data URI in the database. Replacing a PDF leaves the old file in Storage (stamped names, never reused).
//     On a day with no activity yet, the picked file waits on this device until + Add, then uploads under the new activity's key.
//   · THE WRITES (Mom only, behind db && !_dryRun(), each its own targeted path):
//       unitStudies/<id>/activities/<j>/pdf = {url, title}  (title = the file's name; the shape UNITGATHER already reads)
//       unitStudies/<id>/activities/<j>/type = "print"      (only when the activity was not one yet — Mom picked 🖨 and added a file)
//       unitStudies/<id>/activities/<j>/oneCopy = true|null  (the tick; + Add carries it in UTADDACT's one update)
//     Dry run: nothing uploaded, nothing written, the line says so.
//   · TODAY'S CARD (every device — the board, Mom, a kid's tablet): the activity's row says "🖨 Finish the paper Mom printed: <title>".
//     Text only: the file is never offered to a kid, and an old TV may have no PDF viewer (§3.3).
//   · THE 🧺 SUNDAY LIST (lrBuildList's one hook) and so Mom's Day "🧺 Sunday list — due soon": "🖨 Print ×N: <title>" for a unit day
//     laid this week or next, due the Sunday before that day's week, with ✓ Got it — the tick is the Sunday list's own,
//     <week>/supplies/<id>. N = the kids whose own subject lays the day; ×1 on Family Time or when Mom ticked "One for the family".
//     A family-time day sits under 🏡 Family; a kids' day under the first of its kids (one row, never one per kid). The row's
//     "open →" is the PDF. It is never sent to the 🛒 shopping list (BUYLINK skips it) and never on a kid's "🎒 bring" line.
//   No kid's or family's name in code. A unit with no 🖨 activity draws and lists exactly as before.
```

## UACTPAGES

In `FIXEDCLASS`, above `const UAPG_MAX=20;` (15 lines, verbatim):

```
//   "Pages at upload, always, up to 20 pages (so the switch can flip later; longer PDFs stay paper-only)"; a beta mom 2026-11-20: a
//   page done "Either. I'd pick page by page" — so a printable needs its pages before the on-screen switch (4c) can offer it;
//   her go 2026-11-22: "go with her answers and build").
//   · WHEN: right after UACTPRINT has stored the PDF and written …/pdf. Mom's device reads the SAME local file with pdf.js — loaded
//     here, on demand (nbLoadPdfJs: cdnjs 3.11.174, as 📕 Workbooks; never on a kid's device) — and draws each page the way
//     wbAddBook does (scale 1.6, white under the page, JPEG 0.84). Why now and why pictures: a Storage link carries no
//     cross-origin header, so pdf.js can never read the PDF back later; an <img> can show the page anywhere (wbAddBook's note).
//   · STORAGE: pictures/units/<unitId>/activities/<key>/<the PDF's own stamped name>_p<n>.jpg — beside the PDF, so a replaced PDF
//     never overwrites a page another device may be showing (stamped names are never reused; old files stay, as UNITDAY_EXTRAS's).
//   · THE WRITE: ONE update, one leaf per page — unitStudies/<id>/activities/<j>/pdf/pages/<n> = <https link> (the workbook's
//     imgs{n:url} shape) — only once every page is in Storage, and only if the activity still holds the PDF these pages came from.
//     A page that fails, a link that is not https, or no pdf.js (offline) → no pages at all: the printable stays paper only.
//   · At most UAPG_MAX (20) pages: a longer PDF makes none. On screen: nothing new except the upload line — "… — and N pages.",
//     "… — over 20 pages (N), so paper only.", or why the pages didn't make. Mom only (UACTPRINT's gate); dry run: nothing.
//     Nothing reads pages yet (the on-screen viewer is 4c). No kid's or family's name in code.
```

## UACTSCREEN

In `FIXEDCLASS`, above `const UASC_PEN_W=0.004;   // of the page's width; the workbook pen is 0.0026 (a ` (26 lines, verbatim):

```
//   her words 2026-11-19: "i think also a pdf can be editable together like worksheets?" · "develop that"; a beta mom 2026-11-20: a
//   page done "Either. I'd pick page by page", her kids have "No, fingers only", and she checks "later on my own screen";
//   her go 2026-11-22: "go with her answers and build").
//   · THE SWITCH on the 🖨 box: "How it's done: 🖨 paper · ✍️ screen · either" → unitStudies/<id>/activities/<j>/do, written by
//     ✎ Save (its own path, only when it changed; Mom only, UTADDACT's gate, dry-run inert). No `do` = paper, so every record that
//     exists today draws and acts exactly as before. A printable with no pages (none made, over 20, offline at upload) offers
//     paper only and says why. A NEW printable starts as "either" the moment its pages are made: UACTPAGES' one update carries
//     …/do = "either" too, only when the record has no `do` (Mom's own pick is never overwritten).
//   · TODAY'S CARD (the day card on every device): paper → the 🖨 line, byte for byte. either → the 🖨 line + the screen door;
//     screen → the screen door only. The door: a kid's own device (Kids' Corner picked him, Mom mode off, he is in the unit) →
//     "✍️ Do it on the screen"; Mom (momHere) → "👁 Look · <name>" per kid in the unit; the shared board → a line, no button.
//     Mom's Day "⏳ waiting for your check" gets the same "👁 Look" beside ✓ Approve on a claimed screen printable.
//   · THE VIEWER = 📕 Workbooks' own (wbOpen: page picture, ink layer, ◀ ▶, ✏️ 🩹 ↩︎ 🧽 👆) on a "book" made from the activity —
//     wbBook's one hook hands back {id, name, pages, imgs{n:url}} from activities/<j>/pdf/pages (read like a workbook's imgs: the
//     database hands a 1..n list back with an empty first slot). Its own bar (wbBarRender's hook): ✕ · the title · whose page ·
//     ◀ p n / N ▶ · the viewer's tools · 💾. A thicker pen for a finger (UASC_PEN_W, the viewer's penW hook). Mom writes red,
//     the kid blue — the viewer's own rule (momHere at pen-down).
//   · HIS WRITING: the workbook record shape, one page one path — unitWork/<kid>/<unitId>/<key>/<page> = {v:1, s:[…], ts} — set
//     3 s after the pen lifts, on a page turn and on ✕ (wbSave's hook → uascSave, behind db && !_dryRun). wbInkPath's hook sends
//     a unit page there and NEVER to workbookWork/; it refuses (throws, so nothing is read or written) unless this device may
//     open that kid's page: Mom, or the kid's own device for himself, he being in the unit. A sibling's device cannot.
//   · REFUSED, said plainly in the bar, his writing left on the page: the database says no, no connection, not his page. ✕ on a
//     page that didn't save stays open and says so; a second ✕ closes. Dry run: "Dry run — nothing saved."
//   · No answer anywhere: there is no key; the app reads and checks nothing. No kid's or family's name in code.
//   · Its own state on the viewer's wbView is uasc-named (uascMsg, uascMsgOk, uascSaving, uascCloseAnyway); it sets only two of the
//     viewer's own fields, as the viewer means them: penW (the pen-width hook) and dirty (cleared after a save, as wbSave does).
```

## UACTANS

In `FIXEDCLASS`, above `const UASC_ANS_MAX=2000;` (18 lines, verbatim):

```
//   page done on the iPad should be answered: "Type answers in boxes beside the page" — "Because we don’t have a pen, they could type";
//   she checks "later on my own screen"; her go 2026-11-22: "go with her answers and build").
//   · WHERE: in the viewer UACTSCREEN opens (a 🖨 printable done on the screen) — the page and, beside it, ONE box "⌨️ My answers".
//     Beside it on a wide screen (landscape: the page 560 px+, the box 280–520 px, the box stays in view while the page scrolls);
//     UNDER it on an iPad held upright (portrait: the box takes its own row). "⌨️ My answers" in the bar jumps to it.
//   · THE KEYBOARD: while the box has the cursor, the viewer is fitted to the part of the screen the keyboard leaves
//     (visualViewport: its height and top) and the box is scrolled into view; it goes back when the box lets go. Text 18 px (an
//     iPad zooms a smaller box). No autocorrect, no spell-check, no word suggestions the app can switch off: the spelling is his.
//   · WHAT IS SAVED: one leaf per page, APART from the ink (the ink's whole-page set at …/<page> can never touch it):
//     unitWork/<kid>/<unitId>/<key>/t/<page> = the text (≤ UASC_ANS_MAX letters; empty → the leaf goes). Saved 2.5 s after typing
//     stops, before ◀ ▶ and on ✕, behind db && !_dryRun. Read once when the page opens. Nothing for Mom to set up, no questions,
//     no answer key; the app reads nothing into it and checks nothing.
//   · WHO: the kid on his own tablet types in his own box (UACTSCREEN's rule: Kids' Corner picked him, Mom mode off). Mom sees
//     "<name>'s answers" beside the page, READ-ONLY — she has no box to type in, so she can never be taken for him; her marks
//     stay the red pen. A sibling's tablet never opens the page (UACTSCREEN), and the save asks again before writing.
//   · REFUSED, said plainly under the box, what he typed left in it: the database says no, no connection, not his page; ◀ ▶ stay
//     and ✕ stays open once (UACTSCREEN's close). Dry run: "Dry run — nothing saved." No kid's or family's name in code.
//   · Its state lives in wbView.typed — never wbView.ans, which is the viewer's answer-key page number (0 on a printable).
```

## UACTHANDS

In `FIXEDCLASS`, above `const UAH_MAX_SUP=30, UAH_MAX_STEPS=20;` (21 lines, verbatim):

```
//   PLAN_unit_activity_types_2026-11-19 §2(e), §4 row 5, §5 Q4; her words 2026-11-19: "a supplies ahead of time"; a beta mom's own
//   Day 4 line "Create your float — gather supplies around your house"; her go 2026-11-22/23: "go with her answers and build").
//   · THE BOX: when 🧪 is picked in the day editor's 🎨 box, two boxes — Supplies, one per line ("qty name"; "| mom" after an item =
//     not on the kids' line, the Days table's own rule) and Steps, one per line. Under the kind's boxes, for EVERY kind, one switch:
//     "👩 Mom leads it" (a field trip = a hands-on activity with it on). The box's wrapper id is uak-<kk>-box-hands (never a chip's id).
//   · THE WRITES (Mom only — UTADDACT's gate; behind db && !_dryRun() through UTADDACT's own update):
//       + Add  → the new record carries supplies:[{name, qty?, kids}] and steps:["…"] (🧪 only, only when filled) and mom:true (ticked),
//                inside UTADDACT's ONE update — nothing else is written.
//       ✎ Save → unitStudies/<id>/activities/<j>/supplies | …/steps (🧪 picked, only when changed; emptied → null) and …/mom (true |
//                null, only when changed), each its own path in UTADDACT's one update. Picking another kind later leaves supplies and
//                steps as they were (UACTLINK's rule for url); only a 🧪 activity's supplies are listed anywhere.
//     steps are plain strings — the shape the notebook page already prints as ☐ (code-shipped activities carry them that way).
//   · THE SUPPLIES PATH: utResOf (UNITTRACK's one layer) adds a 🧪 activity's supplies for the day it sits on (its nb, or day = the
//     day's n — the day card's rule), tagged act:true, so the 🧺 Sunday list, its 🏡 Family group, the kids' "🎒 bring" line (only
//     items without "| mom") and the 🛒 shopping-list rule read them as they read a craft's. A name the day already lists (its own
//     supplies, the craft, the snack, the game, another activity) is not listed twice — the Sunday list knows an item by its name.
//     The Days table's 🎒 cell shows them as "🧪 …".
//   · TODAY'S CARD: the activity's row lists the steps (numbered, big, as ✂️ Craft's are) and the kids' supplies ("🎒 …", no "| mom"
//     items); "👩 with Mom" when the switch is on (any kind). An activity with none of these fields draws byte-identical to before.
//   · Kept apart from ✂️ Craft (§5 Q4: a craft is one per day with step photos; this is per kid, with points and claims) — they share
//     only the supplies path. No kid's or family's name in code.
```

## UACTCLAIM

In `FIXEDCLASS`, above `function uacDevKid(){` (15 lines, verbatim):

```
//   "Slice 6 adds 🙋 I did it for the kid on the card (today a kid can only claim what is queued to his notebook)"; her go 2026-11-22/23:
//   "go with her answers and build").
//   · THE GATE (unitActivityClaim, U7 — one guarded clause): a kid may claim an activity Mom queued to his notebook (as before) OR one
//     on TODAY'S unit day for him, tapped on his OWN device (the Kids' Corner kid, Mom mode off, the same kid, enrolled in the unit).
//     "Today's unit day for him" = a family card of today he is at (DAYCARD's dcTodayGroups: his copy, not marked away) or his own
//     subject's card of today (utDayForTask), and the activity is one that day shows (dcActivities: its nb, or day = the day's n).
//     Another kid's chip, another day's activity, the shared board, Mom's device: refused.
//   · THE CHIP (UNITACTCHK's row, one guarded hook): on his device his own chip — only his — is a button: "🙋 I did it" → the claim, and
//     the chip turns ⏳ (tap it again = the claim's own "Cancel this claim?"). ✓ done stays a plain chip; a sibling's chip stays a plain
//     name; Mom's chips stay her ✓ buttons; the board's stay plain. 44 px tall for a finger.
//   · WHAT IS WRITTEN: nothing new — unitActivityClaim's own leaf, unitStudies/<id>/activityClaims/<kid>/<key> = {ts} (cancel: that leaf
//     removed), by the kid, through the app's dry-run db patch. Mom's Day ("waiting for your check" / approvals) lists it with ✓ Approve
//     and ✗ as it lists a notebook claim; ✓ Approve posts the activity's points as today (unitActivityApprove, momHere()). Those approve
//     controls are unchanged — no new approve control is added, Mom-only or otherwise.
//   No kid's or family's name in code.
```

## UACTDOOR

In `FIXEDCLASS`, above `var uadState=null;   // {tid} while the sheet is open (var: renderAll reads it f` (14 lines, verbatim):

```
//   a one-kid unit the activity is only on the Units page and in the notebook" — "Open today's card" needs a family block; her go
//   2026-11-22/23: "go with her answers and build").
//   · THE DOOR: a kid's own lesson card (taskCard, right after the family row) whose subject points at a unit (subjects/<kid>/<sk>.unit,
//     read by utDayForTask) and whose unit day has an activity (dcActivities: its nb, or day = the day's n) gets one 44 px button,
//     "🎨 Today's activity" ("activities" when more than one). Today's card only (its day is today), done or not — the activity is its
//     own record — never on a read-only copy. A family card, any card with no unit day, a day with no activity: nothing (byte-for-byte).
//   · THE SHEET: a plain full-screen sheet (div#uad-sheet, Today's card's colours): ← Back, the subject and the day, then the SAME
//     activity view Today's card draws — dcDayHTML itself, handed the unit day with only what makes its 🎨 section (the day's id, n
//     and nb; the unit without its track, so a unit-wide craft does not ride along). So each row is what the big card shows: title,
//     points, the line, 🧪 steps and supplies, ✍️ Whiteboard, 🔗 the link (the kid's gate), 🖨 the paper / ✍️ on the screen, Mom's ✓
//     chips, and the kid's own 🙋 I did it (UACTCLAIM: his card of today is his unit day). It sits under the whiteboard / page viewer.
//   · It repaints with the app (renderAll's one guarded line) so a ✓ or a claim shows at once, and closes itself when the card is gone
//     or no longer today. The sheet writes nothing itself; the rows' own doors write what they always write. Nothing loads lazily.
//   No kid's or family's name in code.
```

## UNITDAY_EXTRAS

In `FIXEDCLASS`, above `const UX_PDF_MAX_MB=20;` (25 lines, verbatim):

```
//   like to add on day 6 a gratitude scavenger hunt. She has a picture of it. So it would be good if on each day another section that
//   they could add to that is pictures and documents that would open when they click it on that day. Also, a section for snacks that
//   could be added, kind of like there's crafts and videos and all those things.").
//   · SHAPES — additive on the day, nothing existing moves:
//       day.res.docs = [{kind:"image"|"pdf"|"doc"|"link", title, url, by?}]   (https links only — never a data URI in the record)
//       day.snack    = {title, steps:[{text}], supplies:[{name, qty?, kids}]}  (craft's shape, cleaned by craft's own rule)
//     utClean keeps both (uxCleanInto, its one hook), so every reader of a cleaned day sees them; a day without them cleans as before.
//   · THE DAY EDITOR (Mom, the 📅 Days table), under ✂️ Craft: "🖼 Pictures & documents" — 📷 a picture from the camera roll or a file
//     (image/*, shrunk, stored by picStore under pictures/units/<unitId>/days/<dayId>/…), 📄 a PDF (up to UX_PDF_MAX_MB, the same
//     folder, contentType application/pdf), or a pasted https link; a title each (✎ in place), ▲ ▼ to reorder, ✕ to take it off.
//     "🍎 Snack" — the craft editor's boxes with the snack's words: title, steps one per line, supplies "qty name" one per line
//     ("| mom" = not on the kids' line — the day's Supplies box rule).
//   · THE WRITES — exactly two paths, ONE set each, Mom only, dry-run inert (db && !_dryRun):
//       unitStudies/<id>/track/days/<i>/res/docs      ·      unitStudies/<id>/track/days/<i>/snack
//     "Save this day" writes the day's res whole (utWrite, as today) — its one hook carries docs along so the Links / Books boxes never
//     wipe them. A picture or PDF taken off leaves its file in Storage (stamped names are never reused); only the link goes.
//   · THE DAY CARD (DAYCARD — the big screen and each family card's 📺 Open today's card, the same view): "🖼 Pictures & documents" after
//     ▶ Watch — a picture's thumbnail opens full screen in UNITPICS_CREDIT's gallery (◀ ▶ through the day's pictures, ✕ / Esc), a PDF,
//     document or link opens in a new tab. "🍎 Snack" right after ✂️ Craft, drawn the way Craft is (steps, then the supplies). Titles
//     only — no URL is ever shown. A day with neither draws byte-for-byte as before.
//   · SUPPLIES: a snack's supplies join the day's supplies in utResOf (tagged snack:true) next to a craft's, so the Sunday list, its
//     🏡 Family group, the shopping-list rule and the kids' "🎒 bring" line read them as they read a craft's. The Days table lists them
//     in its 🎒 Supplies cell as "🍎 …" and badges a day with 🖼 N / 🍎. (The kitchen's 🛒 Pre-shop check reads only the meal plan's
//     recipes — it never read craft supplies — so it is not touched.)
//   No kid's name in code. Nothing in the scheduler, lay or Builder changes.
```

## WBOARD

In `FIXEDCLASS`, above `const WBD_PEN_W=0.0045;   // of the board's width; the workbook pen is 0.0026 (a` (13 lines, verbatim):

```
//   Adrienne's "go with her answers and build" 2026-11-22). Sara: she would use the board mostly as Mom's board — math scratch paper,
//   a timeline drawn while she talks — her kids draw with fingers (no stylus), and a board is kept only "when someone taps Save".
//   · THE DOOR: "✍️ Whiteboard" in the top bar of Today's card (DAYCARD's one hook) — Mom's door, for whoever is at the screen.
//     wbdOpen(opts) is the one opener: opts = {uid, dayId} (the unit day on the card) · later {uid, dayId, key, kid} from an
//     activity row (that door is not added here). A board opened with nothing still works — scratch only.
//   · THE BOARD = the workbook viewer opened on a blank page: the same overlay (#wb-view, #wb-ink), the same pointer plumbing
//     (finger draws by default; a real Pencil touch flips to pencil-only; touch-action follows the switch — the LG's 9/22 fix),
//     the same ✏️ · 🩹 Erase · ↩︎ Undo · 🧽 Clear · 👆 Finger too. Its own bar (wbBarRender's hook): ✕ · ▢ Blank / ▦ Grid ·
//     the tools. A thicker pen for fingers (WBD_PEN_W, the IIFE's hook). Its shape is set when it opens, so turning the iPad
//     shows the same drawing smaller or larger, never stretched. Mom draws red, everyone else blue (the viewer's rule).
//   · NOTHING IS STORED: wbView.scratch makes wbSave return before any write (its hook), so the 3 s autosave and ✕ write nothing;
//     ✕ throws the drawing away. No path, no db, no Storage, no localStorage. While it is open a code update waits (haBusyReason
//     already holds for any open wbView). No kid's name in code.
```

## WBDLINES

In `FIXEDCLASS`, above `const WBD_LC="#94a3b8", WBD_BC="#475569";   // top + midline · baseline` (5 lines, verbatim):

```
//   English Foundations A — Lesson 1 teaches the top line, the dotted midline and the baseline, and Mom writes big on a lined
//   board for the child to trace; they have no physical board. Each row: a solid top line, a dashed midline, a darker, heavier
//   baseline (where letters sit). Top→base = 1/8 of the board's width, half that again between rows (room for tails). Every size
//   is a share of the width, so a turned iPad shows the same rows under the same ink. Drawn as the board's CSS (wbdFit) and on
//   the 💾 Save picture (wbdJpeg). Stores nothing: the pick lives in _wbdBg for the sitting, like ▦ Grid. Blank stays the default.
```

## WBDSAVE

In `FIXEDCLASS`, above `const WBD_MAX_W=1600;` (11 lines, verbatim):

```
//   Adrienne's "go with her answers and build" 2026-11-22). Scratch stays the default — nothing is written until Save is tapped.
//   · WHO: Mom (momHere()), on a board opened from Today's card with a unit day (wbdOpen({uid, dayId})). Not on a board opened
//     from an activity row (opts.key): that board's Save is the kid's own (WBDKID: unitWork/<kid>/<unitId>/<key>/board).
//   · WHAT IT WRITES: the board becomes a JPEG made from the canvas (white, the grid when on, the ink; at most WBD_MAX_W px wide,
//     0.85 — picStore's size), uploaded by picStore to Storage pictures/units/<unitId>/days/<dayId>/whiteboard_<stamp>.jpg (the
//     folder UNITDAY_EXTRAS puts a day's pictures in), then uxDocAdd adds {kind:"image", title:"Whiteboard · 10:42 AM", url} to
//     that day's 🖼 Pictures & documents: ONE set of unitStudies/<unitId>/track/days/<i>/res/docs (UNITDAY_EXTRAS's own write,
//     Mom-only, db && !_dryRun). She can rename or take it off on the Days table; the day's card shows it next time.
//   · REFUSED, said plainly, the drawing left on the board: the upload fails, times out or there is no internet (picStore hands
//     the data URL back — it is never saved as text in the database), dry run, nothing drawn, the day is gone, 24 on the day.
//   · Saving again after more drawing adds a second picture; "✓ Saved" until the next stroke. No kid's name in code.
```

## WBDROW

In `FIXEDCLASS`, above `function wbdDevKid(){` (7 lines, verbatim):

```
//   §7.2 "Doors … (2) Each activity row, as planned (the kid's door)"; Sara's answer 2026-11-20, a beta mom; Adrienne's "go with her
//   answers and build" 2026-11-22).
//   · THE DOOR: a "✍️ Whiteboard" button under each 🎨 activity's words (DCACTS's row, one guarded hook). It opens the same scratch
//     board as the top bar's door (wbdOpen) with the activity riding along: {uid, dayId, key, kid}. kid = this device's kid when it
//     is a kid's own (Kids' Corner picked a kid, Mom mode off); on Mom's device or the shared board, empty.
//     Scratch as before: nothing stored, no path, no db, no Storage; ✕ wipes it with no question, exactly as the top bar's board.
//   · No element id (a card can have several rows): data-wbd-row only. A day with no activity draws exactly as before.
```

## WBDKID

In `FIXEDCLASS`, above `const _wbdBoards={};   // "kid|unitId|key" → {url, ts} · null (none) · 0 (listen` (14 lines, verbatim):

```
//   row it is kept with his activity (unitWork/<kid>/<unitId>/<key>/board = {url, ts}) and shows to Mom on approve"; Sara's answer
//   2026-11-20: a board is kept only "when someone taps Save"; Adrienne's "go with her answers and build" 2026-11-22).
//   · WHO MAY SAVE: the kid on his own device, for himself (wbdDevKid() is the board's kid and he is enrolled in the unit) · Mom
//     (momHere()) for the kid she picks — one enrolled kid: "💾 Save"; more: "💾 Save for" and the row's own name chips, never a
//     guess. Nobody else: the shared board (no kid picked), a sibling's device, a board whose activity is gone — no button, and
//     wbdKidSave refuses if called anyway. Mom's day board (WBDSAVE) is unchanged.
//   · WHAT IT WRITES: the board as a JPEG made exactly as WBDSAVE makes it (wbdJpeg), uploaded by picStore to Storage
//     pictures/units/<unitId>/work/<kid>/<key>/board_<stamp>.jpg, then ONE targeted set of unitWork/<kid>/<unitId>/<key>/board =
//     {url, ts} (db && !_dryRun). Saving again replaces the link; the older file stays in Storage (stamped names are never reused).
//   · REFUSED, said plainly, the drawing left on the board: nothing drawn, dry run, no database, the device can't make the picture,
//     the upload fails / times out / no internet (picStore hands the data URL back — never saved as text in the database).
//   · MOM SEES IT: on her device, next to the row's ✍️ Whiteboard, "🖼 Board · <name>" for each kid with a saved board — it opens
//     the picture. Her device listens to each enrolled kid's one small board leaf (one listener per kid and activity per page load)
//     and repaints when one arrives. No points and no done: saving never touches activityLog, activityClaims or the bank.
```

## UNITDAY_GAME

In `FIXEDCLASS`, above `const UGM_PLAYERS=["everyone","teams","one at a time"];` (34 lines, verbatim):

```
//   beta mom, answered the games worksheet 2026-11-11: her leaf-blowing competition, minute-to-win-it at Christmas; a game is
//   "something we all do together, off-screen, with the rules on the day card"; notebook activities stay separate, "maybe having the
//   option of both the notebook and together" (the gratitude scavenger hunt); winning earns nothing, "just for fun"; the card shows the
//   name, how to play in a few steps, supplies, how long, players or teams, an on-screen timer for minute-to-win-it, and a scoreboard;
//   one game per day, inside each unit, day by day).
//   · SHAPE — additive on the day, nothing existing moves:
//       day.game = {title, how:[{text}], supplies:[{name, qty?, kids}], minutes, players:"everyone"|"teams"|"one at a time",
//                   timer: seconds | null, score: true|false, alsoNotebook: true|false, nbKey?}
//     nbKey = the activity the "Also a notebook page" toggle queued (so turning it on again never makes a second one). No points: a
//     game pays nothing by design (the games contract) — the record leaves room for a later prize field; nothing is built for it.
//     utClean keeps it (ugmCleanInto, its one hook); a day without it cleans as before.
//   · THE DAY EDITOR (Mom, the 📅 Days table), under 🍎 Snack: "🎲 Game on this day" — title · How to play (steps, one per line, as
//     Craft's) · Supplies ("qty name", "| mom" = not on the kids' line — the day's Supplies box rule; the craft editor has no kids
//     checkbox to reuse) · How long (minutes) · Players · Timer (off / 30 s / 60 s / 90 s / 2 min / custom) · Scoreboard · Also a
//     notebook page.
//   · THE WRITES — Mom only, dry-run inert (db && !_dryRun), targeted:
//       Save the game   → unitStudies/<id>/track/days/<i>/game   ONE set (null clears)
//       …with "Also a notebook page" on and no page queued yet → ONE multi-path update of that same game path PLUS UTADDACT's own
//       day-activity paths (targeted — UTADDACT already writes them that way): unitStudies/<id>/activities/<next free index> =
//       {key, title: the game's title, emoji:"🎲", kind:"sheet", points:0, day:n, desc: the How-to steps joined} and, only when the
//       day names no activity yet, unitStudies/<id>/track/days/<i>/nb = {activity:key} (a day's one activity is never re-pointed).
//       Turning the toggle off takes nothing away — the page stays in 🎨 Activities, where Mom manages it.
//   · THE DAY CARD (DAYCARD — the big screen and 📺 Open today's card, the same view): "🎲 Game" right after 🍎 Snack — the title,
//     "⏱ N min · 👥 players", the steps, the supplies (as Craft draws them), then two controls only when the game asks:
//     TIMER — a big mm:ss, Start / Pause / Reset; the Start tap unlocks sound (bbAudioUnlock, as the Brain Break does) and the end
//     plays the Brain Break chime (bbChime) once; nothing starts by itself (no standing interval: a setTimeout
//     chain steps once a second only while a countdown runs, and stops on Pause / Reset / zero / leaving the card); the zero flash is off under prefers-reduced-motion.
//     SCOREBOARD — one row per kid on today's card (present, names from KID_NAME), big +1 / −1 and a tally, a "Clear" link. Kept in
//     memory on this screen only: no Firebase write, no points (no bankDirect, ever).
//     A day without a game draws byte-for-byte as before.
//   · SUPPLIES: the game's supplies join the day's in utResOf (tagged game:true) beside craft's and snack's, so the Sunday list, its
//     🏡 Family group and the kids' 🎒 bring line read them; the Days table's 🎒 cell lists them as "🎲 …" and badges the day 🎲.
//     (The kitchen's 🛒 Pre-shop check reads only meal-plan recipes — it never read craft supplies — so it is not touched.)
//   No kid's or family's name in code. Nothing in the scheduler, lay or Builder changes.
```

## UNITSTAB

In `FIXEDCLASS`, above `let utsTab="all";   // "all" | <kid> | "fam"` (17 lines, verbatim):

```
//   T3; her go 2026-10-27). A VIEW over data that already exists plus the unit tracks: the only writes are the buttons that write
//   today (enroll, the notebook switch, a stage move-up, the staged + Kid form) and the two buttons other steps add (✚ Build,
//   🗓 Put on the schedule) when they are present. Nothing here writes on its own; the block has no db call.
//   · 📚 ALL UNITS (the library): one row per unit, grouped Ours · Starter · Book companions; emoji and title, decks and card
//     counts, who is enrolled, WHERE IT IS ON THE SCHEDULE ("🏡 Family Time · Day 5 of 8 · next Mon", "📚 <Kid>'s subject · Day 3
//     of 8", "not on the schedule", "no days yet"), the notebook switch, a source line. Tapping a row opens the unit as today.
//     Top right (Mom): ✚ Build a unit when B1 exists; the starter units as today.
//   · 🧒 ONE TAB PER KID: Today (the unit day on today's schedule for this kid, its check state, Open the card — the board
//     when DAYCARD exists, else the unit) · Their units (rung counts from the kid's own cards in the unit's decks: learning ·
//     every few days · weekly · bi-weekly · monthly · kept; a staged unit's stage and "ready to move up"; 📝 Our words with
//     the count — it opens Mastery HQ on that kid and deck; the notebook insert on/off and the weekday it prints, read only;
//     claims waiting for Mom) · Extra cards (the kid's Our words across units, read only) · Not enrolled yet (+ Kid as today).
//   · 🏡 FAMILY: Today's card for every block that runs today · ⚙ Edit on the Grid · ✚ Put a unit on the schedule (Mom); one
//     card per block with its items' track state ("Wk 7 · Map work", "Day 5 of 8", "daily") and, when an item points at a
//     unit, the unit's emoji and a link; under the blocks, the shared units' progress across the kids, by rung.
//   · Kids see titles, pictures and their own progress; every editor, enroll, Build and Put on the schedule sits behind
//     momHere(), as the Units tab does today. Phone width, no horizontal scroll. The roster only — no kid's name in the block.
```

## UNITBUILD

In `FIXEDCLASS`, above `let ubForm=null;   // the open Builder: {step, title, emoji, desc, ages, kind, f` (27 lines, verbatim):

```
//   2026-10-26: "the first screen = Mom writes Day 1, Day 2 herself; the four-box spread is the other choice on the same screen").
//   Sara's words: "a box for drill cards, a box for books, a box for video clips, a box for fun activities/field trips for in
//   their notebooks."
//   · NAME IT: title, emoji, one line, ages, kind (topic / skill path / book companion — a book companion is family-only, never
//     published), and the first name that signs the cards she checks.
//   · DAY BY DAY (the first screen): Day 1, Day 2 … each with a title and its own four boxes — 🃏 Cards (front | back), 📚 Books
//     (title | by | link), ▶ Videos (link | label), 🎨 Activities and field trips (title | points | a line). Type or paste lines, or
//     📸 snap a photo of her notes page → Claude drafts the lines (the Kitchen's kitCapAsk, the family key, several photos per box);
//     every drafted card is UNCHECKED until she ticks it. "Fill four boxes and spread them over days" is the other choice on the
//     same screen: the four boxes for the whole unit, how many days and days a week, and the app spreads them — a book or video on
//     most days, activities on their own days (the last one last), cards two or three a day in order — then shows the days, each
//     with a title she can edit and a Day ▾ to move any line to another day.
//   · CHECK: the cards one at a time — ✓ Keep, ✏ Fix, ✕ Drop (her Q6); checked = {by:<first name>, at}. 🖼 a picture per card from
//     the Wikipedia finder (UNIT_PICS's own lookup), she approves each (her Q7); the credit it returns is saved with the picture.
//   · SAVE: ONE transaction creating unitStudies/<id> (as starterUnitAdd — only ever creates the node). The record is the unit
//     shape that exists (decks with cards, activities, visuals, nbInsert true) plus track (UNITTRACK's shape, utClean'd: links,
//     books, cards, nb per day) and kind, ages, familyOnly, sources[], author {family, first}, version 1. A card a day names
//     carries ch = that day's n. Before Save nothing is written; after it the unit opens as any unit — enroll kids, 🗓 Put on the
//     schedule. A unit cannot be put on the schedule or enrolled while a card is still unchecked (ubUnchecked; one guarded line
//     in psApply and unitEnroll). Mom-only, dry-run inert (the record is kept in memory, nothing written), phone width, no kid's
//     name in code. UBANYPASTE (Sara 2026-11-02: "I made them PDFs from chat … I did try to just copy and paste the words but then
//     it could not separate the word with the definition"; Adrienne: "make it where it could read whatever she inserted in there
//     … meet her where she's at"): 📸 takes a PDF as well as photos (sent to Claude as-is, like the receipt reader's GR_SCROLLPDF),
//     and a pasted list (two or more lines) that isn't clean `front | back` goes to Claude to draft the lines (never
//     videos — Claude can't invent a link; a single typed line stays here). With no key, or if Claude fails, the app splits each line itself — bullets,
//     numbers and **bold** off, then the first tab, dash or colon (word – meaning, word: meaning). Every card still waits for a tick.
//     Rungs, words, craft and place are not here — the Days table edits them (UNITTRACK) and later steps add them.
```

## UNITBUILD · UB_SAVE_WAIT_MS

In `FIXEDCLASS` › `UNITBUILD`, above `const UB_SAVE_WAIT_MS=20000;` (6 lines, verbatim):

```
// UBSAVELOCK — Save locks while its transaction is out (her yes 2026-11-07, "also the saving fix"; live incident 11/2: one Save
//   tapped three times in 3 s made <title>, <title>_2 and <title>_3 — each tap built a new record and ubUnitId suffixed it).
//   The first tap marks the form saving: the button reads ⏳ Saving…, dimmed and disabled, and every further ubSave returns at once.
//   Commit → done (once); not committed → the existing message; error → its message; each unlocks. A stuck network: no answer in
//   UB_SAVE_WAIT_MS → unlock with a plain line, and the record waiting stays on the form (pendingU) so the next tap re-sends the SAME
//   id and addedTs — a retry that finds its own first try already landed counts as done, so a slow network never makes a second unit.
```

## UBKIND

In `FIXEDCLASS`, above `function ubkWhole(s){ return /^(?:[a-z][a-z0-9+.\-]*:\/\/|www\.)\S+$/i.test(Stri` (14 lines, verbatim):

```
//   four-box Builder's 📓 Notebook activities & field trips box accepts the type and a link per line (title | points | a line |
//   https://…)"; Adrienne 2026-11-22/23: "go with her answers and build").
//   · A LINE with an https address in the 4th place — "Farm tour | 3 | what a farm grows | https://…" — makes a 🔗 Web link
//     activity. On Save (ubRecord) it is the after-Save record exactly (UTADDACT + UACTKIND + UACTLINK, key order too):
//     {key, title, emoji:"🎨", kind:"sheet", points, day, desc?, url, type:"link"}. The address is checked by UACTLINK's own uakUrl
//     (https only, one rule). kidOpen is never set here — Mom ticks "Kids may open it alone" on the day after Save (§3.2).
//   · NO ADDRESS in the 4th place → the line is read exactly as before: the same item, the same record, byte for byte.
//   · A BAD ADDRESS is never dropped: http://, www.…, a bare site (pbs.org), javascript:/data: in the 4th place, or a whole address
//     standing in the title / points / line place (the wrong column) → the line is NOT added; it stays in the box and the box says
//     why, as the day editor's 🔗 box refuses with a toast. Plain words in the 4th place stay ignored, as before.
//   · A paste of two or more lines that carries an address is read here, line by line, never sent to Claude (Claude's drafts carry
//     no address, so it would be lost).
//   · Only 🔗 and 📓: the plan gives no way to name 📱 / 🖨 / 🧪 on a line — those are picked on the day after Save.
//   · Pure: no db, no listener, nothing written until the Builder's one Save. No kid's or family's name.
```

## STARTER_UNITS

In `STARTER_UNITS`, above `function _mfpCards(){` (11 lines, verbatim):

```
// tap instead of anyone rebuilding it per family (her ask 2026-10-02: "i will have other families and
// wont have to recreate"). Units tab → 📚 Starter units → "Add to our family" (Mom-only) copies the
// built unit into THIS family's unitStudies/<id> — one new node, written only when it doesn't exist
// yet. After that it is an ordinary unit: the family's own copy, its own progress and edits.
// 🧮 Math Fluency Path (her name, 2026-10-02): ONE path from K numbers to the times tables, 7 stages,
// running ALONGSIDE whatever math book a family uses (the book teaches; this drills to automatic).
// Stages 6 (+ −) and 7 (× ÷) carry cards now; 1–5 are named, filled in later. The deck key stays
// "Math Facts" — the app special-cases that name (Math-Fact Dash, sprints, quiz mode) — and the
// + − names match Andrew's live DeWalt deck exactly (plain "-" minus), so a kid who already has
// those cards gets no duplicates. Cards carry their own answer (def): the built-in answer list only
// covers the Howe facts. No lesson numbers on shared cards — the book link is per kid (next change).
```

## STARTER_UNITS · LP_LOWER

In `STARTER_UNITS`, above `const LP_LOWER=[["c o s v w t","cosvwt"],["a d g","adg"],["u i e","uie"],["l k y` (9 lines, verbatim):

```
// 🔤 LETTERS_PATH (her "lets do his step 2", 2026-10-04 — Caleb, DeWalt K). Three stages in the order
// Mrs. DeWalt chose (10/2: names + recognition first, sounds after, no phonics book yet):
//  1 Big letters — "Letters" deck (Julian's deck name, so a kid with those cards gets no duplicates), A–Z.
//  2 Little letters — "Lowercase" deck in Handwriting Without Tears order (her pick 10/3): c o s v w t ·
//    a d g · u i e · l k y j · p r n m h b · f q x z — easy shapes first, b and d weeks apart.
//    "Ready to move up" at 20 of 26 on the ladder (her yes 10/2), not all 26.
//  3 Letter sounds — "Letter Sounds" flip deck, same order; back = the sound + a picture word.
// Little letters and sounds draw in the notebooks' HWT font (NoTears) — one-story a and g, the way
// he writes them (mastLetterVis below).
```

## STARTER_UNITS · SP_STAGES

In `STARTER_UNITS`, above `const SP_STAGES=[` (5 lines, verbatim):

```
// 🔷 SHAPES_PATH (her "okay go" on Caleb's step 3, 2026-10-04). Order from the kindergarten standard (K.G.2:
// circle, square, triangle, rectangle, hexagon; cube, cone, cylinder, sphere) with the shapes Julian's deck
// already teaches filled in (his many-sided ones last, as a count-the-sides challenge): 1 Basic shapes → 2 More flat shapes → 3 Solid shapes. Deck key "Shapes" — every
// name here has a real drawing in mastShapeVis and the notebook's juSvgShape, and the straight-sided ones get
// the tap-each-side drill. Two new shapes at a time.
```

## AAS

In `STARTER_UNITS` › `AAS`, above `const AAS_DATA={` (13 lines, verbatim):

```
// lesson"; one unit, Levels 1–7 as stages; a starter for every family). Cards transcribed from her AAS Color
// Edition boxes (Levels 1–4; 5–7 named, filled when photographed). Each card carries the LESSON that first
// teaches it; families = lessons, so "already knows through Lesson ___" and the 🩺 Check-up (lessons as the
// sets) work as they do for the math path. Decks reuse the names Howe kids already drill (Phonograms,
// Spelling Rules, AAS Words — no duplicates):
//   · AAS Words  🔊 spell, bankOnly — word cards WAIT in the bank (cat_hold): only a spelling-test result,
//     a check-up or a 🚩 problem word puts a word on the ladder (her plan: the test decides, not the calendar).
//   · Phonograms / Spelling Rules / Sound Spellings — flip, open a few at a time as each lesson is reached.
//     Their backs ride on the kid's BANK entry (defsOnBank), never the shared definitions map — card answers
//     are keyed by name across every deck, and the word "a" would otherwise get the phonogram a's sounds; a
//     kid's existing answers (Lincoln's / Ellis's phonogram cards) are never overwritten.
// Lesson link: pick the kid's AAS subject at enroll; each card's ch = its lesson (or level×100+lesson when the
// subject spans levels, "L2-7"), read by mastGateChapter.
```

## INTEREST_UNITS

In `STARTER_UNITS`, above `const INTEREST_WIKI={` (18 lines, verbatim):

```
// studies for the dewalt kids' interests first — Caleb really likes construction machines, Taylor likes cat
// breeds: domesticated and wild cats, include the new cat species just found in South America"). Two
// starters, same shape as every unit a family builds by hand: ONE picture deck (flip, grouped → the Units
// tab shows a titled section per group and the notebook prints learning / learned / next), one small words
// deck (the notebook's "lore" strip), and three claimable notebook projects. Plain enroll (no stages):
// Mom taps ＋ Add, then enrolls the kid from the unit; introCap cards start learning, the rest wait.
// Content is the kind a kid reads back to Mom — one plain fact per card, no answers the kid must produce.
// Notebook pages stay ON (nbInsert default) — these are notebook units, unlike the drill paths above.
//   🚜 Construction Machines — kindergarten words (Caleb): what each machine DOES, grouped by its job.
//   🐱 Cats: House & Wild — 3rd-grade-and-up facts (Taylor): house-cat breeds by coat, wild cats by
//      home. The Tilcayo tiger cat (Leopardus tilcayo, Bolivia, named Sept 2026 in Current Biology —
//      first new wild-cat species in 100+ years) is the last card, so the unit ends on the news.
//   💎 Rocks, Gems & Minerals — Pre-K words (her ask 2026-11-16, for a Pre-K kid who "wants to learn different gem stones
//      rocks minerals etc geology"): gemstones, minerals, rocks and kid favorites (geode, fossil, meteorite, amber), one or
//      two said-aloud sentences each. Pearl, amber, coal and fossil say honestly that they aren't minerals. Seven hands-on
//      projects (Mom queues the ones she wants); every card ships with a licence-checked photo (RG_PICS below).
// Wikipedia title per card for 🖼 Find pictures (UNIT_PICS). Parts and words point at the page whose lead picture
// shows the thing (a bare "Boom" or "Cab" search lands on the wrong article); a miss falls back to a search anyway.
```

## INTEREST_UNITS · _cmActs

In `STARTER_UNITS` › `INTEREST_UNITS`, above `function _cmActs(){ return [` (9 lines, verbatim):

```
// STARTERKINDS — the starter units' activities carry their kind (slice 9 of PLAN_unit_activity_types_2026-11-19 §4 row 9, §1.6, §2(e);
//   her go 2026-11-22/23: "build the unit plans out … go with the plans' recommended answers"). Data only: each line marked
//   STARTERKINDS below adds type:"hands" (UACTKIND), and from the activity's own words its supplies in LESSONRES's shape
//   [{name, kids, qty?}] ("| mom" items: kids:false) and mom:true where it says "with Mom" (UACTHANDS) — the same fields the
//   day editor's 🧪 + Add writes. The steps stay as they were (plain strings), so the notebook page prints byte-identical. A drawing,
//   writing or report page stays a 📓 Notebook activity: no field at all. No web address, no new step, no new activity.
//   · §5 Q6 (the plan's recommended answer): a family's EXISTING copy is left alone — starterUnitAdd writes the record once and
//     STARTERUP never touches activities (and starterVer is unchanged, so no catch-up shows). A family that adds the unit after
//     this gets the kinds and supplies; the supplies reach the 🧺 Sunday list once Mom gives the unit days (utResOf → uahSupplies).
```

## INTEREST_UNITS · RG_PICS

In `STARTER_UNITS` › `INTEREST_UNITS`, above `const RG_PICS=[` (5 lines, verbatim):

```
// 💎 Photos ship WITH the unit (her rule for this unit 2026-11-16: a gem needs a real photo to be learnable; Wikimedia Commons
// public domain / CC0 / CC BY only, credit shown). Each is the card's shared visual {imageUrl, credit}, the same object 🖼 Find
// pictures saves, so the study card, the Units tab and the notebook show it with no new code. Hot-linked at Wikimedia's 330px
// thumbnail (UNIT_PICS_FIX: a width Wikimedia serves), so the unit carries no image bytes. Wikipedia's lead pictures for this
// topic are mostly CC BY-SA, so they aren't used; Find pictures (by `wiki`) only fills a card Mom has cleared. Mom can swap any photo.
```

## WORDROOTS

In `STARTER_UNITS`, above `const WR_DECK="Greek & Latin Roots";` (18 lines, verbatim):

```
// we already did"; design DESIGN_word_roots_unit_2026-10-24.md, her answers §7). Step 1 of 6: the unit record + its
// starter only — nobody is enrolled, no kid's cards or settings are touched. One deck, the EXACT name the boys already
// drill ("Greek & Latin Roots"), so their existing cards attach later as the same cards (same prompt, same progress).
// Stages (her answer 10/24): the Critical Thinking Co. books — Beginning, then Levels 1–4 (current editions) — plus
// More roots, Howe's own list, which opens NOW alongside Beginning (her answer: not after Beginning's last lesson).
//   · lesson = the gate number a kid's book lesson must reach: Beginning 1–24, Level N lesson L → N×100+L, More roots 0
//     (open now). family = "Lesson N" (a theme for More roots).
//   · Beginning = its contents page (her sharp photo 10/24), plus the publisher's word-parts list for the book roots the
//     contents page doesn't name: peri-, hydro, phob, -ia, corn, im-, in-, dent, ego at the lesson where she sorted them
//     in Ellis's list; capt, centr, mar, pharmac at 24 (the list gives no lesson → they open at the book's end).
//   · Levels 1–4 = the roots on each contents page (the pages list roots only — prefixes/suffixes aren't placed).
//     A root already taught earlier (Beginning, an earlier level, More roots) stays ONE card at its first place.
//     Ellis's off-book entries go to their level (her answer): il-, a- → Level 1 (end — no lesson given), poly- → Level 3.
//     Not unit cards (her answer): ir-, omni- and the number prefixes (-quadra, penta- … deca-, novem-) — his "Our words".
//   · Names: an existing card or saved name wins byte-for-byte (cycl, aud, scrib/script, flex/flect — her answer: keep
//     the kid's spelling); other spellings the books print sit in aka, so the same root is never added twice. One -ion
//     card covers -tion/-ation (her answer). Backs = what the kid's card shows today (scope → "see").
//   · ex = 3 everyday example words (drafted in the design, her OK 10/24); nothing shows them until step 6.
```

## WRATTACH

In `STARTER_UNITS`, above `const WR_ATTACH_KIDS=["ellis","lincoln"];   // step 4 (her decisions 10/24): Lin` (15 lines, verbatim):

```
// Ellis) on a branch. Show me the plan in the dry run before anything writes."). Design §4 + §7. Attach = put the kid in
// the unit WITHOUT the stock enroll: his cards in "Greek & Latin Roots" are never written (same card, same progress).
//   · wrPlanAttach(kid) is pure: it reads his data and returns every write, in plain words too. Nothing is changed.
//   · Mom taps "Hook up Ellis" → the plan shows → only "Yes" writes (one multi-path update of targeted paths), and
//     never in ?dryrun=1. The plan is rebuilt at "Yes" and must match what she saw, or nothing is written.
//   · Gate: cat_gate = {subject: his Word Roots subject, after:"done"} — her answer: a lesson's roots open after he
//     checks it off (wrGateDone), not while he's on it. Refuses when the subject is missing or not stamped (an
//     unstamped subject fails the gate OPEN — every root would start at once).
//   · ch on every book root he has (Beginning lesson; il-/a- Level 1; poly- Level 3); More roots get none (her answer:
//     they open now). New Beginning roots are appended {cat,name,ch} — no def (a bank def makes a recite card).
//   · Bank order = book order (her answer): his 13 cards first, then one More root after every 3 book roots (her
//     answer), then the Level roots, then the roots kept for Our words. His next new card stays meter.
//   · Waiting saved roots lose their def copy (§4.6) only where his definitions map holds the same words, so no
//     back changes. `active` is removed (her answer). ir-, omni- and the number prefixes are kept untouched for Our
//     words later. Never written: mastery/ellis (cards), cat_modes, notebookSettings, any other kid.
```

## HOOKSTART

In `UNITATTACH` (`uaPlanAttach`), 2026-12-27. Found while turning on the January units: two hook-ups saved 46 grammar cards with no
answer, and a deck brand new to the child never began.

- **Answers.** The two grammar hook-up rows (Language Arts: Next Steps and Upper Steps) carry `backs:true` like the others. A front
  with a period or slash saves its back under its coded key (`haKey`), where `mastGetDef` looks. A back already saved is never replaced.
- **First cards.** A deck the child has no card in and nothing on their list for starts its first cards on Yes, up to the child's own
  "new at a time" for it (else the deck's `introCap`, else 3): the same card "+ Kid" makes, at new indexes after every card there is.
  Auto-pull only fires when a learning card of the same deck graduates, so without this the deck waited for good.
- **Starts nothing:** a deck the child has a card in or on their list, a held deck (`cat_hold`), a deck its book opens (`cat_gate`), a row
  without `fill`, and a quiz/flip deck whose style the hook-up does not set.
- **Not a repair.** A child already hooked up is not changed; Mom starts a waiting deck in Mastery ▸ Settings ▸ Decks.
- **SUYES** (`suHtml`, `suShow`): more than 4 new stages fold to one line, and opening "＋ Add the new stages" scrolls the plan into view.
- Test: `test_hook_start.js`, which also checks that every hook-up row leaves each added card with an answer.

## UNITATTACH

In `STARTER_UNITS`, above `const UA_ATTACH={ math_fluency_path:{ lucy:{stage:6,fill:true}, ellis:{stage:7,f` (44 lines, verbatim):

```
// Start step 1: Lucy on the Math Fluency path, stage 6, with the hook-up engine. Snapshot and plan file first, then the
// branch."). PLAN_units_switchover_order_2026-10-25.md §0 · PLAN_attach_mathpath_lucy_2026-10-25.md. The Word Roots
// hook-up (WRATTACH) made general. Attach = put the kid in the unit WITHOUT the stock enroll: the stock paths
// (_ustApply / unitEnroll) mint fresh "placed" cards up to "knows through" and overwrite cat_modes / cat_intro_max /
// definitions — not safe for a kid whose cards already exist (AUDIT_units_overlap_2026-10-24 §0.3, §4).
//   · UA_ATTACH says which kid attaches to which unit, at which stage — one row per step of her order. Step 1 = Lucy.
//     Step 2 (2026-10-25, PLAN_attach_mathpath_ellis_2026-10-25.md) = Ellis, stage 7 (× and ÷): his 13 cards and all
//     47 words of his list are stage-7 facts; 266 appended after his own order (ellis_bank_order is kept, not written).
//     Step 3 (2026-10-26, PLAN_attach_mathpath_lincoln_2026-10-26.md) = Lincoln, stage 8 (fractions, decimals & beyond):
//     his 4 cards are stage-8 cards; 21 of his 35 built-in words are; the 14 extras (percent-of, order of operations) are
//     his own, not unit words — strayOk:true keeps them where they are if one becomes a card before her Yes (her §10);
//     two backs differ ("0.333… (3 repeating)") and keep his wording. 190 appended.
//     Step 4 (2026-10-26, PLAN_attach_julian_2026-10-26.md) = Julian, Letters Path stage 1: his 16 Letters cards (A–P) are
//     the stage's capitals and his list already holds all 26 — ZERO card writes, ZERO bank writes; just enrolled + kidStage.
//     The notebook's Letter of the Day reads the deck and notebookSettings/letterCursor, neither of which is touched.
//     Step 5 (2026-10-26, same plan) = Julian, Shapes Path stage 2: 11 of his 15 Shapes cards are stage-2 shapes, the 4
//     basics are stage-1 → kept as "earlier"; his 8 built-in + 18 saved = all 26 unit shapes → ZERO bank writes; the
//     Shape of the Day reads the deck's array order, untouched.
//     Step 6 (2026-10-26, same plan) = Julian, Math Fluency Path stage 2 (Numbers 11–20): 7 of his Numbers cards are
//     stage-2, his Numbers 1–10 and Counting one–ten are stage-1 → kept as "earlier". fill:false (her call assumed: enroll
//     only — the order doc's "18 Counting bank entries — only if you say so"); flipping it appends the 10 teen Counting words.
//   · uaPlanAttach(unitId,kid) is pure: it reads memory and returns every write, in plain words too. Unit cards match
//     the kid's cards by kid + deck key + EXACT prompt (never by name alone — two units share "Real Science-4-Kids").
//   · Writes only: enrolled/<kid>, kidStage/<kid>, and appended bank entries {cat,name} for stage words the kid's list
//     doesn't have (fill:true) — no def (a def makes a recite card), no ch (no book gate in this step). Never a card,
//     never cat_modes / cat_intro_max / definitions / notebookSettings / another kid.
//   · Mom taps "Hook up <Kid>" → the plan shows → only "Yes" writes (one multi-path update), never in ?dryrun=1; the
//     plan is rebuilt at Yes and must match what she saw, or nothing is written.
//   · While a kid's hook-up waits, the stock "+ Kid" enroll on that unit is closed for THAT kid only (uaLocked); every
//     other kid, and every other family, keeps the stock button.
//   · A card in a stage deck that isn't a stage card stops the plan (strayOk:false) — none today for Lucy; a later row
//     (Lincoln's 14 math extras, her §10) sets strayOk:true so they stay put. A card from an EARLIER stage of the same
//     deck is not stray: it stays as it is and is counted separately (steps 4–6, 2026-10-26: Julian joins Shapes at stage 2
//     with his four basic shapes live, and the Numbers/Counting decks at stage 2 with 1–10 and one–ten live).
//   · Refuses a unit whose stage decks hold words in the bank with their backs on the bank (AAS: bankOnly/defsOnBank)
//     — that unit gets its own step (order step 15).
//   · GEOADOPT (2026-11-16, PLAN_geography_path_2026-11-10.md §4): the Geography Path has NO rows — uaSpec falls back to
//     geoAdoptSpec, a row made from the kid's own live cards. Its extra fields, each absent on every row above (so their plans
//     are unchanged): alsoDecks (more decks read for kept/stray), keepLater (a later-stage path card is kept, not stray),
//     backs (an appended word with no saved back gets the path's, in definitions, unless the code's is the same), reorder (the "path's order from here"
//     checkbox → <kid>_bank_order/<deck>), noCards (why a record without the stage can't hook up).
//   · 📜 USHIST (2026-11-17): usAdoptSpec is the second data-driven row (the US Path's U.S. History deck). Its one new field,
//     newDeckStyle: a stage deck brand new to the kid (no live card, nothing in their list, no saved style) gets the path's
//     cat_modes / cat_intro_max and How-to note — only where none is saved. Absent on every row above, so their plans are unchanged.
```

## GEOPATH

In `STARTER_UNITS` › `GEOPATH`, above `const GEO_UNIT_ID="geography_path";` (19 lines, verbatim):

```
// the math fluency path, shapes path, how there are different levels, I would like to make a geography one … the first level
// to be the seven continents … I would like the oceans"; 2026-11-11: "lets get that geography unit started"). Stages 1–3 of
// ten: 🌍 the seven continents (Pre-K–1) → 🌊 oceans and globe words (K–2) → 🇺🇸 my country (K–2) — shape before name, name
// before capital, the whole globe first, then home outward (§5.1). Stages 4–10 come in later slices; their deck keys and the
// words deck's key are fixed HERE (GEO_DECK_KEYS) so nothing is ever renamed.
//   · A code starter unit like the other paths (STARTER_UNITS.geography_path): stages, the cards ON the record (Mom's card
//     editor works), the stock staged enroll (_ustApply: the stage's cards into the kid's bank, introCap of the first family
//     start learning, "✓ ready to move up" at readyAt, ➡ Start Stage N). nbInsert on — the generic notebook insert prints.
//   · PICTURES ARE CODE-HELD (picsInCode:"geo"): geo.js (GEODATA, lazy — HA_LAZY_FILES.geo) draws every card from Natural
//     Earth; geoHydrate puts them on the record's visuals IN MEMORY as {svg:<SVG data URI>, credit} — on purpose NOT
//     {imageUrl}: the bank's mint stamps vis.imageUrl onto the kid's item (mastery/<kid>), the picture editor and the day card
//     read .imageUrl — so no picture ever reaches the database. _unitPortrait and _mastVisNorm read .svg (one line each);
//     Mom's own picture or emoji on a card (unitStudies/<id>/visuals or <kid>_visuals) still wins. Until geo.js loads, cards
//     show the unit emoji (today's fallback).
//   · The words deck is born under its FINAL key "Geography" — Ellis's vocabulary deck (§4 adoption; his terms arrive in
//     Stages 4 and 6, slice GEOADOPT) — flip, Appendix C wording byte for byte. No Stage-2/3 word is one of his.
//   · The ONE new stored field: unitStudies/geography_path/home — the family's state, asked once on the Add card (pre-filled
//     North Carolina, her answer 2026-11-10 "our state is nc"); it names Stage 3's "my state" card and, later, orders Stage 4.
//     It rides in the create-only record write at Add (starterUnitAdd's transaction); nothing in this block writes anything.
```

## GEOSTATES

In `STARTER_UNITS`, above `GEO_WORDS[4]=[["Reading a map",[["cardinal directions", "the four main direction` (14 lines, verbatim):

```
// Stage 4 · State shapes by region (1st–4th) and Stage 6 · Countries by continent (3rd–7th), with the Geography words deck's
// Stage-4 share (14 map-skills and land words) and Stage-6 share (22 world-landform and earth words). Stage 5 (State Capitals)
// and Stage 7 (World Geography) are slice 3 GEOADOPT — not here — so the ➡ after Stage 4 is Stage 6 until then.
//   · State Shapes: flash (the outline → say the state), 3 at a time, families = the five regions (Q3 default: Delaware and
//     Maryland Northeast). Ordered FROM THE FAMILY'S HOME: its region first, then the other regions nearest first (fewest
//     state borders crossed from home; a tie keeps Appendix A's order); inside the home region, home → the states touching
//     it → the rest; other regions keep Appendix A's sweep. For North Carolina this IS Appendix A, byte for byte.
//   · Countries: flash (the country lit on its continent, a dot for its capital), 3 at a time, Appendix B's 87 with its
//     US-classroom names ("Czechia", "United Kingdom" — Lincoln's 30 built-in countries spelled the built-in way), families =
//     continents, most familiar first. Flags are Stage 8 (Q5 default), not on these cards.
//   · Words: Appendix C byte for byte; the (E) terms are Ellis's own prompts and backs (the plan's copy of his list, 2026-11-10)
//     so the GEOADOPT hook-up later finds them already there. His five non-path words (and fumarole) are not unit cards.
//   · Pictures: the same geo.js, hydrated in memory by geoHydrate (geoPicOf) — the state outline in its region colour with
//     the US inset; the country lit on its continent. Nothing in this block writes anything.
```

## GEOADOPT

In `STARTER_UNITS`, above `const GEO_MORE_CAPITALS={"Cuba":"Havana","Panama":"Panama City","Chile":"Santiag` (22 lines, verbatim):

```
// State capitals (3rd–6th) and Stage 7 · World capitals (5th and up), and the hook-up for a kid whose capitals or geography
// words are already live cards — the path "pull[s] in the country capitals and the state capitals" (her words 2026-11-10)
// instead of starting them over.
//   · The two decks use the live deck keys EXACTLY — "State Capitals", "World Geography" — flip, 3 at a time. Names are the
//     built-in spellings; every back is read from MAST_VOCAB_DEFS when the record is made, so it is the built-in back byte for
//     byte ("St. Paul", "Pretoria (executive), Cape Town (legislative)"). The 30 capitals past the built-in list (Appendix B ★)
//     join MAST_VOCAB_DEFS (geoVocabDefs: missing keys only) so a hooked-up kid's new card finds its back with nothing written.
//   · State Capitals families = Stage 4's regions in Stage 4's order (from the family's home); World Geography families = the
//     continents in Stage 6's order, the built-in countries first (built-in order), then the 30 more. Pictures: the same state
//     outline / country picture as Stages 4 and 6 (geoPicOf); the capital is the back. readyAt 45 of 50 · 54 of 60.
//   · ADOPTION IS DATA-DRIVEN (Q6's alternative — the repo is public, so no UA_ATTACH row names a kid): geoAdoptSpec(u,kid)
//     gives the 🔗 Hook up to ANY kid with a live card in State Capitals, World Geography or Geography, at the stage the cards
//     imply — World Geography → 7, else State Capitals → 5, else the highest stage holding one of their live path words (only
//     non-path words → the first words stage). fill + strayOk; UNITATTACH writes enrolled + kidStage + bank appends — never a
//     card, a deck's style or how many start. Their other geography decks are read too (alsoDecks): path cards from earlier or
//     later stages are kept and counted, anything else is a stray left as it is. Until then the stock "+ Kid" stays closed.
//   · A words-only kid's appended words need the back the stock enroll would have saved — written to definitions only where
//     the kid has none saved and the code's back isn't already the path's (backs). Capitals never need one.
//   · Q4 default: new cards keep coming in the kid's list order (nothing written). The plan's one checkbox, "in the path's order
//     from here", writes <kid>_bank_order/<deck> once: their live cards first, then the stage in the path's order, then the rest.
//   · A family that added the unit before this slice has no Stage 5/7 on its record: the kid stays closed to the stock enroll
//     and the plan says why. Nothing in this block writes anything.
```

## USPATH

In `STARTER_UNITS`, above `const US_UNIT_ID="us_path";` (20 lines, verbatim):

```
// to make a us unit so, presidents, american battles admendments governments etc"; her approval 2026-11-17: "great on the us",
// "buil the us"). Stages 1–4 of ten: 🇺🇸 symbols of America (Pre-K–K) → 🎆 holidays & the presidents every kid knows (K–1) →
// ⭐ famous Americans (1st–3rd) → 🏛 how our government works (2nd–4th) — 81 cards. Concrete before abstract: a 4-year-old names
// the Liberty Bell long before "branch" means anything (§2.4).
//   · THE CARDS LIVE IN us.js (USDATA, lazy — HA_LAZY_FILES.us; built by tools/build_us_js.py): all 370 cards of the ten stages.
//     This code ships the stages US_PATH_SHIP lists (USPRES below); a later slice adds to the list and bumps US_PATH_SHIP.ver,
//     and a family that already added the unit gets STARTERUP's "＋ Add the new stages" (create-only, nothing of theirs rewritten).
//   · ＋ Add waits for us.js (STARTER_LAZY → starterLazyWait: "Getting the unit ready…", or "Needs the internet once — try again"),
//     then writes the record ONCE, create-only, as every starter unit does. The cards are ON the record (Mom's card editor works).
//   · Before us.js is here, STARTER_UNITS.us_path() is a SHELL for the Add card (title, stages, card count, no decks — never
//     written); called with a family's copy (STARTERUP's suCode) it is null, so "nothing to add" is never claimed from a shell.
//   · PICTURES ARE CODE-HELD (picsInCode:"us"), as GEOPATH's: usHydrate puts {svg:<data URI>, credit} on the record's visuals
//     IN MEMORY — the photos (us_pics_1.js for Stages 1–4, us_pics_2.js for 5–9: Public domain / CC0 / CC BY, credited) and the
//     drawings (flag, holidays, civics). .svg is an image src to _unitPortrait, _mastVisNorm and the Units tile / card sheet
//     (UNITDRAWN), and is never stamped onto a kid's item, so no picture reaches the database. Mom's own picture or emoji wins.
//     usHydrateAll fetches us.js, then only the photo file a stage on the record needs (and geo.js once a card is a map).
//   · Flash decks (American Symbols, American Holidays, Famous Presidents) carry no back; Famous Americans and Civics are flip
//     with the unit's kid-word backs. No shipped card name is a built-in back's key (test_us_path.js and test_us_presidents.js
//     pin it), so no card can show another deck's answer.
//   · Writes: none of its own — the create-only record at ＋ Add and the stock staged enroll (_ustApply), as for every path.
```

## USPRES

In `STARTER_UNITS` › `USPRES`, above `const US_PATH_SHIP={ver:4,stages:[1,2,3,4,5,6,7,8,9,10]};   // the stages this c` (9 lines, verbatim):

```
// Appendix G; her words 2026-11-16: "id also like to make a us unit so, presidents, …"; her approval 2026-11-17: "great on the us",
// "buil the us"; the hub's go for slice 3, 2026-11-17). 47 flip cards, "1st President" … "47th President" — a number is the front
// because two men have two numbers (Grover Cleveland 22nd and 24th, Donald Trump 45th and 47th: same portrait, two cards). The back
// is us.js's "name · years · one 3rd–5th fact" (Q3's default; the 6th–8th line waits for USLINE), names and years exactly the
// notebook's list. Eight era families, 3 at a time, ready at 42 of 47. Stages 5–6 (the founding, the amendments) come with USHIST,
// so this ships 1–4 and 7 and ➡ after Stage 4 goes to Stage 7 (➡ goes by stage number, _ustStagesWithCards). A family that added
// the unit at version 1 gets "＋ Add the new stages": the Presidents deck and Stage 7, nothing of theirs touched; a kid on Stage 4
// gets the cards with ➡. The photos are us_pics_2.js's (the five Stage 2 faces us_pics_1.js's), so usHydrateAll now fetches both.
// The "president now" note on Famous Presidents is its How-to (slice 2). Writes: none of its own.
```

## USHIST

In `STARTER_UNITS`, above `const US_HIST_DECK="U.S. History";` (22 lines, verbatim):

```
// Appendices A, E, F; her words 2026-11-16: "presidents, american battles admendments governments etc"; her go 2026-11-17: "and go
// with the next history"). US_PATH_SHIP (USPRES, above) now ships Stages 1–9 at version 3 — 246 cards:
//   5 · 📜 Colonies, Revolution & Constitution (37: 13 Colonies 13 flash map cards, U.S. History 10, 6 founders in Famous Americans,
//       American Battles 8) · 6 · ⚖️ The Bill of Rights & all 27 amendments (30: Amendments 23, U.S. History's 13th/14th/15th/19th,
//       3 Civics words) · 8 · 🗺 A growing nation & the Civil War (25: U.S. History 16, American Battles 9) · 9 · 🌎 America in the
//       world, 1865–today (26: U.S. History 18, American Battles 8). Maps (13 colonies, battle pins) draw on geo.js, fetched only then.
//   · THE U.S. HISTORY DECK IS THE BUILT-IN ONE: same deck key, and its 20 built-in names and backs byte for byte (test_us_data.js),
//     so a kid whose U.S. History cards are already live is HOOKED UP, not enrolled: usAdoptSpec (the twin of geoAdoptSpec; uaSpec
//     asks it after geoAdoptSpec) gives the 🔗 Hook up to any kid with a live U.S. History card, at the LOWEST stage holding one
//     of their live path cards (Jamestown → Stage 5 — nothing skipped; later cards are kept and count when they get there). Zero
//     card writes: enrolled + kidStage + the stage's missing words appended to their list, a back only where none is saved and
//     the built-in back isn't already the path's (so none for the 20). Until then the stock "+ Kid" is closed for that kid only.
//   · newDeckStyle (UNITATTACH, this slice): a stage deck that is brand new to the hooked-up kid (no card, no list, no saved style)
//     gets the path's card style, start count and How-to note — without it the American Battles cards would never flip.
//     A deck the kid already has keeps its own.
//   · 13 Colonies fronts are "<name> Colony" (built in us.js) — a bare "North Carolina" is a built-in back's key (its capital),
//     which Mom-says / the paper drill / read-aloud would show. No shipped card name is any built-in back's key except the 20
//     built-ins, whose back IS the path's (test_us_history.js pins it).
//   · A family that added the unit before this slice gets "＋ Add the new stages" (STARTERUP): the four new decks, the new Famous
//     Americans and Civics cards, Stages 5, 6, 8, 9 and the version — nothing of theirs rewritten. A kid already past Stage 5
//     (moved 4 → 7 under USPRES) isn't given 5–6 by ➡ (➡ only goes up); Mom places them with a check-up or by hand.
//   · Writes: none of its own — the hook-up's plan is written by UNITATTACH on Mom's Yes, never in ?dryrun=1.
```

## USCIVTEST

In `STARTER_UNITS`, above `const US_NO_TYPE_DECKS=["Civics Test"];` (15 lines, verbatim):

```
// Appendix H, R4, R9; her words 2026-11-16: "presidents, american battles admendments governments etc"; her go 2026-11-17 via the hub).
// US_PATH_SHIP (USPRES, above) now ships Stages 1–10 at version 4 — 370 cards. Stage 10 is ONE flip deck, "Civics Test", 3 at a time:
// the 2025 USCIS civics test (M-1778, 09/25) — 124 of its 128 questions as the front, the answer or answers USCIS accepts in kid words
// as the back. The four "your state" questions (23 senators, 29 representative, 61 governor, 62 capital) aren't cards: they differ by
// family and change with elections (they wait for the notebook page, USNB). Families: USCIS's ★ questions first ("The big twenty" —
// 19 cards, as ★61 is a "your state" one), then USCIS's sections in order. Ready at 110 of 124 (Q6's default). No picture: a picture
// on a question card gives the answer away. The four answers that follow an officeholder (Q30 Speaker, Q38 President, Q39 Vice
// President, Q57 Chief Justice) say "(as of November 2026)" and carry changes:true in us.js (R4; test_us_civtest.js lists them).
// A kid not on the path can start at Stage 10 from "+ Kid" (an older kid straight in); a kid on Stage 9 gets ➡ Stage 10.
//   · TYPED JUDGING IS OFF for this deck (R9): an answer is a sentence or "two of: …", which no typed match can judge. usNoTyped(deck
//     or card) says so to three guarded one-line hooks — GAMEJUDGE (a kid on "Type it" is judged "Say it, then pick it" on these
//     cards), the study sitting's Type it step (dropped from the pattern, as ENVTYPE1 does) and the ⌨️ Type the answer face. Every
//     other deck, kid and session is exactly as before.
//   · Writes: none of its own — STARTERUP's create-only "＋ Add the new stages" (a version 3 family: the Civics Test deck and Stage 10,
//     124 cards) and the stock staged enroll.
```

## USNB

In `STARTER_UNITS`, above `const US_NB_PIC_DECKS={"American Holidays":1,"Famous Americans":1,"Amendments":1` (7 lines, verbatim):

```
// §9 row 6; her go 2026-11-17 via the hub: "Yes, start it"). The generic unit insert reads only the unit's first deck, so for
// the US Path the notebook gets one more record on that kid's insert — ins.us = {stage, label, grade, cards} — and notebooks.js
// (USNB) prints the stage's page from it (and President of the Week / a recite line on the Memory Work page). cards = the kid's
// current stage's cards (+ any Presidents card they're learning), each {deck, name, family, order, def (the kid's saved back,
// else the unit's), status: "learning" | "review" | "", img}. img only for the decks a page shows a picture of, and only what
// usHydrate already put on the unit IN MEMORY (_unitPortrait — nothing fetched or written here); a picture not loaded yet is
// "" and the page leaves it out. Read-only: no write, no Firebase. A kid not enrolled (or no stage) → no record, nothing changes.
```

## UNITCOVER

In `STARTER_UNITS`, above `function ucCoverOf(kid,u){` (12 lines, verbatim):

```
// with her answers and build" — pick 3 as recommended: the cover prints by itself in the notebook of the week that holds the unit's
// first day; a beta mom's keepsake list 11/20 starts with "A cover page").
//   · Which week: the kid's TARGET week (the one haNbContext prints, parked next week included) has a card that points at the unit's
//     first day (its first day not switched off) — asked through UNITWEEK's uwDayFor, the same question the "This week we will…" list
//     asks of each card. Day 1 in last week's notebook → no cover this week; the same week printed twice → the same cover.
//   · What it shows (ucCoverOf, worked out fresh, nothing stored): the title and emoji, the first card's photo (none → the emoji), the
//     days in order (20 at most; "+ N more days"), and counts — books (each title once), cards (every deck), projects (activities),
//     crafts (days with one + the unit's own). No web address, supply, note or card text.
//   · A unit switched out of the notebooks (📓 Include in notebooks off) gets no cover. A unit with no insert this week (no deck, or
//     its week list off) gets a bare one so its cover still prints (the hook runs after UNITWEEK's, so its bare insert is found).
//   · 🖨 Print the cover (Mom, Units tab): the same page from notebooks.js, one per enrolled kid in that kid's notebook colours
//     (nobody enrolled → one in the starter colours). Any time, any unit — a unit with no days gets its cover this way.
```

## UNITKEEP

In `STARTER_UNITS`, above `const UK_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov",` (15 lines, verbatim):

```
// row 5; her words 2026-11-22: "build as many in as many sessions you need to get done. go with her answers and build"). A beta mom's
// keepsake answer 11/20: "A cover page, Books we read, Things I made, My favorite part, A spot to glue a photo" — "They aren't going to
// care about vocab … I could see them wanting pictures of what they made or ate or did."
//   · Which week: the mirror of the cover's — the kid's TARGET week has a card that points at the unit's LAST day that is on (asked
//     through UNITWEEK's uwDayFor, as the cover asks for the first). The same week printed twice → the same pages. A unit switched out
//     of the notebooks (📓 off) gets none; a unit with no insert that week gets a bare one so its pages still print.
//   · What they hold (ukKeepOf, worked out fresh): the books and the activities as unitGather reads them (off days left out, each
//     book once, an activity on no day still counted), each activity ✓ with its date when activityLog says it is done (the date the
//     app recorded on approve / Mom's tick), else ☐. Caps: 10 books, 12 activities (notebooks.js prints "+ N more").
//   · 🃏 "Words and facts I know": a tick on the unit page, OFF by default (her beta mom: "They aren't going to care about vocab"). On =
//     up to 12 cards the kid has learned (haBuildUnitInsight's learned list), the picture and the name only — never a definition. It
//     takes the place of one of page 2's two photo boxes. Off, absent, or nothing learned = no words anywhere.
//   · 🖨 Print <kid>'s unit book (Mom, Units tab): the cover (UNITCOVER's page) + the two closing pages for one kid, in that kid's
//     notebook colours, through ucPrintWin (it loads notebooks.js first). Any unit, any time — one with no days, or one that ended last
//     month. Nobody enrolled → one "🖨 Print the unit book" with no kid's marks.
```

## GEOALL

In `STARTER_UNITS`, above `const GEO_ALL_MORE={` (14 lines, verbatim):

```
// "Yes, add all"). Stage 6 Countries 87 → 195 — the 193 UN members + Vatican City + Palestine — and Stage 7 World Geography
// 60 → 195, a capital card for every one.
//   · APPENDED, never interleaved: in each continent the new countries come AFTER Appendix B's (GEO_COUNTRIES), and in Stage 7
//     the new capitals come after the 60 (Appendix B's other 27 in Stage 6's order, then these) — so the 87 and the 60 keep
//     their names, backs and order, and a kid's next cards don't jump. Among the new ones, most familiar first.
//   · US-classroom names: Ivory Coast, Cape Verde, East Timor, Eswatini, Myanmar, Vatican City, Republic of the Congo (beside
//     Appendix B's Democratic Republic of the Congo). The country Georgia is "Georgia (country)": a back is found by the card's
//     FRONT across every deck (definitions, MAST_VOCAB_DEFS) and "Georgia" is the state whose capital is Atlanta.
//   · Backs join GEO_MORE_CAPITALS, so geoVocabDefs merges them into MAST_VOCAB_DEFS (missing keys only — none of the 135 is a
//     built-in key) and a hooked-up kid's appended capital finds its back with nothing written. A country with two capitals
//     gets both, the built-in way ("Pretoria (executive), Cape Town (legislative)"); a city-state says so.
//   · Pictures: geo.js draws all 195 (tools/build_geo_js.py); one too small to see gets a ring around it in a wider frame.
//   · A family that added the unit before this keeps its record (the Add is create-only): no new card reaches it. starterVer 4.
//     Nothing in this block writes anything.
```

## GEOEXTRA

In `STARTER_UNITS`, above `const GEO_FLAGS_LEFT={"Oman":"its Commons flag file is not public domain (Oman's` (22 lines, verbatim):

```
// words 2026-11-10 on the optional stages: "def do the optionals"; the hub's go-ahead for the build 2026-11-21). Stage 8 · Flags,
// Stage 9 · Rivers & mountains, Stage 10 · Landmarks — facts on places the kid already knows, so they come last (§5.1), each its
// own stage so Mom still chooses when a kid starts it.
//   · Flags: flash (the flag → say the country), 3 at a time, one per Countries card in Stage 6's order (families = continents).
//     Wikimedia Commons "Flag of <Country>.svg", PUBLIC DOMAIN ONLY (Appendix E: "a flag whose Commons file is not public domain
//     is left out and the country stays in Stage 6 only"): Oman's file is under Oman's own government licence → left out.
//     Afghanistan's current Commons flag is the Taliban's, which the UN does not recognise → left out until Mom says (her call).
//     The flags are their OWN lazy file, geoflags.js (HoweGeoFlags, tools/build_geo_flags.py; ~450 KB — too big to ride in geo.js),
//     fetched only when a kid holds Flags cards or is on Stage 8, or Mom opens the unit's page. Credit per file on every flag.
//   · Rivers & mountains: flash (the feature lit on its continent → say its name), 3 at a time, Appendix E's 12 + 12, home
//     continent first; the pictures were already drawn in geo.js from Natural Earth (public domain) — nothing new to fetch. The
//     back names the continent (and country where Appendix E gives one), for a flip-reversed pass.
//   · Landmarks: flip (name → where it is), 3 at a time, Appendix E's 24, families = continents, the US first. NO picture in the
//     code: the 24 photos (PD / CC0 / CC BY, one credit each, US ones National Park Service where there is a good one) are
//     imported to Storage + unitStudies/geography_path/visuals only on Mom's word (the hub does it — nothing here writes them).
//     Until then each card is its name and its back. A photo, once there, is Mom's own picture and wins (geoHydrate's rule).
//   · Stage 10 opens early: a kid on Stage 3 or later may start it (stage.openFrom:3) — "a picture deck a younger kid can enjoy
//     early; Mom can move a kid here straight from Stage 3" (§5.2). The kid's row offers it beside ➡; after it, ➡ goes back to
//     the stage after the one the kid left, and a side stage already given is never offered again. Stages 8–10 never count toward
//     an earlier stage's "ready" (a stage's ready counts only its own cards).
//   · starterVer 4 → 5, so a family that added the unit earlier is offered the three new decks and stages by STARTERUP's
//     "＋ Add the new stages" (its own plan, Mom's Yes). Nothing in this block writes anything.
```

## ENVUNIT

In `STARTER_UNITS`, above `const ENV_UNIT_ID="nc_envirothon";` (19 lines, verbatim):

```
// other unit; separated into categories the teacher can send out like chapters; no made-up content"). PR 1 of 8 (ENVUNIT):
// the unit record, every deck held, and Lincoln's own 🌿 study session. Release (the teacher's send-out), pre/post tests,
// the Envirothon site and the mirror are later PRs. Design: DESIGN_envirothon_console_2026-10-27.md §6, PLAN_envirothon §2.
//   · The CARDS live in envirothon.js (4,371 cards, 1.4 MB, built from envirothon/nc_envirothon_unit.json), loaded on demand
//     like notebooks.js — only when this family has added the unit. The record in the database stays THIN (~2 KB: title,
//     stages, deck names and modes, cardsInCode:true); envHydrateAll puts the code's cards on it in memory. Copying the
//     cards into unitStudies/nc_envirothon the usual way would write 1.2 MB and every device would download it on boot.
//   · Stages = the club's teaching order (0 General concepts → 1 Forestry → 2 Soils/Land Use → 3 Aquatic Ecology →
//     4 Wildlife → 5 Current Environmental Issues). Decks "<Station> · Terms | Facts | ID" + "Current Issue · 2027":
//     Terms and ID are flip cards, Facts and the Current Issue are flash. Grouped by Key Concept (card.group).
//   · Every deck is bankOnly AND held (cat_hold) at enroll — the whole unit, not just the stage's decks — so NO card is
//     minted until a station is released (PR 3). The enroll writes the stage's bank entries + backs (the definitions map;
//     a front with . or / saves under its coded key, mastDefKey, which mastGetDef already reads), cat_modes / cat_intro_max
//     for all 15 decks, cat_hold for all 15, and the 🌿 session. No defsOnBank: a bank def mints a recite card, which the
//     pick / ideas / type steps skip.
//   · Lincoln's session (her answer 8.10 + "auto-graded steps"): one kind:"deck" session over the unit's decks, pattern
//     pick → key ideas → type, modest New/day and sitting size. Written once at enroll (create-only: her later edits stand).
//     Daily Study is not touched — a named deck session simply owns these decks.
//   · Nothing here writes outside enroll; every write is a targeted path; dry run writes nothing.
```

## ENVUNIT · _envScPend

In `STARTER_UNITS` › `ENVUNIT`, above `const _envScPend={};` (12 lines, verbatim):

```
// 📥 CPSENDCARDS (her "yes build all of them" 2026-11-17): a teacher's send-out brings the station's cards for a mirrored kid in the
// FAMILY app. Live 11/17: Forestry and Soils were sent out, but a Howe kid's station cards only enter his bank when Mom taps ➡ Start
// Stage N on the Units page — he was on stage 0, so the released decks had no cards to study. (The class site never needs this:
// envsAutoEnroll applies every stage.) envmRelease calls it on every release read — a listener's arrival, a due scheduled send-out,
// each app start — so a station sent out BEFORE this change catches up the next time the release is read.
//   · rel = {<station> | <deck key> | <station>~<Key Concept>: truthy}. For each station it names whose stage cards are not all in
//     his bank: the bank entries {cat, name} and the backs _ustApply writes for that stage (definitions/<front>; the coded key,
//     mastDefKey, for a front with . / # $ [ ]) — that station's decks only, and nothing else: no hold, no mode, no study card (the
//     new-cards flow mints them), kidStage and the Units row untouched. What is already in the bank, or already has a back, is skipped.
//   · Writes: ONE targeted update on mastery/<kid>_custom_items (next index → entry, as _ustWrite) and one on …/definitions, only
//     with db && !_dryRun(); never on the class site, never in the demo, only for a kid enrolled through the Units page (kidStage),
//     only once his bank has arrived. Cards still loading → the release waits in memory and envHydrate tries it again.
```

## ENVTEST

In `STARTER_UNITS`, above `const ENVT_PASS_NUM=4, ENVT_PASS_DEN=5;   // 80 %` (43 lines, verbatim):

```
// the area that's about to be studied, and then the same test or another test in that same category after they have finished
// learning those cards, and then maybe if it gets to the graduated point"). PR 2 of the Envirothon plan (PLAN_envirothon §2;
// DESIGN_envirothon_console §DECISIONS: "Sending out a station first gives the kid a pre-test (baseline). Cards open after it.
// When every deck in the station is mastered the post-test unlocks; both scores sit side by side; a passed post-test =
// graduated on the kid's screen").
//   · The QUESTIONS live in envirothon.js (HoweEnvirothon.tests, compiled from envirothon/nc_envirothon_tests.json by
//     build_envirothon_js.py) — never here. Pre-test = the real 2026 Area 8 middle-school test for the station; post-test = the
//     2022 Area 8 MS test (Current Issues: the 2026 form again — "the same test"). Items that need a picture are left out until
//     ENVPICS (envirothon/TESTS.md lists them); a form keeps whatever remains, so n is 13–20.
//   · A station = the ENV_DECKS station id (forestry · soils · aquatics · wildlife · cei; Firebase-safe, unlike the stage label
//     "Soils/Land Use"); its decks are the ENV_DECKS rows with that station, its label the stage's label.
//   · Pre-test OPEN: the kid is enrolled in the unit, any deck of the station is released (cat_hold cleared — PR 3's send-out),
//     and no pre record yet. Taken once: mastery/<kid>_tests/<station>/pre = {form,date,n,right,secs,answers,ts}. No retake.
//   · Post-test OPEN: every CORE card of the station learned (rule 2 below, 2026-10-28; it was "every card at monthly") OR Mom
//     opened it early (momHere(), the Units page's Mom gate) OR the teacher did (rule 3) → mastery/<kid>_tests/<station>/postOpen
//     = {date,ts,by}. Each sitting: one multi-path update on
//     mastery/<kid>_tests/<station>: post/t<ts> = the attempt, post/best when it beats the best, graduated = {date,right,n} the
//     first time right ≥ 80 % (16 of 20; a shorter form rounds up). A retake waits 24 h; a graduated station shows 🎓 and closes.
//   · The test: one question at a time, big touch targets, choices in the form's order with A–E letters (a 5-choice item says
//     "both a and b"), no feedback per item, a running count, time counting up (the contest allows 25 min; nothing cuts off),
//     ← Back inside the test, Quit keeps nothing. "Select all that apply" items are right only when exactly the keyed set is picked.
//   · Shown: the kid's Units tab card and the unit's page — per station "Pre 13/20 · Post 17/20 🎓 Graduated" and the open test
//     as a card ("📝 Soils/Land Use check-in · 20 questions"); the same card tops the kid's 🌿 session start; the Family tab's
//     shared-units row gets the one line. No confetti; speech only through the kid's 🔊 switch (ENVREADALOUD, 2026-10-28).
//   · Dry run: the test runs and scores, nothing is written, the result says so. No kid's name here — the kid comes from the
//     caller (the Units tab, the study screen), so the Envirothon edition runs this block for a whole class unchanged.
//   · CHECK-IN RULES (her decisions 2026-10-28, "yes just environthon and do the pretest postest changes"):
//     1. CARDS WAIT FOR THE CHECK-IN. A released station whose pre-test is not taken studies nothing: envtWaitsForCheckin(kid,deck)
//        is true, and the places that already skip a held deck skip it too — the bank (mastBankEligible: the 🌿 session and every
//        automatic start mint nothing), the Mom drill (envDrillSplit), ⚡ ID Flash (envFlashDecks) and the 🏋️ games (Match / Memory
//        flip: _matchEligible; Which one?: whichDeckModes). One guarded line each, tagged 📝 ENVTEST. cat_hold is never written here —
//        the teacher's release stays the only thing that clears it. The pre record makes the predicate false: the cards flow as
//        before. A station with no pre-test form never waits (General concepts). envirothon.js not loaded yet → a station without
//        its pre record waits (it can't be told apart), for the second or two until the forms arrive.
//     2. THE FINAL OPENS WHEN EVERY CORE CARD IS LEARNED: every core:true card of every deck of the station is on the kid's ladder
//        at or past the 🌿 session's own handOffAt (bi-weekly — the card has left the session for Mom's drill; envtCoreCount). A
//        card never introduced, still learning, or parked counts as not learned; non-core cards never block. The line says how
//        far: "Final opens when every core card is learned · 212 of 488" (the Units tab card, the site's Scores and parent page).
//        Graduated at 80 % and the 24 h retake are unchanged.
//     3. THE TEACHER OPENS THE FINAL: the console (ENVCONSOLE) writes {date,ts,by} to release/<cid>/final/all/<station> or
//        release/<cid>/final/students/<sid>/<station> in the shared project — the teacher never touches a family's database. The
//        family's app reads it back beside the station releases (envtFinalAttach, from ENVMIRROR's release listeners) and saves
//        the same record Mom's early open saves, mastery/<kid>_tests/<station>/postOpen = {date,ts,by}, once (envtFinalApply).
```

## ENVREADALOUD

In `STARTER_UNITS`, above `function envRaMode(kid){ const st=(kid&&typeof masteryData!=="undefined"&&master` (13 lines, verbatim):

```
// cards and the check-ins have no 🔊": a kid-controlled read-aloud switch for Envirothon ONLY, not the other Howe study sessions).
//   · The switch: "🔊 Read aloud: Auto · Off" on the 🌿 Envirothon study start, in the check-in / final screen, and in the kid's ⚙️ on
//     the Envirothon site. Saved per kid at ONE targeted path, mastery/<kid>_settings/envReadAloud = "auto" | "off" (absent = "off").
//     Dry run and the site's demo: in memory only (the demo says "would write").
//   · Auto: the 🌿 card's FRONT is read through mastSpeak when the card appears — the prompt the kid sees, never the answer: the name on
//     a flip / pick / key-ideas card, the definition on a type card, nothing on a picture card that asks "what is this?". In a check-in or
//     final, each question and then its lettered choices ("A. … B. …") are read when the question appears (Next and Back included, not
//     on a pick). ⚡ ID Flash says the item's name after the answer. Off: nothing speaks on its own — and the 🌿 type card's
//     name-after-Check goes quiet too. Both: the 🔊 buttons read on a tap (the cards' own, and a new one on the check-in screen).
//   · Speech stops on Next / Back / Quit (envRaHush). Mom's session-level audio "off" still silences the 🌿 session entirely.
//   · Only the 🌿 session (ENV_SESSION_SID), the Envirothon check-ins and ID Flash consult this. Every other study session, the
//     session-level audio setting and all other speech run exactly as before — each hook is one guarded line, tagged 🔊 ENVREADALOUD,
//     that returns at once for anything else.
```

## UNIT_STAGES

In `STARTER_UNITS` › `UNIT_STAGES`, above `const UNIT_BOOK_MAPS={` (9 lines, verbatim):

```
// each kid at THEIR stage: Mom picks the stage, what the kid already knows ("knows through the 5s"),
// and optionally the kid's math book + a book map. Known families go straight onto the ladder as
// review (family ≥ stage.weeklyFrom → weekly, below → every 2 weeks, first reviews spread out — the
// pattern Andrew's and Taylor's decks were built with); the next family starts learning, introCap at a
// time. Only the kid's CURRENT stage goes into their bank, so auto-pull stops at the stage's end —
// "✓ ready to move up" — and Mom taps ➡ to start the next stage (the old stage keeps reviewing).
// Book link is PER KID, never on the shared cards: a map turns family → lesson that opens it and is
// stamped as `ch` on THIS kid's bank entries + cat_gate → the RS4K gate does the rest (fails open).
// Maps are curriculum-specific and ship here so the next family on the same book doesn't redo them.
```

## UNITBOOK

In `STARTER_UNITS` › `UNITBOOK`, above `function _ustBookMaps(u,stageN){ const dk=new Set(_ustCards(u,stageN).map(c=>c._` (4 lines, verbatim):

```
// zero sense." The Start form offered every staged unit a "Math book" picker, but a book link only DOES something in two
// cases: a unit whose cards follow the kid's book lessons (cardLessons — All About Spelling), or a stage that has a book map
// (UNIT_BOOK_MAPS — its deck must be in that stage). Everywhere else the pick was saved and never used. The row now shows
// only where it works; a stage with no map lists no maps. Saved kid stages are untouched.
```

## UNITMOVEBOOK

In `STARTER_UNITS` › `UNITMOVEBOOK`, above `let unitMoveForm=null;   // {unitId,kid,subject} — the open "Which book?" row` (6 lines, verbatim):

```
// subject). ➡ Start Stage N carried the OLD book into the next stage, so the new level's cards (cat_gate), the lesson-day
// spelling test and word practice all kept reading the finished book. On a unit whose cards follow the kid's book
// (cardLessons) and a kid with a book linked, ➡ now opens "Which book?" in the kid's row — the Start form's own picker (the
// kid's subjects), the current book chosen. Start → the "isn't ready yet" question (unchanged) → _ustApply with the picked
// book, saved as the kid's subject. Same book = today's move-up exactly; Cancel changes nothing. A book-map link
// (UNIT_BOOK_MAPS) is left alone: each map belongs to ONE stage, so a move-up never uses it.
```

## UNITNEXTBOOK

In `STARTER_UNITS` › `UNIT_STAGES`, above `const UNB_MOVE_SETS=["stage","knows","subject","map","ts","from"];` (17 lines, verbatim):

```
// recognize new book new level in the units" (design approved the same day: Units shows the new book and offers ONE Mom tap
// to start the next level; practice and test settings carry over; not automatic). Beta family: a kid finished his Level 1
// spelling book and his Level 2 book was added as a NEW subject; the unit stayed on Level 1 with the finished book linked,
// so the Level 2 lesson cards got no spelling test and his practice words stayed on Level 1.
// 1. The offer. On a unit whose cards follow the kid's book (cardLessons), Mom sees on the kid's row "<Kid> finished <book>.
//    <next book> is on the schedule — ➡ Start <next stage> with it" when ALL of: the kid has a next stage; every lesson of
//    the linked book is done by the curriculum's own done record (lidDoneIdx — not card checks); and exactly ONE other
//    subject of the kid's is clearly the next level's book — its lessons name that level ("L2-7", stParseLesson), or, when
//    its lessons carry no level, its key or name is the linked book's with the next stage's number ("…_1" → "…_2"). It must
//    still have lessons to do and not be paused. A book linked to any unit is never offered. None or several → no line
//    (➡ and "Which book?" stay as they are). The tap = "Which book?" → Start with that book picked: the same "isn't ready
//    yet" question, the same writes. Nothing happens without the tap; a kid's screen shows nothing new.
// 2. The move keeps the kid's settings. _ustWrite .set()s the whole kidStage record and the move-up's record carried only
//    stage/knows/subject/map, so every ➡ wiped practice (which card carries word practice), testRight (where a ✓ word
//    lands), path (Practice Week / Test First), the notebook options (nbWords, nbPractice) and the check-up line (checkup).
//    Each is still right at the next stage, so every field the move doesn't set now rides along. knows resets as before (it
//    names a family of the OLD stage), and map is decided as before (a book map belongs to one stage).
```

## SHAPESUP

(New block, 2026-12-13.) Andrew's ask 2026-12-13: "did we figure out if the math could be expanded upon from the preschool,
kindergarten math lane … like with the shapes"; his pick the same day, "Both, one PR each" (Math play up first, PR #714; Shapes here).
Test `test_shapes_up.js`; fixture `test_fixtures/shapes_up_out.js` (innermost in test_drill_pause.js).

- **SP_STAGES** gets two stages after Solid shapes: 4 **Shape parts** (1st–2nd: Sides & corners = Side, Corner; Equal parts =
  Halves, Thirds, Fourths; Prisms = Rectangular prism, Triangular prism) and 5 **Lines & angles** (3rd–4th: Lines = Line, Line
  segment, Ray; Line pairs = Parallel lines, Perpendicular lines; Angles = Right, Acute, Obtuse angle; Triangle kinds = Right,
  Equilateral, Isosceles, Scalene triangle; Symmetry = Line of symmetry). 20 names, two at a time like the rest.
- **The block** (between `mastShapeVis` and `SHAPE_SIDES_START`, so every test slice of the drill picture carries it): `SP_GEO`,
  each name's picture on the 80 × 80 grid as a list of parts (pg polygon, ci circle, pa path, ln line, hl highlighted side, dot,
  ar arrowhead, mk mark, arc, sym dashed symmetry line), and `spGeoVis(name, px)`. One hook line at the end of `mastShapeVis`.
  notebooks.js `JU_GEO` holds the same numbers (the test checks they match).
- **NSSHAPES** `strandOf`: the Prisms family is solid; everything else new is flat (no new strand, so games / sprints read them
  with the flat forms).
- **starterVer 1 → 2** and a longer `desc`: a family's copy is offered ＋ Add the new stages (STARTERUP), only on Mom's tap.
  Until then nothing changes for any kid; a kid at stage 3 runs ahead only through stage 3.
- Not done: no tap-each-side drill for the triangle kinds (`MAST_SHAPE_SIDES` unchanged); "Diamond" stays the stage-2 name
  (no separate Rhombus card, same picture).

## LETTERTEAMS

(New block, 2026-12-13.) Andrew's ask 2026-12-13: "after the capital letters and the lowercase letters and the letter sounds, we
would also need to do, if you could look on Logic of English and do their combo letters that make sounds." Test
`test_letter_teams.js`; fixture `test_fixtures/letter_teams_out.js` (innermost in test_drill_pause.js).

- **LT_STAGES** (inside LETTERS_PATH, after `LP_SOUNDS`): Logic of English's 50 multi-letter phonograms in the order their
  Foundations scope & sequence first teaches them (lessons 12–120), as three stages after Letter sounds: 4 **Letter teams**
  (qu … ng, lessons 12–60, 14), 5 **More letter teams** (ar … oo, 64–90, 14), 6 **Tricky letter teams** (kn … ci, 94–120, 22).
  Families of 2–4 teams in that order; teams with the same sound (oi/oy, ai/ay, ir/ur) share a family. Each card's back lists
  every sound LOE's phonogram chart gives the team, with OUR key words (only the order and the sound lists come from LOE).
- Cards are named "sh sound" (deck **Letter Teams**, flip, two at a time) — never "sh", which is an All About Spelling
  Phonograms card name; answers are kept by card name across decks.
- `mastLetterVis` draws the team alone in the handwriting font (220 / 190 / 150 px for 2 / 3 / 4 letters) with "What sound does
  it make?"; the drill hook passes Letter Teams. STARTER_HOWTO has its How-to.
- **starterVer 1 → 2** and a longer `desc`: a family's copy is offered ＋ Add the new stages (STARTERUP) — the deck and stages
  4–6, on Mom's tap only. A kid on stage 3 is untouched until Mom moves them up.
- Not done here: the notebook doesn't print letter teams yet (a later slice).

## WORDFAMILIES

(New block, 2026-12-13.) Andrew's ask 2026-12-13: "a separate one that could run at the same time or separately. If you could
look on Beyond the Page, I like their word families and do it in the order that their lessons do word families." Test
`test_word_families.js`; fixture `test_fixtures/word_families_out.js` (innermost in test_drill_pause.js).

- **word_families_path** — its own starter path (🏠 Word Families Path, starterVer 1), so a kid can be on it and the Letters Path
  at once, or on it alone. One deck, **Word Families** (flash, two at a time), one card per family named "at family".
- **WF_STAGES** (after SHAPES_PATH_END) follows Beyond the Page Age 5–7 Reading: stage 1 = Lessons 1–2 (-at -ap; -it -in -ig -ip,
  from their free samples); stage 2 = short o, e, u (-ot -op -og, -et -en -ed, -ug -un -ut) — **our fill**: Lessons 3–4 aren't
  public, swap in her manual's order if it differs; stage 3 = Lesson 5 (-am -an -ag; -ack -eck -ick -ock -uck); stage 4 = Lessons
  12–13 (-ell -ill -all -uff; -ang -ing -ong -ung; -ank -ink -unk); stage 5 = semester 2 silent e (-ake … -ute); stage 6 = semester 2
  vowel teams (-ain -ay, -eep -eat, -ight -oat, -ow -ew, -oil -oy, -out -own, -aw -ook). Each family lists its first sounds; the
  words are ours.
- `wfVis` draws the drill card: the ending big, then each word with the ending in colour, in the handwriting font. One hook line in
  the drill's big card. No backs: the kid reads every word.
- Not done here: the notebook doesn't print word families yet (a later slice).

## WFSPELL

(New block, 2026-12-23.) Andrew's go 2026-12-23 ("go on all") on the 1st–2nd readiness list: "Extend … Word Families
(spelling)" and "Move Lucy's loose drills into units: … spelling". The gap it fills (12/21 check): "spelling without owning All
About Spelling". Test `test_wf_spell.js`; fixture `test_fixtures/wf_spell_out.js` (controlChain "2026-12-23k";
`test_word_families.js` takes it out first).

- **The Spelling deck** — word_families_path's second deck (starterVer 2), key **Spelling**, mode **spell** (the word is said, never
  shown; `WW_DECKS` already treats this deck name as a spelling deck), three new at a time, one card per word. Each word carries the
  same `family` label and `stage` as the ending it is read with ("-at -ap", stage 1), so the Units page groups them together.
- **WF_SPELL** (ending → words) and **WF_SPELL_MORE** (family group → words with the same sound whose ending has no family card:
  cup pup, time, home, huge, mail, tree free feet green sea read, road, blue). `wfSpellWords("at")` reads it. Words are mostly the
  reading card's own; a few sound-alikes were left out on purpose (sun, sell, meat, beat, right, sight, main, tow) because the word
  is only said out loud. `WF_STAGES` / `wfWords` / the Word Families deck are byte for byte as they were.
- **A side deck** (`side:true`, `ustSide(u,deckKey)`): reading sets the pace. Two engine lines read it: `unitStageStatus` leaves a
  side deck's cards out of "✓ ready to move up" (so spelling never holds reading back), and `_ustApply` never places a side
  deck's card as known from "knows through" (a child reads a family before spelling it). Each ➡ adds the new stage's words to the
  kid's list after what is there; the usual "new cards at a time" brings them in order. `sdoneIs` (a stage already done is
  skipped) still counts every card, so a stage whose words are not all spelled is never passed over.
- **The hook-up row** — `UA_ATTACH.word_families_path.lucy = {stage:1, fill, strayOk, keepLater, newDeckStyle, needDeck:"Spelling"}`.
  All 79 words of the built-in Spelling list are path words, so her cards are the path's cards (same deck + same word). Mom taps
  🔗 Hook up; the plan shows; only Yes writes: enrolled, kidStage, the stage-1 words her list lacks (after what is there), the six
  stage-1 families to read, and the style of the Word Families deck (new to her). Never a card, never the Spelling deck's style or
  start count. `needDeck` (new, one line in `uaPlanAttach`): a copy added before the deck existed answers "tap ＋ Add the new cards
  first" and plans nothing.
- **Known limits**: when a later stage starts, the stock ➡ sets the deck's style to the path's (spell) like every staged deck;
  a kid whose Spelling deck was on another style changes then. A kid already on the path when the family taps ＋ Add the new cards
  gets the Spelling words from the next ➡ on, not for the stage they are in. Stage 1 for the hook-up means the six short-a / short-i
  families arrive as reading cards even for a kid who reads well; they clear in a few drills and the stages move on by themselves.
- **Paper**: nothing new in notebooks.js here. The My Words page (LU_WORDS, Lucy's and the 1st–2nd library notebook) already prints
  the Spelling deck's learning and missed words in its practice box. A "Spell it" box on the 1st–2nd Word Families page is the next
  slice, after NBLIB_READ lands (the child's page gets numbered blank lines; the words go in the parent guide line).

## BLENDS

(New block, 2026-12-13.) Andrew's ask 2026-12-13, after letter teams and word families: "And then from there, what would be next?
I guess deep dive on, let's build this up a little bit more as well." Test `test_blends.js`; fixture `test_fixtures/blends_out.js`
(innermost in test_drill_pause.js).

- **blends_path** — its own starter path (🧱 Blends Path, starterVer 1): runs with the Letters and Word Families Paths or alone.
  One deck, **Blends** (flash, two at a time). A start blend is "st blend", an ending blend "-st ending" (st is both).
- **BL_STAGES** (after LETTERS_PATH_END) follows Beyond the Page Age 5–7 Reading: 1 Blends with s (Lesson 8), 2 with l (9),
  3 with r (10), 4 Ending blends (11), 5 Three-letter blends (14: scr spl spr str squ thr shr), 6 More ending blends (15). Three
  short-vowel words each, ours.
- `blVis` draws the drill card: the blend big ("st-" / "-mp"), then each word with the blend coloured where it sits. One hook line.

## SYLLABLES

(New block, 2026-12-13.) Andrew's pick 2026-12-13: "i think syllable types is a hole and maybe even some sightwords? but spelling
rules are covered?" (All About Spelling's 21 rule cards, Levels 1–4, already cover the rules). Test `test_syllables.js`; fixture
`test_fixtures/syllables_out.js` (innermost in test_drill_pause.js).

- **syllables_path** — its own starter path (✂️ Syllable Types Path, starterVer 1). One deck, **Syllables** (flip, two at a time).
- **SY_STAGES** (just before `const STARTER_UNITS`) follows Beyond the Page Age 6–8 Reading, semester 2: 1 Closed & open (Lessons
  2–3), 2 Bossy r (4), 3 Ending y (5), 4 Silent e (8), 5 Vowel teams (9), 6 Consonant-le (11). Each stage opens with its kind card
  ("Closed syllable": the back says what makes it, with examples), then two-syllable words split with a dot ("nap·kin": the back
  names each part's kind). The dot keeps word cards from ever sharing a name with a spelling deck's word. Words and wording ours.
- No drill picture: the plain card text fits. No notebook page yet.

## SIGHTWORDS

(New block, 2026-12-13.) Andrew's ask 2026-12-13: "i think syllable types is a hole and maybe even some sightwords?" Test
`test_sight_words.js`; fixture `test_fixtures/sight_words_out.js` (innermost in test_drill_pause.js).

- **sight_words_path** — its own starter path (👀 Sight Words Path, starterVer 1) on the app's existing **Sight Words** deck key
  (flash, three at a time), so the ⚡ Sight-Word Dash game and the 1st-grade notebook's Sight Word of the Day read the cards.
- **SW_STAGES** (after AAS_END): the Dolch lists (public, 1948) — Pre-primer 40, Primer 52, First grade 41, Second grade 46, Third
  grade 41 = 220 — each in its own alphabetical order, five to a family. No backs.
- Joining never duplicates a word the kid already holds in Sight Words (`_ustApply` matches deck + name), and a kid's own
  cat_intro_max and Mom's How-to note are kept. Lucy's own Sight Words cards are untouched unless Mom puts her on the path.

## ARTPATH

(New block, 2026-12-24.) Andrew 2026-12-24, on the missing-subjects list of the 3rd–4th grade report: "send out tons of sessions
and get all the things built and done". The report's Art row: "An Art Path with two sides: art words, and picture study of famous
works (about 3 artists a year, 8 pictures each). Notebook page: look and tell, then draw with this week's element. Paintings old
enough to be free to use can be shown", and "Colors becomes the first branch of an Art path when that is built". His rule
2026-12-18: everything a kid learns in the notebook comes from a unit that is on and feeds the drill. Until now art had no unit.
Test `test_art_path.js`; fixture `test_fixtures/art_path_out.js` (`out` cuts the block by its marks, `nb` for notebooks.js; opted
into `control_chain.js`, "2026-12-24u").

- **art_path** — a starter path (🖼️ Art Path, starterVer 1), for every grade. The block sits right above UNITDEL_START, outside
  STARTER_UNITS, and adds its own registry row (`STARTER_UNITS.art_path=`) and How-to lines, so **no other app line changes**:
  nothing on the drill's picture lines or its answer-card line. The drill shows the unit's own pictures (UNITPIC) and the flip
  face each deck asks for.
- **15 stages.** K–2nd: 1 Lines, 2 Shapes and texture, 3 Mixing colors, 4 Color families, 5 Kinds of art, then picture study of
  6 Vincent van Gogh, 7 Claude Monet, 8 Mary Cassatt. 3rd–4th: 9 Value, pattern and balance, then 10 Katsushika Hokusai,
  11 Winslow Homer. 5th–8th: 12 Art through time, then famous pictures of 13 the Renaissance, 14 the 1600s, 15 the 1800s.
  A child can join at any stage; Mom picks it.
- **Four decks**, all flip. "Art Words" (56): the word, with a code-drawn picture where one helps (`artDraw`, saved on the unit
  as `{svg}` like the Geography pictures), on the front; what it means on the back. "Famous Pictures" (`flipFace:"name"`, one
  new at a time): the picture alone on the front, its name on the back. "Artists": a question on the front with the picture,
  the answer on the back — three or four cards for a one-artist set, one "Who painted …?" a picture for a set that mixes artists.
  "Color Mixing": see next.
- **The Colors Path is its first branch.** Stage 3 lists the Colors Path's own 8 "Color Mixing" cards, read from `COLP_STAGES`
  (same deck, names, backs, families), so a card learned there is the same card here. STAGEDONE passes the stage over for a
  child who has them all on the ladder. `colors_path` is not touched: a child on Colors keeps their place and every card.
- **The pictures are free to use.** Every picture is a public-domain work by an artist who died in 1926 or before, hot-linked
  from Wikimedia Commons at one of its standard widths, the way the Rocks unit shows its photos, so the unit carries no image
  bytes. `ART_SETS` rows hold the Commons hash path and file name (`artPicUrl`); the test rebuilds each hash from the file
  name. **34 pictures in 8 sets** (5, 6, 3, 3, 3, 4, 4, 6). Each address in the unit was fetched from the cloud on 2026-12-24
  and the picture looked at; the same address is used on a card and on paper. Commons turned away many requests from the
  cloud (429), so the width is 500 px where that answered and the row's own `w` (960 or 330) where only that width did, and
  nine planned pictures whose address never answered were left out (Wheatfield with Crows, The Last Supper, The School of
  Athens, Snap the Whip and five more). Adding them later = a row in `ART_SETS` once the address is seen to load. The credit
  ("Public domain · Wikimedia Commons") never names the artist, because a card may be asking for it.
- **ARTDATA** (`ART_WORDS`, `ART_SETS`, `artPicUrl`, `artDraw`, `artWordList`, `artPicList`) is the same text in index.html
  and notebooks.js NB_ARTPATH; the test holds the two together. To add a picture or a word, change both and bump `starterVer`
  so a family that already added the unit gets ＋ Add the new stages / cards.
- **Tags.** `family:"arts"` (the Units tab's Art and music family, UNITFAM) and `gradeStart` for Pre-K, K (stage 1), 3rd–4th
  (stage 9) and 5th–8th (stage 12), read by the setup survey. 1st and 2nd are left off on purpose: the 1st–2nd one-tap button
  (GRADEUNITS) reads those two today and pins its first-day card count, so that list is its own thread's to change.
- Writes: none in the block. Not on the one-tap start buttons or the weekly unit feed (those threads own their lists).

## ART78

(New block, 2026-12-28, the last thing inside ARTPATH.) Adrienne 2026-12-28: 7th–8th grade notebooks done the way 3rd–4th and
5th–6th were ("let's get that rolling"). Piece 17 of the 7th–8th build list: "New stages on the Art Path. 1900s art. Many
pictures from then are not free to use, so the choice of pictures is limited". The check's finding: "Art ends at the 1800s".
Test `test_art78.js`; fixture `test_fixtures/art78_out.js` (`out` and `nb` cut the two blocks by their marks; opted into
`control_chain.js`, "2026-12-28"). `test_art_path.js` reads the tree through the fixture, so it still tests the path as built.

- **Six stages, 16 to 21, in the path's own four decks** (no new deck, no new unit): 16 Modern art: new ways to see (18 Art
  Words) · 17 Famous pictures: a new century (5) · 18 Famous pictures: shape and color set free (6) · 19 Famous pictures: America
  in paint and photographs (6) · 20 Art since 1945 (16 Art Words) · 21 Artists to know: the 1900s (16 Artists cards, no picture).
  84 new cards. **Nothing below stage 16 changes**: the rows are pushed onto ART_WORDS / ART_SETS (ART78DATA, the same text in
  notebooks.js NB_ART78), so every old card keeps its name, back, stage and order number.
- **Free to use, by a rule the test checks.** A picture row carries `free`: `"old"` = the maker died in 1955 or before AND the
  picture was made in 1930 or before (15 pictures); `"usgov"` = made for the United States government (Migrant Mother, The
  Tetons and the Snake River). Each file's page at Wikimedia Commons was read on 2026-12-28 and carries a public-domain tag;
  each address was fetched. `v: "photo"` marks a photograph: its Artists card asks "Who took the photograph …?" (`_artWhoQ` is
  wrapped; the older cards read as they did).
- **Left out because they are not free to use**: every picture by Picasso, Dalí, Kahlo, Rivera, O’Keeffe, Hopper, Lawrence,
  Bearden, Pollock, Rothko, Warhol, Lichtenstein, Calder, Escher, Frank Lloyd Wright and Maya Lin. They are Stage 21's
  question cards with no picture; the notebook page sends the child to look one up. Also left out on purpose: The Kiss (Klimt)
  and The Dream (Rousseau), free to use but not chosen for a family notebook.
- **The record**: `STARTER_UNITS.art_path` is wrapped: the path's own record, then `starterVer` 2 and a longer description. A
  family that has the path gets the stages through ＋ Add the new stages (STARTERUP). **The grade starts are not touched** (7th
  and 8th still start at stage 12); the 7th–8th one-tap start is another block's.
- Writes nothing.

## COLORSPATH

(New block, 2026-12-18.) Andrew's ask 2026-12-18: "I feel like Julian pretty much knows all his colors now. Think we need to move
on to the next things with that … maybe that is what colors make each color. I guess a little bit of color theory type stuff", then
"Yes, please start making the colors a path". Test `test_colors_path.js`; fixture `test_fixtures/colors_path_out.js` (opted into
`control_chain.js`, "2026-12-18").

- **colors_path** — a starter path (🎨 Colors Path, starterVer 1). Until now Colors was one flat list of 11 names (a flash deck +
  the notebook's color of the day) with nothing after it.
- **COLP_STAGES** (after SYLLABLES_END, right above `STARTER_UNITS`): 1 **Color names** (the same 11 names as the built-in Colors list), 2 **Light & dark**
  (light / dark of blue, green, purple, gray), 3 **Mixing** (red + yellow, yellow + blue, red + blue; + white = pink, light blue,
  gray; + black = dark blue, dark green). Stages 1–2 are the **Colors** deck (flash); stage 3 is its own **Color Mixing** deck
  (flip: `["Red + Yellow","Orange"]`, the back saved as the card's definition by the stock enroll). A mixing card only uses
  colors from stages 1–2, and so does its back.
- `COLP_HEX` = the eight Light & dark swatches. The same eight are copied into `MAST_COLOR_MAP` (one `Object.assign` line under it) (so every place the Colors deck draws
  a swatch draws these too) and to notebooks.js `JU_COLOR_HEX` (so the color of the day never prints a gray dot for them).
  `mastPrintCards` keeps its own old map: there a Light & dark card prints its name.
- Drill: `colpMixVis` = the two swatches with a plus (front; never what they make), `colpMixBack` = the color they make as a swatch
  with its name (back). Three hook lines in `buildSlideCard`: the picture, the back, and "tap to see the answer".
- `UA_ATTACH.colors_path = { julian:{stage:3,fill:true,backs:true,newDeckStyle:true} }` — he already has the color-name
  cards, so his plain join is closed and 🔗 Hook up places him. **COLORSMIXFIRST** (Andrew's yes 2026-12-18, after asking what
  the research says: patterns / counting / comparing predict later math, color does not; mixing is best hands-on, and white and
  black bring light and dark along): he starts at **Mixing**, not Light & dark. Writes enrolled + kidStage (3) + the 8 mixing
  names on his list + their 8 backs + the new deck's style (flip, 2 at a time, its How-to). Never a card, never his Colors
  deck. A Color Mixing card the path doesn't have refuses and writes nothing. (The first version, PR #796, placed him at stage 2.)
- Not done: the notebook's Shape & Color box still shows one color of the day (a mixing box is the next slice); no reading of
  color words yet; `STARTER_HOWTO` has no "Colors" entry (a kid's own "say the color name" hint is unchanged).

## MONEYPATH

(New block, 2026-12-18.) Andrew's ask 2026-12-18, after comparing the notebooks with homeschool morning menus: "if today was like
the 5th, then they used pennies to make that. And then because it was 5, they used a nickel. So it taught money by using the date …
you could even do it for how many days are in a year". Test `test_money_path.js`; fixture `test_fixtures/money_path_out.js` (opted
into `control_chain.js`, "2026-12-18m" — it comes out before the Calendar / Animals / Colors fixtures: it sits right under their
blocks and added to the `_learnFlip` line; their three tests take it out first).

- **money_path** — a starter path (🪙 Money Path, starterVer 1). Until now there were no coins anywhere for the younger kids.
- **MON_STAGES** (after ANIMALSPATH_END, right above `STARTER_UNITS`): 1 **Coin names** (the **Coins** deck, flash: Penny, Nickel,
  Dime, Quarter), then the **Money** flip deck (52 cards): 2 **What each coin is worth**, 3 **Trading up**, 4 **Counting coins
  together** (no quarters, up to 31¢), 5 **Quarters & the dollar**, 6 **Dollars & cents**. A Money card is
  `[question, answer, the coins drawn on its front]`; a counting card's question and total are built from its coins (`_monCount`,
  `monCents`), so a total can't drift from its picture. Card names hold no `$` or `.` (they are keys); answers may.
- Drawing: `monCoin(name, px)` — color (copper penny), real relative size (px = a quarter's width), ridged edge on the dime and
  quarter, a simple picture; never a number or a name. `monVis(prompt)` = a card's coins in a row, "" when it has none.
- Drill: three lines — the picture hook in `buildSlideCard` (Coins and Money), `_learnFlip` also true for a Money flip card with a
  back ("tap to see the answer", back shown plain; no "reversed" second pass, as Calendar), and a Coins tile in `_smTileVis`.
- No `UA_ATTACH` row: nobody has coin cards, so every kid joins the plain way and Mom picks the stage.
- Notebook (notebooks.js **NB_MONEYPATH**): `mnWeek` → the weekly **Date in coins** page in the Pre-K / K engine, Lucy's and the
  library notebooks, only for a child with Coins / Money cards. Find the coin (the names being learned) · the date in coins (each
  school day's date as cents, using ONLY the coins whose "How much is a … worth?" card the child has) · the day of the year (once
  a card with "dollar" is in the deck; a money line once a "How do you write …" card is). Answers (fewest coins, worked out by
  `mnFewest`) on the grown-up's page only. `mnCoin` is `monCoin`'s drawing, held equal by the test.
- Not done: no switch on the Notebook tab's Extra pages (the page prints whenever the child has the cards); Ellis's and Lincoln's
  own notebooks don't take the page; no dollar bills drawn; heads-side portraits are not drawn (real coins alongside).

## MONEYCHANGE

💵 Money Path stage 7, **Making change** (Andrew 2026-12-23: "lets add that level to the path", after hearing the path stopped
before making change, "like paying $1 for a 65¢ snack").

- index.html **MONEYCHANGE** (right under MONEYPATH_END): `MON_STAGES.push` of stage 7, 17 more **Money** flip cards in four
  families: Change from a dime (3), from a quarter (4), from a dollar (6), The change in coins (4, fewest coins). `_monChg` builds
  each question and works its back out from the price and what was paid; `monFewest(cents)` gives the fewest coins. The front
  draws the coin you pay with (nothing for a dollar or a "which coins" card). Names hold no `$` or `.`.
- `money_path` is **starterVer 2**: a family that already added the path gets the stage through ＋ Add the new stages (STARTERUP,
  Mom's tap: 17 card writes + the stage). A child moves from stage 6 to 7 the usual way (by itself, or ➡).
- Notebook (notebooks.js **NB_MONEYCHANGE**, right under NB_MONEYPATH): wraps `mnWeek` / `mnBody` / `mnKey`. A child with a
  "What is your change when you pay a …" card gets a **Making change** box at the foot of the Date in coins page: two of the
  week's dates (Tuesday and Thursday first) are prices, paid with the smallest of dime / quarter / dollar the drill has reached
  that is more than the price; a day none covers is left out, and no day → no box. The change is on the grown-up's page only.
- Tests: `test_money_change.js`; fixture `test_fixtures/money_change_out.js` (`out` and `nb`), which `money_path_out.js` calls
  first. Fit measured in the three notebooks (default looks) with every section on; not seen on real paper or a tablet.

## COINPICS

🪙 The coins are pictures of real American coins (Andrew 2026-12-23, on the drawn coins: "can we make the coins look like real
american coins money i think this would be confusing").

- index.html **COINPICS** (under MONEYCHANGE_END): `MON_PICS` = four 180 px WebP pictures (heads side: Lincoln penny, Jefferson
  nickel, Roosevelt dime, 1998 Washington quarter), kept in the code as base64 so a coin shows offline and on paper. `monCoin`
  is re-pointed to an `<svg>` holding the picture and a thin grey rim; same sizes as before (px = a quarter's width). The old
  drawing stays as `monCoinDrawn`. Drill card, tiles and `monVis` are untouched: they call `monCoin`.
- notebooks.js **NB_COINPICS** (under NB_MONEYCHANGE): the same four pictures (`MN_PICS`; test holds them equal). `mnCoin`
  gives `<svg><use href="#mn-pic-Penny"/></svg>`; `mnBody` puts one hidden `<svg class="mn-pics">` of `<symbol>`s at the top of
  the page's own body, only for the coins that page shows, so a page carries each picture once. `MN_HOW` gains the credit line.
- Source and terms: United States Mint coin images (via Wikimedia Commons: US One Cent Obv, Jefferson-Nickel-Unc-Obv, Dime
  Obverse 13, 98 quarter obverse). The Mint's Circulating Coin Design Use Policy says it will not object to use of these four
  designs; it asks for the credit "United States coin images from the United States Mint", which is on the grown-up's page.
- Tests: `test_coin_pics.js`; fixture `test_fixtures/coin_pics_out.js`, which `money_path_out.js` calls first. Not seen on real
  paper or a tablet (an old iPad reading `<use>` + `<symbol>` is the thing to look at).

## MONEYSENSE

💰 Money Path stages 8–15, **money sense** (Andrew 2026-12-24, on the 3rd–4th grade check that found money sense past coins had
no unit at any grade: "send out tons of sessions and get all the things built and done"; the same day: "make sure current
families have credit for what they have done").

- index.html **MONEYSENSE** (right under COINPICS_END): `MON_STAGES.push` of eight stages in the existing **Money** flip deck,
  101 cards: 8 **Needs and wants** (15), 9 **Goods and services** (13), 10 **Earning money** (13), 11 **Spending choices** (14),
  12 **Saving** (11), 13 **Budgets** (11), 14 **Interest** (11), 15 **Borrowing** (13). Checked against the Council for Economic
  Education / Jump$tart National Standards for Personal Financial Education (2021; 4th grade earning, spending, saving, credit;
  8th grade budgets, simple and compound interest, loans, credit cards) and the K–4 economics standards (wants, goods, services).
  Left out on purpose: investing past one card, insurance and risk, taxes past one card (8th grade and up; a later stage).
- Every card's name starts with its stage's words (`MSN_PRE`: "Is it a need or a want: ", "Is it a good or a service: ",
  "Earning: ", "Spending: ", "Saving: ", "Budget: ", "Interest: ", "Borrowing: "). A sorting card's back starts with the answer
  ("A need. Your body must have food."). A number card is built from its numbers and its back is worked out from them (`_msnD`).
  Names hold no `$`, `.` or `%`. No coin is drawn (`monPic` → []).
- **Credit and place:** stages 1–7 and their cards are not touched. `money_path` is **starterVer 3**; a family that has the path
  taps ＋ Add the new stages (STARTERUP): 101 card writes + 8 stage writes, nothing under `kidStage` or `mastery`. A child who
  finishes Making change moves on to stage 8 the usual way (by itself where "by itself" is on, or ➡).
- Notebook (notebooks.js **NB_MONEYSENSE**, right under NB_COINPICS): `msWeek(ctx, kid, week)` → the weekly **Money Sense** page
  for a child with a Money card of stages 8–15, else null. Sort it (the child's own need / want or good / service cards, eight of
  them; the two kinds take turns by week) · Work it out (one ask for each of the newest three of stages 10–15 reached, new
  numbers every week from `msAsk`, never a drill card's own numbers) · Talk about it. With sorting only, a draw box fills the
  page. Answers (`msKey`) on the grown-up's page only; the sort answers are read from the card backs (`ctx.letterSounds`).
  Five notebooks: Pre-K / K engine, Lucy's, the library notebooks (every band), Lincoln's and Ellis's (next to Money & Life
  Skills). Ten hook-up lines + one export line, each marked NB_MONEYSENSE. Tagged "Money sense" (WEEKPAGEDAYS gives it a day).
- `HoweNotebooks.moneySenseStage(ctx)` = the newest of stages 8–15 the child has a card from (0 = none). The Money & Life Skills
  page (enPageMoneyLife, not changed here) is meant to follow it.
- Tests: `test_money_sense.js`; fixture `test_fixtures/money_sense_out.js` (`out` and `nb`), which `money_path_out.js` calls
  first; `test_money_path.js`, `test_money_change.js` and `test_coin_pics.js` take it out at load.
- Not done: no picture cards; the Date in coins page still prints for an older child who has those cards; not seen on real
  paper or a tablet; Burris / DeWalt copies.

## MONEY56

🏦 Money Path stages 16–20, **money for 5th and 6th grade** (Adrienne 2026-12-25: "Build all five pieces", her tap on the card
under the check of the all-grade units for 5th–6th holes; piece 3, money. The check found banks and checking, paychecks and
taxes, investing, insurance and risk, unit price and scams missing or one card deep).

- index.html **MONEY56** (right under MONEYSENSE_END): `MON_STAGES.push` of five stages in the **Money** flip deck, 90 cards:
  16 **Banks and ways to pay** (19), 17 **Paychecks and taxes** (19), 18 **Smart shopping** (11 words), 19 **Investing** (20),
  20 **Risk, insurance and scams** (21). Topics = the areas of the national personal finance standards the path had not reached
  (payment methods and accounts, what changes net income, investing, risk and insurance, keeping private information safe).
  Only the standards' area lists were read (the benchmark PDFs would not open from the cloud). No rate, limit or date that
  changes from year to year is on a card (deposit insurance is "up to a limit").
- Names start with the stage's words (`M56_PRE`, joined into `MSN_PRE`): "Banking: ", "Paycheck: ", "Shopping: ",
  "Investing: ", "Risk: ". Number backs are worked out from the card's own numbers. No `$`, `.` or `%` in a Money card's name.
- **Shared, not copied:** Stage 18's unit price, sales and tip cards are the Ratios, Percents & Negative Numbers Path's own
  (`M56_SHARE`: the money ones of "Unit rates" and "Using a unit rate", all of "The better buy", "Sales", "Tips and tax"; 16
  cards). `_monDecks` is wrapped: the Money Path gets a third deck with that unit's own key, style, names, backs and families,
  read from its stage list when the record is built (`m56Shared`; a tree without that unit gives no third deck). Same deck +
  same name = one card for the child, credit in both units. A child put on Stage 18 starts with two words and two shared cards.
- **Credit and place:** stages 1–15 and their cards are not touched. `money_path` is **starterVer 4**; a family that has the
  path taps ＋ Add the new stages (STARTERUP): 90 card writes + 1 new deck + 5 stage writes, nothing under `kidStage` or `mastery`.
- Notebook (notebooks.js **NB_MONEY56**, right under NB_MONEYSENSE; no hook-up line of its own): adds the five stages to
  `MS_PRE` / `MS_TALK` and wraps `msAsk` (a bank balance, a paycheck, the better buy by unit price, shares bought and sold, a
  year of insurance and a deductible; new numbers every week), `msWeek`, `msBody` and `msKey` (an **In your own words** box:
  three of the child's own word cards of the newest stage, the backs on the grown-up's page only; five words and a second ask
  when only one stage is reached; the newest two asks instead of three when the sorting box is also on the page). A child
  whose newest stage is 15 or lower gets the page exactly as before. Fit measured headless only (five notebooks, 816 × 1056).
- The places that build from the unit list: family (measure) and survey row (Math) are the path's own and unchanged; the page
  tag stays "Money sense" (pages a day and the day menu); grade starts stay in the grade starts table (the 5th–6th grade
  starts block sets 5th = stage 10, 6th = stage 13; the new stages are reached from there); no placement check covers money.
- Tests: `test_money_56.js`; fixture `test_fixtures/money_56_out.js` (`out` and `nb`), which `money_sense_out.js` and
  `ratio_path_out.js` call first; `test_money_sense.js` and `test_ratio_path.js` take it out at load.
- Not done: the Lesson guide line on the library guide still says "needs and wants up to borrowing"; a child on Stage 18 with
  the shared cards also gets the Ratios and percents notebook page (those cards are that page's); not seen on real paper or a
  tablet; Burris / DeWalt copies.

## MONEY78

🎓 Money Path stages 21–24, **money for teens** (Adrienne 2026-12-28, the 7th–8th grade build, piece 16 of its list: careers
and pay, credit scores, comparing loans, contracts. The check found the path already reached most 8th grade standards, with
0 cards on credit scores and 0 on careers).

- index.html **MONEY78** (right under MONEY56_END): `MON_STAGES.push` of four stages in the **Money** flip deck, 92 cards:
  21 **Careers and pay** (25), 22 **Credit and credit scores** (22), 23 **Comparing loans** (23), 24 **Contracts** (22).
  Topics = the 8th grade end of the national personal finance standards (schooling and skills change earnings; why people
  use credit and why rates differ; working out a loan's cost) plus a head start on two 12th grade topics a teen meets early
  (credit reports and scores, what signing a contract means). Only a university's summary page of the standards opened from
  the cloud. No wage, rate, score range, age, law or company name is on a card.
- Names start with the stage's words (`MNY78_PRE`, joined into `MSN_PRE`): "Careers: ", "Credit: ", "Loans: ", "Contracts: ".
  Number backs are worked out from the card's own numbers (21 number cards). No `$`, `.` or `%` in a name.
- **Credit and place:** stages 1–20 and their cards are not touched. `money_path` is **starterVer 5**; a family that has the
  path taps ＋ Add the new stages (STARTERUP): 92 card writes + 4 stage writes, nothing under `kidStage` or `mastery`. In a
  freshly built record the shared Ratios and Percents deck (MONEY56) is numbered 92 higher, since it counts on from the last
  Money card; a family's stored copy is not rewritten.
- Nothing is shared with another unit yet. The 7th–8th Proportions and percents piece (simple interest) and the Civics and
  economics unit were being built at the same time; twin cards, if any, go to the shared credit table (the 7th–8th thread).
- Notebook (notebooks.js **NB_MONEY78**, right under NB_MONEY56; no hook-up line of its own, no new page, no new kind of
  box): adds the four stages to `MS_PRE`, `M5_PRE` (so the In your own words box finds them) and `MS_TALK`, and wraps `msAsk`
  (a week and a year of pay; a credit card bill not paid in full; two loans for the same amount, 12 against 24 months; a
  phone contract ended early). Amounts of a thousand or more print with a comma. A child whose newest stage is 20 or lower
  gets the page exactly as before.
- The places that build from the unit list: family (measure), survey row (Math) and the page tag "Money sense" are the
  path's own and unchanged; the 7th–8th library notebook prints the page like every band. Grade starts are the shared
  piece's (GRADE78): suggested 7th = stage 16, 8th = stage 18. No placement check covers money past coins.
- Tests: `test_money_78.js`; fixture `test_fixtures/money_78_out.js` (`out` and `nb`), which `money_56_out.js` calls first;
  `test_money_56.js` takes it out at load.
- Not done: not seen on real paper or a tablet; the library guide line still says "needs and wants up to borrowing";
  Burris / DeWalt copies.

## CALENDARPATH

(New block, 2026-12-18.) Andrew's rule 2026-12-18: "Everything that he's learning in his notebook should be tied to a unit, and the
unit should be on, and everything should be running, and everything should be intertwined", and "calendar path you can kind of look
at too the difference between Lucy's and Julian's, and then those should be linked up as well to Lucy's notebook". Test
`test_calendar_path.js`; fixture `test_fixtures/calendar_path_out.js` (opted into `control_chain.js`, "2026-12-18b").

- **calendar_path** — a starter path (📅 Calendar Path, starterVer 1). Until now the notebooks' calendar pages (Julian's Days &
  Seasons and This Month, Lucy's Months of the Year and This Month, the daily pages' day / month / season strip) came from no
  unit and had no drill.
- **CALP_STAGES** (after COLORSPATH_END, right above `STARTER_UNITS`), built from `CALP_DAYS` / `CALP_MONTHS` / `CALP_SEASONS`:
  1 **Days of the week** (say them, how many, what comes after), 2 **The four seasons** (say them, what comes after, clues),
  3 **Months of the year** (say them, how many, first / last, what comes after), 4 **What comes before** (days, months),
  5 **Months & seasons** (which season a month is in, the three months of a season, days / weeks in a year, the weekend),
  6 **Days in a month & month numbers**, 7 **Short names** (Mon, Jan; May has none). 115 cards in one **Calendar** flip deck
  (question = the card's name, answer = its definition, saved by the stock enroll). The seasons are the notebooks' own
  (December–February = Winter).
- Drill: one changed line — `_learnFlip` is also true for a Calendar flip card with a back, so the hint says "tap to see the
  answer" and the back shows plain (not in quote marks). Side effect: the Calendar deck has no "reversed" second pass.
- No `UA_ATTACH` row: nobody has calendar cards, so every kid joins the plain way and Mom picks the stage (Julian: stage 1;
  Lucy: wherever she is, the months at stage 3 or the seasons' months at stage 5).
- Notebook (notebooks.js **NB_CALPATH**): `calAsk(ctx, n, write)` = up to n questions from the child's Calendar cards that are
  learning now (else the newest, as review); only the question is ever printed. Pre-K **Days & Seasons** prints two ("ask me, I
  say the answer"); Lucy's **Months of the Year** and the library's **Months of the Year** print three with a line to write on
  (the "Say …" / "Name the three …" cards are left off the writing lines). No Calendar cards → every page exactly as before.
- The This Month pages, the daily strip and a months page for the Pre-K / K look follow the stage since 2026-12-20:
  NOTES_notebook_hub_blocks.md § NB_CALSTAGE. The songs (Andrew's ask, tablet mode) are their own thread.
## CLOCKPATH

(New block, 2026-12-18.) Andrew 2026-12-18, on a clock for the notebooks: "with the clock, yes, I think all of those are a great
idea"; his rule the same day: "Everything that he's learning in his notebook should be tied to a unit, and the unit should be on
… everything should be intertwined". Until now there was no clock anywhere in the app or the notebooks. Test
`test_clock_path.js`; fixture `test_fixtures/clock_path_out.js` (opted into `control_chain.js`, "2026-12-20c", newer than the Money Path's: the two share the answer-card line).

- **clock_path** — a starter path (🕐 Clock Path, starterVer 1). Its registry row is in `STARTER_UNITS` after `blends_path`;
  the block itself sits right after the registry (above GEOPATH_START) and sets `STARTER_HOWTO.Clock` there, so it shares no
  line with the other paths' fixtures.
- **CLKP_STAGES**: 1 **Parts of the clock** (10 question cards: the hands, the numbers, minutes in an hour), 2 **O'clock**
  (1:00–12:00), 3 **Half past** (1:30–12:30), 4 **Quarter hours** (six quarter past, six quarter to), 5 **Five minutes** (16:
  every five-minute mark that is not a quarter), 6 **To the minute** (16), 7 **An hour earlier & later** (12 question cards).
  90 cards in one **Clock** flip deck. A time card's NAME is its time ("3:30"); its back is how it is said (`clkSay`:
  "half past 3", "quarter to 4", "25 minutes to 1"; stage 6 always "M minutes past N"). Every back is under 24 letters, so the
  Pre-K fact strip (FACTMOM) never reads one out.
- Drill, three lines: the big picture is `clkVis(prompt)` (`clkFaceSvg`: numbers 1–12, 60 minute marks, a short dark hour hand
  that moves on with the minutes, a long orange minute hand; a question card shows the time it starts from, a clock-parts card
  a clock at 3 o'clock); the name line prints `clkAsk(prompt)` ("What time is it?") in place of a time card's name, because the
  name is the answer; `_learnFlip` is also true for a Clock flip card, so the hint says "tap to see the answer" and the back
  shows plain. The back shows the time in digits (the name) and how it is said.
- Known limit: anywhere else that lists a card by its name (Mom's lists, the Units page, the after-drill games, print sheets)
  shows a time card as "3:30" with no clock face.
- No `UA_ATTACH` row: nobody has clock cards, so every kid joins the plain way and Mom picks the stage.
- Notebook (notebooks.js **NB_CLOCKPATH**): `clkWeek(ctx, wn)` = this week's clocks from the child's Clock time cards — up to
  six to READ (the ones being learned first; the face and a line to write on) and up to six blank clocks to DRAW hands on (the
  time printed under each). No time is on both; the learned cards take turns by week number. One **Telling time** page a week:
  last in the Pre-K / K notebook, after Number thinking in Lucy's, before End of week in the 📚 library notebooks (whose parent
  guide lists the times to read). No Clock time cards (or only clock-parts cards) → no page, every notebook exactly as before.
- Not done: Ellis's and Lincoln's own notebooks have no Telling time page; no answers page for Pre-K / Lucy; clock-parts and
  hour earlier / later cards are drill-only; no digital-clock or elapsed-time stages.
## STORYWORDS

(New block, 2026-12-23.) Andrew 2026-12-23, "go on all", to the 1st–2nd grade build list ("Build four new units: Bigger Adding
and Subtracting, Measure and Graphs, Science starters, and Story Words"); his rule 2026-12-18: everything a kid learns in the
notebook comes from a unit that is on and feeds the drill. Until now the notebooks' 📖 Read and answer pages had no unit behind
them. Test `test_story_words.js`; fixture `test_fixtures/story_words_out.js` (`out` for index.html, `nb` for notebooks.js; opted
into `control_chain.js`, "2026-12-24"; `la_first_out.js`, `measure_path_out.js`, `addsub_path_out.js` and `money_path_out.js` (nb) run it first).

- **story_words_path** — a starter path (📖 Story Words Path, starterVer 1), for 1st–2nd grade. Its registry row is in
  `STARTER_UNITS` after `sight_words_path`; the block sits right after the registry (above CLOCKPATH_START) and sets
  `STARTER_HOWTO["Story Words"]` there.
- **STW_STAGES**: 1 **Characters**, 2 **Setting** (where, then when), 3 **Real or made up** (with the big words fiction and
  nonfiction), 4 **Main idea**. One "Story Words" flip deck, 47 cards: in each stage a few word cards ("What is a character?")
  first, then story cards.
- **STW_TEXTS**: ten three-sentence texts written for this unit — six made-up stories (each with something that could not
  really happen, so "made up" is clear from the words) and four with true facts. A story card's name is its question with the
  text's title in “ ” ("Who is the main character in “Pip Digs”?"); `stwText(name)` finds the text by that title and
  `stwVis(name)` draws it on the card's front (picture, title, words — never an answer). A word card shows an open book.
- Drill: two lines outside the block — the big picture (`stwVis`) and the answer-card line (`_learnFlip`, shared with Calendar,
  Money and Clock), so the hint says "tap to see the answer" and the back shows plain.
- Notebook (notebooks.js **NB_STORYWORDS**): `swWeek(ctx, wn, read)` = this week's **Story words** page from the child's Story
  Words cards. It asks only about the story words the drill has reached (a later stage brings the earlier ones along): one of
  the unit's texts the child has a card for (one being learned first, the learned ones in turn by week; two texts in a week
  with no Read and answer), then the same asks about that week's Read and answer passages by their kind (story: who, real or
  made up, mostly about · facts / howto: real or made up, mostly about · poem / letter: mostly about), then a draw box. Answers
  on the grown-up's page (a passage's real-or-made-up from its kind; the rest "look back together"). In Lucy's notebook (after
  Date in coins, before the paper dolls) and the 📚 library notebooks (before End of week). `SW_TEXTS` is `STW_TEXTS` again; the
  test holds them equal. No Story Words cards → null, every notebook exactly as before.
- Not done: the Pre-K / K notebook, Ellis's, Lincoln's and the starter (generic) notebook have no Story words page; Read and
  answer itself still prints from the Ladders card whether or not this unit is on; no beginning / middle / end or problem /
  solution stage; Burris and DeWalt not synced.

## STORYTIME

(New block, 2026-12-23.) Andrew 2026-12-23, on the new units: "should any of these have a prek and kindergarden level", then, to
the plan of easier first stages of the same units with their own notebook pages: "and coordinating notebook pages go". The Pre-K/K
level of the Story Words Path. Test `test_story_time.js`; fixture `test_fixtures/story_time_out.js` (`out` for index.html, `nb`
for notebooks.js; opted into `control_chain.js`, "2026-12-24t"; `story_words_out.js` runs it first, and `test_story_words.js`
checks the tree with it taken out).

- **Where**: index.html `STORYTIME`, right after `STORYWORDS_END` (above CLOCKPATH_START). It edits no other line: it wraps the
  `story_words_path` registry row and `stwText`.
- **Stages below 1**: −4 **Who is in the story**, −3 **Where it happens**, −2 **First, next, last**, −1 **Could it really
  happen? (K)**. Never 0 (a few readers take 0 for "no stage"). Every move in Units goes by stage number, so ➡ (and "by itself")
  walks −4 → −1 → Stage 1 · Characters with no code of its own, and a kid on Stage 1–4 keeps the stage and every card. Science
  Starters and First Vocabulary number their Pre-K/K stages the same way.
- **STK_TEXTS**: six own read-aloud stories of three sentences (three that could happen, three pretend). 36 cards in the same
  "Story Words" flip deck, ordered after the 47 that were there: per story one who, one where, three what-happens (a family for
  each story), one could-it-really-happen. A card's name holds the title in “ ”, so `stwVis` draws the story on the front.
  No card name matches notebooks.js `SW_RE`, so the 1st–2nd Story words page never counts them.
- **A family's copy** gets them by ＋ Add the new stages (starterVer 1 → 2): 41 record writes, no kid write.
- **Notebook**: notebooks.js `NB_STORYTIME` (right after `NB_STORYWORDS_END`), the Pre-K / K engine's weekly **Story time** page
  (`stkWeek` / `stkPage`, answers `stkAnswers` last in the guide); two hook-up lines that name `stkw`. Only from the child's
  cards of these stages; only the asks the drill has reached.
- **Left alone on purpose**: the lines that print "Stage N" (they show "Stage -4"), and the Start form's default (the lowest
  stage, so now a Pre-K/K one for every new kid). One shared follow-up with the other two units is planned for both.
- Writes: none.



## READSKILLS

(New block, 2026-12-24.) Andrew 2026-12-24, on the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done"; the list's piece 8 = reading skills past main idea, as stages 5 and up of the Story Words Path, the notebook
page following) and, the same day, on overlaps: "make sure current families have credit for what they have done". His rule
2026-12-18: everything a kid learns in the notebook comes from a unit that is on and feeds the drill. Test
`test_read_skills.js`; fixture `test_fixtures/read_skills_out.js` (`out` for index.html, `nb` for notebooks.js; opted into
`control_chain.js`, "2026-12-25r"; `story_time_out.js` runs it first, and `test_story_time.js` checks the tree with it taken out).

- **Where**: index.html `READSKILLS`, right after `STORYTIME_END` (above CLOCKPATH_START). It edits no other line: it wraps the
  `story_words_path` registry row (starterVer 2 → 3), `stwText` (finds these texts by title) and `stwVis` (their words are set
  at 18px, not 22px: they are twice as long).
- **RSK_STAGES**: 5 Problem and solution · 6 Character traits · 7 Cause and effect · 8 Lesson and theme · 9 Point of view ·
  10 Fact or opinion · 11 Key details and summary · 12 Nonfiction parts · 13 Clues and inferences. 139 cards in the same
  "Story Words" deck, ordered after the 83 that were there (order 84 …). Word cards first in each stage, then text cards.
- **Credit**: nothing that was there moves — same unit id, same deck, stage numbers go on from 5, every old card keeps its name
  and order. A family's copy gets the stages by ＋ Add the new stages (149 record writes, no kid's list written).
- **RSK_TEXTS**: ten texts of five or six sentences (45–70 words). Six stories — three first person (I, me), three third person
  (one is the fable of the crow and the pitcher, retold) — and four with true facts, each with ONE opinion sentence in it.
  A text card's name is its question with the title in “ ” (`RSK_ASK`), its back from `RSK_BACK`. No quote marks or
  apostrophes anywhere in a text (card names are keys). Stage 10 also has twelve "Fact or opinion: …" sentence cards; Stage 12
  is word cards only (heading, caption, glossary, index, table of contents …).
- **No overlap**: no other starter unit had a card on any of these (checked 2026-12-24; the test checks names again). Similes,
  metaphors, idioms, synonyms and antonyms are NOT here: the vocabulary unit's "Word Skills" deck has them.
- **Notebook** (notebooks.js `NB_READSKILLS`, right after `NB_STORYTIME_END`; names start `rdk` / `RDK_` because `rs` / `RS_` is
  the reasoning ladder's): wraps `swWeek`, `swBody`, `swKey` and edits no other line. A child with ONE card of Stages 5–13 gets
  the same Story words page (same place, same header) drawn from here: "My reading words", one of the ten texts the child has a
  card for (two in a week with no Read and answer: a story and true facts) with up to three asks — the newest skills, one place
  taking turns among the older ones — then the same skills about that week's Read and answer passages by kind, then a small
  made-up book page with four numbered parts to name (Nonfiction parts reached; every week while it is the newest stage, every
  other week after) or a box about the child's own book. `rdkTrim` cuts a list of asks to the lines there is room for (measured
  in Chrome: fits at every stage over ten weeks, with and without Read and answer). A card's kind comes from its name
  (`rdkKindOf`): the why / clue questions by exact name, the rest by their reading word. No card of these stages → the page
  NB_STORYWORDS makes, byte for byte.
- Not done: Ellis's, Lincoln's and the Pre-K/K notebooks have no Story words page; not in the one-tap grade start or the
  weekly feed (a 3rd grader starts at Stage 5 by the Start form); compare and contrast, text structure and poem / play parts
  beyond three word cards; Burris and DeWalt not synced; not seen on a real device or printed.

## READ56

(New block, 2026-12-25.) Adrienne 2026-12-25, the go for the 5th–6th grade build: "so what we did for each age group to close
th egaps please do for 5th 6th and then after you do research if u find holes of things and then they have lower levels that
should have been learned and isnt covered then add those to the units and make sure all is hooked up to the lower subjects
that would be applicable" (the build list's piece 9 = reading skills for 5th–6th as more stages of the Story Words Path, the
notebook page following, in the 5th–6th library notebook and the 6th-grade notebook). Rules that shape it: 2026-12-18
(everything in the notebook comes from a unit that is on and feeds the drill) and 2026-12-24 ("make sure current families
have credit for what they have done"). Test `test_read56.js`; fixture `test_fixtures/read56_out.js` (`out` for index.html,
`nb` for notebooks.js; opted into `control_chain.js`, "2026-12-26x"; `read_skills_out.js` runs it first, and
`test_read_skills.js` / `test_story_time.js` / `test_story_words.js` check the tree with it taken out).

- **Research** (opened 2026-12-25): the Common Core reading standards for literature and informational text, grades 4, 5
  and 6 (Kansas grade 5 and Iowa grade 6 pages, DePaul's grade 4 list). 5th–6th asks for: the parts of a plot and how a
  character changes (RL.5.2, 6.3), theme and central idea with an objective summary (RL/RI.5.2, 6.2), comparing characters,
  texts and accounts (RL.5.3, RI.5.6, 6.9), how a text is built (RI.5.5, RL.5.5), purpose with claims, reasons and evidence
  (RI.5.8, 6.6, 6.8), word choice, mood and tone (RL.6.4), and first-hand against second-hand accounts (RI.4.6, 5.6).
  The two LOWER holes it leans on, in no unit before: the words for poems and plays (RL.4.5: verse, rhythm, meter, cast,
  dialogue, stage directions) and the kinds of stories (RL.4.9, 5.9: myth, legend, tall tale, biography …).
- **Where**: index.html `READ56`, right after `READSKILLS_END` (above CLOCKPATH_START). It edits no other line: it wraps
  the `story_words_path` registry row (starterVer 3 → 4), `stwText` (finds these texts by title) and `stwVis` (draws
  them itself: 15.5px, a poem in its lines, a play in its speeches, the two accounts each under who wrote it).
- **R56_STAGES**: 14 Poem and play words (3rd–4th) · 15 Kinds of stories (3rd–4th) · 16 Parts of a plot · 17 Theme and
  central idea · 18 Compare and contrast · 19 How a text is built · 20 Purpose, claims and evidence · 21 Mood and tone ·
  22 First-hand and second-hand sources. 206 cards in the same "Story Words" deck, order 223 on (32, 36, 22, 14, 11, 19, 28,
  23, 21). The lower stages come right after Stage 13 because nothing that exists may be renumbered; a 5th grader who
  knows them is started at 16.
- **R56_TEXTS**: ten own texts of about a hundred words: two stories, a poem (`st` = stanzas), a scene of a play (`ls` =
  lines), three with true facts (compare and contrast, sequence, cause and effect), two that argue (each with its claim and
  ONE claim with nothing behind it), and one event told twice (`parts`; the town is invented). No apostrophes or quote
  marks in a text; no period in a title or question (card names are keys).
- **Sharing**: Lincoln's seven decks were read first: no reading card, so nothing to keep by name. No other starter unit has
  any of these card names. Figures of speech stay with the vocabulary unit's Word Skills deck; "imagery" is here (mood).
- **Unit family / path**: the unit is already in the Stories family (UNITFAM's own list). No `flowAfter` was put on the
  record: it is not a new unit, and a step would start the whole path by itself for children who are not on it.
  A child moves 13 → 14 by the stage moves that exist. Grade starts for 5th–6th are the shared thread's rows (suggested:
  5th grade Stage 16, 6th grade Stage 19; a child with no poem or story-kind words, Stage 14).
- **Notebook**: notebooks.js `NB_READ56` right after `NB_READSKILLS_END`, names `r56` / `R56_`. It wraps `swWeek`,
  `swBody`, `swKey`: a child with one card of Stages 14–22 gets the same Story words page (same place, same tag
  "Story words", day "week") drawn with these skills. One text, plus this week's Read and answer passages or a second text
  of the other sort; a last box (plot mountain, stories or sources to sort from cards the child holds, or a book box). The
  lines for asks are worked out from pixel estimates (`R56_PAGE`), measured in Chrome for the library, Lucy's and the
  6th-grade page at every stage. Every fourth week a child who also holds Stage 5–13 cards gets the 3rd–4th page (review).
  The 6th-grade notebook (generateLincoln) had no Story words page: two marked lines add `r56ThemePage` after the Spelling
  page and `r56ThemeParent` to the Companion, only when the child has Story Words cards. Ellis's notebook still has none.
- **Writes**: none. A family's copy gets the stages by ＋ Add the new stages (216 record writes, no kid write).


## READ78

(New block, 2026-12-28.) Adrienne 2026-12-28, the go for the 7th–8th grade build: the same steps as 3rd–4th and 5th–6th,
lower-level gaps included, "let's get that rolling" (the build list's piece 8 = reading skills for 7th–8th as more stages of
the Story Words Path, the notebook page following). Rules that shape it: 2026-12-18 (everything in the notebook comes from a
unit that is on and feeds the drill) and 2026-12-24 ("make sure current families have credit for what they have done").
Test `test_read78.js`; fixture `test_fixtures/read78_out.js` (`out` for index.html, `nb` for notebooks.js; opted into
`control_chain.js`, "2026-12-28r"; `read56_out.js` runs it first, and `test_read56.js` checks the tree with it taken out).

- **Basis**: the Common Core reading standards for grades 7 and 8 (literature 6 dramatic irony through point of view, 7 a
  text against its film, 9 new stories drawing on old ones; informational text 6 answering the other side, 8 sound reasoning
  and relevant, sufficient evidence, 9 two texts that disagree on fact or interpretation). Written from memory of the
  standards on 2026-12-28; they were not reopened.
- **Stages** (after Stage 22, same unit, same "Story Words" deck, 162 cards ordered after the 428 the deck had):
  23 Foreshadowing, flashback and suspense · 24 Irony · 25 Symbols and allusions · 26 Arguments and counterclaims ·
  27 Weak reasoning · 28 Book against film. No lower stage was needed: the check found foreshadowing and flashback at
  Stage 16 (kept there) and nothing missing below.
- **Texts**: nine own texts (`R78_TEXTS`), 150 to 180 words (the poem sixteen lines): two stories, a play scene, a poem, an
  argument, two letters that disagree, a speech and a letter with weak reasoning, one scene as novel and as film notes. Each
  text belongs to ONE skill (`sk`), and every word on it that has a question in `R78_ASK` is a card. No quote marks or
  apostrophes in a text (card names hold the titles). Three real studies are mentioned, looked up 2026-12-28:
  Seattle high schools' later start (Dunster and others, Science Advances 2018: about 34 minutes more sleep, grades in a
  science class up), Fairfax County, Virginia (Journal of Clinical Sleep Medicine 2020: lower crash rate among 16 to 18
  year old drivers after the later start), and phone bans in English schools (Beland and Murphy, LSE 2015: test scores up,
  most for low-achieving students). The texts say no more than that. Her read of the texts is still owed.
- **Record**: `starterVer` 4 → 5; a family's copy gets the stages by ＋ Add the new stages (169 record writes, no kid write).
- **Drill card**: `stwText` and `stwVis` are wrapped once more; these texts draw at 14.5px in a 600px card.
- **Notebook** (`NB_READ78`, right after `NB_READ56_END`): wraps `swWeek`, `swBody`, `swKey`. One card of Stages 23–28 and
  the Story words page shows one longer text with its own asks (`R78_PQ`, by the same words the cards go by), then this
  week's Read and answer passages (one ask each), then a last box: lines to sort the child has cards for, a book and its
  film, an argument met this week, or a book being read. Every third week it looks back to the page the earlier cards make.
  The page budget (`R78_H`, `r78Week` room) was measured in Chrome on 660 pages (7th–8th library, 1st-grade and 6th-grade
  notebooks); a text that changes length needs that measured again.
- **Left for others**: grade starts (suggested 7th = Stage 23, 8th = Stage 26) belong to the shared 7th–8th thread; the
  missed-card block (MISSBACK) does not yet know these skills by name; the older-kid look (PR 1123) was not touched. New
  parts on the page for that look: `.r78-b` (page body), `.r78-sort`, `.r78-film`, `.r78-argue`, `.r78-book` (last boxes).

## STAGEFRONT

(New block, 2026-12-23.) The follow-up to the Pre-K/K stages of the Story Words Path (STORYTIME), Science Starters and First
Vocabulary, which number their read-aloud stages with minus numbers so a child on Stage 1 or later keeps their place. Test
`test_stage_front.js`; fixture `test_fixtures/stage_front_out.js` (opted into `control_chain.js`, "2026-12-25";
`stage_auto_out.js` runs it first).

- **Where**: index.html, one block right after `STARTER_UNITS_END`. It edits no other line: it wraps `_unitStageRowsHtml`,
  `_starterUnitsHtml`, `utsKidHTML`, `suHtml`, `unitStageFormOpen`, `saCan` and `saRowHtml`.
- **Names** (`sfWords`): "Stage -4 · label" reads "Early stage · label"; the Start form's list and the Add card show an early
  stage's label alone; "➡ Start: label". A text with no minus stage is returned as it is. Saved stage numbers do not change.
- **Start form** (`sfStartStage`): opens on the lowest early stage only for a child whose grade (`nbLevelGrade`) is Pre-K or K;
  any other child, or one with no grade, opens on the first stage numbered 1 or more.
- **By itself** (`sfHolds`): a child on the LAST early stage is not moved on by `saAfterDrill` (saCan is false there), Mom's
  Day says ready and waiting for ➡, and the row says the next stage has cards to read. Between early stages and from Stage 1
  on, nothing changes. Mom's own ➡ is untouched.
- **Early = a minus number.** 0 is not early: NC Envirothon has a Stage 0 of its own and is not touched.
- **Left**: the "stage -3 started" toast of a by-itself move between early stages, the ＋ Add the new stages plan lines inside
  the write list, and the custom-path (ROUTEBUILD) texts still print the number.
- Writes: none of its own.

## ADDSUBPATH

(New block, 2026-12-22.) Andrew 2026-12-22, on the 1st–2nd grade readiness list: "go on all" — item 5, the first of four new
units, Bigger Adding and Subtracting (two-digit numbers with and without regrouping, plus word problems); his rule 2026-12-18:
everything a kid learns in the notebook comes from a unit that is on and feeds the drill. Until now the math went from the + −
facts to 18 straight to × ÷. Test `test_addsub_path.js`; fixture `test_fixtures/addsub_path_out.js` (opted into
`control_chain.js`, "2026-12-22a", newer than the Clock Path's: the two share the answer-card line, so the Calendar, Colors,
Animals, Money and Clock tests take this one out first).

- **addsub_path** — a starter path (➕ Bigger Adding & Subtracting Path, starterVer 1). Its registry row is in `STARTER_UNITS`
  after `clock_path`; the block sits right after CLOCKPATH_END (above GEOPATH_START) and sets its two How-tos there.
- **ASP_STAGES**: 1 **Adding & taking away tens** (16), 2 **Tens and ones** (24: a one-digit number or tens to a two-digit
  number, no trading), 3 **Two-digit numbers, no trading** (16), 4 **Adding with a new ten** (18), 5 **Taking away with a
  trade** (18) — 92 cards in the **Add and Subtract** flip deck, each NAMED by its problem ("34 + 25", "52 − 27" with a real
  minus sign), its back the answer — then 6 **Word problems** (16: in all, left, how many more, missing part) and 7 **Two-step
  word problems** (6) in the **Word Problems** flip deck (the story and its question on the front, "39 stickers" on the back).
  Sums stay within 100. Every back is worked out by `aspAns` from the card's own numbers. No card name has a period (legal
  keys), so a story is one sentence with a colon before its question.
- Drill, one line: `_learnFlip` is also true for an Add and Subtract or Word Problems flip card, so the hint says "tap to see
  the answer" and the back shows plain. No picture on the card.
- No `UA_ATTACH` row: every kid joins the plain way and Mom picks the stage (a 2nd grader who adds tens can join at 2 or 3).
- Notebook (notebooks.js **NB_ADDSUB**, functions `ads…` — `as…` belongs to the Animal Study page): `adsWeek(ctx, wn)` reads
  the child's cards. Box 1: up to six of the child's own cards written the tall way (learning ones first, learned ones take
  turns by week). Box 2: new problems of the same KINDS as the cards held (`adsKind`: tens / ones / tens to a number /
  two-digit, with or without a trade; the four hardest kinds held take turns; six, or twelve when there are no word problems
  yet), seeded by week and name, never a card the child has. Box 3: up to two of the child's word-problem cards with a number
  sentence line. No answers on the child's page. One **Adding and Subtracting** page a week: before the paper dolls in Lucy's
  (answers on a Companion page), before End of week in the 📚 library notebooks (answers in the parent guide's line; a word
  problem's answer is read from the kid's card backs, `ctx.letterSounds`). No such cards → no page, every notebook as before.
- Not done: the Pre-K / K notebook and Ellis's and Lincoln's own notebooks have no page; no three-digit numbers; no blocks or
  number-line picture on the drill card; the Burris / DeWalt copies.
## BIGNUMS

(New block, 2026-12-24.) Andrew 2026-12-24, on the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done" — piece 3, Big Numbers) and the same day "we actually need to merge these overlaps and make sure current
families have credit for what they have done". It is NOT a new unit: it is stages 8 to 18 of the ➕ Bigger Adding &
Subtracting Path. Test `test_big_numbers.js`; fixture `test_fixtures/big_numbers_out.js` (`out` for index.html, `nb` for
notebooks.js; opted into `control_chain.js`, "2026-12-24"). `addsub_path_out.js` calls it first, because the block sits INSIDE
the ADDSUBPATH block (just above `// ADDSUBPATH_END`), and `test_addsub_path.js` takes it out of both files first.

- **No shared line changed in index.html.** The block keeps the path's own record function (`_bigBase`) and puts `bigRecord`
  over `STARTER_UNITS.addsub_path`: the seven stages and their 114 cards come out of the old function untouched (same stage,
  order, back), and the new cards are numbered after them. starterVer 1 → 2, so a family's copy gets the stages through ＋ Add
  the new stages (STARTERUP), by Mom's tap; no child's list or place is written by that.
- **Three decks.** "Add and Subtract" and "Word Problems" (the path's own) get more cards. "Place Value" is the SAME deck as
  the 🔢 Numbers to 1,000 pack (MFP_PV1000): stage 8 lists the pack's eight Hundreds cards by their own names and backs (the
  test holds the two lists equal), so a child with the pack already holds them. The deck's clause was already on the
  answer-card line (`_learnFlip`), so that line is not touched.
- **BIG_STAGES**: 8 Numbers to 1,000 (20: the pack's Hundreds, 100 more / less, bigger or smaller) · 9 Hundreds, and tens past
  100 (36) · 10 Three-digit numbers, no trading (16) · 11 Three-digit numbers with trading (30: one trade, two, across a zero)
  · 12 Rounding to the nearest 10 and 100 (15) · 13 Estimating (10) · 14 Thousands (31) · 15 Four-digit adding and subtracting
  (12) · 16 Place value to a million (32) · 17 Adding and subtracting big numbers (10) · 18 Word problems with big numbers (12).
- **Every back is worked out** from the card's own numbers: `bigAns` (a sum, left to right), `bigPv` (a Place Value card from
  its spec: more / less, cmp, rnd, val, exp, parts, words, or raw), `bigRound` (a half goes up), `bigExp`, `bigWords`. Numbers
  of four digits and more are written with commas. No card name has a period.
- **Notebook**: notebooks.js NB_BIGNUMS (inside NB_ADDSUB, just above its end) — the weekly Big numbers page in Lucy's and the
  📚 library notebooks, right after Adding & Subtracting. `adsParse` got one line: a sum past 100 belongs to the new page.
- **Not done**: Ellis's and Lincoln's own notebooks, the Pre-K / K notebook; a picture on the drill card; the one-tap start and
  the weekly feed for 3rd–4th grade (another thread); the Burris and DeWalt copies. Three backs in the Place Value deck are
  shared by two cards each (40, 90, 900).

## MULDIVPATH

(New block, 2026-12-24.) Andrew 2026-12-24, on the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done"): piece 1, the Multiplying and Dividing Path, with the 2nd grade equal groups and arrays stage in front; his rule
2026-12-18: everything a kid learns in the notebook comes from a unit that is on and feeds the drill. Until now the app had the
× ÷ facts (Math Fluency stage 7) and nothing about what they mean, nothing past the facts, and no × ÷ word problem. Test
`test_muldiv_path.js`; fixture `test_fixtures/muldiv_path_out.js` (opted into `control_chain.js`, "2026-12-24z";
`story_words_out.js` runs it first, so every older path's fixture and test takes it out by itself).

- **muldiv_path** — a starter path (✖️ Multiplying & Dividing Path, starterVer 1). Its registry row is in `STARTER_UNITS` in
  front of `measure_path`; the block sits right after ADDSUBPATH_END and sets the two How-tos there.
- **MDP_STAGES**, 188 cards in two flip decks. **Multiply and Divide** (158): 1 Equal groups & arrays (24: pictures of groups
  and rows to count, adding the same number; 2nd grade, products to 25), 2 What × means (18), 3 What ÷ means (20: reading ÷,
  missing numbers, fact families), 4 Tens and hundreds (26), 5 Two-digit times one-digit (18, no trading first), 6 Bigger
  multiplying (18: three- and four-digit times one-digit, two-digit times two-digit), 7 Dividing with leftovers (12), 8 Long
  division (22). **Multiply and Divide Stories** (30): 9 Word problems (equal groups, rows, sharing, how many groups),
  10 Bigger word problems (times as many, what to do with the leftover, two steps).
- No fact card (6 × 7, 42 ÷ 6) is in the path: the facts stay in the "Math Facts" deck, so nothing is taught twice. The stories
  have their own deck (not the adding path's "Word Problems") because that deck's page and How-to are about adding.
- **MDPCORE** (`mdpSolve`, `mdpCardName`, `mdpTimesKind`, `mdpDivKind`, the two pictures) — the same text in index.html and
  notebooks.js (the test holds them together). A card's name is written by `mdpCardName` from its numbers and read back by
  `mdpSolve`, which gives its kind and its back; a story's back is `mdpStoryAns` (its number sentence through `mdpCalc`, or a
  division with a leftover rule: up / down / left). No back is typed in. No name has a "." (a database key).
- Drill, two lines: the big picture of an equal-groups or rows card is `mdpVis(prompt)` (no numeral in it); `_learnFlip` is also
  true for the two decks ("tap to see the answer", the back shown plain).
- No `UA_ATTACH` row and no `gradeStart`: every kid joins the plain way and a grown-up picks the stage (1 for a 2nd grader, 2 for
  a 3rd grader, 4 or 5 for a 4th grader who knows the facts). One-tap start and the weekly feed for 3rd–4th are another piece.
- Notebook (notebooks.js **NB_MULDIV**): `mdpWeek(ctx, wn)` → up to six of the child's own cards (learning first), six new
  problems of the three hardest KINDS held (`mdpMake`, kept only when `mdpSolve` reads the kind back), up to two of the child's
  stories. Layout by kind (`mdpShape`): a picture with blanks, a line with a blank, a tall × problem, a long-division bracket.
  One **Multiplying and dividing** page a week (nbTag "week", so it joins the Extra pages day menu by itself): Lucy's notebook
  (answers on a Companion page), Ellis's (after Spelling; answers on a grown-up page) and the 📚 library notebooks, every band
  (answers in the parent guide line). No such cards → no page, every notebook exactly as before.
- Not built: the Pre-K / K and Lincoln's notebooks; factors, multiples and prime numbers; area as rows and columns; one-tap
  start / weekly feed; the Burris and DeWalt copies.

## MULDIVUP

(New block, 2026-12-25.) Adrienne 2026-12-25, the go for the 5th–6th grade build ("so what we did for each age group to close
th egaps please do for 5th 6th and then after you do research if u find holes of things and then they have lower levels that
should have been learned and isnt covered then add those to the units and make sure all is hooked up to the lower subjects that
would be applicable"): piece 1 of that build list, Bigger multiplying and dividing. It is NOT a new unit: it is stages 11 to 17
of the ✖️ Multiplying & Dividing Path. Test `test_muldiv_up.js`; fixture `test_fixtures/muldiv_up_out.js` (`out` for index.html,
`nb` for notebooks.js; opted into `control_chain.js`, "2026-12-25b"). `muldiv_path_out.js` calls it first, because the block sits
INSIDE the MULDIVPATH block (just above `// MULDIVPATH_END`), and `test_muldiv_path.js` takes it out of both files first.

- **No shared line changed in index.html.** The block keeps the path's own record function (`_mduBase`) and puts `mduRecord`
  over `STARTER_UNITS.muldiv_path`: the ten stages and their 188 cards come out of the old function untouched (same stage, order,
  back), and the new cards are numbered after them. starterVer 1 → 2, so a family's copy gets the stages through ＋ Add the new
  stages (STARTERUP), by Mom's tap; no child's list or place is written by that.
- **MDU_STAGES**, 192 cards: 11 Factors and multiples (40; 4th grade, the lower level the report found in no unit) · 12 Prime
  and composite (36: 10 of its own and Math Fluency stage 8's 26 "Prime? 7" cards) · 13 Multiplying by two digits (26: times
  10, 100 and 1,000, more two-digit times two-digit, three- and four-digit times two-digit) · 14 Dividing by a two-digit number
  (36: by tens and hundreds, two-, three- and four-digit numbers by a two-digit number, with a leftover) · 15 Greatest common
  factor (19) · 16 Least common multiple (19) · 17 Word problems with bigger numbers (16 stories).
- **Three decks.** "Multiply and Divide" and "Multiply and Divide Stories" (the path's own) get more cards. "Math Facts" is
  the SAME deck as the Math Fluency Path: stage 12 lists that path's "Prime or not?" family by its own names and backs (read
  from `_mfpCards()`, never typed again), so a child who has those cards already holds them here and credit runs both ways.
  No card is in two decks, so no SAME_CARDS row is needed. Lincoln's built-in decks have no card on these topics.
- **MDUCORE** (`mduSolve`, `mduName`, `mduTimesKind`, `mduDivKind`, the factor helpers, `MDU_WORDS`) is the same text in
  index.html and notebooks.js (the test holds them together). It reads only what `mdpSolve` does not: a card is tried with
  `mdpSolve` first. Every back is worked out from the card's numbers, except the six word cards (`MDU_WORDS`, "What is a
  factor?" …). A story's back is `mduStoryAns` (the path's own rules, plus "gcf" and "lcm" for a story about a common factor
  or multiple). Numbers of four digits and more are written with commas. No card name has a period.
- **flowAfter** on the record: `{unit:"math_fluency",stage:6,level:"done"}` — the path's place in the numbers family for
  UNITFLOW (🧭 Unit paths, on unless Mom turns it off): stage 1, equal groups, starts by itself once the + and − facts are
  done. A child placed past that stage is left alone, as UNITFLOW always does. No `gradeStart` here: the 5th–6th rows belong
  to the "Get 5th–6th grade notebooks ready" thread (GRADESTARTS).
- **Notebook** (notebooks.js **NB_MULDIVUP**, inside NB_MULDIV just above its end): four wraps teach the Multiplying & Dividing
  page the bigger problems (`mdpSolve`, `mdpMake`, `mdpProb`, and eight kinds pushed onto `MDP_RANK`: p10, m32, m42, dT, d22,
  d32, d42, dR2). A new weekly **Factors and multiples** page (`mduFmWeek`; nbTag "week", name "Factors and multiples"): factor
  pairs, multiples to count on and circle, prime numbers to circle, a product of primes, greatest common factor, least common
  multiple — only the parts the child's cards have reached, the child's own numbers first. It is in the 📚 library notebooks
  (every band, right after Multiplying & Dividing; answers in the parent guide), Ellis's and Lincoln's. Lincoln's notebook
  also gets the Multiplying & Dividing page, which it did not have (both after My timeline; answers in his Teaching Companion).
- **Not done**: Lucy's and the Pre-K / K notebooks; a picture on the drill card (a factor rainbow); the 5th–6th grade starts,
  the weekly feed, the pages-a-day table and Today's math for 5th–6th (the shared thread; the decks are the three above, the
  page names "Multiplying and dividing" and "Factors and multiples"); divisibility rules; the Burris and DeWalt copies.

## MEASUREPATH

(New block, 2026-12-22.) Andrew 2026-12-22, on the list of what a new 1st–2nd grade family is missing ("Build four new units:
Bigger Adding and Subtracting, Measure and Graphs, Science starters, and Story Words"): "go on all"; his rule 2026-12-18:
everything a kid learns in the notebook comes from a unit that is on and feeds the drill. Until now the app had no length
measuring and no graphs for the younger kids (time, money and the calendar have their own paths). Test `test_measure_path.js`;
fixture `test_fixtures/measure_path_out.js` (opted into `control_chain.js`, "2026-12-22", newer than the Clock Path's: they
share the answer-card line, so the Calendar / Animals / Colors / Money / Clock tests take this one out of the raw tree first).

- **measure_path** — a starter path (📏 Measure and Graphs Path, starterVer 1). Its registry row is in `STARTER_UNITS` after
  `clock_path`; the block sits right after CLOCKPATH_END and sets `STARTER_HOWTO.Measuring` / `.Graphs` there.
- **MEA_STAGES**, 78 cards in two flip decks. **Measuring**: 1 Longer & shorter (10: bars with letters, lying down or standing
  up, two or three), 2 Measuring with blocks (8), 3 Inches (2 ruler questions + 8 things on a 0–8 inch ruler), 4 Centimeters
  (2 + 8 on a 0–12 cm ruler), 5 How much longer (8: two things on one ruler). **Graphs**: 6 Tally marks (10 to count, to 20, +
  2 about bundles of five), 7 Picture graphs (2 graphs x 5 questions), 8 Bar graphs (2 x 5). Every card's NAME is its question
  and its back is worked out by the code from its own picture (`cmp`, `blk`, `len`, `dif`, `tal`, `gq` builders). No name has a
  "." (a database key). Every back is under 24 letters.
- Pictures: **MEADRAW** (`meaBars`, `meaBlocks`, `meaRuler`, `meaTally`, `meaGraph`) — the same text in index.html and
  notebooks.js (the test holds them together). A picture never carries its answer: bars have only letters, a thing lies on a
  row of TEN blocks, a ruler has only its numbers, a graph has no counts beside its rows and no total.
- Drill, two lines: the big picture is `meaVis(prompt)`; `_learnFlip` is also true for a Measuring / Graphs flip card ("tap to
  see the answer", the back shown plain). The question is printed by the ordinary name line.
- No `UA_ATTACH` row: every kid joins the plain way and Mom picks the stage (1 for a 1st grader; a 2nd grader who measures
  already can join at 3 or 6).
- Notebook (notebooks.js **NB_MEASUREPATH**): `meaWeek(ctx, wn)` reads which KINDS of card the child has (`meaNbKind`: cmp,
  blk, in, cm, dif, tal, pic, bar — from the deck and the question's words) and prints up to three boxes: the kinds being
  learned first (one kind alone gets all of its boxes), then the learned kinds in turn by week. Each kind has box "a" (read a
  picture and write), "b" (the child draws a line to a length, makes tally marks, or builds a graph from a table) and, when there
  is room, "c" (measure real things). The numbers are the page's own, new each week (seeded by the week), so the page never
  repeats the drill's cards and never uses a kind the drill has not reached; a graph-to-build's table is tally marks only for a
  kid with tally cards. One **Measure and graphs** page a week: after Date in coins in the Pre-K / K notebook and Lucy's,
  before End of week in the 📚 library notebooks (whose parent guide line lists the answers). No such cards → no page, every
  notebook exactly as before.
- Drawn rulers are not true to size (pages can be shrunk to fit), so the page never asks a child to measure a printed line
  with a real ruler; the "real things" box is for that.
- Not done: Ellis's and Lincoln's own notebooks; no answers page for Pre-K / Lucy; lists and after-drill games show a card by
  its question with no picture; no weight, capacity or temperature; no graphs where a picture stands for 2 or more; Burris /
  DeWalt not synced.


## MEASUREUP

📐 Measuring, Area and Data: the Measure and Graphs Path grows up to 3rd–4th grade and down to Kindergarten, and the Clock Path
gets elapsed time (Andrew 2026-12-24, the 3rd–4th readiness list, piece 4: "send out tons of sessions and get all the things built
and done"; the same day, on overlapping units: "make sure current families have credit for what they have done").

- index.html **MEASUREUP** (right under MEASUREPATH_END). It edits no other line: it wraps the two registry rows
  (`STARTER_UNITS.measure_path`, `.clock_path`), `meaPic` and `meaVis`, and adds one `UA_ATTACH` row. Nothing in it writes.
- **Measure and Graphs Path**, starterVer 2. In front (numbers below 1, never 0, as STORYTIME does): −2 Heavier & lighter (K),
  −1 Holds more & holds less (K). After Stage 8: 9 Unit sizes · 10 Which unit fits · 11 Changing units · 12 Perimeter · 13 Area ·
  14 Graphs with a scale · 15 Line plots. 113 cards, ordered after the 78 that were there (`MUP_STAGES`).
- **Stage 9 is not written twice**: it is Ellis's built-in `Measurements` deck, name for name and back for back (`MUP_SIZES`;
  the test reads the code's own backs). His `perimeter` and `area of rectangle` cards sit in stages 12 and 13. The unit gets a
  third deck, `Measurements` (flip). `area of triangle` is not in the path. Math Fluency stage 8 asks the same sizes the other
  way round ("Inches in a foot", Math Facts deck): those are different cards and were left alone (the merge work owns that).
- **Ellis's hook-up**: `UA_ATTACH.measure_path.ellis = {stage:9, fill, strayOk, keepLater}` (Howe family only, through uaSpec).
  The plan writes enrolled + kidStage and nothing else when his list holds the 18 sizes. A copy of the unit from before this
  change says to tap ＋ Add the new stages first (`noCards`).
- **Clock Path**, starterVer 2: Stage 8 How much time passes, 15 Clock cards (`MUP_CLOCK`): whole hours, minutes, hours and
  minutes, what time it will be. The front's clock shows the time the question starts from (clkVis takes the first time in the name).
- Every back is worked out from the card's own numbers or picture. Pictures (`MEAUPDRAW`, the same text in notebooks.js):
  `mupScale`, `mupPair`, `mupCups`, `mupRect` (grid · sides · blank), `mupPlot`, `mupGraph` (a scale of 2, 5 or 10).
- A family's copy gets the stages by Mom's tap on ＋ Add the new stages (STARTERUP; record writes only, no kid's list). By-itself
  stage moves carry a child from Stage 8 into Stage 9; STAGEFRONT keeps a K child from crossing from −1 into Stage 1 by itself.
- Notebook (notebooks.js **NB_MEASUREUP**, right under NB_MEASUREPATH_END): wraps `meaNbKind`, `meaNbBox`, `meaWeek`. Ten new
  kinds join the END of `MEA_KINDS` (so no older box changes its numbers): hvy, cap, siz, unt, chg, per, are, scl, plt, and ela
  (elapsed time, read from the **Clock** deck, printed on this page). `mupScan` keeps a box inside the cards: only the unit sizes
  held, only the sorts of unit / graph / elapsed time reached. The "c" (real things) page exists for the two K kinds only.
- Tests: `test_measure_up.js`; fixture `test_fixtures/measure_up_out.js` (`out` and `nb`, controlChain 2026-12-25m), which
  `measure_path_out.js` and `clock_path_out.js` call first; `test_measure_path.js` and `test_clock_path.js` read the tree with
  it taken out. `test_ua_attach_howe.js` allows the one row line. Box heights measured headless (Pre-K, Lucy's, library 3–4);
  not seen on real paper or a tablet.


## BEFOREALG

🧩 Before Algebra Path (Adrienne 2026-12-25, the 5th–6th build list's piece 4: "so what we did for each age group to close the
gaps please do for 5th 6th … if u find holes … lower levels that should have been learned and isnt covered then add those to
the units and make sure all is hooked up to the lower subjects"). index.html `BEFOREALG` (right after `FRACPATH_END`),
notebooks.js `NB_BEFOREALG` (right after `NB_FRACPATH_END`), test `test_before_algebra.js`, fixture
`test_fixtures/before_algebra_out.js`.

- **Unit** `before_algebra_path`, 10 stages, 289 cards. Lower level (3rd–4th): 1 Number patterns, 2 In and out rules. 5th: 3 Order
  of operations, 4 Exponents, 5 Writing expressions, 6 The coordinate grid. 6th: 7 The value of an expression, 8 Equal
  expressions, 9 Equations and inequalities, 10 Rules, tables and graphs (all four parts of the grid).
- **Decks** of its own, all flip, two new cards at a time: "Patterns and Rules" (1–2), "Before Algebra" (3–5, 7–9),
  "Coordinate Grid" (6, 10). 260 cards.
- **Shared cards**, all on "Math Facts" (same deck + same name = one card): Lincoln's five order of operations cards (his names;
  backs from `MAST_MATH_ANS`, worked out by `bfaCalc` in a family app that has no such list) in stage 3 (four) and stage 4
  ("12 ÷ 4 + 3²"); and 24 of Math Fluency stage 8's cards in stage 4 (1²–12², 1³–5³, 10¹ 10³ 10⁴ 10⁵ 10⁶, 2⁴ 2⁵), read from
  `_mfpCards()`. No roots and no negative powers.
- **Answers are worked out, not typed**: `bfaCalc(line, env)` reads a line of arithmetic the way a child does (parentheses,
  small exponents, × ÷ then + −, `4x` and `2(a + 6)` as times); `bfaSolve(equation, letter)` finds the whole number that makes
  an equation true. Only rules in words are typed; the test works every number out again with its own arithmetic.
- **Names**: no `. / # $ [ ]`, and no `<` (a card's name goes into the page as it is). Inequality cards use `>`, `≥`, `≤`.
  A stage-10 grid card says "on the four-part grid" so the notebook can tell it from a stage-6 one.
- **Pictures** `BFADRAW` (the same text in both files): `bfaGridSvg(lo, hi, points, w, line)`, `bfaTable(heads, top, bottom, px)`,
  `bfaDraw(spec, w)`. `BFA_PICS[name]` = `["grid", lo, hi, points, line]` or `["table", heads, top, bottom]`. A grid never
  writes a point's pair; a table shows `?` where the answer goes.
- **On the record**: `family:"numbers"`; `flowAfter:{unit:"muldiv",stage:3,level:"most"}` (the 🧭 unit path starts it at stage 1
  once Multiplying & Dividing stage 3 is mostly passed; short name, never another unit's id in this block);
  `gradeStart` for "5" (stage 3) and "6" (stage 7), which the grade starts table overrides when it gets a row.
- **Lincoln** joins through a hook-up row (`UA_ATTACH[BFA_ID].lincoln`, stage 3, fill + backs + strayOk + keepLater +
  newDeckStyle): no card of his is written; 24 Before Algebra cards join his lists.
- **Drill lines** (two): the picture line after the Fractions one, and a clause on the `_learnFlip` line (right after the Fractions one) plus a note
  at its end. The fixture removes them by substring.
- **Notebook page** "Before algebra" (tag name for the day menu and pages a day: `Before algebra`): `bfnWeek(ctx, wn)` reads the
  KINDS of card held (pat, io, ord, exp, wnum, wexp, grid, val, like, dist, eq, ineq, rule, grid4) from this path's three decks
  only (a Math Facts card alone never makes the page), up to 3 boxes, learning kinds first, new numbers each week from the
  week number. In every 📚 library notebook (answers on the parent guide line) and in Lincoln's (`bfnThemePage`, with an
  answers page after his Companion). Not in Pre-K/K, Lucy's or Ellis's.
- **Left for the 5th–6th thread** (its lists): GST_AT row, one-tap and weekly feed, PT_BAND, Today's math decks, SAME_CARDS.
- **Not done**: two-step equations on paper (the page keeps to one step), negative-number arithmetic (the ratios, percents and
  negative numbers unit), a real device check.
## ALGSTEPS

🧩 Algebra steps: the Before Algebra Path goes on through 7th and 8th grade, with square numbers and square roots in front as
the 5th–6th catch-up (Adrienne 2026-12-28, the 7th–8th readiness check's build list, piece 2: the same steps as 3rd–4th and
5th–6th, lower-level gaps included, "let's get that rolling"). index.html `ALGSTEPS` (right after `BEFOREALG_END`), notebooks.js
`NB_ALGSTEPS` (right after `NB_BEFOREALG_END`), test `test_algebra_steps.js`, fixture `test_fixtures/algebra_steps_out.js`
(`before_algebra_out.js` calls it first).

- **Stages** 11–17 on `before_algebra_path`, starterVer 1 → 2 (a family's copy gets them by Mom's ＋ Add the new stages; no kid's
  list is written). 11 Square numbers and square roots (5th–6th, the catch-up) · 12 Like terms with negatives · 13 Two-step
  equations · 14 Solving inequalities (7th) · 15 Exponent rules · 16 Scientific notation · 17 Numbers that never end (8th).
  Nothing that was there moves: the new cards are ordered after every card the unit had.
- **Deck** of its own, "Algebra Steps" (flip, two new cards at a time), 230 cards, added as the record's last deck so no deck
  index moves.
- **Shared cards**, all Math Fluency stage 8's own on "Math Facts", read from `_mfpCards()` by `ALS_SHARE`: 13² 14² 15² and
  √1 … √225 (stage 11), 10⁻¹ 10⁻² 10⁻³ (stage 15), ∛1 … ∛125 (stage 17). 26 cards; one the path already holds is not taken again.
- **Answers are worked out, not typed**: `alsSolve` (an equation's whole-number answer from −60 to 500), `alsCalc` (a line with
  the root of a square number), `alsExpr` / `alsLin` (an expression added up from its own terms), `alsPlain` / `alsSci` (the
  decimal point moved digit by digit, nothing rounded), `alsDec` (long division: ends or repeats). An inequality's side is found
  by trying the next number up, so a flipped sign is never typed. Only rules in words are typed.
- **Names**: no `. / # $ [ ]` (a decimal point in a name is `․`, U+2024) and no `<`. "Less than" is in words on the card and its
  back; an inequality in a name uses `>`, `≥` or `≤`.
- **Pictures** `ALSDRAW` (the same text in both files): `alsLineSvg(lo, hi, at, closed, dir, w)` (a number line; `at` null = a
  bare line for the child), `alsDotsSvg(n, w)`, `alsDraw(spec, w)`. `ALS_PICS[name]` = `["nline", lo, hi, at, closed, dir]` or
  `["dots", n]`. The line writes only the numbers under it.
- **On the record**: `gradeStart` gains "7" (stage 11) and "8" (stage 15); the grade starts table wins when it has a row. Family,
  flow and Lincoln's hook-up row are BEFOREALG's, unchanged.
- **Drill lines** (two of its own): the picture line right after BEFOREALG's, and a clause on the `_learnFlip` line right after
  BEFOREALG's plus a note at its end. The fixture removes them by substring.
- **Notebook page**: the same "Before algebra" page and tag. `NB_ALGSTEPS` adds fourteen kinds to `BFN_KINDS` (sqn, sqr, sqb,
  like2, eq2, ineq2, exm, exd, exw, sci, scib, scis, irr, near), the deck to `BFN_DECKS`, and stands in front of `bfnKind` and
  `bfnBox` for its own deck and kinds only, so every notebook that prints the page (library, Lincoln's) gets the boxes with no
  new call. Paper keeps to whole-number answers above zero and inequalities that do not flip.
- **Shared lists it joined** (one entry each): MISSBACK's "Giving trouble" deck list (`UP`) and LOOKBACK's `LBK_ASKED` and
  `LBK_LABEL` ("Algebra").
- **Left for the 7th–8th thread** (its lists): the grade starts row and one-tap, weekly feed, the "7-8" pages-a-day row, Today's
  math decks, placement rungs, SAME_CARDS.
- **Not done**: equations with the letter on both sides (8th grade), negative answers and flipped inequalities on paper, a
  one-box page looks thin for stages 12 and 14, a real device check.
## GEOVOL

🧊 Geometry, volume and data: the Shapes Path and the Measure and Graphs Path grow up to 5th–6th grade, with the lower stages
they lean on (Adrienne 2026-12-25, the 5th–6th readiness list, piece 5: "what we did for each age group to close th egaps please
do for 5th 6th … if u find holes of things and then they have lower levels that should have been learned and isnt covered then
add those to the units and make sure all is hooked up to the lower subjects that would be applicable").

- index.html **GEOVOL** (right under MEASUREUP_END, inside STARTER_UNITS). It edits no other line: it wraps the two registry rows
  (`STARTER_UNITS.measure_path`, `.shapes_path`), `meaPic`, `meaVis` and `spAngVis`, and adds one How-to. Nothing in it writes.
- **Shapes Path**, starterVer 4 (`GVL_SHAPES`). 7 Shape families (3rd–4th: quadrilateral, rhombus, kinds of four-sided shape,
  triangles by sides and by angles) · 8 Symmetry (3rd–4th: how many lines, which letters and shapes have one) · 9 Sorting shapes
  (5th: is every square a rectangle, polygons, the angles of a triangle add to 180) · 10 Faces, edges and nets (5th–6th). Six new
  picture names in the `Shapes` deck (Quadrilateral, Rhombus, Face, Edge, Vertex, Net of a cube; drawn by `gvlShape`) and 63
  question cards in a second deck, **`Shape Families`** (flip, text only: the drill draws pictures for Shapes names only).
  A trapezoid here has only ONE pair of parallel sides, in every card that asks.
- **Measure and Graphs Path**, starterVer 3 (`GVL_STAGES`). 16 Volume · 17 Changing units with decimals · 18 Area of triangles
  and parallelograms (and a trapezoid) · 19 Surface area · 20 Mean, median, mode and range · 21 Dot plots and histograms. 97 cards,
  ordered after the 191 that were there. A card name is a database key, so a decimal is only ever on a card's back.
- **Hooked to what was there**: Stage 18's rule card is Ellis's built-in `Measurements` card `area of triangle`, name for name and
  back for back (MEASUREUP left it out as "past this path"), so his whole Measurements deck is now inside the path and his hook-up
  plan counts it as a later card. Two more rule cards join that deck (`volume of a box`, `area of parallelogram`). Lincoln's
  built-in decks hold no shape or measuring card, so there is no hook-up row for him.
- Every back is worked out from the card's own numbers or picture (the test works each one out again). Pictures (`GVLDRAW`, the
  same text in notebooks.js): `gvlBox` (cubes · sides), `gvlFlat` (triangle, parallelogram, trapezoid; sides · grid), `gvlNet`,
  `gvlDots`, `gvlHist`, `gvlShape`. A picture never shows the answer: a box shows cubes or its three lengths, a flat shape its base
  and height, a plot its dots.
- A family's copy gets the stages by Mom's tap on ＋ Add the new stages on each path (STARTERUP; record writes only, no kid's
  list). A child on an earlier stage keeps stage, cards and count.
- **Not here on purpose**: no grade start, one-tap or weekly feed (the 5th–6th notebook work owns those tables; suggested starts
  5th = Shapes 9 / Measure 16, 6th = Shapes 10 / Measure 18). No `flowAfter`: both paths start in kindergarten and are already in
  the measure family through UFAM_UNITS, so a path step would start them for children who are far past stage 1.
- Left: circles (pi) and volume with fractions (7th grade); box plots; half-unit dot plots; the paths' copies for the other two
  families; a look on a real tablet.
- Tests: `test_geo_vol.js`; fixture `test_fixtures/geo_vol_out.js` (called first by `measure_up_out.js` and `shapes_ang_out.js`;
  the older Shapes and Measure tests take it out at load).

## CHANCEDATA

🎲 Chance and data: the Measure and Graphs Path grows up to 7th–8th grade, with the two lower stages it leans on (Adrienne
2026-12-28, the 7th–8th readiness list, piece 4: the same steps as 3rd–4th and 5th–6th, lower-level gaps included; her rule
2026-12-18: everything a kid learns in the notebook comes from a unit that is on and feeds the drill).

- index.html **CHANCEDATA** (right under GEOVOL_END, inside STARTER_UNITS). It edits no other line: it wraps the registry row
  (`STARTER_UNITS.measure_path`), `meaPic` and `meaVis`. Nothing in it writes.
- **Measure and Graphs Path**, starterVer 4 (`CHD_STAGES`), 182 cards, all in the path's own `Graphs` deck (the drill already
  draws that deck's pictures and flips its cards; a new deck would have meant editing two shared drill lines):
  22 Chance words (3rd–5th catch-up: impossible … certain, chance as a fraction on spinners and marble bags) · 23 Quartiles and
  box plots (6th catch-up: quartiles, interquartile range, reading a box plot, mean absolute deviation) · 24 Probability (7th) ·
  25 Two things at once (7th: counting outcomes, two coins, coin and number cube, two number cubes) · 26 Sampling (7th) ·
  27 Comparing two groups (7th: two dot plots, two box plots) · 28 Scatter plots (8th: association, outlier, line of best fit) ·
  29 Two-way tables (8th: cells, totals, percent of a row).
- Every back with a number is worked out from the card's own numbers or picture (`chdFr`, `chdFive`, `chdMad`, and the
  generators inside `CHD_STAGES`). Quartiles leave the median out of both halves when the count is odd.
- A card name is a database key: no "." and no "/". A fraction is "1 out of 4" on the front and `1/4` only on a back.
- Pictures (`CHDDRAW`, the same text in notebooks.js): `chdSpin`, `chdBag`, `chdBoxes`, `chdDots2`, `chdScat`, `chdTable`. Each
  colour carries its first letter, so it reads in black and white. The drill draws a two-way table without its totals.
- A family's copy gets the stages by Mom's tap on ＋ Add the new stages (3 → 4); no child's list or stage is written.
- Not built here (the "Get 7th–8th grade notebooks ready" thread owns them): one-tap grade start and weekly feed. Suggested
  starts: 7th = Stage 24, 8th = Stage 28; a child who has not met chance words or box plots starts at 22 or 23.
- Tests: `test_chance_data.js`; fixture `test_fixtures/chance_data_out.js` (called first by `geo_vol_out.js`).

## FRACPATH

(New block, 2026-12-24.) Andrew 2026-12-24, on the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done"): piece 2, the Fractions and Decimals Path, with the 1st–2nd grade halves, fourths and thirds stages in front;
his rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill) and 2026-12-24
("we actually need to merge these overlaps": a card another unit already teaches is shared, not written twice). Until now
fractions were three shape names (Shapes stage 4) and the from-memory facts of Math Fluency stage 8 (5th grade up). Test
`test_frac_path.js`; fixture `test_fixtures/frac_path_out.js` (opted into `control_chain.js`, "2026-12-24f"; it cuts the block
by its marks and takes its own clause out of the answer-card line, so an edit inside the block needs no fixture rebuild;
`story_words_out.js` calls it first in `out` and `nb`).

- **fractions_path** — a starter path (🍕 Fractions and Decimals Path, starterVer 1). The block sits right after
  `// STAGEFRONT_END` (outside STARTER_UNITS_START…END), carries `family:"numbers"`, and registers itself (`STARTER_UNITS[FRA_ID]=fraRecord`, as LAFIRST does), so no registry line is
  touched and the tests that slice STARTER_UNITS_START…END do not see it. It sets `STARTER_HOWTO.Fractions` / `.Decimals`.
- **FRA_STAGES**, ten stages. 1st–2nd grade, in words: 1 Halves & fourths, 2 Thirds & the whole. 3rd grade: 3 Writing
  fractions, 4 Fractions on a number line, 5 Equal fractions, 6 Comparing fractions. 4th grade: 7 Mixed numbers, 8 Adding,
  taking away & times, 9 Tenths & hundredths, 10 Comparing decimals & money. Its own flip decks: **Fractions** (stages 1–8)
  and **Decimals** (9–10), two new cards at a time. A card is `[question, answer, its picture]`; the answer is worked out by
  the code (`fraSay`, `fraMix`, `fraDecSay`), never typed in, except a rule in words. No `. / # $ [ ]` in a name: a fraction is
  written the Math Fluency way (`fraG`: ½, ³⁄₁₀ with U+2044) and a decimal point in a name is U+2024.
- **Shared cards** (same deck + same name = one card, credit in both units): Shapes "Halves", "Fourths" (stage 1), "Thirds"
  (stage 2) on the `Shapes` deck (flash, no back, drawn by the Shapes Path's own picture); and 14 of Math Fluency stage 8's
  cards (tenths, halves and fourths as decimals and back) on the `Math Facts` deck (quiz) in stage 9. `_fraDecks` reads those
  from `_mfpCards()` itself, so the name, back and family are that unit's own. `_ustApply` never makes a second card or
  replaces a saved back, and STAGEDONE skips a stage whose cards are all on the ladder.
- **Pictures** (`FRADRAW_START … FRADRAW_END`, the same text in index.html and notebooks.js; the test compares them):
  `fraBar`, `fraPie`, `fraMany` (more than one whole), `fraGrid` (window, tenths strip, hundred square), `fraUneq`, `fraSq`,
  `fraDots`, `fraLine` (only the whole numbers are written on it), `fraStack` / `fraExpr` (a fraction written top over bottom,
  with empty boxes for the notebook), and `fraDraw(spec, w)`. `FRA_PICS[name]` is a card's picture spec; `fraVis(prompt)` is
  the drill's big picture. A card whose name is a sum or a comparison shows it written the school way, since the one-line
  glyphs in a name are small.
- Drill, two lines: the big picture (`fraVis`, after the Story Words line) and a clause first on the `_learnFlip` line (a
  Fractions / Decimals flip card with a back is an answer card: "tap to see the answer", the back shown plain).
- Notebook (notebooks.js **NB_FRACPATH**, prefix `frn`): `frnWeek(ctx, wn)` reads which KINDS of card the child has
  (`frnKind`: eq, part, frac, line, equiv, cmp, mixed, add, times, ten, hun, dcmp, dline, money) and prints up to three boxes
  with its own numbers each week: the kinds being learned first (a kind alone gets both of its pages), then the learned kinds
  in turn. Page "a" reads a picture and writes; page "b" has the child color, cut or mark one. Thirds appear only once the
  child has a thirds card. One **Fractions and decimals** page a week, after Measure and graphs: in Lucy's notebook and the
  📚 library notebooks (answers on the parent guide line). No card of a kind → no page, every notebook as before. It is a
  weekly page tagged with `nbTag`, so WEEKPAGEDAYS offers it a day by itself.
- Not built: a row on the one-tap grade start or the weekly unit feed (those lists are other threads'), Ellis's and Lincoln's
  own notebooks, the Pre-K / K notebook, answers for Lucy's page, percent, unlike denominators (5th grade), Burris / DeWalt.

## FRAC56

(New block, 2026-12-25.) Adrienne 2026-12-25, the go for the 5th–6th grade build ("so what we did for each age group to close th
egaps please do for 5th 6th"): piece 2 of that build list, new stages on the Fractions and Decimals Path. Her rules: everything
in the notebook comes from a unit that is on and feeds the drill (2026-12-18); current families keep credit for what they have
done (2026-12-24). Test `test_frac56.js`; fixture `test_fixtures/frac56_out.js` (opted into `control_chain.js`, "2026-12-25f";
it cuts both blocks by their marks, so an edit inside a block needs no fixture rebuild; `frac_path_out.js` calls it first in
`out` and `nb`, and `test_frac_path.js` reads notebooks.js through it).

- **index.html `// FRAC56_START … // FRAC56_END`**, right after `// FRACPATH_END`. It wraps `STARTER_UNITS.fractions_path`
  (as READSKILLS wraps the Story Words record): `starterVer` 2, twelve stages after the path's ten, 270 cards ordered after
  every card the unit had. Nothing that was on the record moves, so a child keeps the stage and every card. A family's copy
  gets the stages by Mom's tap on ＋ Add the new stages (STARTERUP). The block has no line anywhere else: the new cards are in
  the path's own "Fractions" and "Decimals" flip decks, so the drill's two FRACPATH lines already serve them, and their
  pictures are added to `FRA_PICS`.
- **Stages.** 11 Simplest form & common bottom numbers · 12 Adding & taking away, different bottom numbers · 13 Adding &
  taking away mixed numbers · 14 Fractions as division & a fraction of a number · 15 Fraction times fraction · 16 Dividing
  with fractions (Fractions deck, 136 cards) · 17 Thousandths & place value · 18 Rounding decimals · 19 Adding & taking away
  decimals · 20 Multiplying decimals · 21 Dividing decimals · 22 Fractions as decimals from memory (Decimals deck, 110 cards,
  and 24 shared Math Facts cards). 5th grade = 11–15 and 17–19; 16, 20, 21 reach into 6th (a fraction divided by a fraction,
  a decimal times and divided by a decimal). A 5th grader new to the app would start at Stage 11, a 6th grader at 16; the
  grade start rows are the shared 5th–6th thread's to add, not this block's.
- **Shared cards.** Stage 22 takes Math Fluency stage 8's fraction ↔ decimal cards that Stage 9 does not hold yet (fifths,
  eighths, thirds and sixths: 24), read from `_mfpCards()` on the "Math Facts" deck, so name, back and family are that unit's
  own. With Stage 9 that covers every "as decimal" card of Lincoln's built-in Math Facts deck by its exact name. No card of
  this block is in two decks. Percent cards stay with Math Fluency and the ratios and percents unit.
- **Answers.** Every back is worked out by the code from the card's own numbers (decimals as whole thousandths); a rule in
  words is typed. A card name has no `. / # $ [ ]`; a decimal point in a name is "․" (U+2024).
- **notebooks.js `// NB_FRAC56_START … // NB_FRAC56_END`**, right after `// NB_FRACPATH_END`. `f56Kind(subject, prompt)` reads
  thirteen kinds off Stage 11–22 questions and answers "" for every Stage 1–10 card (the five Stage 5 "simplest name" cards
  are listed; a whole number times a fraction and a same-bottom sum stay the older kinds). `frnWeek` is wrapped: with no card
  of these kinds it returns the older answer untouched, so every notebook prints as it did. With one: the kinds being
  learned first, the learned ones in turn, and one box of the earlier kinds as review when there is room, three boxes in
  all. The library notebooks and Lucy's take it through the calls they already had (tag name "Fractions and decimals").
- **Lincoln's notebook** has two lines ending `// NB_FRAC56:`: the page after My timeline (`f56EnPage`, his colors) and the
  answers on a grown-up page of his Teaching Companion (`f56EnAnswers`). No Fractions or Decimals card, no page.
- **Not done here:** grade start rows, one-tap and weekly feed rows, the pages-a-day table, Today's math deck names (math
  decks of this path: "Fractions", "Decimals"), Lincoln's hook-up row, Ellis's notebook, percents, a real print or tablet
  check.

## LINEFUNC

📈 Lines and Functions Path (Adrienne 2026-12-28, the 7th–8th build list's piece 11: "Lines and functions: NEW unit, 8th grade.
Slope, straight-line equations, functions, longer equations, two equations at once", page "weekly unit page with graphs").
index.html `LINEFUNC` (right before `RATIOPATH_START`), notebooks.js `NB_LINEFUNC` (right after `NB_BEFOREALG_END`), test
`test_lines_functions.js`, fixture `test_fixtures/lines_functions_out.js`.

- **Unit** `lines_functions_path`, 10 stages, 295 cards, none shared with another unit. Lines: 1 Steady change, 2 Slope on a
  graph, 3 Slope from two points, 4 y = mx + b, 5 Graphing and writing lines. Functions: 6 What a function is, 7 Straight or
  curved, up or down. Equations: 8 Longer equations, 9 How many solutions, 10 Two equations at once.
- **Decks** of its own, all flip, two new cards at a time: "Slope and Lines" (1–5), "Functions" (6–7), "Solving Equations"
  (8–10).
- **Answers are worked out, not typed**: `lfpCalc(line, env)` reads a line of algebra the way a child does (a number in front
  of a letter or a parenthesis is times, `−2(x − 3)`, a small ²); `lfpSolve(equation, letter)` gives the one number that makes
  it true, or says none or every number does; `lfpPair(eq1, eq2)` solves two equations in x and y, or says the lines are
  parallel or the same. `lfpQ(n, d)` writes a slope in lowest terms (²⁄₃, as the fractions unit writes a fraction), `lfpY(n, d,
  b)` a line as a child writes it. Only first steps and rules in words are typed; the test works every number out again.
- **Names**: no `. / # $ [ ]` and no `<`. A graph card names its two dots by letter ("the line through A and B"), so names
  stay unique; the grid shows only the axis numbers, x, y and the letters.
- **Pictures** `LFPDRAW` (the same text in both files): `lfpGridSvg(lo, hi, lines, pts, w)` draws each line `[m, b, color]`
  from edge to edge of the grid (`lfpSeg`; m `"v"` = the up-and-down line x = b) and each lettered dot; `lfpTable` an x/y table.
- **On the record**: family "numbers", familyOrder 9 (last); flowAfter = the algebra unit in front of it, stage 17 (its last, since the 7th–8th combine; it was 10), "most"
  (written as joined words: that unit's test allows its id on its own record only). When that unit gets its 7th grade stages,
  move this step to its last stage (a `G56_FLOW`-style row in the 7th–8th grade starts block). gradeStart `"8"` → stage 1.
  No hook-up row (no Howe child is in 8th grade).
- **Drill**: two lines, right under the Before Algebra ones (the picture line; a clause on the `_learnFlip` line in front of
  the Place Value clause, and a note at the end of that line).
- **Placement**: one whole line in the math check (`{key:"lines"…}`, from 8th grade, five rungs → stages 1, 4, 6, 8, 10).
- **Notebook page** "Lines and functions" (`lfnWeek` → up to three boxes; kinds rate, slope, slope2, mxb, line, func, lin,
  eq2, nsol, sys; two pages each; the kinds being learned first). Every 📚 library notebook, answers on the parent guide line.
  Tagged `"week"`, `"Lines and functions"`, so it joins the day menu and pages a day by itself. `lfnRnd` is a well-mixed
  number picker (the older pages' picker repeated numbers on nearby weeks). MISSBACK has one line for it and the review-decks
  list has its three decks.
- **Left for the shared 7th–8th pieces**: a grade starts row and the 🌱 button / weekly feed for 8th grade, a `PT_BAND["7-8"]`
  row naming "Lines and functions", Today's math decks for the band, the older-kid look for this page.

## ANIMALSPATH

(New block, 2026-12-18.) Andrew's ask 2026-12-18: "I do like the animal of the day continuing to grow, and I mean that could
continue all the way up until like middle school, where you even go as far as like the different species or the different families
or any of that. So that could be a really deep study." Test `test_animals_path.js`; fixture `test_fixtures/animals_path_out.js`
(opted into `control_chain.js`, "2026-12-18d" — it comes out before `colors_path_out.js`, whose drill lines it added to, and before `calendar_path_out.js`, whose block it sits right under).

- **animals_path** — a starter path (🐾 Animals Path, starterVer 1). Until now Animals was one flat list of 17 names (a flash deck +
  the Pre-K notebook's animal of the day) with no unit behind it and nothing after it.
- **ANP_STAGES** (after COLORSPATH_END, right above `STARTER_UNITS`): 1 **Animal names** (the same 17 as the built-in Animals
  list), 2 **More animals** (16: farm, water, bugs, jungle) — both the **Animals** deck (flash) — 3 **Where animals live**
  (**Animal Homes**, flip, 23 cards: farm, forest, grassland, ocean, jungle, pond) and 4 **Animal groups** (**Animal Groups**,
  flip, 22 cards: what each of the six groups is, then which group an animal is in).
- A home / group card's NAME is its question ("Where does a cow live?", "What kind of animal is an owl?", "What is a mammal?"),
  so two decks never share a card name and a saved back (definitions are keyed by the card's name). The back is saved as the card's
  definition by the stock enroll. Home cards come in mixed families ("Farm or forest?") so two in a row never share an answer.
  Left out on purpose: animals with no clear home (dog, cat, rabbit, turtle, snake, penguin until there is an ice-and-snow home).
- Pictures: `ANP_PIC` = the 16 stage-2 animals. `MAST_ANIMAL_EMOJI` is NOT changed (the built-in Animals list is its keys). Every
  picture rides the unit's own `visuals` ("Animals_Cow", "Animal Homes_Where does a cow live?"), which every card drawer already
  reads through `mastGetVisual` — no picture hook in the drill. notebooks.js `JU_ANIMAL_EMOJI` got the ten More-animals names it
  lacked, so the animal of the day prints the animal, not the look's fallback (a dinosaur). Penguin, Turtle, Whale, Shark and
  Deer (stage 1) still have no picture there and print the fallback, as before — Julian's pages are pinned byte for byte by
  `test_prek_notebook_levels.js`; giving them a picture is a separate, asked-for change.
- Drill: two hook lines in `buildSlideCard` — "tap to see the answer" and the back plain (no quote marks) for the two flip decks.
- `UA_ATTACH.animals_path = { julian:{stage:2,fill:true} }` — he has all 17 animal-name cards (checked in the read-only view,
  2026-12-18), so (as with Colors) his plain join is closed and 🔗 Hook up puts him on More animals: writes enrolled + kidStage +
  the 16 new names on his list; never a card. An Animals card the path doesn't have (a stray) refuses and writes nothing. His
  Dinosaurs deck is not part of the path and is not looked at.
- Not done (planned stages 5 and up): what animals eat, babies and life cycles, backbone or not, food chains and adaptations,
  the classification ladder, orders and families, species and scientific names; a notebook box for homes / groups; an
  ice-and-snow home.
- **Desert home (2026-12-20, starterVer 3; Andrew 2026-12-18: "I'm going to let you decide … You go with what you think is right").**
  `ANP_LATER` (right under `ANP_STAGES`) = cards added to a stage after it shipped: stage 2 gets Camel, Lizard, Scorpion, Gorilla
  ("Desert & jungle animals"), stage 3 gets a "Desert or jungle?" round (5 cards; Snake counts as jungle, as in stage 2).
  `_anpDecks` / `_anpVisuals` walk `ANP_STAGES.concat(ANP_LATER)`, so every card already out keeps its `order` and the new ones
  come after, inside their own stage. A family that has the path taps ＋ Add the new stages. notebooks.js `JU_ANIMAL_EMOJI` got the
  four names. Ice and snow is NOT built: polar bear / seal have no picture an older tablet can draw; it waits for real photos.
  Fixture `test_fixtures/animals_desert_out.js` ("2026-12-20"; `test_colors_path` / `test_animals_path` take it out first).

## RATIOPATH

(New block, 2026-12-25.) Adrienne 2026-12-25, the 5th–6th grade build ("so what we did for each age group to close the gaps
please do for 5th 6th … and make sure all is hooked up to the lower subjects that would be applicable"): piece 3 of that build
list, a new unit in the numbers family; her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is
on and feeds the drill) and 2026-12-24 ("we actually need to merge these overlaps": a card another unit already teaches is
shared, not written twice). The 5th–6th readiness check found ratios and unit rates in no unit, and percent and negative
numbers only as from-memory facts (Math Fluency stage 8). Test `test_ratio_path.js`; fixture
`test_fixtures/ratio_path_out.js` (opted into `control_chain.js`, "2026-12-25c"; it cuts the blocks by their marks and takes
its own clause out of the answer-card line, so an edit inside the block needs no fixture rebuild; `story_words_out.js` calls it
first in `out` and `nb`).

- **ratio_path** — a starter path (⚖️ Ratios, Percents & Negative Numbers Path, starterVer 1). The block sits right after
  `// FRACPATH_END` (it reads `FRA_ID` for its place in the unit paths), carries `family:"numbers"`, and registers itself
  (`STARTER_UNITS[RPN_ID]=rpnRecord`), so no registry line is touched. It sets `STARTER_HOWTO` for its two decks.
- **RPN_STAGES**, ten stages: 1 What a ratio is, 2 Equal ratios, 3 Rates & unit rates, 4 What percent means, 5 Percent of a
  number, 6 Percent problems, 7 Below zero, 8 Comparing & absolute value, 9 Adding & subtracting with negatives,
  10 Multiplying & dividing with negatives. Its own flip decks: **Ratios and Percents** (stages 1–6) and **Negative Numbers**
  (7–10), two new cards at a time. A card is `[question, answer, its picture or nothing]`; a number answer is worked out by
  the code from the card's own numbers, never typed in. No `. / # $ [ ]` in a name: money is "12 dollars", a decimal point in
  a name is U+2024, a minus sign is U+2212 (as the Math Fluency cards write it).
- **Shared cards**, all on the `Math Facts` deck (quiz; same deck + same name = one card, credit in both units):
  Lincoln's nine built-in percent cards (`RPN_LINCOLN`: "25% of 80" …) in stage 5, behind nine easier ones, each back worked
  out by `rpnPof` and equal to `MAST_MATH_ANS` (the test reads both tables); 22 of Math Fluency stage 8's fraction ↔ percent
  facts (halves, fourths, fifths, tenths) in stage 4; and all 20 of its "Integer signs" cards, the + − ones in stage 9 and the
  × ÷ ones in stage 10 (Lincoln's six sign cards are among them). `_rpnDecks` reads those from `_mfpCards()` itself, so the
  name, back and family are that unit's own. None of its own cards has a twin in another unit's deck.
- **Where it joins the lists** (her standing rule 2026-12-24: a new unit joins every place that builds from the unit list):
  `family:"numbers"` (UNITFAM, and through it the setup survey's Math row, SURVEYMAP); `flowAfter:{unit:FRA_ID, stage:10,
  level:"most"}` (UNITFLOW: it starts behind the Fractions and Decimals Path; move the stage when that path gets its 5th–6th
  stages); `gradeStart` for "5" and "6" at stage 1 on its own record (so the survey has a starting grade; the GRADESTARTS
  table's own row wins once it has one, and the 🌱 button and weekly feed stop at 4th grade until that table opens them).
  Left to the 5th–6th thread: GST_AT, UNITFEED, PT_BAND (pages a day), LTM_DECKS (Today's math), SAME_CARDS.
- **Lincoln's hook-up row** (`UA_ATTACH[RPN_ID].lincoln`, Howe family only): stage 1, `fill`, `backs`, `keepLater`,
  `strayOk`, `newDeckStyle`. The stage-1 hook-up reads and writes only the Ratios and Percents deck, so his percent and sign
  cards on Math Facts keep their progress and count when he reaches stages 5, 9 and 10. No card is written.
- **Pictures** (`RPNDRAW_START … RPNDRAW_END`, the same text in index.html and notebooks.js; the test compares them):
  `rpnDots` (two kinds of counter, told apart by shape), `rpnTable` (a ratio table; "" = an empty box, "?" = the one asked
  for), `rpnHund`, `rpnLine` (−10 to 10; only −10, −5, 0, 5, 10 are written), `rpnPbar` (a percent bar), `rpnDraw(spec, w)`.
  `RPN_PICS[name]` is a card's picture spec (73 cards have one); `rpnVis(prompt)` is the drill's big picture.
- Drill, two lines: the big picture (`rpnVis`, after the Fractions line) and a clause second on the `_learnFlip` line, right behind the Fractions one (a flip
  card of either deck with a back is an answer card: "tap to see the answer", the back shown plain).
- Notebook (notebooks.js **NB_RATIOPATH**): `rpnWeek(ctx, wn)` reads which KINDS of card the child has (`rpnKind`: ratio,
  table, rate, pct, pof, pprob, nline, ncmp, nadd, nmul — one per stage; a shared Math Facts card counts for its kind too) and
  prints up to three boxes with its own numbers each week: the kinds being learned first (a kind alone gets both of its
  pages), then the learned kinds in turn, each time round with its other page. One **Ratios and percents** page a week
  (`nbTag` name "Ratios and percents"): in the 📚 library notebooks after Fractions and decimals (answers on the parent guide
  line), and in Lincoln's notebook after My timeline (`rpnThemePage`, answers on a grown-up page in his Teaching Companion).
  Lincoln's built-in percent and sign cards are enough for his page to print, before he is hooked up. No card of a kind → no
  page, every notebook as before.
- Not built: Lucy's, Ellis's and the Pre-K / K notebooks; percent change, proportions with cross-multiplying and
  rational-number operations (7th grade); Burris / DeWalt.

## RATIO78

(New block, 2026-12-28.) Adrienne 2026-12-28, the 7th–8th grade build (7th–8th grade notebooks done the same way 3rd–4th and
5th–6th were, "let's get that rolling"): piece 1 of that build list, "Proportions and percents: new stages on the Ratios,
Percents & Negative Numbers Path". Her rules 2026-12-18 (the notebook follows a unit that is on and feeds the drill) and
2026-12-24 (current families keep credit). The 7th–8th readiness check found no card anywhere on proportions or scale
drawings. Test `test_ratio78.js`; fixture `test_fixtures/ratio78_out.js` (control chain "2026-12-28a"; cuts both blocks by
their marks, takes the three placement rungs out and puts the ratio line's `ends` back to 10; `ratio_path_out.js` calls it
first in `out` and `nb`).

- **index.html RATIO78**, right after `// RATIOPATH_END`. It WRAPS `STARTER_UNITS.ratio_path` (the FRAC56 pattern):
  `starterVer` 1 → 2 (a family's copy gets the stages by Mom's ＋ Add the new stages), nine stages after the ten, the cards
  ordered after every card the unit had, on the path's own decks: **Ratios and Percents** 11 Proportions, 12 Proportional
  relationships, 13 Scale drawings, 14 Percent change, 15 Tax, tip, markup & discount, 16 Simple interest; **Negative
  Numbers** 17 Negative fractions & decimals, 18 Adding & subtracting them, 19 Multiplying & dividing them. Nothing that was
  on the record moves (the test compares it with the record before).
- **RP78_STAGES**: a card is `[question, answer, its picture or nothing]`. Every number answer is worked out from the card's own
  numbers (decimals as whole thousandths, fractions as `[top, bottom]`, so nothing rounds); the test works each one out
  again from the card's NAME. A name has no `. / # $ [ ]`: money is "12 dollars", a decimal point is U+2024, a fraction is
  `fraG`'s glyph, a minus is U+2212. A new family name is never an old one (the Money Path's Stage 18 shares whole families
  of Stages 3 and 6) and belongs to one stage.
- **Not shared**: the Money Path's interest stage has simple interest cards on the `Money` deck, which no other unit may hold
  (test_money_path.js). The cards here ask in other words with other numbers. Slope and lines are the 8th grade Lines and
  functions unit's.
- **Pictures** (`RP78DRAW_START … RP78DRAW_END`, the same text in index.html and notebooks.js; the test compares them):
  `rp78Line` (a number line with every whole number written and small steps between), `rp78Graph` (a grid from (0, 0), dots,
  a line through the origin), `rp78Scale` (a floor plan with a length and its scale), `rp78Draw(spec, w)`. The last line of
  the block puts `rp78Draw` in front of `rpnDraw`, so `RPN_PICS` and `rpnVis` (the drill's big picture) need no change. No
  new line in the drill.
- **Where it joins the lists**: `gradeStart` "7" and "8" at Stage 11 on the record (the setup survey; the GRADESTARTS
  table's own row wins once it has one, and the 🌱 button and the weekly feed open for 7th–8th when that table does);
  family, `flowAfter` and the page tag are the path's own, unchanged. **Placement**: three rungs on the math check's ratio
  line (`proportion` → Stage 11, `percentChange` → 14, `negFrac` → 17, grade index 8 = 7th) and `ends:{"ratio":19}`.
  Suggested starts handed to the 7th–8th thread: 7th grade Stage 11, 8th grade Stage 11 (Stage 17 for a child sure of
  percents).
- **Notebook** (notebooks.js **NB_RATIO78**, right after `// NB_RATIOPATH_END`): nine more kinds on the Ratios and percents
  page — prop, prel, scale, pchg, ptax, pint, rline, radd, rmul — one per stage, two pages each (`rp78Box`), read off the card
  by `rp78Kind`. The page's own three pieces are wrapped at the end of the block (`rpnKind`, `rpnBox`, the kinds pushed onto
  `RPN_KINDS`), so the library notebooks (7th–8th included), Lincoln's notebook and the missed-card turn get them through
  the calls they already make. No new page, no new tag. 406 made-up pages were measured in Chromium: none off the sheet.
- Not built: Lucy's, Ellis's and the Pre-K / K notebooks (not their level); the GRADESTARTS / weekly feed / pages-a-day
  rows for 7th–8th (the shared thread); Burris / DeWalt.

## STAGEDONE

(New block, 2026-12-18.) Andrew, on Julian's own Dinosaurs deck joining the Animals Path: "Yeah, I think dinosaurs can join the
deck and then they can be merged into Julian's. And that would be one of those things where a path could be started in when a
mom makes a custom thing. So when it would get to where that would start, it would show that it's already done and bypass it."
Test `test_stage_done.js`; fixture `test_fixtures/stage_done_out.js` (control chain "2026-12-18e"; it also takes out the Animals
Path's stage 5, so `animals_path_out.js` still finds the block as #804 wrote it).

- **Animals Path stage 5, Dinosaurs** (starterVer 2; a family's existing copy gets it through ＋ Add the new stages): the
  "Dinosaurs" deck (flash), nine names — T-Rex and Brachiosaurus (the built-in list, untouched) and the seven Julian's deck grew.
  Only those two have a built-in picture; the others show the name until a picture is added on the unit card (a kid's own
  pictures stay). Real photos are planned (Andrew 12/18: stages 9–11 "should definitely use real photos").
- **sdoneIs / sdoneNext** (right above `unitStageStatus`): a later stage is *done* when every card of it (held bank-only decks
  aside) is the kid's own card and on the ladder — not "introduction", not parked. Names match without regard to capitals or
  outer spaces (Julian's "triceratops", "stegosaurus"). `unitStageStatus().next` is the first later stage that is not done;
  the ones passed over are `status.skipped` (the key is absent when none) and `sdoneRowHtml` names them on the kid's row.
  Every later stage done → `next` is null (no ➡, nothing starts by itself).
- Everything that reads `next` follows: ➡ Start stage, STAGEAUTO's by-itself start and its Mom's Day heads-up, "Which book?".
  The hook runs after the custom-path and GEOEXTRA lines and only acts when ➡ would go to the very next stage: a kid with a
  custom path (kidStage.route) and a side stage's way back keep their own rule.
- Reads only. A skipped stage is never started, so `_ustApply` writes nothing for it (no card, list entry, deck style, back).
- Not done: a skipped stage's deck keeps whatever style the kid already had; the kidStage marker never names a skipped stage.

## LOOSEDECKS

(New block, 2026-12-22.) Dad's go 2026-12-22 ("go on all"), item 7 of the 1st–2nd grade list: "Move Lucy's loose drills into
units: sight words … and vocabulary", with his rule 2026-12-18 that everything a kid learns comes from a unit that is on for
them. Test `test_loose_decks.js`; fixture `test_fixtures/loose_decks_out.js` (controlChain "2026-12-22"). The block sits right
after `// PACKAUTO_END`, outside `STARTER_UNITS_START…END`, and touches no other line: the two registry rows, the Vocabulary
How-to and the two hook-up rows are assigned from inside it.

- **first_words** — 👀 First 100 Words (starterVer 1): the 100 most-used words in their usual order (Fry's first hundred),
  `FW_STAGES` = 4 stages of 25, five to a family, on the app's **Sight Words** deck (flash, three at a time, no backs). Lucy's
  built-in list is this list in this order, 85 of the 100 (and/a/that/this/them/with were taken out 2026-07-14 as Logic of
  English words; or/word/use/an/up/write/number/people/oil are not on it either). That is why it is its own unit and she is not
  put on the 220-word Sight Words Path (her order differs there). Both units share the deck; a kid on both never gets a
  second card. `pkuUnitId("Sight Words")` still answers `sight_words_path` (it is first in the registry).
- **first_vocabulary** — 📚 First Vocabulary (starterVer 1): her 30 built-in words, `FV_STAGES` = People words (12), Where
  words (8), Describing words (10), on the **Vocabulary** deck (flip, three at a time). Backs are read from `MAST_VOCAB_DEFS`.
- **looseFrontier(u,kid)** — the first stage whose words the kid holds (on the list or a card) are not all on the ladder; the
  last stage when all are. **looseSpec(unitId,kid)** = `{stage:looseFrontier, fill:true, strayOk:true, keepLater:true}`.
  `UA_ATTACH.first_words` / `.first_vocabulary` each have one getter row (`lucy`) that calls it, so the stage is read from her
  cards at the moment of the hook-up, never written in the code. Howe family only (the gate in `uaSpec`). `test_ua_attach_howe`
  lets these two row lines by; they add to the table, they do not read it.
- Hook-up writes (UNITATTACH's own, on Mom's Yes): enrolled + kidStage; for First 100 Words also the words of HER stage that
  her list lacks, appended after her 85. Never a card, deck style, start count, back, notebookSettings.
- After the hook-up the stock ➡ / STAGEAUTO runs: each later stage adds that stage's missing words to her list (so "them",
  a Logic of English word, comes back at stage 3) and writes the Sight Words / Vocabulary How-to if she has none.
- Not done: Lucy's Science and Spelling decks (their own PRs); no notebook change (her notebook already reads the Sight Words
  deck; nothing prints from Vocabulary); Burris / DeWalt not synced; the Dolch path is not offered to her automatically after.

## SPELLPATH

(New block, 2026-12-24.) Andrew 2026-12-24, the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done"), piece 7 "Spelling 3rd–4th", with his words the same day that overlaps should be merged and "current families
have credit for what they have done". Test `test_spell_path.js`; fixture `test_fixtures/spell_path_out.js` (`out` for
index.html, `nb` for notebooks.js; controlChain "2026-12-24"). The block sits right after `// UNITDECKPICK_END`, outside
`STARTER_UNITS_START…END` (test_env_unit wants its unit last inside), and touches no other line: the registry row and the hook-up row are assigned
from inside it. Nothing in it writes.

- **spelling_path** — 🐝 Spelling Path (starterVer 1, `nbInsert:false`). ONE deck: the app's own **Spelling** deck (mode
  spell, four new at a time, grouped by family, no backs), the same deck the Word Families Path's spell-it side fills (WFSPELL).
  There it is a side deck; here it is the main deck, so a stage is done when its words are on the ladder. Same deck + same word
  = the same card: a kid on both units has one Spelling line, and `_ustApply` never makes a card or a list entry the kid already
  has (INTROKEEP also keeps the kid's own "new at a time").
- **SPELLWORDS** (inside the block; the same text in notebooks.js NB_SPELL34, held together by the test): `SPL_STAGES` = 7
  stages, each a list of groups `[name, kind, words]`. 1 Adding s, es, ed and ing · 2 Drop the e · 3 Double the last letter ·
  4 Change y to i · 5 Beginnings and endings · 6 Tricky letter teams · 7 Hard words. `splFind(word)` → stage / group / kind;
  `splParts(word, kind)` → `{base,end}` or `{pre,base}` (kinds add, e, dbl, y, pre), null for a spelling to know. The test
  holds the right answer for every built word by hand.
- **Order and sources**: Common Core L.3.2e–f and L.4.2d (suffix rules, patterns, grade-level words), Words Their Way's
  "syllables and affixes" stage. No word is also a Word Families spelling word.
- **The built-in 40-word 4th grade list** (`MAST_ELLIS_BANK.Spelling`) is all in stages 5–7 (same deck + same word = the
  same card). **No hook-up row** (NOHOOK, Andrew 2026-12-24: he stays on All About Spelling, "so we never hook him to our
  Spelling Path. Right?" — "right"). The first build (PR #892) had `UA_ATTACH.spelling_path` with a getter row and
  `splSpec` / `splHeldStage`; all three are gone. Any kid joins with the stock ＋ Kid.
- **Left out on purpose**: words that sound alike (their / there, to / too / two). A spell card only says the word (mastSpeak
  with the slow voice, in the drill, the study sitting, the quiz list and the Build it game), so the kid cannot tell which is
  asked. It needs "say it in a sentence" in those places first. The built-in list's own weight and through stay (already his cards).
- Not done: one-tap start and weekly feed for grades 3–4 (their own piece; add `gradeStart` or a GRU_LIST row for deck
  "Spelling"); a flow from Word Families stage 6 into this unit; Burris / DeWalt copy.

## SPELL56

(New block, 2026-12-25.) Adrienne 2026-12-25, the go for the 5th–6th grade build ("what we did for each age group to close
th egaps please do for 5th 6th … if u find holes … lower levels that should have been learned and isnt covered then add
those to the units"), piece 8 "Spelling 5–6". Test `test_spell56.js`; fixture `test_fixtures/spell56_out.js` (`out` for
index.html, `nb` for notebooks.js; controlChain "2026-12-25t"; `spell_path_out.js` takes it out first). The block sits
right after `// SPELLPATH_END` and touches no line of SPELLPATH. Nothing in it writes.

- **Stages 8–16 on the same unit** (`spelling_path`, starterVer 1 → 2) and the same **Spelling** deck: 295 words. A child on
  the path keeps their place and every card; cards of Stages 1–7 keep name, group, stage and order. A family's saved copy gets
  the stages by Mom's ＋ Add the new stages (STARTERUP). 8 Plurals, joined words and apostrophes (the lower-level catch-up:
  Common Core L.2.2c, L.2.4d, L.3.1b had no unit) · 9 More beginnings · 10 able, ible and ous · 11 The ion ending ·
  12 Doubling in longer words · 13 Words in the same family · 14 ant, ent, ary and ory · 15 Greek and Latin word parts ·
  16 Harder words. Order: Common Core L.5.2e, L.6.2b; Words Their Way's "derivational relations" stage (sorts 1–37).
- **SPELLWORDS56** (inside the block; the same text in notebooks.js NB_SPELL56, held together by the test): `SPL56_STAGES`
  rows are `[name, kind, words]` like SPELLWORDS, but a built word is written with its parts: `comfort+able` (kind add2),
  `lovable=love+able` (e2), `beginning=begin+ing` (dbl2), `reliable=rely+able` (y2). The loader pushes plain words onto
  `SPL_STAGES`, fills `SPL56_SPLIT`, and wraps `splParts` so a kind ending in 2 is read from the marks (never guessed); every
  other kind goes to the old function. `SPL56_KIN` = a Stage 13 word → a word of its family (sign → signal) for the grown-up.
- **The record** is wrapped (as READSKILLS wraps Story Words): starterVer 2 and a new description. Stages and cards come from
  `SPL_STAGES` by themselves. No `gradeStart` here (the 5th–6th notebook thread owns that table), no `flowAfter` (no new unit;
  the reading family is run by the 📖 Reading path card, and UNITFLOW skips that family), no hook-up row, no kid named.
- **Apostrophes**: Stage 8's eleven contractions are card names with a straight apostrophe; the letter tiles take one
  (`spellPlayable`). On paper they are said for Spell it but stay off the Word Play boxes (letters only there).
- **Still left out**: words that sound alike (their / there, who's / whose, principal / principle); the card only says the word.
- Suggested places for the grade table: 5th grade → Stage 8, 6th grade → Stage 12. Not done: Burris / DeWalt copy.

## SPELL78

(New block, 2026-12-28.) Adrienne 2026-12-28, the go for the 7th–8th grade build (done "the same way" 3rd–4th and 5th–6th
were), piece 7 "Spelling: new stages on the Spelling Path; hard and confused words, words from Greek, Latin and French".
Test `test_spell78.js`; fixture `test_fixtures/spell78_out.js` (`out` for index.html, `nb` for notebooks.js; controlChain
"2026-12-28p"; `spell56_out.js` takes it out first, and `test_spell56.js` reads both files through it). The block sits right
after `// SPELL56_END` and touches no line of SPELLPATH or SPELL56. Nothing in it writes.

- **Stages 17–24 on the same unit** (`spelling_path`, starterVer 2 → 3) and the same **Spelling** deck: 374 words. A child
  on the path keeps their place and every card. A family's saved copy gets the stages by Mom's ＋ Add the new stages
  (STARTERUP). 17 Beginnings that blend in (ad + count = account) · 18 Endings that sound alike (cial / tial, cious / tious,
  ize / ise / yze, cede / ceed / sede, keep the e in noticeable) · 19 Letters that change in the family (receive, reception) ·
  20 More Greek word parts · 21 More Latin roots · 22 Words from French · 23 Words that get mixed up · 24 Hardest words.
  Order: Common Core L.7.2b, L.8.2c (with L.7.4b / L.8.4b); Words Their Way's advanced derivational relations sorts 38–61
  (Latin and Greek word parts 3–4, predictable changes in roots, prefix assimilation, words from French, Greek spellings).
- **SPELLWORDS78** (inside the block; the same text in notebooks.js NB_SPELL78): `SPL78_STAGES` rows in the SPELLWORDS56
  form; the only built kind is `add2` (`bio+logy`, `notice+able`), whose parts go into SPELL56's own `SPL56_SPLIT`, so the
  wrapped `splParts` answers them with no new code. The loader runs only when Stage 16 is there and Stage 17 is not.
  `SPL78_FROM` = a Stage 19 word → the word it comes from; `SPL78_KIN` = a Stage 19 "ity" word → the family word that lets
  the vowel be heard; `SPL78_PAIR` = a Stage 23 word → the word it gets mixed up with (all three are for the grown-up's page).
- **Stage 23 holds only pairs that sound different** when said clearly (loose / lose, advice / advise, college / collage),
  both words in one group so they are learned side by side. Words that sound the SAME (their / there, principal / principle,
  affect / effect, accept / except, descent / dissent) are still left out: the card only says the word. The test keeps a
  list of them. Every word is 12 letters at most (`SPELL_WORD_MAX`), which keeps pronunciation and conscientious out.
- **The record** is wrapped once more (starterVer 3, new description). No `gradeStart` (the 7th–8th notebook thread owns
  that table; suggested 7th → Stage 17, 8th → Stage 21), no `flowAfter`, no hook-up row, no kid named.
- Not done: grade starts / one-tap / feed rows and the 🔁 list's "7-8" row for Spelling (MISSBACK `MB_ON`), both with the
  7th–8th notebook thread; sound-alike words; Burris / DeWalt copy.

## SCISTART

🌱 Science Starters (index.html, right after CLOCKPATH_END; Andrew's "go on all" 2026-12-23 on the 1st–2nd readiness list).
One starter unit, `science_starters`, six stages, one **Science** flip deck (81 cards):
1 Plants · 2 Weather & seasons · 3 My body · 4 Earth & sky · 5 Animal groups · 6 Push, pull & matter.

- The block sets everything itself and shares no line with another feature: `STARTER_UNITS[SCI_UNIT_ID]=sciUnitRecord`,
  `STARTER_HOWTO.Science` (only when none is set) and `UA_ATTACH[SCI_UNIT_ID]` (Lucy's hook-up row, read only in the Howe family).
- **Lucy's 44 loose science words are the seed list.** `SCI_SEED` = her built-in list (`MAST_LUCY_BANK.Science`) with the backs
  her cards show (`MAST_VOCAB_DEFS`), letter for letter; the deck key is hers. So her cards are never moved or written. Stages
  4–6 hold only her words for now. She joins through the hook-up (UNITATTACH: enrolled, the stage marker, the eight new Plants
  cards on her list, their backs — never a card). A stage she already has on the ladder is passed over (§ STAGEDONE).
- A card is a bare seed word or `[name, back]`. Every card is one small word, never a question: the notebook's unit block
  prints card names in its boxes and games (sort, compare, word search), and a question reads badly there (tried 2026-12-23).
  `SCI_PIC` = older emoji only, so an older tablet can draw them.
- Notebook: `nbInsert` is left on, so the unit's block prints on the Unit Studies page (UNITPACK, UNITDO, UNITGAME). Three
  activity sheets (`_sciActs`): grow a seed, weather watch, my body.
- Don't rename the deck, a seed word or a seed back: `test_science_starters.js` holds them equal to her list.
- Take-out fixture: `test_fixtures/science_starters_out.js` (cuts the block).

## SCIPREK

(New block, 2026-12-23, inside SCISTART, the last thing before `// SCISTART_END`.) Andrew 2026-12-23, on the new units:
"should any of these have a prek and kindergarden level", then "and coordinating notebook pages go". Test
`test_science_prek.js`; fixture `test_fixtures/science_prek_out.js` (`out` cuts the block, `nb` takes NB_SCIPK out of
notebooks.js; controlChain "2026-12-23p").

- Three stages in front of Science Starters, in the same **Science** deck: −3 My senses & my body (14 cards), −2 Weather (9),
  −1 Living things (8). 31 picture cards; the deck is now 112.
- **The numbers are below 1 on purpose, and never 0.** Every move goes by stage number (➡ = the next number up, the Start
  form lists by number) and a kid's place is saved by number, so stages 1–6 keep their numbers and no kid moves. ➡ from −1
  goes to Stage 1 with no new code. 0 is skipped: a few older readers take 0 for "no stage". Story Words and First
  Vocabulary number their Pre-K–K stages the same way. The screens still print the raw number ("Stage -3", "-3. My senses…");
  a friendlier label is a shared follow-up, not done here.
- `scipkRecord` wraps `sciUnitRecord`: the new cards are pushed AFTER the 81 (order 82 up), the new stages go first in
  `stages`, pictures join `visuals`, starterVer 1 → 2. A family's older copy gets them by ＋ Add the new stages (cards at
  indexes 81–111, stages at 6–8); STARTERUP gives a new stage's cards to no kid.
- A card is one small word that is NOT one of the 81 (so "eyes", "rain", "plant" stay where they are), with a picture
  (`SCIPK_PIC`; notebooks.js `SCK` must show the same one) and a back that is one short fact sentence. The sentence is
  written so FACTMOM's Ask leaves off the word the child should say (`ftBlank`: "You see things with your two …"); the test
  pins that word for every card. Change a back and you change the question.
- Left alone: the unit's generic block on the Unit Studies page still prints for a Pre-K–K child (words with their backs,
  "next up" reads the deck in card order, so it names Plants words); the Pre-K one-tap unit start (PKUNITS) does not start
  this unit; the Start form now opens on −3 for every new kid (a 1st or 2nd grader's grown-up picks Plants, or uses the
  1st–2nd one-tap start, which names Stage 1).

## SCI34

(New block, 2026-12-24, inside SCISTART, the last thing before `// SCISTART_END`, after SCIPREK.) Andrew 2026-12-24, on the
3rd–4th readiness check: "do research and all the things we did for the prek-k and 1st-2nd with 3rd 4th … look at ellis's and
get it all into units", and on overlaps: "make sure current families have credit for what they have done". Test
`test_science_34.js`; fixture `test_fixtures/science_34_out.js` (cuts the block; controlChain "2026-12-24s").
`test_science_starters.js` and `test_science_prek.js` take SCI34 out first, so they still hold the unit as it was.

- Nine stages on top of Science Starters, in the same **Science** deck: 7 Land & water (2nd grade, 14 cards); 3rd grade =
  8 Life cycles & traits (15), 9 Habitats & food chains (18), 10 Forces & magnets (13), 11 Weather & the water cycle (15);
  4th grade = 12 Rocks & changing land (18), 13 Energy & electricity (17), 14 Light & sound (16), 15 Sun, Earth & moon (15).
  141 new cards; the deck is now 253. Topics follow NGSS grade 2 Earth's Systems and the grade 3 and 4 topics, and the Core
  Knowledge science units for those grades. Sun, Earth & moon is a 5th grade topic in NGSS; it is here because Ellis has
  those words.
- **Nothing below stage 7 changes.** `sci34Record` wraps `scipkRecord`: new cards are pushed after the 112 (order 113 up),
  new stages go last, starterVer 2 → 3. A family's copy gets them through ＋ Add the new stages (STARTERUP).
- **Ellis's 35 words are the seed list** (`SCI34_SEED` = MAST_ELLIS_BANK.Science with MAST_VOCAB_DEFS backs, held equal by
  the test), so his cards are never written. That is why some names are two words ("igneous rock"). His hook-up row is
  stage 8 (fill, backs, keepLater, strayOk); his cards sit in stages 9–13 and 15. The row is set by re-making the unit's
  row with Lucy's kept (`{ ...UA_ATTACH[SCI_UNIT_ID], ellis }`) so test_ua_attach_howe's shared line needs no edit.
- A new word that already has a built-in back uses it (climate).
- Twins in other units (Geography Path: mountain, island, ocean, lake, river, canyon, volcano, evaporation, precipitation;
  Rocks, Gems & Minerals) are NOT solved in this block: the 3rd–4th notebook thread keeps a shared credit table by
  (deck, card name) outside SCISTART.
- No notebook page of its own: the generic unit block prints on the Unit Studies page. Known limit, older than this block:
  "Coming up next" there is filled by card order from the top of the deck, so a child who starts at stage 8 sees Plants
  words under it.
- Not in GRADEUNITS / UNITFEED (grades 1–2 only today). Suggested starts for a later one-tap: 3rd = stage 8, 4th = stage 12.
- Left out: body systems for 3rd–4th (stage 3 My body is the only body stage), activity pages for the new stages
  (STARTERUP does not add activities to a family's copy), pictures for most new words.


## SCI56

(New block, 2026-12-25, inside SCISTART, the last thing before `// SCISTART_END`, right after SCI34; and `NB_SCI56` in
notebooks.js, right after NB_WORLDHIST.) Adrienne 2026-12-25, on the 5th–6th readiness check: "so what we did for each age
group to close the gaps please do for 5th 6th and then after you do research if u find holes of things and then they have
lower levels that should have been learned and isnt covered then add those to the units and make sure all is hooked up to the
lower subjects that would be applicable". Test `test_science_56.js`; fixture `test_fixtures/science_56_out.js` (`.out` cuts
the index block, `.nb` cuts the notebook block and its two hook lines; controlChain "2026-12-25s"). `science_34_out.js` calls
it first, and `test_science_34.js` takes SCI56 out first, so the older science tests still hold the unit as it was.

- Fourteen stages on top of Science Starters, in the same **Science** deck (243 new cards; the deck is now 496):
  3rd–4th catch-up = 16 Body systems (22), 17 Simple machines (13), 18 The planets (15); 5th grade = 19 Matter & its
  particles (16), 20 Mixtures & changes (16), 21 Food webs & cycles of matter (18), 22 Earth's systems & water (18),
  23 Stars, gravity & seasons (15), 24 Fair tests (19); 6th grade = 25 Cells (19), 26 Energy & heat (18), 27 Plates & the
  rock cycle (18), 28 Weather & climate (17), 29 Atoms & elements (19).
- Sources: the Next Generation Science Standards' four grade 5 topics and 3–5 engineering design (fair tests), its middle
  school topics for the 6th grade stages, and the Core Knowledge science units for grades 3 and 4 for body systems.
- The catch-up stages are **plain stages in number order**, not side stages: a child who finishes stage 15 meets them
  before 5th grade work; a new 5th grader is started at 19 and a 6th grader at 25 (the grade-start table is kept by the
  5th–6th notebook thread, not here). Nothing below stage 16 changes.
- **Lincoln's 30 Science words**: 29 are `SCI56_SEED`, exact names and `MAST_VOCAB_DEFS` backs (stages 19, 20, 25, 26, 27,
  29); the 30th, photosynthesis, is already the stage-9 card. His hook-up row is set in the block, as Ellis's was
  (`{ ...UA_ATTACH[SCI_UNIT_ID], lincoln }`: stage 19, fill, backs, keepLater, strayOk). His live cards were not seen. A
  grown-up taps ＋ Add the new stages on the unit, then 🔗 Hook up Lincoln.
- A new word with a built-in back uses it (variable, evidence). "nucleus of an atom" and "product of a reaction" are named
  that way because "nucleus" is Lincoln's cell card and a child's backs are saved by card name.
- Growing-up topics are left to the Health and Safety Path's parent's-choice stages.
- The record now carries `family:"science"`. No `flowAfter`: science is one unit, so there is no other unit to wait for.
- **The weekly Science page** (`scNbPages`, tag name "Science", day "week", so it joins pages a day): printed in the 📚
  library notebook (any band) and the 6th-grade notebook, only for a child holding a Science card of stage 16 up. Four
  boxes: my science words (write the meaning, flip to check), sort them (two groups of the child's cards), think it through
  (one question about a group the child holds at least half of), draw and label (the stage's picture, the child's words).
  The `SC56` table repeats the stages, groups and card names and adds the drawing, the question and the grown-up's answer;
  the test holds the names equal to `SCI56_STAGES`. Answers go only to the library notebook's grown-up page.
- Not done: Ellis's, Lucy's and the Pre-K/K notebooks do not take the page; no answer key in the 6th-grade notebook; no
  activity sheets for the new stages; the unit is still titled "Science Starters"; not seen on a device or printed.


## SCI78

(New block, 2026-12-28, inside SCISTART, the last thing before `// SCISTART_END`, right after SCI56; and `NB_SCI78` in
notebooks.js, right after NB_SCI56.) Adrienne 2026-12-28, on the 7th–8th readiness check: the same steps as 3rd–4th and
5th–6th, lower-level gaps included ("let's get that rolling"). Her answer the same day on the two stages families differ on:
"I like the parent choice". Test `test_science_78.js`; fixture `test_fixtures/science_78_out.js` (`.out` cuts the index block,
`.nb` cuts the notebook block; controlChain "2026-12-28s"). `science_56_out.js` calls both first, and `test_science_56.js`
takes SCI78 out first, so the older science tests still hold the unit as it was.

- Fourteen stages on top of Science Starters, in the same **Science** deck (297 new cards; the deck is now 793):
  catch-up = 30 Germs & how cells divide (19), 31 Waves, light & sound (18); 7th grade = 32 Chemical reactions (22),
  33 Energy in the body (20), 34 Photosynthesis & cycles (17), 35 Ecosystems (20), 36 People & resources (22); 8th grade =
  37 Forces & motion (20), 38 Sound & light waves (25), 39 Electricity & magnetism (24), 40 Earth in space (22),
  41 Genetics (24); a parent's choice = 42 Natural selection (22), 43 Earth's history (22). starterVer 4 → 5.
- Grade split: the Core Knowledge science units for grades 7 and 8; words inside each stage: the Next Generation Science
  Standards' middle school topics. A new 7th grader starts at stage 32, an 8th grader at 37 (the one-tap table belongs to
  the grade-start block, not to this one).
- **Parent's choice.** Stages 42 and 43 are `sideOnly` with `openFrom: 37`. ➡ never goes to them, "starts by itself" never
  goes to them, each has its own "or ➡ Stage …" button from stage 37 on, Mom-only, and the button asks first. Every card on
  how living things changed over time, the age of Earth or the start of the universe is in those two stages only (the test
  holds a word list against the open stages, and against the open stages' questions and answers in the notebook).
- ➡ on this unit is wrapped at the foot of the block (`sci78Is` / `sci78Place` / `sci78PathNext` / `sci78Sides`, wrapping
  `geoxNext`, `geoxSide`, `geocSides`, `unitStageStatus` for Science Starters only): from a side stage ➡ returns to the
  stage after the child's own place, read from the cards the child holds, so two side stages in a row do not lose it.
- No hook-up row changes: none of the four children is in 7th or 8th grade.
- Notebook: `SC78` rows are pushed onto `SC56`, the table the weekly Science page reads, so no notebook has a new line and
  no page has a new name. The page still prints only cards the child holds.
- No name is a card name of the Geography Path's own stages (test_geo56 and test_geo_community hold that): the
  ecosystems card is "ecological community"; population density and irrigation are left to that unit.
- Growing-up topics are not here. The one card about making offspring is "asexual reproduction".
- Not done: no page in Ellis's, Lucy's or the Pre-K/K notebooks; no activity sheets for the new stages; the unit is still
  titled "Science Starters"; not seen on a device or printed.

## UNITFAM

- Unit families (Andrew 2026-12-24): the Units tab and the 📚 Starter units list show units under family names instead of one
  flat list. Display only: the block (index.html, right after UNITDEL_END) writes nothing, starts nothing and reads no child's
  cards. It decides the order rows are drawn in and puts a small heading where the family changes.
- `UFAM_LIST` = the families in order (key, picture, name). `UFAM_UNITS` = each family's units in teaching order, as PLAIN
  names (the id with spaces for underscores and without its `_path` ending; `ufamIdx` turns them back). Plain on purpose: many units' own tests check that their
  id appears nowhere else in the app.
- **How a new unit joins:** `family:"<key>"` on its own STARTER_UNITS record, plus `familyOrder:<number>` if its place matters
  (listed units count 0, 1, 2 …; left out = after them). Put it on a lazy unit's shell too. Nothing in the block changes.
  A saved copy from before the record had the word is looked up from the code's record (`ufamFromCode`, asked once).
- No family: a Builder unit stays under "Ours", a book's unit under "Book companions" (both on top, as before), any other
  ready-made unit under "More units" at the end.
- Hooks, each one guarded line: `utsLibraryHTML`, `utsKidHTML` (order + two headings), `_starterUnitsHtml` (order + heading).
  Without the block every screen draws as before. `ufamGroups(units)` → `[{id,label,units}]` for any other screen.
- Test: `test_unit_families.js`.

## UNITFLOW

- 🧭 Unit paths (Andrew 2026-12-24): inside a family of units (UNITFAM) the next unit starts by itself when a child is ready,
  the way the reading paths do. Reading keeps its own flow; this block (index.html, right after the reading flow's block) is
  for every other family. ON unless Mom turns a family off (her answer 2026-12-24); a subject the setup survey marks "own" or "skip" is never started (`svmRowOf(unit)` + `svySubject(kid,row)`, the survey's readers, behind typeof guards).
- A step = start one unit at a stage once another unit has got far enough. `UFL_STEPS` lists the steps for units in the app
  today (short names, as in UNITFAM). **A new unit joins from its own starter record:** `family:"<key>"` plus
  `flowAfter:{unit:"<id>", stage:<n>, level:"start"|"half"|"most"|"done"}` and, if not its first stage, `flowStage:<n>`.
- Switches: `settings/unitFlow/<family>/on` (the family, saved only as false), `notebookSettings/<kid>/unitFlow/<family>/on` (one child, only kept
  when it differs from the family), `settings/unitFlow/<family>/off/<unit id>` (one step). One writer, `uflSave`: one targeted
  update of the field tapped.
- Start: after a drill save, AFTER the reading path and the weekly unit feed. Claim = transaction on
  `notebookSettings/<kid>/unitFlow/lastAt`; one new unit a day per child across all three starters (`uflDayUsed`). Then the
  Units tab's own start (`_ustApply` + `_ustWrite`), unit added create-only if the family lacks it; kidStage gets `autoAt` +
  `flow:true`. Holds while `UFL_CAP` (8) of that family's cards are being learned.
- Left alone: a child already in the unit, a deck with any card, hook-up units, a child PLACED past the waiting stage (a child
  who moved up from that stage here, kidStage.from, still counts as having finished it).
- Card: 🧭 Unit paths on the Notebook tab (Mom only), under the cards that were there; a box in Mom's Day ▸ 📅 Heads-up.
- Test: `test_unit_flow.js`; fixture `test_fixtures/unit_flow_out.js` (block + the one `uflListen` hook line).
  `test_stage_auto.js` and `test_unit_families.js` take it out first.

## PLACECHECK

- 🧭 Placement checks (her words 2026-12-25, "get all of these ready"): three short checks Mom gives on screen, 📖 Reading
  (letters and sounding out; sight words), 🔢 Math (facts; bigger adding and subtracting; multiplying and dividing; fractions
  and decimals) and 🐝 Spelling. Block in index.html right after PAGETURNS_WIRE. Mom only.
- `PLC_CHECKS` = checks → lines → rungs. A rung: `[key, grade index, name, what to ask, items, [[plain unit name, stage]], "pre"|"big"]`.
  Known = all but one item right. A line starts at the grade's rung and walks up or down (`plcStep`, pure) to the first rung
  not known. **A new unit joins with a rung (or a line) naming it**; a unit sits on ONE line; units go by plain name
  ("word families"), never by id.
- Saved: `notebookSettings/<kid>/setup/placement/<check>` = `{ts, r:{<line>:<rung key>|"top"}}`, one targeted set / remove
  (`plcWrite`). Nothing else is written; no unit is started here.
- Readers: `plcStage(kid, unitId)` → `{stage}` | `{past:true}` | `{stage, wait:true}` | null; `plcStages(kid)`;
  `plcChecksFor(kid)` (the survey's list); `plcSays(kid, check)`. "wait" = the reading path will start that unit at that very
  stage later (asked of the reading path's own steps).
- How it reaches the units: the block wraps `gruPlanAll`, `pkuPlan` and `ufAll` (`plcPlanFix`): a checked stage replaces the
  grade's, a known or waiting unit is dropped, and a unit the grade does not offer joins the two buttons' lists (never the
  feed). A child already in a unit, or with cards in that stage's deck, is left alone. No result = the lists as before.
- Door: `plcRowHtml(kid)` above the 🌱 button (wraps `gruRowHtml` / `pkuRowHtml`); `plcOpen(kid[, check])`; `plcOnDone` hook
  for the setup survey; `plcPrint` / `plcPrintHtml` = the same check on paper.
- Test: `test_place_check.js`; fixture `test_fixtures/place_check_out.js`. `test_grade_units.js` and `test_pk_units.js` take it
  out first.
- **Every unit that needs one** (her words 2026-12-25: "make sure placement test for all units that need it are done as well"):
  six checks now. Math also has lines `ratio` and `algebra` (from 5th grade) and rungs for the 5th–6th stages of facts,
  multiplying and fractions; spelling runs through the 5th–6th lists. 💬 Grammar = ONE line across the three grammar paths
  (`chain:true`: only the unit the child is in the middle of starts, the ones after it are `{later:true}` and left out of the
  start lists). 📏 Shapes, measuring, time and money = lines colors (`upto` Kindergarten), shapes, measure, clock, money,
  calendar (`aloud:true`: done with real things, no child's page in print). ✏️ Writing = a writing sample Mom judges and
  cursive letters said out loud; they point to a step of the Writing path / Cursive path (`"~writing"`, `"~cursive"` in a rung;
  `plcPathFound`, and `plcPathSet` = Mom's tap that calls the path's own setters, found by name at run time because those
  paths' tests allow their names in their own blocks only).
- Line options: `from` / `upto` (grades asked), `ends:{unit: last stage the line asks about}` (every rung known → the unit
  starts at its next stage with cards if it has one, e.g. Money sense after coins, or any stage added later; else known).
- `PLC_NOCHECK` = staged units with no check and the reason (knowledge units, interest units, the family's own book).
  **test_place_check.js fails when a staged starter unit is neither on a line nor in PLC_NOCHECK.** A unit whose own test
  forbids even its plain name elsewhere goes by its title ("language arts: upper steps"); `plcUnitId` finds it.
- For the setup survey: `plcGradeFor` (it may set this: function(kid, subject row) → the grade Mom planned for that subject, so
  the check starts there) and `plcFoundGrade(kid, row)` (the grade the checks found for a subject row). Each check has `row`.

## PLACE78

- 🧭 The placement checks reach inside the 7th and 8th grade stages (Adrienne 2026-12-28: "placement that can start a stronger
  child further along" … "Yes, fix those three"). Block in index.html right after PLACECHECK; prefix `p78` / `P78_`.
- `P78_MORE` = 38 more rungs on five lines, added to `PLC_CHECKS` at load: math/algebra (before algebra 11–17), spelling/dictate
  (17–24), grammar/grammar (upper grammar 12–17), life/shapes (11–20), life/measure (22–29). Each line's `ends` moves to the
  unit's last stage, so "knows every step" means the unit is not started. `P78_OLD` keeps each line's old length and old `ends`.
- A result saved before the block says "top" with no mark: `plcAt` reads it as the first new rung (the stage it started
  before), and Shapes (whose line named no `ends`) stays "knows it". A result saved from now on carries `x78:1` in the same
  record (the wrap of `plcWrite` adds it; still one targeted set).
- Every grade: "knows every step" of a line that stops early (Money) never starts below the grade's own stage
  (`p78GradeStage`). First 7th and 8th only; widened 2026-12-28 on her "Yes, fix both" (5th: Money 10, 6th: 13, were 8).
  Below 7th grade Money is the only unit it changes.
- A parent's-choice stage is never a placement (`p78Open`, by the stage's name or mark; `plcNextStage` skips one).
- A NEW 7th–8th STAGE on one of the five units: add a rung to `P78_MORE` and move `last`; test_place78.js fails when a line
  does not ask through the unit's last stage or jumps more than one stage.
- Tests: test_place78.js; fixture test_fixtures/place78_out.js (place_check_out.js and la_upper78_out.js take it out first).

## LAFIRST

(New block, 2026-12-23.) Andrew 2026-12-23, "go on all", to the 1st–2nd grade list ("Extend … Language Arts (young grammar)");
found 2026-12-21: the Language Arts unit is older-kid rule recitation with no stages, so a 1st or 2nd grader had no grammar
unit. His rule 2026-12-18: everything in the notebook comes from a unit that is on and feeds the drill. Test
`test_la_first.js`; fixture `test_fixtures/la_first_out.js` (`out` for index.html, `nb` for notebooks.js; opted into
`control_chain.js`, "2026-12-23z", the newest of the paths that share the answer-card line: they share the answer-card line, so the five path tests that
take the Clock Path off the raw tree take this one off first).

- **la_first_path** — a starter path (📝 Language Arts: First Steps, starterVer 1). It is its OWN unit, the step in front of
  `language_arts`, not stages inside it: that unit is plain and must stay plain (LAIRR and LAGROW stop at a staged unit, the
  owner's record has no `starter` field so ＋ Add the new stages never reads it, and a staged unit would ask every older kid on
  it for a stage). Nothing in `language_arts` or `la_unit.js` changes; older kids keep their cards and their place.
- The block sits right after LASTARTER_END and registers itself (`STARTER_UNITS[LAF_ID]=lafRecord`), so no registry line is
  touched; it sets `STARTER_HOWTO["Sentences and Words"]` there too.
- **LAF_STAGES** (170 cards, one **Sentences and Words** flip deck, two new at a time): 1 Capital and end mark (14) · 2 Naming
  words (14) · 3 Doing words (12) · 4 Describing words (12) · 5 Kinds of sentences (12) · 6 Contractions (19) · 7 Compound
  words (21) · 8 More than one and endings (29) · 9 Opposites (21) · 10 ABC order (16; the backs are sorted in code).
- A card's NAME says its kind ("Fix it: …", "Find the naming word: …", "Contraction for: …", "Put together: a, b", "What two
  words make: …", "More than one: …", "Add ing: …", "Opposite of: …", "ABC order: a, b, c") — the notebook reads the kind from
  the name. A period inside a name is "․" (U+2024): legal as a database key, looks like a period.
- Drill: one changed line — `_learnFlip` is also true for a Sentences and Words flip card with a back ("tap to see the answer",
  the back plain).
- Notebook (notebooks.js **NB_LAFIRST**): `lafWeek(ctx, wn)` = this week's written jobs from the child's own cards (learning
  first, the learned ones step through the list from a new start each week; a size budget keeps it to one page). One
  **Sentences and Words** page a week in Lucy's and the 📚 library notebooks (before End of week); the library's parent guide
  lists the answers where the card carries its back. No answer is ever on the child's page. Plain question cards ("What is a
  naming word?") are drill only. No such cards → no page, every notebook as before.
- Not done: Pre-K / K, Ellis's and Lincoln's notebooks; the tablet copy has no special handling; no same-meaning words stage;
  Burris / DeWalt not synced.

## LANEXT

(New block, 2026-12-24.) Andrew 2026-12-24, to the 3rd–4th grade build list ("send out tons of sessions and get all the things
built and done"), piece 5: Language Arts: Next Steps. Found that day: First Steps stops at 2nd grade and the Language Arts unit
is 107 rule cards with no stages. His word that day on overlaps: "merge these overlaps and make sure current families have
credit for what they have done". Test `test_la_next.js`; fixture `test_fixtures/la_next_out.js` (`out` cuts the block from
index.html, `nb` the notebooks.js block and its three lines; opted into `control_chain.js`, "2026-12-24n").

- **la_next_path** — a starter path (📗 Language Arts: Next Steps, starterVer 1), its own unit between `la_first_path` and
  `language_arts`. Neither of those is touched. The block sits right after LAFIRST_END and registers itself, its two How-tos
  and Ellis's hook-up row; no other line of index.html changes (no edit to the answer-card `_learnFlip` line, so a Grammar
  Practice back shows as a flip back in quotation marks).
- **A card is deck name + card name**, so the path lists cards that already exist instead of writing them again:
  - `Grammar` — the 20 words of the built-in 3rd–4th Grammar list (MAST_ELLIS_BANK.Grammar), backs = MAST_VOCAB_DEFS.
  - six Language Arts decks — 63 of `la_unit.js`'s 107 cards, front and back byte for byte (`LAN_SHARED`, copied into the
    block because `la_unit.js` is a lazy file; the test pins them equal). Same card style and start count as Language Arts.
    A child who finishes Next Steps has 44 cards left in Language Arts; a child on Language Arts has the 63 done here.
  - `Grammar Practice` — the 193 new cards (`LAN_PRACTICE`). The first words of a front say its kind (30 kinds); the notebook
    reads them. None repeats a First Steps card; none is a synonym, antonym, simile, metaphor or idiom (First Vocabulary's
    Word Skills deck has those).
- 12 stages: 1–9 follow the 3rd grade language standards, 10–12 the 4th grade list. The record carries no `gradeStart`
  (test_grade_units allows that word only inside GRADEUNITS today): the one-tap start for grades 3 and 4 adds it, stage 1.
- **Ellis's hook-up** — `UA_ATTACH.la_next_path.ellis` (a getter): stage 1, fill, strayOk, keepLater, newDeckStyle. It
  returns nothing once `laGrowRetired("ellis","Grammar")` is true: LAGROW moved nine of his grammar words onto First Language
  Lessons cards, and the path would start those nine again. That case is not solved, only kept out of the hook-up.
- **notebooks.js NB_LANEXT** — `lanWeek(ctx, wn)` → `{jobs, words}` or null: jobs only from `Grammar Practice` cards the child
  is learning or has learned (learning first, six at most; learned ones rotate by week); `words` = the path's grammar words
  being learned (four at most). Size budget: room 28 (25.5 with the words box), a new kind of job costs 1.5 more, 18 jobs at
  most; measured in Chromium on 1,728 pages, the fullest leaves 59px. Pages: `lanLbPage` + `lanLbGuide` in the 📚 library
  notebooks (before End of week), `lanThemePage` + `lanThemeParent` in the 4th-grade notebook (after its Spelling page; the
  answers go on one more grown-up page). A child's page never prints a back. Not in the Pre-K/K, 1st-grade or 6th-grade
  notebooks of their own.
- Not built: a place for Next Steps in a language flow (First Steps → Next Steps → Language Arts), and paper for the shared
  rule cards.


## LAUPPER

(New block, 2026-12-25.) Adrienne 2026-12-25, the go for the 5th–6th grade build ("so what we did for each age group to close
th egaps please do for 5th 6th …"), piece 6 of the 5th–6th report: Language Arts: Upper Steps. Found that day: Next Steps stops
at the 4th grade list, and the built-in 5th–6th Grammar list (MAST_LINCOLN_BANK.Grammar, 24 words) was in no unit. Test
`test_la_upper.js`; fixture `test_fixtures/la_upper_out.js` (`out` cuts the block from index.html, `nb` the notebooks.js block
and its three lines; opted into `control_chain.js`, "2026-12-27u").

- **la_upper_path** — a starter path (📘 Language Arts: Upper Steps, starterVer 1), its own unit after `la_next_path`. The
  block sits right after LANEXT_END and registers itself, its How-to and one hook-up row; no other line of index.html changes.
- **A card is deck name + card name**, so the path lists cards that already exist instead of writing them again:
  - `Grammar` — the 24 words of the built-in 5th–6th Grammar list, backs = MAST_VOCAB_DEFS (copied into the block, the test
    pins them equal). Next Steps keeps its own 20 words in the same deck; no word is in both.
  - `Punctuation` (8: semicolons, colons, parentheses) and `Nouns & Pronouns` (8: I and me, myself) — 16 more of
    `la_unit.js`'s 107 cards, byte for byte (`LAU_SHARED`). None is one of the 63 Next Steps shares, so Language Arts has 28
    cards left that neither grammar path teaches (articles, capitals for the pronoun I, compass regions, acronyms, the planets,
    question marks and the like).
  - `Upper Grammar Practice` — the 241 new cards (`LAU_PRACTICE`). The first words of a front say its kind (38 kinds); the
    notebook reads them. No sentence of Next Steps' `Grammar Practice` deck is used again.
- 11 stages: 1–6 follow the 5th grade language standards (perfect tenses and tense shifts, kinds of conjunctions, clauses,
  fragments / run-ons / comma splices, commas after an opener and with yes, no, a name and a tag question, titles, semicolons
  and colons), 7–8 the 6th grade ones (pronoun case, clear pronouns, myself and the like; commas, dashes and parentheses around
  extra words), 9–11 hold the words of the built-in list that school standards place in 7th–8th grade (gerund, infinitive,
  participial phrase; active and passive voice; misplaced and dangling modifiers, parallel structure). Written from the
  standards as remembered, not from a page opened that day.
- **Stage 1 uses only the new practice deck, on purpose.** UNITFLOW (`uflLook`) never starts a unit whose starting stage uses
  a deck the child has any card in, and a Next Steps child has `Grammar` cards. Keep it so if stages are ever reordered.
- **The lists a new unit joins** (her standing rule 2026-12-24), all from the record itself: `family:"language"`,
  `familyOrder:0.7` (Units tab; the survey's Words and language row comes from the family); `flowAfter:{unit:"la_next_path",
  stage:12, level:"most"}` (the language unit path, the first step that family has); `gradeStart` for "5" and "6", stage 1
  both (the setup survey reads it; the 🌱 one-tap start and the weekly feed are not offered past 4th grade until the 5th–6th
  grade starts are built, and that table's row wins then). test_grade_units and test_unit_flow take this fixture out first.
- **Lincoln's hook-up** — `UA_ATTACH.la_upper_path.lincoln` (a getter): stage 1, fill, strayOk, keepLater, newDeckStyle. Stage
  1 is only the new deck, so the plan reads none of his Grammar cards; they are met again, unchanged, at stages 2–11. It
  returns nothing once `laGrowRetired("lincoln","Grammar")` is true (LAGROW retires his whole Grammar list).
- **notebooks.js NB_LAUPPER** — `lauWeek(ctx, wn)` → `{jobs, words}` or null: jobs only from `Upper Grammar Practice` cards the
  child is learning or has learned (learning first, six at most; learned ones rotate by week); `words` = the path's grammar
  words being learned (three at most). Size budget: room 30 (27.5 with the words box), a new kind of job costs 1.5 more, 16
  jobs at most; measured in Chromium on 1,584 pages (every stage and week, both notebooks), the fullest leaves 87px. Pages:
  `lauLbPage` + `lauLbGuide` in the 📚 library notebooks of every band (right after the Grammar page), `lauThemePage` +
  `lauThemeParent` in the 6th-grade notebook (after its Spelling page; the answers go on one more grown-up page). Both are
  tagged `nbTag(ctx, …, "week", "Upper grammar")`, so pages a day gives the page its turn. A child's page never prints a back.
  A child still finishing Next Steps can have both a Grammar page and an Upper grammar page in one week.
- Not built: the answer-card line for the practice deck (a back shows as a flip back in quotation marks, as in Next Steps),
  paper for the shared rule cards, a Next Steps Grammar page in the 6th-grade notebook, and a step from Upper Steps on to the
  Language Arts unit.

## LAU78

(New block, 2026-12-28.) Adrienne 2026-12-28, the go for the 7th–8th grade build (the same way 3rd–4th and 5th–6th were done,
lower-level gaps too), piece 5 of that day's check: Grammar. Language Arts: Upper Steps goes on, Stages 12–17, on the same
unit (`la_upper_path`) and the same decks. Test `test_la_upper78.js`; fixture `test_fixtures/la_upper78_out.js` (`out` cuts the
block from index.html, `nb` the notebooks.js block; control chain "2026-12-28g"). test_la_upper, test_la_next and
test_first_fill take it out first.

- The block sits right after LAUPPER_END and only pushes onto LAUPPER's own lists (`LAU_STAGES`, `LAU_TERMS`, `LAU_PRACTICE`),
  then wraps the registry row: `starterVer` 2 and a new `desc`. Guarded by `typeof LAU_STAGES`, so a tree with LAUPPER taken
  out still loads. Every card of stages 1–11 keeps its name, back, family, stage and order.
- Stage 12 Simple, compound and complex sentences is the lower-level catch-up. Its three grammar words are Next Steps' own
  cards (deck `Grammar`, same name and back, Next Steps stage 6): shared credit, never a second card. Its practice sentences
  are new. 13 Phrases and clauses · 14 The four kinds of sentence · 15 Verb moods (and shifts in mood and voice) · 16 The
  ellipsis · 17 Commas between describing words (added the same day at the coordinator's ask; last, so no number moved).
  Standards as remembered (L.7.1a, L.7.1b, L.7.2a, L.8.1c, L.8.1d, L.8.2a–b), not from a page opened that day.
- 137 more cards: 16 grammar words in `Grammar` (13 of them new to every list) and 121 in `Upper Grammar Practice`; per stage
  19, 30, 19, 36, 19, 14. An ellipsis is typed as three periods; in a card's name each is "․" like every period on this path. A
  front holds at most about 73 characters after its first words, so it prints on one line of the notebook page.
- A family that already has the unit gets the stages by ＋ Add the new stages (STARTERUP). No kid's list is written here.
- Not here: grade starts for 7th and 8th (the 7th–8th grade starts table; suggested stage 9 for both, since stages 9–11 are
  already 7th–8th work), the answer-card line for the practice deck.
- **notebooks.js NB_LAU78** — see NOTES_notebook_hub_blocks.md § NB_LAU78.

## NB_VOCABPAGE
Andrew 2026-12-23 ("are there pages that are different than the drills that help incorporate into the unit like we did on pre-K
kindergarten?" … "make sure they are age skill appropriate … and research where needed"). notebooks.js only, right after
NB_STORYWORDS_END; index.html is not touched. Test: `test_vocab_page.js`.
- The weekly **Word Meanings** page for the Vocabulary deck (📚 First Vocabulary, LOOSEDECKS). The drill shows a word and asks
  what it means; the page has the child use the word: match word to meaning, Which one? (an example and a non-example),
  finish a sentence starter, draw it, act it out. Why these: Beck, McKeown & Kucan's robust vocabulary teaching (many meetings
  with a word in new settings; examples and non-examples; sentence starters; acting out for the young), the 2nd grade standard
  L.2.5a (real-life connections between words and their use), a drawing of the word.
- `vcWeek(ctx, wn)` reads `ctx.masteryItems` (subject "Vocabulary"; a parked card is skipped): up to five words, up to three
  being learned first, then learned ones taking turns by week. null with no cards, so every notebook prints as before.
- `VC_WORDS`: word → [meaning, ask, example, non-example, starter, what to draw, act 1/0] for the unit's 30 words. The
  meanings are MAST_VOCAB_DEFS' own (the test keeps them the same). A word not in the table gets a sentence to write and a
  drawing only.
- Lucy's notebook (page before the paper dolls, a Companion page with the answers) and the 📚 library notebook's 1st–2nd band
  only (`band === "1-2"`; page before End of week, an answers page in the parent guide). Four hook-up lines, each names `vcw`.
- Fixture `test_fixtures/vocab_page_out.js` (.nb only); story_words_out.nb runs it first, so every older notebook test drops it.
- A new word list for another grade joins by adding rows to VC_WORDS (keep sentences short for that age) and widening the band.

## MUSICPATH

(New block, 2026-12-24, index.html between the starter units and `function renderUnits` (after PKVOCAB, VOCAB34 and SAMECARD, which each pin their own spot; test_stage_front wants STAGEFRONT right after `// STARTER_UNITS_END`), so it is outside the STARTER_UNITS region the older
unit tests cut out and shares no line with any other feature.) Andrew 2026-12-24, on the "Missing subjects, Pre-K to 8th"
list of the 3rd–4th readiness report (no unit at any grade for music): "send out tons of sessions and get all the things
built and done". Test `test_music_path.js`; fixture `test_fixtures/music_path_out.js` (.out + .nb, controlChain "2026-12-24m").

- **Unit `music_path`**, title "Music Path", one flip deck "Music", 181 cards, introCap 2, nbInsert off. Ten stages, youngest
  first: 1 Instruments I know (12) · 2 Sound words (12) · 3 Instrument families (17) · 4 Beat and notes (14) · 5 First
  composers (9) · 6 The staff and note names (19) · 7 Music words (28) · 8 The orchestra and voices (23) · 9 More composers
  and their times (19) · 10 Keys, scales and the bass staff (28). Stages 1–2 are for Pre-K–K: every card has a picture and its
  back is one short fact sentence (longer than FT_MIN_BACK), so Fact time asks it with the last key word left off.
- **Names are database keys and backs are saved by NAME per child** (`settings.definitions`), so a name must not be a word
  with a built-in back (MAST_VOCAB_DEFS): that is why it is "pipe organ" and "conductor (music)". Three names are also spelling
  words in other units (bell, trumpet, triangle); a spelling card does not show a back, so they were left.
- **MUSDRAW** (inside the block; the same text in notebooks.js NB_MUSIC, held equal by the test): the tables `MUS_INST`
  (instrument → family, how played), `MUS_NOTE` (note or rest → kind, beats), `MUS_STAFF` (place → clef, steps up from the
  bottom line, letter), `MUS_COMP` (composer → short name, one piece to listen to) and the drawings (`musPic(name)`,
  `musStaffSvg`, `musRhythmSvg`). A new instrument, note, staff place or composer card needs its row in the table in BOTH files.
- **Pictures**: `MUS_EMOJI` for the ones an older tablet can draw, else `musPic` as `{svg: data URI}` on the record's
  visuals (about 76 KB of drawings in the family's copy of the unit). A staff picture never shows the letter.
- **No recordings.** Nothing plays a piece. The composers have no portraits yet (a picture can be added on the Units page).
- `family:"arts"` (the Units tab families) and `gradeStart` for PreK, K and 3–8 (the new-family survey reads it). "1" and "2" are
  left off: the 1st–2nd one-tap start (GRADEUNITS) reads those and caps day-one cards. Not on the weekly feed (UNITFEED). A grown-up
  adds the unit in Units ▸ Starter units and starts each child at a stage.

## MUSIC78

(New block, 2026-12-28, index.html: the last thing inside MUSICPATH, right before `// MUSICPATH_END`, so the Music block
still ends where it did and no neighbour's pin moves. It shares no line with any other feature.) Adrienne 2026-12-28, on 7th–8th
grade notebooks done the way 3rd–4th and 5th–6th were: "let's get that rolling"; piece 18 of the 7th–8th readiness check's
build list (Music ended at keys and scales). Test `test_music78.js`; fixture `test_fixtures/music78_out.js` (.out + .nb,
controlChain "2026-12-28m"); `test_music_path.js` reads the tree through it first and so still checks the ten stages as they were.

- **Stages 11–17 on the Music Path**, same "Music" flip deck, 135 cards after the 181: 11 Romantic music (26) · 12 The blues
  (12) · 13 Jazz (23) · 14 Opera (20) · 15 Musicals (15) · 16 Instruments of the world (19) · 17 World music styles (20).
  `mus78Record()` takes `musUnitRecord()`'s record and adds the cards and stages; `starterVer` 2, so a family's copy gets them
  only by Mom's tap on ＋ Add the new stages. Stages 1–10, their pictures and `gradeStart` are untouched (where a new 7th or
  8th grader starts belongs to the grade starts table; suggested: 7th at 11, 8th at 14).
- **A person's back**: says "composer" when the person wrote music. A singer, a player who did not compose, a team and a living
  person carry the name inside the back instead, so the notebook's look-back box (LBK, which asks "Who was …?" of a composer
  and "what does … mean?" of anything else, and skips a back that says the name again) leaves the card alone.
- **The 12-bar blues card's back holds the chord order and the AAB blues verse card the verse shape**, because the notebook
  page asks for both. Change a back and the page's ask must still be answerable from it.
- No card name is a word with a built-in back or a name another unit's deck uses (checked against every starter unit when
  written; the test checks the built-in backs).
- No picture on the new cards; no recordings, as before. Source read for what belongs in 7th and 8th: the Core Knowledge
  music teacher guides for grades 7 and 8.
- Notebook side: NOTES_notebook_hub_blocks.md § NB_MUSIC78.

## PKVOCAB

(New block, 2026-12-23.) Dad 2026-12-23, of the new units: "should any of these have a prek and kindergarden level" … "and
coordinating notebook pages go". First Vocabulary gets four easier stages in front of its three, and a weekly notebook page.
Test `test_pk_vocab.js`; fixture `test_fixtures/pk_vocab_out.js` (.out + .nb, controlChain "2026-12-23p"). index.html block
right after `// LOOSEDECKS_END`; it wraps `STARTER_UNITS.first_vocabulary` (LOOSEDECKS' record is built, then `picvAdd` adds
to it) and changes one LOOSEDECKS line (looseFrontier looks from Stage 1 up).

- **Stages −4 … −1** (never 0: the app reads 0 as "no stage"): Opposites (16), Where words (12), Feelings words (8), Doing
  words (8). Every move in the app goes by stage number (`s.n > current`), so numbers below 1 put them in front with no new
  machinery: ➡ from −1 lands on Stage 1, and a kid already on Stages 1–3 keeps stage, cards and place. The Story Words and
  Science Starters Pre-K–K levels use the same way. The lines that print "Stage N" are not changed here ("Stage -4" reads
  oddly; one shared follow-up after the three merge).
- **Deck "Picture Vocabulary"** (flip, two new at a time, families of four) — not "Vocabulary", so no older child's deck or
  Word meanings page picks the words up. Backs are 24 letters or fewer so Fact time (FT_MIN_BACK) never reads one out, and no
  back uses its own word.
- **Pictures** on the record's visuals: an emoji, or for the where words `picvWhereSvg(word)` (a red ball and a yellow box;
  three blocks for top / middle / bottom) as `{svg:"data:image/svg+xml;utf8,…"}`. notebooks.js holds the same drawing function
  (the notebook loads on its own); the test keeps the two equal.
- **A family that already added the unit**: starterVer 1 → 2, so the row shows ＋ Add the new stages (STARTERUP). It writes the
  deck, 44 pictures, 4 stages and the version inside the unit; no kid gets a card.
- **Known side effect**: the Start form picks the lowest stage first, so a new kid's form opens on "−4. Opposites (Pre-K–K)"
  until Mom picks another stage.
- Words were chosen from what Pre-K and K standards ask for (Head Start's early learning goals for vocabulary; kindergarten
  L.K.5: opposites, acting out verbs; K.G.1: above, below, beside, in front of, behind, next to), from memory, not a web check.

## NB_PICVOCAB

- The weekly **Word Pictures** page (notebooks.js, block right after NB_VOCABPAGE_END) for a child with Picture Vocabulary cards.
  Pre-K / K notebooks only (Julian's, the picked looks, the starter daily notebook). No reading or writing by the child: a
  grown-up reads each line. Three boxes: circle the right picture (up to 3 words; the word's picture beside another of the same
  kind), draw it (2; a box, table or blocks to draw the ball on for where words, an empty face for feelings), show it (up to 4,
  a star to color).
- `picvWeek(ctx, wn)`: up to 6 of the child's own cards, up to 3 being learned first, learned ones taking turns by week; a
  parked card is skipped; null with no cards, so every notebook prints as before. Doing words are never in "circle it".
- `PICV_WORDS`: word → [kind, picture, the other picture, show-it line, own draw-it line]. Must hold exactly the unit's 44 words
  (test). A word Mom added to the deck gets "Draw it" and "Show me or tell me" only.
- The grown-up guide gets one page: how to use it, this week's words, which picture is right. Two hook-up lines, each names `picvw`.

## SAMECARD

(New block, 2026-12-24.) Andrew, on the units that overlap: "i think we actually need to merge these overlaps and make sure
current families have credit for what they have done", and "it will be messy but messier the more things we add the worse it
will get". One card, one home.
- A child's card is saved by deck + name, so two units that list the same deck and name already share it. `SAME_CARDS` lists
  the things taught under two decks (animal groups, Earth and land words, rock and animal words); each row is one thing and
  every [deck, name] it goes by. Names match without regard to capitals. A new unit with a double adds its row here.
- `_ustApply` (wrapped): a stage's card whose twin the child holds (ladder, learning, parked, or their word bank) is left out,
  by passing a copy of the unit without it. A stage that would be left with nothing starts as before.
- `unitStageStatus`, `sdoneIs` (wrapped): a twin on the ladder counts as on the ladder, a twin being learned as learning.
- Reads only. No saved card, score or place is moved or removed; a child who already has both twins keeps both.
- Not covered: notebook pages still ask only the cards of their own deck. Test: `test_same_card.js`; fixture
  `test_fixtures/same_card_out.js` (older tests that pin `sdoneIs` or the "Animal Groups" deck name take it out first).
- 2026-12-25, 5th–6th follow-up (Adrienne: "make sure all is hooked up to the lower subjects"): eleven rows added after the new
  stages were compared back by back. Geography + Science: equator, elevation, glacier. Geography + Vocabulary: coast, cliff.
  Science + Vocabulary: climate, variable, evidence, melt, migrate, transparent. valley and habitat gained their Vocabulary twin.
  Not rows (same word, another meaning): effort, reflect, switch, grow, solid. 50 rows.

## VOCAB56

- First Vocabulary and Word Skills grow up to 5th and 6th grade (Adrienne 2026-12-25, the 5th–6th build list, piece 7). index.html
  block right after `// VOCAB34_END`. It adds its rows to VOCAB34's own tables (`V34_SETS`, `V34_SKILLS`), so `v34Add` still
  builds the whole unit and `v34Word` / `v34Other` answer for the new words. One VOCAB34 line changed: `v34Other`'s grade split
  (5th, 6th and the upper study words each keep to their own wrong choices).
- **Stages 16–20** "5th grade words", **21–25** "6th grade words": ladders/word_of_day.json levels g5 and g6, as VOCAB34 does it.
  A word an earlier stage holds (about forty: abundant, peril, scrutinize …) is not written again, so a late 6th grade stage is
  as short as 13 words. test_vocab56.js holds every row equal to the ladder file.
- **Stages 26–27** "Upper study words": the built-in 6th grade Vocabulary list (`MAST_LINCOLN_BANK.Vocabulary`) less the twelve
  words an earlier stage holds. Backs are `MAST_VOCAB_DEFS`' own. All 40 of his words are cards of the unit. His hook-up row is
  NOT here (the 5th–6th shared thread writes the hook-ups); it can be a getter like VOCAB34's, e.g. `v34Frontier(u,kid,16)`.
- **Word Skills, 5th–6th** (one family a stage, 16–27): kinds of context clues, shades of meaning, adages and sayings, homographs
  (the g5 ladder's five two-meaning words), 5th grade synonyms and antonyms, personification, hyperbole, analogies, connotation,
  6th grade synonyms and antonyms, Greek and Latin parts in big words, looking words up. The g6 ladder's five two-meaning
  words (harbor, grave, conduct, novel, contract) are in no deck yet.
- **The lower level** (2nd–4th grade skills no unit had), on the stages where Word Skills already runs: Stage 4 beginnings of
  words, 5 endings of words, 6 using a dictionary, 9 dictionary and thesaurus, 10 Greek and Latin word parts. STARTERUP hands
  a stage's new cards to a kid who was already given that stage's Word Skills cards (end of the list); a kid placed past a
  stage is not handed them. A family name is never used on two stages (the test holds it).
- **Card kinds `v56Ask` knows by the front:** `a + b` (back `word: meaning`; the parts put together must spell the word),
  `ABC order: a or b`, `which is stronger: a or b`, `kinder word: a or b`, `… is to … as … is to` (back `word (how they go)`).
  Anything else in these families is asked as "What does “…” mean?". `window.haVocab34.ask` is `v56Ask` from here on; an older
  card still goes to `v34Ask`.
- **Nothing in two decks.** A part card (`un + lock`) is not the Word Roots card `un-`. The Greek and Latin part cards start with
  a part the Word Roots unit teaches (the test holds it), which is the link between the two units.
- **Word Roots:** its record gains `family:"words"` and `flowAfter:{unit:"first_vocabulary",stage:10,level:"most"}` (wrapped here,
  the id spelled in two halves so the unit's own tests still find it where they expect). UNITFLOW then starts Word Roots after
  the Greek and Latin word parts stage, never for a kid with roots of their own. Finding: of the built-in 6th grade roots, 29
  of 30 are already Word Roots cards (20 under a dash spelling, which WRATTACH handles); only `omni` is not. Not added here:
  WR_OUR_WORDS holds "omni-" as a family's own word, so a new card would change that hook-up's plan.
- starterVer 3 → 4. No grade start here. Test: test_vocab56.js; fixture test_fixtures/vocab56_out.js (vocab34_out runs it first).

## VOCAB34

- First Vocabulary grows up to 3rd and 4th grade (Andrew 2026-12-24, the 3rd–4th grade build list, piece 6). index.html block
  right after `// PKVOCAB_END`; it wraps `STARTER_UNITS.first_vocabulary` once more (`v34Add`) and changes no other line.
- **Stages 4–8** "3rd grade words", **9–13** "4th grade words": the Word of the day ladder's words (ladders/word_of_day.json,
  levels g3 and g4), 24 groups of five per grade in the ladder's order, five groups to a stage. `V34_SETS` holds word, meaning,
  synonyms and example sentence; test_vocab34.js holds every row equal to the ladder file. If the ladder file is rebuilt, rebuild
  the table (the test says which rows differ).
- **Stages 14–15** "Science and study words": the built-in 4th grade Vocabulary list (`MAST_ELLIS_BANK.Vocabulary`) less the six
  words the ladder already has. Their rows carry no meaning: the back is `MAST_VOCAB_DEFS`' own.
- **One card per word.** A word the Vocabulary deck already holds (12 ladder words sit on Stages 1–3) is not added again. A word
  `MAST_VOCAB_DEFS` has a back for keeps that back (a back is saved by the word alone, so another back would change the other
  deck's card of the same name: melt, solid, scarce, observe …).
- **Word Skills** side deck (`side:true`, WFSPELL's rule) on Stages 4–13: `V34_SKILLS`, [front, back, 1 = names the idea].
  Fronts: "a synonym for X", "the opposite of X" (X a word of the same stage), "two meanings: X" (back "A · B"), or the saying
  itself. No . # $ [ ] / in a front. The ladder's ten two-meaning words live here, not on the Vocabulary deck.
- A family's copy gets it by ＋ Add the new stages (starterVer 2 → 3): 267 Vocabulary cards, the deck, 12 stages; no kid write.
- The 4th grader's hook-up row is a getter added to `UA_ATTACH.first_vocabulary` (Howe only): stage = `v34Frontier(u,kid,9)`,
  the first stage from 9 up with a Vocabulary word not on his ladder; fill + backs + keepLater + strayOk + newDeckStyle. To
  land him on his own words instead, change the 9 to 14.
- `gradeStart` on the record: 3rd grade → Stage 4, 4th grade → Stage 9 (both `later`), for the one-tap start once it covers
  those grades.
- `window.haVocab34 = { word, other, ask, deck }` is what the notebook reads (NB_VOCAB34).

## NB_VOCAB34

- The weekly **Word Meanings** page for the 3rd–4th grade library notebook (notebooks.js, block right after NB_PICVOCAB_END).
  `v34Week` returns vcWeek's shape, so NB_VOCABPAGE's `vcBody` / `vcLbPage` / `vcLbAnswers` draw it. Three NB_VOCABPAGE lines
  changed: the library hook-up (`v34Lib(band, ctx, wn)` for any band but 1-2), the guide line (`vcw.ways`), the answers page
  (`w.how`).
- Parts: match (a meaning that names its own word has the word left out), Which one? (the word's example sentence with a gap,
  or the word that means almost the same; up to two Word Skills cards as questions from `haVocab34.ask`), two sentences to
  write, a drawing. A full page gives up an ask so the drawing box keeps room (`tall() > 14`).
- A Stage 1–3 word keeps its VC_WORDS asks. Without `window.haVocab34` a word gets a sentence and a drawing only.
- Lucy's notebook and the 1st–2nd band still use `vcWeek`: a child there who reaches Stage 4 gets a sentence and a drawing for
  those words (not the new asks).

## CIVECON

🏛️ Civics & Economics Path (Adrienne 2026-12-28, the 7th–8th grade readiness check, piece 12 of its build list). A NEW starter
unit, `civics_econ_path`, for 7th and 8th grade: eleven stages, seven of civics (why we have government · three branches,
checks and balances · how a law is made · the courts · rights and duties · elections · state and local government) and four of
economics (scarcity and choices · supply and demand · trade · inflation and the whole economy).

- **index.html `CIVECON`** (right after `BEFOREALG_END`, so outside the STARTER_UNITS region; it registers itself in
  `STARTER_UNITS` and `STARTER_HOWTO`). Two flip decks of its own, "Government" (125 words, stages 1–7) and "Economics"
  (75 words, stages 8–11); a card is a word, its back the meaning. Reads only.
- **Shared, never repeated** (`CE_SHARED`): all 33 "Civics" words and 7 "Amendments" of the United States Path, and 9 "Money"
  cards of the Money Path, listed on those decks by exact name with exact back, so they are the same cards. The test holds each
  equal to us.js and to the Money Path's record: if one of those backs is reworded, reword it in `CE_SHARED` too. Imports and
  exports are left to the Geography Path.
- **A word here must not be the name of any other unit's card** (a child's backs are kept by card name). That is why some are
  longer than the textbook's word: "congressional committee", "trial evidence", "labor as a resource", "consumer demand",
  "market supply", "market shortage", "business competition".
- **Joins by its own record**: `family:"world"` (Units tab family, survey row "Our country and world"), `gradeStart` 7 and 8 at
  stage 1, and one row on `PLC_NOCHECK` ("civics econ"). The 🌱 button and the weekly feed stop at 6th grade; the 7th–8th
  grade starts piece adds the unit there.
- **notebooks.js `NB_CIVECON`** (right after `NB_WORLDHIST_END`): the weekly "Civics and economics" page, tagged "week" (it
  takes its turn with pages a day). Match (up to six of the child's words to their meanings) · Think it through (two problems
  from `CE_ASK`; a problem prints only when the child has every card it leans on) · Use it · Find it in real life. Two hook
  lines that call `ceNbPages`: the library notebook (every band; the grown-up guide gets the answers) and the 6th grader's own.
  `CE_NB` is the unit's own words by stage, held equal to `CE_STAGES` by the test: a card added to a stage is added there too.
- **Side effect to know**: a child who reaches stage 7 holds Money cards, so the notebook's Money sense page can print for them
  even when the Money Path itself is not on.
- Tests: `test_civ_econ.js`; fixture `test_fixtures/civ_econ_out.js` (controlChain "2026-12-28c").

## HSPATH
⛑️ Health and Safety Path (Andrew 2026-12-24, the report's "Missing subjects" list: "what would you do" cards, a weekly habits
page, sensitive stages off unless a parent turns them on, one stage on passwords and staying safe online). index.html, right
after STAGEFRONT_END (outside STARTER_UNITS_START..END: the block sets `STARTER_UNITS.health_safety_path` and
`STARTER_HOWTO["Health and Safety"]` itself). Test: test_hs_path.js. Fixture: test_fixtures/hs_path_out.js.
- One flip deck, "Health and Safety", 131 cards, two new at a time. Stages: −2 Healthy me, −1 Safe me (Pre-K–K: a picture and a
  rule a grown-up reads; Fact time's Ask leaves off the last key word, pinned per card in the test) · 1 Healthy habits,
  2 Staying safe, 3 Getting help (1st–2nd) · 4 Good choices, 5 Feelings and friends (3rd–4th) · 6 Safe online and passwords
  (3rd up) · 7 My body belongs to me, 8 Saying no to tobacco, vaping and alcohol, 9 Growing and changing (a parent's choice).
- Card names are Firebase keys: no `. $ # [ ] /` (so "9-1-1", and a question is one sentence). No name is a card name of any
  other ready-made unit (a child's backs live in one list keyed by the front; the test checks all units).
- Parent's-choice stages = `sideOnly:true` + `openFrom` (7 from any stage; 8 and 9 once the child's own place is Stage 4+).
  The unit wraps `geoxNext`, `geoxSide`, `geocSides` and `unitStageStatus` FOR THIS UNIT ONLY (`hspIs`): `hspPathNext` finds
  ➡'s stage from the cards the child holds (`hspPlace`), not from `kidStage.from`, so two side stages in a row still return to
  the path; `hspSides` lists the buttons; a stage "already done" never skips into a side stage. Every other unit gets the
  old answer (test walks the Geography Path both ways).
- Science Starters is shared, not repeated: no card named healthy / germs / teeth / exercise / sleep, and the "Science" deck
  is NOT listed on this unit (starting a stage would set that deck's card style for a child who already has it).
- One shared line: the drill's `_learnFlip` names the deck. Adding a card to a Pre-K–K stage means adding its row to
  notebooks.js `HSP_NB_PK`; adding one to Stages 7–9 means adding its name to `HSP_NB_SIDE` (the test holds both).
- Not in any one-tap start (PKUNITS / GRADEUNITS / UNITFEED). Ellis's and Lincoln's own notebooks have no page for it.
## HS56
⛑️ The health unit goes on for 5th and 6th grade (Adrienne 2026-12-25, "Build all five pieces" to the check of the all-grade
units for 5th–6th holes; piece 2). index.html, the last thing inside HSPATH (right before HSPATH_END: test_frac_path pins what sits in front of FRACPATH). Test: test_hs56.js. Fixture: test_fixtures/hs56_out.js
(hs_path_out.js calls it first; test_hs_path.js reads the tree without it).
- `hs56Record` wraps `hspUnitRecord`: 100 new cards pushed after the 131 (order 132 up), six stages added, starterVer 2. Nothing
  below Stage 10 changes. A family's copy gets the stages through ＋ Add the new stages (STARTERUP).
- Stages: 10 Feelings and stress, 11 Choices and saying no, 12 Food labels and staying well, 13 First aid, emergencies and home
  alone, 14 Online for older kids (5th–6th) · 15 When a worry is too big (a parent's choice: `sideOnly`, `openFrom:10`).
- No function is wrapped: HSPATH's next-stage rules read sideOnly / openFrom off the record, so ➡ goes 6 → 10 and never to 15.
- Every card is a question; no name is a card name of any other ready-made unit (the test checks all units). Money cards on
  scams may come later: this block's are "What is an online scam?" and "What is a phishing message?".
- Grade starts are NOT here: GRADE56 owns the 5th–6th rows (told: both grades start at Stage 10). The record's family
  ("health") already files the unit under the survey's Health and safety row and the Units tab family.
- The warning-signs words (depression, anxiety, 9-8-8) are in Stage 15 only; the test holds Stages 10–14 free of them.



## HS78
⛑️ Health for teens: the health unit goes on for 7th and 8th grade (Adrienne 2026-12-28, the 7th–8th grade build list, piece
15). index.html, the last thing inside HSPATH (right after HS56_END, before HSPATH_END). Test: test_hs78.js. Fixture:
test_fixtures/hs78_out.js (hs56_out.js calls it first; test_hs56.js reads the tree without it).
- `hs78Record` wraps the record as it stood (`hs78RecordWas`): 98 new cards pushed after the 231 (order 232 up), six stages
  added, starterVer 3. Nothing below Stage 16 changes. A family's copy gets the stages through ＋ Add the new stages.
- Stages: 16 Taking care of my mind, 17 Healthy friendships, 18 Food, sleep and a growing body, 19 Social media and me
  (7th–8th) · a parent's choice (`sideOnly`, `openFrom:16`): 20 When someone is in real danger (eating disorders, self-harm,
  thoughts of suicide, 9-8-8), 21 Pressure, pictures and dating.
- No function is wrapped: the unit's next-stage rules read sideOnly / openFrom, so ➡ goes 14 → 16 and never to 20 or 21.
- The hard words (eating disorder, self-harm, suicide, 9-8-8, private picture, dating, consent) are in Stages 20–21 only;
  the test holds Stages 16–19 free of them, and holds Stage 20 free of any method or number to copy.
- Grade starts are NOT here: the 7th–8th grade starts block owns those rows (told: both grades start at Stage 16).
  The record's family ("health") already files the unit under the survey's Health and safety row and the Units tab family.
- A new card's name must not match a chart row written for a younger child (notebooks.js HSP_NB_HABITS: "online",
  "scrolling", "screen time", "bedtime", "fall asleep", "calm down" …); the test walks twelve weeks to check.

## WORLDHIST

🏺 World History Path (index.html, right after USNB_END; Andrew 2026-12-24, "get all the things built", on the 3rd–4th
readiness report's missing subjects). One starter unit, `world_history_path`, twelve stages in time order, any child starts at
stage 1:
1 First people & first cities · 2 Ancient Egypt · 3 Ancient India & China · 4 Ancient Greece · 5 Ancient Rome ·
6 Vikings & the Middle Ages · 7 Empires of Asia & Africa · 8 The Americas before Columbus ·
9 Renaissance, Reformation & Exploration · 10 Revolutions & new ideas · 11 The early 1900s & the World Wars ·
12 The world since 1945.

- The grade on each stage (`grade` in `WH_STAGES`, also in the unit's description) is where the Core Knowledge Sequence puts
  that period (its full K–8 History and Geography document: 1st Mesopotamia and Egypt · 2nd India, China, Greece · 3rd Rome,
  Vikings · 4th Middle Ages, Islam, African kingdoms, China · 5th early Americas, exploration, Renaissance and Reformation ·
  6th Enlightenment to the Industrial Revolution · 7th the World Wars · 8th the world after 1945). The one-page "at a glance"
  chart reads one grade low when its columns are scraped; don't use it. The grade is a guide only: the path is in time order.
- The block sets everything itself and shares no line with another feature: `STARTER_UNITS[WH_UNIT_ID]=whUnitRecord` and
  `STARTER_HOWTO["World History"]` (only when none is set).
- **Who, where and when.** One **World History** flip deck (125 cards). A card is `[name, "p"|"t", who or what, where, when,
  sort year, picture]`; the front is the name, the back is `Who:` / `What:` … `· Where:` … `· When:` … (`whBack`). Names are
  never questions and hold no `.`.
- **The United States Path is shared, not repeated.** A bare name in a stage's list is one of that path's own cards
  (`WH_SHARED`: World War I, World War II, Cold War, Moon landing, Fall of the Berlin Wall). They are listed on the
  **U.S. History** deck with the backs us.js has, so they are the same cards (deck + name), with the same progress, in both
  units. test_world_history.js holds the backs equal to us.js. American history itself stays in the United States Path.
- Notebook: `nbInsert:false`. notebooks.js **NB_WORLDHIST** (right after UNITKEEP_END) prints one weekly "My timeline" page for
  a child with World History cards, in all six notebooks (one `whNbPages(...)` line each, right after the unit pages): the
  child's cards in time order with the ones being learned left blank (date printed, name to write, word bank), who / where /
  when lines for the cards being learned, "what happened first" (four learned cards to number), a draw box. The child's United
  States Path cards inside the same years stand on the line marked "★ in America" (`WH_US_TL`). `WH_TL` = the unit's names,
  sort years and short dates, held equal to `WH_STAGES` by the test. The 📚 library notebook's parent guide gets the answers.
- Not done: no day pick for the page in the 📄 Extra pages menu (WEEKPAGEDAYS), no pictures beyond emoji, no map work, not on
  the one-tap grade start or the weekly unit feed, Burris / DeWalt copies.
- Test: test_world_history.js. Fixture: test_fixtures/world_history_out.js (`out` + `nb`, controlChain "2026-12-24w").
- A World History card's name must not be the name of a card in any other starter unit (backs share the child's definitions
  map by card name): the Geography Path already has Nile River, Parthenon, Colosseum, Great Wall of China and Machu Picchu,
  which is why the cards here are "Farming by the Nile", "Temple of Athena", "Gladiators", "First Great Wall" and "Inca stone
  city". The test checks every name against every other unit.

## WHDEEP

💡 World History for older kids (Adrienne 2026-12-25, "Build all five pieces", on the check of the all-grade units for
5th–6th grade holes). Three parts, one pull request.

- **index.html `WHDEEP`** — the last piece inside the WORLDHIST block. It wraps the unit's record (`whdRecord`), so no older
  line changes: 21 more who/where/when cards on the World History deck (`WHD_MORE`: Japan of the shoguns in stage 7, Early
  Russia in stage 9, and in stage 10 Russia's empress, France in revolution, Life in the factory age, Freedom in Latin America,
  Japan opens), added after the deck's own cards so no order changes; and a side deck, "Why It Mattered" (`WHD_WHY`, 30 cards
  on stages 7–10, flip, one new card at a time, `side:true` so it never holds a stage back). A why card's front is a name,
  "Why the printing press mattered"; the back is one true reason. starterVer 3: a family that has the unit taps ＋ Add the
  new cards. A child at or past a stage gets that stage's new who/where/when cards after what is there; a why card comes
  with the next stage the child starts (the catch-up gives a new deck's cards only from the next stage on).
- **United States Path (USWEST)** — 15 cards in `tools/build_us_js.py`, so in `us.js` (rebuilt; the photo files are byte for
  byte as before): Stage 8 Westward gets Erie Canal, The Alamo, Manifest Destiny, Texas joins the Union, Pony Express,
  Homestead Act, Battle of the Little Bighorn, Oklahoma Land Rush, and a Newcomers group (Irish and German newcomers);
  Stage 9 gets a Coming to America group (Great wave of immigration, Chinese Exclusion Act, Angel Island, Great Migration,
  Immigration Act of 1924, Immigration Act of 1965). Pictures are map pins, three routes and six new drawings in
  `tools/us_runtime.js`; no new photo. `US_PATH_SHIP.ver` 5; "ready at" keeps its share (22 of 25 → 30 of 34, 23 of 26 → 28
  of 32) and `STARTERUP_WAS.us_path` lets a family's copy take the new numbers with ＋ Add the new cards.
- **notebooks.js `NB_WHDEEP`** — the last piece inside NB_WORLDHIST, plus two marked hook lines. The new cards stand on the
  My timeline page (`WHD_TL`), eight more United States Path cards can stand on it "in America", and a child with why cards
  gets a "Why did it matter?" box (the cards being learned, up to two; else one learned card taking its turn). The reason is
  never printed on the child's page; the library notebook's grown-up page has it.

How another stage gets a why side: add a `[stage, [...]]` row to `WHD_WHY` and bump starterVer. Nothing else is needed: no
new stage and no new page, so the survey row, the grade starts, the weekly feed, unit families and pages a day are as before.

Not done: no why cards for stages 1–6 and 11–12; no cause-and-effect matching on paper; pictures are emoji; not seen on a
device or on paper. Test: `test_wh_deep.js`; fixture `test_fixtures/wh_deep_out.js` (test_world_history, test_faith_cards
and test_wf_spell take it out first).

## SHAPESANG

(New block, 2026-12-24.) Andrew 2026-12-24, on the 3rd–4th grade readiness check's build list: "send out tons of sessions and get
all the things built and done". The list moved measuring angles out of the measuring piece and onto the Shapes Path as stage 6.
Test `test_shapes_ang.js`; fixture `test_fixtures/shapes_ang_out.js` (in the control chain; its `nb()` also takes notebooks.js
SHAPESANG and OLDERUNITS out).

- **SP_STAGES** gets stage 6 **Measuring angles** (4th grade: an angle is a turn, measured in degrees with a protractor): Turns =
  Quarter turn, Half turn, Full turn; Straight angle & protractor = Straight angle, Protractor; Read the protractor: small angles =
  30, 45, 60 degrees; big angles = 90, 120, 135, 150 degrees. Twelve names in the same "Shapes" deck, two at a time.
- **The block** (right after SHAPESUP_END, before `SHAPE_SIDES_START`): `ANGDRAW_START … ANGDRAW_END` is the drawing code
  (`angDraw(name, S)` → the inside of an 80 × 80 svg, or null; `angProtractor(deg, S, blank)`, `angTurn(deg, S)`, `angDeg(name)`),
  the same text in notebooks.js SHAPESANG (the test compares them). `spAngVis(name, px)` is the drill's picture; one hook line at
  the end of `mastShapeVis`, after `spGeoVis`. The numbers on a protractor are drawn on top of the arms, so an arm never hides
  the number it points at.
- **starterVer 2 → 3** and one more sentence in `desc`: a family's copy is offered ＋ Add the new stages (STARTERUP), only on
  Mom's tap. Until then nothing changes for any kid.
- Strand: every stage 6 family is "flat" (NSSHAPES `strandOf` unchanged), so games and sprints read them with the flat forms.
- Not done: no "Degree" or "Vertex" card (no picture that is not also another card's); no tap drill for reading a protractor.

## GEOMAPS

🧭 Geography Path Stages 12–15 — Map skills, Landforms, US regions, My state — four side stages for 3rd–4th grade (Andrew 2026-12-24,
the 3rd–4th build list, piece 11; "merge these overlaps and make sure current families have credit"). index.html `GEOMAPS`
(right after `GEOCOMM`), notebooks.js `NB_GEOMAPS`. Test: `test_geo_maps.js`; fixture `test_fixtures/geo_maps_out.js`
(`test_geo_community.js`, `test_geography_path.js` and `test_starter_update.js` take it out first).

- **Shared cards.** A stage can share a card with the stage that owns it: `stage.also = ["Deck|card name", …]`. `geomShare` (one
  hook in `_ustCards`) returns the shares first (marked `_shared`), then the stage's own cards. It is the same card in the same
  deck, so credit runs both ways. `_geoxGiven` counts only a stage's OWN cards, so a kid who already holds every shared card
  is still offered the stage. Any unit's stage may use `also`.
- **New cards (29).** 7 map words + 6 landform words on the Geography deck, 13 on `US Regions`, 3 on `My State` (questions that
  name the family's own state; backs from `GEO_REGION_OF`, `geoNeighbours`, `GEO_STATE_CODES`). "landform" is Science Starters'
  card and is not written again. The rest of "my state" (bird, flower …) is the family's, on the notebook page.
- **Keep your place.** 12–15 are `sideOnly`, `openFrom:1`, `pick:"3rd–4th"`. Stages with a `pick` show in ONE menu on the kid's
  row (`geomPickHtml`), not as buttons. `geomKeepPlace` (hook in `unitStageMoveUp`): side stage → side stage keeps `from` as the
  path stage, so ➡ still goes back to the path.
- **Paper.** While a kid is on 12–15 the unit insert reads that stage's cards (`geomNbDeck`, through `geocNbDeck`). The weekly
  "Maps and My State" page (library notebooks) prints up to three boxes from the cards held: compass rose, map scale,
  latitude/longitude grid, landform match, states by region, my state. `GM_REGIONS` must equal `GEO_REGIONS` (the test holds them).
- **Existing families** get it by ＋ Add the new stages (starterVer 6 → 7): no kid write.
- **Not done.** Ellis's / Lincoln's / Lucy's / Pre-K notebooks have no Maps and My State page; no region map picture; the twins
  with Science Starters (mountain, river … in both units' decks) are the 3rd–4th notebook thread's shared-credit table.

## GEO56

🌐 Geography Path Stages 16–21 — Finding places on the globe, Time zones, Climate and kinds of land, World regions, People and
places, Great lakes and deserts — six side stages for 5th–6th grade (Adrienne 2026-12-25, the check of the all-grade units
for 5th–6th holes: "Build all five pieces"). index.html `GEO56` (right after `GEOMAPS`), notebooks.js `NB_GEO56` (right after
`NB_GEOMAPS`). Test: `test_geo56.js`; fixture `test_fixtures/geo56_out.js` (`geo_maps_out.js` takes it out first, so every
older Geography test does).

- **One block, no line outside it.** The block wraps the 3rd–4th stages' helpers and keeps the one before: `geomAdd` (the
  record), `geoxNext` (➡), `geomPickHtml` (the menu), `geomNbDeck` (the notebook insert). The record line itself still says
  starterVer 7; the wrap sets 8. A later stage on this unit wraps `geomAdd` again the same way.
- **Lower level, hooked up.** Each stage shares the globe and map words of Stages 2, 4, 11, 12 and 14 through `stage.also`
  (`G56_ALSO`), so a child who starts here in 5th grade is given them and a child who has them keeps credit.
- **New cards (114).** 16 + 19 + 22 on the Geography deck (stages 16, 18, 20), 19 on `Time Zones`, 17 on `World Regions`, 21 on
  `Lakes & Deserts`. No name is a card of any other ready-made unit (the test builds them all). A lake or desert back starts
  with its continent and a `;` (the paper reads the continent off it).
- **➡.** `pick:"5th–6th"`, `sideOnly`, `openFrom:1`. A child who came from the path goes back to it. A child who STARTED on one
  (no `from`) goes on to the next 5th–6th stage not yet given, then to the path. One menu for each pick on the kid's row.
- **Paper.** `NB_GEO56` wraps `gmWeek`: eight more kinds of box (globe lines, four-quarter coordinates, time, climate belts,
  land words, world regions, people words, lakes and deserts) join the 3rd–4th kinds on the one weekly page, still three a
  week. A week with only 5th–6th boxes is headed "Maps and My World"; the page's tag stays "Maps and my state". Lincoln's
  notebook prints the page in its colours (`g56ThemePage`), answers on a grown-up page.
- **Existing families** get it by ＋ Add the new stages (starterVer 7 → 8): no kid write.
- **Not done.** The one-tap grade start still puts a 5th grader on Stage 6 and a 6th grader on Stage 7 (the grade start block
  belongs to another piece; Stage 16 is the place to start them). No map pictures on the new cards (emoji only). Ellis's,
  Lucy's and the Pre-K notebooks have no maps page.

## SVYWRITE · Set up school starts the Writing path and the Cursive path

🧭 "Writing and handwriting: use yours" really starts something (Adrienne 2026-12-26: "5th to 6th what do we need to do to get
it higher", "lets get new families higher"; the walk as a brand-new 5th–6th family, 2026-12-25, row 10).

- **Why.** No ready-made unit is filed under writing. Ours is two notebook-only paths with their own switches, so the survey
  row said "Nothing ready-made planned" and Save switched on nothing.
- **Survey** (`SVYWRITE`, a marked piece at the end of `SETUPSURVEY`). For a child whose Writing row is "Use yours" and whose
  "Start these" box is ticked, Save switches on the Writing path and, for work planned for 3rd to 6th grade, the Cursive path.
  The grade is the row's "Work planned for" grade when Mom moved it, else the child's grade. `svyStartPlan` and `svySave` are
  wrapped; the Subjects row and the plan screen's two "Starts:" lines each gained one call. The piece writes nothing itself.
- **The doors** live in the paths' own blocks: `nbWrPathStartPlan / nbWrPathStart` (WRITEPATH; `WRITEPATH_GRADE_STEP`: 1st → 1,
  2nd and 3rd → 3, 4th → 6, 5th → 8, 6th and up → 10; nothing for Pre-K and Kindergarten) and `nbCursiveStartPlan /
  nbCursiveStart` (NBCURSIVE; `NBCURSIVE_GRADES` 3rd–6th, step 1). Writes are the blocks' own one-field writes: `step`, then `on`.
- **Never changed:** a path that is already on; a step Mom saved before (only the switch is written). A child already using
  the app opens with the box unticked, as before, so nothing starts for them unless Mom ticks it.
- **Adding a step to either path:** check the table in that path's block. `test_svy_write.js` fails when a starting step is
  not the first step whose printed grade guide reaches the grade.
- **Tests.** `test_svy_write.js`. `test_writing_path.js`, `test_writing_path_56.js` and `test_nb_cursive.js` take the survey
  out first (it names the doors). `test_fixtures/nb_cursive_out.js` now cuts its block by the marks.
- **Not done.** The 🌱 one-tap button on the Notebooks page and the weekly feed do not switch the paths on. The survey has no
  "already writes cursive" question: a child who does can be moved to a later step, or switched off, on the Notebooks page.

## 📚 SVYBOOKS — set-up knows the books already in the app (2026-12-27)

Her words: "I think the app should recognize what books they already have in curriculum. So if the app already has the information once,
they shouldn't need to do it again." A marked piece inside `SETUPSURVEY`, after `SVYGAPS`. Test: `test_setup_books.js`.

- **Found, not asked.** `svbFind(kid)` reads every Curriculum subject and Family time subject with the lesson the child is on. A family that
  has any gets one more screen, "Your books" (step `"b"`), between the children and the subjects. A family with none keeps the four screens.
- **Matched by name** (`svbMatch`, `SVB_WORDS`): one row fits → that row; none or two → one line asks. Nothing is guessed.
- **The rows follow** (`svbApply`): a book → "We have our own"; a book and a unit of ours that is on → stays "Use yours". Notebook questions a
  child gets now are kept ("Yes, a little"). Finished and paused books do not count; spelling alone does not answer Reading.
- **Lessons** can be put right for a plan-backed book, saved through `_ceMarkDoneApply` / `lidUnfinish`, with one Undo on the last screen. Other
  books open their own card. "＋ Add a book" is the Curriculum page's Add a subject sheet, raised over set-up.
- **A child with books, in a family that already uses the app, counts as already going**: "Start these" is not ticked for them.
- **Writes** `notebookSettings/<kid>/setup/book/<subject key>` = row | "other" and `…/setup/both/<row>` = true, only for what Mom picked.

## PLANPATH · the Planning path (planning and study skills)

Adrienne 2026-12-28, the 7th–8th build (piece 19 of the readiness report): a NEW notebook-only path, like the Writing path.
Six steps; the lower ones are the catch-up for younger children.

| Step | Name | Grade guide | Pages a week |
|---|---|---|---|
| 1 | My week list | 3rd–4th | Plan my week (list) |
| 2 | How long will it take? | 4th–5th | Plan my week (guess and real time) |
| 3 | Plan my week with due dates | 5th–6th | Plan my week (due table) |
| 4 | Big jobs in small steps | 6th–7th | Plan my week + My big job |
| 5 | Notes and a summary | 7th–8th | Plan my week (with big job strip) + Notes and summary |
| 6 | My own progress graph | 7th–8th | Plan my week + Notes and summary + My progress graph |

- notebooks.js `PLANPATH` (prefix `psk` / `PSK_`), right above `WRITEPATH`; one guarded call in `generate()` after the Cursive
  path's, one export line (`HoweNotebooks.planPath.steps`). Reads the app only through `window.haPlanPathOf(kid)` or `ctx.planPath`.
- index.html `PLANPATH` right after `NBCURSIVE_END`: the card (wraps `nbAmPathCardHtml`, so it sits under the other path cards),
  one-field writes to `notebookSettings/<kid>/planPath/{on,step}`, Mom only, `db && !_dryRun()`.
- Off for every child. The doors `nbPlanPathStartPlan(kid, grade)` / `nbPlanPathStart(kid, grade)` exist for the survey, the
  one-tap grade start and the weekly feed, and NOTHING calls them yet (her choice: on for every 7th–8th grader, or Mom's switch).
- The pages are tagged for the tablet by picture-first names ("🗓️ Plan my week", "🧩 My big job", "🗒️ Notes and summary",
  "📈 My progress graph"), so with pages a day on they print every week and never wait a turn.
- The page gives the frame and never the plan, the notes or the numbers. `test_plan_path.js`; fixture `test_fixtures/plan_path_out.js`.

## WRITEPATH · steps 8–12

✏️ The Writing path's 5th–6th grade steps (Adrienne 2026-12-25, the 5th–6th build, piece 10). The path had 7 steps; it has 12.

- All of it is inside the two `WRITEPATH` blocks (notebooks.js and index.html); no new block, no new saved field. The step
  number saved at `notebookSettings/<kid>/writingPath/step` means what it always did: 1–7 are unchanged, 8–12 follow.
- 8 Notes and a summary, 9 Paragraphs that link, 10 An opinion piece with evidence, 11 A report from sources, 12 A story with
  dialogue. Notes and linking come first because the three big pieces lean on them.
- Each new step is two pages built by the same builders as steps 3–6 (`wrPagePlan`, `wrPageWrite`); what differs comes from
  tables keyed by the step: `WR_TOPICS`, `WR_PICK` (what the pick card asks for), `WR_PLAN`, `WR_WORDS`, `WR_LINKS` (step 9's
  linking words by job), `WR_CHECK`, `WR_JOBS`, `WR_GUIDE`. A new step = one row in `WR_STEPS` and one entry in each table,
  then `WRITEPATH_STEPS` in index.html.
- Steps past 7 drop the sketch box on the plan page and add one line on the writing page (`data-wr-more`): use a vocabulary
  card word, check against the grammar cards, keep going on lined paper. The path reads no cards; it stays notebook-only.
- The pages keep the tablet tag name `✏️ Writing path` (day "week"), so pages a day treats them as before.
- Tests: `test_writing_path_56.js` (the new steps), `test_writing_path.js` (the first seven, counts moved to 12).

## WRITEPATH · steps 13–16

✏️ The Writing path's 7th–8th grade steps (Adrienne 2026-12-28, the 7th–8th build, piece 9). The path had 12 steps; it has 16.

- All of it is inside the two `WRITEPATH` blocks, plus one rung in `PLACECHECK`. No new block, no new saved field. Steps 1–12
  are unchanged, 13–16 follow, so a saved step means what it always did.
- 13 Notes from sources, in my own words (the catch-up, guide "6th–7th grade": two sources, notes kept apart by source, how to
  reword, how to list a source), 14 Quoting without copying, 15 An argument with a counterclaim, 16 A research paper.
- Same two page builders. New cards under the plan come from `wrHelpCard`: `data-wr-own` (own words, step 13), `data-wr-src`
  (how to list a source, steps 13 and 16), `data-wr-quote` (three ways to use a source, step 14), `data-wr-counter` (a fair
  counterclaim, step 15). They hold rules and blank patterns, never a sentence to copy.
- A planner row may carry a fourth value, `true`: it is left off on double lines (wide, regular), where a row takes twice the
  room. Only steps 15 and 16 use it. The writing page has 24 lines, not 25, on single lines for steps past 12.
- Step 12's parent page no longer says it is the last step; step 16's does.
- Set up school (`WRITEPATH_GRADE_STEP`): 7th → 13, 8th and up → 14. Younger grades start where they did.
- Placement: the writing-sample line gained rung `wr13` (8th grade) pointing at step 13; `ends` and `PLC_PATHS.writing.max` are 16.
- Tests: `test_writing_path_78.js` (new), counts moved to 16 in `test_writing_path.js`, `test_writing_path_56.js`,
  `test_svy_write.js`, `test_place_check.js`.
- Not done here: the 🌱 one-tap start and the weekly feed do not switch the path on. A different look for older kids.

## MEMPATH

🎤 The Memory Path (Andrew 2026-12-24): things to know by heart + memory skills. A notebook path like the About Me path, not a
row in the Units list: the family picks or types its pieces, and each skill kind has its own level.

- index.html `MEMPATH` sits right ABOVE `NBAMPATH_START` (the About Me block's lower neighbours are pinned by older fixtures)
  and wraps `nbAmPathCardHtml`, so its card shows under the About Me card in Customize ▸ 📏 Level. One drill line, before
  `const cat=it.subject` in the big card: `memwVis` (a microphone + "Say it by heart", and a small style rule that sets this
  one card's back: line breaks kept, a size that fits).
- Saved under `notebookSettings/<kid>/memPath`, one field or one piece per write: `on`, `skOn`, `sk/<say|back|do|look>` (1–6),
  `list/<id>` (`{o,t}` for a built-in piece, `{o,t,x}` for `own_<id>`).
- A picked piece becomes ONE card in the child's "By Heart" deck: `mastBankAddMany` (name only), the words in `definitions`,
  the deck's own keys once (`cat_modes` flip, `cat_intro_max` 1, the how-to lines) in one update of `mastery/<kid>_settings`,
  then `mastSeedCat` with `masteryKid` swapped for the call. It is a flip deck on purpose: a recite ("rule") card hides its
  name on the front. Taking a piece off the list leaves its card.
- `window.haMemPathOf(kid)` → `{on, cur, fresh, has, wait, sk}`. `cur` is the piece whose card is in `introduction` (else the
  first with no card yet); learned ones are `fresh`. The page follows the drill; there is no "next" button.

- MEMFAITH (2026-12-24, inside this block): a group tagged `faith:"christian"` in notebooks.js (Verses and hymns) is offered in the
  picker only when the setup survey's `svyFaith(kid)` says "christian" (guarded; missing or unset reads secular). Read at draw
  time, never saved. A piece already on a child's list stays; typing our own always works.

## NB_MEMPATH

- notebooks.js `NB_MEMPATH` sits right before `NBAMPATH_START` and wraps `amAppend` (no line outside the block). Exports
  `window.HoweMemPath` (`groups`, `pieces`, `kinds`, `piece`, `cardName`, `has`).
- `memPathHas(kid, ctx, "pledge" | "preamble")` is for the Memory & Civics page (`enPageMemoryCivics`), called guarded.
- 45 built-in pieces (`MEMW_PIECES`), all public domain in the United States. A title is the drill card's name: no
  `. / # $ [ ]`. Avoid text an older test greps for (a byline spelled "Wadsworth" broke test_addsub_path: "adsw").
- By heart page by band (`memwBand`): Pre-K / K listens and says; to 2nd grade reads, fills blanks, traces the first line;
  3rd up reads, fills blanks, copies a line, writes from memory on Friday. A long piece gets no blanks.
- Memory skills: `memwDay` (a day's numbers, sentence, backward run, steps) and `memwLooks` (the week's two rounds, nothing
  shared), seeded by child + week + day. The script and the answers print only in the parent guide.

## LIB34RULE

(New block in notebooks.js, 2026-12-24.) Andrew: "do research and all the things we did for the prek-k and 1st-2nd with 3rd
4th … and get it all into units". The 📚 3rd–4th library notebook's built-in pages wait for a unit, as LIBUNITRULE does for 1st–2nd.
- Memory & Civics: US Path on, or a "State Capitals" card, or the Pledge / Preamble on the Memory Path (`memPathHas`, guarded).
- Money & Life Skills: any card of the "Money" deck. All About Me: the About Me path on.
- Mom's own switch (on saved as true) wins. Guide line + `nbWaiting` (wrapped) name what waits.
- Joins the build by wrapping `lurBuild` (no new line in generate()). Fixture `test_fixtures/lib34_rule_out.js` (.nb);
  tests that pin `lurBuild` / `nbWaiting` or build a bare 3rd–4th notebook take it out first. Test: `test_lib34_rule.js`.
## GRADESTARTS

(New block, 2026-12-24, right after UNITFEED.) Andrew's 3rd–4th build, piece 14. One table, `GST_AT`: unit → grade
("PreK", "K", "1" … "8") → { stage, what, later }. Each ready-made unit's record gets `gradeStart` = its own record's, then
the table, then its `GRU_LIST` row (1st–2nd) on top. `GRU_GRADES` gains "3" and "4", so the 🌱 one-tap start and the weekly
feed serve 3rd and 4th graders (two taps; first tap 25 new cards or fewer).
- A NEW UNIT: add one row to `GST_AT` (later:true for the second tap). Do not put gradeStart on the unit's own record.
  A row goes by the unit id without the ending "_path" or "_starters" (so a unit's own "no trace left" fixture check stays true).
- `gruRows` is replaced here (GRU_LIST units first, then the starter list's order; only the grades the button serves).
- `gruPlanAll` and `ufAll` are wrapped: a subject the setup survey marks "own" or "skip" (`svySubject` / `svmRowOf`, guarded)
  is not started. `ufAll` for grades 3–4 is this block's own copy of the feed's list.
- All About Spelling has no grade start on purpose (needs the book). Lazy units (US Path, Language Arts) are not in the table.
- Test `test_grade_starts.js`; fixture `test_fixtures/grade_starts_out.js` (controlChain "2026-12-26a": it comes out before every unit fixture).

## FAITHCARDS

✝ A unit card for one family version, secular or Christian (index.html, right after WORLDHIST_END; her words 2026-12-24 on the
World History cards about religion: one family setting, picked in the setup survey).

- The setting is the survey's: `svyFaith()` returns "secular" or "christian", saved at `settings/setup/faith`, written only by
  the survey. `faithNow()` reads it behind a typeof guard; nothing saved or no survey yet reads "secular" (Howe).
- A card with `faith:"christian"` or `faith:"secular"` is for that version only; no tag = every family. `faithOk(card)`.
- The unit's record always holds every card (the choice is never frozen into a family's saved copy). The filter is where a
  stage's cards are read for a child: the block wraps `_ustCards` (`_ustCardsAll` = the unfiltered one), so starting a stage,
  moving up, the check-up and "already done" all leave the other version's cards out. No shared line changes.
- A card a child already has is never taken away. A change of the setting counts from the next stage a child starts.
- First user, the World History Path (card tuple's 8th item): secular = "Jesus of Nazareth"; Christian = "Jesus Christ" in its
  place + Abraham, Moses and the Exodus, King David, The first Christians, Apostle Paul. Its starterVer is 2. The notebook's
  timeline table lists all of them; the page only ever prints cards the child has, so it needs no filter.
- Not filtered: card counts shown on the Units tab and the unit's own card list for Mom (they show the whole record).
- Test: test_faith_cards.js. Fixture: test_fixtures/faith_cards_out.js (controlChain "2026-12-24x").

## LIB34MATH

(New block in notebooks.js, 2026-12-24, right under LIB34RULE.) Andrew's 3rd–4th build, piece 13. The 📚 3rd–4th library
notebook's daily page gets a "Today's math" card: three of the child's own cards from the math decks (`LTM_DECKS`), the ones
being learned first, then the ones missed lately, then the rest in turn (a card asked today goes to the back of the line; at
most two from one deck a day). Parked cards and picture questions (`LTM_PICTURE`) are left out. Answers go on the parent guide
only, one line per day. A child with no such card gets nothing.
- Joins through `lurBuild` (wrapped), `lbDailyPage` (the card rides in `o.strip`) and `lbGuidePage`. No shared line edited.
- A NEW MATH DECK: add its name to `LTM_DECKS`. Fixture `test_fixtures/lib34_math_out.js` (.nb); `lib34_rule_out.js` runs it first.
- Fit: measured in Chromium with 8 task rows a day, no page runs over. Test: `test_lib34_math.js`.

## LIB56RULE

(New block in notebooks.js, 2026-12-25, right under LIB34MATH.) Adrienne's 5th–6th build, piece 13. In the 📚 5th–6th library
notebook, Memory & Civics, Money & Life Skills and All About Me wait for their unit, exactly as in 3rd–4th: the block asks
LIB34RULE's own plan (`l34Plan`) for the 5th–6th band, so the two bands share one rule. Mom's own switch wins. Wilderness Skills
is left alone (no unit teaches it).
- Joins through `lurBuild` and `nbWaiting` (both wrapped); the guide line is LIB34RULE's (`L34_CUR`). No shared line edited.
- Fixture `test_fixtures/lib56_rule_out.js` (.nb); `lib34_math_out.js` runs it first. Test `test_lib56_rule.js`.

## LIB56MATH

(New block in notebooks.js, 2026-12-25, right under LIB56RULE.) Adrienne's 5th–6th build, piece 14. The 📚 5th–6th library
notebook's daily page gets "Today's math", three of the child's own math cards a day, through LIB34MATH's own picking, card and
guide lines (`ltmWeek`, `ltmCard`, `LTM_CUR`). For both bands it adds the 5th–6th decks to `LTM_DECKS` (`L5M_DECKS`: ratios and
percents, negative numbers, patterns and rules, before algebra) and leaves out a card that cannot be answered on one short line
(`L5M_SKIP`, an answer past `L5M_ANSWER_MOST` letters).
- A NEW MATH DECK: add its name to `L5M_DECKS`. The coordinate grid deck is left out (needs its grid).
- Fixture `test_fixtures/lib56_math_out.js` (.nb); `lib56_rule_out.js` runs it first. Test `test_lib56_math.js`.

## LINVOCAB

(New block in index.html, 2026-12-25, right after VOCAB56.) Adrienne's 5th–6th build, piece 17. The 6th grader's hook-up row on
First Vocabulary (`UA_ATTACH.first_vocabulary.lincoln`, made when it is read, as the 4th grader's is): stage = the first stage
from 16 up with a word not on his ladder (`v34Frontier`), his 40 own words kept and counted where their stage is (`keepLater`),
the words of his stage that he lacks added at the end of his list. Howe family only (`uaSpec`). Nothing writes until Mom says
"Yes" on the unit's hook-up row.
- Fixture `test_fixtures/lin_vocab_out.js` (controlChain 2026-12-27y); `vocab56_out.js` runs it first; `test_vocab56.js` takes
  it out first. Test `test_lin_vocab.js`.

## GRADE56

(New block in index.html, 2026-12-25, right after ONETAP.) Adrienne's 5th–6th build, piece 15. The 🌱 start button, the weekly
feed and the grade starts table serve 5th and 6th graders. `G56_AT` adds the 5th and 6th grade rows to `GST_AT` (a unit goes by
its id without the ending); `GST_GRADES` and `GRU_GRADES` gain "5" and "6". A unit whose own record names its 5th and 6th grade
stage needs no row.
- `G56_NOT` takes back a grade a unit's own record offers (ratios: not for 5th grade). `G56_FLOW` moves a unit path step to a
  later stage (ratios wait for fractions stage 16, not 10).
- 2026-12-25, follow-up (the all-grade holes pieces): health starts at stage 10, geography at stage 16 (the first 5th–6th side
  stage), and bigger adding and subtracting has a row at stage 19, for both grades. One tap = 19 units for 5th, 20 for 6th.
- A NEW UNIT for these grades: one row in `G56_AT`, or gradeStart "5"/"6" on its own record.
- Fixture `test_fixtures/grade56_out.js` (controlChain 2026-12-27z); `one_tap_out.js` runs it first; `test_one_tap.js` takes it
  out first. Test `test_grade56.js`.

## ONETAP

(New block in index.html, 2026-12-24, right after GRADESTARTS.) Her words: "so lets retire the second taps etc since we have a
new fix for that problem". The 🌱 start button is one tap: `gruPlanAll` is wrapped so no row is `later`, which makes `gruPlan`
the whole list and never offers "＋ Start more". The first day is held by GRADEPACE (the tap sets Minutes a day, the drill
seats only that many learning cards) and by pages a day. `later:true` on a row no longer does anything.
- Fixture `test_fixtures/one_tap_out.js` (controlChain "2026-12-26b"); `grade_starts_out.js` runs it first; `test_grade_starts`
  and `test_grade_pace` pin the two taps and take it out first. Test: `test_one_tap.js`.

## LOOK34

(New block in notebooks.js, 2026-12-24, right under LOOKCOUNT.) Piece 15 of the 3rd–4th build. With a kids' picture look on, the
📚 3rd–4th daily page puts the look's picture and cheer of the day in front of "My goal for today" (LOOKFUN's `LKF_DAY` cheers)
and gives the goal box and the Closing the day box the look's soft colour. No faces and no shapes to colour (those are the
1st–2nd page's). Wraps `lbMorning` and `lbClose` for `lbLv("3-4")` only; Plain and every other band are unchanged.
- Fixture `test_fixtures/look34_out.js` (.nb); `look_fun_out.js` runs it first. Test: `test_look34.js` (fit measured in Chromium).

### SAMECARD, unit sizes (2026-12-25)

Fifteen rows added to `SAME_CARDS`: the Measure and Graphs Path's Stage 9 "Measurements" cards ("1 foot") with the Math Fluency
Path's Stage 8 cards that ask the same fact the other way round ("Inches in a foot"), and "1 hour" / "1 day" with the Clock
Path's Stage 1 cards. Sizes with no exact twin ("Inches in a yard", "1 week" …) are in no row. 39 rows now.

## WROMNI

(One row and its comment in `WR_DATA.m`, index.html, 2026-12-25; Adrienne: "Build all five pieces", piece 5 of the check of the
all-grade units for 5th–6th holes.) `omni-` ("all", aka `omni`) joins More roots in "How many & how much", so all 30 built-in
6th grade roots have a Word Roots card. `starterVer` stays 1 on purpose: a family that already has the unit is offered nothing,
so Ellis's saved "omni-" and Lincoln's "omni" stay the waiting roots she sent to Our words on 2026-10-24 (`WR_OUR_WORDS` still
lists it for a copy without the card). To give existing copies the card later, bump the version AND teach STARTERUP's kid half to
skip a root the child holds under another spelling (`_wrKeys`), or Lincoln gets "omni-" beside his "omni".
- Fixture `test_fixtures/wr_omni_out.js`. The two hook-up replays (`test_word_roots_attach*.js`) replay the family's copy without the card (`heldCopy`).

## BIGBILLIONS

(New block inside BIGNUMS, just above its end, 2026-12-25; same ask.) Stage 19 · Millions and billions on the Bigger Adding &
Subtracting Path: 35 Place Value cards in six sets (10 of a place make the next, digit values, expanded form, number words,
bigger or smaller, rounding). It wraps the path's record once more (`bbRecord` over `bigRecord`), `starterVer` 2 → 3; `bbWords`
writes number words below a trillion. Stages 1–18 are untouched; nobody is past 18, so ＋ Add the new stages writes no child's list.
- Notebook: BIGBILLIONS lines inside NB_BIGNUMS. `bnNum` reads ten digits; a kind with seven digits or more (`long`) prints on a
  whole row with a wider blank, and its expanded form has three parts at most. Kinds of six digits or fewer print byte-for-byte as before.
- NOT here: the 🌱 button's 5th/6th row for this path. `GST_AT`'s `addsub` row would also be pinned by GRADE56's test (`WANT`), so
  it goes in one follow-up with the Geography start move, once GRADE56 and the Geography stages are on main. Do not put
  `gradeStart` on the record itself: `gstRows` then stops matching the path to its 1st–2nd row in `GRU_LIST`.
- Fixture `test_fixtures/big_billions_out.js` (`.out`, `.nb`); `test_big_numbers.js` takes it out first. Test: `test_big_billions.js` (fit measured in Chromium).

## MEMTAP

(New block right above MEMPATH, 2026-12-25; same ask.) The 🌱 start button (GRADEUNITS) also switches on the Memory Path for a
child in 5th or 6th grade whose `notebookSettings/<kid>/memPath` holds nothing: `on`, `skOn` and each of the four skills at
level 4 (`MEMTAP_LEVEL`), through the path's own `memwWrite`. No by heart piece is picked. It wraps `gruGo` and `gruRowHtml`
(the line goes inside `#gradeunits-row`), so the setup survey's "start" step turns it on too. The grades come from `gruGrade`,
so it does nothing until the button serves 5th and 6th grade (GRADE56). Level 4 is my pick, one under the grown-up page's rule of thumb.
- Fixture `test_fixtures/mem_tap_out.js`; `test_mem_path.js` and `test_grade_units.js` take it out first. Test: `test_mem_tap.js`.

## GUIDEFLOW

(New block in notebooks.js, 2026-12-25, right under the base `lbGuidePage`.) Found on the walk as a brand-new 5th–6th family:
with 19–20 units on, the parent guide's first page ("this week's pages") ran 136–283 px past the bottom and its last rows were
lost. The block wraps `lbGuidePage` at the bottom of the wrap chain, so it sees every row the other blocks add. `gflSplit` counts
each row's height from its letters (`gflRowPx`: 7 + 17 px a line of `GFL_CHARS` letters) and cuts the list at `GFL_FIRST` px for
the first page and `GFL_NEXT` px for each further one; the rest prints on a page titled "…this week's pages, continued".
- A list that fits is one page, byte for byte as before. Print only: nothing is saved.
- A block that adds rows keeps wrapping `lbGuidePage` and passing its rows down in `o.lines`; nothing to do here.
- Fixture `test_fixtures/guide_flow_out.js` (.nb). Test `test_guide_flow.js`.

## 🏁 HOMEREADY — a new family's last set-up page, Sign out, Forgot password (2026-12-27)

Home edition only (`edition:"home"`), one marked block after `HOMELOOK`, plus one line in `renderSettings` and one word in `cbExtendInfo`.
Test: `test_home_ready.js`. Taken out by `test_fixtures/home_first_out.js`.

- **Weeks start with Save.** The plan screen asks the first week and the school days while the family has none; Save then runs `pwGo` unchanged.
- **"You're ready"** replaces the Saved screen that one time: print each notebook, starter lists, her own books (`svbAdd`), the kids' devices.
- **Starter lists** write `config/routines/<slot>/<kid>`, only where the list is empty, no stars.
- **Empty lists** are not drawn, counted or warned about (`activeSlots`, `slCellState` and `renderSkylight` are wrapped).
- **Sign out** is on ⚙ Settings, asked twice, stopped by unsaved changes; it takes this device's `<familyId>:` keys off.
- **Forgot password** asks Firebase to mail its own reset link; the answer never tells whether the email has a login.

## OLDSAFE

(New block in index.html, 2026-12-27, right above CKRECOVER; Adrienne: "there should be a safeguard that something old doesn't take over
something new. Is there a way the app could check if something is old and then update it to the new thing".) One guard for every save in every
file. `osAttach(db)` (one line in `initFb`) stands in front of the Firebase SDK's own `server_.put` / `merge`, so no page has to know about it.
- **Up to date** = connected, and the server has answered since the device last slept or lost the line. A save then goes straight out. A whole
  record saved with `set` goes out as only the parts that differ (`osPart`, at most 20), so two people saving one list both keep their change.
- **Behind**: saves are held (the SDK already shows them on the screen), one tiny question goes to the server (`osAsk`; no answer in 8 s on an
  open line = a new line), the listeners catch up, and `osJudge` compares what this device had seen, what it wants and what the server holds.
  Nobody else changed it → sent. Changed elsewhere in the same thing → only this device's part. The very same thing → the server's stays and
  the person who tapped is told (`osTell`). The app's own save (no touch in 2 minutes) on an older copy → dropped. `week<N>/tasks` as a whole
  (`OS_LAID`) is never mixed. A bank line made in the same tap as a refused one is refused with it.
- **Tapped before the first load** (the device never heard what stands there): `osAdd` only adds, it removes nothing. A brand-new record goes out as
  its own parts (`osPieces`), so two devices starting it in the same moment both keep theirs. `O.did` = this device's own last 40 saves: while the
  server still holds one of those, nobody newer has been there and the tap stands.
- Sent but never answered saves come back on a reconnect (`restoreState_`) and are judged again, not blindly sent again.
- `ha_held`: taps held off line, kept over a reload with what the device had seen. A path 📮 OUTBOX notes is left to OUTBOX.
- `haWait(name, job)`: put it at the top of any NEW job that saves by itself and decides from more than the one record it writes. true = the
  device is behind, come back later (the job, or a redraw, is run once it has caught up). 18 jobs have it, in `/*OLDSAFE*/` pairs.
- `osEcho`: the week's cards, check-offs and curriculum skip what comes in for 2–3 s after their own save. Another device's change in those
  seconds used to be skipped for good, and the next save put the old week back. Now it is looked at when the seconds are over.
- `co_manual_sat`: an empty answer from the server empties this device's list too (it used to save its own old list back).
- Doesn't cover: a form that was open for a long time and saves its whole record over a newer one (the device itself is up to date then).
- It reads the vendored SDK by names it keeps (8.10.1). After swapping that file run `test_old_safe.js`; with a name missing the guard is off
  and the app saves as before.
- Tests: `test_old_safe.js` (two pretend devices on the app's own Firebase files, `test_fixtures/pretend_devices.js`; `SEEDS=200 node
  test_old_safe.js 18` runs more random days, `23` the same with taps before the first load). Fixture `test_fixtures/old_safe_out.js`.

## 🥜 KITAVOID and 📅 MEALPLANNER (2026-12-28) — foods this family can't have; plan weeks of dinners
Her ask, Dec 27: "can you build a ai builder in the app that could do this for other moms just like you are and let me review and them review
and ask for adjustments as well".
- KITAVOID (index.html): one answer for the whole Kitchen. `kitchen/settings/avoid/<food>` (9 foods in KIT_AV), `avoidOwn/<slug>` (typed), `avoidNone`
  (asked, "no one": never ask again), `avoidSwap/<food>` (gluten, milk or meat only: one person swaps theirs). Set them through `kitAvoidPut`,
  `kitAvoidAdd`, `kitAvoidSwap`, `kitAvoidNone`; `kitAvoidAsked()` says whether she has answered. Nothing else writes them.
- `kitAvoidMeal(recipe)` → no (has it), ask (read the label), swap (what to use instead), bare (nothing listed to check). Any new thing that picks
  food for a family calls `kitAvoidOut(recipe)` first. ✨ Fill my week and the party ideas do. New words go in KIT_AV_W with a line in the test.
- MEALPLANNER: the door is in index.html, the rest in `mealplan.js` (loaded on the first tap; goes along when the app is copied to a family).
  Only the Howe family sees it; another only with `mealPlanner:true` in family-config.js.
- The app plans by itself from her recipes and the plain dinners in mealplan.js. Claude is asked only for new ideas or words the app can't read,
  and every night of its answer goes through `broken`/`mend`, the same rules as the app's own. Nothing is on the menu before "Looks good".
- Answers: `kitchen/settings/plan`; never again: `kitchen/settings/planNo/<slug>`. Day labels are read with `dayLabel(iso,"d")` and set with
  `dayLabelSet` when DAYLABELS is in the app; until then a label counts for the plan only.
- Single dates (her ask, Dec 27: "a button where it could show all the dates that are in that 6 week and be able to click the ones that are also busy"):
  `kitchen/settings/plan/dates/<day>` = {busy, no:{b,l,d}}, only what she tapped, until the plan is saved. Events and co-ops are flagged there; an evening
  one counts as busy until she taps it off (Dad's own never does). Weekday "busy nights" stay as they were.
- 🍽 NOMEAL (index.html, after KITFLAG): no breakfast, lunch or supper needed = `kitchen/plan/<day>/<slot>/none` beside `/out`, so whatever leaves an
  eating-out meal alone leaves this alone. Ask `kitNoMeal(iso,slot)`; change it with `kitNoMealPut` (gives the targeted leaves) or `kitNoMealOff`.
- Breakfast, lunch and snacks (her ask, Dec 27: "lets get lunches and breakfast and snacks or whatever added"): off until a mom turns them on
  (`kitchen/settings/plan/meals`). The app plans them itself, never Claude. In the plan they are `P.m` = {b, l: by day, s: by week's Monday}; saved as
  `kitchen/plan/<day>/<b|l>/mid` or `/txt` "Leftovers", and a week's snacks as ONE recipe ("Snacks: …") on that week's first free day, so the grocery
  list reads it like any other. `lunchOut(day)` = the lunch has to pack. Test: `test_meal_more.js`.
- The shared service's job is `dinner-plan` (same words as PROMPT in mealplan.js: change one, change both).
- Tests: `test_meal_planner.js` with `test_fixtures/meal_world.js`; taken out by `test_fixtures/meal_planner_out.js`.

## QUICKFB — two-tap feedback on new features, across the app (2026-12-28)
Her asks: "could we add beta features like this an opportunity to send quick feedback so we can get fixes faster"; "this can be something we do across the app".
- ➕ **A new feature gets it with one line** in `QF_NEW` (index.html): `{id, name, tap, done}`. `tap` = how the onclick of the button that opens it begins (it gets
  the "New" tag, by CSS); `done` = a piece of the onclick of the button that finishes it. No other code. No such button? Call `qfUsed("id")` when she's done.
- Files: `quickfb.js` (every family with `quickFeedback:true` in family-config.js, and Howe), `fblist.js` (Howe only: her list). Both fetched on Mom's Day only.
- It asks once, after she finishes, never on opening, never in school hours, one ask a day for the whole app. The rules are `pick()` in quickfb.js.
- A note = an ordinary `messages/<id>` in the family's own database plus `fb` = {f, n, a:"good"|"off", w, p, v, d}. So the families dashboard shows it unchanged.
  Adrienne's marks: `mark` = seen · later · fixed (`again` = the mom said still off), `markAt`; ✓ Fixed also sets `status:"done"`, `doneAt`, as the dashboard does.
  The mom's answer to a fix: `fixedSeenAt`. The ask's memory: `settings/quickFeedback/<id>`.
- NEVER add a name, a score, health or typed text from elsewhere to `along()`; the mom is told what goes along (`sentLine`), so change both together.
- `fblist.js` opens `messages` and `messagePhotos/<id>` in another family's database and nothing else (`P()`); keep it that way.
- Test: `test_quick_feedback.js`.

## KITNOPE — keep a new recipe or don't use it again, and foods they don't like (2026-12-28)
Her asks, Dec 27, 10:39 to 10:44 PM: "new recipes when made the first time should ask keep recipe or nope and dont use again", "a certain ingredient
that really shouldn't be used in recipes for yours, or very little of", "if a recipe is denied in the beginning of the plan, that could also go in the list".
- One list of no's for the kitchen, by the recipe's name: `kitchen/settings/planNo/<slug>`, why in `planNoWhy/<slug>`. Anything new that SUGGESTS a
  recipe skips `kitNope(id)`, or runs its list through `kitNopeOff(ids)`. The recipe is never deleted; the link is at the bottom of the Meal library.
- Asked once, the first time it's made (`kitFirstTime`): in We ate it, and one line in Now for up to three days. `kitchen/meals/<id>/kept` = asked.
- `kitchen/settings/dislike/<slug>` = {n, lv:"no"|"little"} is taste, never an allergy. A food on KITAVOID's list can't be put here, and KITAVOID is
  always checked as well. "little" = 2 tablespoons or less (`kitSmallAmt`), one dinner in 7 nights. `kitDisMeal(recipe)` says what a recipe holds.
- `kitTaste()` = the note Claude reads before it writes new recipes: keeps, whys, her own words. No health, no names (`kitTasteClean`). She can change it.
- Test: `test_kitnope.js`; taken out by `test_fixtures/kitnope_out.js`.

## KCLIVECAL — a calendar change from another device shows on Kids' Corner and the Schedule (2026-12-27)
- `kcLiveCal(was)` says whether to redraw; the `calendar` listener in `initFb` calls it last and draws through `renderAllSoon`.
- It says no when nothing changed, and while a child is in a game, in study cards, adding an item or typing. Display only.
- Fixture `test_fixtures/kc_live_cal_out.js`. Test `test_kc_live_cal.js`.


## COOKBOOK, KITDAYPREP, CROCKNIGHT — the kitchen's look, and its reminders (2026-12-28)
Her words: "It needs to look more appealing and a little bit more high-end, and the organization needs to be not so long on the page, but be able to
pull up little things at a time maybe"; of three looks, "cookbook"; "could i make the crockpot luches the night before and have them on warm".
- COOKBOOK only DRAWS (`ckb…` functions, `.ckb` CSS). Five pages: Menu, Recipes, Pantry (all `mpSubView==="meals"`, told apart by `ckbPage`), Shopping, Prep.
  Every tap calls the function that did the job before, so gates and writes are the old ones. `renderKitchen`, `renderGrocery`, `renderMPPrep`,
  `mdCardDinner` and `panDadCardHTML` hand over in their first line; the drawing under that line is what a test sees with `ckb…` switched off.
- A new kitchen panel or `grPop` drawn the old way is re-inked by `ckbDress` (colors, weights, emoji in style= and text; never an onclick, value or id).
  New kitchen things: a row or a panel that opens in place; anything used less than weekly goes under the three dots (`ckbMore`). `ckbTap(key,fn)`
  keeps the tapped row under her finger. From 1000 px wide: list on the left, detail on the right (`ckbWide`).
- KITDAYPREP: `kitDayMeals(iso)` is the one list of a day's recipes; reminders and thawing read it. `kitPrepSteps(iso,"d")` = dinner's only. An unticked breakfast or lunch step leaves 🔴 Now two hours after that meal (`kitPrepPast`); dinner's stay.
- CROCKNIGHT: a slow cooker recipe planned for lunch or breakfast is timed from its own words (`kitCrockCook`, `kitCrockPlan`): at most 4 hours on warm.
  Its step is `when:"nb"` with `nbAt` (Now holds it until 9 PM). Nothing is written to the recipe.
- Tests: `test_cookbook.js`, `test_crock_night.js`, `test_kitchen_meal_reminders.js` (the whole app on `test_fixtures/kitchen_world.js`); taken out by
  `test_fixtures/cookbook_out.js`.

## ONESETUP + setup.js — one set-up for school and home, and "Something changed?" (2026-12-27)
- `index.html` ONESETUP is the door only: the row on Mom's Day, the next-part card, "Something changed?" (CHGTOP: `wvTopHtml`, in Home Base's banner, where it takes no height; `wvChgHtml` is only the card while a break is on). Every screen and write is in
  `setup.js` (lazy, `wvOpen(part)`). `_wv` is the draft; it is kept on the device for 14 days and nothing is written until Save.
- Blocks in `setup.js`: WVBOOK (how long a book takes), WVPROG (one program, many subjects), WVLIFE (each child's week, when Mom is busy),
  WVCOOP (days off, co-ops), WVHOME (getting ready, stars, laundry, Dad, turns), WVFOOD (foods to leave out), WVCHG (something changed).
- Set-up writes only what the app already reads. Its own leaves are `settings/setup/plan/*`; `calendar/vacations/<id>.open` = a break with no end picked
  (28 days are held, the Mom's Day card asks in the last week); `curriculum/subjects/<kid>/<key>.after` = the book this one followed.
- A changed book is a new class with the old one's settings. The old one is paused, never deleted.
- Tests: `test_one_setup`, `test_book_length`, `test_set_program`, `test_own_week`, `test_coop_setup`, `test_home_setup`, `test_something_changed`.
- 2026-12-28, "Looks good, change both": Friday's leftover starts on "Move it to next week" unless the family saved Saturday (`wvWk`, asked only of a family
  with no week yet). ONLYMED (inside ONESETUP): "Everything" keeps a medicine row on its list (`only:"med"` beside `lists:"short"`), only when a list has one.
  PAUSELEFT: a paused class takes its leftover card along. `cowPlan`: a "No drills" child gets no card practice on the week by itself.
- A child with a notebook and no drills is put on NBPAPER's "No drills" and gets the cards of the subjects picked (`wvNbSelf`), so the words "Just
  notebooks: a few review questions come back" are true. Saving Drills later turns it back. Tests: test_nb_alone.js, test_something_changed.js 3b.

## VOCAB78

- First Vocabulary and Word Skills grow up to 7th and 8th grade (Adrienne 2026-12-28, the 7th–8th build list, piece 6). index.html
  block right after `// LINVOCAB_END`. Like VOCAB56 it adds its rows to VOCAB34's tables (`V34_SETS`, `V34_SKILLS`), and its
  skill rows to `V56_SKILLS` too so `v56Ask` asks them. One VOCAB34 line changed again: `v34Other`'s grade split (7th and 8th
  grade each keep to their own wrong choices). starterVer 4 → 5.
- **Stages 28–32** "7th grade words": ladders/word_of_day.json level g7 (the ladder's one 7th–8th level), 24 groups of five.
  Four of its words (convey, deliberate, diminish, formidable) are already cards of earlier stages and are not written again.
- **Stages 33–36** "8th grade words": eighty general study words written for this block (meaning, synonyms, example), four
  groups of five a stage. Words of one school subject (government, money, story terms) were left out on purpose: a back is
  saved by the word alone, so the same word in another unit's deck would share it. An example sentence uses the word exactly
  as it is spelled (the notebook blanks it out).
- **Word Skills, 7th–8th** (one family a stage, 28–36): stronger and weaker words, kinder and harsher words, allusions from
  myths, 7th grade analogies, 7th grade synonyms, antonyms and the g7 ladder's two-meaning words, allusions from the Bible and
  from books, roots that word families share, irony and puns, 8th grade analogies and close words (L.7.4b, L.7.5a–c, L.8.4b,
  L.8.5a–c). **Lower level:** the g6 ladder's five two-meaning words, in no deck until now, are a second row on Stage 25.
- **One new card kind:** `the root in a and b` (back `root: meaning`; both words must hold the root). `v78Ask` asks it
  ("A and b share a root. What does that root mean?") and hands everything else to `v56Ask`. `window.haVocab34.ask` is
  `v78Ask` from here on.
- No grade start here. Suggested rows for the shared 7th–8th table: 7th → Stage 28, 8th → Stage 33.
- Tests: test_vocab78.js; fixture test_fixtures/vocab78_out.js (vocab56_out runs it first; test_vocab56 reads the tree with it out).

## USDEEP — the United States Path's five closer looks for 7th and 8th grade, Stages 11–15 (2026-12-28)
- Piece 13 of the 7th–8th build list ("American history, deeper"). Stages 8 and 9 cover 1800 to today in about 65 cards; Stages
  11–15 go over the years after the Civil War again, slowly: 11 Reconstruction · 12 industry, cities & immigration · 13 the
  Progressive years · 14 boom, Depression & New Deal · 15 the civil rights years. 160 cards, all after the 385 the path had.
- **us.js** (built by `tools/build_us_js.py`: `DEEP_HISTORY`, `DEEP_PEOPLE`, `DEEP_WHY`, `SIDE_DECKS`): 94 events on the U.S.
  History deck ("year — what it was"), 37 people on Famous Americans (what they did), 29 cards on a new side deck, "Why It
  Mattered in America" (front "Why … mattered", back one true reason; one new card at a time). Drawings (`tools/us_runtime.js`
  `ICON`, 56 new) and maps (15 pins, 2 routes); no new photo, never an invented face.
- **Rebuilding us.js without downloading photos**: a throwaway wrapper sets `build_us_js.photo_bytes` to hand back the bytes
  already in `us_pics_1.js` / `us_pics_2.js`, then calls `build(cache, out)`; both photo files come out byte for byte the same.
  The pins need Natural Earth's states file once (raw.githubusercontent.com).
- **index.html `USDEEP`** — the last piece inside the USNB block: the deck's name, `usDeepStage(n)`, the how-to note. Five
  United States Path lines changed above it: `US_PATH_SHIP` (ver 6, stages to 15), the shell's stage rows and card counts, one
  sentence of the description, and `usUnitRecord` passes a deck's `side` through. A family that has the unit taps ＋ Add the
  new stages (STARTERUP); no child is moved or given a card. No grade start: the path is still started by a grown-up.
- **notebooks.js `NB_USDEEP`** — the last piece inside USNB: `usDeepPage`, one "A Closer Look" page for the child's stage
  (timeline in year order · Who was it? · Why did it matter?, or Cause and effect before the first why card · Take a side from
  3rd grade up). Only cards the child has in the drill; a thin first week fills to three events and two people from the
  stage's first cards. Never a back.
- Test `test_us_deep.js`; fixture `test_fixtures/us_deep_out.js` (`out` + `nb`, controlChain "2026-12-28u";
  `wh_deep_out.js` takes it out first because it puts the same United States Path lines back).
- **A parent's choice, Stage 16 (2026-12-28, her words: "Parent's choice for all")**: the eight hardest cards (`DEEP_HARD` in
  `tools/build_us_js.py`: Assassination of Lincoln, Ku Klux Klan, Enforcement Acts, Wounded Knee, Japanese American
  incarceration, Murder of Emmett Till, Assassination of Martin Luther King Jr, Ida B Wells) are not in Stages 11–15. They
  are Stage 16, "Hard chapters of American history (a parent's choice)", a side stage (`sideOnly`, `openFrom` 11, carried
  from us.js onto the record by `usUnitRecord`). The Geography Path's side-stage rule does the work: ➡ never goes there,
  nothing starts it by itself, its own Mom-only button on the child's row asks first, and ➡ afterwards goes back to the
  path. USDEEP adds two rules for this unit only: a child started right on Stage 16 goes to Stage 11 next, and a
  passed-over stage never lands ➡ on Stage 16. A grade start must never name Stage 16. Its page is the same "A Closer
  Look" page with "Talk it over" (with a grown-up) in place of Take a side. Card counts now: 11 = 21, 12 = 34, 15 = 31,
  16 = 8; ready at 14, 24 and 22.
## GEOM78

📐 Geometry for 7th–8th grade: the Shapes Path grows ten more stages (Adrienne 2026-12-28, the 7th–8th readiness list, piece 3,
done the way 3rd–4th and 5th–6th were, lower-level holes filled too; her rule 2026-12-18: everything on paper comes from a unit
that is on and feeds the drill).

- index.html **GEOM78** (right under GEOVOL_END, inside STARTER_UNITS). It edits no other line: it wraps the registry row
  `STARTER_UNITS.shapes_path` and `spAngVis`. Nothing in it writes.
- **Shapes Path**, starterVer 5 (`GY8_STAGES`). 11 Parts of a circle and 12 Missing angles (the catch-up the check found
  missing, 4th–6th) · 13 Angle pairs, 14 Circles and pi, 15 Slices of solids (7th) · 16 Flips, turns and slides, 17 Similar
  shapes, 18 Parallel lines and angles, 19 The Pythagorean theorem, 20 Volume of cylinders, cones and spheres (8th).
  183 cards: nineteen picture names in the `Shapes` deck (drawn by `gy8Shape`) and 164 questions in the `Shape Families` flip
  deck, six of them formula cards named like Ellis's rule cards ("area of a circle", "Pythagorean theorem").
- Every back with a number is worked out in the block from the numbers in its own question (the builders at the top of
  `GY8_STAGES`); `test_geom78.js` works each one out again. A name is a database key: no "." in any name, so pi is the word
  "pi" on a front and π on a back, a decimal is only on a back, and a minus is the plain "-" in "(3, -2)".
- No `gradeStart`, no `flowAfter`, no hook-up row: the grade tables are the readiness thread's (suggested: 7th = Stage 11,
  8th = Stage 16), the path already has its family (`measure`), and none of her children is on these stages yet.
- A family's copy gets the stages by Mom's tap on ＋ Add the new stages (183 cards, 10 stages; the record only).
- Fixture `test_fixtures/geom78_out.js` (`out`, `nb`; control chain 2026-12-28). `geo_vol_out.js` takes it out first, because
  this block grows from GEOVOL's stages. Test `test_geom78.js`. Paper side: NOTES_notebook_hub_blocks.md § NB_GEOM78.

## GRADE78

- 🌱 The start button, the weekly feed and the grade starts for 7th and 8th grade (index.html `GRADE78`, right after
  `GRADE56_END`; Adrienne 2026-12-28, the 7th–8th build's pieces 20 and 26). Names are `GS78_` / `gs78` (Geography already
  uses `g78…`).
- `GS78_AT` gives each unit's 7th and 8th grade stage; units whose own record carries a `gradeStart` for 7 or 8 (ratios,
  before algebra, lines and functions, civics and economics, world history) keep it. Multiplying & dividing, fractions and
  adding & subtracting get no 7th–8th start: their last stages are 5th–6th work.
- A parent's-choice stage is never a start, never on the one tap and never in the weekly feed (`gs78Open`; her rule
  2026-12-28). The United States Path is not on the button: its cards load from `us.js` after a grown-up opens it.
- The button also turns on the 📅 Planning path where its doors are there and nothing is saved for the path yet.
- Same cards: `SAME_CARDS` got 17 rows for the 7th–8th stages (the comment there lists what was left out and why).
- Placement: no new rung. A child who knows every rung of a line starts at the unit's next stage, which is where the
  7th–8th stages begin (spelling 17, before algebra 11); finer rungs inside 7th–8th are not built.
- Fixture `test_fixtures/grade78_out.js` (control chain 2027-01-02a); `grade56_out.js` and `test_plan_path.js` take it out
  first. Test `test_grade78.js`.

## LIB78

- 🌱 The 📚 7th–8th notebook follows the child's units (notebooks.js `LIB78`, right after `LIB56MATH_END`; pieces 21–23, 25):
  Memory & Civics, Money & Life Skills and All About Me wait for their units (LIB34RULE's plan); Today's math on the daily
  page with the Algebra Steps, Slope and Lines, Functions and Solving Equations decks (on `LTM_DECKS` only while a 7th–8th
  week builds, because the 🔁 Look back box reads that list); `PT_BAND["7-8"]`; Money & Life Skills with a list and sums
  for a 12 to 14 year old (the builder and `EN_LIFE_SKILLS` are swapped only while a 7th–8th week builds).
- One word outside the block: MISSBACK's `MB_ON["7-8"]` now reads as the 5th–6th row.
- Fixture `test_fixtures/lib78_out.js`; `lib56_math_out.js` and `test_page_turns.js` take it out first;
  `algebra_steps_out.js` looks past it. Test `test_lib78.js`.
- Not built: harder word problems on the plain daily page; a tablet or paper look by a person.

## PCGATE · a parent's-choice topic goes in only after a parent has seen its cards and said yes

Her rule 2026-12-28: "those should never go in unless a parent has actually seen them and said, yes, please add. And
they've actually seen what it says." · "It doesn't need to be every card, but just the ones that need to be reviewed." ·
"If there's some coming up, there needs to be an alert so she knows to read them and the notebooks wouldn't get held up."

- **One block**, index.html right after PLANPATH_END, no shared line: it wraps `_ustApply` (the gate), `geocSides` (no button
  or menu offers such a stage), `unitStageEnroll` / `unitStageCheckup` (the Start form refuses one), `ckSpanCards` (a
  several-stage check-up leaves them out), `_suUnitDiff` (＋ Add the new stages gives a child no new card of one),
  `_ustWrite` (after any stage start: a yes given early goes in), `saMomDayHtml` + `mdCardKidsToday` (alert on Mom's Day and
  on Dad's link), `ugpCardHtml` (Notebook tab card), `geomPickHtml` (button on the child's row in Units).
- **Which stages**: `pcgIs(u,n)` = the stage's label says "a parent's choice" or its pick is "parent choice". No unit id in
  the block. A new parent's-choice stage needs nothing here except that wording in its label.
- **Which cards are shown**: all of the topic's cards EXCEPT the names in `PCG_PLAIN` (the ordinary ones; one tap shows
  them). A card not listed is shown, so a card written later is reviewed by default. To mark a card as ordinary, add its
  exact name to PCG_PLAIN; test_pcgate.js pins the counts per topic and fails on a stale name.
- **Saved**: `unitStudies/<unit>/pcgAns/<kid>/s<stage>` = `{a:"yes"|"no", sig, ts}`. `pcgSig` is a fingerprint of every card's
  deck, front and back in order (and the count); an answer with another fingerprint does not count ("asks again").
- **A yes adds cards, it does not move the child's stage**: `pcgCatchUp` calls the unit's own `_ustApply` for the topic and
  writes with the child's stage record unchanged. Cards wait behind the deck's new-cards-at-a-time number like any others.
  Open = the child's place on the path (`pcgPlace`) has reached the stage's `openFrom`; soon = the next stage of the path
  reaches it. An early yes is kept and goes in from the `_ustWrite` wrap when the place gets there.
- **Not changed**: the units' own tests still slice the code before this block, so they test the units' rules without the
  gate (their "or ➡ Stage 20" checks). A child who was started on such a stage before this block keeps it.
- **Limits**: a stage has no date, so "coming up" is one stage away (not two weeks). A custom path (✎) that names such a
  stage stops there until the yes. The answer is Mom's (momHere); Dad's link reads.
- Tests: test_pcgate.js; fixture test_fixtures/pcgate_out.js (controlChain "2026-12-28z").
- **Cards that stay unless left out** (inside PCGATE; her words 2026-12-28: "there needs to be a note that they should stay,
  but allow them the option, because some families like to leave things out in history"): `PCG_OPTIONAL` = rows of
  [card, cards that lean on it…] (Jim Crow laws · Triangle Shirtwaist fire + its why card · Selma to Montgomery march ·
  Malcolm X). In by default. The sheet shows the note (`PCG_OPT_NOTE`) and Leave out / Put back per child. Saved:
  `unitStudies/<unit>/pcgOut/<kid>/<card key>` = true. A second `_ustApply` wrap hands the stage out without those cards
  (a view of the unit; the unit is untouched). Put back after the stage was given → the card goes in at once. A card the
  child already holds has no button (nothing is removed from a drill), so rows also show before the child starts the unit.
  Another such card joins by adding its exact name to PCG_OPTIONAL.

## USSTART · United States history starts from the 🌱 button and Set up school (7th and 8th grade)

Her words 2026-12-28 ("Yes, fix those three"; the first of the three: US history starting without a mom opening it first).
- Why it was left out: the unit's cards are in `us.js` (lazy), fetched only for a family that had the unit, so every reader
  of `STARTER_UNITS.us_path()` saw a shell and skipped it.
- Block in index.html right after GRADE78_END (prefix `uss` / `USS_`). `USS_AT` puts Stage 11 for "7" and "8" on GST_AT (key
  `us`). The file is fetched when Mom's button, the feed list or Set up school looks at a 7th or 8th grader not in the unit
  (`ussWarm`), and a tap before it lands waits for it (`gruGo` wrap; shows the button's own "Starting…", which Set up school
  polls). `ufAfterDrill` waits for it too when the feed is on. No internet: the rest starts, the row says so.
- Stage 16 (a parent's choice) is never a start (GRADE78's gs78Open would drop it); its cards go in only through PCGATE.
- Stay-in cards: Jim Crow laws is a Stage 11 card, and PCGATE gives no Leave out button for a card the child holds. So the row
  under the button (and one box on the survey's plan screen) shows the stay-in cards of the starting stage BEFORE the tap,
  from PCG_OPTIONAL by typeof. Family has the unit → `pcgLeave`. Family does not → kept in `ussOut` (memory) and put on the
  record the button creates (`ussTap`, read by a wrap of STARTER_UNITS.us_path during the tap only), at
  `unitStudies/us_path/pcgOut/<kid>/<card key>`, so PCGATE's `_ustApply` wrap leaves the card out.
- Fixture `test_fixtures/us_start_out.js`; `grade78_out.js` and `pcgate_out.js` take it out first. Test `test_us_start.js`
  (stand-ins for the loader and for PCGATE's list and doors; it checks the stand-in list against PCGATE's own line).
- SVM_NOSTART no longer names "us". Placement: still no check (PLC_NOCHECK). Family: world, unchanged.
- Limits: the weekly feed has no Leave out row before it starts the unit (the button starts everything in one tap, so the
  feed only matters for a family that skipped the button); a left-out choice made before the tap lives on that device until
  the tap; grades below 7th still start the unit from the Units tab.

## ALGEBRA1 · Algebra 1, the first high school class and the pattern the other classes copy

Adrienne 2026-12-28 "go on highschool". Her rules: a class is practice beside a family's own course; classes in any order
(a "usually after" note never blocks); the drills hold what is memorized (facts, definitions, formulas) and the problems are
practiced in the notebook; everything on a notebook page comes from a unit that is on for the teen.

- index.html `ALGEBRA1` (right after CIVECON_END), prefix a1c / A1C_. One unit `algebra1_class`, title "Algebra 1", family
  numbers, NO gradeStart (a class is ticked on the 🎓 class list), 11 stages, ONE flip deck "Algebra 1" of 159 cards.
  `course:{key:"algebra1",…,needs:[…]}` on the record puts it on the class list by itself (`hscAll`) and tells the catch-up
  check what to ask. The stand-in row "Algebra 1, the first half" is gone from HSC_LIST; Geometry's after-note names the class.
- Cards: every front is a question answered by heart; none says solve, simplify, factor, find or write. Her yes
  2026-12-29 ("Yes, move those 38"): 38 how-to and thinking questions left the deck and are taught on the notebook page as
  one short 💡 line under a box's title (`A1N_HOW`, by box kind, taken in turn by week). 46 of the cards are word
  for word a card of an earlier unit (marked with a two-letter code in the data, `A1C_FROM` names the deck). They live in the
  class's own deck and are registered as twins (`a1cTwins` → `HS_CLASS_REG.twins` → SAME_CARDS), so a teen who learned one is
  not given it twice. A reworded back in the earlier unit makes test_algebra1 fail until the class follows.
- Shared lists, written once for every class (marked 🎓 HSCLASS, owned by `test_fixtures/algebra1_out.js`): `HS_CLASS_REG =
  {ids, decks, twins}`; a clause on the `_learnFlip` line (a class deck's card is an answer card); one line each that feeds
  SAME_CARDS, SVM_NOSTART and PLC_NOCHECK from the list. A later class only pushes onto `HS_CLASS_REG` in its own block.
- notebooks.js `NB_ALGEBRA1` (right after NB_LINEFUNC_END), prefix a1n / A1N_. The same card list text (`A1CDATA`, held equal
  by the test). `a1nWeek(ctx, wn)` counts only cards on deck "Algebra 1": none → null → no page. The page "Algebra 1" has two
  kinds of problem box from the newest stage reached and one box looking back; answers on the parent guide, one to a line (a class's `guide` returns rows). Boxes grow to fill the page. It prints
  through `HS_CLASS_PAGES` (one generic line in the library notebook after the Lines and functions page, tag "week").
- The door for a missed problem (NOT built here): `a1nBox(stage, kind, seed)` → `{concept:"algebra1.s7.a", cells, ans}`; the
  same concept with a new seed is a new problem of the same kind; each printed box carries `data-a1n="<concept>"`.
- Writes nothing of its own. A tick on the class list starts it (HSCOURSES' own targeted writes).
- Tests: `test_algebra1.js` (75; works every printed answer out a second time, 650 boxes). Fixture controlChain
  "2027-01-03a"; `story_words_out.js` calls it first. test_hs_courses, test_grade_starts and test_algebra_steps know the class.
- Limits: not seen on a device or on paper; pages a day gives the page a turn like any weekly page until the high school
  notebook (its own PR) gives a class page its place every week; the Look-back box tables do not know the deck.

## LITPERS · English: literature and persuasion, a high school class built the way Algebra 1 was

- Asked: Adrienne 2026-12-29, "Yes, build all 17" (the other high school classes, the same way as Algebra 1). Her rules: for
  high school the app is practice "Beside their courses", never called a credit; classes in any order; the drills hold only
  what is memorized and a how-to or thinking question is taught on the notebook page ("Yes, move those 38"); no gaps on the
  page; Mom's answers one to a line.
- index.html `LITPERS` (right after ALGEBRA1_END), prefix lpc / LPC_. One unit `lit_persuasion_class`, title "English:
  Literature and Persuasion", family stories, no gradeStart. course key `english_literature`, subject english,
  bundle "english" (one of the four English classes; the picker does nothing with the word), usual 9 and 10, after nothing,
  needs `[{own:0,stage:1}]` (the catch-up check asks four cards of its own stage 1). No stand-in row stood for it.
- 12 stages: catch-up words, close reading and theme, characters, narrators and structure, figurative language, irony symbols
  and style, poetry, drama, the three appeals, rhetorical devices, reasoning and fallacies, great speeches and documents.
  One flip deck "Literature and Persuasion", 218 cards, terms and facts only. 57 twins (51 of the "Story Words" deck, 6 of
  the "Word Skills" deck, which keep that deck's plain front such as `simile`), pushed to `HS_CLASS_REG.twins`. No parent's
  choice stage. No shared line of index.html is changed.
- notebooks.js `NB_LITPERS` (right after NB_ALGEBRA1_END), prefix lpn / LPN_. Same card list text (`LPCDATA`, held equal by
  the test). Page "Literature and persuasion" through `HS_CLASS_PAGES`: box a = one short text with three asks (LPN_TEXTS,
  25 texts: 15 pieces of works printed 1599 to 1923 with author and year, 10 written for the page), box b = five lines to
  name with words to choose from (LPN_LINES), box c = two asks about the teen's own book or writing (LPN_OWN). Week: a from
  the newest stage, then b or c week about, then b (every third turn c) from an earlier stage in its turn. Every box has a
  💡 how-to line. Guide rows: one answer to a line; own-book asks say what to look for.
- Sources: Dickens, Austen, Shakespeare, Poe, Dickinson and Shelley were compared word for word with the Project Gutenberg
  texts (through its GitHub mirror) on 2026-12-29. Frost, Tennyson, the three Lincoln passages and the Douglass passage were
  typed from memory and not compared with a printed copy: check them once before this ships.
- The door for a missed ask (NOT built): `lpnBox(stage, kind, seed)` → `{concept:"english_literature.s7.b", cells, ans}`;
  each printed box carries `data-lpn="<concept>"`.
- Tests: `test_lit_persuasion.js` (89). Fixture `lit_persuasion_out.js` (hsClass: true, controlChain "2027-01-03e"), cuts
  the two blocks and nothing else. test_hs_courses.js now takes later classes out with algebra1_out's `later`.
- Limits: not seen on a device or on paper; two or three texts a stage, so a teen who stays long on one stage meets a text
  again; asks about the teen's own book cannot be marked right or wrong by the guide.
