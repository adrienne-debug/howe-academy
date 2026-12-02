# Custom paths — a typical path, and a path a parent builds for their kid (study and plan, 2026-12-02)

A study and a plan only. Nothing in the app changed. No data was read or written (no Firebase at all for this study). Every claim carries one of three marks, as in `PLAN_number_sense_2026-11-25.md` (the governing plan):

- 🔍 **checked in the code** — with the file, function or block. Main was read at `3d4d7dff` (2026-12-02). A piece that is still on a branch is marked "on a branch" and comes from its builder's hand-over note, not from main.
- 💡 **my suggestion**
- 📚 **from research** — no new research was done here; where it matters I point to the governing plan or to your sitting-size study of 11/17, not re-read for this plan.

Your words, 2026-12-02, right after choosing that Quick Look is "a pack for now":

> "Can we also make a plan, a path for each kid where you could make a custom path that would add in things the way you wanted it to?"

And when asked what you meant, the same day:

> "Do you understand? I want a feature where the parents could make their own custom paths for their kid. And then there could be a typical path as well. But then, their custom path, you could have two things start at one time or simultaneously, etc."

---

## Summary (half a page)

**What you asked for, as I read it** (please confirm, question 1). A feature for the parents in **any** family. There is a **typical path**, ready-made, that a family can use as it is. And a parent can build a **custom path** for their own kid, in the app. A custom path is not just the typical one in a different order: **pieces can run side by side**. Two things can start at the same time, or one can start while another is still going.

**Today a path is one fixed line.** 🔍 The 🧮 Math Fluency Path has 8 stages and the 🔷 Shapes Path has 3. Every kid walks them in the same order, one "current" stage at a time. Extras (Numbers 21–100, soon Quick Look and Tens and ones) are packs that run beside the stage, one "＋ Add" button each.

**The good news from the study.** 🔍 Side by side is already half there, and the app is built for it:
- The **drill** gives every deck its own learning spots, so two pieces in different decks truly run at the same time. Two pieces in the *same* deck wait in line, one behind the other, unless their cards are mixed.
- After ➡, the old stage already "keeps going too". It just isn't shown anywhere.
- The **games, sprints and skills chips** follow the kid's cards, whatever path they came by.
- Only a handful of spots assume one stage at a time (§2c). The weekly Math play page is the main one.

**The shape I suggest.** 💡
- A custom path is made of **tracks**. A track is a line of pieces, one after another. Tracks run **side by side**. The typical path is one track. Today's "pack beside the stage" is simply a second track with one piece on it.
- A **piece** is a set of cards: a stage, or an extra. Notebook pages, Math play asks, games and sprints are not placed by hand; they follow the pieces through the one source, and their on/off switches stay where they are.
- A piece **starts by the parent's tap**. On a track, the next piece is offered when the one before is ready. It **finishes** when its cards are past learning; review carries on by itself.
- **Two tracks at once is the usual limit, three the most**, and the builder shows how many new cards the kid would be learning at a time, next to the Load meter the app already has.
- The path **never takes a card away**. It only decides what starts next.
- Saved as one small note per kid on the unit's kid row, in that family's own data. A kid with no note is on the typical path, byte for byte as today. Nothing of one family's choices can reach another family.

**The plan (§10) is 10 small slices.** First you just *see* what is running for each kid. Then the extras become one list. Then the first builder: start a second piece side by side. Then the Math play page shares its week between running pieces, then skipping, ordering, ready-made starting points. **6 questions for you are in §11**, each with my pick. Nothing gets built until you say build.

---

## 1. Your ask, and how I read it

**The main line (from your second message).**
1. It is a **feature for parents**, in every family that uses the app, not a one-time set-up for your own kids.
2. A **typical path** stays: the ready-made one a family can use as is, and the natural place to start a custom one from.
3. A **custom path** belongs to one kid and is built by their parent. Its pieces can run **side by side**: start two at once, or overlap them.
4. So it has to be simple enough for a first-year homeschooler, and it can never carry one family's names or choices into another family's app.

**A narrower reading: only re-order one line.** The typical path, with pieces skipped, added or moved, but still one thing at a time. Your words "two things start at one time or simultaneously" rule this out as the whole answer. It is still *part* of the answer: inside one track, a parent orders the pieces and skips what the kid knows (slices 6 and 7).

**A wider reading: one plan for a kid across every subject.** One page per kid showing every area and book, and what is next in each. That is a *view across* paths, units and the curriculum. Books live on the schedule, the most sensitive code in the app, and paths are drills ("drills are not the schedule" 🔍 governing plan §5 rule 10). 💡 I would not plan anything here that moves a book lesson. The cheap, safe first step is in this plan as slice 10: every running path's line, side by side, on the kid's tab of the Units page, which already lists a kid's units 🔍 (`UNITSTAB`).

---

## 2. What a path is today — the facts 🔍

### 2a. Where a kid's place is stored, and who reads it

| Thing | Where | Notes |
|---|---|---|
| The path itself | `unitStudies/<unit id>` in each family's own data: `stages` (number + label), `decks` → `cards`, each card with a `stage` number, a `family` and an `order` | Created when a family taps "＋ Add to our family" (`starterUnitAdd`), copied from the code (`STARTER_UNITS.math_fluency_path`, `.shapes_path`) |
| A kid is "on" the path | `unitStudies/<id>/enrolled/<kid> = true` **and** `unitStudies/<id>/kidStage/<kid>` = `{stage, knows, subject, map, ts, from …}` | Both are needed (`nsKidArea`). Written only by Mom's taps on the unit's kid rows (`unitStageEnroll`, `unitStageMoveUp`, both `momHere()` only) |
| Starting | The "Start" form: pick **any** stage, then "already knows through the … family" or a check-up first | `_ustApply` copies **that one stage's** cards into the kid's Mastery list (`mastery/<kid>_custom_items`). Known families go on the ladder as review; the next few start learning |
| Moving on | "➡ Start Stage N" | Goes to the **next stage by number** (`unitStageStatus`). An early tap asks first and says the old stage "keeps going too". There is no way back and no way to skip |
| Packs | A tap on "＋ Add …" on the kid's row (Mom or Dad's link) | Writes only to that kid's Mastery. **Never** `kidStage`, `enrolled` or the unit (`mfpNum100Add`). "Has the pack" is worked out from the kid's cards; nothing is flagged anywhere |
| What the row shows | **One** stage line: its label · "N of M on the ladder" or "✓ ready to move up" · ➡ · counting picture · check-up · 🧮 Number skills / 🔷 Shape skills chips (`NSROW`) · the pack line · the number-check print buttons | The chips and print buttons show for Mom or Dad's link |
| The one source | `// NSSOURCE_START` in `index.html`: `nsKidArea(kid, area)` | Answers only from the unit's kid row. **`held` = every card whose stage number is at or below the kid's stage; `now` = the current stage's cards** |

Two things worth knowing:
- A kid started at stage 6 is treated as *holding* stages 1–5 (for look-backs, games and the ladder level) although those cards were never put in their drills. "Already knows it, no cards" is how the app already behaves.
- `kidStage/<kid>/path` is **already taken**: it is the spelling test's "practice week / test first" choice (`stPath`). A custom path must not use that name. I use `route` below.

**The number path's stages, cards and decks** (counted from the code):

| # | Stage | Cards | Decks and families |
|---|---|---|---|
| 1 | Numbers 1–10 | 20 | **Numbers** 1–5, 6–10 · **Counting** 1–5, 6–10 |
| 2 | Numbers 11–20 | 20 | **Numbers** 11–15, 16–20 · **Counting** 11–15, 16–20 |
| 3 | More & less | 48 | **Number Sense**: One more / One less to 10 and to 20 · Bigger |
| 4 | Tens | 24 | **Counting**: Count by 10s · **Number Sense**: Teen numbers ("10 + 4"), Count by 10s |
| 5 | Number partners | 22 | **Number Sense**: Make 5 · Make 10 · Partners of 10 |
| 6 | + and − facts | 200 | **Math Facts**, 19 families |
| 7 | × and ÷ facts | 313 | **Math Facts**, 13 families |
| 8 | Fractions, decimals & beyond | 211 | **Math Facts**, 12 families |

**The Shapes Path** (`SP_STAGES`): 1 Basic shapes (4) · 2 More flat shapes (17) · 3 Solid shapes (5). One deck, "Shapes". No packs.

### 2b. Every piece that could go on a kid's path

| Piece | Where it lives | What decides today that a kid gets it |
|---|---|---|
| **Stages 1–8** (number), **1–3** (shapes) | The cards on the family's copy of the unit | Mom's Start and ➡ on the kid's row |
| **Pack: Numbers 21–100** (80 cards, Numbers deck) | In the code (`MFP_NUM100`), in main | "＋ Add" on the row, Mom or Dad's link; the kid is on the path at any stage |
| **Pack: Quick Look** (20 cards, its own deck) | In the code (`MFP_QUICKLOOK`), on a branch | Same button; any stage |
| **Pack: Tens and ones** (22 cards, its own deck) | In the code (`MFP_TENSONES`), on a branch | Same button; only from stage 4 on (`MFP_TO_FROM = 4`) |
| **Number of the Day** (Pre-K / K notebook) | `notebooks.js` `JU_NUMBERS_AHEAD`, `NB_NUMSTAGE` | A Pre-K or K notebook. For a path kid: the held numerals, plus the kid's own Numbers drill cards (so 21–100 counts), plus at most ten ahead. One number a day |
| **🔟 Teen numbers**, **⭐ Shapes Path** | Switches on the Notebook tab (`PK_LEVELS`) | Mom, per kid |
| **Shape of the Day** | `NB_SHAPESTAGE` | ⭐ Shapes Path on + the kid on the Shapes Path: the unit's shapes for stages 1 to N |
| **🎲 Math play page** (one ask a school day) | `notebooks.js` `NB_MATHPLAY`; ask kinds join with `mpAddKind` | A **Pre-K or K notebook only** + the kid on the number path + the 🎲 switch (on unless Mom turns it off). About three asks from the current stage, about two looking back |
| Math play ask kinds | In main: **Make it** (draw dots, colour; one more / one less from stage 3). On branches: **bonds** (stage 5 on), **tens and ones** (stage 4 on), **number lines** (stages 1–4), **Fill the path** (stages 1–4) | Each kind names the skills it serves and a stage range; the engine picks from the kid's held cards |
| **Number thinking page** (the ladder) | `NBLADNUM`; Ladders card on the Notebook tab | Mom switches it on per kid. For a path kid the level comes from the stage (`NSLADLVL_MAP`: 1–2 Pre-K, 3–4 K, 5–6 1st, 7 3rd, 8 5th) |
| **🔗 Follow the drills** | Switch on the Notebook tab | Mom, per kid |
| **Practice games** (Match, Memory, Which one?, Bingo, Sort it …) | `GAMES_LIST`, `games.js` | The kid's own Mastery cards × each game's own rule × Mom's 🎮 Games grid cell × for a path kid, the skill-and-form rule (`NSGAMES`) |
| **Number Train**, **Number Race** | `games.js`, on a branch | Train: the kid's own numeral cards (held stages + the 21–100 pack); its level climbs by the game log. Race: any kid with a numbers deck. Both have a Games grid cell |
| **Race to 100 printed board** | `raceboard.js`, on a branch | A print button on the kid's row; any kid on the roster |
| **Card sprints** | Retrieval Plan (Mastery ▸ Settings) | The kid's sprint tracks × the speed rule for a path kid (`NSSPRINT`). Cards still being learned are never timed |
| **Five-minute number check** | `numcheck.js`; print buttons on the row | Any kid, on the path or not. Saves nothing. Its sheet names stages 1–5 by label |
| **🩺 Check-up** | The row | Mom starts one for a stage |

### 2c. What assumes "one stage at a time, in number order", and what is already free

The stage number does two jobs today, hidden in one number:
- **Which pieces, and in what order:** what is running now, what is behind the kid, where ➡ goes.
- **Level:** how far along this kid is (which ladder level, which ask kinds fit, when a pack is offered).

On the typical path one number answers both. On a custom path with side-by-side pieces it can't. These are **all** the places I found:

| Where | What it assumes | Job |
|---|---|---|
| `nsKidArea` (the one source) | One current stage; everything numbered below it is held | Which / order |
| `unitStageStatus` and the row | One stage line, one "ready", one ➡ to the next number | Which / order |
| Math play engine `mpWeek` (`notebooks.js`) | "This stage" = cards of the one current stage; "look back" = lower numbers | Which / order |
| "＋ Add the new stages" (`STARTERUP`) | A kid "at or past" a stage gets its new cards now | Which / order |
| `nbNumStageCtx` | The Number of the Day starts at the first numeral of the highest-numbered stage that has numerals | Which / order |
| Math play ask kinds (`stages:[lo, hi]`) | Offered only inside a stage range (bonds 5 on; lines 1–4 …) | Level |
| `NSLADLVL_MAP` | Stage number → the Number thinking level | Level |
| Tens and ones pack (`MFP_TO_FROM`, on a branch) | Offered from stage 4 | Level |
| Number check sheet (`NUMCHECK_STAGE_LABELS`) | Prints stage labels 1–5 beside each skill | Labels only |
| Check-up ids (`checkup_<unit>_<stage>`) | Names a check-up by its stage | A name only |

**Already free** (they follow the kid's own cards, so they follow any path with no change): the drill itself; every practice game and the Games grid; the card sprints; the skills chips; the packs; follow-the-drills; the number check; the Number Race and the printed board.

### 2d. What already runs side by side today

This is the heart of your ask, so here is exactly what the app does now.

- **Several units at once: yes.** A kid can be on the number path, the Shapes Path and the Letters Path together, each with its own row and stage (governing plan §4j).
- **Packs run beside the stage.** Your words: "Beside his stage".
- **An old stage keeps going after ➡.** `_ustApply` only *adds* the new stage's cards. The old stage's unstarted cards stay in the kid's list and keep arriving. So two stages already overlap after an early ➡, but the row shows only the new one, and nothing says the old one isn't finished.
- **One stage may start early on one unit.** The Geography Path's Landmarks stage can be started beside the current stage, and ➡ comes back to the path afterwards (`GEOEXTRA`, `openFrom`). That is "start a piece side by side" for exactly one piece.
- **The drill is built per deck.** Each deck has its own learning spots: 3 new cards at a time by default (`max_intro_per_cat`; the path's decks say 3, Shapes 2; a per-kid, per-deck number can override it, `cat_intro_max`). A new card starts only when a learning card **in that same deck** moves up (`mastApplyScores`' auto-pull), and it takes the next card **in that deck's list order** (`mastFullBank`, `mastery/<kid>_bank_order/<deck>`).

What that means for two pieces at once:

| The two pieces are in… | What the drill does today | Example |
|---|---|---|
| **Different decks** | Truly side by side: each deck fills its own learning spots | Numbers 11–20 (Numbers, Counting) and Quick Look (its own deck); Number partners (Number Sense) and + − facts (Math Facts) |
| **The same deck** | The second **waits in line** behind the first: its cards sit after the first piece's in that deck's list | More & less and Number partners (both Number Sense); Numbers 11–20 and the 21–100 pack (both Numbers); any two of stages 6, 7, 8 (all Math Facts) |

Two more facts that matter:
- **The list order of a deck can already be saved per kid**, and Mom can re-order it by hand in Mastery (`mastSaveBankOrder`). One hook-up plan in the code already writes a *mixed* order on purpose ("one … after every 3 …"). So mixing two pieces inside one deck needs no new engine.
- **The app already measures a kid's load.** A Load meter and a Load dial per kid exist (`SCORESPAGE`, `MLDIAL`: minutes a day, from your answers of 11/3). A path builder should show that, not invent a second load control.

📚 From your sitting-size study (11/17): one mixed sitting beat small back-to-back groups (Kornell 2009; Karpicke & Bauernschmidt 2011), and there is **no research number** for how many new cards a day. So mixing two pieces in one drill is fine for memory; the limit is how long the drill gets.

### 2e. What a parent can already customise per kid (so nothing gets a second home)

| What | Where it is today | Who |
|---|---|---|
| Start at any stage; mark families "already knows" (or check-up first) | Units ▸ the unit ▸ the kid's row ▸ Start | Mom |
| Move up early (asks first) | The row ▸ ➡ | Mom |
| Add an extra pack beside the stage | The row ▸ ＋ Add | Mom or Dad's link |
| Number pages on or off, Teen numbers, ⭐ Shapes Path, 🎲 Math play, 🔗 Follow the drills, extra pages and their days, Number thinking on/off, the letter / number / shape of the day picks | Notebook tab ▸ Customize this notebook | Mom |
| Which games play which deck | Mastery ▸ Settings ▸ 🎮 Games grid | Mom |
| Sprint tracks; minutes a day (Load dial) | Mastery ▸ Settings | Mom |
| New cards at a time in a deck, parking a card, the order new cards arrive in a deck | Mastery | Mom |

**Missing today:** starting a second stage side by side on purpose; seeing what is running side by side; skipping a stage that hasn't started; going back for an earlier stage; changing the order; putting a pack *in* the line.

### 2f. How another family's copy of a unit differs from the starter

- Each family has **its own copy** in its own data, made once, create-only. It can sit under another id with `starter` naming where it came from (`nsAreaUnit` finds it either way).
- A copy can be **behind the code**: new stages and cards reach a family only when their mom taps "＋ Add the new stages" (`STARTERUP`), which never rewrites a card, a back, a kid or a stage she changed. Both paths are at `starterVer: 1` today, so no family is behind on them.
- A copy can hold the family's own edits (a card's back, a picture). No screen edits a stage.
- That is why the card tags live **in the code, by rule**, not on the saved unit (`NSSOURCE`'s own note). The same holds here: **the typical path, the list of pieces and the ready-made starting points belong in the code, with no names; only a kid's own choices are saved, in that kid's own family's data.**

---

## 3. What a custom path is, in plain words 💡

**The typical path** is the path as the app ships it: the stages in their usual order, one after another. A family can use it as is and never open the builder.

**A custom path** belongs to one kid. Their parent builds it from **pieces** laid on **tracks**.

- A **piece** is a set of cards: a stage, or an extra (Quick Look, Numbers 21–100, Tens and ones). Later, one family of a stage can be a piece too ("Make 5").
- A **track** is a line of pieces, one after another. One piece per track is running.
- **Tracks run side by side.** That is how two things start at the same time, or overlap.

The typical path is one track. A pack "beside the stage" today is a second track with one piece on it. So the builder doesn't add a new idea so much as show the one that's already there, and let a parent use it on purpose.

For any piece that hasn't started, the parent can also say **already knows it** (skipped, no drill cards, but counted as known, as happens today below a kid's start stage) or **not on this path** (left out).

**Pages and games are not pieces.** They follow the pieces by themselves, through the one source. A parent still switches a page or a game off where they do today.

### What "start" and "finish" mean

| Word | What it means | In the code today 🔍 |
|---|---|---|
| **Start** | The piece's cards go into the kid's drill list, and the first few begin learning | `_ustApply` for a stage; a pack's "＋ Add" |
| **Running** | Started, and some of its cards are still new or being learned | — (the row shows it only for the one current stage) |
| **Ready** (finished) | Every card, or the piece's own "ready at" number, is past learning and on the ladder | `unitStageStatus().ready`; a stage may set `readyAt` (Little letters: 20 of 26) |
| **After it finishes** | Nothing ends. The drill keeps reviewing its cards by itself | The ladder (weekly, bi-weekly, monthly …) |

### What starts a piece

| Way | What it is | Today 🔍 | My pick 💡 |
|---|---|---|---|
| **The parent's tap** | ➡ on a track, or "Start now" on a piece | The only way: "auto-pull stops at ✓ ready to move up and Mom taps ➡" (the code's own note) | **Always available** |
| **When the piece before it is ready** | The next piece on the same track is *offered*: the button turns green | The ➡ button already does this | **Offered, one tap.** The app does not start it by itself (question 3) |
| **Together with another piece** | Two tracks, both started in the same sitting-down | — | **Yes: that is what tracks are for** |
| **On a date** | "Start this in January" | Not found. Drills are not the schedule | **Not built.** At most, later, a note the parent writes for themselves ("planned for January") that changes nothing |

📚 The governing plan §1e: "move on when the step's check is easy for him, not by the calendar."

### Four worked examples

**1. A Pre-K kid: Quick Look and Numbers 11–20 both start now.**

```
Track 1   Numbers 1–10 (already knows) → ▶ Numbers 11–20 → More & less → Tens → Number partners → …
Track 2   ▶ Quick Look → Numbers 21–100
```
The drill: three new Numbers cards, three Counting cards and three Quick Look cards at a time (9 in all). The Math play page: of its three "this week" asks, two follow Numbers 11–20 and one follows Quick Look, with two look-backs at 1–10. The Number of the Day stays in 11–20. When Quick Look is ready, its track offers "➡ Start Numbers 21–100", whatever track 1 is doing.

**2. A 1st grader: number bonds start while + − facts are still running.**

```
Track 1   ▶ + and − facts → × and ÷ facts → …
Track 2   ▶ Number partners
```
Different decks (Math Facts and Number Sense), so both really run at once: three new facts and three new partners at a time. Their notebook's math card still reads their Math Facts deck 🔍. Match and Memory pick up the partner cards.

**3. A 4th grader catching up on tens and ones.**

```
Track 1   ▶ × and ÷ facts → Fractions, decimals & beyond
Track 2   ▶ Tens → Tens and ones
```
They stay where they are on track 1. The gap runs beside it. (Plain, grown-up-looking pages for an older kid are the governing plan's slice 14, not this plan.)

**4. A kid on the typical path.** Nothing is saved for them. Every screen, page and game is byte for byte what it is today. If the app later gains a new stage, they get it at its usual place.

---

## 4. When two pieces run at once: what each surface does 💡

| Surface | Today (one stage) 🔍 | With two or three pieces running 💡 |
|---|---|---|
| **Drill** | Each deck fills its own learning spots, in its list order | **Different decks:** nothing new; both run. **Same deck:** the start tap mixes the two pieces' unstarted cards one-and-one in that deck's list (the saved order that exists today), so both move. The number of new cards at a time in that deck stays what it is unless the parent raises it in Mastery |
| **Math play page** (Pre-K / K) | One ask a school day; about three from the current stage, about two looking back | Still one ask a day, still about three and two. The three "this week" asks are **shared between the running pieces, taking turns**. With two running: two and one, swapping each week. With three: one each. A look-back is any piece that is ready or already known |
| **Number of the Day** | One number a day, from the stage's numerals, within ten of the drill front | Still one number a day. It follows the **lowest numeral piece still being learned** (the rule the 21–100 pack already uses) |
| **Shape of the Day** | The Shapes Path's own stage | The same, from the Shapes Path's running pieces |
| **Number thinking level** | From the stage number | From the kid's **level**: the highest typical stage they have started or know |
| **Games** | The kid's cards | No change: more cards to play with |
| **Card sprints** | The kid's cards; learning cards are never timed | No change |
| **Kid's row** | One stage line, one ➡ | **One line per running piece**, each with its own "N of M on the ladder" or "✓ ready", and its own ➡ to the next piece on its track |
| **Skills chips** | By skill, from the kid's cards | No change |
| **Notebook tab and Games grid** | "follows … stage N" + a link to the unit | The same line; it names the running pieces |

### How many at once before it gets crowded

🔍 The numbers the app gives us:
- Each running piece adds its decks' learning spots: usually 3 new cards at a time per deck. Stage 1 alone is already 6 (Numbers 3 + Counting 3).
- The Math play page has about **three** "this week" asks. A fourth running piece would get no ask at all some weeks.
- The Number of the Day is **one** number a day, whatever is running.
- A kid on three paths (letters, shapes, numbers) on the typical path is already learning about 11 new cards at a time, before any second track.

💡 So: **two tracks is the usual limit on one path, three the most.** A third asks first ("That would be about 15 new cards at a time for this kid"). The builder shows two things, read-only: the count of new cards at a time with this path, and the kid's own Load meter from Mastery. No new load control. 📚 There is no research number to print here (your 11/17 study), so the app shows the kid's own numbers and the parent decides.

---

## 5. The smallest data shape that does it 💡

**One small note per kid, on the unit's kid row, where the stage already lives:**

```
unitStudies/<unit id>/kidStage/<kid>/route = {
  tracks:  [ ["s2","s3","s4","s5","s6","s7","s8"],     // track 1: "s3" = stage 3
             ["quicklook","num100"] ],                 // track 2, side by side: an extra's own id
  skip:    { "s1":"knows" },                           // "knows" = already knows it · "off" = not on this path
  started: { "s2": 1764700000000, "quicklook": 1764700000000 },   // when each piece was started
  base:    "typical"                                   // which starting point it began from (a label; nothing reads it)
}
```

- **No `route` = the typical path, exactly as today.** The code takes today's branch untouched, so "byte for byte" is tested the way the other blocks do it (this tree against the tree minus the feature).
- **Running and ready are worked out, never saved:** a piece is running once it has a `started` stamp; it is ready by the same rule the row uses today. A pack added earlier with "＋ Add" is recognised by its cards, as today, and shows as its own track.
- `kidStage/<kid>/stage` keeps its meaning: the number of the latest *stage* started on the first track. Everything that reads it today (check-ups, book links, the row) keeps working.
- **A piece the note has never heard of** (the app gained a stage or an extra after the parent saved) takes its typical place on the first track, after the piece that comes before it on the typical path, and the builder marks it "new".
- **Saved by a parent's tap only**, targeted writes under that one kid's `route`, only when `db && !_dryRun()`. "Back to the typical path" is one targeted remove. Nothing runs on load; no data is migrated.
- **Nothing family-specific exists outside that note.** The typical path, the pieces and the starting points are in the code and name no one. There is no "share a path with another family".
- It grows with the slices: slice 4 saves `tracks` and `started`; slice 6 adds `skip`.

**Why not the other shapes:**
- *One ordered list per kid* — can't say "these two at once" (the narrower reading).
- *A start rule on every piece ("after X", "with Y", "on a date")* — it can say anything, but a parent can't see at a glance what will be running, and two rules can contradict each other. Tracks draw themselves.
- *Rows that hold two pieces each* — fine for "start together", but can't say "this one carries on while that one changes".
- *On the unit's `stages`* — shared by every kid, and "＋ Add the new stages" would fight it.
- *In the Notebook or Mastery settings* — a second home for the kid's level.

**How every surface keeps reading the one source.** `nsKidArea` already hands every surface the kid's cards. For a kid with a `route` it would hand the same answer worked out from their tracks:

- each card marked **now** (its piece is running) or **back** (its piece is ready or known);
- one number, the kid's **level**: the highest typical stage they have started or know. An extra counts as the stage it goes with (Quick Look 1, 21–100 2, Tens and ones 4), set once in the extra's entry in the code.

For a kid with no `route`: now = the current stage, back = the lower stages, level = the stage number. Nothing changes.

| Surface | Asks today | Asks after (one source, same question) |
|---|---|---|
| Drill and the row | "What is the next stage by number?" | "What is next on this track?" |
| Math play page | "Is this card's stage the kid's stage, or lower?" | "Is this card **now** or **back**?" — and its kinds' stage ranges use **level** |
| Number of the Day, Shape of the Day | Held numerals / shapes | The same, from the kid's started and known pieces |
| Number thinking level | Stage number → level map | **Level** → the same map |
| Games, sprints, skills chips | The kid's cards + the tags | No change |
| "＋ Add the new stages" | "At or past this stage?" | "Has this kid started that piece?" |

---

## 6. Where a parent builds it 💡

**One home: the kid's row on the unit** (Units ▸ 🧮 Math Fluency Path, or 🔷 Shapes Path). That is where the level already lives (governing plan §5 rule 6). No new tab. The Notebook tab and the Games grid keep their read-only "follows …" line and link.

**Always visible on the row (slice 1), read-only.** It shows what is really running, including what the app already runs side by side today:

```
Sam
🧭 Path   ▶ Numbers 11–20 · 14 of 20 on the ladder                       [➡ Start: More & less]
          ▶ Quick Look · 6 of 20 on the ladder                           next: Numbers 21–100
          New cards at a time: 9                                         [✎ Build Sam's path]
```

**The builder, opened in place under the row** (the way the Start form opens today):

```
Sam's path on 🧮 Math Fluency Path            Start from:  [Typical]  [Number sense first]  [Catch-up]

 Track 1   ✓ Numbers 1–10   ▶ Numbers 11–20   → More & less   → Tens   → Number partners   → …
 Track 2   ▶ Quick Look     → Numbers 21–100
 ＋ Add a track

 Not placed yet:   Tens and ones (22 cards)        [Put on a track ▾]   [Start now, side by side]

 Tap a piece that hasn't started:   ◀ ▶ move   ·   to another track   ·   Already knows it   ·   Not on this path
 Each piece shows what comes with it:   Quick Look → Match · Sort it · "Draw the dots" asks

 New cards at a time with this path: 9   ·   Load this week: Steady              [Save]   [Cancel]
                                                                      [↩ Back to the typical path]
```

How it stays simple enough for a first-year homeschooler:
- **Doing nothing is right.** The typical path is the default and is never changed. The builder is behind one button.
- **Start from a ready-made path, then change one thing.** *Typical* (as shipped). *Number sense first* (Numbers 1–10 → Numbers 11–20 → More & less → Tens → Number partners on one track; Quick Look and then Make 5 side by side on a second: the order the governing plan §1e and your "Yes, partners to 5 first" point to). *Catch-up* (the kid stays where they are; tick the gaps, and they start on a second track).
- **A picture, not rules.** A parent sees rows of pieces. What's on the same row is one after another; what's on different rows is at the same time.
- **Plain words** and a "comes with" line, so a parent sees which pages and games a piece brings without placing them.
- **Started pieces stay put.** Only pieces that haven't started can be moved, skipped or left out. That one rule removes every confusing case.
- **A way back, always:** "↩ Back to the typical path", with a line saying exactly what ➡ will offer next.
- **The load is in view** before Save, never after.

**Who may change it** is your call (question 5). 🔍 Today starting a kid and ➡ are Mom only; "＋ Add" a pack works from Dad's link too. 💡 My pick: building or changing a path is Mom only, like starting a kid and ➡ today; Dad sees the path lines and keeps "＋ Add".

---

## 7. How packs fit 💡

A pack is a piece like any other. **Both ways of adding one stay:**

- **"＋ Add" on the row stays**, one tap, Mom or Dad's link. It starts the pack now, on a track of its own. Your words: "Beside his stage", and for Quick Look "yes a pack for now".
- **In the builder** a pack can also be put **on a track**, after another piece, so it is offered when that piece is ready.
- **One list of extras in the code** (slice 2): each pack's id, label, cards, deck, the skill it trains, the stage it goes with and from when it's offered. Today each pack is its own block with its own row line, and three surfaces each special-case the 21–100 pack on their own (`_nsgForms` for games; the Number Train's own reader and the number-line wire, on branches). The builders' notes ask for this ("the Math play wire doesn't pass the 21–100 pack").
- **"Ready" for a big pack.** Numbers 21–100 has 80 cards; nothing should wait for all 80. 💡 Each pack names its own "ready at" in the code (for 21–100: the tens and 21–29 on the ladder; the rest keep arriving).
- A pack can later become a true stage of the typical path with no change to any kid who placed it. "For now" stays open.

---

## 8. What happens to progress when a parent moves, adds or removes a piece 💡

**The one rule: the path never takes a card away, and never touches a card that's already in the drills.** It only decides what starts next. 🔍 This is how the app already behaves: ➡ says the old stage "keeps going too", and "＋ Add the new stages" never writes a kid's live card.

| The parent does this | Cards already learned or in play | What changes |
|---|---|---|
| Moves an unstarted piece, along a track or to another track | — | Only when it will be offered |
| Starts a piece side by side | Its cards start now, in their own deck's learning spots | Nothing else. If it shares a deck with a running piece, the unstarted cards of both are mixed one-and-one |
| Marks an unstarted piece "already knows it" | None are added | The notebook may look back at it; the level counts it |
| Leaves an unstarted piece out | None are added | Its track skips it; nothing reads it |
| Tries to move or remove a piece that has started | Stay exactly as they are; the drill's own review keeps going | Not offered. To rest those cards, park them in Mastery, where parking already lives |
| ↩ Back to the typical path | Stay exactly as they are | The note is removed. ➡ goes on from the highest stage the kid has started; an extra they started shows "beside", as a pack does today. The confirm says both |

**The notebook's follow-the-drills rules don't change.** They read the kid's drill cards, not the path: skip what's passed off, slow down when the drills stall, stay within ten of the drill front (governing plan §6d).

---

## 9. Rules, risks, and what I would not build

**The rules every slice keeps** (governing plan §5, applied here):
1. **Drill ≠ notebook.** A piece is cards; each surface still uses them in its own form. The builder adds no task.
2. **Printed and tablet.** A path only chooses which numbers and shapes the pages use. Still one Math play ask a day.
3. **The app never supplies the answer.**
4. **A first-year homeschool mom can run it.** Typical by default; ready-made starting points; a picture, not rules; a way back.
5. **One home for each control.** The path lives on the unit's kid row, with the stage. Page, game and load controls stay where they are.
6. **Nothing of one family leaks.** The typical path, the pieces and the starting points are made by rule, in the code, with no names. A custom path is saved only under its own kid, in that family's own data.
7. **Drills are not the schedule.** The path never adds, moves or times a card on anyone's day.
8. **A kid with no custom path is byte for byte as today**, tested against the tree without the feature.
9. **Targeted writes only**, by a parent's tap, never under `?dryrun=1`, nothing on load.
10. **One slice, one change, its own test**, described first, built on your yes.

**Risks, and how the plan handles each:**

| Risk | Handling |
|---|---|
| Too much at once: three tracks and three paths could mean 15–20 new cards at a time | Two tracks usual, three the most, with a question before the third; the count and the Load meter shown before Save; nothing starts without a tap |
| Two pieces in one deck: the second silently waits (today's behaviour) | The start tap mixes them, and the row shows a line for each, so a parent sees both move |
| A surface keeps assuming one stage and gets "this week" or "look back" wrong | Slice 3 moves every spot in §2c into the one source **before** any path can be saved, with a test that fails if any other file compares stage numbers itself |
| The saved note gets wiped: starting and moving a kid rewrite the whole `kidStage` record 🔍 (`_ustWrite`) | The move-up already carries unknown fields along (`_unbKeep`). A test covers every writer of `kidStage` |
| The name `path` is already used on `kidStage` | The note is called `route` |
| A family's copy is behind the code | A piece with no cards in that family's copy isn't offered (the app already does this: `_ustStagesWithCards`) |
| A big pack on a track never looks "ready" | The pack's own "ready at" |
| `index.html`'s growth is budgeted 🔍 (`test_perf_budget`) | The builder lives in a small lazy file that loads only when it's opened, like the number check |
| A parent builds something unwise (facts before counting) | The builder never blocks, but a piece placed before the ones it leans on shows one plain line ("usually after Numbers 11–20"). The typical order is always one tap away |

**What I would not build:**
- **Dates or weeks on pieces**, and **anything that starts by itself**. A piece starts on a parent's tap.
- **Pages and games placed by hand on the path.** They follow the pieces; a second set of switches would break "one home".
- **A per-family rewrite of the typical path**, or **sharing a path between families**. The typical path is the same for everyone; a custom path is one kid's.
- **A button that removes cards.** Parking already exists.
- **A second load control.** The Load meter and dial exist.
- **A path over book subjects.** Books live on the schedule.
- **Card-by-card ordering.** That already exists per deck in Mastery.

---

## 10. The slices, in build order 💡

Sizes as in the governing plan: **S** ≈ one session's build, **M** ≈ two or three. Each is its own change, described first, built only on your yes. Slices 1, 3, 4, 6 and 7 are written per *area*, so the 🔷 Shapes Path gets them at the same time.

| # | Slice | What changes | How you'd see it working | Size |
|---|---|---|---|---|
| **1** | **See what's running** | A read-only "🧭 Path" block on each kid's row: one line per running piece (a stage, a pack, and an old stage that isn't finished yet), each with its own progress, and "New cards at a time". Saves nothing | Open the unit: a kid with the 21–100 pack shows two lines. Tap ➡ early for a kid and the old stage stays visible until it's ready | S |
| **2** | **One list of extras** | The packs become one list in the code. The row's "＋ Add" lines are drawn from it (same buttons, same saves). The one source counts a pack's cards the kid really has, so the skills chips, the Math play page, the Number Train and the games all see 21–100, Quick Look and Tens and ones the same way. A kid with no pack: byte for byte | A kid with 21–100 gets number-line and "Fill the path" asks past 20, and the Numerals chip counts those cards. *After the number-games bundle is in main; check what it already wired* | S–M |
| **3** | **"Now, back, or not yet?" and "how far?" answered in one place** | Wiring only. The spots in §2c move into the one source (now / back / level). No kid has a custom path yet, so every screen and page is byte for byte | Nothing to see; the proof is the tests | S |
| **4** | **Start a second piece, side by side** (your ask) | The first builder behind "✎ Build path": any unstarted piece can start now on a track of its own, beside what's running (the general form of "＋ Add" and of the Geography Path's early stage). Each running piece has its own line and its own ➡. Two pieces in one deck are mixed one-and-one. Two tracks usual, three the most. "↩ Back to the typical path". Saves `route.tracks`, `route.started` | Example 2 in §3: start Number partners while + − facts are running; both lines show, both move | M |
| **5** | **The Math play page shares its week** | For a kid with two or three running pieces, the three "this week" asks take turns between them; look-backs come from pieces that are ready or known. One running piece: byte for byte | Example 1: a week with two asks from Numbers 11–20, one from Quick Look, two look-backs; the guide page names each ask's piece | S |
| **6** | **Skip what they know, leave out what they don't need** | In the builder, an unstarted piece can be *Already knows it* or *Not on this path*. Its track skips it. Saves `route.skip` | Mark More & less "already knows it": ➡ now offers Tens, and the Math play page still looks back at one more / one less | S–M |
| **7** | **Lay out the tracks** | Move unstarted pieces along a track or to another track; put an extra on a track so it is offered after the piece before it; "＋ Add a track". The gentle "usually after …" line | Put Numbers 21–100 after Quick Look on track 2: when Quick Look is ready its line offers "➡ Start Numbers 21–100" | M |
| **8** | **Ready-made starting points** | *Typical · Number sense first · Catch-up* fill in the builder; a parent can change anything before Save. In the code, no names | Tap "Number sense first": the tracks re-draw; nothing is saved until Save | S |
| **9** | **One family as a piece** | One family of a later stage can be a piece of its own (for example "Make 5" before the rest of Number partners). When its stage starts later, those cards are already there 🔍 (`_ustApply` skips cards the kid has) | "Make 5 (4 cards)" appears in "Not placed yet" and can go on a track | S |
| **10** | **Every path side by side** (the wider reading's first step) | The kid's tab on the Units page shows each path's running lines, one under another, with the kid's total "new cards at a time" across all their paths. Read-only | Open 🧒 a kid: 🧮 and 🔷 and 🔤 together | S |

**Later, only if you ask:** use one kid's path as the start for a brother or sister (same family only); a parent's own decks as pieces; a "keep it in review" choice for a piece they already know (cards go straight to the ladder as review, the way the Start form does for known families); a "ready at" a parent sets; a "planned for …" note; the same builder on the 🔤 Letters Path and other staged units.

**Why this order:** 1 shows what is already running side by side, before anything can change. 2 tidies the extras so they are pieces like any other. 3 makes the change safe before a single path is saved. 4 is your ask in its smallest useful form. 5 makes the notebook keep up with 4. 6 and 7 are the rest of the builder. 8 makes it easy for a new family. 9 and 10 are small and can wait.

---

## 11. Questions for you (6)

Answering is not a go-ahead: no slice is built until you say build.

| # | Question | My pick | Why |
|---|---|---|---|
| 1 | Your words: *"a feature where the parents could make their own custom paths for their kid. And then there could be a typical path as well … you could have two things start at one time or simultaneously."* Is this it: **a typical path every family can use as is, plus a path a parent builds for one kid, on tracks that run side by side**? | **Yes, that** | It is your sentence, turned into tracks. The one-plan-across-all-subjects view comes as slice 10, read-only |
| 2 | How many things may run side by side on one path: **two as the usual limit and three at most (it asks first)**, or no limit? | **Two, three at most** | The Math play page has about three "this week" asks, and every running piece adds about 3 new cards at a time per deck |
| 3 | When a piece is ready, should the next one on its track **wait for your tap** (the button turns green, as ➡ does today), or **start by itself**? And never on a date? | **Wait for the tap; no dates** | It's how ➡ works now, on purpose; drills are not the schedule |
| 4 | Should notebook pages and games **follow the pieces by themselves** (their on/off switches staying on the Notebook tab and the Games grid), or do you want to **place each page and game on the path yourself**? | **Follow by themselves** | One home per control; set up once |
| 5 | Who may build or change a kid's path: **Mom only** (like starting a kid today), with Dad seeing it and keeping "＋ Add" — or **Dad too**? | **Mom only; Dad sees it** | Building a path isn't a day-to-day control |
| 6 | Ready-made starting points: **Typical · Number sense first · Catch-up** — the right three for a new family? | **Yes, those three** | A kid on track, a little one building a base before Singapore, an older kid with a gap |

**Defaults I'd build unless you say otherwise** 💡:
- "＋ Add" stays on the row, and a pack can also go on a track (both).
- Two pieces in the same deck are mixed one-and-one; the deck's new-cards-at-a-time number is not raised for you.
- "Already knows it" adds no drill cards (the notebook still looks back).
- Pieces that have started can't be moved or removed.
- Pieces are the app's own stages and extras for now; a parent's own decks come later.
- Each pack carries its own "ready at".
- The 🔷 Shapes Path gets the same lines and builder at the same time.
- On for every family that has the unit; nothing names a child; no sharing between families.

---

## 12. Found, not changed

- The three tens-and-up builders each noted that the Math play wire doesn't pass the 21–100 pack, and the number-line session built its own small wire for it (on a branch). Slice 2 would replace the separate special cases with one.
- After an early ➡ today, the old stage's unfinished cards keep arriving but nothing on the row says so. Slice 1 would show it.
- The hook-up table (`UA_ATTACH`, `index.html`) names this family's four kids in the code, with a stage each. It only acts for a kid with that id, but it is family-specific text in the shared app. Not part of this plan; worth a look under the "nothing family-specific leaks" rule.
- `notebooks.js` keeps its own copy of the Shapes Path's stage lists (`CB_SHAPE_STAGES`) beside the unit's, and still reads it. With a custom shapes path the copy would need to give way to the one source there.
