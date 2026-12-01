# Notebook pages — what exists, and a pick-list by grade (2026-11-23)

Your ask (11/23): "have sessions go out with customizable and what we need at grade level for the pages like calendar,
ABC etc that we have and the ones on the boys, and make a plan of what's missing per level and ones that can cross over
grades etc, but they can be shown and picked from when that grade level is chosen."

Your rules this plan keeps: notebooks **complement** drills and study sessions, never repeat them; **very customizable
per kid**; extra practice where it is needed; every page works **printed and on the tablet**; the page never supplies
what the child must produce; **one home per control**.

**What the notebook is FOR** (your words, 11/23): "the notebook will mostly be done by themselves except the littlest
level, and be fun not hard, kinda warm up for the day, but also to prepare and get ready for test, and to review things
in a new way that are troubling for them on the drills section." So every page below is also judged on: **can a child
do it alone**, and **is it a warm-up or is it hard**. For every band above the littlest, the pages suggested **on** are
pages a child can do alone; a page that needs a grown-up is marked 👤 in your list.

**Read-only study. No app code changed, nothing written to the database, nothing pushed.** The live data was read with
GET only (Howe family only). **Nothing was rendered** — anything about a page fitting on paper is from reading the
code, not measuring it.

Labels: **[fact]** = read in the code or the live data. **[my read]** = my judgement.

This plan covers what **exists** and how you would **pick** from it. A sister session (`nb-pages-by-grade`) is working
out what each grade **needs** and specifying the missing pages; its pages slot into the same pick-list.

The six grade bands (from the 11/23 study): **Pre-K · K · 1st–2nd · 3rd–4th · 5th–6th · 7th–8th.**
Short names below: **PK · K · 1–2 · 3–4 · 5–6 · 7–8.**

---

## The short version

1. **[fact] There are about 40 different pages across the five notebooks.** 13 of them already have an on/off switch
   in your "📄 Extra pages" card. The rest are always on.
2. **[fact] The switches are a different list for each kid.** Lincoln has 5, Ellis 4, Lucy 4, Julian 3. A page that
   exists for one kid cannot be switched on for another — even when the page is already written in a way that would
   work (Ellis has a "Notes" page; Lincoln can't have it; the code that draws it is the same).
3. **[fact] Several pages are the same idea built two or three times:** This Month (Julian / Lucy), All About Me
   (the boys / Lucy), the weekly overview (Lincoln / Ellis / Lucy), the end-of-week page (Lincoln / Lucy / Ellis's
   creative page), the brain breaks (three different sets), the creative page (three).
4. **[fact] Money & Life, Memory & Civics and All About Me are already ONE page for Lincoln and Ellis** — only the
   colours and a list of chores (picked by the kid's *name*) differ. They are the easiest cross-overs.
5. **[fact] Many pages carry a kid's name, a theme word or a typed date** — test-score tables from March and August
   2026, "J is for Julian!", "Amazing job, Lucy!", snake riddles. Those are what stop a page crossing over.
6. **[fact] On the tablet most extra pages have no day.** They land under "Any day". The day chips you set in the
   Extra pages card only print a 📌 reminder on that day's page.
7. **[fact] Some switches reach every kid at once** — a unit's "in the kids' notebooks" switch is per unit, not per
   kid. **And some pages can't be turned off at all**: Ellis's five brain breaks, Lucy's four brain breaks, the
   weekly overview, the end-of-week page.
8. **The design:** one **page library** — one entry per page, with the grades it fits. When a kid's level is set,
   you see that grade's pages: suggested on, suggested off, and "from another grade". One switch per page, a
   how-often choice, and a page-count meter. It **reuses the switches you already have** (`extraPages`), so nothing
   you set is lost.
9. **It lives under the Level dial** of the one "Customize this notebook" home (being designed by `nb-looks`). It
   absorbs the Extra pages card and gives a row to Daily Grams, Spelling, personal info and Lucy's art uploads.
10. **Built in small steps.** Step 1 is a list you can read — **no page prints differently for anyone.**
11. **[my read] Alone or with a grown-up:** every Pre-K page needs a grown-up (as you intend). From 3rd grade up almost
    every page can be done alone. **1st grade is the gap:** Lucy's Weekly Overview and End of Week need someone to read
    them to her, and her daily page has a phonogram step meant to be said to a grown-up. Pages that need a grown-up at
    any age: unit activity pages, reciting on Memory & Civics, the Spelling page's review days.
12. **[my read] Hard, not a warm-up:** Lucy's daily subtraction (her drills are on addition; she has trouble past 5);
    the Preamble on Memory & Civics; some weeks of Lincoln's logic puzzle and sudoku. The boys' three test-prep boxes and
    Lincoln's passage questions are hard **on purpose** — that is the "get ready for the test" part. **Reviewing drill
    trouble in a new way** happens on only two notebooks today (Julian's 🔁 and Lucy's sight word / My Words).

---

# Part 1 — Every page that exists

## 1.1 How to read the big table

- **Who prints it / how often** — today. "every day" = one per school day.
- **Alone?** [my read, from what the page asks and the reading it needs] — ✅ a child can do it alone · ◑ mostly alone,
  one part with a grown-up · 📖 needs a grown-up **to read it** · 👤 needs a grown-up **to do it with** · ⚠ = hard, not
  a warm-up (said when it is by design, as test prep).
- **Content from** — *live* (it follows something in the app) or *frozen* (typed into the code). "Same every week"
  means a reprint of any week gives the same page.
- **Switch** — how it is turned on or off today, and where. "No switch" = always prints.
- **Fits** — which bands it suits **as written** [my read], and what ties it to one kid, one look or one grade [fact].
- **Tablet** — does it get a day on the tablet? [fact: the tablet gives a page a day only if its small label names a
  weekday; "End of Week" goes to the last day; any other label is "Any day"; a page with no label is checked for a
  weekday in its first lines of text.] "Paper-only" = something on it can't be done on glass (cutting, gluing).

## 1.2 The Pre-K notebook (Julian · Caleb · any Pre-K look: dinosaurs, construction, sharks)

| Page (kid sees) | Who / how often | What the child does | Alone? | Content from | Switch today | Fits · tied to | Tablet |
|---|---|---|---|---|---|---|---|
| **Cover** ("Hi, I'm …!") | every Pre-K notebook · once a week | Looks at "this week I'm learning" (letters, numbers, shapes, colours); draws in a box | 👤 grown-up reads it | **Live**: this week's picks from his decks | No switch | PK, K · the look's words and pictures; grade word from the look ("Pre-K", "Kindergarten") | Any day (label "Cover") |
| **ABC Sing-Along** | Julian, Caleb, themed Pre-K · weekly | Sings the ABCs, points to the letters; this week's letters are starred | 👤 sing with a grown-up | **Live**: stars follow this week's letters; the alphabet is fixed | `extraPages/abc` | PK, K · the look's title ("🦕 Sing your ABCs!"); footer typed "Julian Howe" for Julian's look | Any day |
| **Calendar — Days & Seasons** | Julian, Caleb, themed Pre-K · weekly | Days-of-the-week song, point to today's weather, the four seasons | 👤 grown-up reads it | **Frozen**, same every week | `extraPages/daysSeasons` | PK, K (1–2 as a warm-up) · look colours only | Any day |
| **This Month** (Pre-K) | Julian, Caleb, themed Pre-K · weekly | Finds today on the month grid, counts up to it, X's it off | 👤 with a grown-up | **Live**: the calendar month of the week | `extraPages/thisMonth` | PK, K · none | Any day |
| **Daily Page** | every day | Letter / Number / Shape & Colour of the day (🔁 "Practice Again" when missed), trace a path, trace my name, "How was today?" faces, "My favourite part" | 👤 grown-up reads; tracing alone | **Live**: his five decks, number and letter markers, missed cards come back, your 📌 pins; path shapes repeat by weekday | No switch. Five **level switches** change it (little letters, find-it rows, teens, Shapes Path, skip no-school days) | PK, K · the look; "J is for **Julian!**" in Julian's letter words; his name to trace | ✅ its weekday |
| **Parent Guide** | parent book · weekly | — (for you) | — (for Mom) | **Live**: this week's picks and the 🔁 review list; your teaching note | No switch | PK, K · Julian's own guide says "Julian's Grown-Up Guide", "he"; other kids get one built from the levels | Your device |

## 1.3 Lucy's notebook (1st grade, unicorn)

| Page (kid sees) | Who / how often | What the child does | Alone? | Content from | Switch today | Fits · tied to | Tablet |
|---|---|---|---|---|---|---|---|
| **Weekly Overview — Monday kick-off** | Lucy · weekly | Reads her week's schedule; pace check; "This week we're working on" | 📖 grown-up reads the schedule/pace with her | **Live**: schedule and pace · **frozen**: the two "working on" cards | No switch | 1–2 · "where **Lucy** stands" typed | Monday ✅ (label says Monday) |
| **Months of the Year** | Lucy · weekly | Sings the months; ⭐ this month; calendar questions | ✅ alone once taught (questions need reading) | **Live**: this month starred · rest frozen | `extraPages/months` | K, 1–2 · Lucy's colours | Any day |
| **This Month** (1st) | Lucy · weekly | "Today is the __", calendar questions on the grid | ✅ alone once taught (questions need reading) | **Live**: the calendar month | `extraPages/thisMonth` | 1–2 · Lucy's colours | Any day |
| **All About Me** (1st) | Lucy · weekly | Full name, address, Mom's and Dad's phone, "if there is an emergency, call 911" | ✅ alone · grown-up checks the facts | **Live**: your saved personal info (blank = fill-in) | `extraPages/allAboutMe` + the 🔒 Personal info form | K, 1–2 · Lucy's look | Any day |
| **Daily Page** | every day | Weather, date, today's apps checklist, phonogram of the day, sight word, subtraction, "How did I do?", "Something I learned" | ◑ mostly alone · phonogram + "say these" with a grown-up · ⚠ subtraction is hard (not on her drills) | **Live**: schedule, her LOE lesson's phonogram, Sight Words deck (🔁) · **frozen**: subtraction within 10 (answers on the page) | No switch | 1–2 · "LOE B" typed; unicorn badges | ✅ its weekday |
| **Brain Break — back of Mon** (dot-to-dot) | Lucy · weekly | Connect 1→12, colour it, draw an animal | ✅ alone | **Uploaded art** (from your device) or a "coming soon" placeholder | No switch | PK–1–2 · Lucy's look | Monday ✅ |
| **Brain Break — back of Tue** (colouring) | Lucy · weekly | Colours a picture; category rotates by week | ✅ alone | Uploaded art or placeholder | No switch | PK–1–2 | Tuesday ✅ |
| **Brain Break — back of Wed** (mirror & patterns) | Lucy · weekly | Finish the other half; what shape comes next | ✅ alone | Uploaded art or frozen prompts | No switch | K–1–2 | Wednesday ✅ |
| **Brain Break — back of Thu** (maze) | Lucy · weekly | Find the way; draw what's at the end | ✅ alone | Uploaded art or placeholder | No switch | PK–1–2 | Thursday ✅ |
| **Creative Page — back of Fri** | Lucy · weekly | Draw anything; rotating prompts (dream house, family, food) | ✅ alone | **Frozen** prompt list | No switch | PK–4 · "Amazing job, **Lucy**!", "Lucy Howe" footer | Friday ✅ |
| **End of Week — Wrap-Up** | Lucy · weekly | Rate each subject; blends practised; best moment; one sentence; "next week I want to…" | 📖 grown-up reads the rows; writing alone | **Live**: the week's phonograms and subjects · subtraction answers listed | No switch | 1–2 · blends/subtraction are 1st-grade content | Last day ✅ |
| **My Words** | Lucy · weekly | Sight word list + spelling words to write | ✅ alone | **Live**: Sight Words and Spelling decks (missed first) | `extraPages/myWords` (off = no Sight Word on the daily page either) | K, 1–2 · none | Any day |
| **Paper doll + outfit** (+ blank backs) | Lucy · weekly, when art is loaded | Cut out the doll and this week's outfit | ✅ alone (scissors) | Uploaded art, rotates by week | No switch — prints when art exists | PK–2 · none | **Paper-only** (cutting); Any day |
| **Teaching Companion — Mom's Guide** | parent book · weekly | — | — (for Mom) | Live: phonograms, sight words, schedule · answers for the subtraction | No switch | 1–2 · "Not for Lucy" | Your device |

## 1.4 Ellis's notebook (4th grade, Autobots)

| Page (kid sees) | Who / how often | What the child does | Alone? | Content from | Switch today | Fits · tied to | Tablet |
|---|---|---|---|---|---|---|---|
| **Weekly page** (Mission Progress) | Ellis · weekly | Reads his schedule; pace bars; test-score table ("Field Intel — Iowa · Aug 2026"); weekly sketch | ✅ alone | **Live**: schedule, pace (falls back to a made-up 38%) · **frozen**: the score table | No switch | 3–4 · Transformers words; scores typed in | Any day |
| **Brain Break** ×5 (Challenge 1–5) | Ellis · first one up front, then one after each day | Word search, scrambled word, riddle, would-you-rather, design an Autobot | ✅ alone | **Frozen, the same every week** | **No switch** (Lincoln has one; Ellis doesn't) | 2–4 · Autobot word search and riddles | Any day |
| **All About Me** (big-kid) | Ellis, Lincoln · weekly | Safety facts; every other week it becomes a memory test (blanks) | ✅ alone · grown-up checks memory-test weeks | **Live**: your personal info; alternates by week | `extraPages/allAboutMe` | 3–8 · grade word typed in the theme | Any day |
| **Money & Life Skills** | Ellis, Lincoln · weekly | Save/spend/give $10; needs vs wants; 3 making-change problems; chore checklist; skill of the week | ✅ alone | **Frozen**: the 3 change problems never change; skill of the week rotates; chore list picked **by the kid's name** | `extraPages/moneyLife` | 3–6 · chore list keyed "ellis" / "lincoln" | Any day |
| **Memory Work & Civics** | Ellis, Lincoln · weekly | Pledge, preamble, 3 branches; 5 states & capitals (3 to learn, 2 to quiz); President of the Week | ◑ alone · reciting is to a grown-up · ⚠ Preamble is hard, not a warm-up | **Live**: states rotate by week; President = his learning card on the US Path · recite list frozen | `extraPages/memoryCivics` | 3–8 · none | Any day |
| **Notes & Scratch** | Ellis · weekly | Blank lined page | ✅ alone | Nothing to decide | `extraPages/notes` | every band from 1–2 up · none | Any day |
| **Daily Page** | every day | Morning check, today's missions, reading/test-prep box, fix-the-sentence, math, word of the day, how hard was each mission, power level, gratitude, debrief | ✅ alone · ⚠ the 3 test-prep boxes are the hard part (by design) | **Live**: schedule; your four banks (word, CogAT, conventions, number) · **frozen** fallbacks when a bank is empty | No switch | 3–4 · Autobot words throughout | ✅ its weekday |
| **Daily Grams** | Ellis, Lincoln · every day | The real workbook page for Day N | ✅ alone | **Live**: the book's page images, keeps its place | 📝 Daily Grams card (on/off + start day) | 3–8 (any kid with a loaded book) · none | ✅ its weekday |
| **Creative page** (Mission Story) | Ellis · after the last day | Write a story from a prompt; build a code name; design a Transformer; best moment / proud / goal next week | ✅ alone | **Frozen**, same every week | No switch | 3–4 · Transformers throughout | Any day |
| **Parent pages 1–2** + Daily Grams answer keys | parent book · weekly | — | — (for Mom) | Live: banks, words, answers · **frozen**: his percentile table | No switch | 3–4 · his scores typed | Your device |

## 1.5 Lincoln's notebook (6th grade, snakes)

| Page (kid sees) | Who / how often | What the child does | Alone? | Content from | Switch today | Fits · tied to | Tablet |
|---|---|---|---|---|---|---|---|
| **Weekly Overview — Monday kick-off** | Lincoln · weekly | Schedule, pace check, test-score table, notes | ✅ alone | **Live**: schedule, pace (falls back to a made-up 70%), last week's numbers · **frozen**: score table (March 2026) | No switch | 5–8 · scores typed; "6th Grade" typed | Monday ✅ |
| **Brain Break** ×4 (Challenge 1–4) | Lincoln · first one up front, then after Mon–Thu | Maze, 6×6 sudoku, secret code, logic puzzle, number sequences, riddles | ✅ alone · ⚠ logic puzzle / sudoku weeks can be hard | **Changes each week** (made from the week number); riddles from a fixed list. **Answers print in light grey on his page.** | `extraPages/brainBreaks` (Lincoln only) | 3–8 · "🐍 Find Your Way Out", snake riddles | Any day |
| **All About Me** · **Money & Life** · **Memory & Civics** | (see Ellis) | | (see Ellis) | | `extraPages/…` | | Any day |
| **Wilderness Skills** | Lincoln · weekly | Skill of the week; S.T.O.P. if lost; knots; compass; find north at night; nature signs | ✅ alone · knots need a rope | Skill rotates by week · rest **frozen** | `extraPages/wilderness` (Lincoln only) | 3–8 · "Like Sam in *My Side of the Mountain*" | Any day |
| **Daily Page** | every day | Morning check, today's subjects checklist, word of the day + "use yesterday's word", 3 test-prep questions, skill self-check, close the day | ✅ alone · ⚠ test prep is the hard part (by design) | **Live**: schedule, his four banks · **frozen** fallbacks | No switch | 5–6 · snake look | ✅ its weekday |
| **Daily Grams** | every day | (see Ellis) | ✅ alone | | | | ✅ |
| **Draw & Imagine** | Lincoln · after the last day | One prompt + a big doodle box | ✅ alone | Prompt set rotates by week | No switch (stays even with brain breaks off) | 3–8 · none | Any day |
| **End of Week** | Lincoln · weekly | Skill check, read the passage and answer 2 questions, one win, proud of, goal for next week | ✅ alone · ⚠ passage questions are test prep | **Live**: this week's ✨ story if you made one, else one of 3 frozen passages (live: stories exist for weeks 11 and 18 only) | No switch | 5–8 · none beyond the passage | Last day ✅ |
| **Teaching Companion 1–2** + Daily Grams keys | parent book · weekly | — | — (for Mom) | Live: answers, word details, passage, running-record grid | No switch | 5–6 | Your device |

## 1.6 Pages every notebook can carry (shared builders)

| Page (kid sees) | Who / how often | What the child does | Alone? | Content from | Switch today | Fits · tied to | Tablet |
|---|---|---|---|---|---|---|---|
| **Unit cover** | any kid · the week a unit starts | "This book belongs to", days to tick, "draw what you already know" | 👤 PK–K grown-up reads · ✅ 1st up alone | **Live**: the unit and its days | The unit's "in the kids' notebooks" switch — **one switch for every kid in that unit** | all bands · kid's colours | Any day |
| **Unit — This Week / Your Journey** (1–2 pages) | any kid · every week the unit is on | Reads this week's cards (pictures, short facts), learned / coming next, a challenge box, "this week we will…" list | 👤 PK–1 grown-up reads the facts · ✅ 2nd up alone | **Live**: one deck of the unit, the kid's card stages, the unit's days | Same unit switch | written once for every age — the same page for a 4-year-old and a 6th grader | Any day (day chips only add a 📌 line) |
| **Unit activity page** | any kid · while queued | Do the activity; "What I did", "One thing I learned" | 👤 most activities need a grown-up (crafts, snacks, outings) | **Live**: your queued activity; lines sized by the kid's band (little / early / middle / upper — from the Family grade) | Queued per kid from the unit | **already band-aware** | Any day |
| **Unit closing pages** (2) | any kid · the week a unit ends | Circle what you know, favourite part, rate it, glue a photo | ✅ alone from 1st · 👤 photo with a grown-up | **Live**: the unit's cards | Same unit switch | all bands | Any day · **glue a photo = paper** |
| **United States Path stage page** | kids on the US Path · weekly | One practice page per stage (colour the flag, holidays, famous Americans, how a bill becomes law, colonies map, Bill of Rights, presidents, battles timeline, civics questions) | 👤 PK–1 with a grown-up · ✅ 2nd up alone | **Live**: the stage and the kid's cards; some parts change by grade (from the unit's grade) | US Path enrolment + unit switch | **already grade-aware** (PK–8) | Any day |
| **Spelling** | any kid enrolled in All About Spelling · weekly | Write each word three times; practice words twice | ◑ writing alone · review days need a listener | **Live**: the spelling lesson and missed words | 📓 row on the **Units tab** (All About Spelling ▸ kid): off / all / just missed · Practice Words | 1–8 · prints "Week week12" (small bug) | Any day |
| **Starter page** (no custom notebook) | other families' school-age kids | Nothing — "Nothing to print yet; turn things on…" | — | — | — | — | Any day |
| **Combined Parent Guide** cover + dividers | Howe only · on request | — | — (for Mom) | Kid names and grades **typed** ("Lincoln · 6th Grade") | Button | — | — |

## 1.7 Cross-overs and twins

**Pages that would serve other grades almost as they are** [fact for what's in the code, my read for "almost"]:

| Page | Exists for | Could also serve | What stands in the way |
|---|---|---|---|
| **Notes & Scratch** | Ellis | Lucy, Lincoln, Taylor — any 1–8 | nothing; it is only missing from their lists |
| **Money & Life** | Ellis, Lincoln (same page) | 3–8; a coins version for 1–2 | chore list picked by kid name; change problems never change |
| **Memory & Civics** | Ellis, Lincoln (same page) | 3–8 | none in the code; a 1–2 version would need fewer items |
| **Wilderness Skills** | Lincoln | Ellis, Taylor (3–8) | only on Lincoln's list |
| **All About Me** (big-kid) | Ellis, Lincoln | 3–8 | grade word comes from the look |
| **All About Me** (1st) | Lucy | K, 1–2 — Julian next year | built inside Lucy's notebook only |
| **Months of the Year** | Lucy | K, 1–2 | built inside Lucy's notebook only |
| **Calendar — Days & Seasons** | Pre-K looks | K; a warm-up for early 1st | none — only Pre-K notebooks can print it |
| **This Month** | Pre-K looks and Lucy (two builds) | PK, K, 1–2 | two separate pages; see twins |
| **ABC Sing-Along** | Pre-K looks | K | none |
| **Lincoln's brain breaks** | Lincoln | Ellis, Taylor (3–8) — would replace Ellis's frozen set | snake labels and riddles; answers printed on the page |
| **Unit activity, US Path** | everyone | already band-aware | — |

**The same idea built more than once:**

| Idea | Built as | Plain difference |
|---|---|---|
| **This Month** | Pre-K "find today, X it off" · Lucy's "calendar questions" | same month grid, different task per age — really **one page with two levels** |
| **All About Me** | the boys' (with memory-test weeks) · Lucy's (simpler) | one page, two levels |
| **Weekly overview** | Lincoln's · Ellis's · Lucy's (and the Pre-K cover does the same job) | schedule + pace + "this week" — four builds of one idea |
| **End of week** | Lincoln's End of Week · Lucy's Wrap-Up · the bottom half of Ellis's creative page | one reflection page, three builds; Pre-K has none |
| **Brain breaks** | Lincoln's made-fresh puzzles · Ellis's frozen five · Lucy's uploaded art | three different ways; only Lincoln's changes each week |
| **Creative page** | Lincoln's Draw & Imagine · Ellis's Mission Story · Lucy's Creative Page | prompt + drawing space, three builds |
| **Parent guide** | one per notebook (5) | expected — each tells you about that notebook |

---

# Part 2 — What each kid has switched on today (live, GET only, 11/23)

"Unset" = you have never touched that switch, which means **on** (that's how the code reads a missing switch) [fact].
Days = the 📌 reminder days.

| Page / switch | Julian | Lucy | Ellis | Lincoln |
|---|---|---|---|---|
| ABC Sing-Along | on · M–F | — | — | — |
| Calendar — Days & Seasons | on · M–F | — | — | — |
| This Month | on · M–F | on · Tue | — | — |
| Months of the Year | — | on · Mon | — | — |
| All About Me | — | on · Wed | on · Mon | on · Mon |
| My Words | — | **unset (on)** | — | — |
| Money & Life | — | — | on · Tue | on · Tue |
| Memory & Civics | — | — | on · Wed | on · Thu |
| Notes | — | — | on · Thu | — |
| Wilderness | — | — | — | on · Wed |
| Brain Breaks | no switch | no switch | no switch | **OFF** |
| Daily Grams | — | — | on | on |
| Review slots (🔁) | 2 | unset (2, read by her notebook) | — | — |
| Level switches (Pre-K) | unset (his built-in level: all off) | — | — | — |
| Look | unset (dinosaurs, his own) | one look | one look | one look |
| Units on days | NC Snakes · Fri | NC Frogs · Thu | Transformers · Fri | none set |
| 🔒 Personal info saved | — | yes | yes | yes |

Also read [fact]: the ½-inch binding margin is **on** for everyone. Units switched **off** for notebooks: Language Arts,
Letters Path, Word Roots, All About Spelling, Math Fluency Path, Shapes Path. Lucy's uploaded art (colouring, dot-to-dot,
maze, paper dolls) is **not in the database** — it is kept on one device, so I could not see it. Lincoln's ✨ stories
exist for weeks 11 and 18 only.

**[my read]** The days you chose are spread one page per day for the three older kids — you are already using the day
chips as a weekly rota. Julian's three pages are on every day, which matches how a 4-year-old's calendar routine works.

---

# Part 3 — The pick-list: "shown and picked from when that grade level is chosen"

## 3.1 The page library — one catalogue entry per page

Each page gets one entry. The entry is **data** (a list), not a new screen. Every notebook, every family, reads the same
list. Its fields:

| Field | Plain meaning |
|---|---|
| **id** | A name that never changes. **For pages that already have a switch, it is the switch's own key** (`allAboutMe`, `moneyLife`…) so nothing you set is lost. |
| **name** | What the kid sees. |
| **fits** | The bands it suits — several = a cross-over. |
| **suggested** | For each band it fits: suggested **on** or **off**. |
| **how often** | Every day · weekly · every other week · once a month · once (a unit's cover). And which day, where that makes sense. |
| **alive from** | What it needs from the app to change week to week (schedule, decks, the date, your settings). "Frozen" if nothing yet. |
| **minutes** | About how long it takes a child at that band [my read — R2 in the 11/23 study is still open]. |
| **complements** | What it adds that the drills and other pages don't — so two pages never do the same job. |
| **alone?** | ✅ alone · ◑ mostly alone · 📖 a grown-up reads it · 👤 with a grown-up — per band, because a page a 1st grader needs read aloud is one a 3rd grader does alone. |
| **warm-up or hard** | ⚠ when it is a stretch. Hard is allowed where it is test prep on purpose; it is never the default for a warm-up slot. |

**The catalogue as it stands today** — existing pages only; the sister session adds the missing ones. Bands: **PK · K ·
1–2 · 3–4 · 5–6 · 7–8**. ● suggested on · ○ fits, suggested off · blank = doesn't fit as written. Bands, minutes and
the Alone column are [my read]. **The rule used:** above Pre-K, a page is suggested **on** only if a child of that band
can do it alone (✅, or ◑ where the grown-up part can be skipped); 📖 / 👤 pages are **off by default** and carry their
mark in your list. Pre-K pages are done with you, so they are on by default anyway. A page a kid **already has** keeps
printing as it does today whatever this table suggests (see 3.2).

| id | Name | Alone? | PK | K | 1–2 | 3–4 | 5–6 | 7–8 | How often | Alive from | Min | Complements (doesn't repeat) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `daily` | Daily Page | PK 👤 · 1–2 ◑ · 3–8 ✅ | ● | ● | ● | ● | ● | ● | every day | schedule, decks, banks | 10–25 | the spine — always on, not in the picker |
| `cover` | Cover ("This week I'm learning") | PK 👤 · K ✅ (look + draw) | ● | ● | | | | | weekly | this week's picks | 3 | names the week's targets once |
| `weekly` | Weekly Overview | 1–2 📖 · 3–8 ✅ | | | ○ 📖 | ● | ● | ● | weekly, Monday | schedule, pace | 5 | the week at a glance — the drills don't show this |
| `abc` | ABC Sing-Along | PK 👤 · K ✅ once taught | ● | ● | | | | | weekly | this week's letters | 3 | singing + pointing; the drill only shows one letter |
| `daysSeasons` | Calendar — Days & Seasons | 📖 grown-up reads | ● | ○ 📖 | ○ | | | | weekly | frozen | 3 | routine talk; no drill covers it |
| `thisMonth` | This Month | PK 👤 · K–2 ✅ once taught | ● | ● | ● | | | | weekly | the date | 3 | find today, count to it |
| `months` | Months of the Year | ✅ once taught | | ○ | ● | | | | once a month | the date | 4 | month order; no drill covers it |
| `allAboutMe` | All About Me | ✅ · a grown-up checks | | ○ | ● | ● | ● | ● | every other week | your personal info | 5 | safety facts by heart |
| `myWords` | My Words | ✅ | | ○ | ● | | | | weekly | Sight Words + Spelling decks | 5 | **reviews drill trouble in a new way** — writing what the drill only shows |
| `spelling` | Spelling | ◑ review days need a listener | | | ○ | ○ | ○ | ○ | weekly | spelling unit + misses | 10 | written practice (the 11/23 study §21 says change its form) |
| `moneyLife` | Money & Life Skills | ✅ | | | ○ | ● | ● | ● | weekly | skill of week rotates; rest frozen | 10 | real-world money; no drill covers it |
| `memoryCivics` | Memory & Civics | ◑ reciting is to a grown-up · ⚠ Preamble | | | | ● | ● | ● | weekly | states rotate; President from US Path | 10 | recite and recall — complements the US Path deck, not a repeat of it |
| `wilderness` | Wilderness Skills | ✅ (knots need a rope) | | | | ○ | ● | ● | weekly | skill rotates; rest frozen | 10 | hands-on skills |
| `notes` | Notes & Scratch | ✅ | | | ○ | ● | ● | ● | weekly | — | — | space to work |
| `brainBreaks` | Brain Breaks | PK 👤 · K–8 ✅ · ⚠ some logic weeks | ○ | ● | ● | ● | ○ | ○ | between days | Lincoln's: new each week · Ellis's: frozen · Lucy's: uploaded art | 5 each | the fun part; logic, not drill |
| `creative` | Creative / Draw & Imagine | ✅ | | ● | ● | ● | ● | ○ | weekly, last day | prompt rotates (Lincoln, Lucy) | 10 | making, not recalling |
| `endOfWeek` | End of Week | 1–2 📖 · 3–8 ✅ · ⚠ Lincoln's passage = test prep | | | ○ 📖 | ● | ● | ● | weekly, last day | the week's subjects | 10 | looking back; the drills don't ask "how did it go" |
| `dailyGrams` | Daily Grams | ✅ | | | | ● | ● | ● | every day | the book | 10 | the workbook page itself; test-style grammar |
| `paperDolls` | Paper doll + outfit | PK 👤 (scissors) · K–2 ✅ | ○ | ○ | ○ | | | | weekly, when art is loaded | uploaded art | 10 | cutting (paper only) |
| `unit` | Unit pages (cover, this week, activity, closing) | PK–1 📖 · activity pages 👤 · 2–8 ✅ otherwise | ● | ● | ● | ● | ● | ● | while a unit runs | the unit | 5–15 | stays with the **Units** dial, shown in the count only |
| `usPath` | US Path stage page | PK–1 👤 · 2–8 ✅ | ● | ● | ● | ● | ● | ● | while on the path | the stage | 10 | already band-aware; Units dial |

`daily`, `unit` and `usPath` are **listed** so the page count is honest, but they are switched elsewhere (always on;
the Units dial). New ids (`cover`, `weekly`, `spelling`, `creative`, `endOfWeek`, `dailyGrams`, `paperDolls`) are new
names for pages that print today with no switch.

## 3.2 What you see

When a kid's level is set (from the `nb-one-level` session's grade), the picker shows **that band's pages first**, in
three groups:

1. **Suggested for this grade — on** (unless you turned it off).
2. **Suggested for this grade — off** (fits, but not a default).
3. **From another grade** — folded away under one line; open it to pick a page from a neighbouring band.

Each row: on/off · a how-often choice where it makes sense (weekly / every other week / once a month) · the day chips
you already use · one line "what this page is" · minutes · a mark when the page is not a do-it-yourself page:
**📖 a grown-up reads it** or **👤 with a grown-up**, and **⚠ hard** when it is a stretch rather than a warm-up.
Above Pre-K, the "suggested on" group holds only pages a child can do alone; 📖 / 👤 pages sit in "suggested off" so
the notebook stays something the kids do by themselves unless you choose otherwise.

**Changing the level never drops a page you turned on by hand.** It shows a box: *"6th grade suggests: + Wilderness,
+ End of Week. 4th-grade pages you have on stay on."* Nothing changes until you tap **Use these**. [design]

**How "by hand" is known** [fact + design]: today a page you have never touched has **no saved record** and reads as
on. A page you tapped has a record. So: **record = your choice, kept; no record = the band's suggestion.** One catch,
and the most important rule of the build: **for a kid's existing pages, "no record" must keep meaning "on"** — or
Lucy's My Words (unset today) would vanish. New pages from another grade are the only ones whose "no record" means off.

### Mock-up — a Pre-K kid (Julian)

```
📄 PAGES IN THIS NOTEBOOK                     Pre-K · this week ~9 pages ▓▓▓▓▓▓▓▓▓░ of ~10
 always  Daily Page · every school day (5)                         ~10 min each
 always  Cover                                                     ~3 min

 SUGGESTED FOR PRE-K                (the littlest level — every page is done with you 👤)
 [●] 🔤 ABC Sing-Along       weekly   M T W Th F    sing it, point to this week's letters
 [●] 🍂 Days & Seasons       weekly   M T W Th F    days song, today's weather, the season
 [●] 🔎 This Month           weekly   M T W Th F    find today, count up, X it off
 [○] 🧠 Brain Breaks         —        (off)         a maze or dot-to-dot between days

 ▸ From another grade (4)   All About Me · Months of the Year · Creative page · Paper dolls

 📚 Units (set under Units): NC Snakes · Fri, Rocks & Gems — counted, not switched here
```

### Mock-up — a 1st grader (Lucy)

```
📄 PAGES IN THIS NOTEBOOK              1st–2nd · this week ~19 pages ▓▓▓▓▓▓▓▓▓▓▓ of ~16  ⚠ over
 always  Daily Page (5) ◑ phonogram with you
 today   Weekly Overview 📖 · End of Week 📖   (no switch yet — step 4 adds one; they keep printing)

 SUGGESTED FOR 1ST–2ND
 [●] 📅 Months of the Year   once a month ▾   [M] T W Th F   sing the months, ⭐ this month
 [●] 🗒️ This Month           weekly ▾         M [T] W Th F  "today is the __", calendar questions
 [●] 🙋 All About Me          every other wk ▾ M T [W] Th F  name, address, phones — by heart
        🔒 personal info ▸
 [●] 🔤 My Words              weekly           —             her sight and spelling words to write
 [●] 🧠 Brain Breaks (4)      between days                   dot-to-dot · colour · mirror · maze
        art for these pages: 📎 colouring · dot-to-dot · maze (on this device)
 [●] 🎨 Creative Page         Friday
 [○] 📝 Notes & Scratch       weekly

 ▸ From another grade (5)   Days & Seasons (K) · ABC (K) · Money & Life (3–4) · Paper dolls · …

 📚 Units: NC Frogs · Thu, Cats — counted      📝 Spelling — set on the spelling unit ▸
```

### Mock-up — a 6th grader (Lincoln)

```
📄 PAGES IN THIS NOTEBOOK              5th–6th · this week ~25 pages ▓▓▓▓▓▓▓▓▓▓▓ of ~22  ⚠ over
 always  Daily Page (5) · Weekly Overview · End of Week · Draw & Imagine

 SUGGESTED FOR 5TH–6TH
 [●] 🙋 All About Me          every other wk ▾ [M] T W Th F
 [●] 💰 Money & Life          weekly          M [T] W Th F
 [●] 🏕️ Wilderness Skills      weekly          M T [W] Th F
 [●] 🇺🇸 Memory & Civics       weekly          M T W [Th] F   ◑ recite to you · ⚠ Preamble
 [ ] 🧠 Brain Breaks (4)      between days     (you turned these off)
 [○] 📝 Notes & Scratch       weekly
 [●] 📝 Daily Grams            every day       Day 15 → ▸ settings

 ▸ From another grade (2)   Creative page (3–4) · …

 📚 Units: 6 units — counted        📝 Spelling — set on the spelling unit ▸
```

Counts in the mock-ups are [my read] from the order the code prints pages, not measured; unit pages are estimated.

## 3.3 The page-count meter

A small bar at the top: **pages this week** and **about how long** they take, against a **suggested ceiling** for the
band. It warns; it never blocks.

Suggested ceilings per week [my read — the research has no good numbers for seat work by age (11/23 study §10), so
these are starting points to adjust after you watch a week]:

| Band | Pages a week | Minutes a day (notebook only) |
|---|---|---|
| PK | ~10 | 10–15, with you |
| K | ~12 | 15 |
| 1–2 | ~16 | 15–20 |
| 3–4 | ~20 | 25 |
| 5–6 | ~22 | 30 |
| 7–8 | ~22 | 30–35 |

**Today, counting pages in the order the code prints them (not rendered), student book only:**
Julian about 9 + unit pages · Lucy about 18 + unit pages + paper dolls · Ellis about 21 + unit pages · Lincoln about 17
+ the pages of 6 units [fact for the order, my read for unit page counts]. **[my read]** Lucy, Ellis and Lincoln sit
near or past a sensible ceiling. For Lucy and Ellis much of the weight is pages with **no off switch** (her four brain
breaks, his five); for Lincoln it is units.

## 3.4 Where it lives — one home

The picker sits **under the Level dial** of the one "Customize this notebook" home that `nb-looks` is designing. I design
only the picker; it plugs in as one section of that home and reads the kid's band from `nb-one-level`.

**Controls it replaces or absorbs** (one home per control):

| Today's control | Where it is | What happens to it |
|---|---|---|
| 📄 **Extra pages** card (on/off + day chips) | Notebook tab | **Replaced** by the picker. **Same storage** (`notebookSettings/<kid>/extraPages/<key>`), same keys. |
| 🔒 **Personal info** form | Notebook tab | Moves **under the All About Me row** (it only feeds that page). Storage unchanged. |
| 🎨 Lucy's **art uploads** (colouring, dot-to-dot, maze, dolls) | Notebook tab, Lucy only | Moves **under the Brain Breaks / Paper dolls rows**, for any kid whose page uses art. Storage unchanged (on this device). |
| 📝 **Daily Grams** card | Notebook tab | Becomes the **Daily Grams row**; its start-day stepper opens from the row. Storage unchanged. |
| 📓 **Spelling** row (off / all / missed · Practice Words) | Units tab ▸ All About Spelling | **Stays where it is** (it belongs to the spelling unit). The picker shows a Spelling row that reads it and jumps there. |
| Unit "in the kids' notebooks" switch + unit day chips | Units tab · Notebook tab unit cards | **Stays with the Units dial** (§15 of the 11/23 study). The picker only counts those pages. |
| Pre-K **level switches** (little letters, find-it, teens, Shapes Path, skip no-school days) | 🎨 Look card | They change what is **on** a page, not which pages print — they stay in the **Level dial**, right above the picker. |
| 🔁 **Review slots** stepper, 📌 planner | Notebook tab | Stay — they belong to the **Struggles** dial. |
| ✨ **Story** button (Lincoln) | Notebook tab | Stays — it feeds the End of Week page; the End of Week row can link to it. |
| ½" **binding margin** | Notebook tab, all kids | Stays — it is a print setting, not a page. |
| "Notebook page" choice in the brain-break picker (Lincoln, Ellis, Lucy only) | Brain Breaks feature | Not a notebook page switch; left alone, noted. |

**Build on, don't duplicate** [fact]: the Extra pages switch already does on/off + days and is already read by every
notebook through one helper. The picker is that switch with (a) one list for everyone instead of one per kid, (b) the
band groups, (c) a how-often field.

## 3.5 What it needs from the sessions in flight

| From | What | Why the picker needs it |
|---|---|---|
| `nb-one-level` | `ctx.grade` / `ctx.gradeBand` for every notebook | to pick which band's suggestions to show, and (later) which version of a twin page to print |
| `nb-today-list` | `data-nb-day` and `data-nb-name` on every page | the name **is** the library id (so the count is exact); the day lets a page you put on Friday sit in Friday on the tablet, instead of "Any day" |
| `nb-looks` | the "Customize this notebook" home | where the picker goes |
| `nb-needs-card` | the needs list per kid | later: a page can say "complements the needs list" honestly |
| `nb-pages-by-grade` | the missing pages, specified | they become new catalogue entries — no new switch, no new screen |

## 3.6 Build order — small steps, each its own yes

| Step | What | What changes on screen / paper | Risk |
|---|---|---|---|
| **1. The list** | The library as data in `notebooks.js`, plus a test that every page a notebook prints has an entry (by its `data-nb-name`). | **Nothing on screen or paper.** | lowest |
| **2. See it** | A read-only "Pages in this notebook" list + the meter, for each kid, inside the Customize home. | You see the list and the count. **No page prints differently.** | low |
| **3. The picker** | The Extra pages card becomes the picker: same switches, grouped by band, "from another grade" folded away. Only pages that already exist **for that kid** can be switched. | A new-looking card. **Prints the same until you tap something.** | low |
| **4. Off switches for the always-on** | A switch for Ellis's brain breaks, Lucy's brain breaks, Lucy's creative page, Lucy's Weekly Overview and End of Week (both 📖 for a 1st grader), the score tables. Unset = on. | Nothing changes until you turn one off. | low |
| **5. Cross-overs that need no rewrite** | Notes for any 1–8 kid; Wilderness, Money & Life, Memory & Civics, All About Me (big-kid) for any 3–8 kid; Days & Seasons, ABC, This Month for any PK–K kid. Each new to a kid = **off** until you turn it on. | New rows in "From another grade". Nothing prints until you pick. | low–medium — each page must be measured in the new kid's look |
| **6. How often** | Every other week / once a month for the pages where it fits. | Fewer pages in weeks you choose. | low |
| **7. Twins become one page with levels** | One at a time, This Month first (Pre-K and 1st share a grid), then All About Me, End of Week, Weekly Overview, Creative, Brain Breaks. | The page looks the same for the kid who has it today; a new band gets the right level. | medium each — the kid's page must stay byte-for-byte, test-pinned |
| **8. Starter notebook gets the picker** | Other families' school-age kids can pick from the library (with the Standard notebook, study step 5). | Taylor, Zuri and others get pages. | medium |
| **9. Tablet days** (needs `nb-today-list`) | A page put on a day sits in that day on the tablet. | The Today list includes it. | medium |

## 3.7 The smallest change that lets each frozen or one-kid page cross over

| Page | Tied to | Smallest change [my read] |
|---|---|---|
| ABC Sing-Along | Julian's footer "Julian Howe" (his look only) | footer from the kid's name, like the other looks already do |
| Calendar — Days & Seasons | nothing | add it to the list for K; done |
| This Month (two builds) | — | one page, two tasks: PK/K "find today", 1–2 "calendar questions" |
| Months of the Year | built inside Lucy's notebook (her colours) | lift it out to take the kid's colours, like All About Me (big-kid) already does |
| All About Me (1st) | built inside Lucy's notebook | same as Months |
| All About Me (big-kid) | grade word from the look | read the grade from `ctx.grade` |
| My Words | reads Lucy's two decks by name | let it read any kid's sight/spelling decks (the needs card already knows which) |
| Money & Life | chore list picked by kid name; change problems typed | chore list by band; change problems made fresh each week, sized by band |
| Memory & Civics | nothing | add it to the list |
| Wilderness | Lincoln's list only | add it to the list |
| Notes | Ellis's list only | add it to the list |
| Lincoln's brain breaks | 🐍 labels, snake riddles; answers on his page | labels from the look; answers to your page (a fix the 11/23 study already lists) |
| Ellis's brain breaks | frozen Autobot puzzles | replace with Lincoln's made-fresh puzzles in Ellis's look (11/23 study: "brain-break pool") |
| Lucy's brain breaks | her uploaded art, her name | art per kid; name from the kid |
| Creative pages | three builds; "Amazing job, Lucy!" | one prompt + draw page, prompts by band, name from the kid |
| End of Week | Lincoln's passage; Lucy's blends and subtraction | one reflection page; the "what I practised" box fills from that kid's week |
| Weekly Overview | test-score tables typed in (Lincoln March 2026, Ellis Aug 2026) | scores out of the code (or off); the rest is already schedule-driven |
| Unit pages | same page for every age | already planned in the 11/23 study (step 10, "units that practice") |

---

# Part 4 — Holes you can see from the code alone

(The sister session covers what each grade **should** have. This is what is visibly absent or awkward.)

### Bands missing a kind of page their neighbours have [fact]

| Kind of page | Has it | Missing at |
|---|---|---|
| All About Me | 1–2 (Lucy), 3–6 (boys) | **PK, K** |
| Calendar / month page | PK, K, 1–2 | **3–4 and up** (no month or planner page for the boys) |
| Weekly overview | 1–2, 3–6 | PK has the cover instead (fine); **K–2 in another family** gets nothing (starter) |
| End of week | 1–2, 5–6, (3–4 inside the creative page) | **PK** (daily faces only) · **3–4 as its own page** |
| Notes | 3–4 | **1–2, 5–6** |
| Wilderness | 5–6 | **3–4, 7–8** |
| Money & Life | 3–6 | **1–2** (coins, counting money) |
| Brain breaks | 1–2, 3–4, 5–6 | **PK** (the path tracing on the daily page plays this part) |
| Anything beyond units and spelling | PK–6 | **7–8** (starter notebook only) |
| A "how-often" choice | none | **everywhere** — every extra page is weekly or off |

### Against what the notebook is for [my read]

| Her purpose | What the pages do today | Hole |
|---|---|---|
| **Done alone** (above the littlest) | 3rd–6th: nearly every page ✅ | **1st–2nd:** Weekly Overview and End of Week need reading aloud; the daily phonogram step is said to a grown-up. **K:** no notebook of its own (the Pre-K engine with switches); Days & Seasons needs reading. |
| **Fun, not hard — a warm-up** | brain breaks, creative pages, calendar pages | Lucy's daily subtraction is a stretch (not on her drills, past 5); Ellis's brain breaks are fun but identical every week; Lincoln's has no light week — logic puzzle and sudoku can be hard |
| **Get ready for the test** | boys' three test-prep boxes, Daily Grams, Lincoln's passage | nothing at 1st–2nd (the 11/23 study says listen-and-pick practice from about February); Ellis has no reading passage |
| **Review drill trouble in a new way** | Julian's 🔁 on the daily page; Lucy's sight word + My Words | **no page at all for Ellis or Lincoln**, and no extra page in the library does it — it lives on daily pages only. The "Practice Again" block (11/23 study step 4) is the missing page; it belongs in this library as its own entry once built. |

### Pages with no off switch [fact]

Cover (Pre-K) · Weekly Overview (Lincoln, Lucy) · Ellis's weekly page · **Ellis's 5 brain breaks** · **Lucy's 4 brain
breaks** · Lucy's Creative Page · Lincoln's Draw & Imagine · Ellis's Mission Story · End of Week (Lincoln, Lucy) · paper
dolls (on whenever art exists) · every parent page · the daily pages (expected).

### Switches that show for one kid only [fact]

| Switch | Only for |
|---|---|
| Brain Breaks on/off | Lincoln |
| Wilderness | Lincoln |
| Notes | Ellis |
| Months of the Year, My Words | Lucy |
| ABC, Days & Seasons | Pre-K notebooks |
| Art uploads | Lucy |
| ✨ Story | Lincoln |
| The four banks, answer check | Lincoln, Ellis |
| Personal info form | Lincoln, Ellis, Lucy (others are told the pages "come straight from **his** drills") |
| Review slots stepper | Julian (another session is widening it) |
| 📌 Planner | Julian, Caleb's look |

**And one switch that reaches every kid at once:** a unit's "in the kids' notebooks" switch is per unit, so a unit two
kids share is on for both or off for both [fact].

### Names, dates and grades typed into pages [fact]

- Test-score tables: Lincoln **March 2026**; Ellis **Aug 2026** (weekly page and parent page).
- "J is for **Julian!**" in the letter words; "Julian Howe" footer; "**Julian's** Grown-Up Guide" with "he".
- "Amazing job, **Lucy**!", "Lucy Howe · Creative Page", "Pace check — where **Lucy** stands", "Not for Lucy".
- Lincoln's header says **6th Grade**; the notebook picker label says **5th**.
- Ellis's parent page: his percentiles typed in.
- Combined Parent Guide: names and grades typed.
- "LOE B" typed on Lucy's daily page; "*My Side of the Mountain*" on Wilderness.
- Footers say "Howe Academy" on many pages (worth checking for the other families' copies).
- The Spelling page prints "Week week12" (small bug, already listed 11/23).

### Small things noticed along the way (not changed)

- The Extra pages save **does not check the safe test mode** (`?dryrun=1`) — a tap there writes live [fact].
- Lucy's art lives **on one device** only; another device builds her brain breaks with "coming soon" placeholders [fact
  from the code: stored in that device's memory; the database node is empty].
- Extra-page day chips only add a 📌 line; they don't move the page in the book or on the tablet [fact].

---

## Questions for you (each has a default)

1. **The three groups** (suggested on · suggested off · from another grade, folded away) — is that how you want to see
   them? *Default: yes.*
2. **When you change a kid's grade,** offer the new grade's pages and wait for your tap — never switch anything by
   itself? *Default: yes; pages you turned on by hand always stay.*
3. **The page ceiling:** a warning only, never a block? And are the starting numbers in §3.3 about right?
   *Default: warning only; start with those numbers and adjust after a week.*
4. **How often:** offer "every other week" and "once a month" for All About Me, Months of the Year, Money & Life,
   Wilderness and Memory & Civics? *Default: yes; everything else stays weekly.*
5. **Who picks pages:** you only, or can a kid ask for one? *Default: you only; a kid sees their Today list.*
6. **Brain breaks for Ellis and Lucy** — give them an off switch? *Default: yes, and they stay on until you turn them
   off.*
7. **Twins** (This Month ×2, All About Me ×2, end of week ×3, weekly overview ×3, creative ×3) — fold into one page
   with levels, one at a time? *Default: yes, This Month first; each kid's page must print exactly as it does today.*
8. **Unit switch per kid** (today one switch covers every kid in the unit) — fix it in the Units dial, not here?
   *Default: yes, in the Units dial, later.*
9. **Test-score tables** typed into Lincoln's and Ellis's weekly pages — take them out, or keep until real scores can
   be entered? *Default: keep, add an off switch in step 4.*
10. **Start with step 1** (the list as data — nothing changes on screen or paper)? *Default: yes.*
11. **Which level is "the littlest"** — Pre-K only, or Pre-K and Kindergarten? It decides whether K's suggested pages
    must be do-it-alone. *Default: Pre-K only; K pages are suggested on when a child can do them alone once you have
    shown them the first time (ABC, This Month, brain breaks).*
12. **Lucy's Weekly Overview and End of Week** need someone to read them to her. Keep them as they are, or (after step 4
    gives them a switch) turn them off until she reads more? *Default: keep them on — they print today, and the rule
    never removes a page a kid already has.*
13. **Hard pages in a warm-up notebook:** mark them ⚠ in your list and leave them on where they are test prep (the boys'
    three boxes, Lincoln's passage), but treat Lucy's subtraction as a page to fix, not keep? *Default: yes — Lucy's
    math is already piece B in the 11/23 study.*

---

## Appendix — code names and line numbers (origin/main 8e88aa85; `nb` = notebooks.js, `ih` = index.html)

**Switch catalogue and helpers**
- `EXTRA_PAGE_CATALOG` nb 228 (lincoln: allAboutMe, moneyLife, wilderness, memoryCivics, brainBreaks · ellis: allAboutMe,
  moneyLife, memoryCivics, notes · lucy: months, thisMonth, allAboutMe, myWords · julian / caleb: abc, daysSeasons,
  thisMonth). `PREK_EXTRA_PAGES` nb 1598 (themed Pre-K kid with no catalogue entry).
- `xpConf` / `xpOn` nb 259–260 — missing config = **on**. `xpForDay` 262, `unitsForDay` 270, `pagesForDay` 275,
  `xpStrip` 277 (the 📌 line).
- `notebookOptions` nb 2098 → `{looks, current, prek, levels, extraPages}`; a kid with no notebook and no Pre-K spec gets
  `extraPages: []`. Exported as `HoweNotebooks.extraPageCatalog` nb 6687; `HoweNotebooks` nb 6682.
- App side: `nbXpCfg` ih 50047, the save just below it (ih ~50048–50054, writes `notebookSettings/<kid>/extraPages/<key>`
  with **no `_dryRun()` check**), `nbXpToggle` ih 50893, `nbXpDay` ih 50894. Card built in `renderNotebook` ih 57375
  (Extra pages block ~57605–57629; page assembled ~57680–57709).
- `NB_KIDS` ih 49954 (`aam:true` for lincoln, ellis, lucy → personal info form ih 57393–57412; others get the "his
  drills" line ih 57413). Personal info saved by `nbSavePersonal` ih 50911 to `notebookPersonal/<kid>`.
- `PK_LEVELS` nb 1896, `JU_LEVEL` nb 1497, `CB_LEVEL` nb 1870; app `nbLevelOf` ih 49986, `nbSetLevel` ih 50001,
  `nbGradeOf` ih 49992, `nbLookOpts` ih 49993.
- `GENERATORS` nb 6275 (labels "Lincoln (5th 🐍)" etc.). `BB_NB_KIDS` ih 11710 (brain-break "notebook page" choice).

**Generators and page builders**
- Pre-K: `generatePreK` nb 1500 (order: cover, abc, daysSeasons, thisMonth, daily ×n, units, spelling; parent guide).
  `juPageCover` 1058, `juPageAbc` 1106 (`JU_P` footer "Julian Howe" ~1104), `juPageDaysSeasons` 1144 (label
  "Calendar"), `juPageMonth` 1199, `juPageDaily` 1217, `juPageParent` 1425, `pkPageParent` 2020, `cbPageParent` 1813.
  `JU_LETTER_WORDS` nb 200 ("J: Julian!").
- Lincoln: `generateLincoln` nb 4338 (order: weekly, bb0, allAboutMe, moneyLife, wilderness, memoryCivics, units,
  spelling, (daily · DG · bb)×4, daily · DG · creative, end of week; companion 1–2 + DG keys). `LINCOLN_CONFIG` nb 2163
  (grade "6th Grade" 2165). `lnDailyPage` 2519, `lnWeeklyPage` 2661, `lnEndOfWeekPage` 2741, `lnCompanionP1/P2` 2829 /
  2906, `lnBrainBreakPage` 3172 (no page label), `lnCreativePage` 3201, `lnIowaScores` 2450.
- Shared enrichment: `enShell` 3221 (no page label), `enPageAllAboutMe` 3268 (memory-test mode on even weeks),
  `enPageMoneyLife` 3337 (`EN_LIFE_SKILLS` keyed by kid name; change problems fixed), `enPageWilderness` 3388,
  `enPageMemoryCivics` 3424, `enPageNotes` 4525. `unitMonarchyPages` 3480 has no caller.
- Ellis: `generateEllis` nb 5089 (order: weekly, bb0, allAboutMe, moneyLife, memoryCivics, notes, units, spelling,
  (daily · DG · bb)×4, daily · DG · creative; no brainBreaks switch). `ellBrainBreakPage` 4539 (static `ELL_WS_GRID`
  ~4531), `ellWeeklyPage` 4601, `ellDailyPage` 4721, `ellCreativePage` 4856, `ellParentPage1/2` 4939 / 4999.
- Lucy: `generateLucy` nb 6187 (order: weekly review, months, thisMonth, allAboutMe, units, spelling, (daily · back page)
  ×5, end of week, My Words, paper dolls; companion). `luPageWeeklyReview` 5189, `luPageMonth` 5311, `luPageMonths`
  5341, `luPageAllAboutMe` 5366, `luPageDaily` 5413, `luPageBb1` 5280, `luPageBb2Coloring` 5570, `luPageBb3` 5615,
  `luPageBb4` 5686, `luPageCreative` 5725, `luPageEndOfWeek` 5777, `luPageTeachingCompanion` 5862, `luMyWordsPages`
  6161, `luPageDoll` 5270 / `luBlankPage` 5263.
- Starter: `generateGeneric` nb 6256 (GENERICNB block). Combined guide: `combinedParent` nb 6623 (names/grades typed
  6627–6629), `cpCoverPage` 6601, `cpDividerPage` 6590.
- Shared inserts: `spellNbPages` nb 3548 (SPELLPAGE); `unitInsertPages` nb 3860 (+ `ucCoverPages` 3601 UNITCOVER,
  `ukKeepPages` 3778 / `ukClosingPages` 3781 UNITKEEP, `uwOnlyPage` 4034 UNITWEEK, `uapPage` 3694 with `UAP_BANDS`
  3678); US Path `US_NB_STAGES` nb 4318, `usStagePages` 4319, grade from `usNbGrade` 4069; wrapped onto
  `unitInsertPages` ~4335. Daily Grams `dgStudentPage` nb 367 (label "Daily Grams — Day N · Weekday").
- Unit colours `UNIT_INSERT_THEMES` nb 3532.

**Context and data**
- `haNbContext` ih 37721 (personal, passage, Lucy's art via `nbActCurUrl`, dolls, units filtered by `nbInsert!==false`
  ~37765, spelling `nbSpellCtx` ih 76365, banks, Daily Grams `nbDgCfg` ih 50065). Lucy's art: `nbActivities` ih 3193
  (device storage `ha_nb_activities`; the database node is empty).
- Units: `haKidUnits` ih 51993, `renderUnitPages` ih 52355 / `_renderUnitCard` 52356 (day chips ~52375),
  `unitToggleNbInsert` ih 56092 (writes `unitStudies/<id>/nbInsert` — per unit, all kids), `nbUnitDays` ih 50772.
  Spelling switch `nbsKidRowHtml` ih 76414, `nbsSet` ih 76408.
- Tablet day: `nbtDayOf` ih 51295 (weekday in label → that day; "End of Week" → last; any other label → "any"; no label
  → first 160 characters of text), `nbtPageDays` just below; `nbtTabHtml` ih 51655.

**Live reads (GET only, 11/23)** — `notebookSettings/<kid>/{extraPages, unitDays, reviewCap, nbLevel, notebookTheme,
notebookName, dailyGrams}` for julian, lucy, ellis, lincoln; `notebookSettings/bindingMargin`; shallow
`notebookPersonal`, `nbActivities`, `notebookStories/lincoln`; `unitStudies/<id>/nbInsert` for 19 units. Values are in
Part 2.

**Related plans:** PLAN_notebooks_study_2026-11-23.md (§2, §8, §9, §13–§17, Appendix A) · sibling note
`nb-needs-card.md` in the shared notes folder (`HoweNotebooks.reviewDecks`, review stepper for any kid with a readsCap).
