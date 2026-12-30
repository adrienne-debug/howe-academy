# Notebooks study hub — the long block notes moved out of index.html

On 2026-12-01 Mom answered "Yes, start trim" to: "a session finds safe size to take out of the page without changing how
anything works". These are the long rationale comments that sat at the top of the Notebooks study hub's marked blocks in
`index.html`. Each block now keeps a short header (what it does, her words and dates, the plan, any trap) that points here.
Below, each block's ORIGINAL header comment is kept verbatim, exactly as it stood in `index.html` (commit ee10075a) — the
same lines, nothing reworded. Nothing about how the app works changed: `test_trim_comments_only.js` proves the code is
identical with comments blanked.

Search tip: each section's heading is the block's name, the same name as its `// NAME_START` marker.

## NB_LOOKPICK

The original header of `// NB_LOOKPICK_START` (19 lines, verbatim):

```
// NB_LOOKPICK_START — 🎨 the looks a kid may use + the Kids' Corner look picker (looks plan §13 / step 5; her decisions
// 2026-11-24: who picks — "Kid picks from mine"; Pre-K kids too — "Yes, with pictures"; where — "it would need to be on their
// kids corner"). Each control has ONE home, and only one of them can change the look at any moment:
//   · MOM'S TICK LIST — the Notebook tab's 🎨 look card, Mom only (momHere): "<name> may choose from:" one tick per look the
//     kid's notebook offers (HoweNotebooks.notebookOptions — never a typed list). Saved one tick at a time:
//     notebookSettings/<kid>/looksAllowed/<lookKey> = true, or removed. Ticking never changes the look itself.
//   · 0 or 1 ticked → Mom's picker works exactly as today; Kids' Corner shows nothing new.
//   · 2 or more ticked → the kid picks in their own Kids' Corner (kcKid) on "🎨 My notebook look"; Mom's picker becomes a
//     read-only line ("<name> chose <look>") and nbSetLook refuses — Mom changes it by changing the ticks. A look that is on
//     but not ticked keeps printing until the kid picks (no button selected); unticking down to one brings her picker back
//     with that look selected. Nothing here ever changes a kid's look on its own.
//   · THE KID'S TAP (nbLookKidSet) saves only notebookSettings/<kid>/notebookTheme — one targeted write, db && !_dryRun() only,
//     mirrored to the same local cache nbSetLook uses — and only for the kid whose Kids' Corner it is, only to a ticked look,
//     only while 2+ are ticked. Anything else is refused. nbSetLook's Mom gate is untouched.
//   · The buttons come from the look's own pieces (HoweNotebooks.lookCard: mascot, picture row, colour swatch), so no look is
//     typed in here and a child who can't read yet can choose. A change shapes only the NEXT notebook built: nothing is
//     rebuilt, re-laid or rescheduled; a week already printed or sent to a tablet is a stored copy and never changes.
//   · No separate "note to Mom": the games' 👍 note lives in mastery/<kid>_settings/gameLikes/<game> and is read only by the
//     games grid, so it doesn't fit a look; the kid's pick shows on Mom's look card instead.
```

## NBLEVEL

The original header of `// NBLEVEL_START` (9 lines, verbatim):

```
// NBLEVEL_START — one level (notebooks study step 2, approved 2026-11-23: "Notebook reads the Family grade (Pre-K to 8th), with
// an override … Headers show the right grade; the 5th/6th mismatch goes away. No content change."). A kid's notebook grade =
// the Notebook tab override (notebookSettings/<kid>/gradeOverride — Mom-only, one targeted value), else the Settings ▸ Family
// grade (roster .grade: "PreK", "K", "1"–"12"), else today's behaviour. haNbContext passes ctx.grade (the grade word — only when
// Mom set one of the two, so a kid with no grade set prints byte for byte what printed before) and ctx.gradeBand (Pre-K · K ·
// 1st–2nd · 3rd–4th · 5th–6th · 7th–8th; above 8th = 7th–8th for now — for later builds). notebooks.js NBLEVEL turns ctx.grade
// into the grade words on the pages; the kid's label on the Notebook tab ("Lincoln (5th 🐍)") follows it here (nbKidLabel).
// Grade words only — which notebook a kid gets (isPreK, GENERATORS), its content and level switches don't change.
// nbGradeOf (the US Path page's grade, which changes that page's content) is left as it is.
```

## NBLADDER

The original header of `// NBLADDER_START` (19 lines, verbatim):

```
// NBLADDER_START — 📚 the two notebook ladders, slice 1: the Mom-only "Ladders" card and the placement printout (notebooks study,
// her words 2026-11-23/24: "Build it"; placement for both — reading "Do a placement first", math "i think a placement on the math
// as well"; the optional harder stage on 5th/7th/8th "add the stage", off unless she switches it on for a child). notebooks.js
// NBLADDER holds the engine (HoweNotebooks.ladders); this block loads the content, keeps each kid's place and draws the card.
//   · The content: ladders/number_thinking.json and ladders/read_and_answer.json, static files beside the app. Fetched ONCE a
//     session, only when a kid has a ladder switched on, Mom opens the Ladders card, or she prints a placement — never at boot
//     (the same pattern as envPicsLoad: fetch, cache-bust only on GitHub Pages, kept in memory, a failure tried again only when
//     Mom taps "Try again"). sw.js keeps no offline copy (it caches the page and the lazy .js files only), so offline the card
//     says the ladders couldn't load and everything else is exactly as before; nothing throws.
//   · Saved per kid per ladder at notebookSettings/<kid>/ladders/<number|reading> = { on, lv, opt, cur }. Nothing saved = OFF.
//     Only Mom's taps on the card write (momHere), one targeted field per write, behind db && !_dryRun(), mirrored to the same
//     local copy as every notebook setting (ha_nb_settings). A new level drops cur, so the child starts at that level's first item.
//     cur is saved after a print by the slice that prints that ladder's pages (NBLADREAD below: reading, the 1st-grade notebook).
//   · The level: the one Mom picked (lv), else the kid's notebook grade (nbLevelGrade — Mom's override or the Family grade, not
//     today's fallback) through HoweNotebooks.ladders.defaultLevel; neither → "Pick a level".
//   · ctx.ladders (haNbContext): { reading|number: { on, lv, lvFrom, opt, cur, ready, next } } for the kid's saved ladders, or
//     null. next = ladders.next(…) for the target week when the ladder is on and loaded. The 1st-grade notebook reads reading
//     (NBLADREAD); the Pre-K / K and 1st-grade notebooks read number (NBLADNUM, after NBNAME); every other notebook prints nothing new.
//   · The card's note says per notebook what prints (NBLADREAD's note); NBLADDER_PAGES_NOTE is the "not yet" wording.
```

## NBLADREAD

The original header of `// NBLADREAD_START` (16 lines, verbatim):

```
// NBLADREAD_START — 📖 "Read and answer" in the 1st-grade notebook, slice 2 of the notebook ladders (notebooks study, her words
// 2026-11-23/24: "Build it"; reading "twice a week sounds great"; 1st grade "She reads them"). notebooks.js NBLADREAD prints the
// pages from the reading ladder haNbContext hands it; this block is the app's side of it:
//   · Which notebooks print it: asked of notebooks.js (HoweNotebooks.ladderPages), never a list of kids here. The card's note
//     says "Prints in the notebook on …" for the reading row of such a notebook, and the "not yet" wording for every other
//     notebook and for the number row.
//   · The days: the reading row gets day ticks (Mon–Fri, at most two), saved as ONE field — the reading ladder's "days", e.g.
//     "tuesday thursday" — through nbLadderWrite (Mom only, one targeted field, inert under ?dryrun=1). Nothing ticked = the
//     week's 2nd and 4th school day.
//   · Every Mom build (🖨 Print / Parent / 👁 Look, 📄 PDF, 📱 Send to tablet, the combined parent guide) waits for the reading
//     file first when that kid's reading ladder is on and the notebook prints it. If it can't load, the notebook builds exactly
//     as before (no reading pages) and Mom gets a plain note saying so, pointing at the Ladders card.
//   · The place: the builder reports out.readingCursor only when reading pages print; it is saved as the reading ladder's "cur"
//     at the same moment as the notebook's other saved places (the sight-word, letter and number cursors) — after the build,
//     only when it changed, Mom only, one field, never under ?dryrun=1. The same week built again writes nothing; next week
//     picks up after these passages.
```

## NBLADREAD3

The original header of `// NBLADREAD3_START` (8 lines, verbatim):

```
// NBLADREAD3_START — ✍️ write-first days for the reading passages, slice 3 of the notebook ladders (notebooks study, her words
// 2026-11-23/24: from 3rd grade up "Write first some days"). notebooks.js NBLADREAD3 prints the Read and answer page in the 4th-
// and 6th-grade notebooks too (the card's note follows HoweNotebooks.ladderPages, so it now says where it prints for them) and
// prints write-first days in all three. This block is the card's one home for the choice:
//   · "Write first: never · one day a week · both days" on the READING row, only for a notebook that prints reading and only
//     while the child's place is at a 3rd-grade level or higher (a 1st/2nd-grade page always shows its choices).
//   · Saved as ONE field — the reading ladder's "wf" = "one" | "both"; never = the field removed — through nbLadderWrite (Mom only,
//     one targeted field, inert under ?dryrun=1). Nothing saved = never. "One day a week" = the week's 2nd reading day.
```

## NBLADNUM

The original header of `// NBLADNUM_START` (11 lines, verbatim):

```
// NBLADNUM_START — 🔢 number questions in the notebook, slice 4 of the notebook ladders (notebooks study, her words 2026-11-23/24:
// "Build it"; number questions "5 a week"; Pre-K and K done with a grown-up). notebooks.js NBLADNUM prints a "Number thinking" page
// in the Pre-K / K notebooks (every look) and the 1st-grade notebook from the number ladder haNbContext hands it; this block is the
// app's side of it, the same shape as NBLADREAD's for reading:
//   · Which notebooks print it: asked of notebooks.js (HoweNotebooks.ladderPages(kid).number), never a list of kids here. The
//     card's note says so on the number line; every other notebook keeps the "not yet" wording.
//   · Every Mom build (Print / Look, PDF, tablet send, the combined parent guide) waits for the number file first when that kid's
//     number ladder is on and the notebook prints it — nbLadReadReady / nbLadReadReadyAll ask here. A failed load builds exactly
//     as before (no number page) plus a plain note for Mom.
//   · The place: the builder reports out.numberLadderCursor only when the page prints; nbLadReadPersist hands it here and it is
//     saved as the number ladder's "cur" through nbLadderWrite — only when it changed, Mom only, one field, never under ?dryrun=1.
```

## NSLADLVL

The original header of `// NSLADLVL_START` (15 lines, verbatim):

```
// NSLADLVL_START — 🧮 One source for every surface, step 6: the Number thinking ladder takes its LEVEL from the kid's stage on the
// 🧮 Math Fluency Path (PLAN_number_sense_2026-11-25.md §5 rule 6, §6a: "The ladder and the older kids' banks stay as their own
// test-prep content … but their number level comes from the same stage"). Her "Yes, start them", 2026-12-01, to: "the Number
// Thinking page sets its level from the kid's stage." The ladder's questions are not touched — only which level it starts from.
//   · NSLADLVL_MAP — CONFIRMED BY HER 2026-12-01 ("Yes, that map", to "1–2 Pre-K, 3–4 K, 5–6 1st, 7 3rd, 8 5th"). Stages 1–2 (numbers to 20) → Pre-K; 3–4 (more & less, tens) →
//     Kindergarten; 5–6 (number partners, + and − facts) → 1st grade; 7 (× and ÷ facts) → 3rd grade (skip-counting series and
//     number pairs); 8 (fractions, decimals & beyond) → 5th grade, the first level in the file past the 4th-grade rung (that rung
//     is the 4th-grade question bank, not ladder questions). A stage the map doesn't have → the saved level, as before.
//   · Only for a kid ON the path (nsKidArea: enrolled with a stage). Every other kid, a family without the unit, and the reading
//     ladder → exactly as before. Read-only: no Firebase, nothing written. The saved level (lv) is never written, cleared or
//     changed; the card hides its picker for a path kid and nbLadderSetLevel does nothing for one. Leave the path → the saved
//     level shows again.
//   · The place (cur) is the ladder's own: it climbs past a level by itself and never goes back. The stage is a FLOOR: when the
//     next unprinted question is BELOW the stage's level (the kid moved up a stage), the build starts at the first question of
//     the stage's level — the same as Mom picking a new level by hand. At or above it → the place carries on, untouched.
```

## ELROOM (2026-12-28) — ✍️ Ellis's daily page gives its spare room to the writing lines
- Found while checking the pages Adrienne put in with "Put both in". Not something she asked for, so it waits for her yes.
- Measured in Chrome over 125 days with his question banks, extra pages and the look back box: 9 subjects left 42 to 186 px empty, 12 left 23 to 167. With 15 or 16 the Tuesday page (the capital-letters question is the tallest) ran 15 px over.
- "Write your own sentence" and the two debrief lines grow with the room left (`flex:1 1 0`, old size as the least). The lines are real borders in a column that wraps, as many as fit at 24 px, five at most: a striped `background-repeat: round` looked right on the screen, but the 📄 PDF maker (html2canvas) dropped lines on paper. The debrief stops at 190 px. 13 or more subjects: the mission check goes three across. After: 9 and 16 subjects, no day cut and no name cut.
- `notebooks.js` `// ELROOM_START … // ELROOM_END`, just before LOOKBACK (which wraps it and still finds its own spots). Test `test_el_room.js`; `test_fixtures/el_room_out.js` gives the older file back.

## NB_COUNTPIC

The original header of `// NB_COUNTPIC_START` (6 lines, verbatim):

```
// NB_COUNTPIC_START — what the Pre-K number card counts, per kid, for any look (looks study §4 row 4; her answer 2026-11-24:
// "Make it a setting"). notebookSettings/<kid>/countPic = "animal" | "picture"; nothing saved = the look's own rule (construction
// counts the counting picture, every other look the animal of the day), so nothing prints differently until Mom taps. The answer
// itself lives in notebooks.js (pkCountPic, via HoweNotebooks.countPicFor) — this card only shows it and saves the choice. One
// targeted value: set, or remove when the choice is the look's own; mirrored to ha_nb_settings like the other notebook settings.
// The counting picture is NOT chosen here — its one home is the kid's row in the unit with a Counting deck (mastSetCountEmoji).
```

## ELPLAIN (2026-12-28) — 📓 the 4th-grade notebook's own child reads plain words
- Adrienne: "I don't need LSs to be in transformer theme and say things like debrief and stuff if they don't need to", then "yes fix away".
- `notebooks.js` `// ELPLAIN_START … // ELPLAIN_END`, before `generateEllis`, plus one line at the end of that builder. `EL_PLAIN_WORDS` is one pass of exact swaps over the finished pages (headings, moods, Brain Break, Creative page, footers); `EL_PLAIN_BANKS` rewrites the built-in Language, Math and Word sentences with the same ids, answers, numbers and skills; the picture at the top is an open notebook.
- Mom's banks are not changed. A bank word whose first example names a cartoon character prints her own second example.
- Every tag, size and colour is the same with and without it, so pages keep their shape. Fonts and colours were not part of the ask. Another family's child still gets NBTYPE_BANKS and NBTYPE_WORDS.
- A new heading in this notebook: write it plain in the builder, no swap needed. Test `test_el_plain.js`; `test_fixtures/el_plain_out.js` gives the older file back.

## NB_FOLLOWDRILL_WIRE

The original header of `// NB_FOLLOWDRILL_WIRE_START` (16 lines, verbatim):

```
// NB_FOLLOWDRILL_WIRE_START — 🔗 Follow the drills (slice 4 of PLAN_number_sense_2026-11-25.md §6d; her answers 2026-11-30: Q4 "Yes,
// one look-back", Q5 "Yes, 3 weeks", Q6 "Yes, follow drills", Q7 "Yes, within ten"). The engine is notebooks.js NB_FOLLOWDRILL;
// this wires it in:
//  • the switch: one per kid, notebookSettings/<kid>/followDrills (true/false, one targeted value, never under ?dryrun=1), on
//    the Notebook tab's level card beside the other level switches, behind the same Mom-mode gate they use. Nothing saved =
//    the notebook's own default (HoweNotebooks.followDrillsDefault, NB_FOLLOW_DRILLS_DEFAULT). Only a notebook that has
//    letters / numbers / shapes / sight words to follow shows it (HoweNotebooks.followsDrills).
//  • what the notebook learns (read only): ctx.followDrills = {on, decks}, the per-deck summary followDrillsDecks makes from
//    the kid's Mastery cards (masteryData[kid]: status + tier) and the drill + study history (scHistoryFor: mastery/history/<kid>
//    and the study log), as of the week's first school day; holidays and vacations (calendarData) don't count as school days.
//    Off = {on:false}; the notebook then builds exactly as before.
//  • the saved places it already had (the letter, number and sight-word places) carry fd = the look-backs owed, so their
//    "changed?" checks look at fd too (nbFdSig). Saved when they always were: 🖨 Print, 📄 PDF, 📱 Send to tablet — never by
//    the planner or the Notebook tab drawing. A week already on the tablet is a stored copy, so nothing changes under the child.
//  • the plain lines: the planner card (plan.followNotes); a notebook with no planner card (the sight words) shows them under
//    the switch.
```

## NB_NUMSTAGE_WIRE

The original header of `// NB_NUMSTAGE_WIRE_START` (12 lines, verbatim):

```
// NB_NUMSTAGE_WIRE_START — 🧮 the Pre-K notebook's numbers follow the kid's stage on the Math Fluency Path (one source, step 3 of
// PLAN_number_sense_2026-11-25.md §6a; her "Yes, start them", 2026-12-01, to "the notebook's number pages take their numbers from
// the kid's stage on the Math Fluency Path"). The engine is notebooks.js NB_NUMSTAGE; this hands it the stage and shows it.
//  • ctx.numStage (haNbContext): read only from NSSOURCE — nsKidArea(kid,"number") (the unit's kid row: enrolled + stage, the
//    level's ONE home) and nsCardsFor(kid,"number","notebook") (the stage's cards in the notebook's forms). Only the numeral
//    cards go across: {stage, label, unitId, title, numerals, from}. A kid not on the path / a family without the unit → null,
//    and every notebook builds exactly as before.
//  • The Notebook tab: one READ-ONLY line on a Pre-K notebook's level card, under 🔗 Follow the drills, for a kid on the path:
//    "🧮 Numbers follow Math Fluency Path · stage 2 (Numbers 11–20)" and a "Units ▸" tap that opens the unit at the kid's row.
//    No switch and no level control here; the stage is changed on the unit's kid row. It sits with the level switches, so
//    whoever sees them (Mom, and Dad with the Mom PIN) sees the same line. Off the path → "" and the card is byte for byte as before.
//  • Writes nothing, ever; nothing runs on load.
```

## NBT_TODAY

The original header of `// NBT_TODAY_START` (13 lines, verbatim):

```
// NBT_TODAY_START — 📋 the Today list beside the tablet page (PLAN_notebooks_study_2026-11-23 §16 / step 3; her words 2026-11-23:
// "they have all the pages that they need to do that day, maybe with like little buttons off to the side so it switches to the
// right things that they should be doing that day so they're not just doing the one school day thing"). The builder now marks
// every page of a tablet copy with its day(s) and a short name (notebooks.js NBT_TODAY: data-nb-day = weekdays | "week" |
// "last", data-nb-name); a week sent before that has neither and falls back to nbtDayOf's guess from the label, as before.
// The list = the chosen day's pages in book order (its own pages + every unit or extra page Mom ticked for that day), then
// "Any time this week". One tap goes to that page. ✓ = that page has writing saved (one stroke read,
// notebookWork/<kid>/<wk>/<page>/s/0, never the whole page); every page of the day ✓ → "All done for today". It only reads:
// nothing is written, the Notebook card is NOT ticked (Mom's default — the card is done the same way as with paper), and ink
// stays saved by page number. Layout: beside the page on a wide screen, a strip above it on a narrow one; one button folds it.
// It is never over the page and never inside nbt-hold, so the ink canvas still covers exactly the page and NBT_AUTOCHK's
// geometry (letter rects in the page's own 816 × 1056 units, canvas points as 0..1 of the canvas) is untouched. Same list on a
// kid's device and on Mom's (her answer-key pane stays beside the page).
```

## NBLADTAB_WF

The original header of `// NBLADTAB_WF_START` (16 lines, verbatim):

```
// NBLADTAB_WF_START — ✍️ a write-first day on the tablet: the choices stay covered until the child has written (notebook
// ladders, tablet slice; her words 2026-11-24: reading "Write first some days" — paper = the choices on the back of the sheet,
// tablet = the choices hidden until the child has written; and for every notebook page "no step may count on the kid covering
// something or not peeking — the page itself hides the answer"). NBLADREAD3 prints a write-first day as two pages: the front
// ("Read and answer" — the passage, and writing lines where a question is written first) and right after it the check page
// ("Read and answer — check": those questions again WITH their choices, heading .lr-back). On paper the back of the sheet does
// the hiding; on the tablet the next page is one ▶ away, so here the check page stays covered by a plain card ("Write your
// answers first, then your choices show here") until the front page has writing on EVERY question that has lines.
// "Has written" = the ink the tablet already saves for the front page (notebookWork/<kid>/<week>/<page>, the same read the
// page's own ink load makes) — a stroke inside a question's own area (its words + its lines, in the page's 816 × 1056 units,
// NBT_WF_PAD of slack). No "I wrote it" button. A page that can't be measured falls back to any writing on the front.
// Once open it stays open for that week's copy: this device remembers it (HA_LS NBT_WF_LS, per kid · week · copy), and
// writing already saved on the check page itself also means it was open — so erasing the front later never covers it again.
// A grown-up (wbMomEyes, or Dad's unlocked link) always sees it. Nothing new is written to the database; the page markup,
// printing and the PDF are untouched (all of this lives in the viewer). A week with write-first off has no check page, so
// nothing here does anything. Works offline as the viewer does: the writing on screen opens it with no network at all.
```

## NBLADTAB_SAY

The original header of `// NBLADTAB_SAY_START` (8 lines, verbatim):

```
// NBLADTAB_SAY_START — 🔊 tap to hear a number question on the tablet (notebook ladders, tablet slice; her words 2026-11-24:
// a 1st-grade number-line question is read aloud "Only when tapped"). The tablet copy's Number Thinking page marks each question
// the child does alone with the words to say (notebooks.js NBLADTAB_SAY: data-nb-say — the printed line read out, then the
// question's short spoken line; never a choice, the answer or the rule; none on a grown-up's "Read aloud" question). Here the
// page on screen gets one small 🔊 per marked question, in the page's empty left margin beside the question's number — over the
// page, never in it, so nothing on the page moves, and nothing prints (paper and the PDF never have the marks or the buttons).
// One tap = mastSpeak (the drills' own voice: Mom's chosen voice on this device, the iPad fixes, the recorded fallback) says
// that question once. Nothing speaks by itself: not on opening, not on a page turn. Nothing is written anywhere.
```

## NSSOURCE

The original header of `// NSSOURCE_START` (13 lines, verbatim):

```
// NSSOURCE_START — 🧮 One source for every surface, step 1 (PLAN_number_sense_2026-11-25.md §6a, §6b row 3; her words
// 2026-11-25: "interchangeable" "means used by mastery, unit, notebook, games etc"; Q2: one unit per area, several areas at
// once). The foundation the later steps read. Wiring only: NOTHING calls this yet, so no page, notebook, game or sprint
// changes, for any kid. Read-only: no Firebase, no write, no new field on any card in any family's data.
//   · Each area names its unit (Number = the 🧮 Math Fluency Path) and tags every card with its STRAND (the plan's §2 skills)
//     and its FORMS (the ways it can be practised). The tags live HERE, in the code, by rule from the card's deck and family —
//     never on the saved unit: a starter unit is copied into a family once and STARTERUP never rewrites a card, so a tag on
//     the record would never reach the families already holding it. By rule, every family has the tags with the code.
//   · Each surface has its own forms (§6a: never the same task twice in the same form): the drill says it, the notebook makes /
//     places / explains it, the games choose / match / order / sort it, the card sprints race it.
//   · nsKidArea(kid,area) is the one question a surface asks: what stage is this kid on in this area, and which cards and
//     strands does it hold? The answer comes only from the unit's kid row (kidStage + enrolled) — a kid's level has ONE home.
//     A kid not on the unit → null, and a surface does exactly what it did before.
```

## NSROUTE

Custom paths slice 3 (`PLAN_custom_paths_2026-12-02.md` §2c, §5, §10), her "Yes, start them" 2026-12-02. Wiring only: the
answers "now, back, or not yet?" and "how far?" live in ONE place inside NSSOURCE, so a later custom path (slice 4 on) changes
them in one spot. No `route` is read or saved; no setting, control or write. Every reader's output is the baseline's
(`test_route_wiring.js`: the whole app in the demo sandbox, this tree vs the tree minus the feature).

**The contract.**
- `nsKidRoute(kid, area)` → `{stage, level, when}` or `null` (the area has no unit in this family, or the kid isn't on it:
  no stage, or not enrolled — nsKidArea's rule).
  - `stage` — the number on the unit's kid row (`kidStage/<kid>/stage`), as a Number.
  - `level` — how far the kid has got. Today it IS the stage. A route will make it "the highest typical stage started or known".
  - `when(card | stage number)` → `"now"` (its piece is running) · `"back"` (ready or already known) · `"notyet"` · `null`
    (no stage on the card: not on the path's stages). Today: equal to the stage → now, lower → back, higher → not yet.
- `_nsRoute(u, kid)` is the same with the unit in hand; only NSSOURCE calls it (nsKidArea).
- `nsKidArea`: `held` = every card whose `when` is now or back; `now` = `when === "now"`. Output unchanged.

**Readers moved.** NSLADLVL: the ladder level is `NSLADLVL_MAP[R.level]` (the line still shows the stage). NB_MATHPLAY_WIRE:
each `ctx.mathPlay.cards[i]` carries `when`, and `ctx.mathPlay.level` the level. notebooks.js `mpWeek`: "this stage" = a card
whose `when` is now, "look back" = back, not yet is skipped; a kind's `stages:[lo,hi]` is matched against the level. A ctx
without `when` / `level` (built by hand) gets today's rule from the stage, so older callers print the same page.

**Left, on purpose** (each still asks the stage number itself): `unitStageStatus` + ➡ (every staged unit, on the move-up
write path; "next on this track" is slice 4's) · STARTERUP "at or past" (a write planner for every starter unit; never runs
for either path at starterVer 1) · `nbNumStageCtx`'s "first numeral of the highest stage with numerals" (an order among back
pieces; plan §4 gives a route a different rule — slice 5) · NUMCHECK labels and check-up ids (names only) · `MFP_TO_FROM`
(not in main) · notebooks.js `CB_SHAPE_STAGES` (plan §12).

**One edge, unreachable today.** `mpWeek` reads the stage with `parseInt`, the one source with `Number`. For a saved stage that
isn't a whole number (the app never writes one: the stage comes from the unit's own stage numbers) the two used to disagree;
the page now follows the one source.

## NSSHAPES

The original header of `// NSSHAPES_START` (11 lines, verbatim):

```
// NSSHAPES_START — 🔷 Shapes through the same wiring (one-source step 7; PLAN_number_sense_2026-11-25.md §6a, §6b row 15; her
// "start both", 2026-11-30: "Shapes get the same treatment numbers just got, so the notebook, drills and games all read one
// list"). Step 1 only, as Numbers had: the area's tags and lookups. NOTHING calls them yet, so no drill, page, notebook, game or
// sprint changes, for any kid. Read-only: no Firebase, no write, no new field on any card in any family's data.
//   · Its unit is the 🔷 Shapes Path (SP_STAGES above: deck "Shapes", 1 Basic shapes → 2 More flat shapes → 3 Solid shapes).
//     nsCardTags, nsAreaUnit, nsKidArea and nsCardsFor work for it unchanged: the area only brings its strands, their forms
//     and its strandOf rule. A kid not on the Shapes Path → null, and a surface does exactly what it did before.
//   · Strands = what the path's cards practise today (§6a, Pre-K/K: name flat and solid shapes). The strand comes from the
//     card's FAMILY, by rule read off SP_STAGES, so a family added to a stage is tagged with the code: the "Count the sides"
//     family → sides; a family of the solid stage → solid; any other path family → flat; a family the path doesn't have → null.
//   · Its keys join the shared tables and never replace a Numbers key (the test pins Numbers result for result).
```

## NUMCHECKBTN

The original header of `// NUMCHECKBTN_START` (8 lines, verbatim):

```
// NUMCHECKBTN_START — 🧮 "Where is this child?" — the door to the printable five-minute number check (slice 1, print half, of
// PLAN_number_sense_2026-11-25.md; her "Yes, check first" and "Yes, build it", 2026-11-30). One home: each kid's row on the
// 🧮 Math Fluency Path unit — the row where the saved results will live later (the plan's slice 1) — for EVERY kid on the roster,
// on the path or not (no kid is on it today), at any level: the grown-up picks Little (Pre-K–1st) or Big (2nd–6th+).
//   · Grown-ups only: momHere() (Mom mode or the admin PIN) or Dad's own link — the same tap for both. A kid never sees it.
//   · Writes NOTHING. The tap opens a new tab at once (so iPad Safari allows it), then fetches numcheck.js the first time
//     (HA_LAZY_FILES.numcheck) and fills the tab with the page and prints. Saving the ticks is a later slice, not this one.
//   · Every other unit, and this unit for a grown-up who isn't here, gets "" — its kid rows are byte for byte as before.
```

## NSROW

The original header of `// NSROW_START` (11 lines, verbatim):

```
// NSROW_START — 🧮 Number skills on the kid's row (slice 3 step 2 of PLAN_number_sense_2026-11-25.md; her "Yes, start it",
// 2026-11-30, to "each kid's row shows which number skills they're on"). DISPLAY ONLY — it writes nothing and changes nothing the kid
// drills, is scheduled or prints. One line under a kid who is on 🧮 Math Fluency Path: a chip per number skill (NSSOURCE's
// strands, in their order) the kid has cards for in the drills, and where it stands from those cards:
//   · learning      — any of its cards is still being introduced (status "introduction")
//   · ✓ passed off  — every card the kid has is on the learned/graduated rung
//   · practising    — otherwise (cards on the ladder, still being reviewed)
// Parked cards and path cards not yet in the drills are left out. The chip's hover gives the counts.
//   · The same grown-ups as the rest of the row: momHere() (Mom mode or the admin PIN) or Dad's own link. A kid never sees it.
//   · "" for every other unit, a kid not on the path, a kid with no number cards in the drills — the row is byte for byte as before.
//   · Nothing else calls NSSOURCE in this change.
```

### 🔷 Shape skills (2026-12-01, her "Yes, start them" to "Shapes line on the kid's row: next to Number skills, showing which
shape skills the kid is learning, practising or has passed off")

- The same function serves both areas: `NS_ROW_LABEL` maps an NSSOURCE area to its line's label (`number` → "🧮 Number
  skills", `shapes` → "🔷 Shape skills"). The row's unit picks the area (its id or its starter is that area's unit). An area
  with no label here gets no line, so a new NSSOURCE area shows nothing until it is given one.
- Shapes chips, in NS_STRANDS order: Flat shapes · Count the sides · Solid shapes (NSSHAPES's tags). Stage 1 can show only
  Flat shapes; stage 2 adds Count the sides (Heptagon, Nonagon, Decagon); stage 3 adds Solid shapes.
- Cards are matched as the number line matches them: Mastery item subject "Shapes" + prompt = the unit's card name. Every
  path name has its drill drawing (mastShapeVis) and every MAST_SHAPE_SIDES shape is a path card, same spelling. A family's
  own Shapes card that isn't on the path (or is spelled another way, e.g. lowercase) is not counted.
- Test: test_shapes_kid_row.js. test_ns_kid_row.js's sandbox now loads SP_STAGES (the Shapes row asks NSSHAPES).

## MFP_NUM100

The original header of `// MFP_NUM100_START` (18 lines, verbatim):

```
// MFP_NUM100_START — 🧮 Numbers 21–100, an EXTRA PACK on the Math Fluency Path (PLAN_number_sense_2026-11-25.md §1e steps B–C,
// §6b slice 2; her answers 2026-11-30: Q9 "Yes, to 100", and "Beside his stage" — the numerals past 20 run ALONGSIDE whatever
// stage the kid is on, so More & less and Number partners never wait behind 80 numeral cards; reading "67" is not the gate).
//   · Not a stage. The path's stage line is untouched (… Numbers 11–20 ➡ More & less ➡ Number partners …): no stage number, no
//     card on the unit's record, no starterVer change, no "＋ Add the new stages" offer. The pack's cards live HERE, in the code.
//   · The cards: the "Numbers" deck — the same see-it-say-it flash card as 1–20, no back (the kid says it). The order is the
//     order new cards start in: the tens 30–100 first (the landmarks; 10 and 20 are already 1–20 cards and a deck holds one card
//     per name, so they aren't repeated), then one decade at a time: 21–29, 31–39 … 91–99. 29 ends one decade and 31 starts the
//     next, with 30 already started as a landmark. Stops at 100. 80 cards. Strand "numerals" comes from NSSOURCE's deck rule.
//     NUM100ORDER 2026-12-18 (Dad's pick, "Grow the drill to meet the paper"): the order is now plain counting order, 21, 22 … 29,
//     30, 31 … 100, so the next drill cards are the numbers the notebook's Number of the Day is already on. Same 80 names and
//     families. A kid who added the pack before keeps the order saved in the bank.
//   · One home: Units ▸ 🧮 Math Fluency Path ▸ the kid's row, for a kid ON the path (any stage). A grown-up only — Mom mode or
//     Dad's own link, the same gate as the row's 🖨 number check; a kid never sees it. "＋ Add Numbers 21–100 (80 cards)" →
//     a plain question → Add. Once the kid has all 80: "Numbers 21–100 · N of 80 on the ladder · learning 30, 40, 50".
//   · The tap writes ONLY to that kid's Mastery, one targeted multi-path update: each pack card not already in the kid’s Numbers bank
//     (mastery/<kid>_custom_items/<i>), the first few as learning cards (mastery/<kid>/<i>) — only into open Numbers learning
//     slots (the kid’s own cap, as the drill's auto-pull counts it), so cards still learning from 1–20 finish first — and, only if
//     the kid has none yet, the Numbers deck's flash mode and how-to note. Never kidStage, enrolled, the unit's record, any other
//     kid. Moving stage (➡ / _ustApply) adds only that stage's cards and never removes a bank card, so the pack and the stage
//     never touch each other. After that the drill's own auto-pull starts the rest in bank order. Nothing on load.
```

## MFP_TENSONES

🔟 Tens and ones — number-sense plan slice 10, the drill half (PLAN_number_sense_2026-11-25.md §6b row 10; her words 2026-12-01:
"start these New Pre-K pages and decks: … tens and ones …"). The notebook half (build it, what number is this, 10 more / 10 less)
is a sibling piece in `notebooks.js`. Test: `test_mfp_tensones.js` (whole app in the demo sandbox, this tree vs. the tree minus the
feature, made-up kids).

- **A pack beside the stage, built like MFP_NUM100 / MFP_QUICKLOOK.** Cards in code (`_mfpToCards`), never on the unit's record.
  "＋ Add Tens and ones (22 cards)" on the kid's row of the 🧮 Math Fluency Path unit — Mom mode or Dad's own link — for a kid on the
  path's roll (stage + enrolled) **at stage 4 (Tens) or later** (`MFP_TO_FROM`). Before stage 4 the row is byte for byte as before;
  a kid who already has the whole pack keeps the "has it" line at any stage. A confirm first, then ONE
  `db.ref("mastery").update(paths)` for that kid. Nothing on load.
- **Its own deck, "Tens and Ones", flip mode** — not the path's "Number Sense" deck: stage cards are appended to the bank when a stage
  starts, so in a shared deck stage 5's Number partners would queue behind 22 pack cards for Number Sense's three learning spots.
  Its own deck keeps its own three spots (the kid's `cat_intro_max` if set), so the pack never holds the path back.
- **The cards (22, learning order).** Teens · 1 ten and some ones: 1 ten and 3 ones → 13 · 1 ten and 6 ones → 16 · 13: how many
  tens? → 1 ten · 1 ten and 9 ones → 19. Tens · 0 ones: 3 tens and 0 ones → 30 · 30: how many tens? → 3 tens · 5 tens and 0 ones → 50
  · 8 tens and 0 ones → 80. To 50: 2 tens and 4 ones → 24 · 25: how many tens? → 2 tens · 3 tens and 1 one → 31 · 31: how many tens?
  → 3 tens · 4 tens and 7 ones → 47 · 42: how many tens? → 4 tens. To 99: 5 tens and 8 ones → 58 · 64: how many tens? → 6 tens · 2 tens
  and 7 ones → 27 · 7 tens and 2 ones → 72 · 6 tens and 3 ones → 63 · 89: how many tens? → 8 tens · 9 tens and 5 ones → 95 · 71: how
  many tens? → 7 tens. Why: teens first as "a ten and some ones" (K.NBT.1) — the path's own "10 + 4" teen cards (stage 4, Number
  Sense) stay theirs, these say the same teens in tens-and-ones words; then the decades with 0 ones (the 30-not-3 trap); then a
  spread to 50 and to 99 (1.NBT.2). The plan's traps are paired on purpose: 13 / 30, 13 / 31, 27 / 72. No card the path has.
- **The drill card** is a plain flip card (the drill's form is SAY; the answer is on the back, as every flip card). Front of
  "T tens and O ones": T blue ten-sticks (ten cells each) and O orange dots (`mtoSvg`, inline SVG, no text) above the words —
  never the numeral. Front of "N: how many tens?": the number big and the question. Hint "tap to see the answer" and a plain back,
  as Number Sense (two existing lines name the new deck beside "Number Sense"). Backs are saved per kid like the path's own
  (`<kid>_settings/definitions/<card>`, only where none is saved, so Mom's edit wins) and ride on each learning card as `answer`;
  the drill's auto-pull carries the back onto every later card.
- **Write paths (one update at `mastery/`, that kid only):** `<kid>_custom_items/<n>` × 22 (cat "Tens and Ones") ·
  `<kid>_settings/definitions/<card>` × 22 (missing ones only) · `<kid>/<n>` × the open learning spots (3 by default) ·
  `<kid>_settings/cat_modes/Tens and Ones` = "flip" (if unset) · `<kid>_settings/cat_instructions/Tens and Ones` +
  `cat_instructions_kid/Tens and Ones` (if neither is set). Never kidStage, enrolled, the unit, another unit or another kid.
- **Tags:** NSSOURCE's rule, one line in `strandOf`: deck "Tens and Ones" → placevalue (say · make · place · explain · match ·
  speed); `_nsgForms` tags the pack's cards the same way (one line, as 21–100 and Quick Look).
- **Games / sprints for a path kid with the pack:** IN — Match and Memory ("4 tens and 7 ones" ↔ 47, card ↔ back), Beat my time
  (newly offered: it now has a deck), the sprint from drill items, 🗣 Mom says. OUT — Which one?, Whack-a-mole, Bingo, True / Not
  true, Sort it, Go Fish, Jeopardy, Teach it, Connect Four, Sure?, Kaboom, Name all; Categories and Sort it offer no deck for this
  kid at all (NSGAMES keeps their list, nothing playable). Same-pair Match / Memory: out (no tile picture). A kid off the path with
  these cards: every game's own rule, untouched.
- **Found, not changed:** Unjumble ("jumble") isn't in NSGAMES' list, so for a reader it takes the 8 "N: how many tens?" fronts as
  sentences to put in order — as it already does the path's "Which is bigger: 12 or 15?" cards. Fix belongs in NSGAMES (give
  jumble a form list, e.g. `jumble:[]`), not here.
- **Printed drill (PAPERDRILL, pinned, not changed):** the tester's sheet reads "1 ten and 3 ones" with 13 beside it; the deck is
  off the kid's page by default (no picture there). Sensible as is. **Notebook number pages:** they read the path's own stage cards
  (`nsCardsFor`), so the pack never reaches them; the 🧮 Number skills chips on the row count the path's cards only (as 21–100).

## MFP_PV1000

(New block, 2026-12-22.) 🔢 **Numbers to 1,000**, a fourth extra pack beside the stage on the 🧮 Math Fluency Path. From the
12/21 readiness check for a brand-new 1st / 2nd grade family (list item 6, "Extend … Math Fluency (place value to 1,000)";
Dad's "go on all", 2026-12-22). `index.html`, right after `MFP_TENSONES_END`. Test `test_mfp_pv1000.js` (whole app in the demo
sandbox, this tree vs. the tree minus the feature, made-up kids). The notebook half is `NB_MP_PV` below.

- **The cards** (34, deck `Place Value`, in the code, never on the unit), six sets in learning order: Count by 2s (4) · Count by
  5s (4) · 10 more, 10 less (6) · Even or odd (6) · Bigger or smaller (6, two-digit, the swapped-digit traps 47 / 74, 62 / 26,
  58 / 85, 36 / 63) · Hundreds (8: "10 tens", "3 hundreds, 4 tens and 5 ones", "345: how many hundreds?", 206 with its 0,
  570, 829, 999, "10 hundreds" → 1,000). Flip cards: say it, flip to check. No two cards share a back except even / odd.
- **The picture** (`mpvSvg` / `mpvVis`): a hundreds card's front shows hundred-squares (green), ten-sticks (blue) and dots
  (orange), never the numeral. The other sets are read as written.
- **Offered from stage 5** (`MFP_PV_FROM`), to Mom or Dad, on the kid's row: "＋ Add Numbers to 1,000 (34 cards)". The tap
  (`mfpPvAdd`) is the sibling packs' tap: one `db.ref("mastery").update` for that kid (list entries, backs, the first learning
  cards up to the deck's limit, flip mode, how-to), behind `db && !_dryRun()`. Nothing on load. It does NOT start by itself
  (PACKAUTO is the 21–100 pack only).
- **One list of extras**: row `pv1000` in `NS_EXTRAS` (after `tensones`), strand `bignum` ("Skip counting, comparing and
  hundreds"), forms say · make · place · explain · match · speed, the same as tens and ones. So Match / Memory / Beat my time
  and the sprints take the cards; the choose games do not. Sort it can only ever make an even pile and an odd pile.
- **Hooks outside the block** (each marked `MFP_PV1000`, listed as swaps in the test): the row, `strandOf`, the strand's name
  and forms, the card's picture (`bigVis`), the flip wording (`_learnFlip`: "tap to see the answer", back plain), and
  `nbMpLinePack` (next point).
- **The paper follows the drill** (Dad's rule 2026-12-18): the row carries `mathPlayDrill:true`. For such a pack `nbMpLinePack`
  hands the Math play page only the cards that have a card in the kid's drill (not parked); a card still waiting in the list
  stays off paper. They go as this-stage work at any stage. Every other pack is handed over as before.
- Not done here: Burris / DeWalt copies; a one-tap start (the "start 1st / 2nd grade units" button is another thread's);
  100 more / 100 less, comparing three-digit numbers, number words, expanded form in the drill.

## NBNEEDS

The original header of `// NBNEEDS_START` (11 lines, verbatim):

```
// NBNEEDS_START — 🔁 "Giving trouble this week" on the Notebook tab, for every kid (study step 1 "See it", her yes 2026-11-23:
// "I really want these notebooks to complement their drills and study sessions, not be redundant, and be very customizable
// per kid, and to help add extra practice where necessary"). A Mom-only, READ-ONLY card: the drill cards giving this kid
// trouble, by the ONE rule the notebook already uses to bring cards back (notebooks.js juCurriculumFromMastery, fed by
// haNbContext): a card is in trouble when it was missed (or "almost") on any of the 6 newest practice days — drill days and
// study sittings both (scHistoryFor) — or it has dropped a rung (drop_count > 0) and is not back up to a weekly, bi-weekly,
// monthly or graduated tier. Worst first by recentMiss*3 + drop_count*2. Card status is not looked at (the notebook doesn't): a parked
// card that slipped still counts; a card in introduction counts only once it is missed. By card, not by its text, so a
// two-direction card stays two cards. Per deck it says whether this kid's notebook can bring the deck to paper today —
// asked of notebooks.js (HoweNotebooks.reviewDecks), never a list of kid names here. The card writes nothing; the
// review-slots stepper below it (nbSetReviewCap, its one home) now shows for every kid whose notebook reads reviewCap.
```

## NB_CUSTOM

The original header of `// NB_CUSTOM_START` (7 lines, verbatim):

```
// NB_CUSTOM_START — 🎛 one "Customize this notebook" card per kid (PLAN_notebook_looks_2026-11-23 §14, step 4; her answer
// 2026-11-24, question 12: "Yes, one card"). It MOVES controls only — each keeps its render function, handler, path and block.
//   · Top line, always shown, the one home of: Grade (nbLevelCardHtml) · Look (Mom's pills, or the read-only "<name> chose…"
//     while 2+ looks are ticked) · Printed / On the tablet (nbtSegHtml); then "Everything else is the usual for <grade>."
//   · ▸ Customize: 📏 Level (Pre-K switches, Extra pages, Ladders) · 🔁 Struggles (trouble card, Review stepper) · 🧩 Units
//     (read-only lines with a jump to Units; Daily Grams) · 🎨 Look (name, counting picture, "may choose from"). A dot = not the
//     default (nbCustomDots). Writes nothing: open/folded is this device's (HA_LS ha_nbcust_open). momHere() only — Mom or Dad.
```

## NB_CUSTOM_COPY

The original header of `// NB_CUSTOM_COPY_START` (7 lines, verbatim):

```
// NB_CUSTOM_COPY_START — 🎛 "Same as another kid…" (looks plan §14; her answer 2026-11-24, question 12: "copies settings only").
// Pick one of this family's other notebook kids (NB_KIDS — the roster); the card lists each change (old → new), Copy / Cancel. Copy
// writes one path per change under notebookSettings/<kid>/ (set, or remove), db && !_dryRun() only — never the whole node.
//   · COPIES, where this kid's notebook offers it: gradeOverride · nbMode · notebookTheme (only Mom's choice) · looksAllowed/<look> ·
//     nbLevel/<switch>, countPic (Pre-K) · extraPages/<page> · reviewCap · unitDays/<unit> (both in it) · ladders/<kind>/on|opt|wf.
//   · NEVER: notebookName, every cursor, dailyGrams, ladder lv/cur/days, tablet, juPicks, banks, checks, personal info, a kid's own
//     look pick (2+ ticked: the ticks copy, the look stays until the kid picks), anything outside notebookSettings.
```

## NSGAMES

The original header of `// NSGAMES_START` (18 lines, verbatim):

```
// NSGAMES_START — 🧮 Games use the number skills (number sense slice 3, step 4 of PLAN_number_sense_2026-11-25.md §6a; her "start both",
// 2026-11-30, to "number games pick their cards by skill (counting, numerals, more and less) from the one source, instead of each game
// keeping its own list"). The plan's rule: a game is never a third copy of the drill's task — "each game uses a card only in a form the
// drill doesn't". The drill's form is see it, say it; the games' forms are choose, match, put in order, sort (NS_SURFACE_FORMS.games).
//   · Each game that plays number cards names the form a kid ANSWERS in (its own header in games.js / index.html says how):
//       match — Match, Memory flip, Beat my time (tap the pairs)      choose — Which one?, Whack-a-mole, Bingo, True / Not true
//       sort  — Sort it                                               none (the drill's own see-it-say-it/type-it, or explain) —
//         Go Fish, Jeopardy, Teach it, Connect Four, Kaboom, Sure? then flip, Categories, Name all
//     A game not listed (Battleship: half find, half name; Unjumble: word order; Brain Dump, Build it, Hangman, ID Flash, Picture
//     Puzzle, ABC Train: no number cards today) is left exactly as it is.
//   · A card of the 🧮 Math Fluency Path stays in a listed game only when its skill (NSSOURCE's strand) comes in that game's form
//     (NS_STRAND_FORMS); every other card — every non-number card, a number card that isn't the path's, a card whose family the code
//     doesn't know — is kept as today.
//   · Only for a kid ON the path (nsKidArea: enrolled + a stage). A kid not on it, a family without the unit: the game's own list,
//     the same array, byte for byte. If the rule would leave a game with NO deck to play for this kid (its own deck rule, asked
//     on both lists — NS_GAME_DECKS), the game keeps today's list: a game never disappears because of this rule.
//   · Mom's 🎮 Games grid (GAMEGRID) stays the one on/off per deck; its "–" cells follow the same rule (a game that can't use a
//     deck's cards shows "–", as for any other card it can't play). Writes nothing.
```

### 🔷 Shapes too (2026-12-01)

Her "Yes, start them" (2026-12-01) to: "Games and sprints by shape skill: they take shape cards from the one source, as they now do
for numbers." The same rule, widened from one path to every path the kid is ON — not a copy:

- `_nsgForms(u, area)` builds one map per path (deck + card name → the skill's forms); the Numbers 21–100 pack is added to the
  number map only. `_nsgKidForms(kid)` joins the maps of the paths this kid is on (🧮 numbers and/or 🔷 shapes), or gives null when
  the kid is on none. `nsGameItems` and the sprints' `_nsSprintKeep` both read it. A card follows ITS OWN path: a Shapes card is
  checked only when the kid is on the 🔷 Shapes Path, a number card only when the kid is on the 🧮 Math Fluency Path.
- What changes today (NSSHAPES' forms: flat · sides · solid all have choose, match, sort and speed; none is a say-it game's form):
  - Match, Memory flip, Beat my time, Which one?, Whack-a-mole, Bingo, True / Not true: every shape stays (as before).
  - Sort it: every shape stays — it can't play the Shapes deck today anyway (grid "–" before and after).
  - Go Fish, Jeopardy, Teach it, Connect Four, Kaboom, Sure? then flip: they played the Shapes deck before; for a kid on the Shapes
    Path the shapes leave, and the 🎮 grid cell reads "–". When Shapes is the kid's only deck those games can play, the
    never-empty rule keeps today's list (a Pre-K kid with only Shapes sees no change at all).
  - Categories, Name all: never could play Shapes; nothing on screen changes.
  - Card sprints (drill pool, 🗣 Mom says, unit speed rounds, 🔮 estimates): no change — every shape skill has the speed form.
- A kid on the number path only, a kid on neither, a family without a path: byte for byte as before (test_shapes_games_sprints.js).

## NSSPRINT

The original header of `// NSSPRINT_START` (19 lines, verbatim):

```
// NSSPRINT_START — 🧮 Card sprints use the number skills (number sense slice 3, step 5 of PLAN_number_sense_2026-11-25.md §6a; her
// "Yes, start them", 2026-12-01, to "sprints pick their number cards from the one source, the way games now do"; and her yes
// 2026-11-30 to "number dash in step 5"). The plan's rule: each surface uses a card in its OWN form, and the card sprints' form is
// speed — "how many in 45 seconds" (NS_SURFACE_FORMS.sprint). A card whose skill isn't a speed skill is never raced.
//   · The card sprints, and where they read their cards (one reader each, both hooked below):
//       the drill pool (sprintDrillPool) — "From drill items", 🗣 Mom says, and every drill track a Sprint Plan opens (a naming
//         dash, a math-fact dash …): cards past the sprint gate with the Sprint switch on, never a card still being learned;
//       the unit's speed rounds (unitSprintRounds, + its 🔮 estimates) — a round per deck and per family, unlocked when every
//         card in it is past the gate.
//     Not here: Book Sprints (the printed Math Sprints books, their own sheets, no cards), phonogram and Editor Rules sprints, games.
//   · A card of the 🧮 Math Fluency Path (or of the Numbers 21–100 pack) stays in a sprint only when its skill comes in the speed
//     form (NSSOURCE's NS_STRAND_FORMS, the same map the games read: _nsgForms). Today that drops "Which is bigger?" (compare),
//     and at stage 8 the fractions and units cards; numerals, counting, more / less, tens, partners and facts all race. Every
//     other card — every non-number card, a number card that isn't the path's — is kept as today.
//   · Only for a kid ON the path (nsKidArea: enrolled + a stage). A kid not on it, a family without the unit: the sprint's own
//     list, the same array, byte for byte. If the rule would leave a sprint with nothing to run, it keeps today's list (a unit
//     deck keeps all its rounds; a round the rule empties is left out while the deck's other rounds still have cards).
//   · "Once they're solid" (§6a): the sprint gate already keeps every card that is still being learned off the clock, so
//     nothing here changes that. The page's counts (eligible · not ready yet · still climbing) follow the same rule. Writes nothing.
```

## NB_SHAPESTAGE

`notebooks.js` — the Pre-K notebook's ⭐ Shapes Path switch follows the kid's REAL stage on the 🔷 Shapes Path. Her "Yes, start
them", 2026-12-01, to two of the four Shapes follow-ups: "Notebook follows the real stage: the Pre-K notebook's ⭐ Shapes Path
switch reads the kid's stage from the unit. Today it guesses from the hardest shape in the kid's deck." and "Shape of the Day
from the one source: the notebook picks its shape from the kid's stage."

- Before: `pkCurriculum` (PREKLEVEL) took the kid's Shapes drill deck, found the HARDEST stage any of its shapes sits in, using
  `CB_SHAPE_STAGES` (a hand copy of `SP_STAGES` — the same 26 names, stage by stage, checked 2026-12-01 by the test), and added
  every shape of that stage and the ones before. Wrong in two ways: a kid moved up a stage whose deck doesn't yet hold a harder
  shape stayed on the old stage (stage 2 kid → only the basic 4); one hard shape added by hand jumped the list to that stage
  (stage 1 kid + a cube → all 26).
- Now, for a kid with `ctx.shapeStage` AND ⭐ Shapes Path on, `shapeStageCur` (called once in `generatePreK`, right after the
  curriculum is built) replaces the list with the unit's own cards for stages 1..N, in the unit's order, then the kid's own
  Shapes drill cards that aren't on it (not parked: a shape Mom added by hand still counts, as a hand-added number does in
  NB_NUMSTAGE). `shapesLearning` (drill cards with status "introduction") is rebuilt from the same deck, so the rotation in
  `generatePreK` still opens the week on them.
- A unit card `juSvgShape` can't draw is left out (asked without leaving a "no drawing" warning behind). Every SP_STAGES name has a
  drawing today, so nothing is left out. A shape Mom put in the DRILL herself with no drawing still prints its placeholder and
  warning, as before.
- Unchanged on top: 🔗 Follow the drills (fdPlanShapes) leaves out passed-off shapes; 🔁 missed shapes come back; Mom's picks win
  (the planner offers the list); the cover shows this week's picks (CB_COVER_WEEK); colours untouched.
- No `ctx.shapeStage` (a kid not on the path, a family without the unit, every school-age notebook) or the switch off = nothing
  runs, byte for byte. `CB_SHAPE_STAGES` stays (the switch still uses its guess for a kid not on the path).

## NB_SHAPESTAGE_WIRE

`index.html` — hands NB_SHAPESTAGE its input and shows the stage. Same yes as NB_SHAPESTAGE.

- `nbShapeStageCtx(kid)` → `{stage, label, unitId, title, names}` read only through NSSOURCE: `nsKidArea(kid,"shapes")` (the
  unit's kid row — enrolled + stage, the level's one home) and `nsCardsFor(kid,"shapes","notebook")` (the cards up to the stage,
  in the notebook's forms; every Shapes Path card has "make"). Into `haNbContext` as `shapeStage`, just before `numStage` (the
  line's end, `followDrills … ladders`, is pinned by other tests). Not on the path / no unit → null.
- `nbShapeStageRowHtml(kid, lookOpts, on)` → one READ-ONLY line right under the ⭐ Shapes Path switch row on a Pre-K notebook's
  level card, only while that switch is on: "🔷 Shapes follow Shapes Path · stage 2 (More flat shapes)" + "Units ▸", which is
  NB_NUMSTAGE_WIRE's `nbNumStageGo(kid, uid)` (already general: it opens any unit and scrolls to the kid's row). No new switch.
  Off the path or switch off → "" and the card is byte for byte as before. Whoever sees the switches (Mom; Dad with the PIN) sees it.
- Writes nothing, ever; nothing runs on load.
## NB_MATHPLAY

`notebooks.js`, right after `NBLADTAB_SAY_END`. Number sense slice 6 (PLAN_number_sense_2026-11-25.md
§6a, §6b row 6). Her words, 2026-12-01: "build the number train , start these New Pre-K pages and decks: Quick Look (seeing small
amounts at a glance), the weekly "Make it" page, number bonds, tens and ones, number lines and the race board."

- **What prints.** For a Pre-K / K kid (generatePreK — every Pre-K look and the K level) ON the 🧮 Math Fluency Path with the
  "🎲 Math play page" switch on: one "Math Play" page a week, LAST in the book (after Number thinking, so no page moves), and one
  "Math Play — what a right one looks like" page LAST in the Grown-Up Guide. Anyone else (no ctx.mathPlay, the switch off, no
  cards, a school-age notebook) → mpWeek returns null and nothing here runs: byte for byte.
- **One ask per school day** of the built week: the same `days` list the daily pages print from (after "Skip no-school days"),
  at most five. A 3-day week prints 3. Each ask has its own box: the day's name, the words, the child's area.
- **Three and two.** k asks → round(k × 2 / 5) look-backs (5 → 3 + 2, 4 → 2 + 2, 3 → 2 + 1, 2 → 1 + 1, 1 → 1 + 0). "This
  stage" = a card whose stage IS the kid's stage; "look back" = a card from an earlier stage. Stage 1 has nothing earlier, so all
  are this-stage. A side that comes up short is filled from the other (stage 5 today: no Make it kind fits number partners, so all
  five look back until a bonds kind registers for `partwhole`). The page alternates: this stage, look back, this stage …
- **Stable.** Seeded by kid id + week number + stage (FNV hash → mulberry32), shuffled once per side; each ask's own build gets
  its own seed (kid|week|stage|kind|value), so a reprint is the same page and the build order never matters. Nothing is saved.
  The choice reads only the stage's cards (not drill progress), on purpose: a mid-week drill change never reshuffles a reprint.
- **Never twice, spread out.** An ask = kind + value; each at most once. The greedy pick scores kind reuse ×2 and a repeated
  number ×3, first lowest in the shuffled order wins.
- **Only the kid's numbers.** Every number a kind says it prints (`shows`) must be one of the kid's held cards (numerals, counting
  words, "10 + n" teens) or the ask is dropped.
- **The decade words (2026-12-02).** Her answer, 2026-12-02, to "Should a stage-4 kid get 30, 40 … 100 on the new asks without
  the 21–100 pack?": "Yes, add the tens". `mpCardNum` reads stage 4's Count by 10s words "thirty" … "ninety", "one hundred" as
  30 … 100 (`MP_DECADES`, one line); nothing else reads differently ("hundred", "twenty-one", "fifty-nine" stay null). They are
  "count" cards, so only kinds that take "count" use them: tens and ones (Build it / What number / 10 more-less / The same? on
  30 … 100) and Fill the path by tens (10, 20, __). A path across a ten (28, 29, __) and a 0–100 line still need the pack (28,
  29, 31 … aren't held; lines take numerals only); Make it keeps its ranges (dots ≤ 20, color ≤ 15). Stages 1–3 and every stage
  WITH the pack: byte for byte (test_nb_mathplay.js §4b). Stage 4 without the pack (the joined test's 96 pages): tens asks 1.75 →
  1.92 a page (0.79 of them decades), by tens 0 → 0.29, from teen lines and "Draw 14 dots"; The same? lands on about half of
  those weeks (was a third). Stages 5–8: decades join the tens look-backs (0.5–1.1 a page), taking room from Make it and bond
  look-backs (stage 5's own bonds unchanged).
- **It always fits.** Height classes promise drawing room: s 64, m 96, l 130, xl 192 px. Measured 2026-12-01 in every Pre-K look:
  the asks' column is 883 px, each ask's box costs 46 px + an 8 px gap, 20 px kept spare → `mpRoom(k) = 871 − 54k` px of art for
  k asks (601 for five). The pick never takes an ask unless the rest of the week still fits at size s. test_nb_mathplay.js checks
  no kind's art is taller than its class, and every page at 0 px over.
- **Tablet.** Each ask box is `.lnt-q` with an `.lnt-n` number, and the tablet copy (ctx.nbPageTags) adds `data-nb-say` = "Monday.
  Draw 6 dots in the ten-frame." — so index.html NBLADTAB_SAY's existing 🔊 layer shows a tap-to-hear button beside each ask with
  no new tablet code. The page is tagged `week` / "Math play" (any time this week on the Today list, like Number thinking).
- **"Make it" kinds** (all form "make" — making a set, the reverse of the drill's "count what you see"):
  `dots` (numerals, howmany, placevalue; 2–20; five-frame ≤5, ten-frame 6–10, two ten-frames 11–20), `color` (numerals, howmany;
  2–15; 2–4 more pictures than asked, so the child must stop; seven outline pictures, picked by number + a weekly shift),
  `more` / `less` (count; stage 3+; from "1 more / less than n"; the frame shows n dots, the empty frame is the child's).
  A count card's own forms list says "place", not "make": a kind is matched by strand, and must itself be a notebook form.
- **The contract for later kinds:** see the hand-over note `math-play.md` in the hub's shared notes folder.

## NB_MATHPLAY_WIRE

`index.html`, right after `NB_NUMSTAGE_WIRE_END`. Same slice, same words (2026-12-01).

- `nbMathPlayCtx(kid)` → ctx.mathPlay (haNbContext, before `numStage:`): null unless nsKidArea(kid,"number") says the kid is on the
  path (enrolled + a stage — the level's ONE home); `{on:false, stage}` when the switch is off; else `{on:true, kid, stage, label,
  title, cards}` with the cards from nsCardsFor(kid,"number","notebook") (deck, name, family, stage, strand, forms). Read only.
- `nbMathPlayRowHtml(kid, lookOpts)` → the switch row on a Pre-K level card, after the 🧮 stage line: "🎲 Math play page".
  Only for a Pre-K notebook (lookOpts.prek) and a kid on the path; "" otherwise, so the Notebook tab is unchanged for everyone else.
  It turns the page on or off; no level control (the stage is changed on the unit's kid row).
- `nbMathPlayOn(kid)` reads notebookSettings/<kid>/mathPlay (true / false); nothing saved = ON.
- `nbMathPlaySet(kid)` — Mom's tap only (momHere): flips it, keeps the local copy, writes ONE value at
  notebookSettings/<kid>/mathPlay (never under ?dryrun=1), redraws the Notebook tab. Nothing else writes; nothing runs on load.
## NTRAIN

`// NTRAIN_START` in games.js (the 🔢 Number Train, 2026-12-01; her pick 2026-11-30 "Number Train", her go 2026-12-01 "build the number
train"; PLAN_number_sense_2026-11-25.md §6b slice 8, game half — the notebook's "Fill the path" is not in this piece).

- **One engine.** The ABC Train's (index.html TRAIN): `trainJudge` (a wrong car bounces, the right one wiggles, two different wrong
  cars on one turn = its miss), `trainTap(i,"n")` / `trainNext` / `trainHear("n")` / `trainFinish` (the gameLog entry), the choose
  screen (`_trainChooseHtml`, moved out of `buildTrainHtml` byte for byte), the car look (`_trainCarHtml`: a number car is the numeral
  alone), `TRAIN_CSS`, `trainLevelFrom` (two clean rounds in a row → up one), `trainLogRounds(kid,"ntrain")`, `_trainSay`, the sounds.
  The engine tells the two rounds apart by `st.g` ("n" = `ntrainState`; none = the ABC Train's `trainState`), through `_trainSt(g)`.
  Its finish has no song (`trainFinish` returns before `trainSing` when `st.g==="n"`).
- **Its cars** come only from the kid's own "Numbers" deck: numeral cards (0–100), met = not parked. A kid on the 🧮 Math Fluency
  Path: only the numeral cards of the stages held so far (`nsKidArea(kid,"number").held`, strand numerals) + the Numbers 21–100
  pack's names (`_mfpNum100Cards`) — read by `ntrainHeld(kid)` in index.html (NSGAMES), so no lazy file reads the one source
  (test_ns_shapes_source.js). No list of its own.
- **Levels** (TRAIN_MAX_LEVEL = 5, the ABC Train's): 1 next number inside 1–10 · 2 inside 1–20, reaching past 10 · 3 start anywhere
  (to 100) · 4 count back · 5 by tens from a ten (10, 20 … 100), then — after two clean level-5 rounds — from any number (7, 17, 27 …).
  A round: 2–3 cars on, 4 to place, 3 cars to choose from at level 1, 4 after. Levels 2–4 always cross a ten when the kid's numbers
  have such a run (forward: the kid places 30 after 29; back: 29 after 30). Choices: the right number + its near ones (a step either
  way, a ten either way, the kid's nearest), only the kid's own numbers.
- **Not offered yet**: a level needs a run of six of the kid's numbers; the auto level counts from the lowest level the kid can play
  and never goes past the highest (a stage-1 kid stays on level 1 however clean). No numbers for any level → the game isn't listed
  and its grid column is "–".
- **Hooks in index.html**: the GAMES_LIST entry (after the Picture Puzzle, lazy), `GAME_LIKE_STATE.ntrain`, one GAMELOG line (level +
  clean), the `// ⇢ games.js: NTRAIN` marker, `NS_GAME_FORMS.ntrain=["order"]` + its `NS_GAME_DECKS` reader + `ntrainHeld`. The numerals strand
  already had "order" (NS_STRAND_FORMS) — unchanged.
- **Writes**: only the round's gameLog push (`mastery/gameLog/<kid>/<yyyymmdd>`, via gameLogRound: game "ntrain", deck "Numbers",
  items, level, clean). Existing paths it shares: Mom's grid cell (`mastery/<kid>_settings/gameDecks/Numbers/ntrain`), the kid's 👍👎
  (`mastery/<kid>_settings/gameLikes/ntrain/<ts>`). Nothing on load. No level pin (GAME_RULES) — Mom's to ask for.
- test_number_train.js embeds every index.html edit verbatim (EDITS) to rebuild the baseline; a later edit to one of those lines must
  update it.
## NRACE

`// NRACE_START` in `games.js` (lazy; between BEAT_END and TRUENOT_START, its marker `// ⇢ games.js: NRACE` between BEAT's and TRUENOT's in
index.html — the slots after JPJUDGE / GAMEJUDGE / GAMELIKE are pinned by test_jeop_judge and test_game_jigsaw). 🏁 "Number Race" — the printed race board (RACEBOARD) as an on-screen game. Her words 2026-12-01: "could we
not turn the printable 1 to 100 race board game a game that can be 1 player versus the computer or 2 players where i could play with
them in addition to the printed one". The research it follows: Siegler & Ramani 2008/2009 (a linear board of equal numbered squares,
a 1-or-2 spinner, the child SAYS the numbers on the squares moved through — "5, 6", not "1, 2"); Laski & Siegler 2014 (counting on
from the square beats counting from 1).

- **Who gets it** — a kid with a numbers deck: RACE_MIN+ cards whose front is a numeral 0–100 (parked cards don't count), numerals at
  least half the deck, one still in play. Found by its cards, never by a deck name (the ABC Train's rule). Mom's 🎮 grid cell on that
  deck row (`mastery/<kid>_settings/gameDecks/<deck>/race`, GAMEGRID's existing path) turns it off for that kid, exactly as the ABC
  Train and Picture Puzzle are turned off — there is no truly deck-less game in the app; each names the deck it reads.
- **Length** — offered first: the highest numeral the kid has met (introduction / active / retired, on a deck that is on), rounded up
  to 20 / 50 / 100; none → 20. A tap on another length picks it (said aloud: "Race to 50"); the pick is kept on this device for the
  session (raceSetup, memory only).
- **The board** — one path of equal squares in rows of ten that SNAKE (1–10 →, 11–20 ←, …), like the printed board: the next number
  is always the very next square, so a counter's distance from START is its number. The path turns only after a tens square (at a
  row's end); a dark wall runs between rows everywhere except over the turn, where a ▼ link shows the way down; a small → / ← / ↓
  under each numeral shows the way. Tens squares are grey with bigger, heavier numerals; START is a green pad above 1; the last
  square has 🏁 and a green border. Sized from the screen: 10 squares across the game's width (container units, with a vw fallback
  for older browsers), capped by the screen's height so a whole board fits; landscape (wider than 5:4, 700 px+) puts the spinner
  panel beside the board, portrait above it.
- **A turn** — the player taps the spinner (two equal halves: 1 with one dot, 2 with two dots); the arrow spins 0.9 s and points at
  what came up, shown as the numeral and as dots. Then the player taps the NEXT square, one tap per square; each tap moves their own
  counter one square, says that number (mastSpeak, the numeral as text) and shows it big for 0.9 s; a dot is used up per square.
  After the spin's count the turn passes by itself (1.3 s). Any other tap (a square further on, the square they are on, START, a
  square before spinning) moves nothing: that square wobbles and the number they are on is said again ("Start" on START); before the
  spin the spinner nudges too. Nothing ever marks the next or the landing square (the test compares the board's markup before and
  after the spin: identical). The first spin of a race also says "Tap the next square, and say its number!"; 🔊 says what to do now.
- **The computer** (1 player) — the same `raceSpin()` (one spinner for everyone), then its counter one square every 1.1 s, each number
  said and shown, the same as a player's tap. Taps during its turn do nothing. The kid always goes first (in 120 seeded races to 20
  the kid won 76, the computer 44).
- **2 players** — the kid (⭐ in the kid's colour) and "Player 2" (❤️, orange), sharing the screen, each tapping their own counter on
  their own turn. No name is picked for Player 2 (the app has no simple, safe family-member picker for a game).
- **Winning** — the first counter to reach the last square (a 2 from 19 wins a race to 20). The finish: 🎉 the winner's counter 🏁,
  "<Name> got to 20 first!" (the computer's: "… first this time!") and "<Other> got all the way to 14. Good race!" — no "lost", no
  "beat"; said aloud 0.9 s after the last number. "🔁 Play again" (same way, same length) and "✓ Done" (back to the start screen).
  The 👍👎 "Did you like it?" line shows under it like every game (GAMELIKE: one hook line, a finished race counts as played).
- **Writes** — only the finished race's gameLog entry, through GAMELOG's gameLogRound (its own push and guards: db && !_dryRun()):
  `mastery/gameLog/<kid>/<yyyymmdd>` push `{game:"race", deck, at, why:"free", mode:"cpu"|"two", to:20|50|100, won:"kid"|"cpu"|"p2",
  secs}` (items is [] — no card is judged — so Firebase stores none). Nothing on load; a race dropped part-way writes nothing. No
  points or stars (the games contract: the ABC Train and every game write only their log entry). The Scores page counts it as a
  round under its deck with no Right %.
- **Park / off screen** (🎲 GAMEKIT) — a kid switch parks the race (its clock stops: seq); back, it carries on. The clock also acts
  only while the race is the game on screen; leaving the Games section mid-turn, it waits silently and goes on at the next paint.
- **Hooks in index.html** (each one whole line, pure insertions): the marker (between BEAT's and TRUENOT's); GAMES_LIST entry (before True / Not true — the slot no
  test pins and no other session edits); GAME_LIKE_STATE `race:()=>raceState` (before the train's line); gameLikePlayed's race line.
- **Not built** (her brief): online or two-device play, scores, timers, harder rules, anything that uses or changes a kid's cards, the
  printed board, the Number Train. No app-wide sound switch exists, so none is added (the device's own volume).
- Test: `test_number_race.js` (whole app in the demo-week sandbox, this tree vs. the baseline without the feature).
## MFP_QUICKLOOK

👀 Quick Look — the drill-and-games half of slice 5 of PLAN_number_sense_2026-11-25.md (§1e "Alongside A–C … seeing small
amounts at a glance", §2 "where the evidence is thin": NOT the dot-cloud "guess which has more" games). Her words 2026-12-01:
"start these New Pre-K pages and decks: Quick Look (seeing small amounts at a glance)".

- **A pack beside the stage, not a stage.** The plan's row said "a new path stage", but a new stage would renumber the path and
  break the stage → level map she confirmed (NSLADLVL_MAP), and she chose "Beside his stage" for the Numbers 21–100 pack. So it is
  built exactly like MFP_NUM100: cards in code, "＋ Add Quick Look" on the kid's row (Mom mode or Dad's link, any stage, a kid on
  the path's roll), a confirm first, ONE `db.ref("mastery").update(paths)` for that kid — the list entries
  `<kid>_custom_items/<n>` (20, cat "Quick Look"), as many learning cards `<kid>/<n>` as the deck's learning spots allow (3 by
  default), and the deck's how-to `<kid>_settings/cat_instructions/Quick Look` + `cat_instructions_kid/Quick Look` only when
  neither is set. Never kidStage, enrolled, the unit's record or another kid. Moving stage never touches the deck.
- **One card per number, 1–20; the picture changes day to day.** Sets: 1–5 (dice, a line, a five-frame, a loose cluster —
  1 has 2 ways, 2 has 3, 3–5 have 4), 6–10 as "5 and some" (a ten-frame with the five in blue and the some in orange; two dice,
  5 + the rest), 11–20 on two ten-frames (a full ten in blue, the some in orange) — 37 pictures. Every picture is a fixed inline
  SVG (no randomness, no dot clouds). Why a card per number and not per picture: the ladder tracks "does Sam see 4 at a glance"
  (not "does Sam remember this one picture"); Match then has one "4" tile; the deck is 20 cards, not 37, so it moves through
  the learning spots twice as fast. `mqlWay` picks the day's way (date + number), the one-more-look pass the next way.
- **The drill card** (`mqlSlideHtml`, hooked ahead of the flip / flash / Show me branches in `buildSlideCard`): the dots show;
  `mqlArm` (called for the card on screen only — every card is also built unseen to measure heights) starts ONE timer of
  `MFP_QL_FLASH_MS` (2000 ms); then the app redraws that card with a "?" box, "How many? Say it!" and 👀 Check. Check works only
  after the dots are gone and brings them back WITH the numeral. The numeral is never in the card before that (no name line, no
  Trace it, no Show me, no read-aloud). Scoring is the drill's own: the child says it out loud, a grown-up in Log taps ✓ ✗ ~ /
  Shown Today, the ladder moves as for any card (mastApplyScores untouched), and an open learning spot pulls the next number
  from the kid's list. Why "say it, then Check" and not "tap a numeral from a few": the drill's form is SAY (NS_SURFACE_FORMS);
  picking a numeral from a few is the games' choose / match form — no surface repeats another's task in the same form.
- **The printed drill is NOT changed here** (test_drill_switch pins the PAPERDRILL block to main). Open question: on paper a Quick
  Look card would print as a plain numeral ("4") — a numeral-reading card, not a quick look. Proposed one-line follow-up: leave
  Quick Look cards off the printed drill so they wait for the screen.
- **Games** (one source): `strandOf` → deck "Quick Look" is strand quicklook (say · make · match · sort). `_nsgForms` tags the
  pack's cards from the code like the 21–100 pack. So for a path kid: Match / Memory / Beat my time (picture ↔ numeral — the
  tile is the dot picture via `_smTileVis`, the word tile the numeral) and Sort it take them; Which one?, Whack-a-mole, Bingo,
  True / Not true and every say-it game leave them out. Sort it: bins "less than 5" (1–4), "5 and some" (6–10), "10 and some"
  (11–20); 5 sits out; the card is the picture and picking it up says nothing. Set (a) alone makes only one bin, so Sort it
  offers the deck once 6+ are in play (Match carries set (a) until then).
- **Sprints**: quicklook has no speed form → both drill-pool readers drop the cards (NSSPRINT's rule; a sprint the rule would
  empty keeps its list, as for every card).
## RACEBOARDBTN

(New block, 2026-12-01 — not a trimmed header.) The door to the printed **Race to 100** board game, slice 11 of
PLAN_number_sense_2026-11-25.md (print half only; the number-line notebook asks are another piece). Code: `raceboard.js`
(lazy, `HA_LAZY_FILES.raceboard`), its block `RACEBOARD`; test `test_raceboard.js`.

- Home and who sees it: the same as NUMCHECKBTN — each kid's row on the 🧮 Math Fluency Path unit (or a family's own copy,
  `starter: "math_fluency_path"`), every kid on the roster, on the path or not; `momHere()` or Dad's own link (`_kioskD()`).
  A kid never sees it. One hook line in `_unitStageRowsHtml`, typeof-guarded, right ABOVE the number check's line (the number
  check's test wants its own line last in the row).
- Writes nothing. The tap opens a tab at once (iPad Safari allows only a tab opened inside the tap), fetches raceboard.js the
  first time, writes the two sheets in, and prints.
- The research (Siegler & Ramani 2008, 2009): a straight row of ten equal squares numbered 1–10, a spinner of 1 or 2, and the
  child SAYS the numbers on the squares moved through ("5, 6", not "1, 2"); four short sessions over two weeks; Head Start
  4- and 5-year-olds. Laski & Siegler (2014, Developmental Psychology, "Learning from number board games: you learn what you
  encode"): kindergartners on a 1–100 board (a 10 × 10 grid, every row left to right like a hundreds chart, 1 at the bottom
  left, 100 at the top right, a spinner of 1–5) learned more when they counted on from their square ("18, 19") than when they
  counted from 1 ("1, 2").
- The layout: ten rows of ten that SNAKE (1–10 left to right, 11–20 right to left …) so the path is one continuous line —
  every move is to the very next square and distance along the path = the number. The path turns only at a tens square, and
  a thick wall between rows (open only at the turn) plus a curved arrow outside the board keep a counter on the path. Tens
  are grey with a bigger numeral. One Letter sheet for the board (squares 0.69 in), a second for how to play + a coin rule, a
  paper-clip spinner and six cut-out cards. Black and grey only.

## NB_MP_LINE

`notebooks.js`, after `NB_MATHPLAY_END` (a later ask-kind block; the hub joins the sibling kinds' blocks there). Number sense
slice 11, Pre-K / K half (PLAN_number_sense_2026-11-25.md §6b row 11). Her words, 2026-12-01: "start these New Pre-K pages and
decks: … number lines and the race board". Only `mpAddKind` — the engine is not touched. Guarded by `typeof mpAddKind`, so the
engine's own baseline (notebooks.js minus NB_MATHPLAY) still loads.

- **"Where does it go?"** (`line`, form "place", strands numerals + placevalue, stages 1–4): a straight line, only its two ends
  labelled; the child makes a mark where the number goes. 1–9 → 0–10 (the easiest version, with a light middle tick), 10–19 → 0–20
  (a "10 + 4" teen card gives 14), 20–99 → 0–100. Size s (the art is 64 px tall).
- **Two numbers** (`linepair`, form "place", strand compare, stages 3–4): a "Which is bigger: 3 or 7?" card, placed — "Mark 3 and
  7 on the line. Write each number over its mark." Never "which is bigger / closer?" (that is a choose task, the games' form). Up
  to 9 on 0–10, otherwise 0–20; a pair holding the line's top end (20 and 13) is not a placing task and is skipped. Size m (96 px:
  room above the line to write the numbers).
- **Line ends.** 0 is a label, not a card: `shows` lists the number(s) and the top end (10, 20 or 100), never 0. So a 0–20 line
  needs the kid to hold 20, and a 0–100 line needs 100 — which only the Numbers 21–100 pack gives (NB_MP_LINE_WIRE). The decade
  counting words at stage 4 ("thirty" … "one hundred") are held numbers since 2026-12-02 (§ NB_MATHPLAY), but they are "count"
  cards, which these kinds don't take, so they don't open 0–100.
- **One printed length.** Every line is 560 px (`MPL_LEN`) whatever its range, so "close / far" looks the same on paper. Nothing
  on the child's page marks the spot: the SVG holds the bar, two end ticks, the 0–10 middle tick, "0" and the top — no dot, no
  other tick, no number near the spot.
- **The guide line** (text, as the contract says): a small text sketch "0 ━━━━━━━━━━━━━━●━━━━━━ 10" with the spot, the spot in plain
  words ("7 goes a bit past the middle (5), closer to 10"), what counts as close (within a tenth of the line either way — about 1,
  2 or 10, about a fingertip on the printed line), and "Did they mark it past the middle?". `say` = the printed ask.
- Test: `test_nb_mp_line.js`. The engine's test (test_nb_mathplay.js) cuts every `NB_MP_<KIND>` block out of its baseline and adds
  its own test kinds after them, so later kinds don't trip it.

## NB_MP_LINE_WIRE

`index.html`, right after `NB_MATHPLAY_WIRE_END`, plus one whole-line hook in `nbMathPlayCtx` (tagged `// NB_MP_LINE_WIRE`).
Same slice, same words.

- The Numbers 21–100 pack (MFP_NUM100) lives beside the stage, not on the unit, so the path's own card list never holds 21–100.
  `nbMpLinePack(kid, stage, cards)` adds the pack's numbers this kid HAS — in the Numbers bank or the drill (MFP_NUM100's own
  `mfpNum100Status(kid).missing` says which are not) — at the kid's current stage, tagged exactly like the path's own Numbers cards
  (copied from one of them, so the one source isn't named or copied). Read only; nothing on load; a kid without the pack → `[]`,
  and ctx.mathPlay is exactly what it was.
- Today only the `line` kind uses numbers past 20; the Make it kinds stop at 20, so their picks don't change. A tens-and-ones kind
  could use the same numbers.
- 2026-12-02 (NSEXTRAS, custom paths slice 2): `nbMpLinePack` reads the one list of extras instead of naming the 21–100 pack.
  Each extra the kid HAS (`nsExtraHas`) and the list lets through (`mathPlay`), tagged by the one source's rule, in the
  notebook's forms; the hub's `min(stage, 4)` kept for every pack. Quick Look is held back (`mathPlay:false`) — see § NSEXTRAS.

## NB_MP_BONDS

`notebooks.js`, after `NB_MATHPLAY_END` (one of the ask-kind blocks the hub joins there). Number sense slice 9, notebook half
(PLAN_number_sense_2026-11-25.md §6b row 9). Her words, 2026-12-01: "start these New Pre-K pages and decks: … number bonds …".
The drill half is the path's existing stage 5 "Number partners" cards (strand `partwhole`), unchanged: they stay "say it".

- **Where the numbers come from.** Stage 5's cards: "n and ? make 5" (Make 5, n 1–4), "n and ? make 10" (Make 10, n 1–9),
  "n + ? = 10" (Partners of 10, n 1–9). `mpBondCard` reads either shape → {p, w}; wholes 2–10 only, a part 1 … w − 1. So the
  wholes on the page are 5 and 10. **No teens:** no 10-and-some part-whole card exists ("10 + n" is a Tens and ones card), so a
  teen whole never prints; if the unit later gains such cards, `mpBondCard` refuses w > 10 until frames for teens are drawn.
- **Three kinds, all mpAddKind, stage 5 on** (so a stage 6+ K kid gets them as look-backs):
  `bond` (explain) — the bond picture, the whole's numeral on top, both part circles empty: "The whole is 5. Write or draw any two
  parts that make it." Many right answers. `bondcolor` (show) — an empty five-frame (whole ≤ 5) or ten-frame (6–10), an arrow
  "how many?", and two write-in boxes each with a little circle to colour in that colour: "Color all 10 boxes in two colors, any
  way. Write both parts." Many right answers. `bondpart` (make) — the bond with one part drawn as dots (die patterns 1–6, a 3 × 3
  block 7–9; no numeral), on a seeded side, the other part empty: "The whole is 10. Count the dots. Draw or write the other part."
  "4 and ? make 10" and "4 + ? = 10" give the same value, so the same ask never comes twice.
- **Nothing the child makes is printed.** The only numeral printed is the whole (`shows: [whole]`, always a held numeral). The
  🔊 words never count the dots for the child. The guide carries the answers: open kinds "Any two parts that make 5 are right,
  written or drawn as dots. Did they find a different way from last time?"; bondpart "The other part is 7 (3 and 7 make 10). Did
  they count the 3 dots first, then count on to 10?".
- **Sizes.** bond / bondpart "l" (art 128 px, part circles r 34 so a child can draw up to 9 dots); bondcolor "m" (ten-frame,
  94 px) or "s" (five-frame, 50 px). All words take one line even on a Wednesday (measured; the engine keeps only 20 px spare).
- **No CSS.** Styles are inline and the classes are the engine's (`mp-art`, `mp-svg`, `mp-pair`, `mp-arrow`, `mp-num`) plus
  `mp-given` on printed dots, so MP_CSS — and every other kid's page — is byte for byte the same.
- **A stage-5 week** (5 days): three this-stage bonds asks, one of each kind (the engine's kind-reuse score sees to it), and two
  look-backs. Before this block a stage-5 kid got five look-backs.
- **test_nb_mathplay.js** now strips every `// NB_MP_<NAME>_START … _END` block before its checks, so it stays the engine's test
  (its stage-5 "all look back" and testbond checks assume no part-whole kind). Kind blocks are tested by their own files.
- Test: `test_nb_mp_bonds.js` (block rules, values from the real starter unit, byte for byte for stages 1–4 / not on the path /
  school-age, stage 5 and 6 pages, page fit in headless Chrome in every Pre-K look with 0 px over).

## NB_MP_TENS

`notebooks.js`, after `NB_MATHPLAY_END` (the engine's table must exist; sibling kind blocks may sit beside it). Number sense
slice 10, notebook half (PLAN_number_sense_2026-11-25.md §6b row 10). Her words, 2026-12-01: "start these New Pre-K pages and
decks: … tens and ones …". Four Math play ask kinds through `mpAddKind` only — the engine, its CSS and its page are untouched.

- **Build it** (`tbuild`, make): "Build 47 with ten-sticks and dots." A small key (one ten-stick "= 10", one dot "= 1") and an
  empty dashed area split "tens | ones". Nothing of the number is drawn. Guide: "47 is 4 ten-sticks and 7 dots (any picture that
  makes 47 is right, like 10 dots for a stick); then ask “show me what the 4 means” — it should be the 4 sticks, not 4 dots."
  (the plan's check, Ross / Kamii).
- **What number is this?** (`tread`, show): the sticks and dots are drawn, then "=" and an empty box. No numeral on the page.
- **10 more / 10 less** (`tenml`, place): two rows of the hundred chart, only the number in its square, the square right under
  (10 more) or right above (10 less) marked thick and empty. Teens are always "10 less" (21–29 aren't held without the pack);
  20–90 pick a way by the ask's seed; 91–100 are "10 less".
- **The same?** (`tsame`, explain): "4 tens or 40 ones: the same or different? Draw or tell why." / "1 ten and 4 ones, or 14
  ones …" — about 6 in 10 are "the same" pairs, the rest "different" (4 tens or 4 ones; 1 ten and 4 ones, or 5 ones — the
  face-value trap). The child circles "same" / "different" and draws or tells why; any reason that shows it is right. Sparing:
  only decades and 11, 14, 17, so it lands on about a third of stage-4 weeks (a fifth with the pack).
- **Which cards.** A card feeds a tens kind only when it is a stage-4+ card ("10 + 4" teens, the Count by 10s words "thirty" …
  "one hundred") or a numeral past 20 (the 21–100 pack). The stage-1/2 numerals 1–20 never do, so a stage-4 page's two
  look-backs stay the earlier skills (dots, color, one more / less). Stages 1–3: nothing here runs (byte for byte).
- **Only held numbers.** `shows` lists every printed number AND the answer of What number / 10 more / less, so an ask whose answer
  the kid has no card for is dropped by the engine (e.g. "10 more than 14" without the pack).
- **What a kid gets today.** Stage 4, no pack: 11–19 only (Build it / What number / 10 less 11–19 → 1–9 / The same? 11, 14, 17),
  about 2.2 tens asks a week + the engine's "Draw 14 dots" on the same teen cards + two look-backs. Stage 5+: tens asks only as
  look-backs at stage 4 (~1.5 a week). Since 2026-12-02 (gap 1 below, done) the decades 30 … 100 join at stage 4 with no pack.
- **Two gaps outside this block (not changed here):** (1) [done 2026-12-02, § NB_MATHPLAY] the engine's held list (`mpCardNum`) doesn't read "thirty" … "one
  hundred", so the decade words are offered but dropped — one line in the engine (decade words in mpCardNum) lets 30–100 in;
  (2) the wire (`nbMathPlayCtx`) reads the unit only, so the 21–100 pack (which lives in Mastery) never reaches the page — a
  pack-aware wire adding each pack numeral as a Numbers card at the kid's stage gives Build it / What number 11–99, 10 more /
  less 11–100, The same? on the decades (test_nb_mp_tens.js §4 runs that shape).
- **Art.** Inline SVG in the look's colours (`C`), dark outlines (reads in black-and-white), every ask size "m" (art ≤ 88 px of
  96). No new CSS class. test_nb_mathplay.js's baseline also strips `NB_MP_*` kind blocks, and its kind-list check reads the
  first five (any later kind joins after).

## NB_MP_PATH

`notebooks.js`, after `NB_MATHPLAY_END` (its own block; other ask kinds sit beside it). Number sense slice 8, the notebook half
(PLAN_number_sense_2026-11-25.md §6b row 8): "Fill the path", the paper partner of the 🔢 Number Train game. Her words, 2026-12-01:
"build the number train". The game is "choose the next car"; the page is a different form ("place"): the child WRITES the numbers.

- **One mpAddKind call**, id `path`, tag "🚂 Fill the path", form `place`, strands `numerals` + `count`, stages 1–4. Nothing of
  the engine is touched; no CSS of its own (the train is one inline SVG in the look's colours inside the engine's `.mp-art`).
- **What prints.** A train like the game's: the engine at the left, five cars after it. The first two cars print their number
  (pale fill, dark outline); the next three are empty, dashed, with a light writing line. Cars are 84 × 80 px (the daily page
  traces its number at 46–58 px, so two or three big digits fit). The art is 600 × 108 px, height class "l" (130).
- **The steps, in step with the Number Train's levels** (games.js NTRAIN on its own branch: 1 next number in 1–10 · 2 past 10 ·
  3 start anywhere · 4 count back · 5 by tens; levels 2–4 cross a ten when the kid's numbers allow — a car to place is a ten going
  on, ends in 9 going back). The game moves up by clean rounds; paper can't, so the step follows the CARD (no game log read, so a
  reprint is always the same page):
  - (a) a numeral 1–10 → count on inside 1–10 (1, 2 → 3, 4, 5 … 6, 7 → 8, 9, 10);
  - (b) a numeral 11–20 → past 10: 7, 8 → 9, 10, 11 · 8, 9 → 10, 11, 12 · 16, 17 → 18, 19, 20;
  - (c) a numeral 21–100, or a "thirty" … "one hundred" counting card → across the nearest ten: 28, 29 → 30, 31, 32 (on) or
    32, 31 → 30, 29, 28 (back); one hundred → 96, 97 → 98, 99, 100;
  - (d) a "1 less than n" card → count back: inside 1–10 (n ≤ 10: 9, 8 → 7, 6, 5) or across 10 (n 11–20: 12, 11 → 10, 9, 8);
  - (e) a "10, 20, 30, what comes next?" card → by tens from a ten: 10, 20 → 30, 40, 50 (up to 60 … 100).
  "1 more than n" cards give nothing (the engine's own `more` kind uses them); so do teens, bigger, partners.
- **So each stage gets:** stage 1 → (a); stage 2 → (b), looking back at (a); stage 3 → (d) both kinds, looking back at (a), (b)
  when the kind isn't already on the page; stage 4 → (c) and (e) once the kid holds 21–100, else only look-backs (a, b, d) — the
  stage's own tens cards need 30, 40 … and the engine's held numbers come only from numerals / counting words to twenty / "10 + n".
- **Only the kid's numbers.** All five cars are in `shows`, so the engine drops any path with a number the kid has no card for.
  That is why (c) and (e) need the Numbers 21–100 pack (MFP_NUM100). NOTE: the Math play wire (index.html NB_MATHPLAY_WIRE) does
  not hand the pack's cards over yet — nsCardsFor reads the unit only. Until it does, no kid gets (c) or (e). test_nb_mp_path.js
  tries both ways the wire could pass them (held with no stage; tagged with the kid's stage).
- **Nothing to write is printed.** The words ("Count on. Write the next numbers on the train.") and the 🔊 ("Count on. The train
  starts 28, 29. Write the next numbers on the train.") name only the two printed cars. The Grown-Up Guide line gives the gaps and
  what to watch: "The missing numbers: 30, 31, 32. Did they say the numbers as they wrote? Watch the step from 29 to 30." (tens:
  "Did they say “thirty, forty, fifty” as they wrote? Watch that each car goes up a whole ten, not one (20, then 30).")
- **test_nb_mathplay.js** (the engine's own test) now reads notebooks.js minus every later `NB_MP_<KIND>` block, so it keeps
  testing the engine and its "Make it" kinds; each later kind has its own test (this one: test_nb_mp_path.js).

## NB_MP_UP

(New block, 2026-12-13.) Andrew's ask 2026-12-13: "did we figure out if the math could be expanded upon from the preschool,
kindergarten math lane … like with the shapes"; his pick the same day: "Both, one PR each" (Math play first, Shapes second).
Test `test_nb_mp_up.js`.

- **notebooks.js** (`// NB_MP_UP_START`, right after `NB_MP_PATH_END`): eight ask kinds through `mpAddKind` only. The engine,
  its CSS and room rule are untouched; styles are inline.
- **Stage 6, + − (strand facts):** 🐸 Hop it (`hop`, place: a 0–10 or 0–20 line, every number labelled; start, hop, circle
  the landing), 🔺 Fact family (`family`, make: the three numbers on a triangle, empty boxes for the four facts, two for a
  double; 3+4, 4+3, 7−3, 7−4 are one value so never twice), 🎨 Draw it (`draw`, explain: to 10; + draws the sum, − draws and
  crosses out; answer box empty).
- **Stage 7, × ÷ (strand facts):** ⬛ Rows (`array`, make: 2–5 rows of 2–6), 🍪 Share it (`share`, show: 2–4 empty plates,
  2–5 on each), 🦘 Count by (`skip`, place: the 2s, 3s, 4s, 5s, 10s tables; first two boxes printed, six empty).
- **Stage 8, fractions:** 🍕 Shade it (`fshade`, show: a bar in d equal parts) and 📏 Mark it (`fline`, place: a 0-to-1 line
  in d parts, only 0 and 1 labelled), from the "X as decimal" card only (one card per fraction).
- `shows`: the numbers the art prints, so a kid on a custom route without those numerals loses the ask (the engine's rule).
  The fraction kinds print no whole numbers but 0 and 1, so `shows: []`.
- Stages 1–5 and every school-age notebook print byte for byte (no facts or fractions card below stage 6).
- Still Pre-K / K notebook only (the page's switch is on the Pre-K level card). The 📚 library notebooks got it in NBLIB_MP
  (2026-12-15).

## NB_MP_BEYOND

(New block, 2026-12-18.) Andrew's ask 2026-12-18: "I think I also saw that math only went up to 3rd grade. I don't know if that
math path can go any further for a kid's notebook as well." The path itself already ends at stage 8 (grades 4–8 facts); what
stopped early was the notebook: at stage 8 the Math play page used the fraction cards only. Test `test_nb_mp_beyond.js`.

- **notebooks.js** (`// NB_MP_BEYOND_START`, right after `NB_MP_UP_END`): six ask kinds through `mpAddKind` only, all stage 8.
  The engine, its CSS and room rule are untouched; styles are inline.
- 💯 Shade 100 (`pgrid`, show, strand fractions: the "X as percent" card of halves, fourths, fifths, tenths; an empty 10 × 10
  square and an empty percent box) · ⬛ Square it (`sqr`, make: 2² to 9² on grid paper) · 🧱 Rectangle test (`prime`, explain:
  "Prime? n", can n small squares make a rectangle with more than one row; circle yes / no) · ✖️ The long way (`pow`, make:
  cubes 2³–5³, 10³–10⁶, 2⁴–2⁶, one box a factor) · 🐸 Below zero (`ihop`, place: the + and − Integer signs cards that stay on a
  −10 to 10 line) · 📐 Unit table (`utab`, make, strand measure: "X in a Y" cards, 1–4 of the big unit printed).
- **index.html, one line** (`NS_STRAND_FORMS`, marked `NB_MP_BEYOND`): `beyond` gains make / place / explain and `measure` gains
  make, because `nsCardsFor(kid,"number","notebook")` only hands the notebook cards that come in a notebook form. No other
  reader uses those forms for these strands. Fixture `test_fixtures/mp_beyond_out.js` (control chain "2026-12-18b").
- The cards' answers are not in the notebook's ctx (name / family only), so the block keeps its own small tables (PF, NOTP, UT).
- `shows: []` on all six (as the fraction kinds): the numbers they print are the card's own, not 1–20 numerals.
- Stages 1–7 and every school-age notebook print byte for byte. The 📚 library notebooks get the kinds through NBLIB_MP.

## NB_MP_PV

(New block, 2026-12-22.) The notebook half of `MFP_PV1000`: `notebooks.js`, right after `NB_MP_BEYOND_END`. Eight Math play
ask kinds through `mpAddKind`, each read from the kid's own `Place Value` card (strand `bignum`), stages 4 and up. Test
`test_nb_mp_pv.js` (set `CHROME_BIN` to measure the pages; `DUMP=<dir>` writes sample pages).

- 🦘 Count by (`skipn`): the card's three numbers printed, three empty boxes · 💯 10 less · 10 more (`tenboth`): the number in
  the middle, an empty box each side · 👫 Even or odd (`evod`): up to 20 the dots to ring two by two, past 20 the number and
  its ones digit; "even" / "odd" to circle · 🐊 Compare (`cmp2`): the two numbers and an empty ring for < or > ·
  🔢 Build it (`hbuild`), What number? (`hread`), In parts (`hexp`): a hundreds card three ways · 🔢 Count them (`hcount`):
  "10 tens" / "10 hundreds", ten sticks or squares with a box under each.
- `shows` is `[]` for all eight: every number printed comes from the card itself, which the kid holds.
- **The engine's one new rule** (in `mpWeek`, marked `NB_MP_PV`): a kind marked `own:true` gets up to two of the week's
  this-stage asks before the rest are drawn. Without it the 34 pack cards were lost among a few hundred fact asks (about one
  pack ask every three weeks). No `own` card held → the line does nothing; pages without the pack are byte for byte as before
  (the test builds the baseline by cutting the block and putting the old line back).
- Which cards arrive is decided in `index.html` `nbMpLinePack` (see § MFP_PV1000): only cards the drill has started.
- Library notebooks (1st–2nd and up) get these asks through their own Math play page (`NBLIB_MP`), which uses the same engine.

## NBLIB_MP

(New block, 2026-12-15.) Andrew 2026-12-15, "go with all of it" — the math lane's follow-up "Math play in library notebooks".
Test `test_nblib_mp.js`; fixture `test_fixtures/nblib_mp_out.js` (nb_skill_out.js runs it first for the older library tests).

- **notebooks.js** (`// NBLIB_MP_START`, right after `NBLOOKS_END`): a `mathPlay` entry in `LB_PAGES` (the four school bands,
  switchable, suggested on, built), so every 📚 library type's Extra pages list ends with 🎲 Math play (nothing saved = on).
- Five marked lines in `generateLibrary`: the week's asks (`lbMpWeek` → the engine's own `mpWeek`, unchanged), the daily strip
  leaves Math play out when the page does not print, the page right before End of week (`nbTagXp`, its own day ticks), its
  answers page in the parent guide and a guide line, and the engine's `MP_CSS`.
- The page prints only for a child on the 🧮 Math Fluency Path (ctx.mathPlay, the app's `nbMathPlayCtx`, already handed to every
  notebook) with both switches on: the Extra pages switch, and the Pre-K card's `notebookSettings/<kid>/mathPlay` (left as it was).
- Library look: `lbPage` header and footer, the engine's asks with the `--ju-*` colours mapped to the starter's slate / teal.
  The asks' column measures 905 px, so the engine's 883 px room rule holds (no new room rule).
- Off the path, or switched off: every page byte for byte. Built-in notebooks and Pre-K looks: byte for byte. index.html unchanged.

## ROUTESEE

(New block, 2026-12-02 — not a trimmed header.) **See what's running**, slice 1 of PLAN_custom_paths_2026-12-02.md §10
(her "Yes, start them" to slices 1 and 3, 2026-12-02). Read-only lines on a path unit's kid row; test `test_route_see.js`.

- Where: one typeof-guarded hook line in `_unitStageRowsHtml`, right under the stage line (above "Which book?"), on the 🧮 Math
  Fluency Path and the 🔷 Shapes Path rows (the one source's areas `number` and `shapes`; a family's copy under another id
  too). Every other unit: "". Grown-ups only (`momHere()` or Dad's own link, `_kioskD()`), the NSROW rule.
- What: `🧭 Running beside Stage N:` then one line per piece running BESIDE the current stage — an old stage still going after
  an early ➡ ("▶ Stage 1 · Numbers 1–10 (still going) · 10 of 20 on the ladder · learning 6") and each pack with cards still
  learning or waiting ("▶ Quick Look (pack) · 1 of 20 on the ladder · learning 2"; a piece with nothing learning whose deck's
  spots are taken by another running piece: "waiting behind Numbers 11–20 (same Numbers deck)") — and "New cards at a time:
  N · <deck> n …", the sum of the real learning spots (`mastIntroMaxFor`, the kid's `cat_intro_max` included) of every deck in
  which a running piece (the current stage too) has cards learning or waiting. The current stage keeps its own line (no repeat).
- Running = learning > 0 or waiting > 0 (waiting = in the kid's list, `mastFullBank`, with no card yet). Parked cards count
  in neither. An old stage counts only once it was started (a stage below a kid's start has no cards in the drills).
- Shows NOTHING when no piece runs beside the current stage, so a kid on one stage sees the row byte for byte as before (the
  count line shows only inside the block — the pick built; question for Mom whether it should always show).
- Reads: `nsKidArea` (held / now stage cards), `masteryData`, `mastFullBank`, the kid's settings. The one source has no pack
  cards, so the packs are read from their own blocks (`_mfpNum100Cards`, `_mfpQlCards`) — a note for slices 2–3.
- 2026-12-02: `_rsPacks` now reads the one list of extras (§ NSEXTRAS), so Tens and ones shows too when it runs.
- Writes NOTHING: no db, no localStorage, no `route`, nothing on load or on tap (there is nothing to tap).

## NSEXTRAS

(New block, 2026-12-02 — not a trimmed header.) **One list of extras**, slice 2 of PLAN_custom_paths_2026-12-02.md §7, §10 (her
"Yes, start them", 2026-12-02). Inside NSSOURCE, right after `NSROUTE_END`. Test `test_ns_extras.js`; its "before" tree is rebuilt
from `test_fixtures/ns_extras_before.json` (each swap's new and old text).

- The list `NS_EXTRAS`, one row per pack beside the stage, in the row's order: `num100` (Numbers 21–100), `quicklook`,
  `tensones`. A row only POINTS at its pack's block: label / deck / tap / cards are the pack's own (getters, so the block can sit
  before the packs' consts). Fields: emoji, strand (numerals / quicklook / placevalue — the one source's rule agrees for every
  card), `withStage` (4 / 1 / 4 — the stage it goes with; nothing reads it yet), `from` (null / null / 4 = `MFP_TO_FROM`),
  `readyAt()` (21–100: the tens 30–100 and 21–29, 17 cards, §7; the others none = every card), `add`, `learnWords`, `roll`,
  `mathPlay`, `here()`. A pack whose block isn't in a copy of the code is skipped by every reader (as the old `typeof` guards).
- Helpers: `nsExtras(area)`, `nsExtra(id)`, `nsExtraStatus(kid, X)` (= each pack's own status function, one rule),
  `nsExtraHas(kid, area)` (the pack cards the kid REALLY has — drill or list — tagged), `nsExtraReady(kid, id)` (for the path
  builder; nothing calls it yet), `nsExtraRowHtml` / `nsExtrasRowHtml` (the row's ＋ Add / has lines, one loop).
- Readers moved onto it: the kid row (one hook line; `mfpNum100RowHtml` / `mfpQlRowHtml` / `mfpToRowHtml` kept by name, one
  line each, drawing from the list — byte for byte); ROUTESEE `_rsPacks` (Tens and ones now listed); NSGAMES `_nsgForms`
  and NTRAIN `ntrainHeld` (byte for byte); NB_MP_LINE_WIRE `nbMpLinePack`; NSROW chips (count pack cards the kid has in the drill).
- Two row quirks kept so the row stays byte for byte: the 21–100 line skips the roll check (`roll:false`; the others need the
  kid enrolled), and a pack offered from a stage needs a stage number. Questions for Mom, not decided here.
- Quick Look held back from the Math play page (`mathPlay:false`): let through, its 1–20 count as "held numbers", so a stage-1
  kid's page can print a 0–20 number line ("Where does 10 go?") with numerals the kid has only seen as dots (4 of 12 weeks in
  the test). Her call; flipping the field is the whole change.
- Writes NOTHING: no db, no localStorage, no new saved data, no setting.

## Hub join 2026-12-02 — all Math play ask kinds on one page

Joined: NB_MP_LINE, NB_MP_BONDS, NB_MP_TENS, NB_MP_PATH (in that order after `NB_MATHPLAY_END`), MFP_TENSONES beside
MFP_QUICKLOOK, NSROUTE and ROUTESEE. What the hub changed by hand while joining:
- `nbMathPlayCtx`: NSROUTE's `when` / `level` plus NB_MP_LINE_WIRE's pack line, in that order.
- `nbMpLinePack`: pack numbers sit at `min(stage, 4)`. Through stage 4 (Tens) they are "this stage"; from stage 5 on they
  look back, so 80 pack numbers don't crowd the stage's own asks (number bonds) off the page. With NSROUTE they carry `when`.
- Each kind test loads the engine + its OWN block (siblings stripped); `test_nb_mp_joined.js` checks the shared page:
  one ask a day, none twice, every kind reachable, bonds still lead at stage 5 with the pack, every page fits (Chrome).

## STARTER_LADDERS

(New block, 2026-12-02 — not a trimmed header.) Route step 1 of the "another family" check (`nb-family-ready.md` in the hub
notes; her "Yes, start it" 2026-12-02 to step 1 ONLY). Test `test_starter_ladders.js`.

- **notebooks.js** (`// STARTER_LADDERS_START`, right after `GENERICNB_END`) + 4 marked lines: one in `nbLadReadPages`
  (a kid with no `GENERATORS` entry and no Pre-K look → `{ reading:true, number:true, starter:true }`), three in
  `generateGeneric` (`slWeek` → `slPush` after the unit and Spelling pages → `slFinish` before the old `return`).
- **What prints:** the grade notebooks' own pages, no second renderer. Reading = `lr3Week` (slice 2's `lrWeek`: the day ticks,
  default the 2nd and 4th school day; write-first from g3 up) + `lr3Push` (a Notes pad before a write-first front that would
  land on a sheet back) + `lr3Parent`. Number = `lntWeek` (one question per school day, `lntDays`) + `lntQs` + `lntKeyRows`,
  🔊 words on the tablet copy (`nbSayTag`). The week's school days = Mon–Fri keys of `weekData.dates` in calendar order (the
  1st-grade builder's rule), so the days, passages, questions and saved places equal what `generateLucy` gives on the same ctx.
- **Look:** a new `LR3_LOOKS.gn` / `LR3_SETS.gn` entry (slate/teal from `UNIT_INSERT_THEMES.generic`, Fraunces titles), a
  starter header/footer (`slHead` / `slFoot`), `--ink` / `--muted` set on the body box (`.sl-b`) so the 6th-grade shell's
  palette never colours these pages. No kid name on the ladder pages (the existing ladder pages print none either).
- **Parent guide:** its line names the ladder pages (in place of "No add-on pages this week.", or after the Spelling line);
  then "Teaching Companion — Read and Answer · answers" and "Teaching Companion — Number Thinking · answers" (named so the
  card's existing line "answers on a Teaching Companion page" is true for the starter too).
- **Places:** `out.readingCursor` / `out.numberLadderCursor`, saved by the app's existing `nbLadReadPersist` /
  `nbLadNumPersist` (Mom only, one targeted field each, never under `?dryrun=1`) after Print / PDF / tablet send — no new
  write path; nothing in those functions was tied to a kid id.
- **No shared questions** (number at g4 / g6 — the rungs are the grade notebooks' private banks): `lntWeek` gets no items →
  no number page, no number place. A 3rd grader's ladder that climbs into g4 stops there; the starter's own answer page says
  "reaches 4th grade, which has no shared questions yet, so it stops there: pick another level on the Ladders card."
- Each top-level line is `typeof`-guarded so tests that cut NBLADREAD3 / NBLADNUM / LR3_LOOKSETS out of the file still load.
  Those tests (`test_nb_ladnum`, `test_nb_ladread3`, `test_lr3_looksets`, `test_lr3_tokens`) cut this block too
  (`cutSL`), so their slice is tested alone; `test_nb_ladread` builds the whole file and its starter checks now say the
  starter prints reading.
- **index.html** (`// STARTER_LADDERS_START`, right after `NSLADLVL_END`): `nbLadStarter(kid)` (asks `ladderPages`) and
  `nbLadStarterStop(lv)`, used by two marked lines — `nbLadderWhereText` and `nbLadNumNote` — so a starter kid at a g4 / g6
  number rung reads "There are no shared 4th-grade number questions yet, so no Number thinking page prints at this level.
  Pick another level here to print one." instead of the dead-end "its card is on this tab". The note, the day ticks, the
  write-first buttons and the file waits all follow `ladderPages` on their own, so they needed no change.
- Byte for byte (proved in the test): the five built-in notebooks and every Pre-K look (8 ladder states, paper and tablet),
  the combined parent packet, the Ladders card for the five built-in kids and a Pre-K-look kid, and a starter kid with the
  ladders off / not loaded / no level / a g4-or-g6-only number ladder / past the last passage / no dated days.
## NB_SCORECARD

`// NB_SCORECARD_START` in `notebooks.js` and `// NBSCORECTX_START` in `index.html` (Mom 2026-12-02: "Yes, move them", to:
"Shall I move the boys' test scores out of the shared notebook code?"; then, the same day, "i think just link their test data
thats in another place in the app"). The 6th-grade builder's Weekly Review and the 4th-grade builder's Mission Briefing and second
parent page printed two real children's standardized-test results from tables typed into `notebooks.js` — a file every family's
app loads. The tables are gone; the builders print a card built from the family's own test reports.

- **Source:** `plans/<kid>/scores/<YYYY-MM>` (and `<YYYY-MM>-cogat`) — the reports the 📊 Test scores strip in Mom HQ ▸
  Curriculum shows (`SCORES_START`, `scList`), already loaded into `roadmapData` on every device. `haNbContext` passes
  `scoreCard: nbScoreCardCtx(kid)`. Read only: no write, no new setting, no editor. A report added there reaches the notebook.
- **Pick:** Iowa = the latest report (by key) that has `tests`; CogAT = the latest that has `batteries`. Neither → `null`.
- **Card** (the shape `nbScoreCard` reads; every value text):
  `{ test_date: "Nov 2026", iowa: [{ key, subject, ge, npr, flag }…], cogat: { verbal, quantitative, nonverbal } | null, focus: [{ head, note, tone }…] }`
  - `iowa` — the eight single-subject tests only (reading, written_expression, conventions, vocabulary, mathematics,
    computation, social_studies, science; no totals or composites), each one the report has with a percentile, lowest
    percentile first (ties in that order). `subject` = the label the pages printed (Written Expr., Social Studies…), `ge` as
    stored ("—" when missing), `npr` as an ordinal ("3rd", "11th", "22nd").
  - `flag` by rule, no hand labels: the lowest row `focus`; then ≥ 90 `elite`, ≥ 70 `strong`, ≥ 40 `building`, else `growing`.
    The 4th-grade page has no colour of its own for `building`; it wears the `growing` badge (text BUILDING).
  - `cogat` — the three battery percentiles as ordinals ("" for one the report lacks); `null` without a CogAT report.
  - `focus` — cards from the report only (the app never writes coaching text): the three lowest Iowa rows (red, red, blue)
    and, with a CogAT report, its lowest of verbal / quantitative / nonverbal (blue), in the order row 1, row 2, CogAT, row 3.
    Head `CONVENTIONS · NNth %ile · GE N.N` (no GE part when missing) / `COGAT VERBAL · NNth %ile`. Note = that subject's
    strands from `domains` below the national average (`diff < 0`), weakest first, at most three, as `Spelling NN% ·
    Capitalization NN%` (names by `scStrandLabel`, `language_*` folded in by `SC_ALIAS`), else "No strand below the national
    average." — or an empty note when the report has no skill areas for that subject; the CogAT card's note is `SAS <sas> · stanine <n>` (whichever the report has).
- **Pages:** the 6th-grade Weekly Review prints five rows, picked by `key` in its builder (conventions, reading, computation,
  mathematics, vocabulary), plus the CogAT line; the 4th-grade Mission Briefing prints all eight rows and its parent page the
  focus cards. The `focus` flag is the lowest of all eight, so the 6th-grade five can show no "#1 focus" badge.
- **No report** (another family, or a kid without one): the score block is left off — 6th grade: last week's stats fill the
  green box alone (the sections below move up); 4th grade: the "Notes & doodles" box takes the table's place, nothing else
  moves; parent page: the Running Record moves up. Nothing is made up.
- Test: `test_scores_out_of_code.js` (made-up reports only: the card rules; byte for byte with a card as the old file; only the
  score block without one; no typed-in table left in any shipped file; page fit in Chrome).

## STARTERTIDY

(2026-12-02.) Route step 3 of the "another family" check (`nb-family-ready.md` in the hub notes): four wording faults on a
starter kid's tab and pages. No new block — four tagged spots (`STARTERTIDY`). Test `test_starter_tidy.js`.

- **"Week week15" (notebooks.js, `generateGeneric`).** The app hands every builder the week's KEY (`ctx.weekNum` =
  `nbTargetWk()` = `"week15"`); the starter printed it as is, and the shared Spelling page (`spellNbPages`) reads
  `ctx.weekNum` too. Now the starter reads the NUMBER once, at the top, by the ladder pages' own rule (`slWeek`; the app's
  `nbTargetWkNum`: digits, else 1) and works on a copy of ctx carrying it, so the guide, "Nothing to print", unit, Spelling
  pages and the document titles all say "Week 15". The caller's ctx is not changed. The built-in notebooks are untouched:
  their own Spelling pages still print "Week week15" (found, not changed — `spellNbPages` is shared, and they stay byte for
  byte).
- **index.html** — every change asks the app's own `nbLadStarter(kid)` (STARTER_LADDERS: no `GENERATORS` entry and no Pre-K
  look), so the built-in kids and a Pre-K-look kid see exactly what they saw:
  - `nbKidLabel` (NBLEVEL): a starter kid's "(starter notebook)" label gets the grade the notebook follows —
    "Sam (7th · starter notebook)" — the same word as the Customize card's "follows the Family grade (7th)" (`nbLvShort`);
    an override wins, as for every kid; no grade → the label as before. Chip row and the kid card's name line.
  - the drills line in `renderNotebook`: "their drills" for a starter kid (was "his" for every kid not on the All About Me
    form; the built-in Pre-K / K kids keep "his").
  - `notebookTipHtml(kid)` (FIRST_TIPS): the call now hands in the selected kid; a starter kid's tip names only what the
    starter prints (unit pages, Spelling, the two ladder pages when on, the one "nothing on" page), keeps the Print / Files /
    Look first lines word for word, and drops "one page a day … a cover", "this week's targets" and "The pages follow the
    drills". Same title and Got-it key. `test_first_tips.js`'s wiring check now looks for `notebookTipHtml(sel)`.
- Proved: the trees minus STARTERTIDY (cut back by exact text) = the commit before, exactly; every built-in notebook and Pre-K
  look byte for byte (6 states, paper and tablet, notebooks.js alone and in the app); the starter = before with only
  "week15" → "15"; the whole Notebook tab for the built-in kids and a Pre-K-look kid = before but for the starter kids' chips
  in the shared chip row; a starter kid's tab = before with only the three new wordings; `.page` 11in with 0 px over for the
  7th / 4th / 2nd / 1st grader's starter (nothing on, and unit + Spelling + both ladders) in headless Chrome.

## NT_SHARED46

(New block, 2026-12-02.) Route step 2 of the "another family" check (`nb-family-ready.md`; her "Yes, start them" 2026-12-02).
Test `test_nt_shared46.js`.

- **Content:** `ladders/number_thinking.json` gets `g4` and `g6`, 60 questions each. They are made by the generator's
  `NT_SHARED46` block (`ladders/gen_number_thinking.js`) with the same makers, box and voice as 3rd / 5th / 7th: 5 stages × 12,
  series → pairs → puzzle in turn, 5 choices low → high, one rule line for the parent page.
  - They are made LAST, with their own seed (`seedFor(lv + "-shared")`), so not one older question or id moves. The 480 core
    items keep fingerprint `8f5520a77296133a`; the new 120 are frozen on their own fingerprint in `test_ladder_number.js`.
  - The levels object is written in ladder order. `note` and `haveElsewhere` no longer name a kid. `haveElsewhere` still marks
    g4 / g6, and the code reads only its keys.
  - 4th: whole numbers, ×/÷ rules, two steps taking turns, woven patterns, both sides balance; ◆ only in stage 5 (5th grade
    starts with ◆). 6th: big one-step rules, decimals and percents, equal ratios, two-step and growing rules, brackets, squares,
    cubes and roots. Nothing below zero; that starts in 7th.
- **Checked:** `check_number_thinking.js` solves all 636 blind. A subagent saw only the 120 questions (no keys): 120/120 agree.
  The second pass covered the 11 that changed after the first. `test_nt_shared46` also guards three traps:
  - a woven strand shown only 3 times must step evenly (1, 2, 4 could be ×2 or +1, +2, +3);
  - a short series must not have a second rule's answer among its choices;
  - no text may match the private banks (found by `*_quant_bank.json`, never by name).
- **Who gets which:** `nbLadderHasBank(kid)` decides, as before.
  - **A kid with a bank:** `ladTrack(kind, data)` (no third argument) is exactly the old track. g4 / g6 are bank rungs that
    stop the ladder, even though the file now has them.
  - **A kid with no bank:** `ladTrack(kind, data, { shared: true })` climbs the file's g4 / g6 like any rung.
  - **notebooks.js:** 4 marked lines (`ladTrack`'s third argument, `shared`, the bank-first test, and
    `ladderPlacementPages` passing `opts.shared`) + 1 comment.
  - **index.html:** block `NT_SHARED46` right after `STARTER_LADDERS_END` with `nbLadShared(kind, kid)` (number, a kid, no
    bank). `nbLadderTrack(kind, kid)` passes `{ shared:true }` only then, and every number caller now passes the kid:
    `nbLadderCtx`, `nbLadderSetLevel`, `nbLadderRowHtml`, `nbLadNumNote`, `nsLadState(o, kid)` (NSLADLVL's hook line in
    `test_ns_ladder_level` updated), and the placement (`shared:` in `placementDoc`'s opts).
- **Byte for byte for a kid with a bank** (proved in the whole-app sandbox against the tree minus the feature): context,
  every page, Ladders card, placement. This covers the five built-in kids, a starter kid and a Pre-K-look kid, each in 5 ladder
  states.
- **Dead ends gone for a kid with no bank:** each one is reproduced in the baseline first.
  - The card's "Next is the 4th-grade question bank (its card is on this tab)".
  - The starter's "There are no shared 4th-grade number questions yet…".
  - The picker's disabled "4th / 6th grade (the question bank)".
  - The placement's "the question bank on the Notebook tab".
  - A 3rd grader stopping at 4th. Now 3rd 58–60 then 4th 1–2, and next week 4th 3–7.
- **Left as is:** `nbLadStarterStop` and the starter key page's "no shared questions yet" tail are unreachable now (a starter
  kid has no bank: the bank card is `NB_WB_KIDS` only). They stay in place because another session is editing the starter block.
- **Tests:** `test_starter_ladders` now has Ava (4th) printing the 4th-grade page; its card line and write-first list changed.
  `test_ladder_number` counts 10 levels and 636 items. The stray byte-identical `test_starter_ladders 2.js` from step 1's
  commit was removed.

## ROUTEBUILD

(New block, 2026-12-03.) **Start a second piece, side by side** — slice 4 of PLAN_custom_paths_2026-12-02.md (§5, §6, §8, §10).
Her answers 12/02–12/03 overrule the plan where they differ: **no limit** on pieces side by side (no cap, no "are you sure"); the next
piece on a track **starts by itself** when the one before is ready (never on a date); building or changing a path is **Mom only**
(Dad's link sees the lines, keeps "＋ Add"). Test: `test_route_build.js`.

- **Data.** `unitStudies/<unit>/kidStage/<kid>/route = {tracks:[[id…],[id…]], started:{id:ts}}` — slice 4 saves only these two.
  Ids: `s<N>` for a stage, an extra's own id (`num100`, `quicklook`, `tensones`). No `route` (or one with no track) = today's code
  path, untouched. `kidStage.stage` keeps its meaning (the latest stage started on track 1). The key `path` is not used (taken).
- **Where.** Block `// ROUTEBUILD_START … _END` right after ROUTESEE_END, and six single lines marked `// ✎ ROUTEBUILD`:
  `_nsRoute` (the one source asks `rbAnswer`), `unitStageStatus` (➡'s next = next on track 1), `unitStageMoveUp` (a route kid's ➡
  goes through the route), `_unitStageRowsHtml` (the row hook, right under ROUTESEE's), `routeSeeRowHtml` (a route kid's lines are
  drawn here instead), and the last line of `checkDrillsGraduation` (the auto-start; the drill's Save and the paper-drill grade
  both call it right after the scores are saved — so the PAPERDRILL block itself is untouched). The Mastery writes are
  `_ustWrite`'s own lines, copied verbatim (same paths); the only new database path is `…/kidStage/<kid>/route`.
- **The builder** lives on the kid's row (Units ▸ 🧮 Math Fluency Path / 🔷 Shapes Path), behind "✎ Build <Kid>'s path" (Mom only).
  It lists every piece the kid has no card of yet, each with "▶ Start …" (and how "new cards at a time" would change), the row's
  "New cards at a time" and the Load meter's word (`scpGather(kid).load`, read only), Close, and "↩ Back to the typical path".
- **Starting a piece side by side** (Mom's tap, a confirm first): the route gets a new track `[id]` and `started[id]`; the first
  time, track 1 = the stages from the kid's stage on (minus the piece). A stage's cards go in through `_ustApply` (no book link);
  an extra's through its own plan (`mfp…Plan`, the same writes as its ＋ Add). Writes are targeted (`mastery/<kid>/<i>`, its
  list, its settings; `…/route` by transaction). A deck the kid already has a "new cards at a time" number for keeps it.
- **Same deck.** The cards NOT started yet of every piece with cards waiting in that deck are mixed one-and-one (the piece
  already running first) in the slots they held, and saved as the kid's deck order (`mastery/<kid>_bank_order/<deck>`, the path
  `mastSaveBankOrder` writes). No drill card moves; learning spots are not raised.
- **By itself.** `rbAfterDrill(kid)` runs after a drill's scores are saved (from `checkDrillsGraduation`: the drill's Save, and Mom's paper-drill grade), on
  whichever device saves them. For each track whose running piece is now ready, it starts the next piece on that track — the
  same writes as ➡ (for track 1 also the kid row's stage / from / ts, as targeted fields) plus `route.started/<id>`. Guards:
  (1) nothing until `_haMastReady` and `_haUnitsReady` are both true, and a piece with no card read is never ready; never on a
  local or `?dryrun=1` copy; (2) the claim of `started[id]` is ONE transaction on the kid's `route` — refused when the piece is
  already started, gone, or not next on its track — and only the device whose claim commits adds the cards; (3) it only adds.
- **The one source** (`rbAnswer`, asked by `_nsRoute`): a started stage is now until ready, then back; the row's stage stays now;
  a stage below it never started is back (known); above, not yet. Level = the highest stage started or known; an extra doesn't
  raise it. Any surprise → null → today's answer.
- **Back to the typical path** removes `…/route` (one targeted remove). Every card stays; ➡ goes on by number from the row's stage.

## NBSKILL

(New block, 2026-12-13.) Andrew: "combine what we have for Ellis and Lincoln, fill in the spaces if there's any spaces in between,
expand up or down, so that way it can become a unit that a person could enroll in for their notebooks". Slice 1 of three.
Test `test_nb_skill.js`; the older ladder / library tests take it out first with `test_fixtures/nb_skill_out.js`.

- **Content:** two new ladder files made by `tools/gen_skill_ladders.js` (`--check` = are they current?):
  - `ladders/word_of_day.json` — 📖 Word of the day: g4 = the 125 words of `ellis_word_bank.json`, g6 = the 125 of
    `lincoln_word_bank.json`. Word, part of speech, meaning, synonyms, root and family as in the bank; the example is the
    bank's plain sentence (`ex2`), never `ex1` (Transformers / snakes). 26 words are in both rungs (review on purpose).
  - `ladders/language.json` — ✏️ spelling (SP), capital letters (CP, 4th) and usage (US, 6th), Iowa format: g4 = Ellis's 125,
    g6 = Lincoln's 125, copied as they are (words, choices, answer letter, rule, hint).
  - Unlike `NT_SHARED46` (new number questions, nothing copied), these rungs ARE the boys' banks: that is the ask.
  - The CogAT box is not here: the "reasoning" ladder (its own thread) owns CogAT.
- **notebooks.js:** block `NBSKILL` right before `NBLIB` registers kinds `words` / `language` into `LADDER_KINDS`,
  `LADDER_PER_WEEK` (5) and `LADDER_GRADE_LEVEL` (3rd–5th → g4, 6th–8th → g6), and draws the Daily skills page + the parent
  answers page. Marked lines elsewhere: `ladTrack` (every kind but reading is an item list; `it.text || it.pic`),
  `ladderPlacementPages` (no placement for these two: `SK_NOPLACE`), `generateLibrary` (the page after each day's own pages,
  the guide line, the answers page, `out.skillCursors`), `LB_TYPES` (+ `lib34` 📚 3rd–4th, `lib56` 📚 5th–6th) and
  `nbLadReadPages` (`words` / `language` true for a library notebook from 3-4 up).
- **index.html:** block `NBSKILL_WIRE` right after `NT_SHARED46_END` adds the two files / names / units to the `NBLADDER_*`
  tables, `nbSkillShows` (a row only where that kid's notebook prints it, or it is on), `nbSkillRowNote`, `nbSkillReady(All)`
  (fetch before a build) and `nbSkillPersist` (each changed `cur`, one targeted field through `nbLadderWrite`). Small edits in
  `NBLADDER` (`NBLADDER_SHORT`, `NBLADDER_NOPLACE`, `nbLadderShapeOk`, `nbLadderKindsFor`, the card's summary and rows, no
  placement button) and `NBLADNUM` (`nbLadNumReady(All)` / `nbLadNumPersist` chain the skill ones — every build path already
  calls them). Reading and number rows show for every kid exactly as before.
- **Byte for byte:** every built-in notebook, the starter, 🤖 4th grade and 📚 1st–2nd, even with both ladders on; 📚 7th–8th
  with them off (against origin/main in `test_nb_skill`).
- **Next:** slice 2 a 5th-grade rung (new words and questions), slice 3 a 3rd-grade rung below and 7th–8th above; then the
  placement check for these two.

## SHAPESUP

(New block, 2026-12-13.) The notebook half of index.html SHAPESUP (NOTES_app_blocks.md § SHAPESUP): the drawings for the Shapes
Path's stage 4 (Shape parts) and stage 5 (Lines & angles). Test `test_shapes_up.js`.

- **notebooks.js** (`// SHAPESUP_START`, right after `JU_UNKNOWN_SHAPES`): `JU_GEO` (the same parts as index.html `SP_GEO`),
  `juGeoArrow`, `juGeoShape(s, A, stroke)`. One marked line at the top of `juSvgShape` asks it first; null for every other
  name, so every old shape draws byte for byte.
- Trace style: outlines take the page's own attributes (dashed unless `dashed:false`); arrowheads, dots, the right-angle and
  equal-side marks, the angle arcs and the highlighted side are solid, so a line reads as a line and a ray as a ray.
- The ⭐ run-ahead (SHAPESONE) needs nothing new: it reads SP_STAGES and stops at the kid's highest drilled stage.

### NBSKILL slice 2 — the 5th-grade rung (2026-12-13)
Fills the gap between Ellis's 4th and Lincoln's 6th. New, written for this ladder: `ladders/src/g5_word_bank.json` (125 words,
same 25 themes × 5 shape as the boys' banks, one plain example each) and `ladders/src/g5_conv_bank.json` (125 questions; each week
Mon spelling, Tue usage, Wed spelling, Thu capitals, Fri usage). `tools/gen_skill_ladders.js` LEVELS gains g5 between g4 and g6;
`SK_LEVEL["5"]` now starts a 5th-grade notebook on g5. Misspellings were checked against a dictionary so none is itself a real word.

### NBSKILL slice 3 — 3rd grade below, 7th–8th above (2026-12-13)
Two more new rungs, same shape: `ladders/src/g3_*` (125 words; language each week Mon spelling, Tue capitals, Wed spelling, Thu
usage, Fri capitals) and `ladders/src/g7_*` (125 words; language Mon/Wed/Fri spelling, Tue/Thu usage — who/whom, affect/effect,
fewer/less, lie/lay …). `SK_LEVEL` now starts every grade on its own rung; 7th and 8th share g7. The ladder runs g3 → g7 and stops.

## NB_READPLAY

(New block, 2026-12-13.) Andrew's ask 2026-12-13 — the letters path past letter sounds (Logic of English letter teams) and a
Word Families path (Beyond the Page order); the notebook picks them up. Test `test_nb_readplay.js`.

- A weekly **Reading Play** page in the Pre-K / K engine (generatePreK: every Pre-K look and the Kindergarten level), last in the
  book after Math play, for a kid with cards in the **Letter Teams** deck (index.html LETTERTEAMS) or the **Word Families** deck
  (index.html WORDFAMILIES). No such cards → `rpWeek` is null, nothing runs, every page byte for byte.
- Letter-team half: up to two teams — the ones being learned (status introduction, drill order), else the newest known. Each: the
  team big, its sounds and key words (the kid's own card back from ctx.letterSounds wins, else the app's LT_STAGES), a dotted trace
  row, "circle the team" in its key words, a line to write it. Other known teams as "Say these too" chips.
- Word-family half: up to two houses — the ending on the roof, each first sound from the app's WF_STAGES in a window with a line.
  The child writes the ending to make the word; the page never prints the words.
- LT_STAGES / WF_STAGES are read by name (top-level consts of the page's classic script, like SP_STAGES in SHAPESONE). Without
  them (a test, a print file) a team with the kid's own back still prints; houses are skipped.
- No switch yet (it shows whenever the cards exist); no Grown-Up Guide page.

## NB_WORDWORK

(New block, 2026-12-13.) Andrew 2026-12-13: "can u show me what the syllables page would look like in notebook", then the mockup and
"keep building". Test `test_nb_wordwork.js`.

- A weekly **Word Work** page in the Pre-K / K engine (generatePreK), last in the book, right after Reading play, for a kid with cards
  in the **Blends** (index.html BLENDS), **Syllables** (SYLLABLES) or **Sight Words** (SIGHTWORDS) deck. No such cards → `wwWeek` is
  null, nothing runs, every page byte for byte.
- Blends: up to two being learned (else the newest known), the blend big ("st-" / "-mp"), traced twice, then three of its words with
  the blend left as a line (__op, la__). The whole word is never printed.
- Syllables: up to three two-syllable words, printed whole, never split; clap dots and two boxes for the child's parts. A kind card
  ("Closed syllable") brings its stage's words and a "This week:" line.
- Sight words: up to three being learned, read / trace / write, then hidden once in a row of consonants to circle. Words with an
  apostrophe ("don't") stay drill-only.
- BL_STAGES / SY_STAGES / SW_STAGES are read by name with typeof (no eval). Without them the part is skipped. It reuses Reading play's
  helpers (rpPick, RP_ESC) and its CSS (added once, even with no Reading play page), so it sits after NB_READPLAY; test_nb_readplay
  cuts this block first.

## NBSETUP — ✨ one tap sets up a new child's notebook (2026-12-15)
- Why: Andrew tried the builder for a 7th grader in another family and the daily page "wasn't building". Nothing was broken: a
  child with no notebook of their own starts on the 📓 Starter with every ladder off, and the full notebook took a hunt.
- Where: index.html NBSETUP (after NBSUBLV_WIRE); its row is on the 🎛 Customize card between Grade and Notebook. Mom only.
- nbSetupPlan(kid): the grade's 📚 library notebook (pageLibrary.bandOf + types) and the ladders that have a level for the grade
  (Daily skills only from 3rd–4th). null for a child with their own notebook, a Pre-K look, or another notebook Mom picked.
- nbSetupGo(kid): nbSetType for the notebook, nbLadderWrite(kid, kind, "on", true) for each ladder still off. It has no Firebase
  call of its own. No level is saved, so each ladder follows the notebook grade. A ladder already on is left alone.
- The same row shows a plain note for any kid with a ladder on but no level (its page can't print).
- Tests: test_nb_setup.js; fixture test_fixtures/nb_setup_out.js (control chain "2026-12-15e"); test_nbtype takes it out first.

## NBLIB_BB

🧠 🎨 Brain Breaks and the Creative page in the 📚 library notebooks (Andrew 2026-12-15, "yes" to the new-kid fix order, step 5).

- **notebooks.js** (`// NBLIB_BB_START`, right after `NBLIB_MP_END`): marks the `brainBreaks` and `creative` entries of `LB_PAGES`
  built (`lib`) and suggested on in the four school bands, and makes `creative` a switch (`xp`). Two marked one-line hook-ups in
  `generateLibrary` (`// 🧠 NBLIB_BB`): `lbBbDay` after a school day's own pages (a Brain Break, or the Creative page on the last
  day, plus the guide lines) and `lbBbAnswers` (the parent copy's answers page).
- **What prints**: 1st–2nd = connect the dots · make a creature · mirror + what comes next · maze, and a draw-anything Creative
  page. 3rd–4th = word search · unscramble · riddles · would you rather · design it · move break, and a story Creative page.
  5th–8th = maze · sudoku · secret code · logic puzzles (with number rows, riddles, would you rather), and Draw & Imagine.
  Everything is made from the week number (`lnMakeMaze`, `lnMakeSudoku6`, `lnSequencesHtml`, `lnRng`), so a week reprints the same.
- **Answers** are only on the parent copy's "Brain Breaks — answers" page. The lists (`BB_*`) are plain: no child, family or
  mascot. `BB_LOGIC[i].k` is the machine form of the clues; the test solves each puzzle from it.
- **Switches**: Notebook tab ▸ Extra pages ▸ 🧠 Brain Breaks (`extraPages/brainBreaks`) and 🎨 Creative page (`extraPages/creative`).
  Nothing saved = on. Both off = the notebook byte for byte as before.
- The lines use the notebook's band, not Mom's writing level (NBSUBLV changes the daily, week and end pages only).
- index.html is not touched. Older tests take it out with `test_fixtures/nb_bb_out.js` (run first by `nblib_mp_out.js`).
- Test: `test_nblib_bb.js` (page fit runs when Playwright is installed).

## NBTYPE_WORDS

🤖 The 4th-grade notebook's words when it is built for another family's child (Andrew 2026-12-15, same step 5).

- **notebooks.js** (`// NBTYPE_WORDS_START`, right before `generateEllis`) and one marked line at the end of `generateEllis`
  (`// NBTYPE_WORDS:`): when `_elKid` is set, the finished student and parent pages get one pass of exact swaps.
- "Howe Academy" → `window.HA_FAMILY.familyName` from family-config.js (or `ctx.familyName`); none known → left off.
- The page furniture and the Brain Break / Creative pages lose the cartoon's names (word search, scrambles, riddles, would you
  rather, design prompts, code-name letters from the child's own name).
- The daily Language / Math / Word boxes and the header picture: see NBTYPE_BANKS (2026-12-28).
- The notebook's own child never goes through the pass. Test: `test_nbtype_words.js`.

## NBTYPE_BANKS

🤖 The 4th-grade notebook's daily questions and header picture when it is built for another family's child (2026-12-28, found while
drawing new looks for the ready-made notebooks: the shared type still printed another company's characters and badge).

- **notebooks.js** (`// NBTYPE_BANKS_START`, right before NBTYPE_WORDS). `elBanks()` and `elLogo()` answer with the notebook's own
  child's banks and badge when `_elKid` is null, else with `EL_BANKS_OTHER` and `EL_LOGO_OTHER` (a robot face drawn for this).
- Same ids, order, answer letters, math numbers and choices, word meanings and roots: only the sentences change. The robots are made
  up here: Captain Beacon, Copper, Tango, Nickel, Juniper, Domino; Harbor City.
- `generateEllis` picks the day's three items from `elBanks()`; `ellHeader`'s picture is `elLogo()`. Mom's own banks still win.
- Test: `test_nbtype_banks.js`, which also builds every ready-made notebook for 36 weeks and looks for other companies' names.

## NBDAYWORK

(New block, 2026-12-15.) Andrew 2026-12-15, after building a notebook for a new 7th grader: "the daily page wasn't building … their
pages didn't exactly look like my kids"; he said yes to "rebuild the daily page so the day's word, language question, a puzzle and a
math question sit on it like your kids' pages, with the puzzles in the notebook's look". Test `test_nb_day.js`; take-out fixture
`test_fixtures/nb_day_out.js` (`.nb` only, index.html is untouched).

- notebooks.js only, one block right before `generate()`. It re-points `generateLibrary`, `lbDailyPage`, `lbGuidePage` and `rsAppend`,
  so cutting the block gives the old notebook byte for byte. Kids' own notebooks, the Starter and the 🤖 4th grade type are not touched.
- A 📚 library notebook with any of the Thinking puzzles, Number thinking, Word of the day or Language ladders ON prints that
  ladder's item for the day ON the daily page: a "Today's practice" row (one puzzle beside one number question; they stack when the
  number question has a picture), the language box, and the word of the day beside the task list. The separate Daily skills,
  Number thinking and Thinking puzzles pages are not printed for these notebooks; the parent answer pages still are.
- No ladder on → the old daily page, unchanged. A ladder that is on but has nothing to give leaves its spot out.
- Puzzles: one a school day (5 a week, was 6 on the weekly page), so the puzzle place moves on by the days printed. The other
  places move exactly as before. A reprint of the same week prints the same items (the ladders' own same-week rule).
- More than 8 tasks in a day (`DY_SIDE_MOST`): the "tight" layout — tasks in three columns across the page, the word under them,
  no "learned today" box, a short closing line. Page fit is swept in the test (1st–8th, 6 to 16 tasks, 400 daily pages).
- The practice sits inside the notebook's own page, so a look (NBLOOKS) paints it with the rest.
- Reading ladder (Read & answer) keeps its own page: a passage does not fit on the daily page.

## NBTHEME

(New block, 2026-12-15.) Andrew 2026-12-15, after walking the builder as a new kid: "the look changers to customize the look of the
notebooks isnt where it needs to be either"; he said yes to "real themed looks (mascot, banner, themed headings, footer; a grown-up
set for 5th–8th)". Test `test_nb_theme.js`; take-out fixture `test_fixtures/nb_theme_out.js` (`.nb` only, index.html is untouched).

- notebooks.js only, one block right after NBLIB_BB. It re-points `slHead`, `slFoot`, `lbLabel`, `lbEnTheme` and wraps `nbLibGen`'s
  build (outside NBLOOKS's wrap). The themed pieces are drawn only while a library notebook with a look is being built (`NTH_CUR`,
  always put back in a `finally`). 📚 Plain, no look saved, and every other notebook: byte for byte.
- What a picked look adds: a 12px banner under each library header in the colour family's pattern (`NTH_BANDS`: ocean waves, forest
  treetops, space stars, sunset suns, berry dots, sports stripes, garden petals, graphite ruled lines; twins share it); the look's
  first picture beside the page title; a mark on each section heading (1st–4th: the look's three pictures in turn; 5th–8th: a ◆ in
  the accent); the look's pictures (1st–4th) or its emblem (5th–8th) in the footer; on the All About Me family of pages the bar is
  the banner and the footer 📚 is the look's picture.
- No page changes height: the header's padding gives up the 7px the banner adds, and each picture span has `line-height:1`. The
  test measures every page of every look against the tree without the block (writing area equal, nothing new clipped).
- The banner is a CSS background with an inline SVG picture (URL-encoded, the look's colours inside it); the rest is drawn in the
  plain colours and painted by NBLOOKS.
- The hook-ups wait on NBLOOKS (`typeof NLK_FROM`) and on each function they wrap, so a test that cuts those blocks still loads.
- test_nb_looks and test_nblib take NBTHEME out first (they check the look as the colour swap / the library's own lines).
- Not here: the picture picker with a preview on Customize and in Kids' Corner (next PR, index.html).

## NBLOOKSHOW

(New block, 2026-12-15.) Andrew 2026-12-15: "the look changers to customize the look of the notebooks isnt where it needs to be
either"; yes to "a picture picker with a sample-page preview for Mom and kid". Test `test_nb_lookshow.js`; take-out fixture
`test_fixtures/nb_lookshow_out.js` (`.out` for index.html on the control chain "2026-12-16e", `.nb` for notebooks.js).

- index.html NBLOOKSHOW (right after NB_LOOKPICK) + two hook lines: the Customize card's `pills` and the Kids' Corner card's
  colour bars. notebooks.js NBLOOKCARD (right after NBTHEME): `lookCard` of a library look with colours also returns `dark` and
  `band` (NBTHEME's banner). No notebook prints differently.
- `nbLookShowPills(sel, o)`: picture cards (a small page top per look: header colour, picture, banner) instead of the text pills,
  only when the notebook's looks have a banner (library notebooks). Null otherwise, so Pre-K and the kids' own notebooks keep pills.
- Tapping a card opens `nbLookShowOpen` (Mom only): the child's own next notebook is built with that look
  (`haNbContext(kid)` copied + `notebookTheme`), cut to the first daily page, shown in a sandboxed frame scaled to the screen.
  Nothing is saved by looking; the build's cursors are thrown away. "Use this look" calls `nbSetLook` (the pill's old save). No Use
  button for the look that is on, or when the kid picks (2+ ticked). If the page can't be built the sheet says so and still offers Use.
- A card's banner and colour are checked against the exact shape notebooks.js makes before they go into a style (`_nlsBand`, `_nlsHex`).
- The sheet has no scrolling box (the page is scaled to fit), so there is nothing for test_scroll_keep.
- Change from before: a tap on a look no longer saves at once; it shows the sample first (one more tap to save).
- test_nb_lookpick, test_nb_looks and test_nb_theme take this out first.

## NB_ANIMALSTUDY

(New block, 2026-12-18.) Andrew's rule 2026-12-18: "Everything that he's learning in his notebook should be tied to a unit, and
the unit should be on … everything should be intertwined." The Animals Path's stages 3 (Where animals live) and 4 (Animal groups)
were drill only. Test `test_nb_animalstudy.js`. notebooks.js only — index.html is not touched, so there is no fixture.

- A weekly **Animal Study** page in the Pre-K / K engine (`generatePreK`), last in the book (after Word work), only for a kid with
  cards in the **Animal Homes** or **Animal Groups** deck. No such cards → nothing runs, every page byte for byte.
- `asWeek(ctx)` picks with `rpPick` (NB_READPLAY's): up to three cards per deck, the ones being learned first, else the newest
  known. `asCard` reads the card's name, which is its question (index.html ANIMALSPATH `_anpQ`).
- A home card: the animal's picture and name, the question, a box to draw its home. A group card: the picture, the question, six
  clues to circle from (`AS_CLUES`, the same six on every card, so they give nothing away) and a line. A "What is a mammal?"
  card: tell a grown-up, draw one. The answer (a home, a group name) is never printed.
- `AS_PIC` gives this page its own picture for penguin, turtle, whale, shark and deer. `JU_ANIMAL_EMOJI` is not changed (the
  daily pages are pinned byte for byte and print the look's fallback for those five).
- Uses Reading play's CSS (`RP_CSS`, added when neither Reading play nor Word work is in the book) plus `AS_CSS`.
- Not done: the grade notebooks (1st and up) and the library notebooks have no animal page; the parent guide has no line for it.

## NB_CALSTAGE
The calendar pages follow the child's 📅 Calendar Path stage (Andrew 2026-12-18: "Everything that he's learning in his notebook
should be tied to a unit, and the unit should be on … everything should be intertwined"; built 2026-12-20). Test: test_cal_stage.js.
- Wire (index.html **NB_CALSTAGE_WIRE**, after NB_MP_LINE_WIRE_END; `calendarPath:` sits just before `masteryItems:` on the
  haNbContext line, because other tests pin the end of that line): `nbCalStageCtx(kid)` reads unitStudies for the unit whose id / starter is
  `calendar_path`; a kid joined on it gets `ctx.calendarPath = {stage,label}`, anyone else null. Read only.
- notebooks.js **NB_CALSTAGE** (right after NB_CALPATH): `calStage(ctx)` → null (not on the path: every page byte for byte as
  before) or `{stage 1–7, label, askTomorrow (1+), askSeason (2+), askYesterday (4+), hideSeason (2 and 5)}`.
- This Month (Pre-K look `juPageMonth`, Lucy's `luPageMonth`, the library's `lbThisMonthPage`): one more box, "My Calendar Path
  — stage N · label", with `calStageAsks(S, month)` — two questions from the stage about the month on the page (stage 3: "Which
  month comes after December?"). The question only. Pre-K: asked out loud; Lucy / library: a line to write on. Lucy's page prints
  the season's name, so it leaves it off at stages 2 and 5, the two that ask for it. The questions avoid anything the page
  already prints (the days in this month, the day the 1st falls on).
- `CALSTAGE_NOW` = the stage of the notebook being built; generatePreK and generateLucy set it first thing (on or off the
  path), and the daily pages read it. That keeps juPageDaily / luPageDaily's own signature and call lines unchanged, which
  test_lucy_math and test_nb_countpic pin.
- Daily strip: Pre-K look `juCalStrip` — tomorrow becomes ❓ from stage 1, the season "which season?" from stage 2, yesterday ❓
  from stage 4, with "(say it)". Lucy's — a line for the season from stage 2; from stage 4 "Yesterday was ___" takes the place of
  "Week ___ of the month" (same width; the week of the month is on her This Month page). The library's daily page has no date
  strip, so nothing changes there.
- Months of the Year for the Pre-K / K look (`juPageMonths`): prints at stage 3 and up, after Days & Seasons, on the 🍂 Days &
  Seasons switch (no new switch). Kindergarten kids use this look (there is no 📚 kindergarten library notebook yet), which had
  no months page.
- Fit: measured 2026-12-20 in headless Chrome (December week, stages 1, 2 and 5): nothing runs past the page on any changed page.
- Fixture: test_fixtures/nb_calstage_out.js (controlChain "2026-12-20") takes the wire out of index.html.

## NB_ARTPATH

(New block, 2026-12-24; test `test_art_path.js`.) The weekly **Art** page — look and tell, then draw — from the child's own
🖼️ Art Path cards (index.html ARTPATH). Andrew 2026-12-24 ("get all the things built and done", the report's Art row) and his
rule 2026-12-18. The block sits right above NB_MONEYPATH_START; ARTDATA inside it is index.html's, the same text.

- `artWeek(ctx, wn)` reads `ctx.masteryItems` of the decks "Art Words" and "Famous Pictures": null with no card of this path
  (Colors Path mixing cards alone are not this unit; a deck of the same name with other cards is not either), so every
  notebook prints as before.
- **The picture**: the famous picture being learned, else the learned ones taking turns by week, printed from Wikimedia
  Commons at the same address the drill card uses. A picture being learned carries its name, artist and year; a learned one asks "What is this picture
  called? Who made it?" where there are lines to write on.
- **Look and tell**: look for a minute, cover it, tell all you remember, then up to three asks of the kinds the drill has
  reached (`ART_KINDS`: line, shape, color, kinds, value, time — a kind is open once the child's furthest card is at or past
  its word stage; Color Mixing cards open color). The kind being learned is always among them; the rest take turns by week.
- **No picture card yet** → an art word hunt: up to four of the child's drawn words to find in the room.
- **Then draw**: one thing to draw from an art word being learned (`ART_WORDS` rows carry it), else the picture's own, else a
  learned word's.
- Three notebooks: the Pre-K / K one (`artJuPage`; no writing lines, every picture named, no grown-up page), Lucy's
  (`artLuPage` + a Companion page) and the library notebooks, every grade (`artLbPage` + a Parent guide page + a guide line).
  Five hook-up lines, each names `artw`. In the Pre-K / K book the page goes just before First science, so Animal study stays last.
- Writes nothing. A picture needs the internet when the notebook is opened or printed.

## NB_ART78

(New block, 2026-12-28, the last thing inside NB_ARTPATH.) The weekly Art page follows the Art Path's 7th–8th grade stages
(index.html ART78; Adrienne 2026-12-28, piece 17 of the 7th–8th build list). Test `test_art78.js`; fixture
`test_fixtures/art78_out.js` (`nb`). No hook-up line outside the block: it wraps `artAskText`, `artWeek`, `artBody`, `artKey`
and `artGuide`, so all three notebooks that print the Art page take it.

- **ART78DATA** pushes the new words and pictures onto the path's own lists, so they join the page the way the old ones do.
- **One more ask** (kind "modern", pushed onto ART_KINDS): once the child's furthest card is at Stage 16 or past it, the asks
  under the picture can include "What style is it? What in the picture tells you so?" or, on even weeks for a child with the
  Mood card, "What mood does it give you? What in the picture makes that mood?".
- **🔎 Look it up** (`w.look`, class `art78-look`): for a child with a Stage 21 Artists card. Those artists are still under
  copyright, so no picture is printed; the child finds one in a library book or on a museum's website with a grown-up and
  writes its name and what they noticed first. An artist still being learned is named; a learned one is asked for by the
  card's own question (the name is on the grown-up's page only). Learned artists take turns by week. With the box on the page
  the asks drop to two. A child whose only Art Path card is a Stage 21 card gets the page too.
- The grown-up's page gains a "Look it up" row (says to look first: some modern art is not for every age) and two picture
  kinds, a photograph and abstract art.
- A child with no card from Stage 16 on gets every notebook byte for byte as before (the test holds it). Writes nothing.
- For the older-kid look: the new part to match is the `art78-look` box; the page keeps its name, Art.

## NB_PATTERN
🔁 What comes next? (Andrew 2026-12-18 "1 go yes" to patterns next, after the research answer; his pick 2026-12-20: "Daily box,
some days"). notebooks.js only, block right above `juPageDaily`.
- Who: a Pre-K / K look kid whose drill holds a "Color Mixing" card (the Colors Path, stage 3). That is the sign color names are
  behind them. Any other kid prints exactly as before.
- When: Tuesday and Thursday. On those two days the Shape & Color box is a pattern row instead: six pieces, then two dashed
  boxes to draw and color. The other days keep Shape & Color. The to-do chip reads "Finish pattern" on those days.
- What: Tuesday is always AB. Thursday turns through ABB, AAB, ABC by week. What changes turns too: the color, the shape, or
  both. Piece A is that day's own shape in that day's own color, so nothing new is introduced by the box.
- `patForDay(ctx, day, weekNum, pick, cur)` is pure and exported for tests; `patRowHtml` draws it; `juPageDaily` takes the
  result as its last argument. Writes no data, reads no new setting.
- Fit: measured 2026-12-20 in headless Chrome, default look, weeks 26–29: the pattern card is 88 px tall where Shape & Color is
  118 px; nothing runs past the row, column or page. Other looks not measured (the full fit sweep can't finish in the cloud).
- Fixture: test_fixtures/nb_pattern_out.js takes it out of notebooks.js (test_nb_countpic.js takes it out first, because its
  call-site text ends at `countPic)`).

## LIBREAD

(New block, 2026-12-22.) Andrew's "go on all" to the 12/21 readiness list for a new 1st–2nd grade family, item 3: "Give letter
teams, word families, blends and syllables their own notebook pages." Those units could be on and drilling and print nothing in
the 📚 1st–2nd notebook (the Reading play and Word work pages were Pre-K / K engine only). Test `test_libread.js`.
notebooks.js only — index.html is not touched, so there is no fixture.

- Where: the block sits right after NB_ANIMALSTUDY_END; three marked lines in `generateLibrary` (the week's parts, the pages
  before Date in coins / End of week, the CSS).
- `lbReadWeek(ctx, band, o)` runs only for band "1-2". It asks the Pre-K engine (`rpWeek`, `wwWeek`) for this week's picks, so
  the rule is the same: the cards being learned first, else the newest known. It then builds the engine's own page and cuts its
  parts out (`lbrSecs`), so RP_TRACEFIT has already run. Parts, in order: letter teams, word families, blends, syllables.
  Sight words are left out on purpose: this notebook prints them already (word of the day, My Words).
- `lbReadPages` puts two parts on a page (any two fit: swept 2026-12-22 in headless Chrome, all 50 teams, 59 families, 41 blends
  and 35 syllable cards, 354 pages, nothing cut). Page title and tablet name: Reading Play / Word Work, or "Reading and Word
  Work" when a page holds one of each. The margin of -4px gives the parts the Pre-K page's width (744 px), which is what
  RP_TRACEFIT's room rule was measured for.
- Under the parts, the 1st–2nd step: "Pick a word from this page. Write a sentence with it, then draw it." It takes the room
  that is left (never under 3 lines in the sweep). A part alone on its page keeps its own height and the box asks for two
  sentences with a bigger drawing box (`lbr-solo`).
- The parent guide gets one line naming what is on the pages. The family and blend words are spelled out there only, never on
  the child's page.
- No such cards, another band, or the engine blocks cut out → null, every notebook byte for byte. Writes no data, reads no
  new setting. 3rd grade and up are not covered yet. Burris / DeWalt need a notebooks.js sync.

## SPELLIT

(New block, 2026-12-23.) The paper side of the Word Families Path's spell-it side (index.html WFSPELL; Andrew's go 2026-12-23,
"go on all"). Test `test_spell_it.js`.

- **Where**: notebooks.js right after LIBREAD_END; two marked lines in `generateLibrary`, after the reading pages and before
  End of week. The 📚 1st–2nd band only.
- **When it prints**: the child has Spelling drill cards that are being learned (status introduction), or ones giving trouble,
  AND the My Words page is not already printing them (`mw.length` and `words.practice`). My Words needs sight words; a child with
  Word Families alone had no paper for spelling before this.
- **The page** ("Spell It", tablet name "Spell it"): up to six numbered rows of two blank lines (write it; cover it, then again)
  and a sentence box with room to draw (it takes the page's free room). It never prints the words: the app never supplies what a child must spell. The words are on the parent
  guide line (📝 "say these words one at a time").
- `spItWeek(ctx, band, myWords)` → `{words, again}` or null; `spItPage(o, sw)`; `spItGuide(sw)`. Reads `luWordsFromMastery(items,
  "spelling")`, the same reader as My Words. Writes nothing; nothing new is handed back to save.
- Not done: Pre-K/K engine notebooks and the built-in kids' notebooks (Lucy's prints the words through My Words).

## NB_MUSIC

(New block, 2026-12-24, notebooks.js right before `// NB_CLOCKPATH_START` (after NB_MONEYSENSE, which test_money_sense wants right under NB_COINPICS); five hook lines: generatePreK page + guide,
generateLucy page + Companion, generateLibrary page-and-guide.) Andrew 2026-12-24 (music at every grade, from the "Missing
subjects" list): the weekly **Music** page, from the child's own Music Path cards (index.html § MUSICPATH). Test
`test_music_path.js`; fixture `test_fixtures/music_path_out.js` (`nb`).

- `muWeek(ctx, wn)`: the child's "Music" cards (never a parked one); null with none, so every notebook prints as before.
  Candidate boxes, in page order: `inst` (an instrument card: circle how it is played, and its family once a "… family" card
  is there; draw it) · `rhythm` (`muRhythm`: two measures of 4 beats from the kinds of note and rest the child has) · `staff`
  (up to six of the child's staff places, treble or bass, not in order) · `comp` (a composer card + the piece from
  `MUS_COMP`) · `doIt` (a Pre-K–K sound-word card: `MU_DO` line to read aloud) · `words` (any other card). Up to three
  print, a kind with a card being learned first; if none of the three has room to draw, one that has joins as a fourth,
  and with no such box a plain "Draw yourself making music" box fills the page.
- `muRhythm`: two eighth notes always go together ("ee", one beat, one line to write on); a dotted quarter brings an eighth
  note; sixteenth notes and the whole / eighth rests are left to the drill. Seeded by the week, so a reprint is the same.
- The page prints asks only. Answers: a Grown-Up Guide page (Pre-K / K), a Companion page (Lucy), the guide line (library).
- One body (`muBody`) for all three notebooks; the colors come in as `--mu-dark/mid/light/pale`. `MU_EMOJI` must equal
  index.html `MUS_EMOJI` for the instruments it names (test). Ellis's and Lincoln's own notebooks do not print it yet.

## NB_MUSIC78

(New block, 2026-12-28, notebooks.js: the last thing inside NB_MUSIC, right before `// NB_MUSIC_END`; no hook line.) Adrienne
2026-12-28 (7th–8th grade notebooks, piece 18): the weekly **Music** page follows the Music Path's stages 11–17 (index.html §
MUSIC78). Test `test_music78.js`; fixture `test_fixtures/music78_out.js` (`nb`).

- `M78_COMP` (a person card → short name, one piece to find, kind of music) is joined into `MUS_COMP`, so the page's own
  picker takes turns through the new people. `M78_WORLD` (a world instrument → where from, how played), the two blues cards
  (`M78_BARS`, `M78_VERSE`) and `M78_WORDS` (every other new card) together are exactly the 135 cards; the test holds them equal.
- `muWeek`, `muBody` and `muKey` are wrapped. `m78Week(w0, ctx, wn)`: no card of stages 11–17 → `w0` itself, so a younger
  child's page is byte for byte as before. Otherwise `w.m78`, and:
  `comp.notes` (the kind) when the piece is one of the new people's → the box is **Listen and take notes** (three asks with
  writing lines; the middle ask fits the kind) in place of circle-and-draw; `w.blues` { bars, verse } → **The blues** (twelve
  empty bars for I, IV, V; three lines for a verse of the child's own); `w.world` (up to three) → **Instruments of the world**
  (where from, circle how played, find it on a map). The world instruments and the two blues cards are kept out of "My music
  words". A blues or world box comes when one of its cards is being learned (or was missed: MISSBACK marks it so), when the
  page has fewer than three boxes, or one week in three; three boxes at most, plus one with room to write when none has it.
- `muBody` puts the new boxes in front of "My music words" and drops the page's spare drawing box when a new box has room
  to write. `muKey` adds the chord order, the verse rule and each instrument's place and way of playing for the grown-up.
- New parts for the older-kid look to match: the Listen and take notes box, The blues box (bar grid + verse lines), the
  Instruments of the world box. Classes `m78-listen`, `m78-blues`, `m78-world`; colors are the page's own `--mu-*` names.
- Not in Ellis's or Lincoln's own notebooks (the Music page never was).

## NB_SPELL34

(New block, 2026-12-24.) The paper side of the Spelling Path (index.html SPELLPATH; Andrew 2026-12-24, the 3rd–4th grade build
list, piece 7: "Spell it and Word play pages opened to 3rd–4th"). Test `test_spell_path.js`; fixture
`test_fixtures/spell_path_out.js` (`nb`).

- **Where**: notebooks.js right after WORDPLAY_END; three marked lines in `generateLibrary` that name `s34` (two after the
  SPELLIT lines, one after WORDPLAY's parent line). The 📚 3rd–4th band only. SPELLIT and WORDPLAY themselves are untouched
  (their 1st–2nd gates stay).
- **When it prints**: the child has Spelling drill cards being learned (status introduction) or giving trouble; eight words at
  most, learning first. Any Spelling card counts (a Word Families word, Mom's own word), not only the path's.
- **Spell it**: SPELLIT's own `spItPage`, blank numbered lines, never the words; the words are on the parent guide line (🐝).
- **Word Play** (its own body, `sp34Body`, in WORDPLAY's box styles): 🗂 Sort it by the path's group when two groups each have
  two or more of the week's words, else 🔡 ABC order (three or more words); 🧩 Take it apart for up to four built words
  (`splParts`), blanks for the smaller word, the part and what changed; 🔍 Look closely for up to two words that just have to
  be known (missed ones first); ✏️ Build a sentence (WP_SENT, turning by week). A parent page, "Word Play — what to look for",
  gives each answer; `SP34_HINT` names the part to watch for a group.
- The **SPELLWORDS** lines are the same text as in index.html (the test compares them).
- `sp34Week(ctx, band, wn)` → `{words, again, apart, look, sort, sent}` or null; `sp34Pages`, `sp34Guide`, `sp34Answers`.
  Writes nothing; nothing handed back to save.
- Not done: no Mom switch of its own (both pages are tagged "week" like the other path pages); the built-in kids' notebooks;
  5th grade and up.

## NB_SPELL56

(New block, 2026-12-25.) The paper side of SPELL56 (index.html; Adrienne 2026-12-25, the 5th–6th grade build, piece 8). Right
after `// NB_SPELL34_END`. Test `test_spell56.js`; fixture `test_fixtures/spell56_out.js` (`nb`).

- Holds **SPELLWORDS56** (the same text as index.html) and teaches NB_SPELL34's page the new stages: `SP34_CHANGE` gets the
  kinds add2 / e2 / dbl2 / y2, `SP34_HINT` gets the new groups, `sp34Body` says "made of two parts" when a marked word is
  taken apart, `sp34KeyList` adds the family word for a Stage 13 word. A week with none of the new words prints as before.
- **📚 5th–6th notebook**: `sp56Week(ctx, band, wn)` = NB_SPELL34's week for band "5-6"; three lines in generateLibrary that
  name `s56` (pages tagged "week" as **Spell it** and **Word play**, the same names the 3rd–4th pages use; answers page at
  the back). Prints only when Spelling cards are being learned or missed.
- **Built-in 6th grade notebook**: `sp56LnWeek(ctx, wn, T)` → `{ pages, answers }` in the notebook's own colours; two lines
  naming `sp56ln`. Only in a week when the book's own Spelling page (SPELLPAGE, `ctx.spelling`) has nothing to print, so a
  child on a spelling book sees no change. The answers page (words to say + Word Play key) rides after the Companion's pages.
- The child's Spell it page never shows a word. Not done: the other built-in notebooks; a Word Play box for contractions.

## NB_SPELL78

(New block, 2026-12-28.) The paper side of SPELL78 (index.html; Adrienne 2026-12-28, the 7th–8th grade build, piece 7). Right
after `// NB_SPELL56_END`. Test `test_spell78.js`; fixture `test_fixtures/spell78_out.js` (`nb`).

- Holds **SPELLWORDS78** (the same text as index.html) and teaches NB_SPELL34's page the new stages: `SP34_HINT` gets the
  new groups (`SP78_HINT`), and `sp34KeyList` is wrapped so a 🔍 Look closely line ends with the word a Stage 19 word comes
  from (`SPL78_FROM`), the family word that lets its vowel be heard (`SPL78_KIN`), or the word a Stage 23 word gets mixed
  up with (`SPL78_PAIR`). Those helper words are only ever on the grown-up's page.
- `sp78Week(ctx, band, wn)` opens NB_SPELL34's Spell it + Word Play to band "7-8" (three whole lines in generateLibrary
  that name `s78`, after the `s56` ones). **No new page and no new part on a page**, so there is nothing new for the
  older-kid look to match: the two pages are the ones the 3rd–4th and 5th–6th notebooks already print.
- No Spelling card being learned or missed, or another band: every notebook byte for byte. A younger child who reaches
  Stage 17 gets the same help on their own band's pages.

## NB_SCIPK

(New block, 2026-12-23, notebooks.js right after SPELLIT_END (test_libread and test_spell_it pin the spots before it); two hook lines in generatePreK.) Andrew 2026-12-23:
"and coordinating notebook pages go" (a Pre-K and Kindergarten level for the new units). The weekly **First Science** page
of the Pre-K / K notebook, from the child's own Pre-K–K Science Starters cards (index.html § SCIPREK). Test
`test_science_prek.js`; fixture `test_fixtures/science_prek_out.js` (`nb`).

- `sckWeek(ctx, days, wn)`: Science cards whose name is in `SCK` and that are not parked. Learning ones first, then learned
  ones taking turns by week. Four cards, or three when the Weather watch strip prints. None = null = no page, every notebook
  byte for byte.
- `SCK[name] = [picture, read-aloud line, thing to do, six pictures to circle?]`. Every card gets a box to draw in; a card
  with pictures gets the row first, then "Draw one more." The page never prints a card's fact or the word the drill's Ask
  leaves off (held by the test), so it does not answer the drill.
- Weather watch strip: two or more "Weather today" cards (sunny, rainy, cloudy, windy, snowy, stormy) → one box per school day
  of the week with only those kinds of weather to circle.
- The page sits just before Animal study (test_nb_animalstudy wants that page last). Pre-K / K engine only; no grown-up page
  (the asks are printed for the grown-up to read). Adding a card to the unit's Pre-K–K stages means adding its `SCK` row.

## NB_HSPATH
⛑️ The weekly "My healthy habits" page (Andrew 2026-12-24), from the child's own Health and Safety cards (index.html HSPATH).
notebooks.js, right after NB_SCIPK_END, plus six hook-up lines that each name `hspw` (two each: Pre-K / K engine, Lucy's, the
library's). Test: test_hs_path.js.
- `hspWeek(ctx, wn, young)`: null with no card of the path itself (a parked card, a card that is not a question, or only
  parent's-choice cards = no page). Otherwise the chart rows (`HSP_NB_HABITS`: a row prints only when one of the child's cards
  matches it, or the Science Starters card named in its last field; up to 6, 5 in the Pre-K / K notebook; being learned first,
  the rest by week), two questions (three when there is no chart), or up to three picture cards in the Pre-K / K notebook.
- The child's page never prints a card's back. The grown-up's page prints it from the item's `answer`.
- `HSP_NB_SIDE` = the cards of Stages 7–9. They are never on the child's page; the ones being learned go to the grown-up's page
  under "Talk it over". Keep the list equal to index.html (the test fails otherwise).
- The page is tagged "My healthy habits" as a weekly page, so it gets a row in 📄 Extra pages ▸ days by itself.


## NB_HS56
⛑️ The My healthy habits page follows the health unit's 5th–6th stages (Adrienne 2026-12-25; index.html HS56). notebooks.js,
right after NB_HSPATH_END, plus two lines in the 6th-grade notebook (each names `hs56ln`). Test: test_hs56.js.
- `HS56_NB` = the card names by stage (held equal to HS56_STAGES). Stage 15's names are pushed onto `HSP_NB_SIDE`, so they are
  never on the child's page and go to the grown-up's "Talk it over".
- Seven rows pushed onto `HSP_NB_HABITS` (cope, askhelp, think, label, active, post, screen). No card below Stage 10 matches
  one (the test checks), so a younger child's page is byte for byte what it was.
- `hspWeek` and `hspBody` are wrapped: a child (not the Pre-K / K notebook) holding a Stage 10–14 card gets `older:true`, and
  the last box becomes "My plan for this week" (class `hs56-plan`) in place of the goal-and-drawing box.
- The 📚 library notebooks needed no new line (NB_HSPATH's hook prints from any question card of the deck). The 6th-grade
  notebook: `hs56ThemePage(wn, w, LN_UNIT, answers)`, tagged "week" / "My healthy habits" (pages-a-day gives it a turn), last
  of the weekly pages; its answers follow the Companion. The 4th-grade notebook does not take the page.


## NB_HS78
⛑️ The My healthy habits page follows the health unit's 7th–8th stages (Adrienne 2026-12-28; index.html HS78). notebooks.js,
right after NB_HS56_END; no hook-up line anywhere. Test: test_hs78.js.
- `HS78_NB` = the card names by stage (held equal to HS78_STAGES). The names of Stages 20 and 21 are pushed onto
  `HSP_NB_SIDE`, so they are never on the child's page and go to the grown-up's "Talk it over".
- Nine rows pushed onto `HSP_NB_HABITS` (named, selftalk, reach, bound, sleep8, meals, phoneout, feedbreak, checked). No
  card below Stage 16 matches one, and no Stage 16–19 card matches an older row.
- `hspWeek` and `hspBody` are wrapped once more: a child (not the Pre-K / K notebook) holding a Stage 16–19 card gets
  `teen:true` and `older:true`, so the plan box prints, and "How was my week?" (class `hs78-check`, four `hs78-rate` lines:
  Sleep, Mood, Friends, Screens, each 1 to 5) sits right above it.
- The 📚 library notebooks (lib78 too) and the 6th-grade notebook print the page from any card of the deck already.

## SHAPESANG

(New block, 2026-12-24.) The notebook half of index.html SHAPESANG (NOTES_app_blocks.md § SHAPESANG): the same `ANGDRAW` drawing
text, right after `juResetUnknownShapes`, and one wrapper around `juSvgShape` that answers only for the stage 6 names (quarter /
half / full turn, straight angle, protractor, "N degrees"). Every other name goes to the old function untouched, so every older
shape draws byte for byte as before. Test `test_shapes_ang.js`.

## NB_VOCAB56

- The weekly Word meanings page opens to the 5th–6th grade library notebook and the built-in 6th grade notebook (Adrienne
  2026-12-25, the 5th–6th build list, piece 7). notebooks.js block right after `NB_VOCAB34_END`.
- `v56Lib(band, …)` is `v34Week` for band "5-6"; the library hook-up line tries `v34Lib` then `v56Lib`. The page, its parts and
  its answers page are NB_VOCABPAGE's and NB_VOCAB34's, unchanged. Page tag: "Word meanings" (the same tag in every notebook).
- The built-in 6th grade notebook: `v56EnPage` / `v56EnAnswers` put the same body in that notebook's own shell (`enShell`) and
  colors; two lines in `generateLincoln` (the page after My timeline, the answers after the Companion's own pages). It prints
  as soon as the child has Vocabulary cards, hooked up to the unit or not.
- The new kinds of Word Skills question come from index.html `v56Ask` through `window.haVocab34.ask`; nothing here knows them.
- Not done: the Word building page in the built-in notebooks (it is drawn with the library's page shell); a 5th–6th look of
  its own for the page (it still ends with a drawing); the tablet copy.

## NB_VOCAB78

- The weekly Word meanings page opens to the 7th–8th grade library notebook (Adrienne 2026-12-28, the 7th–8th build list,
  piece 6). notebooks.js block right after `NB_VOCAB56_END`: `v78Lib(band, …)` is `v34Week` for band "7-8", and the library
  hook-up line tries `v34Lib`, `v56Lib`, then `v78Lib`. Same page, same tag ("Word meanings"), same answers page.
- The new Word Skills questions (a shared root, allusions, irony) come from index.html `v78Ask` through `window.haVocab34.ask`.
- Not done: an older-kid look for the page (it still ends with a drawing; the look is drawn elsewhere), the 🔁 practice-again
  list for band "7-8", the tablet copy.

## OLDERUNITS

(New block, 2026-12-24.) Andrew 2026-12-24, the 3rd–4th grade build list, piece 10: paper for units that had none past 2nd
grade. Right after SPELLIT_END (test_spell_it pins SPELLIT right after LIBREAD_END); one line in `generateLibrary` (after the reading pages). Test `test_older_units.js`; taken out by
`test_fixtures/shapes_ang_out.js` `nb()`. `ouLibPages(ctx, band, o)` → `[{ html, name, guide }]`, each page built only from
`ctx.masteryItems` (never parked cards), the cards being learned first:

- **🏛 Word Building** (`wbWeek`, `wbPage`; every library band; deck "Greek & Latin Roots"). Meanings and example words come
  from index.html `WR_DATA` by name (`wbIndex`: card name, other spellings, then the name without its hyphen, so the built-in
  decks' "pre" finds "pre-"). Boxes: match parts to meanings (never two parts with the same meaning, never straight across;
  with fewer than two known parts the child writes the meaning instead), Build a word (`wbSum`: an example word split at the
  part, the half that is another of the child's parts first, the longest spelling of the part, no y→i spellings), Find the part
  (the example words, one more of the child's own, a sentence). A card the list does not know gets "write two words with it".
- **📐 Lines and Angles** (`lnaWeek`, `lnaBox`; every library band; "Shapes" cards of stage 4 up; the page is named Shape Parts
  when all its boxes are stage 4). Ten kinds: sc sides/corners, eq equal parts, pr prisms, ln draw a line / segment / ray, pp line
  pairs, an angles, tr triangles, sy symmetry, tu turns, dg protractor. Up to three boxes: kinds being learned first (one kind
  alone gets both of its boxes), then the learned kinds in turn by week. Inside a kind only the names the child has; one name
  alone becomes "circle every RIGHT angle". pp, an and dg have a second "draw it" box. The protractor is SHAPESANG's.
- **✂️ Word Study** (`wstWeek`; bands 3-4 and up only, 1st–2nd keeps LIBREAD and My Words; "Syllables" + "Sight Words"). Up
  to four of the child's own syllable word cards printed whole (a kind card only names "This week: …"; its example words print
  only when the child has no word card yet), and up to five sight words: read, write, cover and write, ABC order, a sentence.
  The page is named Syllables or Sight Words when only one deck has cards.
- Answers are one line each in the parent guide. Measured 2026-12-24 in headless Chrome: 510 pages over 30 weeks and six card
  mixes, none past the page.
- Not done: these pages are not on the built-in 4th and 6th grade notebooks; no day picker (they print with the week's pages).

## NB_GEOVOL

🧊 The paper side of GEOVOL (Adrienne 2026-12-25, the 5th–6th readiness list, piece 5; her rule 2026-12-18: everything on paper
comes from a unit that is on and feeds the drill). One block right under OLDERUNITS_END, plus two marked lines in generateLincoln.

- **Measure and graphs page**: six new kinds pushed on the end of `MEA_KINDS` (`vol dec tri sur avg dot`), through wrappers of
  `meaNbKind` / `meaNbBox` / `meaWeek`, as NB_MEASUREUP does. `gvlScan` gates inside a kind by the cards the child holds: cubes
  only until the length × width × height cards arrive, metric only, no trapezoid, no median or mean, no histogram.
- **Lines and angles page**: six new kinds of box (`qf` four-sided shapes, `tk` kinds of triangle, `sm` symmetry, `srt` always /
  sometimes / never, `asm` missing angle, `sol` faces, edges and nets) through a wrapper of `lnaWeek`. A kind being learned goes
  first (two at most), one of the page's own boxes always keeps a place, three boxes at most. Sentences and solids are only the
  ones the child holds a card for. The page is never called Shape parts once one of these cards is held.
- Both pages already print in every library notebook (the 5th–6th one included), so they need no new line there and no new tag:
  the tags stay `Measure and graphs` and `Lines and angles`.
- **Lincoln's own notebook** (`gvlThemePages`): the same two pages in his notebook's colours when he holds such a card, and one
  grown-up page ("Measuring and shapes answers") in his Teaching Companion. With the cards he has today nothing prints and his
  notebook is byte for byte the same. Ellis's own notebook is not given the pages (not asked).
- `juSvgShape` is wrapped so the six new Shapes names draw in a Pre-K / K notebook instead of the NO DRAWING box.
- `GVLDRAW` is the same text as in index.html (the test compares). Answers go to the parent guide line, box by box.
- Left: no day picker; real paper and tablet not looked at (cloud browser pictures only).

## NB_CHANCEDATA

🎲 The paper side of CHANCEDATA (Adrienne 2026-12-28, the 7th–8th readiness list, piece 4; her rule 2026-12-18: everything on
paper comes from a unit that is on and feeds the drill). One block right under FIRSTFILL_END; no line outside it.

- **Measure and graphs page**: eight new kinds pushed on the end of `MEA_KINDS` (`chw bxp prb cmb smp grp sct twt`), through
  wrappers of `meaNbKind` / `meaNbBox` / `meaWeek`, as NB_GEOVOL does. So every notebook that prints the page gets them,
  Lincoln's own included (with its grown-up answers page).
- Each kind has several forms and `chdScan` allows only the ones the child's cards have reached: a chance as a fraction only
  after those cards, a box plot only after the box plot cards, the try-it-out tally only after the expected / experimental
  cards, the sums table only after the two-number-cube cards, a line of best fit only after its cards, percents in a two-way
  table only after the percent cards. This week's turn picks which form is page "a" and which is page "b".
- What paper does that the drill cannot: colour a spinner to a chance, draw a box plot from seven numbers, flip a coin 20
  times and tally it, finish a table of outcomes, plot a scatter plot from a table, fill in a two-way table.
- The page's own numbers and stories (`CHD_NB_*`) are never a drill card's.
- FIRSTFILL's table `FF_MEA` gets one row per new kind (a thin first-week page in the 1st–4th library notebooks).
- The drawings are index.html CHANCEDATA's (`CHDDRAW`), kept the same by `test_chance_data.js`.
- New parts for the older-kid look to match: the eight box kinds above (spinner, marble bag, box plot, two dot plots,
  scatter plot grid, two-way table, the tally and outcome tables).

## YOUNGPAGE

🧒 The 📚 1st–2nd grade notebook's pages fit a 6 to 7 year old (Andrew 2026-12-24: "okay yes lets do that", to "bigger type,
picture support tied to the task, double lines, shorter directions"; the family writes with Handwriting Without Tears).
notebooks.js only: one block right above NBREASON and one guarded line in `generate()` (`ygpBuild`, ahead of READWAIT's and
LIBUNITRULE's lines). Test: `test_young_page.js`; fixture `test_fixtures/young_page_out.js`.

- It works on the FINISHED child pages of a `lib: "1-2"` notebook (`ygpDoc`), so a unit page added later is covered without
  being named here. The grown-up's pages, every other notebook, and `ctx.ageFit === false` are byte for byte as before.
- Bigger type: every `font-size:Npx` under 18 is raised by `ygpPx` (inline styles and the pages' style rules). The sizes in
  `YGP_STAY` (a page's header and footer, exactly as `slHead` / `slFoot` / the looks write them) stay — change those strings
  there and add them here, or the header grows. The daily page pays for its bigger words with a little less padding
  (`ygpPage`), so it is no taller than before; the test measures that in Chrome.
- Directions: `ygpSay` drops "From my … drill — " and swaps the long ones in `YGP_SAY` (old words → short words). A new page
  with a long direction: add a pair. Keep a sentence to 8 words or fewer (the test counts).
- Labels: the small all-capital `lbLabel` becomes plain bold words. Labels drawn by a class (Reading Play's "NEW TEAM · IT
  SAYS") are only made bigger, not un-capitalised.
- Pictures: `adsBody` is wrapped while a 1st–2nd notebook is built (`YGP_ON`): the child's own cards print three across with
  tens sticks and ones for each number (both numbers to add, the first to take away from); the new ones stay bare. Same
  problems, same order, so the parent guide's answers still read left to right. The 1st-grade notebook of the family's own
  child is not changed.
- Double lines (`ygpLines`): an empty box with a rule under it and 28px or more of height gets a mid line above a base line
  of at least 2.5px. Two sizes (her answer 2026-12-24: "wide"): 1st grade or no grade known = wide, 30px (5/16 inch) apart in
  a box 56px tall; 2nd grade = regular, 18px (3/16 inch) in the box the page had. `ctx.writeLines` ("wide" / "regular") wins
  over the grade — nothing in the app sends it yet; it is there for a per-child pick (her answer: "allow it to be changed per
  child"). A wide line is 20px+ taller, so a page goes wide only when its lines' extra height is `YGP_ROOM` (170px) or less;
  a page crowded with lines (Word Play's sorting week) keeps regular lines. The daily page always goes wide and pays for it:
  "Read it to a grown-up" moves under the sight word, a no-jobs day gets two lines not three, and "Something I learned"
  falls back to regular in a box too short for wide (a container rule beside LIBPAGEFIT's). My Words: three 17px rows a word
  become two double lines (one a word on a wide page with over twelve words). A short blank for a number stays single.
- No colour is put behind a page's boxes for a look (her answer 2026-12-24: "drop"; the first build had it).
- Tests that check a 1st–2nd library page as its builder wrote it (a size, a direction's words, a line) take the fixture out
  first, as they do for LIBUNITRULE and READWAIT.

## NB_FRACTB
🍕 The Fractions and decimals page prints from a child's first Stage 3 cards (Adrienne 2026-12-26; the walk as a new 3rd–4th
grade family, trip-up 15). notebooks.js, right after NB_FRAC56. Test: `test_frac_tb.js`. Fixture: `test_fixtures/frac_tb_out.js`.
- The first four cards of Stage 3 (what the top and bottom number of a fraction tell, and what they are called) had no kind,
  so a child who held only those had no page. They are the kind `tb`, pushed on the END of `FRN_KINDS` (every other kind
  keeps its place, so its week's numbers do not move). `frnKind` and `frnBox` are wrapped; nothing in NB_FRACPATH is edited.
- Two boxes: "a" = a picture with its fraction beside it, ring the number for the equal parts in the whole and underline the
  number for the colored parts; "b" = a written fraction, write the equal parts and how many are counted. The child's page
  never says top, bottom, numerator or denominator (that is what the cards ask). Halves, thirds, fourths, sixths, eighths.
- A child with none of the four cards prints byte for byte as before. A child who has them as learned cards gets the kind in
  the usual turn of learned kinds, three boxes at most.
- A test that checks the page for a child holding every Stage 3 card as its builder wrote it takes the fixture out first.

## MPGRADE
🎲 The Math play page of a 3rd grade and older library notebook follows the grade as well as the stage (Adrienne 2026-12-26;
the same walk, trip-up 14). notebooks.js, right after LOOK34. Test: `test_mp_grade.js`. Fixture:
`test_fixtures/mp_grade_out.js`.
- Wraps `nbLibGen` (to know the band being built) and `lbMpWeek`. Bands 3-4, 5-6, 7-8, and only for a child whose level is
  7 or higher: the week is drawn with `MP_KINDS` narrowed to the kinds that are not "young" (put back in a `finally`).
- Young = a kind whose `stages[0]` is below 6 and that is not `own` (the Numbers to 1,000 pack's kinds stay), plus `draw`
  and `hop`. A new kind for little children needs nothing; a new stage 6 picture ask joins `MPG_PICTURE`.
- A child on stage 6 or lower keeps every ask. A week that cannot be filled without the young asks prints as it did.
- Pre-K / K notebooks call `mpWeek` themselves and the 1st–2nd band is not listed: byte for byte as before.
- 5th–6th and 7th–8th bands, level 8 or higher (2026-12-26, then 2026-12-27): `MPG_OLDER` = `family`, `array`, `share`, `skip` are left
  out too, so a new 5th grader's week is all stage 8's own asks (no "Count by 5s"). The Numbers to 1,000 pack's `own` kinds stay
  when Mom has put the pack on. Falls back to the 3rd–4th rule, then to the week as it was.
- 3-4 band, `ctx.grade` 4th, level 7 or higher (2026-12-27): `family` (the + − fact family) is left out; a 3rd grader keeps it.
  Same fall back.

## BBMAZEMARK
🧭 A 📚 library maze's start and end marks are drawn shapes inside the first and last squares (Adrienne 2026-12-26: the marks
printed under the maze). notebooks.js, inside NBLIB_BB (`// BBMAZEMARK_START`). Test: `test_maze_marks.js`.
- `bbMazeMark(kind, cx, cy, r)` draws the triangle ("start") or the five-point star ("end") as a `<polygon>`; `bbMaze` puts one
  in each square and `bbMazeKey` shows the same two shapes in the line under the maze. No text, no emoji in the drawing.
- `EMJDRAWSAFE` (right in front of `emojiToImages`, one hook line in it): a text node whose parent is not HTML (an `<svg>`
  drawing, a math formula) is left alone. An `<img>` inside an `<svg>` is moved out when the page is read again and takes the
  rest of the drawing with it; that was the fault. Page text in a `foreignObject` box is still swapped.
- A new drawing: draw a mark as a shape. An emoji in a drawing's `<text>` now stays put, but it also stays an emoji in print.
- The real-page part of the test needs Playwright; without it that part is skipped and the stand-in page check still runs.

## LNSELFCHECK
☑ The 6th-grade notebook's Skill self-check lists every subject of the day (Adrienne, 2026-12-28: "it's kind of pointless that it
doesn't have … all his subjects on the bottom at the subject thing. So either we take it out or we find a way to fit everything in").

- One block right before `generateLincoln`. It wraps `lnDailyPage` and `lnEndOfWeekPage`; the templates are unchanged.
- Before: `lnSkillSubjects` counted only cards with a paper picture and kept the week's six most common, the same on every day.
- Daily page: the names in "Today's subjects", same order, in three short columns across the page. The close's three cards (how
  school felt, look back on today, grateful) stand side by side above it. Spare room turns into lines to write on.
- End of week page: every subject of the week once.
- Row height goes 30, 26, 22, 18, 15px as the day fills, and 4px less on a day with the pages-to-do strip.
- LOOKBACK still finds the grateful lines (their markup is unchanged).
- Seen in a real browser: up to 20 subjects, and 16 with the strip and the look back box over 36 weeks. Nothing cut.
- The ready-made notebooks' End of week check still stops at 6 (1st–2nd) or 8 subjects (`lbWkSkills`); not changed here.
- Tests: `test_ln_selfcheck.js`. Older tests take it out with `test_fixtures/ln_selfcheck_out.js`.

## FIRSTFILL
✍️ A first-week unit page is worth a child's time (Adrienne 2026-12-26: "5th to 6th what do we need to do to get it higher",
"lets get new families higher"; row 9 of the walk as a brand-new 5th–6th family). notebooks.js, right after NB_GEOVOL. Test:
`test_first_fill.js`. Fixture: `test_fixtures/first_fill_out.js`.
- A child who has just started holds two cards in a unit, so Upper grammar was two sentences, Lines and angles one cube and
  Art a blank drawing box. The block adds more to do WITH THE SAME CARDS, never a new card and never an answer.
- 📚 library notebooks of the 5th–6th and 7th–8th bands only (`FF_BANDS`; `generateLibrary` is wrapped to know the band).
  Every built-in notebook and the 1st–4th grade library notebooks print byte for byte as before.
- Upper grammar (`lauLbPage`, `lauLbGuide` wrapped): "Now you" = one line for each kind of job on the page (`FF_LAU_OWN`,
  a row for every kind in `LAU_KINDS`; the test fails when a new kind has none), then a book hunt, by the room the jobs
  leave (the page's own count: 16 of 30 left for one line, 21 for two, 24 for the hunt). "Put it to work" is always in the
  page and the browser hides it when under `FF_LAU_HIDE` px are left (a container query on the page itself), because the
  page's own count is far too careful to tell how much sheet is really free.
- Lines and angles (`lnaPage`, `lnaGuide` wrapped): a page with one or two boxes gets "Find it around you" and "Draw it
  yourself", one row of `FF_LNA` for each kind of box on the page (a row for every kind in `LNA_KINDS` and `GVL_LNA`).
  Three boxes: untouched.
- Art (`artLbPage`, `artGuide` wrapped): only when there is no picture card and no word with a drawing to hunt for (the
  stage 12 and later words). The child picks a real picture and writes what each art word means and how it shows there.
- A filled page has a box that stretches, so PAGETURNS part 4 no longer counts it as nearly empty: it is a sheet of its own.
- 2026-12-28: with the binder hole margin on, Pages a day still does nothing. The fix (the quiet build without the margin) was in for an hour and taken back out: on a full week there is no open place, so the same pages would wait every week and never print. Give each waiting page a turn first.
- A new weekly page that is thin in week one joins by wrapping its library page function here the same way.
- PART 2 (Adrienne 2026-12-27: "lets get the number up by doing those fixes in notebooks"), at the end of the same block,
  for the 1st–2nd and 3rd–4th bands only (`FF_LOW`). Test: `test_first_fill_low.js`. Fixture:
  `test_fixtures/first_fill_low_out.js` (cuts part 2 only; `first_fill_out.js` still cuts the whole block).
  - Grammar (`lanLbPage`, `lanLbGuide` wrapped): as Upper grammar, with `FF_LAN_OWN` (a row for every kind in `LAN_KINDS`)
    and the Grammar page's own room count (14 left for one line, 19 for two, 20 for the hunt).
  - The pages made of boxes (`lnaPage`, `frnLbPage`, `meaLbPage`, `gmLbPage` with one or two boxes; `clkLbPage` with one or
    two rows of clocks; `wstPage` with one box) go through `ffWrap`: after the page's own boxes comes one slot (`ffMore`)
    with Find it around you, Draw it yourself and Tell about it. The rows are per KIND of box: `FF_FRN`, `FF_MEA`, `FF_GM`,
    `FF_LNA` (part 1's), `FF_CLK`, `FF_WST`, and `FF_YOUNG` = the 1st–2nd band's shorter line for a kind. A kind with no row
    adds nothing, and the test fails when a kind of those pages has no row.
  - The slot takes the room the page's own boxes leave, and container queries on the page hide Tell about it, then Draw
    it, then Find it when the real page is short of room, so no estimate of heights is needed and nothing can run off.
  - A new kind of box on one of those pages: add its row to the page's table. A new weekly page of boxes: one `ffWrap`.

## NB_LAU78

(New block, 2026-12-28; Adrienne's go that day for the 7th–8th grade build, piece 5, Grammar.) The Upper grammar page
(NB_LAUPPER) reads the cards of Language Arts: Upper Steps stages 12–17 (index.html LAU78). The block sits right after
FIRSTFILL_END because it adds to FIRSTFILL's `FF_LAU_OWN`; it is guarded by `typeof LAU_KINDS`, so a tree with NB_LAUPPER or
FIRSTFILL taken out still loads. Test `test_la_upper78.js`; fixture `test_fixtures/la_upper78_out.js` (`nb`).

- It pushes 15 kinds onto `LAU_KINDS` (kind3, phcl, phjob, cljob, advcl, four, join3, mood, moodshift, voiceshift, fixshift,
  elli, ellipause, ellicut, coordadj), 16 words onto `LAU_WORDS`, and a ✍️ Now you line for each new kind. No new shape of job, no new
  page, no new tag: the page is still "Upper grammar" in every notebook that prints it (library, every band; the 6th-grade
  notebook with its answers page).
- It wraps `lauWeek` for one case only: a child who has LEARNED a card of the new kinds. The learned cards' turn starts 5
  cards further each week, which in a 36-week year reaches only about the 260th card, and the deck now has 362; the wrap hands
  the learned practice cards over turned by 37 more a week so the turn goes round the whole list. Cards being learned, and
  every child with only cards of stages 1–11, print byte for byte as before (the test pins it for eight notebooks).
- Measured in Chromium 2026-12-28 with the real fonts: 948 pages (stages 12–17, weeks 1–36, learning and learned, each new
  kind alone; library 7th–8th and the 6th-grade notebook), no box off the sheet and nothing past the right edge.

## LOOKBACK
🔁 The daily "Look back" box (Adrienne 2026-12-27: "more of a spiral type review ... where that means things are still coming in fresh for kids as well?"; "Build this mix"). Block `LOOKBACK` in notebooks.js, right under MISSBACK. It wraps the four daily page builders, the parent guide pages and `generate`.
- How many a day: 2 in 1st to 2nd, 3 in 3rd to 4th, 4 from 5th up. Pre-K, K and Short practice: none.
- Which: missed first (MISSBACK's `mbScore`), then recent (tier weekly or sooner) and older. Different subjects on a day, no card twice in a week. `lbkAsk` turns a card into a printed question, or null when it needs its picture or has no written back.
- It takes the place of two grateful lines (and yesterday's word on the 6th grade page, some writing lines on a library page). No page is added. Lincoln: two long answers a day at most, because his full day is the tightest page.
- Answers: the guide only. No cards, `ctx.lookBack === false`, Short practice: byte for byte as before.
- Tests: `test_look_back.js`; `test_fixtures/look_back_out.js` takes this and NBPAPER out for older tests.

## NBPAPER
📄 "Look back" on the 🎛 Customize card (index.html, block `NBPAPER`): From the drills · No drills · Off. For her "if someone's not using drills, there needs to be a button that will then send a few review".
- No drills: each notebook week takes the next 3 cards a deck (the child's cards, then the card bank), and they are up again 1, 3, 7 and 15 notebook weeks later. The builder is handed a copy; `mastery/<kid>` is never written by it. A stage whose cards have all had their week goes to `saAfterDrill`, so Mom's own switch and the ready rule hold.
- Saved: `notebookSettings/<kid>/lookBack` = "paper" | "off", and `notebookSettings/<kid>/paper` = {weeks, seen, hard}, one targeted update the first time a week is printed, saved as a PDF or sent. A reprint writes nothing.
- "What was hard?": one tap on a subject; that week's cards of it come back for three notebooks.
- The guide gets one page, "New cards this week", because no drill shows them.
- Test: `test_nb_paper.js`.

## MISSBACK

🔁 A card the child missed comes back on every notebook page tied to a drill deck (Adrienne, 2026-12-27: "for the ones that don't
have where missed cards come back, we need to probably add that correct, especially because they're linked to drills, and that
should always be something that happens").

- One block at the end of notebooks.js. It wraps each page's own picker and hands it the same cards with this week's missed ones
  first, so the pages' code is unchanged. Three spelling lines call `mbSpell` in place.
- Missed = the notebook's one rule (NBMISSRULE + drop_count). It clears after three right drill days.
- Same page length: a missed card takes a new card's place, up to half a box. The rest wait in a line that moves weekly (`mbTurn`).
- A unit's own page keeps its number of cards too.
- Not touched: Iowa, CogAT, language and word-of-the-day boxes and the ladders. They read question banks.
- Can't come back on paper yet: decks with no page in a child's notebook, and cards that need their picture.
- Tests: `test_miss_back.js`. Older tests take it out with `test_fixtures/miss_back_out.js`.

## READSTEP
**Small steps inside a grade for the reading passages** (Adrienne 2026-12-27: "is there a way to help move up that number slowly?"; "if it
is in an app, it's always ask … if they're having a printed notebook, there needs to be a plan for that"; "Write the rest").
1st, 4th and 6th grade each have 72 passages in three steps of 24 (`st` in `ladders/read_and_answer.json`; the old ones keep their old place
in `o0`). 2nd, 3rd, 5th and 7th–8th have no steps and print exactly as before.
- **notebooks.js READSTEP** picks the passages. A step is a level's whole list to the ladder engine, so it starts again at its end
  (LADSTAY). A week prints the same when built again, whatever step the child is on now. A place saved before the steps finishes its week on
  the passages it had, then starts step 1.
- **On the page:** "Read this one to Mom or Dad … Easy / Just right / Hard" to circle (paper), "Go read this one to Mom or Dad" (tablet copy).
  On a write-first day the strip is on the back.
- **index.html READSTEP** decides the step. Easy two times, Easy with every answer right, or 8 Just right → asks Mom to move up. Two Hard →
  asks Mom, more here or back one step. Reading alone on the tablet, two passages in a row with half or fewer right → the app gives the
  easier step itself, same grade only, and tells Mom. A new grade is always Mom's.
- **The line** (Mom's 🔴 Now and Dad's page): easier ones were given · ready but nobody has listened · nobody has listened in two weeks. One tap
  on a word and it goes.
- **Paper:** the Notebook tab asks "How did reading go?" once a printed week, before the next one. After a move, weeks already printed ahead can
  have just their reading pages printed again.
- **Saved** on the child's own reading row, `notebookSettings/<kid>/ladders/reading`: `at`, `pos`, `log`, `hs`, `hold`, `drop`, `rw`, `ahead`,
  `since`, `bt`. One update at a time, never in dry run. A grown-up's tap is trusted: on the tablet a child could tap the word too, but a tap
  only ever leads to a question for Mom.
- To give another grade steps: 72 passages with `st`, `steps: 3` on its level, and the grade in `RS_STEPS`. `test_read_steps.js` holds the two together.

## NBTRAIL and NBDESIGN

(New blocks, 2026-12-28.) Adrienne: "Why do the ready-made notebooks look nothing as good as like my kids' notebooks?"; "I would like it
to feel like each notebook is custom made for a child and made special"; styles first ("Those names work"); "having 3 options was better
than the 2 options"; the examples should match what was picked. Tests `test_nb_trail.js`, `test_nb_design.js`, `test_nb_ink.js`; take-out fixture
`test_fixtures/nb_trail_out.js` (`.nb` for notebooks.js, `.out` for index.html on the control chain).

- **notebooks.js NBTRAIL** (after LOOKBACK, plus one line in the module's return): a ready-made notebook (📚 1st to 8th, the Pre-K / K looks) wears
  a page design when `ctx.nbDesign = { design, fav, color, full, buddy, look }` asks for it. No `nbDesign`, a design or favorite it does not have, or a
  child's own notebook = byte for byte as before. It takes the finished daily page apart into its boxes and lays them out again: nothing is
  dropped, and a day that needs more room takes the front and back of one sheet.
- **Designs** (`TRL_SKIN` and Trail itself): trail, storybook, scrapbook, board, comic, journal, newspaper. All lay out the same boxes, so a new one is
  only its background, its top and its CSS. `TRL_SHELF` says which three go with each style.
- **Three looks** by grade (`trlLooks`, `TRL_SHELVES`): little (Pre-K to 2nd), big (3rd to 6th), teen (7th up, designs of its own in `TRL_TEEN`). A child near a
  line can take the next one. The look never changes the level of the work.
- **Every other page** (`trlDressAll`, dress.css in `trlDressCss`): the week, calendar, reading, practice, brain break, unit pages get the design's paper, title
  strip and picture by themselves, words untouched; `trlLone` does it for one unit page printed alone. The week opens with a title page (`trlCover`).
- **Light to print** (Adrienne 2026-12-28: "it would be really dark for a printer to print, I would think"): `d.lt` is on unless Mom turned on 🎨 Deep color
  (`full: true`, offered only where `trlDeep` says it changes something). No dark fill as wide as the page. `test_nb_ink.js` measures every page in a browser:
  100 = a page solid in one ink; limits 30 for a title page, 26 for any other, 18 for a week. Run it with a browser after any change to a sheet, strip or cover.
- **Room to work** (`trlFill`): a weekly page that leaves space at its end gets squared or ruled room and one "If you have time" ask, in `.trm`; it hides itself
  when under 130px is left, and a page that already grows a box, or has first fill's `ff-slot`, is left alone.
- **Favorites** (`TRL_FAVS`, 16): the picture (young) and the band (4th grade and up), the names of the stops for both ages, the words the story
  problems use. Everything is drawn here; no company's characters.
- **⏱ Short practice** pages wear the design too, with nothing added. **📎 Prong margin**: `trlProng` counts fronts and backs again.
- **🖨 The PDF** is made by html2canvas 1.4.1. It cannot draw repeating-linear-gradient, a spread box-shadow over a fill, web fonts inside an svg, or an
  svg whose own style moves it (margin, left, top). Look at a new design through the PDF, not only on the screen.
- **index.html NBDESIGN** (after PREKLEVEL_WIRE) and four hook lines (haNbContext, the Customize card's look line and its ticks, the Kids' Corner look
  card): five taps, Mom only. Saved at `notebookSettings/<kid>/notebookDesign`, one set or remove, never in dry run. While a design is on, the
  plain looks are put away; "Use a plain look" brings them back.
- **How a look is drawn** (`nbDesign.art`): Pre-K to 2nd "" cartoon, `soft` watercolor, `line` color it yourself; 3rd to 6th "" full color, `poster`,
  `line`; 7th and up "" clean, `travel`, `ink`, `doodle`. `TRL_ARTS` lists them, `trlArtOk` says which favorites have one. Travel and ink draw a
  place, doodle a pattern: `nbDesign.where`, names from `trlPlaceNames(art)`. A look never goes to another age; the rest of the pick stays.
- **Picture files** (`notebook-art/`): watercolor `<favorite>-band|cover|small.webp`, ink `ink-<place>-…`, doodle `doodle-<pattern>-…`. `trlArtFiles` names
  the ones a child's design needs; the app loads them as data addresses before a build (`nbDesArtReady`, inside `nbLadReadReady`), so the page,
  the print window and the PDF carry them. No picture to be had → the look's first way of drawing, and a plain note for Mom.
- **Ink**: a title page made to look like a printed poster (poster, travel) may go over the title limit; a day never may (`test_nb_ink.js looks`).
  `test_nb_ink.js words` finds words too pale to read.
- "Same as another kid…" does not copy the design: it was made for one child.

## ONEGRADE
**One grade for the whole app** (Adrienne 2026-12-27: "if the app already has the information once, they shouldn't need to do it again").
- A child on a notebook called "(4th …)" with no saved grade had none anywhere: the reading check and the starting-place checks began at the bottom, the
  reading and puzzle ladders had no level, and the Morning Notebook's minutes were a 1st grader's. `nbLevelGrade` now reads the notebook's own name
  last (`from: "name"`), after a grade Mom picked, the Family grade and the record's grade.
- `mldGrade`, `dcLevel` and `ckGradeOf` read only Settings ▸ Family, which the set-up questions never fill (they save `gradeOverride`). They now fall
  back to the notebook's grade (`haGradeKey`): minutes and reviews a day, how big a check-up is, and the level of a unit's day and activity page.
- Read only. Set up school fills the grade in and saves it like a picked one. Tests: `test_one_grade.js`; `test_fixtures/one_grade_out.js`.

## READCHECK
**The reading check: finds the level a child reads at, not the grade, and a child sees only a level name** (Adrienne 2026-12-28: "finding out
where a kid's level is, like doing an assessment, so that way it's not limited to just a grade … Let them read and then say, go a little
higher, go a little lower"; asked if a child should see just a level name, and only she the grade: "Just the level name").
- **Where:** Notebook tab ▸ Ladders ▸ Reading passages ▸ 🔎 Find the reading level (Mom mode). It took the place of 🖨 Print placement for reading.
- **The short way in:** `rkPageHTML`, one line right under Grade on the Customize card (it wraps `nbSetupRowHtml`), and `rkSvyHTML` under a 1st to 8th
  grader's grade in Set up school, where it can be skipped and starts from the grade just picked. The Ladders card keeps its own button.
- **How it goes:** starts one level below where the child is (Mom can change it). The child reads a short page out loud and answers 3 or 4
  questions; a grown-up taps how many words were hard. Easy goes up a level, Hard goes down, and a level is believed after two pages, one story
  and one facts. Never more than 6 pages. From a 1st-grade start, ten words come first; fewer than 7 read = no level yet.
- **From research:** 5 in 100 words or fewer is easy and more than 10 in 100 is too hard, with questions (informal reading inventories); two
  passages, not one (Burns 2015: one passage and another agree on a child's level only about 70 times in 100); three times a year (DIBELS,
  Acadience). **Our own picks:** starting one below, the 6-page stop, the ten words and the 7, which step a result lands on.
- **How sure:** in test_reading_check.js's pretend children it lands within one level 97 to 99 times in 100. No real child has been timed or
  checked against a paid test. So the last screen says it can be off by a level, and Mom can change it there.
- **Its pages** (`ladders/reading_check.json`, sources in LADDER_READING_SOURCES.md) are never the notebook's. Two forms; a second check uses the other.
- **Paper:** a stack of eight pages around the start (plus the ten words from 1st grade), each with a letter that says nothing about its level,
  and one page for the grown-up. The app says which letter is next.
- **Level names** (notebooks.js READCHECK, `RK_NAMES`): every reading page a child gets, printed or on the tablet, says "Falcon level" and no grade
  or step. The grown-up's answer page has the grade and the name. A child reading below the notebook's grade keeps that grade's print size (`gl`).
- **Saved** on `notebookSettings/<kid>/ladders/reading`: `chk` {ts,d,at,f,n,s,w}, `was` (the check before), `chkNow` (stopped part way), and the
  level itself (`lv`, `at`). All through `rsWrite`, only in Mom mode.
- **A new family's set-up:** it would fit after the notebooks are picked and before the first one is made, with "Skip, use the grade". Not built.
- 2nd, 3rd, 5th and 7th–8th have few notebook passages (31, 11, 11, 11), so a child who lands there meets them again sooner. The last screen says so.
- Tests: `test_reading_check.js`. Older tests take it out with `test_fixtures/reading_check_out.js` (through `read_steps_out.js`).

## NBOWNREADY — a child with their own notebook can move to the ready-made one (2026-12-28)

Adrienne: "I'm not set on my kids' notebooks staying the same. I'm good with switching them to these as well."

- Notebooks page, Customize card, Look row: "Try <name>'s notebook in the new pages". Picking a design there starts it from the NEXT week; this week's notebook is not touched.
- Saved as one field, `notebookSettings/<kid>/readyMade = {from, at, add}`: the first week, the day of the tap, and the ladders the move switched on. "Go back to <name>'s own notebook" removes it and switches those ladders off again; the own notebook is then byte for byte what it was.
- notebooks.js asks `window.haNbReady(kid, week)`. True: the ready-made notebook for the grade answers, the family's activity-book pictures print on the Brain Break pages, and paper dolls print last with an empty back. A Pre-K child keeps his own notebook and only wears the design.
- The word and language ladders go on after the last item the child's own list printed. The CogAT and number questions go on in the child's own list, with the ladder's own questions after it.
- Letter Team Play (the letter teams the child's phonics book has taught, ctx.loe) comes along, with its answers in the parent guide.
- Test: `node test_nb_own_ready.js`.

## NB_GEOM78

📐 The paper side of GEOM78 (Adrienne 2026-12-28, the 7th–8th readiness list, piece 3; her rule 2026-12-18: everything on paper
comes from a unit that is on and feeds the drill). One block right under FIRSTFILL_END; no line outside it.

- **Lines and angles page**: ten new kinds of box (`cir` parts of a circle, `mis` missing angles, `apr` angle pairs, `pic`
  circles and pi, `slc` slices of solids, `mov` flips / turns / slides, `sim` similar shapes, `ptl` parallel lines, `pyt` the
  Pythagorean theorem, `v3` cylinder / cone / sphere volume). They are pushed on the end of NB_GEOVOL's `GVL_LNA` and answered
  through wrappers of `gvlLnaKind` and `gvlLnaBox`, so NB_GEOVOL's picker (`gvlLnaBoxes`), the page's three-box rule, Lincoln's
  own pages (`gvlThemePages`) and the missed-card rule (MISSBACK reads `GVL_LNA` and `gvlLnaKind`) all see them with no other
  change. Page "a" of a kind is worked out from a picture; page "b" is done with the hands (trace a cup, slice a banana, measure
  a can). Inside a kind `gy8Box` asks only what the child's cards have reached (`has` = the kind's own prompts, lower-case).
- `gy8Rnd` is this block's own steady number (whole-number hashing); `ouRnd` gave the same pick for seeds a fixed step apart.
- **Formula card page** (📚 library notebooks, name "Formula card", tagged "week" so it takes turns under pages a day):
  `gy8Formulas` lists the formula cards held (`GY8_FORMULAS`: six from the Shape Families deck, three of Ellis's rule cards from
  Measurements). No formula card of stages 14–20 → no page. Three "which formula would you use?" questions a week; a Make your
  own box while four formulas or fewer are held. Answers go to the parent guide only. Not printed in Lincoln's own notebook yet.
- **Find it around you / Draw it yourself**: ten lines added to FIRSTFILL's `FF_LNA` (typeof-guarded).
- The nineteen drawings (`GY8DRAW_START` … `GY8DRAW_END`) are the same text as index.html's; `juSvgShape` is wrapped so any
  notebook asked to draw one of the names draws it.
- For the older-kid look (branch claude/trail): new parts are the ten kinds of box above and the Formula card page (class
  names `gy8-formula`, `gy8-ask`, `gy8-own`; everything else is the page's own `ou-box` / `ou-cell`).

## MATHFILL

✍️ A first-week math page is worth a 7th or 8th grader's time (Adrienne 2026-12-28: "Yes, fix those three", the second being
"fuller math pages in week one"; the 7th–8th new-family walk: the Before algebra and Ratios pages were mostly empty in week
one, two cards each). notebooks.js only, one block right after `NB_GEOM78_END`; index.html has no line of it.

- **Where it reaches**: the ⚖️ Ratios and percents and 🧩 Before algebra pages of the 📚 7th–8th library notebook only
  (`MF_BANDS`). Every other band, the four children's own notebooks (Lincoln's own copies of the two pages too) print byte
  for byte as before. To reach 5th–6th later, add `"5-6": 1` to `MF_BANDS` (the rows for every kind are already there) and
  update the "left alone" part of the test.
- **When**: only while the page has one or two boxes (a child with cards of one or two kinds). Three boxes: untouched.
- **What it adds** (never a new card or a new kind of question):
  - 🔁 *Once more, with new numbers*: a page with ONE box gets the same kind of box again from the page's own box maker
    (`mfAgain`, a seed made from the first box's answers, so the same week builds the same page). It never asks one of the
    first box's questions again: it takes the first try that repeats nothing, and with a small pool of numbers trades a
    repeated cell for the same-place cell of another try (checked: every kind, 40 weeks, 3,040 boxes, no repeat). Its answers go on the
    parent guide line ("Once more box: …"), never on the child's page.
  - ✍️ *Now you*: two cells, each a line and a dashed box to work in. One kind on the page: that kind's two lines (a problem
    of the child's own, then a real thing to find and work out). Two kinds: the first kind's own line and the second kind's
    find line. Rows: `MF_RPN` (19 kinds), `MF_BFN` (28 kinds), `kind: [own, find]`.
  - 📝 *Show how you know*: the hardest one on the page, each step in words, on lines that fill the sheet, and a check list.
- **Fit**: the added boxes sit in `.mf-slot`, a size container in the room the page's own boxes leave. One `@container` rule
  on the page leaves out Show how you know under `MF_SHOW_MIN` px of room and Now you under `MF_NOW_MIN`. Swept in a
  browser: every kind alone and in twos, 304 pages, none off the sheet.
- **Pages a day**: a filled page has a stretching box, so `ptFrame` does not count it as thin and it keeps its own sheet.
  For the made-up 7th and 8th graders the sheets, days and waiting list did not change.
- **A new kind of box on either page needs its row** in `MF_RPN` / `MF_BFN`, or `test_math_fill.js` (d) fails. A row is plain
  words with no `<`, `>`, `&` or double quote, under 175 letters, and asks only for what that kind's cards teach.
- **Hook-up**: wraps `rpnLbPage` / `rpnLbGuide` and `bfnLbPage` / `bfnLbGuide` (typeof-guarded); uses FIRSTFILL's `ffBand`,
  `ffBox`, `ffHead`, `ffLines`, `ffPut`, so with FIRSTFILL (or its part 2) cut out it does nothing.
- Test: `test_math_fill.js`. Fixture: `test_fixtures/math_fill_out.js` (cuts the block; a test whose baseline is those two
  pages as their builders wrote them takes it out first).
- Not seen on real paper or a real tablet. Class names for the older-kid look: `mf-again`, `mf-now`, `mf-cell`, `mf-ask`,
  `mf-show`, `mf-check`, `mf-slot`.

## MATHLEAD

📈 A math page shows in the first week of a stage (Adrienne 2026-12-28: "Yes, fix both"; the 8th grade Lines and functions
page "doesn't show until week two"). notebooks.js only, one block right after `MATHFILL_END`; index.html has no line of it.

- **Why there was no page**: `lfnKind` / `alnKind` give a kind only to a worked card. Every stage opens with three to six
  cards that ask about the idea in words, so a child who STARTS at a stage (every new 8th grader on Lines and functions
  stage 1; a child the placement check starts at Before algebra 12, 13, 14 or 16) held no card the page could read.
- **What it does**: `lfnWeek` and `bfnWeek` are wrapped (`mlWeek`). Only when the page's own builder returns nothing, and
  only in the 📚 7th–8th library notebook (`mfOn`), it tries once more with `mlLead` on, and then the kind readers also
  read the opening cards (`ML_LEAD`: deck → [kind, pattern]) as that stage's own first kind. A page that prints today
  never takes the second try, so it is built exactly as before. Her four children's notebooks and the other bands never
  take it either.
- **Lines and functions gets MATHFILL's fill**: `ML_LFN` (ten kinds, `[own, find]`) through `mfWrap`, so the page is a full
  sheet while it has one or two boxes.
- **A new stage on either unit** needs its opening cards in `ML_LEAD`, or `test_math_lead.js` (c) fails: it boots the real
  units from index.html and starts a made-up child at every stage with the first two cards. A new Lines and functions kind
  needs its `ML_LFN` row.
- The 5th–6th notebook's same gap (Before algebra stage 3, 6 or 9) is closed by LEAD56, below.
- Test: `test_math_lead.js`. Fixture: `test_fixtures/math_lead_out.js`; `math_fill_out.nb` and `lines_functions_out.nb`
  call it first.

## LEAD56

🧩 The Before algebra page shows in a 5th or 6th grader's first week of a stage (Adrienne 2026-12-28: "Yes, fix 5th and
6th", told it is "the same thing we fixed for 8th grade"). notebooks.js only, one block right after `MATHLEAD_END`;
index.html has no line of it.

- **Why there was no page**: `bfnKind` gives a kind only to a worked card. Stage 3 (Order of operations, where the start
  button puts every new 5th grader), Stage 6 (The coordinate grid) and Stage 9 (Equations and inequalities) open with five
  or six cards that ask about the idea in words, so a child who STARTS there held no card the page could read. The other
  stages of 1–10 open with a worked card and always printed.
- **What it does**: `bfnWeek` is wrapped once more. Only when the page's own builder returns nothing, and only in the 📚
  5th–6th library notebook (`ld56On`: `ffBand` is "5-6"), it tries again with `ld56Lead` on, and then `bfnKind` also reads
  the opening cards (`LD56_LEAD`: deck → [kind, pattern]) as that stage's own first kind: `ord`, `grid`, `eq`. For the
  7th–8th stages (12–17, a child started far along) it falls through to MATHLEAD's `mlKind`. A page that prints today
  never takes the second try, so it is built exactly as before.
- **The fill** (her "Yes, fill it out", same day): while the 5th–6th Before algebra page has one or two boxes it gets
  MATHFILL's fill (Once more, Now you, Show how you know) from MATHFILL's own `MF_BFN` rows. The block wraps the already
  wrapped `bfnLbPage` / `bfnLbGuide` and switches the band on in `MF_BANDS` for the length of that one call, so the
  band's Ratios and percents page stays as it was. This reaches every 5th–6th Before algebra page with one or two boxes,
  not only the ones the opening cards bring in (a new 6th grader's too). A filled page is a full sheet.
- **A new stage in 1–10** that opens with word cards needs its row in `LD56_LEAD`, or `test_lead56.js` (c) fails: it boots
  the real units from index.html and starts a made-up 5th and 6th grader at every stage with the first two cards.
- Test: `test_lead56.js`. Fixture: `test_fixtures/lead56_out.js`; `math_lead_out.nb` calls it first, and
  `test_math_lead.js` takes it out first.

## MATHWORK

✏️ The Math practice sheet (index.html MATHWORK, notes in NOTES_app_blocks.md). One block after `LOOKBACK_END`: `ctx.mathWork` puts one
sheet right after the first sheet, front and back when it needs it, "Math practice" on every day's strip, and the answers in the
parent guide. Items marked `mwPaper` are left out of Look back and Today's math and stay on their weekly page. Neither one handed
over: every byte as before (`test_mathwork_nb.js`).
