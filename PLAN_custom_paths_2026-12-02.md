# Custom paths — a path shaped for each kid (study and plan, 2026-12-02)

A study and a plan only. Nothing in the app changed. No data was read or written (no Firebase at all for this study). Every claim carries one of three marks, as in `PLAN_number_sense_2026-11-25.md` (the governing plan):

- 🔍 **checked in the code** — with the file, function or block. Main was read at `3d4d7dff` (2026-12-02). A piece that is still on a branch is marked "on a branch" and comes from its builder's hand-over note, not from main.
- 💡 **my suggestion**
- 📚 **from research** — no new research was done here; where it matters I point to the governing plan's section.

Your words, 2026-12-02, right after choosing that Quick Look is "a pack for now":

> "Can we also make a plan, a path for each kid where you could make a custom path that would add in things the way you wanted it to?"

---

## Summary (half a page)

**Today a path is one fixed list.** 🔍 The 🧮 Math Fluency Path has 8 stages and the 🔷 Shapes Path has 3. Every kid walks them in the same order, by stage number. You can start a kid at any stage and tap ➡ early, but you can't skip a stage, go back for one, or change the order. Extras (Numbers 21–100, and soon Quick Look and Tens and ones) are "packs": one "＋ Add" button each on the kid's row, always *beside* the stage, never a step *on* it.

**What I think you're asking for** (please confirm, question 1). For each kid, on each path, you decide: which steps are in, in what order, what's skipped because they know it, and whether an extra like Quick Look is a real step they finish before moving on or something that runs beside. One kid's path can differ from another's. A kid you never touch stays on the standard path and notices nothing.

**The good news from the study.** 🔍 Almost everything already follows the kid's *cards*, not the stage number: the drill, every game, the sprints, the skills line on the kid's row. Only a handful of spots compare stage numbers ("is this stage earlier?", "how far along is this kid?"). So a custom path does not need a new engine. It needs (a) one small saved note per kid on the unit's kid row, where the stage already lives, and (b) those few number comparisons moved into the one source, so every surface keeps asking one place.

**The shape I suggest.** 💡
- The path's steps are **card sets only**: the stages and the packs. Notebook pages, Math play asks, games and sprints are **not** placed by hand. They keep following the steps through the one source, and their on/off switches stay where they are today (Notebook tab, Games grid). That keeps "one home per control" and "set it up once".
- Each step that hasn't started can be: **on the path** (in the order you choose), **already knows it** (skipped, but counted as known), or **not on this path**. An extra can sit **on the path** or **beside** it.
- You build it on the kid's row of the unit: a read-only "🧭 Path" line, and a small editor behind one button, with ready-made starting points (Standard · Number sense first · Catch-up) and "↩ Back to the standard path".
- **The path never takes a card away.** Changing a path only changes what comes next. Cards already in the drills stay exactly as they are.

**The wider reading** (one "plan for this kid" page across every area and subject) is laid out in §1. I'd build the per-path version first. Its first step toward the wider view is nearly free: show every path's line side by side on the kid's tab of the Units page.

**The plan (§9) is 9 small slices.** First you just *see* each kid's path (nothing saved). Then the extras become one list. Then skipping, then ordering, then the starting points. **6 questions for you are in §10**, each with my pick. Nothing gets built until you say build.

---

## 1. Your ask, and two ways to read it

**Reading A — a path shaped per kid (the hub's reading; my pick to build first).** Today a path is the same fixed list of stages for every kid, and extras are packs you add one button at a time. You want to shape each kid's path yourself: which pieces go in, in what order, and when. This is about **one path at a time** (number, shapes), per kid.

**Reading B — one "plan for this kid" across everything.** One page per kid that lays out every area and subject: math path, shapes, letters, their books, their notebook pages, what's next in each. This is a **view across** paths, units and the curriculum.

**How they differ, plainly:**

| | A. Custom path per kid | B. One plan across all subjects |
|---|---|---|
| What you change | The steps of one path for one kid | Possibly nothing: mostly a place to *see* everything |
| What it touches | The unit's kid row and the one source (drills side) | The Units page, the Curriculum (books and the schedule), the Notebook tab |
| Risk | Small: paths are drills, and drills are not the schedule 🔍 (governing plan §5 rule 10) | Larger if it ever *moves* things: book lessons live on the schedule, the most sensitive code |
| Does one need the other? | No | B needs A's "path line" to have something to show for the paths |

💡 **My pick: build A first.** Your words came right after a pack-or-stage choice, and "add in things the way you wanted it to" reads like placing extras on a kid's path. B's first step then comes cheap and read-only (slice 9): each path's line, side by side, on the kid's tab of the Units page, which already lists a kid's units 🔍 (`UNITSTAB`). Anything in B that would *move* book lessons I would not plan here.

---

## 2. What a path is today — the facts 🔍

### 2a. Where a kid's place is stored, and who reads it

| Thing | Where | Notes |
|---|---|---|
| The path itself | `unitStudies/<unit id>` in each family's own data: `stages` (number + label), `decks` → `cards`, each card with a `stage` number, a `family` and an `order` | Created when a family taps "＋ Add to our family" (`starterUnitAdd`), copied from the code (`STARTER_UNITS.math_fluency_path`, `.shapes_path`) |
| A kid is "on" the path | `unitStudies/<id>/enrolled/<kid> = true` **and** `unitStudies/<id>/kidStage/<kid>` = `{stage, knows, subject, map, ts, from …}` | Both are needed (`nsKidArea`). Written only by Mom's taps on the unit's kid rows (`unitStageEnroll`, `unitStageMoveUp`, both `momHere()` only) |
| Starting | The "Start" form: pick **any** stage, then "already knows through the … family" or a check-up first | `_ustApply` copies **that one stage's** cards into the kid's Mastery list (`mastery/<kid>_custom_items`). Known families go on the ladder as review; the next few start learning |
| Moving on | "➡ Start Stage N" | Goes to the **next stage by number** (`unitStageStatus`: the first stage numbered above the current one). An early tap asks first and says the old stage "keeps going too". There is no way back and no way to skip |
| Packs | A tap on "＋ Add …" on the kid's row (Mom or Dad's link) | Writes only to that kid's Mastery (`mastery/<kid>_custom_items/…`, `mastery/<kid>/…`, a few deck settings if unset). **Never** `kidStage`, `enrolled` or the unit (`mfpNum100Add`). "Has the pack" is worked out from the kid's cards; nothing is flagged anywhere |
| What the row shows | Stage and label · "N of M on the ladder" or "✓ ready to move up" · ➡ · counting picture · check-up · 🧮 Number skills / 🔷 Shape skills chips (`NSROW`) · the pack line · the number-check print buttons | The skills chips and print buttons show for Mom or Dad's link |
| The one source | `// NSSOURCE_START` in `index.html`: `nsKidArea(kid, area)` | Answers only from the unit's kid row. **`held` = every card whose stage number is at or below the kid's stage; `now` = the current stage's cards** |

Two things worth knowing:
- A kid started at stage 6 is treated as *holding* stages 1–5 (for look-backs, games and the ladder level) although those cards were never put in their drills. "Already knows it, no cards" is how the app already behaves.
- `kidStage/<kid>/path` is **already taken**: it is the spelling test's "practice week / test first" choice (`stPath`). A custom path must not use that name. I use `route` below.

**The number path's stages and cards** (counted from the code):

| # | Stage | Cards | Decks and families |
|---|---|---|---|
| 1 | Numbers 1–10 | 20 | Numbers 1–5, 6–10 · Counting 1–5, 6–10 |
| 2 | Numbers 11–20 | 20 | Numbers 11–15, 16–20 · Counting 11–15, 16–20 |
| 3 | More & less | 48 | Number Sense: One more / One less to 10 and to 20 · Bigger |
| 4 | Tens | 24 | Counting: Count by 10s · Number Sense: Teen numbers ("10 + 4"), Count by 10s |
| 5 | Number partners | 22 | Number Sense: Make 5 · Make 10 · Partners of 10 |
| 6 | + and − facts | 200 | Math Facts, 19 families |
| 7 | × and ÷ facts | 313 | Math Facts, 13 families |
| 8 | Fractions, decimals & beyond | 211 | Math Facts, 12 families |

**The Shapes Path** (`SP_STAGES`): 1 Basic shapes (4) · 2 More flat shapes (17) · 3 Solid shapes (5). One deck, "Shapes". No packs.

### 2b. Every piece that could go on a kid's path

| Piece | Where it lives | What decides today that a kid gets it |
|---|---|---|
| **Stages 1–8** (number), **1–3** (shapes) | The cards on the family's copy of the unit | Mom's Start and ➡ on the kid's row |
| **Pack: Numbers 21–100** (80 cards, Numbers deck) | In the code (`MFP_NUM100`), in main | "＋ Add" on the row, Mom or Dad's link; the kid is on the path at any stage |
| **Pack: Quick Look** (20 cards, its own deck) | In the code (`MFP_QUICKLOOK`), on a branch | Same button; any stage |
| **Pack: Tens and ones** (22 cards, its own deck) | In the code (`MFP_TENSONES`), on a branch | Same button; only from stage 4 on (`MFP_TO_FROM = 4`) |
| **Number of the Day** (Pre-K / K notebook) | `notebooks.js` `JU_NUMBERS_AHEAD`, `NB_NUMSTAGE` | A Pre-K or K notebook. For a path kid its numbers are the held numerals, plus the kid's own Numbers drill cards (so 21–100 counts), plus at most ten ahead |
| **🔟 Teen numbers**, **⭐ Shapes Path** | Switches on the Notebook tab (`PK_LEVELS`) | Mom, per kid |
| **Shape of the Day** | `NB_SHAPESTAGE` | ⭐ Shapes Path on + the kid on the Shapes Path: the unit's shapes for stages 1 to N |
| **🎲 Math play page** (one ask a school day) | `notebooks.js` `NB_MATHPLAY`; ask kinds join with `mpAddKind` | A Pre-K or K notebook + the kid on the number path + the 🎲 switch (on unless Mom turns it off). About three asks from the current stage, about two looking back |
| Math play ask kinds | In main: **Make it** (draw dots, colour; one more / one less from stage 3). On branches: **bonds** (stage 5 on), **tens and ones** (stage 4 on), **number lines** (stages 1–4), **Fill the path** (stages 1–4) | Each kind names the skills it serves and a stage range; the engine picks from the kid's held cards |
| **Number thinking page** (the ladder) | `NBLADNUM`; Ladders card on the Notebook tab | Mom switches it on per kid. For a path kid the level comes from the stage (`NSLADLVL_MAP`: 1–2 Pre-K, 3–4 K, 5–6 1st, 7 3rd, 8 5th) |
| **🔗 Follow the drills** | Switch on the Notebook tab | Mom, per kid |
| **Practice games** (Match, Memory, Which one?, Bingo, Sort it …) | `GAMES_LIST`, `games.js` | The kid's own Mastery cards × each game's own rule × Mom's 🎮 Games grid cell × for a path kid, the skill-and-form rule (`NSGAMES`) |
| **Number Train**, **Number Race** | `games.js`, on a branch | Train: the kid's own numeral cards (held stages + the 21–100 pack); its level climbs by the game log. Race: any kid with a numbers deck; length pre-picked from their cards. Both have a Games grid cell |
| **Race to 100 printed board** | `raceboard.js`, on a branch | A print button on the kid's row; any kid on the roster |
| **Card sprints** | Retrieval Plan (Mastery ▸ Settings) | The kid's sprint tracks × the speed rule for a path kid (`NSSPRINT`). A unit's speed rounds cover the whole path, every stage |
| **Five-minute number check** | `numcheck.js`; print buttons on the row | Any kid, on the path or not. Saves nothing. Its sheet names stages 1–5 by label |
| **🩺 Check-up** | The row | Mom starts one for a stage |

### 2c. What is tied to the stage *number*, and what is already free

The stage number does two different jobs today, hidden in one number:
- **Order:** "is this stage earlier than that one?" (what counts as held, what is a look-back, where ➡ goes).
- **Level:** "how far along is this kid?" (which ladder level, which ask kinds fit, when a pack is offered).

On the standard path they are the same number. On a custom path they come apart. These are **all** the places I found that compare stage numbers:

| Where | What it compares | Job |
|---|---|---|
| `nsKidArea` (the one source) | A card is held when its stage number ≤ the kid's | Order |
| `unitStageStatus` | ➡ goes to the first stage numbered above the current one | Order |
| Math play engine `mpWeek` (`notebooks.js`) | "This stage" = the card's stage equals the kid's; "look back" = lower; higher is left out | Order |
| "＋ Add the new stages" (`STARTERUP`) | A kid "at or past" a stage gets its new cards now; an earlier kid gets them with ➡ | Order |
| `nbNumStageCtx` | The Number of the Day's starting number: the first numeral of the highest-numbered stage that has numerals | Order |
| Math play ask kinds (`stages:[lo, hi]`) | Offered only inside a stage range (bonds 5 on; lines 1–4 …) | Level |
| `NSLADLVL_MAP` | Stage number → the Number thinking level | Level |
| Tens and ones pack (`MFP_TO_FROM`, on a branch) | Offered from stage 4 | Level |
| Number check sheet (`NUMCHECK_STAGE_LABELS`) | Prints stage labels 1–5 beside each skill | Labels only |
| Check-up ids (`checkup_<unit>_<stage>`) | Names a check-up by its stage | A name, not an order |
| Geography Path's early side stage (`GEOEXTRA`) | Its own rule for one stage that may start early | That unit only |

**Already free of the stage number** (they follow the kid's own cards, so they'd follow any path with no change): the drill itself (once a stage's cards are in the kid's list, the order new cards arrive is the list's order); every practice game and the Games grid; the card sprints; the skills chips on the row; the packs; follow-the-drills; the number check; the Number Race and the printed board.

That is the key finding: **the list of "tied" spots is short, and the app already has the pattern for an out-of-order stage** (the Geography Path's Landmarks stage may start early, the current stage "keeps going too", and ➡ comes back to the path afterwards).

### 2d. What you can already customise per kid (so nothing gets a second home)

| What | Where it is today | Who |
|---|---|---|
| Start at any stage; mark families "already knows" (or check-up first) | Units ▸ the unit ▸ the kid's row ▸ Start | Mom |
| Move up early (asks first) | The row ▸ ➡ | Mom |
| Add an extra pack beside the stage | The row ▸ ＋ Add | Mom or Dad's link |
| Counting picture | The row ▸ Counts | — |
| Number pages on or off, Teen numbers, ⭐ Shapes Path, 🎲 Math play, 🔗 Follow the drills, extra pages and their days, Number thinking on/off, the letter / number / shape of the day picks | Notebook tab ▸ Customize this notebook | Mom |
| Which games play which deck | Mastery ▸ Settings ▸ 🎮 Games grid | Mom |
| Sprint tracks | Mastery ▸ Settings ▸ Retrieval Plan | Mom |
| How many new cards start at a time in a deck, parking a card, the order new cards arrive in a deck (`mastery/<kid>_bank_order`) | Mastery | Mom |

**Missing today:** skipping a stage that hasn't started, going back for an earlier stage, changing the order, running two stages at once, putting a pack *on* the path, and seeing the whole path for one kid in one line.

### 2e. How another family's copy of a unit differs from the starter

- Each family has **its own copy** in its own data, made once, create-only. It can sit under another id with `starter` naming where it came from (`nsAreaUnit` finds it either way).
- A copy can be **behind the code**: new stages and cards reach a family only when their mom taps "＋ Add the new stages" (`STARTERUP`), which never rewrites a card, a back, a kid or a stage she changed. Both paths are at `starterVer: 1` today, so no family is behind on them.
- A copy can hold the family's own edits (a card's back, a picture). No screen edits a stage.
- That is why the card tags live **in the code, by rule**, not on the saved unit (`NSSOURCE`'s own note). The same holds for a custom path: **the list of pieces and the ready-made starting points belong in the code; only the kid's own choices are saved.**

---

## 3. What a custom path is, in plain words 💡

A path is a line of **steps**. A step is a set of cards: a stage, or an extra pack. The standard path is the stages in their usual order, with the extras offered beside it.

A **custom path** is the same line, changed for one kid. For any step that hasn't started you can choose:

- **On the path**, and where in the line it comes.
- **Already knows it**: skipped. No drill cards are added, but it counts as known, so the notebook can still look back at it and the ladder level counts it. This is what already happens to the stages below the one a kid starts at.
- **Not on this path**: left out. Nothing reads it for this kid.

An extra can be **on the path** (a real step: ➡ arrives at it and the row says when it's ready to move on) or **beside** (as today: added now, runs alongside, ➡ ignores it).

And one more move, for catching up: **start a step beside**. Any stage can be started beside the kid's current one (the Geography Path does this for one stage today).

**"When"** is never a date. A step starts when you tap ➡ (the row tells you when the kid is ready), or now, if it runs beside. 📚 The governing plan §1e: "move on when the step's check is easy for him, not by the calendar."

**Pages and games are not steps.** They follow the steps by themselves: the Math play page asks about the current step and looks back at earlier ones; the games and sprints use whatever cards the kid has; the Number of the Day follows the numerals held. You still switch a page or a game off where you do today.

### Three worked examples

**1. A Pre-K kid who knows 1–20 and should get Quick Look and 21–100 before More & less.**

| Standard path | This kid's path |
|---|---|
| 1 Numbers 1–10 → 2 Numbers 11–20 → 3 More & less → 4 Tens → … (21–100 and Quick Look beside, if added) | Numbers 1–10 *(already knows)* · Numbers 11–20 *(already knows)* → **Quick Look** → **Numbers 21–100** → More & less → Tens → … |

What happens: the drill starts Quick Look's cards. The Math play page looks back at 1–20 ("Draw 14 dots"). When Quick Look's cards are on the ladder, the row says "✓ ready" and ➡ offers Numbers 21–100, then More & less. The Number of the Day stays within ten of the numerals in the drills, as today.

**2. A 4th grader catching up on tens and ones only.**

They stay on their own stage (× and ÷ facts). You tick the gap: **Tens** (stage 4) and the **Tens and ones** pack both start **beside**. Nothing else changes: ➡ still goes from × ÷ facts to the last stage. Their row shows "Beside: Tens · Tens and ones". (Plain, grown-up-looking pages for an older kid are the governing plan's slice 14, not this plan.)

**3. A 1st grader on the standard path.**

Nothing is saved for them. Every screen, page and game is byte for byte what it is today. If the app later gains a new stage or pack, they get it at its usual place.

---

## 4. The smallest data shape that does it 💡

**One small note per kid, on the unit's kid row, where the stage already lives:**

```
unitStudies/<unit id>/kidStage/<kid>/route = {
  order: ["s1","s2","quicklook","num100","s3","s4","s5","s6","s7","s8"],   // this kid's line; "s3" = stage 3, anything else = a pack's id
  skip:  { "s1":"knows", "s2":"knows" },                                   // "knows" = already knows it · "off" = not on this path
  at:    "quicklook",                                                      // only when the current step is a pack
  base:  "standard"                                                        // which starting point it began from (a label, nothing reads it)
}
```

- **No `route` = the standard path, exactly as today.** The code takes today's branch untouched, so "byte for byte" can be tested the way the other blocks do it (this tree against the tree minus the feature).
- `kidStage/<kid>/stage` keeps meaning what it means now: the number of the latest *stage* the kid started. All the code that reads it today (check-ups, book links, the spelling test, the row's label) keeps working. `at` is added only when the current step is a pack.
- **"Beside" is not saved.** It is worked out from the kid's cards, as the packs do today.
- **A step the note has never heard of** (the app gained a new stage or pack after she saved) takes its standard place, after the step that comes before it on the standard path, and the editor marks it "new". Nothing she chose is lost.
- **Saved by her taps only**, one targeted write to that one path (`…/kidStage/<kid>/route`), only when `db && !_dryRun()`. "Back to the standard path" is one targeted remove. Nothing runs on load; no data is migrated.
- It grows with the slices: slice 4 saves only `skip`; slice 5 adds `order` and `at`.

**Why not the other shapes:**
- *A full list that replaces the standard order, with nothing else* — a new stage added later would silently be missing from every saved list.
- *"Skip / add / move" notes stacked on the standard path* — sturdy, but hard to show her what the path actually is, and two moves can contradict each other.
- *On the unit's `stages`* — shared by every kid, and "＋ Add the new stages" would fight it.
- *In the Notebook settings or Mastery settings* — a second home for the kid's level.

**How every surface keeps reading the one source.** `nsKidArea` already hands every surface the kid's cards. For a kid with a `route` it would work out the same answer from their own line, and hand two plain numbers with it:

- **place** — where a step sits on *this kid's* path (answers "earlier or later?").
- **level** — the highest standard stage this kid holds (answers "how far along?"). A pack counts as the stage it goes with (Quick Look 1, 21–100 2, Tens and ones 4), set once in the pack's entry in the code.

For a kid with no `route`, place = level = the stage number, so nothing changes.

| Surface | Reads today | Reads after (same question, one source) |
|---|---|---|
| Drill | The kid's own list; ➡ adds the next stage by number | ➡ adds the next step on the kid's line |
| Notebook: Number of the Day, Shape of the Day | Held numerals / shapes | The same, from the kid's held steps |
| Math play page | Card's stage vs the kid's stage number | Card's **place** vs the kid's place (this step / look back); kinds' stage ranges use **level** |
| Number thinking level | Stage number → level map | **Level** → the same map |
| Games, sprints, skills chips | The kid's cards + the tags | No change |
| "＋ Add the new stages" | "At or past" by number | "Has this kid been given that step?" from the one source |
| Notebook tab and Games grid lines | "follows … stage N" + a link to the unit | The same line; it names the step |

---

## 5. Where you build it 💡

**One home: the kid's row on the unit** (Units ▸ 🧮 Math Fluency Path, or 🔷 Shapes Path). That is where the level already lives (governing plan §5 rule 6). No new tab. The Notebook tab and the Games grid keep their read-only "follows …" line and link.

**Always visible on the row (slice 1), read-only:**

```
Sam   Numbers 11–20 · 14 of 20 on the ladder · learning 16–20                [➡ Start: Quick Look]
🧭 Path  ✓ Numbers 1–10 → ▶ Numbers 11–20 → Quick Look → Numbers 21–100 → More & less → Tens → …   [✎ Change path]
   Beside: —
```

**The editor, opened in place under the row** (the way the Start form opens today):

```
Sam's path on 🧮 Math Fluency Path                Start from:  [Standard]  [Number sense first]  [Catch-up]

 1  ✓ Numbers 1–10            done
 2  ▶ Numbers 11–20           now · 14 of 20 on the ladder
 3    Quick Look (20 cards)   [↑] [↓]   ( On the path ▾ )      comes with: Match · Sort it · "Draw the dots"
 4    Numbers 21–100 (80)     [↑] [↓]   ( On the path ▾ )      comes with: Number Train to 100 · number lines to 100
 5    More & less             [↑] [↓]   ( On the path ▾ | Already knows it | Not on this path )
 6    Tens                    …
 …
 Beside (runs alongside, any time):   Tens and ones (22 cards)   [＋ Add now]   [Put on the path]

 New cards at a time with this path: about 9          [Save]   [Cancel]        [↩ Back to the standard path]
```

How it stays simple enough for a first-year homeschooler:
- **Doing nothing is right.** The standard path is the default and is never touched. The editor is behind one button.
- **Start from a ready-made path, then change one thing.** *Standard* (as shipped). *Number sense first* (Numbers 1–10 → Quick Look → Numbers 11–20 → More & less → Make 5 → Tens → Number partners → …, with 21–100 beside: the order the governing plan §1e and your "Yes, partners to 5 first" point to). *Catch-up* (the kid stays where they are; tick the gaps, they start beside).
- **Plain words, three choices per step**, and a "comes with" line so she sees which pages and games a step brings, without having to place them.
- **Started steps stay put.** Only steps that haven't started can be moved, skipped or left out. That one rule removes every confusing case.
- **A way back, always:** "↩ Back to the standard path", with a line saying exactly where ➡ will go next.
- **A load warning:** each deck starts about 3 new cards at a time 🔍 (`introCap`; shapes 2), and each pack with its own deck adds its own. The editor shows the total so a path with four things beside doesn't quietly become 15 new cards a day.

**Who may change it** is your call (question 3). 🔍 Today starting a kid and ➡ are Mom only; "＋ Add" a pack works from Dad's link too. 💡 My pick: changing the path's shape is Mom only, like starting a kid; Dad sees the path line and keeps "＋ Add".

---

## 6. How packs fit 💡

**Both** (question 4): today's "＋ Add" buttons stay, and a pack can also be placed on the path.

- **One list of extras in the code** (slice 2): each pack's id, label, cards, deck, the skill it trains, the stage it goes with, and from when it's offered. Today each pack is its own block with its own row line, and three surfaces each special-case the 21–100 pack on their own (`_nsgForms` for games; the Number Train's own reader and the number-line wire, on branches). The builders' notes ask for this ("the Math play wire doesn't pass the 21–100 pack").
- **Beside** stays the default and stays one tap, Mom or Dad's link. Your words: "Beside his stage", and for Quick Look "yes a pack for now".
- **On the path** is the new choice, per kid, in the editor: the pack becomes a step. Its cards go in when ➡ reaches it.
- **"Ready to move on" for a big pack.** Numbers 21–100 has 80 cards; nobody should wait for all 80 before More & less. 💡 Each pack names its own "ready at" in the code (for 21–100: the tens and 21–29 on the ladder; the rest keep arriving beside). ➡ early already exists and asks first.
- A pack on the path can later become a true stage for everyone with no change to any kid who placed it. "For now" stays open.

---

## 7. What happens to progress when you move, add or remove a piece 💡

**The one rule: the path never takes a card away, and never touches a card that's already in the drills.** It only decides what comes next. 🔍 This is how the app already behaves: ➡ says the old stage "keeps going too", and "＋ Add the new stages" never writes a kid's live card.

| You do this | Cards already learned or in play | What changes |
|---|---|---|
| Move a step that hasn't started | — | Only the order ➡ follows |
| Mark an unstarted step "already knows it" | None are added | The notebook may look back at it; the level counts it |
| Leave an unstarted step out | None are added | ➡ skips it; nothing reads it |
| Put an extra on the path | — | Its cards arrive when ➡ reaches it |
| Add an extra, or start a stage, beside | Their cards start now, in their own learning spots | ➡ is unchanged |
| Try to move or remove a step that has started | Stay exactly as they are; the drill's own review keeps going | Not offered. To rest those cards, park them in Mastery, where parking already lives |
| ↩ Back to the standard path | Stay exactly as they are | The note is removed; ➡ goes on from the highest stage the kid has started (the confirm says which) |

**The notebook's follow-the-drills rules don't change.** They read the kid's drill cards, not the path: skip what's passed off, slow down when the drills stall, stay within ten of the drill front (governing plan §6d). "Look back" on the Math play page means earlier on *this kid's* path.

---

## 8. Rules, risks, and what I would not build

**The rules every slice keeps** (governing plan §5, applied here):
1. **Drill ≠ notebook.** A step is cards; each surface still uses them in its own form. The editor adds no task.
2. **Printed and tablet.** No page changes here. A path only chooses which numbers and shapes the pages use.
3. **The app never supplies the answer.**
4. **A first-year homeschool mom can run it.** Standard by default; ready-made starting points; a way back.
5. **One home for each control.** The path lives on the unit's kid row, with the stage. Page and game switches stay where they are.
6. **Nothing of one family leaks.** Pieces and starting points are made by rule, in the code, with no names. Only a kid's own choices are saved, in their own family's data.
7. **Drills are not the schedule.** The path never adds, moves or times a card on anyone's day.
8. **A kid with no custom path is byte for byte as today**, tested against the tree without the feature.
9. **Targeted writes only**, by her tap, never under `?dryrun=1`, nothing on load.
10. **One slice, one change, its own test**, described first, built on your yes.

**Risks, and how the plan handles each:**

| Risk | Handling |
|---|---|
| A surface keeps comparing stage numbers and gets "earlier" wrong for a custom path | Slice 3 moves every comparison in §2c into the one source **before** any path can be saved, with a test that fails if any other file compares stage numbers itself |
| The saved note gets wiped: starting and moving a kid rewrite the whole `kidStage` record 🔍 (`_ustWrite`) | The move-up already carries unknown fields along (`_unbKeep`). A test covers every writer of `kidStage` |
| The name `path` is already used on `kidStage` | The note is called `route` |
| A family's copy is behind the code | A step with no cards in that family's copy isn't offered (the app already does this: `_ustStagesWithCards`) |
| Too many new cards at once from several things beside | The editor's "new cards at a time" line; nothing is added without her tap |
| A big pack on the path never looks "ready" | The pack's own "ready at" |
| `index.html`'s growth is budgeted 🔍 (`test_perf_budget`) | The editor lives in a small lazy file that loads only when it's opened, like the number check |
| Dad changes a path without Mom knowing | Question 3; my pick keeps shape changes Mom only |

**What I would not build:**
- **Dates or weeks on steps.** A step starts on readiness and her tap.
- **Pages and games placed by hand on the path.** They follow the steps; a second set of switches would break "one home".
- **A per-family rewrite of the standard path.** The standard stays the same for everyone; custom is per kid.
- **A button that removes cards.** Parking already exists.
- **Anything automatic.** The app never changes a kid's path by itself, and never moves a kid along it.
- **A path over book subjects.** Books live on the schedule.
- **Card-by-card ordering.** That already exists per deck in Mastery.

---

## 9. The slices, in build order 💡

Sizes as in the governing plan: **S** ≈ one session's build, **M** ≈ two or three. Each is its own change, described first, built only on your yes. Slices 1, 3, 4 and 5 are written per *area*, so the 🔷 Shapes Path gets them at the same time.

| # | Slice | What changes | How you'd see it working | Size |
|---|---|---|---|---|
| **1** | **See the path** | A read-only "🧭 Path" line on each kid's row: every step in order (✓ done · ▶ now · next), and "Beside: …" for the extras they have. Saves nothing | Open the unit: each kid on it has their line. A kid not on it has none | S |
| **2** | **One list of extras** | The packs become one list in the code. The row's "＋ Add" lines are drawn from it (same buttons, same saves). The one source counts a pack's cards the kid really has, so the skills chips, the Math play page, the Number Train and the games all see 21–100, Quick Look and Tens and ones the same way. A kid with no pack: byte for byte | A kid with 21–100 gets number-line and "Fill the path" asks past 20 on their Math play page, and the Numerals chip counts those cards. *Do this after the number-games bundle is in main, and check what it already wired* | S–M |
| **3** | **"Earlier?" and "how far?" answered in one place** | Wiring only. The stage-number comparisons in §2c move into the one source (place and level). No kid has a custom path yet, so every screen and page is byte for byte | Nothing to see; the proof is the tests | S |
| **4** | **Skip what they know, leave out what they don't need** | The first editor behind "✎ Change path": each unstarted step is *On the path · Already knows it · Not on this path*. "↩ Back to the standard path". ➡ follows it. Saves `route.skip` | Mark More & less "already knows it" for a kid: ➡ now offers Tens, and their Math play page still looks back at one more / one less | M |
| **5** | **Order the steps, and put an extra on the path** | ↑ ↓ on unstarted steps. An extra can be "on the path" (➡ reaches it; the row says ready at the pack's own mark) or stay beside. Saves `route.order`, `route.at` | Example 1 in §3: Quick Look, then 21–100, then More & less | M |
| **6** | **Start a step beside** | Any stage can start beside the current one (the Geography Path's early-stage rule, made general). ➡ is unchanged | Example 2: the 4th grader gets Tens beside × ÷ facts | S–M |
| **7** | **Ready-made starting points** | *Standard · Number sense first · Catch-up* fill in the editor; she can change anything before Save. In the code, no names | Tap "Number sense first": the list re-orders; nothing is saved until Save | S |
| **8** | **Bring one family forward** | One family from a later stage can start early, beside (for example "Make 5" before the rest of Number partners). When ➡ later reaches that stage, those cards are already there 🔍 (`_ustApply` skips cards the kid has) | "＋ Start early: Make 5 (4 cards)" on the row | S |
| **9** | **Every path side by side** (the wider reading's first step) | The kid's tab on the Units page shows each running path's line, one under another. Read-only | Open 🧒 a kid: 🧮 and 🔷 lines together | S |

**Later, only if you ask:** your own decks as steps on a path; a "keep it in review" choice for a step they already know (cards go straight to the ladder as review, the way the Start form does for known families); a "ready at" you set yourself; the same editor on the 🔤 Letters Path and other staged units.

**Why this order:** 1 shows you the thing before anything can change. 2 tidies the extras so they can be placed. 3 makes the change safe before a single path is saved. 4 is the smallest useful edit. 5 is your ask (an extra "the way you wanted it"). 6–8 are the catching-up and ahead cases. 9 is the wide view, free once 1 exists.

---

## 10. Questions for you (6)

Answering is not a go-ahead: no slice is built until you say build.

| # | Question | My pick | Why |
|---|---|---|---|
| 1 | Is this what you meant by a custom path: **for each kid, on each path, you choose the steps, their order and what's skipped** — or **one plan page per kid across every subject**? | **The first** (per kid, per path), with the side-by-side view as slice 9 | It matches "add in things the way you wanted it", and it stays clear of the schedule |
| 2 | Should notebook pages and games **follow the steps by themselves** (their on/off switches staying on the Notebook tab and the Games grid), or do you want to **place each page and game on the path yourself**? | **Follow by themselves** | One home per control; set up once |
| 3 | Who may change a kid's path: **Mom only** (like starting a kid today), with Dad seeing it and keeping "＋ Add" — or **Dad too**? | **Mom only; Dad sees it** | Changing a path's shape isn't a day-to-day control |
| 4 | Extras like Quick Look and 21–100: **both** (the "＋ Add" button stays for *beside*, and the editor can put one *on the path*), or only one of those? | **Both** | Beside stays one tap; on the path is the new choice |
| 5 | Ready-made starting points: **Standard · Number sense first · Catch-up** — the right three? | **Yes, those three** | They cover a kid on track, a little one building a base before Singapore, and an older kid with a gap |
| 6 | Steps start **when the kid is ready and you tap ➡**, never on a date. Right? | **Yes, by readiness** | Drills are not the schedule; the governing plan's "not by the calendar" |

**Defaults I'd build unless you say otherwise** 💡:
- "Already knows it" adds no drill cards (the notebook still looks back).
- Steps that have started can't be moved or removed.
- Extras are the app's own packs for now; your own decks as steps come later.
- Each pack carries its own "ready at".
- The 🔷 Shapes Path gets the same line and editor at the same time.
- Offered to the beta families too; nothing names a child.

---

## 11. Found, not changed

- The three tens-and-up builders each noted that the Math play wire doesn't pass the 21–100 pack, and the number-line session built its own small wire for it (on a branch). Slice 2 would replace the separate special cases with one.
- The hook-up table (`UA_ATTACH`, `index.html`) names this family's four kids in the code, with a stage each. It only acts for a kid with that id, but it is family-specific text in the shared app. Not part of this plan; worth a look under the "nothing family-specific leaks" rule.
- `notebooks.js` keeps its own copy of the Shapes Path's stage lists (`CB_SHAPE_STAGES`) beside the unit's. With a custom shapes path the copy would need to give way to the one source wherever it is still read.
