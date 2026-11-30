# Notebook pages by grade — what each level needs, what crosses over, what's missing (2026-11-23)

Your ask (11/23): "have sessions go out with customizable and what we need at grade level for the pages like
calendar, ABC etc that we have and the ones on the boys, and make a plan of what's missing per level and ones that
can cross over grades etc, but they can be shown and picked from when that grade level is chosen."

Your rule the same day: notebooks should "complement their drills and study sessions, not be redundant, and be very
customizable per kid, and to help add extra practice where necessary."

And later: "The idea is notebook will mostly be done by themselves except the littlest level, and be fun not hard,
kinda warm up for the day, but also to prepare and get ready for test, and to review things in a new way that are
troubling for them on the drills section." You also asked me to look at **morning menus** for ideas (§0.2).

**This builds on the deep study** (`PLAN_notebooks_study_2026-11-23.md`): its six bands, its six-part day, its math
picture ladder (§19), its spelling activities (§21), and its test timing (§25). It does not repeat them. That study
covers **the daily page**. This one covers **everything else in the notebook**: the routine, reference and practice
pages.

**Read-only planning. No app code changed. Nothing written to the database. Nothing committed or pushed.**

How it was done: I read `notebooks.js` on live `main` (8e88aa85) for what exists. Six web readers went out: the
grade placements in Common Core and North Carolina's math standards; handwriting, cursive and typing; children's sense
of time, safety facts, chores and planning; reading and writing habits; maps, science, brain breaks and word study;
and morning menus. I checked the key claims against what each reader reported reading.

**Labels.** **[research — strong / moderate / thin]** = from a study, review or practice guide, with how strong it is.
**[standard]** = what North Carolina's or the national standards say (a fact about the standard, not proof it works).
**[convention only]** = what schools or homeschoolers commonly do, with no evidence found either way.
**[fact]** = read in the app's code. **[my read]** = my judgement. Sources and how each was read are in Appendix A.

---

## The short version

1. **Most pages are one idea that grows.** About a dozen page ideas cover all six bands. Each gets six "faces", and
   the child's band picks the face. "Shown and picked from when that grade level is chosen" is then just a list per
   band (Part 5).
2. **Today the pick-list is per kid, not per grade [fact].** Lincoln can pick from 5 extra pages, Ellis 4, Lucy 4,
   Julian 3. **Any other child has none.** Turning that list into a per-band list is the core change.
3. **The biggest missing page is something to read and write about** (1st–8th). Next: **Time** and **Money**. North
   Carolina puts both clocks (hour and half hour) and coins in **1st grade** [standard]. Lucy has neither.
4. **Calendar time is a 1st-grade-and-up job.** For a 4-year-old, a **picture "My Day" strip** does the work a
   calendar can't [research — moderate on time sense; thin on picture schedules]. Julian's "find today" page already
   fits.
5. **Your purpose is the test for every page:** can the child do it alone? Is it a fun warm-up of things already
   taught? Does it quietly get them ready for test formats? Does it review their drill trouble in a new way? Pages
   that fail the first two are off by default or gone (§0.1).
6. **Morning menus** (homeschool practice) back that up: short, mostly review, swapped often [convention only]. The
   research behind it is retrieval practice: a short review warm-up helps; a preview of new material helps less
   [research — moderate].
7. **Some pages are worth little at any age:** word searches, a minutes-only reading log, a "feelings chart" on its
   own, copy-it-three-times. Each has a better replacement in Part 4.
8. **Three rungs have no notebook: K, 2nd–3rd, 7th–8th.** Part 3 lists what each needs. For Lucy's first test in May
   2027, the 1st–2nd Iowa level includes **Computation (adding and subtracting), Word Analysis, Vocabulary, Listening
   and Reading** [standard — the publisher's list]. Her reading, number and sound pages line up with it.
9. **15 page specs** (Part 4) are written so a later session can build each one from its spec alone.
10. **A cap per band** (Part 5) keeps notebooks from ballooning: about 8–9 child pages a week at Pre-K, rising to
    13–14 at 3rd–6th. These caps are a guess to test, not research.

---

## 0.1 Your purpose, as a four-part test

Every page in Parts 1, 4 and 5 is checked against this. [my read, from your words]

| | Test | What it rules out |
|---|---|---|
| **A — Alone** | A child at this band can do it without a grown-up. Only **Pre-K, and K where needed**, assumes one. | Pages that need you to read, choose or judge, above K. |
| **W — Warm-up** | Fun, not hard; **only things already taught**; a few minutes. | New teaching on a notebook page (e.g. learning cursive letters, a skill her book hasn't reached). |
| **T — Test-ready** | Quietly uses the formats her test will use (listen-and-pick, fill-the-circle, read-it-yourself, find-the-mistake). | Nothing; this is a plus, not a must. |
| **R — Review in a new way** | Takes what is giving trouble in the drills and asks for it **differently** (write instead of tap, in a picture, in a pattern, in a sentence). | Pages that only repeat the drill's own question. |

**How a page scores:** fails **A** or **W** → off by default, or dropped. Passes **T** or **R** → moves up the list.
In the tables, **Who** says who the page needs: **alone**, **with you** or **you start, then alone**.

**The research behind the test:**
- A short warm-up that **reviews** what was taught helps more than one that previews new work. In one 8th-grade
  science study, review quizzes helped a lot and quizzes before the lesson barely helped [research — moderate;
  secondary summary]. Retrieval practice in real classrooms helps in most of 50 experiments [research — strong, as
  the deep study found].
- Children of 4–12 rate their own work about a third higher than it is, less so as they grow [research — strong;
  abstract]. So for the young ones, **the page checks itself or you check it** (answers on your page), not the child.

## 0.2 What morning menus teach us [convention only, unless marked]

**What they are.** A homeschool habit: a binder or a restaurant-menu cover with about eight sheets in clear sleeves.
The child works on them each morning, often with a dry-erase marker. The base pages stay all year. One or two are
swapped weekly or monthly. Close cousins: morning baskets (read-alouds, poems, songs together), calendar binders,
morning work tubs (hands-on bins for little ones).

**What families put in them** (a tally of about 13 practitioner pages, Pre-K to tween): handwriting and copywork in
almost all; calendar and date in most; then memory work and poems, weather, letters, counting, songs, picture study,
maps and states, the day's schedule, personal facts (name, address, phone), math facts, a feelings check-in, shapes
and colours, a moon-phase page, a "school days to 100" tally, a timeline, typing.

**What works, by their own reports:**
- **Short** — 10–20 minutes for the menu itself. The common warning is that it grows too long.
- **Start small; add one thing at a time.**
- **Swap a page once it's learned or boring.** Keep learned skills coming back now and then.
- **Light** — a poem gets one open question, not an assignment.
- **Little ones need you; older ones work alone** on calendar, weather and skill pages.
- **Older kids:** less skill drill, more content — a word of the day, a daily word problem, memory work, logic,
  current events, a planner first thing.

**What gets dropped:** too long; one menu for a wide age range; dry-erase that won't wipe; restocking that takes
hours; a toddler who needs a menu of her own.

**What we borrow [my read]:**

| Morning-menu idea | Fits our notebook as | Passes the test? |
|---|---|---|
| A fixed core + one page that changes | the band's **On** list (Part 5) + a rotating pool for each page | ✅ — and the app can do the swapping, so no restocking |
| Personal facts page | **About Me / Keep Safe** (already there; needs fixing) | A ✅ W ✅ |
| Day's schedule card | **My Day** strip (Pre-K–K), **My Week Plan** (3rd up) | A ✅ W ✅ |
| Weather + "what should I wear?" | **Look Outside** | A ✅ W ✅ — real-life, fun |
| Moon phase; school days to 100 | small rotating items on Look Outside and Time | A ✅ W ✅ |
| Memory work (poems, pledge, presidents) | **Memory & Civics** (have) | A ✅ W ✅ — but evidence is thin; keep optional |
| Copywork | **only** as the first step of handwriting, then from memory (§F) | W ✅, R ✗ — weak on its own |
| Feelings check-in | **How Did I Do** faces (have) | ✅ as a habit; thin evidence on its own |
| Dry-erase reuse | **the tablet** is our dry-erase — same page, fresh each week | — |
| Child teaches the parent, with a planted mistake | a "Catch Mom's Mistake" item for 2nd up — **only with a non-spelling mistake** (your 9/21 rule) | T ✅ R ✅ |

**Where the notebook can beat a morning menu:** a menu repeats the same page until someone swaps it by hand. The app
knows the date, the child's schedule, their drill cards and their book position, so the pages can **change
themselves** — and can put a drill card that's in trouble onto the page in a different form.

---

# Part 1 — What each band needs, by kind of page

**How to read the tables.** One table per kind of page. Each row is a band: what the page asks the child to do,
**who** it needs, **how often**, about **how many minutes**, and **what's behind it**. Minutes are [my read] — there
is no research on how long notebook pages should take (the deep study's §10 said the same).

**North Carolina standards — which ones.** North Carolina's 2017 math standards are the ones in effect now. New ones
were adopted on Oct 1, 2026 and take effect in the **2028–29** school year [standard]. Where they move something,
I say so. **A North Carolina home school does not have to follow the state's course of study** — you pick the scope
and order; the law asks only for a yearly nationally standardized test in grammar, reading, spelling and math
[standard — read on the state's home-school pages]. So the standards here are **a guide to what a test at that grade
is likely to expect**, not a rule.

---

## A. Calendar and time

**What the research says about time and young children:**
- Day and month order is first learned as a **list to recite**, like the alphabet. Using a mental picture of the
  year comes around ages 8–10 [research — moderate; secondary summaries of Friedman's studies].
- Children say "yesterday" and "tomorrow" by 2–3 but mix them up for years; they know past from future before they
  know how far away. Full use comes around 7–8 [research — moderate; secondary].
- Calendar time asks for a sense of time most young children don't have yet. Keep it short, or use the calendar for
  counting [research — moderate as expert opinion; the deep study found the same].
- **What replaces it for a 4-year-old:** a **picture schedule of the day** (first this, then that), a **row of days**
  to point at yesterday, today and tomorrow, and **counting down to an event** [convention / expert advice from early-math
  researchers; the evidence that picture schedules help typical preschoolers is **thin** — tiny studies; it is stronger
  for children with autism]. North Carolina's own early-learning guide expects older preschoolers to **use a picture
  schedule to know what's next** and to talk about seasons [standard].
- **No calendar standard exists** in Common Core or North Carolina math, K–3 — not days of the week, not months
  [standard — full-text searched]. Calendar pages are a classroom habit. They are still useful as **counting and
  reading practice**, and for "what's due when" later.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | **My Day picture strip**: what's first, what's next; circle now. Find today's number on the month grid (have). Sing the days. | with you | daily strip; grid weekly | 1–3 | NC early-learning guide [standard]; picture schedules [thin]; calendar time [moderate — keep it small] |
| **K** | Today tile: day, date number, weather. Yesterday / tomorrow. **Count down to an event.** | you start, then alone | daily strip | 2 | [convention]; counting on is K math [standard] |
| **1st–2nd** | Month grid + questions (have). **Clocks: hour and half hour (1st); to 5 minutes and a.m./p.m. (2nd).** Times taken from her own day. | alone | weekly | 5 | **NC.1.MD.3, NC.2.MD.7** [standard]. New NC standards (2028–29) move "to the minute" into 2nd. |
| **3rd–4th** | Clocks to the minute. **Elapsed time** from her own schedule ("math 9:15–9:50: how long?"). Within the hour in 3rd, across the hour in 4th. Read a week's timetable. | alone | weekly | 5–10 | **NC.3.MD.1, NC.4.MD.8** [standard] |
| **5th–6th** | Plan the week: due dates, guess each job's minutes, check the real time after. | alone | Mon plan, daily tick, Fri check | 5–10 | planning and self-monitoring [moderate — see I] |
| **7th–8th** | Month planner: work back from a due date; what's due when across subjects. | alone | weekly | 10 | [moderate for middle-school organizing help, mainly tested with ADHD] |

**Not worth the time:** a 4-year-old copying the full date; "how many days in a month?" before 1st grade; a
month-name song chart every week after the child can say them [my read].

---

## B. Letters, sounds and word reference

**What's behind it:** knowing letter names and sounds and writing letters (including one's name) are among the best
predictors of later reading [research — strong as predictors, from the national early-literacy panel; not proof that
any one page causes it]. Linking sounds to letters, and building and writing words, are the strongest K–3 practices
in the federal foundational-skills guide [research — strong]. Teaching **word parts** (prefixes, suffixes, roots)
helps reading, spelling and vocabulary, a bit more for younger and weaker readers [research — moderate]. **Word
walls and reference charts themselves have no published studies** [convention only] — a chart helps only if the child
**uses** it to do something.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | ABC sing-along (have); this week's letters to find and trace | with you | weekly | 3 | alphabet knowledge [strong predictor] |
| **K** | **Sound chart**: a picture for each letter; write the little letter beside the big one for this week's letters; **sound boxes** for a 3-letter word | you start, then alone | weekly | 5 | **RF.K.1d, RF.K.3a** [standard]; sound-letter work [strong] |
| **1st–2nd** | **Phonogram chart she adds to**: each phonogram she's met + one word she writes. Endings (-s, -ed, -ing) in 1st; prefixes and suffixes in 2nd. | alone | weekly add-on | 5 | **RF.1.3, RF.2.3d** [standard]; [strong] |
| **3rd–4th** | **Spelling-rule card**: the rule is printed; she writes two of her own words that follow it, and one new word. Prefix and suffix meanings. | alone | weekly | 5 | **RF.3.3a**; word parts [moderate]; deep study §21 |
| **5th–6th** | **Roots card** from his Word Roots unit: root, meaning, two words he finds | alone | weekly | 5 | **L.4.4b–L.6.4b** Greek and Latin roots [standard]; [moderate] |
| **7th–8th** | Roots + word history; an example and a non-example of the word | alone | weekly | 5 | **L.7.4b, L.8.4b** [standard] |

**Not worth the time:** a full printed chart nobody writes on (a wall poster does that); word searches (no spelling
happens — see the deep study §21) [research — none found for them].

---

## C. Number reference

This matches the deep study's picture ladder (§19). A **reference page the child fills in** is different from the
daily math picture: it gathers what she knows into one pattern she can look back at.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | **Number path 1–10**: fill the missing squares; a token walks along it | with you | weekly | 3 | number-path board games [research — strong, deep study §19] |
| **K** | Path to 20; two ten-frames as "10 and some more"; count to 100 by tens | you start, then alone | weekly | 5 | **NC.K.CC.1** count to 100 [standard]; add and subtract within 5 fluently (**NC.K.OA.5**) |
| **1st–2nd** | **Hundred chart with gaps** — fill them; colour the tens; then the path laid on a line | alone | weekly | 5 | NC counts to **150** in 1st (**NC.1.NBT.1**; new standards go back to 120); place value to 1,000 (**NC.2.NBT**) [standard]; number line [strong] |
| **3rd–4th** | **Times table she fills in** — only the facts she knows; the blanks are her list. **Fraction strip on a 0–1 line.** Tenths and hundredths in 4th. | alone | weekly | 5 | **NC.3.OA.7** know products to 10×10 from memory; **NC.3.NF.2** fractions on a line; **NC.4.NF.6–7** decimals [standard]. New NC standards (2028–29) move full × recall to **4th**. |
| **5th–6th** | **One line holding ½, 0.5 and 50%**; a line below zero; a ratio table | alone | weekly | 5 | **NC.6.RP.3–4** (ratio tables, percent), **NC.6.NS.5–6** (negatives) [standard] |
| **7th–8th** | **Formula card**: the shape is drawn and named; she writes the formula | alone | once a unit, kept | 5 | **NC.6.G.1** triangle area, **NC.7.G.4** circles, **NC.8.G.6–9** Pythagorean theorem and volumes [standard] |

**Not worth the time:** a filled-in chart to look at (a poster); a times table before addition facts are easy
[my read].

---

## D. Money and measurement

**Money:** North Carolina puts **coins in 1st grade** (quarters, dimes, nickels and their value in pennies —
**NC.1.MD.5**). Common Core waits until 2nd. Word problems with coins under a dollar come in **NC.2.MD.8**. Unit
price and percent are **6th** (NC.6.RP.3–4); tax, tip and discount are named in Common Core **7.RP.3** and in North
Carolina's new standards [standard]. The national personal-finance standards for **4th grade** cover earning, spending
and saving choices, a savings plan for a goal, and why banks pay interest; for **8th**, a budget with saving, interest
and credit [standard — consensus standards]. School money lessons raise money knowledge by a moderate amount
[research — moderate; secondary]. **Chores** in kindergarten go with better skills in 3rd grade, in one large study
[research — moderate, as a link only, not cause].

**Measurement** follows the standards closely, so the page follows the child's math book.

| Band | Money | Measurement | Who | How often | Min | Behind it |
|---|---|---|---|---|---|---|
| **Pre-K** | — (play shop is better than paper) | longer / shorter, heavier / lighter — talk | with you | — | — | [my read] |
| **K** | coin sort by look (optional) | compare two things; order three | with you | every 2 weeks | 5 | **NC.K.MD.1–2** [standard] |
| **1st–2nd** | **1st:** name the coin, write its value; which is worth more. **2nd:** count mixed coins; "can I buy it?" | 1st: measure with paper clips laid end to end. 2nd: a ruler; draw a 5-inch line | alone | 1st: every 2 weeks; 2nd: weekly | 5–10 | **NC.1.MD.5, NC.2.MD.8; NC.1.MD.1–2, NC.2.MD.1–4** [standard] |
| **3rd–4th** | making change from a price list; **Save · Spend · Give** (have) | ½ and ¼ inch; cups to gallons; perimeter and area; metric conversions in 4th | alone | weekly | 10 | **NC.3.MD.2, .5–.8; NC.4.MD.2–3** [standard]; 4th-grade finance [standard] |
| **5th–6th** | **unit price** — which is the better buy?; a month's budget | volume; conversions with a chart | alone | weekly | 10 | **NC.5.MD.1, .4–.5; NC.6.RP.3–4** [standard] |
| **7th–8th** | percent off, tax, tip; simple interest; compare two plans | scale drawings; the formula card | alone | weekly | 10 | **7.RP.3** [standard]; 8th-grade finance [standard] |

**Not worth the time:** the same three change problems every week (the boys' page today); coins drawn so small they
can't be told apart in print [my read].

---

## E. About me and life skills

**Safety facts:** emergency-preparedness agencies and children's-health sites say young children should know their
full name, their parents' full names, their address and a parent's phone number, and how to call 911 — some say from
about age 3–4. **No exact age comes from a pediatric body**, and no study tests the usual phone-number songs
[convention only]. A written card for a child too young to remember is also advised [convention].

**Chores:** the American Academy of Pediatrics lists chores by age (5–7: make the bed, set the table, feed pets;
8–10: vacuum, help with dinner; 11–12: clean the kitchen, do laundry, simple cooking) and suggests a chart, adding one
job at a time [convention — expert advice]. Chores go with better self-control skills in two studies [research — thin
to moderate, as links only].

**Planning:** see I below. **Typing:** see F.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | Me page: a photo or drawing, trace my name, my age; say Mom's phone number to you (you tick) | with you | monthly | 5 | [convention] |
| **K** | Write my name **with no dots**; birthday; parents' names; say the phone number | you start, then alone | monthly | 5 | name writing [moderate]; [convention] |
| **1st–2nd** | Write name, address, phone **from memory** — the model is **on the back**, not beside the lines; what to say on 911 | alone | every 2 weeks, then monthly | 5 | [convention]; writing from memory [strong, deep study] |
| **3rd–4th** | + an emergency plan: meeting place, allergies, who to call; **my jobs at home** checklist | alone | monthly | 5 | [convention]; chores [thin–moderate] |
| **5th–6th** | + my strengths, one goal; a real job I own this month | alone | monthly | 5–10 | [convention] |
| **7th–8th** | + my contacts; a short "about me" paragraph for a form; a skill I'm learning (cook a meal, do laundry) | alone | monthly | 10 | [convention]; 8th-grade finance [standard] |

**The current pages break your rule [fact]:** Lucy's prints the answer **beside** each line and says "cover & say it";
the boys' says "cover the page and write from memory". Both rely on the child covering. The fix is in Part 4 (#16).

---

## F. Handwriting

**Print:** teaching handwriting makes it clearer and faster, and the gain carries into **better and longer writing**
[research — strong for clarity and speed; moderate for writing quality]. Exercises that are only motor practice (no
letters) don't help [research — strong]. The federal writing guide rates handwriting, spelling, sentence and typing
fluency **moderate** and recommends: numbered arrows for each letter, then **write it from memory with the model out
of sight**, about 5–8 tries, then use the letters in real words [research — moderate].

**Tracing vs. copying vs. memory:** copying beats tracing, and writing from memory beats both, in several small,
mostly old studies [research — moderate, small]. Tracing a perfect printed model was worst in one study with
5-year-olds; the idea is that a child must **make** varied shapes to learn the letter.

**Name writing:** how well a 4–5-year-old writes their name goes with alphabet knowledge, but **writing other letters
predicts spelling better** than the name does — a name covers only a few letters [research — moderate, links only].

**Copywork:** **no study tests copying model sentences on its own**. The writing guide warns that copying sentences
stays cut off from a child's own writing [research — none found; panel caution]. **Sentence combining** (joining two
short sentences into one) has real evidence from about 4th grade [research — moderate].

**Cursive:** a 2026 review of 26 studies: cursive lessons make cursive clearer and faster, but **there is no solid
evidence cursive helps reading or learning more than print**; in a few studies print groups did better on some
measures [research — moderate for cursive skill; thin for wider benefits]. Brain-scan studies compared pen with
keyboard, not cursive with print [research — thin for school use]. North Carolina requires **public** schools to teach
cursive so students write it legibly by the end of 5th grade, and to have students memorize multiplication tables
[standard — the law; it does not bind home schools]. About half the states now require cursive [secondary].

**Typing:** Common Core expects keyboarding by 3rd (with help), **one page in a sitting in 4th, two in 5th, three in
6th** (W.3.6–W.6.6) [standard]. The writing guide's panel suggests starting typing in 1st, regular practice by 2nd,
and typing as fast as handwriting by 2nd–3rd [research — panel opinion inside a moderate recommendation]. "Handwritten
notes beat laptop notes" did **not** hold up in a careful repeat [research — moderate].

**Stylus:** in one kindergarten study a stylus on a tablet was the weakest way to practise letters; a slippery screen
needs more control [research — thin]. **[my read]** For Julian and Lucy, the printed page and a pencil are the better
default for handwriting pages; the tablet is fine for everything else.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | Trace, then **one try alone** (have the trace; need the alone); name: trace → alone | with you | daily, inside the daily page | 3 | [moderate] |
| **K** | This week's letters: model with arrows → write from memory on the **next** line block (model folded under / on the back); name alone | you start, then alone | daily, inside the daily page | 5 | [moderate]; L.1.1a print all letters by 1st [standard] |
| **1st–2nd** | Write a sentence **she made** (from her reading or a picture), not a copied one. Hard letters as a 1-line warm-up. | alone | 3× a week | 5 | [moderate]; copywork [none found] |
| **3rd–4th** | **Sentence combining** (two short ones → one); cursive **only if you choose it** (see Part 4 #15) | alone | 2× a week | 5 | sentence combining [moderate]; cursive [thin beyond its own skill] |
| **5th–6th** | Neat-copy of his own best paragraph once a week; typing in the app (a typing log, not a page) | alone | weekly | 5–10 | W.5.6–W.6.6 [standard] |
| **7th–8th** | Handwriting folds into notes (G); typing in the app | alone | — | — | [my read] |

**Not worth the time:** copying the same sentence 3–5 times; pages of motor drills (loops and zigzags) once letters
are being learned; cursive before print is easy [research and my read, as above].

**Typing belongs in the app, not on paper [my read].** A notebook page can only log it ("typed 10 min · ___ words a
minute"). If you want that, it is one line on My Progress (Part 4 #12).

---

## G. Reading and writing habits

**Reading logs:** in one small study, **required** logs lowered 2nd–3rd graders' interest in reading for fun compared
with voluntary ones [research — thin]. Telling children to read silently on their own hasn't been shown to raise
scores; guided reading aloud has [research — moderate]. Reading for fun goes with better reading and spelling, more
so with age [research — moderate, as a link]. **Choice of book** and seeing a purpose help motivation [research —
moderate]. **No study compares a minutes log with a book log.**

**Writing about reading:** writing about what you read raises reading comprehension: summaries (more in middle
school), notes in columns, answering questions in writing, a personal response [research — moderate overall; the
report calls extended responses strong]. Children who struggle gain most **only when shown how** [research —
moderate]. Writing **more** (e.g. 15 extra minutes a day) helps reading and writing a little [research — moderate].
In grades 4–9, short **"gist" statements** in a log are part of a strongly rated practice [research — strong].

**Writing:** explicit teaching of planning and revising helps far more than free writing alone [research — strong].
A daily writing habit by itself is rated **minimal** evidence [research — minimal]. For 6th up: summarizing good
texts and studying models are moderate [research — moderate]. Grammar drills alone don't help writing [research —
moderate, secondary].

**Notes:** structured note formats (columns, outlines) help when taught [research — moderate]; **Cornell notes by
name have no good trials** [research — thin].

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | — (read-aloud and talk; nothing to write) | with you | — | — | [my read] |
| **K** | **Read to Me**: draw the story you heard | with you | weekly | 5 | [convention] |
| **1st–2nd** | **My Reading**: tick the days I read (no minutes); draw the best part + one sentence; a word I didn't know | alone | weekly page, 2–3 short jobs | 5 | writing about reading [moderate]; choice [moderate]; logs [thin — avoid "required minutes"] |
| **3rd–4th** | My Reading: who wanted what, what got in the way, how it ended (3 lines). **Sum It Up** for a lesson: 3 facts → 1 sentence | alone | My Reading weekly; Sum It Up 2× a week | 5–10 | summaries [moderate]; structured response [moderate] |
| **5th–6th** | Sum it up in 25 words; two-column notes (big idea / details) → 2-sentence summary | alone | 2× a week | 10 | notes [moderate]; summaries [moderate–strong in middle school] |
| **7th–8th** | A claim + a line that proves it; question / notes / summary layout | alone | 2× a week | 10 | integrate reading and writing [moderate, 6–12 guide] |

**A free-write page:** keep the existing story/creative page as an **optional** treat. It is fun (your test W),
but on its own it does little for writing [research — minimal]. **Not worth the time:** a minutes log with a parent
signature [thin, and the one study points the wrong way].

---

## H. Thinking and curiosity

**Brain breaks:** **movement** breaks of about 10–15 minutes moderate-to-hard, or 5 minutes hard, improve time on
task in class; 5 minutes of gentle movement did not; neither showed academic gains [research — moderate].
**Puzzle breaks** (word searches, mazes) have **no evidence** of restoring attention [research — none found]. They are
fine as fun (your test W) but should not be counted as learning.

**Patterns, logic, spatial:** patterning in preschool goes with later math, and one 1st-grade trial helped math and
reading — a later kindergarten repeat did not [research — moderate, mixed]. **Spatial practice** (turning, folding,
fitting shapes) improves spatial skill and lasts [research — strong], and helps math a little [research — moderate],
more with hands-on materials. Chess, brain-training and logic games **don't make children smarter in general**
[research — strong for "no far transfer"]. So logic puzzles are for fun and for practising **that kind** of thinking.

**Maps:** children understand a simple map as a picture of a place from about age 4, with help [research — moderate;
secondary]. North Carolina places maps every year [standard]: K — find places, positional words; 1st — map symbols and
key; 2nd — latitude, longitude, the states; 3rd — equator, tropics, poles; **4th — North Carolina's regions**; 5th —
US geography; 6th–7th — world regions; **8th — North Carolina within the nation**. ("North, south, east, west" is in
the K–1 teaching guides under "compass rose", not in the standards' words.)

**Observation:** North Carolina's science standards [standard]: **K — daily weather and how it changes by season**;
1st — day and night sky, **the moon's shape day to day**; 2nd — record temperature, wind and rain; 4th — moon phases
by name. Science notebooks can be scored reliably, but there is **thin** evidence they raise learning on their own
[research — thin].

**Current events:** in national civics data, 8th graders who discussed current events scored higher in civics; in
4th grade the link went the other way [research — moderate, links only]. North Carolina's 6–8 civics standards don't
name the news [standard].

| Band | Brain break | Puzzle / pattern / logic | Map | Look outside | News | Who | How often | Min |
|---|---|---|---|---|---|---|---|---|
| **Pre-K** | movement game (frog jumps, freeze) | patterns (AB, ABB), mazes, same/different | — | circle today's weather | — | with you | between pages; weather daily | 2–5 |
| **K** | movement + count the jumps | patterns, find the difference, simple shape turns | map of my room with a key | weather + draw it; what should I wear? | — | you start, then alone | between pages; map every 2 wks | 3–5 |
| **1st–2nd** | movement 3–5 min | dot-to-dot by 2s and 5s; picture logic | grid map; N E S W; "go 2 east" | week tally; moon shape tonight; thermometer in 2nd | — | alone | weekly page; strip daily | 5 |
| **3rd–4th** | movement | 3×3 logic grids; number puzzles; fold-and-cut | **North Carolina** (4th) | nature sketch with labels; moon phases by name (4th) | — | alone | weekly | 5–10 |
| **5th–6th** | stretch routine | logic grids, number logic | US / world; latitude and longitude | data table → graph | optional | alone | every 2 wks | 10 |
| **7th–8th** | stretch routine | harder logic, riddles | maps from history units; NC (8th) | folds into science notes | **In the News**, every 2 weeks, if you want it | alone (news: you choose the story) | every 2 wks | 10 |

**Not worth the time:** word searches; the same five puzzle pages every week (Ellis today); answers printed on the
child's own page (Lincoln's brain breaks today) [fact + my read].

---

## I. Reflection and self-management

**Feelings:** knowing and naming feelings goes with better social skills [research — strong, as a link], and whole
programs that teach feeling words work [research — moderate–strong]. **A stand-alone daily feelings chart has no
evidence** [convention only]. Julian's faces are a fine habit and cost seconds; don't build more on it.

**Goals and self-checking:** keeping track of your own learning raised achievement by a moderate amount across 32
studies, more when a teacher responded to what the child wrote [research — moderate]. Planning and self-checking are
core to a well-tested writing method [research — moderate, tested mostly with children who struggle]. A homework and
organizing program helped middle schoolers with ADHD a lot [research — strong for that group; untested for others].
**No study says when a child can plan a week rather than a day** [not found].

**Self-ratings:** children of 4–12 rate their own work too high, less with age; 7–8-year-olds are more accurate than
5–6 [research — strong]. **So "how did I do?" is a feeling, not a grade.** Their own numbers (drill accuracy, a
score) are more honest than their rating.

**Tracking one's own progress:** no good study isolates a child graphing their own reading speed [research — thin].
The reading-help guide warns that **speed-only** timings can sap motivation [research — strong guide, panel caution].
So a progress page should track **accuracy and facts known**, not just speed.

| Band | What the child does | Who | How often | Min | Behind it |
|---|---|---|---|---|---|
| **Pre-K** | faces (have) | with you | daily | <1 | [convention] |
| **K** | faces + "my favourite part" | alone | daily | 1 | [convention] |
| **1st–2nd** | rate each card (have); colour a bar of "facts I know" with you on Friday | alone; bar with you | daily; Fri | 1–3 | self-rating [strong — too kind at this age] |
| **3rd–4th** | rate + one line; **one goal for the week**, checked Friday | alone | Mon + Fri | 3–5 | self-monitoring [moderate] |
| **5th–6th** | goal + Friday check; **My Progress** graph from his drill numbers | alone | Mon + Fri | 5 | [moderate] |
| **7th–8th** | **plan vs. what happened**; what I'll change; My Progress | alone | Mon + Fri | 5–10 | [moderate] |

---

## J. Test readiness, lightly (only what the deep study's §25 didn't cover)

**What the 1st–2nd grade Iowa levels hold** [standard — the publisher's list]: Vocabulary, **Word Analysis**,
**Listening**, Language, Reading, Mathematics, **Computation** (adding and subtracting at these levels), Social Studies
and Science. Spelling, capitals and punctuation are inside Language until 3rd grade, where they become their own tests.

**[my read] — what the pages in this plan already do for that, with no "test" look:**

| Test part | Page that quietly practises it |
|---|---|
| Word Analysis (sounds, word parts) | Sound & Spelling Chart (B) |
| Vocabulary | the word of the week (deep study §20); "a word I didn't know" on My Reading |
| Reading | My Reading (G) |
| Listening | listen-and-pick from about February (deep study §25) |
| Computation | My Number Card + her facts (C) |
| Mathematics (time, money, measuring) | Time, Money (A, D) |
| Social Studies, Science | Map It, Look Outside (H) |

**One new thing worth adding:** **fill-the-circle answers.** From about 2nd grade, on a few multiple-choice items a
week, the child fills a circle instead of circling a letter, so the answer format is not new on test day. On the
tablet it's a tap [convention; nothing tested]. Not for 1st grade: at her level the tester reads most items aloud
(deep study §25).

**Not worth the time:** timed practice tests; test-prep workbooks before 2nd grade; making a 1st grader sit still for
a long page "for practice" [my read].

---

## K. Kinds I added

| Kind | What it is | Bands | Note |
|---|---|---|---|
| **Memory work** (pledge, preamble, poems, states, presidents) | Memory & Civics (have) | 3rd–8th; a short poem from K | Common in morning menus [convention]; evidence for reciting as such is thin [not found]. Keep optional. It passes A and W. |
| **The parent page** | answers, what to listen for | all | Required by your rule; every new page in Part 4 says what goes on it. |
| **Practice Again** | drill trouble, in a new form | all | The deep study's §8 block; this plan puts it **inside** other pages too (the gaps on My Number Card, the words on the Spelling Chart), which is your test R. |
| **Catch the Mistake** | the child marks a planted mistake in a short worked example (a math step, a capital letter, a date) | 2nd–8th | From morning menus ("child teaches the parent"); fits the find-the-mistake test format (§25). **Never a planted misspelling of a word she's learning** (your 9/21 rule). |

---

# Part 2 — Pages that cross over grades

**The big idea [my read]:** most pages are **one idea that grows**. Build each one once, with six faces, and let the
band pick the face. Then "shown and picked from when that grade level is chosen" is just the list of faces that band
can use. A child who is ahead or behind in one thing gets a different band **for that kind of page only** (study §8
override) — Lucy can borrow the 3rd–4th times-table face without getting 3rd-grade reading.

### One idea, six faces

| Page | Pre-K | K | 1st–2nd | 3rd–4th | 5th–6th | 7th–8th |
|---|---|---|---|---|---|---|
| **This Month / Time** | My Day pictures; find today on the grid (have) | today tile; count days to an event | grid + calendar questions (have); clocks to the hour → 5 min | clocks to the minute; elapsed time from her own day | read a timetable; plan the month's due dates | a month planner with deadlines worked back from the due date |
| **About Me / Keep Safe** | photo or drawing; trace name; age as fingers | write name alone; birthday; say Mom's phone (Mom ticks) | write name, address, phone **from memory** (model on the back); 911 words | + emergency plan (meeting place, allergies, who to call) | + my strengths, a goal, my jobs at home | + my contacts, my schedule, a short "about me" paragraph for a form |
| **Letters → Sounds → Words** | ABC sing-along (have) | sound chart with pictures | phonogram chart she adds to | spelling rules she adds examples to | roots and affixes from Word Roots | roots + word history; her own example/non-example |
| **My Number Card** | number path 1–10 | path to 20, ten-frames | hundred chart with gaps; path → line | × table she fills; fraction line | fraction · decimal · percent line | formula card; integers line |
| **Money** | — (play shop is better) | coin sort by look (optional) | coin values; count coins; can I buy it? | change; Save · Spend · Give (have) | unit price; a month's budget | percent off, tax, tip, interest |
| **Measure** | longer / shorter, heavier / lighter (talk) | compare and order 3 things | measure with a ruler (draw a 5-inch line) | perimeter, area, conversions | volume; converting in a recipe | scale drawing; formulas |
| **My Reading** | — (read-aloud talk) | "Read to Me": draw the story | tick days + draw/write one sentence | who / wanted / but / so | sum it up in 25 words | claim + a line that proves it |
| **Sum It Up / Notes** | — | — | — (talk it over; My Reading's one sentence does the writing) | 3 facts → 1 sentence | two-column notes → summary | question / notes / summary |
| **Look Outside** | circle the weather | weather + draw it | week tally; light when I wake? | thermometer; nature sketch with labels | data table → graph | (folds into science notes) |
| **Map It** | — | map of my room | grid map; N E S W | North Carolina | US / world; latitude-longitude | maps from history units; North Carolina in the nation (8th) |
| **Move & Think** | movement + mazes/patterns | + find the difference | + dot-to-dot by 2s | + logic grids | + number logic | + harder logic, riddles |
| **Catch the Mistake** | — | — | 2nd: one wrong step or clock | a math step, a capital, a date | a multi-step problem | an argument with a flaw |
| **How Did I Do** | faces (have) | faces + pick one | rate each card (have) | rate + one line; goal | goal + Friday check | plan vs. what happened; My Progress graph |

### Pages that belong to one band only

| Page | Band | Why |
|---|---|---|
| Tracing paths, ABC sing-along, Days & Seasons song chart | Pre-K (–K) | the model *is* the lesson at this age; useless after |
| My Day picture strip | Pre-K–K | replaced by a written schedule once she reads |
| Sound boxes for a word | K–1st | the research places them here (study §21) |
| Cursive practice | one year, 2nd–4th, if at all | it is learned once |
| Formula card | 6th–8th | before 6th there are too few formulas to need one |
| In the News | 6th–8th | |
| Test-score table / My Progress | 3rd–8th | before 3rd, a child's tests are read aloud and mostly pictures (study §25) |

### Borrowing up and borrowing down

- **Up, for a child ahead in one thing:** set that kind's band higher. Lucy at the hundred chart → may borrow the
  3rd–4th × table early **only** if she knows her addition facts; Ellis strong in reading → borrows the 5th–6th
  "sum it up". Research on advanced children supports skipping what is known (study §10, compacting).
- **Down, for a child who needs more time:** set that kind's band lower — but **keep the child's own look and words**
  (study §14). A 4th grader on the 1st–2nd spelling face should never see a page that looks like a 1st grader's.
  The band changes the task; the theme stays theirs. [my read]
- **Never borrowed:** the safety and planning pages follow real age, not skill — a 6th grader who reads at a 3rd-grade
  level still plans his own week.

---

# Part 3 — What is missing

**How this was read [fact]:** `notebooks.js` on live `main` (8e88aa85), read only. The switch list on the Notebook tab
today is **per kid, not per grade**: Lincoln has 5 extra pages to pick from, Ellis 4, Lucy 4, Julian 3, Caleb 3, a
themed Pre-K kid 3, and **any other child has none.** That list is the thing to turn into "shown and picked from when
that grade level is chosen" — the same switches, keyed by band instead of by name.

Key: ✅ have and alive · 🧊 have, but the same every week or tied to one kid · ❌ missing.

### Pre-K (Julian, Caleb, 3D)

| Page | State | Note |
|---|---|---|
| Cover · daily page (letter, number, shape, color, animal, tracing, mood) · parent page | ✅ | the model notebook (study §3) |
| ABC Practice | 🧊 | the sing-along chart; this week's letters change, the page does not ask anything new |
| Days & Seasons ("My Calendar") | 🧊 | same every week: sing the days, name the seasons, point to the sky |
| This Month (find today, count up to it, X it) | ✅ | already the right Pre-K size — keep |
| A picture "My Day" (first this, then that) | ❌ | what replaces calendar time at this age (Part 1, A) |
| All About Me | ❌ | **[fact] there is no Pre-K All About Me page** — only his name on the cover |
| Name written alone, no dots | ❌ | study §3; research says writing beats tracing |
| Movement break | ❌ | the tracing paths are the only break |
| Look-outside page (weather, one thing I saw) | ◑ | the weather is a "point to it" row on the Calendar page |

### K (Zuri; nobody in the Howe family) — no notebook

| Page | State |
|---|---|
| Daily page, calendar, ABC, number, About me — **everything** | ❌ — a K child today gets the **starter** (unit pages + the Spelling page). Julian's notebook with "little letters" on is the closest thing. |

### 1st–2nd (Lucy)

| Page | State | Note |
|---|---|---|
| Daily page (phonogram, sight word, facts) · parent companion · My Words · End of Week | ✅ / ◑ | study §3: phonogram and sight word alive; math frozen |
| This Month (grid + 4 calendar questions) | ✅ | good 1st-grade page — the questions are computed from the real month |
| Months of the Year | 🧊 | same chart every week ("sing them", circle your birthday month) |
| All About Me | 🧊 | model printed **beside** the lines, plus "cover & say it" — two things her rule says not to rely on |
| Brain breaks (dot-to-dot, coloring, symmetry, pattern, maze) | 🧊 | same every week |
| Clock / time | ❌ | **North Carolina puts hour and half-hour in 1st grade** (Part 1, A) |
| Money (coins) | ❌ | **North Carolina puts coins in 1st grade** (Part 1, D) |
| Something to read, and anything about it | ❌ | biggest hole (study §25) |
| Number path → hundred chart reference | ❌ | study §19 |
| Sound / phonogram chart she can look things up on | ❌ | she meets one phonogram a day; nothing gathers them |
| Weather / look-outside | ❌ | |
| A sentence of her own | ❌ | |

### 2nd–3rd (nobody today) — no notebook
Everything ❌. This is the rung where (in North Carolina's standards) time goes to 5 minutes and then to the minute,
money becomes word problems, multiplication facts are learned, and (from the study) the reading-alone test form
arrives in 3rd. A child here today gets the starter.

### 3rd–4th (Ellis)

| Page | State | Note |
|---|---|---|
| Daily page (4 bank boxes) · Daily Grams · weekly schedule page · weekly review · parent pages | ✅ | |
| Test-score table | 🧊 | typed into the code |
| Brain breaks · story prompt / code-name table | 🧊 | identical every week |
| Money & Life Skills | 🧊 | the same three change problems every week; the "skill focus" line does rotate |
| Memory & Civics (pledge, preamble, branches, 5 states a week, President of the Week) | ✅ | rotates; President follows his US unit |
| All About Me | 🧊 | "cover the page and write from memory" — relies on him covering |
| Notes (lined page) | ✅ | a blank page; nothing asks for anything |
| Multiplication facts table he fills himself | ❌ | 3rd-grade standard; his × cards never reach paper |
| Fraction line reference | ❌ | study §19 |
| Elapsed time; measurement and conversions | ❌ | 3rd and 4th-grade standards |
| Reading response / summary | ❌ | his passages were lost when his bank loaded |
| North Carolina map and history | ❌ | 4th grade is North Carolina's own year in social studies (Part 1, H) |
| Spelling | ❌ | he has no spelling cards (study §21) |
| A goal and a check on it | ◑ | the weekly review rates; nothing sets a goal |

### 5th–6th (Lincoln)

| Page | State | Note |
|---|---|---|
| Daily page · Daily Grams · weekly checklist + skill table · end of week · parent pages | ✅ | |
| Test-score table · life-skills change problems | 🧊 | typed in |
| Brain breaks | 🧊 | answers in light grey on his own page |
| Wilderness Skills | ✅ | skill of the week rotates; knots, S.T.O.P., compass |
| Memory & Civics · All About Me | ✅ / 🧊 | as Ellis |
| Weekly passage | ◑ | repeats every 3 weeks without a ✨ story |
| Planning his own week (due dates, time guesses) | ❌ | the weekly page is a checklist made **for** him |
| Fraction–decimal–percent line | ❌ | his own cards are fractions as decimals |
| Formula card | ❌ | area of triangles etc. are 6th grade |
| Unit price, percent, a real budget | ❌ | 6th-grade ratio standards |
| Summary / notes from a lesson | ❌ | the strongest writing-to-learn evidence there is (Part 1, G) |
| Current events | ❌ | |
| His own progress graph | ❌ | the score table is typed, not his |
| Keyboarding | ❌ | (may belong in the app, not on paper — Part 1, F) |

### 7th–8th (Taylor) — no notebook
Everything ❌. A planner-first notebook (study §13) plus: formula card, percent/tax/tip/budget page, notes and
claim-with-evidence, current events, and her own progress graph.

---

## The missing pages, ranked by how much they would help [my read]

| # | Page | Bands | Why it ranks here |
|---|---|---|---|
| 1 | **My Reading** (what I read + one thing to write about it) | 1st–8th | No child below 6th has anything to read about; writing about reading has strong evidence; feeds Lucy's May test (reading part). |
| 2 | **Time** (clock + calendar questions, growing to elapsed time and a schedule) | K–4th | In North Carolina's standards every year from 1st to 3rd; Lucy has none; it is easy to make alive from the real date and her own schedule. |
| 3 | **Money** ladder (coins → change → budget → unit price and percent) | 1st–8th | NC puts coins in 1st grade; Lucy has none; the boys' version is frozen. |
| 4 | **My Number Card** (path → hundred chart → × table → fraction line → formula card), filled in by the child | Pre-K–8th | One reference page that follows the math picture ladder (§19) and the child's own cards. |
| 5 | **The Kindergarten set** (Today tile, sound chart, number path to 20, name alone, My Day) | K | A whole missing rung; a child starts on it Nov 30. |
| 6 | **My Week Plan** (plan → do → check) | 3rd–8th | Lincoln and Taylor plan nothing themselves; planning and checking against a plan has moderate evidence and is what 7th–8th needs most. |
| 7 | **Sum It Up** (summary / notes from a lesson or a unit page) | 3rd–8th | Summary writing is among the best-supported ways to raise comprehension; nothing asks for it today. |
| 8 | **My Day** picture schedule | Pre-K–K | Replaces calendar time for a 4-year-old; strong habit, moderate evidence. |
| 9 | **Look Outside** (weather → nature journal → data table) | Pre-K–5th | Kindergarten and 1st-grade science standards ask for weather and daylight patterns; cheap and alive by season. |
| 10 | **Map It** | K–8th | North Carolina places map skills every year; nothing in any notebook except Lincoln's compass. |
| 11 | **Move & Think** brain-break pool | all | Replaces the frozen sets; movement breaks have better evidence than word searches. |
| 12 | **My Progress** graph | 3rd–8th | The score table and fluency become the child's own line to keep; moderate evidence for self-graphing. |
| 13 | **Sound & Spelling Chart** she fills in (phonograms → rules → roots) | K–8th | A reference that grows with the child's own book and Word Roots unit. |
| 14 | **In the News** | 6th–8th | Thin evidence; worth it for older kids if Mom wants civics talk. |
| 15 | **Cursive** | 2nd–4th | Your call — no solid evidence it helps more than print; and learning it is new teaching, which fails your warm-up test. |

**Two small ones to slot in early, because they are cheap:**
- **Fix About Me / Keep Safe** (#16 in Part 4) — today both versions rely on the child covering the answers. Small change, all bands.
- **Catch the Mistake** (#17) — 2nd–8th; passes all four parts of your test; made by rule, so nothing to write.

Ranked with your test in mind: a page that needs a grown-up above K (In the News) or teaches something new (Cursive)
sits at the bottom whatever its other merits.

### The three missing rungs and the May test

- **K:** the K set (#5) is one week's worth of pages, almost all made from data the app already has (the date, the
  child's letters and numbers). Without it, a kindergartner jumps from Julian's notebook straight to Lucy's.
- **2nd–3rd:** Time (#2) to the minute and elapsed time; Money (#3) word problems; the × table (#4); My Reading (#1)
  with a written answer — and the read-it-yourself question bridge from study §25.
- **7th–8th:** My Week Plan (#6) as the front page; Sum It Up (#7) as notes; the formula card (#4); Money at
  percent, tax, tip and budget (#3); My Progress (#12); In the News (#14) if wanted.
- **Lucy's first test (May 2027):** the study's order stands (her math, a daily read, listen-and-pick from about
  February). These pages add: **My Reading** (the reading part), **Time** and **Money** (both 1st-grade standards in
  North Carolina; the 1st–2nd Iowa levels have a Mathematics part, but whether it asks about clocks and coins is not verified), and **My Number Card** at the path → line
  hand-over — her level's **Computation** part is adding and subtracting, so her own facts on that card matter most. None of them is test practice; they are the grade's own skills.

---

# Part 4 — Specs for the pages worth building

Each spec is meant to be enough for a later session to build from. Shared rules for every one of them (from the
study, not repeated below): **paper is the base; the tablet adds a layer** (tap, hide, hear, check); **nothing relies
on the child covering or not peeking** — a hidden answer is on the back, on the next page, or on Mom's page;
**answers go on the parent page**; **the page reads one band number** (study §8, "one level"), with a per-kind
override; **every page is a switch on the Notebook tab**, with days. All [my read] unless marked.

---

### 1. My Reading 📖
- **Bands:** 1st–8th (K: "Read to Me" version — Mom reads, child draws).
- **On the page:**
  ```
  📖 My Reading — Week 12          Book: [from her book position, or blank]
  Mon ▢ Tue ▢ Wed ▢ Thu ▢ Fri ▢   (tick the days I read)
  ── Today's job (one, rotates) ──────────────
  1st–2nd: Draw the best part. Write one sentence about it.
  3rd–4th: Who wanted what? What got in the way? (3 lines)
  5th–6th: Sum it up in 2 sentences, no more than 25 words.
  7th–8th: A claim about the book + one line from it that proves it.
  ── A word I didn't know: ________  I think it means ________
  ```
- **What the child does:** ticks days (not minutes), does one short written job.
- **Alive:** the book and chapter come from her schedule card or curriculum position when known; the "job" rotates
  through a pool of ~8 per band (retell, who/wanted/but/so, a question I still have, predict, compare to another book,
  a word I learned, sum it up, what the author wanted me to think). ~50 short prompts to write once.
- **Printed / tablet:** identical; the tablet adds nothing but ink.
- **Complements drills:** drills never ask her to write about a whole text — this is the one place she does.
- **Answers:** none to check; Mom reads it. For 3rd up, a 3-line checklist ("names the character · says what they
  wanted · under 25 words") so the child checks her own.
- **How often / long:** 1 page a week, one job 2–3 days a week, 5–10 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st (K: with you) · **W** a short job about a book she chose · **T** the Reading and Vocabulary parts · **R** a missed vocabulary card can be "a word I didn't know" — written in her sentence, not tapped.
- **Bad idea if:** it turns into a minutes log with a signature line, or the job is the same every week.

### 2. Time ⏰ (one page, six faces)
- **Bands:** K–5th (Pre-K uses My Day instead).
- **On the page:** a real month grid (the existing This Month code) + clock faces.
  ```
  K:      Today is ____day. Yesterday was ____day. 🎂 Days until [event]: ▢▢▢▢▢ (colour one each day)
  1st:    3 clocks: draw the hands for 8:00, 2:30 (times from her schedule) · This Month questions (have)
  2nd:    clocks to 5 minutes; "Is reading a.m. or p.m.?"
  3rd:    "Math starts 9:15 and ends 9:50. How long?" (from her real schedule) · clocks to the minute
  4th–5th: elapsed time across the hour; a week's timetable to read
  ```
- **Alive:** the times are **her own day's cards** (the schedule knows them); the event countdown uses a date Mom
  sets (birthday, trip, co-op); the grid is the real month.
- **Printed / tablet:** draw hands on paper; on the tablet the same (ink), with "check" showing the right clock.
- **Complements drills:** no clock deck exists; this is new skill, not repetition.
- **Answers:** parent page lists each clock's time and each elapsed answer.
- **How often / long:** once a week, 5 min; This Month already covers the calendar questions in 1st.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st · **W** only clocks her math book has reached (it reads her book position or your "taught" tick) · **T** Mathematics part · **R** no clock deck today; if one is added, its misses become the clocks.
- **Bad idea if:** clocks are random times with no meaning to her day, or it runs before her book teaches clocks.

### 3. Money 💰 (a ladder)
- **Bands:** 1st–8th (K: sort coins by look only, if Mom wants).
- **On the page by band:**
  ```
  1st:     Name the coin → write its value. Which is worth more? (pictures of coins)
  2nd:     Count the coins → ¢. "You have 3 dimes and 2 nickels. Can you buy a 45¢ apple?"
  3rd–4th: Making change from her own price list; Save · Spend · Give split of a real amount (have, keep)
  5th–6th: Unit price: which box is the better buy? · a 1-month budget from a made-up allowance
  7th–8th: 20% off, 7% tax, a tip; simple interest; compare two phone plans
  ```
- **Alive:** amounts generated by rule each week (like the number banks: answer computed, then solved again as a
  check); the boys' Save·Spend·Give and needs/wants stay; the frozen three change problems become generated ones.
- **Printed / tablet:** coin pictures print; tablet adds nothing needed.
- **Complements drills:** no money deck; ties to her real allowance or wage points (the app's "points are wages").
- **Answers:** parent page.
- **How often / long:** 1 page every other week at 1st–2nd; weekly 3rd up; 10 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st · **W** only coins and amounts already taught · **T** Mathematics part · **R** a missed math-facts card can be the price ("4 + 3" becomes "a 4¢ pencil and a 3¢ eraser").
- **Bad idea if:** coins are drawn too small to tell apart in print, or the problems are the same every week.

### 4. My Number Card 🔢 (filled in by the child, kept)
- **Bands:** Pre-K–8th, one face per stage of the math-picture ladder (study §19).
- **On the page:**
  ```
  Pre-K–K: number path 1–10 / 1–20 — fill the missing squares
  1st–2nd: hundred chart with gaps — fill the missing numbers; colour the tens column
  3rd–4th: 10×10 times table — she fills the facts she KNOWS; the empty squares are her list
  5th–6th: one line holding ½ · 0.5 · 50% — she places this week's 6 values
  7th–8th: formula card — the name and a picture are printed; she writes the formula
  ```
- **Alive:** the gaps are **her trouble cards and newest cards** (study's Practice Again), so the card shows what she
  is learning; the stage comes from her Math Fluency Path / math cards.
- **Printed / tablet:** same; "check" on the tablet reveals one square at a time.
- **Complements drills:** the drill asks one fact; the card puts the facts in a pattern (rows, columns, fact families).
- **Answers:** parent page (the full chart).
- **How often / long:** once a week, 5 min; a filled card can be kept as a reference in the binder.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st · **W** fills what she knows · **T** Computation · **R** her trouble facts are the gaps — the same fact, seen as part of a row or column, not a flash card.
- **Bad idea if:** printed already filled in — then it is a poster, not practice.

### 5. The Kindergarten set (four pages)
- **Today tile** (daily strip): day name, date number, weather tap/circle, count the days of school.
- **Sound Chart:** 26 letters, each with a picture; letters she has met are dark, new ones dotted; she writes the
  little letter beside the big one for this week's letters only.
- **Number Path to 20:** fill the gaps; "one more than 7 is __"; two ten-frames as "10 and some more" (study §19).
- **Me, by Myself:** write my name with no dots; draw my family; say Mom's phone number to a grown-up (Mom ticks).
- **Alive:** letters from her phonics book or Letters deck (the study's R4 — Logic of English A order); numbers from
  her Numbers deck; nothing typed per week.
- **How often / long:** Today tile daily (1 min); the other three once a week each (5 min).
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** with you (K is the one band that may need you) · **W** only letters and numbers already met · **T** the K–1 listening and word-sound parts · **R** a missed Letters card becomes the letter she writes alone.
- **Bad idea if:** it is just Julian's notebook with harder words — K needs sounds and writing alone, not more tracing.

### 6. My Week Plan 🗓️
- **Bands:** 3rd–8th (3rd–4th: plan a day; 5th–6th: a week; 7th–8th: a week plus a project due later).
- **On the page:**
  ```
  This week's must-dos (from Mom's schedule):  ▢ ……  ▢ ……  ▢ ……
  Due later: [unit project] — due Fri 12/5. Steps: 1 ___ 2 ___ 3 ___
  MON  I plan: ________  ⏱ guess __ min  | Did it? ✓ ✗  real __ min
  …
  Friday check: What took longer than I guessed? What will I change?
  ```
- **Alive:** the must-dos and due dates come from **his schedule**; the "real minutes" can be filled from the
  schedule's own finish times on the tablet.
- **Printed / tablet:** paper as above; the tablet fills "real" and "did it" from the app.
- **Complements drills:** nothing in drills asks him to plan; this is the 7th–8th "Open" part (study §8).
- **Answers:** none; Mom looks at the Friday check.
- **How often / long:** Monday 5–10 min, a 1-min tick each day, Friday 5 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone · **W** plans what's already assigned · **T** none · **R** none directly — it is the 7th–8th "Open" part.
- **Bad idea if:** the plan is already filled in for him (then it is today's checklist, which exists).

### 7. Sum It Up ✍️
- **Bands:** 3rd–8th. (1st–2nd: no separate page — My Reading's "draw it + one sentence" does this job alone.)
- **On the page:** "What did I learn in ____ today?" — the subject comes from **yesterday's finished cards** or a unit
  page. 3rd–4th: 3 facts → 1 sentence. 5th–6th: notes in two columns (big idea | details) → 2-sentence summary.
  7th–8th: question / notes / summary (a Cornell-style layout) or a claim + evidence.
- **Alive:** the topic is from his schedule and units; never the same subject two days running.
- **Printed / tablet:** same; tablet adds nothing.
- **Complements drills:** drills test single facts; this asks him to connect a lesson into a few sentences.
- **Answers:** a 3-line checklist for him; Mom reads.
- **How often / long:** 2 times a week, 5–10 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 3rd · **W** about a lesson already done · **T** Reading (summary and main idea) · **R** a missed science or history card can be named as one of the "3 facts".
- **Bad idea if:** it asks for a summary of something he did not read or hear.

### 8. My Day ☀️ (picture schedule)
- **Bands:** Pre-K–K.
- **On the page:** 5–6 picture boxes in a row: breakfast · notebook · letters · play · lunch · story. **First → then**
  arrow. Circle what's next; tick when done; a box to draw "my favourite part".
- **Alive:** the boxes come from **his own day's cards** (the schedule), with a small set of pictures (about 20).
- **Printed / tablet:** printed with picture boxes; the tablet can tick with a tap.
- **Complements drills:** none in drills; it replaces the calendar's job of "where am I in time" at this age.
- **How often / long:** daily, 1 min, as the first strip on the daily page — not its own page.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** with you (Pre-K) · **W** ✅ · **T** none · **R** none — it is orientation, not review.
- **Bad idea if:** it becomes another page to fill in rather than a strip he looks at.

### 9. Look Outside 🌤️
- **Bands:** Pre-K–5th.
- **On the page:** Pre-K–K: circle today's weather (sun, cloud, rain, wind, snow); draw what I see. 1st: a week's
  weather tally + "is it light when I wake up?" 2nd–3rd: temperature (read a picture thermometer), a nature sketch with
  two labels. 4th–5th: a small data table (high temp, sky, rain) → a bar graph on Friday.
- **Alive:** the season from the date; one seasonal "look for" prompt from a pool of ~40 (first frost, which trees
  lost leaves, moon shape tonight).
- **Printed / tablet:** same; the tablet may fill today's temperature if the app has it (it is not known that it does).
- **Complements drills:** science vocabulary cards (Ellis's "weathering") get a real-world look.
- **How often / long:** a strip every day or one page a week, 2–5 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st · **W** ✅ real-world, fun · **T** Science · **R** a missed science-word card ("weathering") can be the week's "look for".
- **Bad idea if:** done indoors from memory — it should go with a real look out the window.

### 10. Map It 🧭
- **Bands:** K–8th.
- **On the page:** K–1: a simple map of a room with a key (draw a toy where the X is). 2nd–3rd: N/E/S/W on a grid map;
  "go 2 east". 4th: North Carolina — regions, rivers, the capital, where we live. 5th–6th: US / world, latitude and
  longitude on a simple grid. 7th–8th: a map tied to his history unit (where the Normans came from, a trade route).
- **Alive:** places from **his units** (Monarchy, US states — the states-and-capitals rotation already exists).
- **Printed / tablet:** outline maps print; the tablet adds nothing needed.
- **Complements drills:** states-and-capitals cards become places on a map, not a list.
- **Answers:** parent page.
- **How often / long:** once every two weeks, 10 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 2nd · **W** only places from units already begun · **T** Social Studies · **R** a missed capital or place card is the one he finds and labels.
- **Bad idea if:** a blank world map for a 6-year-old — too big a jump.

### 11. Move & Think 🧠 (brain-break pool)
- **Bands:** all.
- **On the page:** half movement, half a small think. Movement: "10 frog jumps, then spell your name in the air";
  older: a routine that gets the heart going for about 5 minutes (gentle 5-minute movement did not help time on
  task in the research; harder or longer did). Think, by band: Pre-K–K patterns and mazes; 1st–2nd dot-to-dot by 2s, find the
  difference; 3rd–4th logic grid 3×3, number puzzles; 5th–8th KenKen-style, logic grids, riddles.
- **Alive:** a pool of ~30 per band, rotating by week, so a page comes back about twice a year; puzzles generated
  by rule where possible (mazes, number puzzles).
- **Answers:** on the parent page — **never on the child's page** (today Lincoln's are in light grey on his).
- **Complements drills:** it is a break; it should not quietly be more drill.
- **How often / long:** between days, as now; 3–5 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone (Pre-K: with you) · **W** ✅ — it is a break · **T** none · **R** none on purpose.
- **Bad idea if:** word searches — they teach nothing; keep them only as a rare treat.

### 12. My Progress 📈
- **Bands:** 3rd–8th (1st–2nd: colour a bar of "facts I know", with Mom).
- **On the page:** a simple graph he plots himself: **facts or cards known, and accuracy** — not speed alone (the
  reading-help guide warns speed-only timings can sap motivation); a test score once it lands; a goal line he
  draws; "next week I will ___". An optional "typed ___ minutes" line for keyboarding (Part 1, F).
- **Alive:** the numbers come from **his drills** (accuracy, mastered count) or his test scores — replacing the
  typed-in score table.
- **Printed / tablet:** he plots the dot by hand on both.
- **Complements drills:** the drill records progress; this lets him see and own it.
- **How often / long:** Friday, 3 min.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 3rd · **W** ✅ · **T** none · **R** shows the drill numbers to the child in a new form — a line he draws.
- **Bad idea if:** it graphs something he can't change by practising (a percentile once a year).

### 13. Sound & Spelling Chart 🔤 (grows with the child)
- **Bands:** K–8th.
- **On the page:** K–1: sound chart (above). 1st–2nd: the phonograms she has met so far, each with one word she
  writes. 3rd–4th: spelling rules she has met (rule printed, she writes 2 examples). 5th–8th: roots and affixes from
  his Word Roots unit — root, meaning, two words he finds.
- **Alive:** from her phonics book position, her spelling unit, his Word Roots stage.
- **Complements drills:** drills test a word; the chart gathers them into a pattern — the "why" the study found
  carries to new words.
- **How often / long:** add to it once a week, 5 min; it is a kept page, not a new page each week.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** alone from 1st · **W** adds what was already taught · **T** Word Analysis; spelling (3rd up) · **R** a missed spelling or root card becomes an example she writes under its rule.
- **Bad idea if:** printed complete — a poster on the wall does the same job better.

### 14. In the News 🗞️
- **Bands:** 6th–8th.
- **On the page:** Mom (or the child) picks one kid-safe news story; the child writes who / what / where / why it
  matters, a question he has, and finds the place on a map.
- **Alive:** the story is chosen fresh each week — **this needs a person to choose it**; the app should not pull news.
- **How often / long:** every other week, 10 min. Evidence: discussing current events goes with higher civics
  scores in 8th grade, not in 4th [research — moderate, a link only] — so 6th up, and best talked over with you.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** fails: you (or he) must choose the story → **off by default** · **W** ✅ · **T** none · **R** none.
- **Bad idea if:** the family doesn't want news in school — leave it off.

### 15. Write it in Cursive (only if Mom says yes)
- **Bands:** 2nd–4th to learn; 5th–8th to keep (signature, reading old documents).
- **On the page:** 2 letters a week from a fixed order, then a short line using them, copied from a model on the
  *previous* page, then written from memory.
- **Alive:** the letter order is fixed; the words come from her own spelling list.
- **How often / long:** 3 times a week, 5–10 min, for about a school year.
- **Evidence:** cursive lessons make cursive better; no solid evidence it helps reading or learning more than print
  (Part 1, F). North Carolina's cursive law binds public schools, not home schools.
- **Her test (alone · warm-up · test-ready · review in a new way):** **A** ✅ once taught · **W** **fails as new teaching** — learning cursive letters is a lesson, not a warm-up → **off by default**; switch on only after the letters are taught, as practice · **T** none · **R** her spelling words are the practice words.
- **Bad idea if:** it displaces print practice before print is easy, or uses time a child needs for writing ideas.

### 16. About Me / Keep Safe 💛 (fix the frozen pages; add Pre-K and K faces)
- **Bands:** all six (faces in Part 2).
- **On the page (1st up):**
  ```
  FRONT:  🙋 My full name ____________   🏠 My address ____________ ____________
          📱 Mom's phone ___-___-____    📱 Dad's phone ___-___-____
          🚨 If I call 911 I say: "I need help at ______. My name is ______."
  BACK:   the answers, printed upside-down at the foot — check after, fix any miss
  ```
- **What changes from today [fact → fix]:** Lucy's page prints the answer **beside** each line and says "cover & say
  it"; the boys' says "cover the page". Both rely on the child covering. The answers move to **the back** (or your page);
  the front is lines only. The tablet hides them until she taps Check.
- **Alive:** the facts come from the Notebook tab's personal info (already there). The page shows **every two weeks
  until all are right twice in a row**, then monthly — the app can't know that on paper, so you tick "knows it" on
  the parent page (or the tablet's Check records it).
- **3rd up adds** one rotating safety question from a small pool (~12: "the smoke alarm goes off — what do you do?").
- **Her test:** **A** alone from 1st (Pre-K–K with you) · **W** ✅ · **T** none · **R** none — it is real-life memory.
- **Answers:** the back / your page. **How often / long:** as above, 3–5 min.
- **Bad idea if:** the page goes on a device or a public binder with the address printed on the front — keep it in
  the child's own notebook (Lucy's footer already says "keep this private").

### 17. Catch the Mistake 🔍
- **Bands:** 2nd–8th.
- **On the page:** a short worked example with **one** planted mistake — a math step, a missing capital, a wrong date
  on a calendar, a clock drawn wrong. "Mom solved this. Find her mistake and fix it."
- **Alive:** made by rule from the child's own level: math from her facts and current chapter (made and checked like
  the number banks); capitals from a pool of plain sentences; dates from the real month.
- **Never:** a planted **misspelling** of a word she is learning (your 9/21 rule; deep study §21).
- **Printed / tablet:** circle and fix on paper; on the tablet, tap the wrong step, then write the fix.
- **Her test:** **A** alone · **W** ✅ — kids like catching a grown-up · **T** the find-the-mistake format of the
  3rd-grade-up tests (deep study §25) · **R** a math fact she keeps missing can be the planted wrong answer —
  she has to know it to catch it.
- **Answers:** your page. **How often / long:** 2× a week, 3 min. **Bad idea if:** more than one mistake per item
  at 2nd–3rd — it turns into a hunt.

---

### The specs against her test, at a glance

| # | Page | Alone? | Warm-up? | Test-ready? | Drill trouble, new way? | Verdict |
|---|---|---|---|---|---|---|
| 1 | My Reading | from 1st | ✅ | ✅ | ✅ | **build first** |
| 2 | Time | from 1st | ✅ if it follows her book | ✅ | ◑ | **build** |
| 3 | Money | from 1st | ✅ if it follows her book | ✅ | ✅ | **build** |
| 4 | My Number Card | from 1st | ✅ | ✅ | ✅ | **build** |
| 5 | K set | with you | ✅ | ✅ | ✅ | **build** (K may use you) |
| 6 | My Week Plan | ✅ | ✅ | — | — | build for 5th up |
| 7 | Sum It Up | from 3rd | ✅ | ✅ | ✅ | **build** |
| 8 | My Day | with you | ✅ | — | — | build (Pre-K may use you) |
| 9 | Look Outside | from 1st | ✅ | ✅ | ◑ | build |
| 10 | Map It | from 2nd | ✅ | ✅ | ✅ | build |
| 11 | Move & Think | ✅ | ✅ | — | — | build (replaces frozen sets) |
| 12 | My Progress | from 3rd | ✅ | — | ◑ | build |
| 13 | Sound & Spelling Chart | from 1st | ✅ | ✅ | ✅ | **build** |
| 14 | In the News | ✗ | ✅ | — | — | **demoted: off by default** |
| 15 | Cursive | ✅ | ✗ (new teaching) | — | ◑ | **demoted: off until taught** |
| 16 | About Me fix | from 1st | ✅ | — | — | **fix** (small) |
| 17 | Catch the Mistake | ✅ | ✅ | ✅ | ✅ | **build** |

**Dropped** (fail her test or the research): word searches as learning, minutes-only reading logs, copy-it-three-times,
stand-alone feelings charts beyond Julian's faces, "Tell It Back" for 1st–2nd as a written page (needs you to write —
it stays a talk, not a page).

---

# Part 5 — Defaults: what shows when a grade is chosen

**How to read these [my read]:** "On" = switched on for a **new** child at this band, or when you move a child up a
band. **A child you have already set up keeps exactly what you set** — nothing turns itself on. "Off" = in the list
for that band, ready to tap. Pages not listed for a band don't show in its list at all (you can still reach them
through the per-kind override). Counts are **the child's pages in a week**, not counting the parent page, unit pages
or attached workbook pages (Daily Grams). Every page also has days, as today.

Why a cap: there is no research on how many notebook pages fit an age (study §10). The caps below come from the
minutes in Part 1, added up, and kept under about **15 minutes a day for Pre-K–K, 20 for 1st–2nd, 30 for 3rd–4th,
35–40 for 5th–8th** of notebook time. That is a guess to test with the study's R2 (how long a notebook takes now).

### Pre-K
| On | Off (pick from) | Not shown |
|---|---|---|
| Cover · daily page ×5 (with the **My Day** strip and the weather circle) · This Month (find today) · ABC Practice · parent page | Days & Seasons · All About Me (Pre-K face) · Move & Think · Look Outside page | anything with clocks, money, maps, writing about reading |
**About 8–9 pages a week.** (Julian today: 9 — he stays as he is.)

### K
| On | Off | Not shown |
|---|---|---|
| Cover · daily page ×5 (Today tile, a letter + its sound, a number to 20, one short word, name alone) · Sound Chart · My Number Card (path to 20) · Me, by Myself (monthly) · parent page | This Month (find today) · Look Outside · Move & Think · Map It (my room) · Read to Me · Days & Seasons | clocks past "today/yesterday", coins beyond a sort, written summaries |
**About 9–10 pages a week.**

### 1st–2nd
| On | Off | Not shown |
|---|---|---|
| Daily page ×5 · This Month (with the questions) · **Time** · **My Reading** · **My Number Card** (hundred chart / path → line) · My Words (if a speller) · End of Week · parent page | **Money** (on every other week at 1st; weekly at 2nd) · Months of the Year · All About Me (from-memory face) · Look Outside · Map It · Move & Think · Sound & Spelling Chart · Catch the Mistake (2nd) · listen-and-pick practice (from February for a child testing in spring) | planners, formula card, news, cursive |
**About 11–12 pages a week.**

### 3rd–4th
| On | Off | Not shown |
|---|---|---|
| Daily page ×5 · weekly page (schedule) · **My Reading** · **My Number Card** (× table / fraction line) · **Money** · Sum It Up · End of Week (with My Progress) · parent pages | Time (elapsed) · My Week Plan (a day at a time) · Memory & Civics · All About Me (safety plan) · Look Outside · **Map It (North Carolina in 4th)** · Move & Think · Sound & Spelling Chart (rules) · **Catch the Mistake** · Notes · Cursive (only after it is taught) · creative / story page | formula card, news |
**About 13–14 pages a week.**

### 5th–6th
| On | Off | Not shown |
|---|---|---|
| Daily page ×5 · **My Week Plan** · My Reading · Sum It Up / notes · **My Number Card** (fraction · decimal · percent line; formula card in 6th) · Money (unit price / budget) · End of Week with **My Progress** · parent pages | Memory & Civics · Wilderness Skills · All About Me (strengths & goal) · Map It · Look Outside (data) · Move & Think · Sound & Spelling Chart (roots) · Catch the Mistake · In the News · creative / story page | picture schedules, sound charts, coin pictures |
**About 13–14 pages a week.**

### 7th–8th
| On | Off | Not shown |
|---|---|---|
| **My Week Plan** (front page, with due-later) · daily page ×5 (the Standard page from study §13) · Sum It Up (question / notes / summary) · My Reading (claim + proof) · My Number Card (formula card; integers) · Money (percent, tax, budget) · My Progress · parent pages | Catch the Mistake · In the News · Map It (from history) · Memory & Civics · Wilderness Skills · All About Me (contacts, a paragraph) · Move & Think · roots chart · creative page | anything picture-first for little ones |
**About 11–12 pages a week** — fewer, longer pages; by this age the notebook is a planner that quizzes her (study §13).

**Who each "On" page needs:** at Pre-K, all of them need you; at K, you start and the child finishes; **from 1st up,
every "On" page is one the child can do alone** (your test A). Pages that need you above K (In the News) are off.

---

# What I could not verify

- **How long notebook pages should take at each age.** No research found; every minute figure and page cap here is
  my estimate. The deep study's R2 (how long a notebook takes now) is the way to check.
- **Whether the 1st–2nd Iowa math part asks about clocks and coins.** The publisher lists the parts, not the items.
- **Any study of homeschool morning menus** or of a daily "morning work" routine across a school year. The support is
  for short review warm-ups in general.
- **An exact age, from a pediatric body, for knowing a phone number and address.** Only agencies' and children's-health
  sites' advice; no study of phone-number songs.
- **When a child can plan a week rather than a day.** No study names an age.
- **Self-graphing** one's own reading speed or facts, on its own. Only tiny studies.
- **Copywork** tested on its own; **crosswords, word searches and puzzle breaks** as learning or as attention breaks;
  **Cornell notes** by name; **news reading** and reading scores.
- **Reading logs:** no study compares a minutes log with a book log; the one study on required logs is small.
- **Several numbers were read second-hand**, not in the papers: Writing Next's effect sizes (from a state summary),
  the 8th-grade review-quiz study, the national early-literacy panel's correlations, the handwriting meta-analysis's
  study count, the financial-education effect sizes. Each is marked in Appendix A.
- **North Carolina's own English standards** (adopted 2017) were not checked against the Common Core codes used in B
  and F; they are usually the same, but I did not confirm it.
- **North Carolina's new 2026 math standards** (in effect 2028–29): read for time, money, multiplication and ratio;
  cone and sphere volume were not found in a keyword search and need a proper read.
- **Sara's and Melanie's children** — nothing was read about them. K and 7th–8th are planned from the bands, not from
  the children.
- **Nothing was rendered.** Page sketches are text; whether each fits a page is for the build session to measure.

---

# Questions for you (each has a default)

1. **Turn the per-kid page list into a per-band list** — when you pick a grade, that band's pages show and you tick
   the ones you want? **Default: yes.** Kids you've already set up keep exactly what they have.
2. **Which pages first?** **Default:** About Me fix (small) → My Reading → Time and Money for Lucy → My Number Card →
   the K set. Then Sum It Up, Catch the Mistake, My Week Plan.
3. **Lucy's Time and Money pages follow her math book** (only what's been taught), or start now with hour clocks and
   coins? **Default: follow her book**, with a "taught" tick on the Notebook tab you can press early.
4. **Cursive** — teach it, and when? **Default: off.** If yes, in 2nd–3rd as a lesson first, then a practice page.
5. **Handwriting pages on paper, not the tablet, for Julian and Lucy?** **Default: yes** for the handwriting parts
   only (one small study found a stylus the weakest way to practise letters); everything else stays on the tablet.
6. **Reading log without minutes** — tick the days, plus one short job? **Default: yes.**
7. **In the News for Lincoln** (and Taylor)? **Default: off**; it needs someone to choose the story.
8. **Brain breaks: swap the frozen puzzle pages for a movement-plus-puzzle pool**, and move all answers to your page?
   **Default: yes.**
9. **Catch the Mistake** — OK to plant a wrong math step, a missing capital or a wrong date (never a misspelling of a
   word they're learning)? **Default: yes.**
10. **Weekly page caps** (Part 5: about 9 Pre-K, 10 K, 12 at 1st–2nd, 14 at 3rd–6th, 12 at 7th–8th)? **Default: yes,
    as a soft cap** — the Notebook tab warns past it, nothing is blocked.
11. **Memory & Civics and Wilderness Skills** — keep for the boys and offer from 3rd up? **Default: yes, optional.**
12. **The K set for Zuri (Sara's family) first**, since she starts Nov 30? **Default: ask Sara** — one question: how
    long should her notebook take?

---

# Appendix A — sources

How each was read: **(a)** on the source page itself · **(b)** abstract or index record only · **(c)** a secondary
summary or search snippet. Strength is given in the text where the claim is used. This plan also relies on the deep
study's Appendix C (retrieval, spacing, spelling, math pictures, test levels), which is not repeated here.

**Standards and law**
- Common Core math, full text (a) — https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf ; grade pages (a) — https://www.thecorestandards.org/Math/Content/1/MD/
- NC K-12 Math Standard Course of Study, 2017 — in effect now (a) — https://docs.google.com/document/d/1ZCt83aTtuev58rHlZkakK989vziGI3eLk2xNXi8u_4o (linked from NCDPI's Standard Course of Study page)
- NC K-12 Math Standards, 2026 — in effect 2028–29 (a) — https://docs.google.com/document/d/1LxwEUZkpFTH77pZ0GQgazvAZQNllNx-YJcsp-K3siKw ; adoption and timeline (a) — https://www.dpi.nc.gov/districts-schools/classroom-resources/academic-standards
- NCDPI Quick Reference Guides, K–3 (searched for calendar terms) (a) — e.g. https://www.dpi.nc.gov/documents/publications/catalog/is183-quick-reference-guide-k/open
- NC Foundations for Early Learning and Development, 2013 (a) — https://ncchildcare.ncdhhs.gov/Portals/0/documents/pdf/N/NC_Foundations.pdf
- NC Social Studies 2021, geography and civics strand maps and K–5 unpacking documents (a) — https://www.dpi.nc.gov/districts-schools/classroom-resources/office-teaching-and-learning/standard-course-study/social-studies/standard-course-study-supporting-resources ; geography — https://docs.google.com/document/d/1g0DvO7CATDs4zjeM6m8OAIRl5kSYcojBdD5NH9TLOU0 ; civics — https://docs.google.com/document/d/1RFLZww8vOpvtrYe8Zpfa6d0U0d79vsFo7MWflcUfYEE
- NC Science Standards 2023 (a) — https://docs.google.com/document/d/1zdEt2pw3-au5PYoM2svrNfx7ibsxrJpAUwxUpRoK-fA
- NGSS K-ESS2-1, 1-ESS1-1, 1-ESS1-2, MS-ESS1-1 (a) — https://www.nextgenscience.org/pe/k-ess2-1-earths-systems (and sibling pages)
- Common Core ELA: RF.K.1d, RF.K.3a, RF.1.3, RF.2.3d, RF.3.3a–b, L.4.4b–L.8.4b, W.3.6–W.6.6, L.1.1a (a) — https://www.thecorestandards.org/ELA-Literacy/
- NC "Back to Basics", Session Law 2013-71 (a) — https://www.ncleg.gov/Sessions/2013/Bills/House/PDF/H146v3.pdf ; current statutes G.S. 115C-81.75 and 81.80 (a) — https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/ByArticle/Chapter_115C/Article_8.html
- NC home-school requirements and testing (a) — https://www.doa.nc.gov/divisions/non-public-education/home-schools/requirements-recommendations · https://www.doa.nc.gov/divisions/non-public-education/home-schools/faqs/testing
- Iowa Assessments test descriptions by level (a) — https://info.riversideinsights.com/datamanager-onlinehelp/iowa-assessments-test-descriptions
- National Standards for Personal Financial Education, 2021 (a) — https://www.jumpstart.org/wp-content/uploads/2023/04/2021_Natl_Standards_Downloadable_final.pdf
- States requiring cursive, EdWeek 2024 (a) — https://www.edweek.org/policy-politics/the-number-of-states-that-require-schools-to-teach-cursive-is-growing/2024/11

**Practice guides (federal What Works Clearinghouse)**
- Teaching Elementary School Students to Be Effective Writers, 2012 (a) — https://ies.ed.gov/ncee/wwc/PracticeGuide/17
- Teaching Secondary Students to Write Effectively, 2016 (a) — https://ies.ed.gov/ncee/wwc/PracticeGuide/22
- Improving Reading Comprehension K–3, 2010 (a) — https://ies.ed.gov/ncee/WWC/PracticeGuide/14
- Providing Reading Interventions for Students in Grades 4–9, 2022 (a) — https://ies.ed.gov/ncee/wwc/PracticeGuide/29
- Foundational Skills to Support Reading K–3, 2016 (a) — https://ies.ed.gov/ncee/wwc/PracticeGuide/21
- Self-Regulated Strategy Development intervention report (a) — https://ies.ed.gov/ncee/WWC/Docs/InterventionReports/wwc_srsd_111417.pdf

**Time, routines, safety, chores, planning, feelings**
- Children's time words: Tillman & Barner 2015 (c) — https://bps.org.uk/research-digest/children-use-time-words-seconds-and-hours-long-they-know-what-they-mean ; Tillman et al. 2017 (c) — https://escholarship.org/uc/item/4w67t91d
- Friedman on children's representation of the week and year (c) — https://zenodo.org/records/889746/files/article.pdf · https://digitalcommons.oberlin.edu/faculty_schol/2377
- Calendar time: Beneke, Ostrosky & Katz 2008 (c) — https://www.naeyc.org/node/126 ; rethinking calendar activities (a) — https://dreme.stanford.edu/news/reimagine-calendar-activities-in-early-childhood-classrooms
- Picture schedules: Pyramid Model excerpt (c) — https://brookespublishing.com/wp-content/uploads/2020/09/Unpacking-PM_excerpt.pdf ; Reis 2018 (b) — https://uknowledge.uky.edu/edsrc_etds/65 ; Zimmerman et al. 2017 (c)
- Safety facts (c, all convention): Cleveland Clinic — https://health.clevelandclinic.org/teach-child-to-call-911 ; Raleigh Fire — https://raleighnc.gov/fire/services/ready-raleigh-guide-emergency-preparedness/preparing-children-emergencies ; Ready Iowa — https://ready.iowa.gov/be-prepared/prepare-kids ; NYC Emergency Management — https://www.nyc.gov/site/em/ready/kids.page
- AAP chores by age (a) — https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/Chores-and-Responsibility.aspx
- Chores and later skills: White, DeBoer & Scharf 2019 (c) — https://www.psychologytoday.com/us/blog/parenting-translator/202204/should-you-be-making-your-child-do-chores ; Tepper et al. 2022 (c) — https://chadd.org/attention-article/is-doing-household-chores-related-to-executive-functioning/
- Self-monitoring meta-analysis 2023 (c) — https://link.springer.com/article/10.1007/s10648-023-09718-4
- HOPS organizing program, Langberg et al. 2018 (c) — https://pass.vcu.edu/media/pass/pdfs/2017-52418-001.pdf-correctedByPAVE(1).pdf
- Children overrate their performance: Xia et al. 2024 (b) — https://research-portal.uu.nl/en/publications/childrens-overestimation-of-performance-across-age-task-and-histo/ ; Van Loon et al. 2017 (c)
- Emotion knowledge: Trentacosta & Fine 2010 (c) — https://pmc.ncbi.nlm.nih.gov/articles/PMC2975582 ; Preschool PATHS (c) — https://pure.psu.edu/en/publications/improving-young-childrens-social-and-emotional-competence-a-rando/ ; RULER (c) — https://link.springer.com/article/10.1007/s11121-012-0305-2
- Financial education in schools: Kaiser & Menkhoff 2020 (c) — https://www.diw.de/de/diw_01.c.701080.de/publikationen/externe_referierte_aufsaetze/2020_0000/financial_education_in_schools__a_meta-analysis_of_experimental_studies.html ; Kaiser et al. 2020 (b) — https://www.nber.org/papers/w27057

**Handwriting, cursive, typing**
- Santangelo & Graham 2016 handwriting meta-analysis (b) — https://asu.elsevierpure.com/en/publications/a-comprehensive-meta-analysis-of-handwriting-instruction/
- Puranik, Lonigan & Kim 2011, name and letter writing (b) — DOI 10.1016/j.ecresq.2011.03.002 ; Puranik & Lonigan 2012 (b) — DOI 10.1016/j.ecresq.2011.09.003
- Li & James 2016, tracing vs copying (a) — https://can.lab.indiana.edu/publications/pub-files/2016-li-and-james-apa.pdf
- Iowa Reading Research Center, cursive systematic review 2026 (a) — https://irrc.education.uiowa.edu/sites/irrc.education.uiowa.edu/files/2026-07/Cursive-Systematic-Review-Technical-Report.pdf
- Semeraro et al. 2019 (a) — https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0209978 ; Berninger 2009 press release (c) — https://www.washington.edu/news/2009/09/16/the-pen-may-be-mightier-than-the-keyboard/
- Laptop vs longhand notes, Urry et al. 2021 replication (b) — DOI 10.1177/0956797620965541
- Stylus vs pencil, Mayer et al. 2020 (c) — https://pmc.ncbi.nlm.nih.gov/articles/PMC6987467 ; Gerth et al. 2016 (b) — DOI 10.3389/fpsyg.2016.01308
- Sentence combining and study of models, Writing Next synopsis (c) — https://www.oregon.gov/ode/educator-resources/essentialskills/Documents/essentialskillwriting_hs_level2_writing_next_synopsis.pdf

**Reading and writing habits**
- Required vs voluntary reading logs, Pak & Weseley 2012 (b) — https://eric.ed.gov/?id=EJ1098404
- National Reading Panel 2000, fluency chapter (a) — https://www.nichd.nih.gov/sites/default/files/publications/pubs/nrp/Documents/report.pdf
- Mol & Bus 2011, leisure reading (c) — https://scholarlypublications.universiteitleiden.nl/access/item%3A2899523/view
- Reading-motivation meta-analysis, van der Sande et al. 2023 (a, in part) — https://pure.eur.nl/ws/portalfiles/portal/85465579/Effectiveness_of_Interventions_that_Foster_Reading_Motivation.pdf
- Graham & Hebert 2010, *Writing to Read* (a) — https://www.thewritingrevolution.org/wp-content/uploads/2017/05/Writing-to-Read.pdf
- Graham et al. 2012, elementary writing meta-analysis (b) — https://asu.elsevierpure.com/en/publications/a-meta-analysis-of-writing-instruction-for-students-in-the-elemen/
- Stevens, Walker & Vaughn 2017, fluency for students with learning disabilities (a) — https://pmc.ncbi.nlm.nih.gov/articles/PMC5097019
- Cornell notes, one 8th-grade study (c) — https://digitalcommons.buffalostate.edu/jiae/vol10/iss1/1

**Thinking, maps, science, breaks, word study, news**
- Movement breaks: Daly-Smith et al. 2018 (a) — https://pmc.ncbi.nlm.nih.gov/articles/PMC5884342 ; Watson et al. 2017 (b) — https://doaj.org/article/4d46de7b6526480b8957874bbe9b8b05 ; Infantes-Paniagua et al. 2021 (b) — https://www.mdpi.com/2076-3425/11/6/675
- Word searches (expert opinion) (c) — https://www.readingrockets.org/blogs/sound-it-out/are-word-searches-waste-instructional-time
- Patterning: Rittle-Johnson, Zippert & Boice (c) — https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/07/19031046/BRJZippertBoice.pdf ; Kidd et al. 2014 (c) — https://nssa.stanford.edu/studies/instructing-first-grade-children-patterning-improves-reading-and-mathematics ; kindergarten replication (c) — https://files.eric.ed.gov/fulltext/ED617621.pdf
- Spatial training: Uttal et al. 2013 (b) — https://pubmed.ncbi.nlm.nih.gov/22663761/ ; Hawes, Gilligan-Lee & Mix 2022 (b/c) — https://openresearch.surrey.ac.uk/esploro/outputs/journalArticle/Effects-of-Spatial-Training-on-Mathematics/99783428802346
- No far transfer from chess and brain training, Sala & Gobet 2017 (b) — https://journals.sagepub.com/doi/10.1177/0963721417712760
- Children and maps, Liben & Downs (c) — https://core.ac.uk/download/191973459.pdf
- Science notebooks, Ruiz-Primo et al. (c) — https://cresst.org/publication/looking-into-students-science-notebooks-what-do-teachers-do-with-them/
- Civics and current-events discussion, CIRCLE (a) — https://circle.tufts.edu/latest-research/discussion-debate-and-simulations-boost-students-civic-knowledge
- Early literacy predictors, National Early Literacy Panel (c) — https://www.readingrockets.org/article/nelp-report-developing-early-literacy
- Word walls (expert opinion) (c) — https://shanahanonliteracy.com/blog/should-we-build-a-word-wall-or-not
- Word-part teaching: Goodwin & Ahn 2013 (b/c); Bowers, Kirby & Deacon 2010 (c) — https://www.readingrockets.org/resources/resource-library/effects-morphological-instruction-literacy-skills-systematic-review

**Morning menus and warm-ups** (practitioner pages are idea sources only — convention, not evidence)
- Practitioner pages read (a): alivinglearningco.com (homeschool morning menus) · happystronghome.com (classical morning menu) · stephaniebooe.com (inside our morning menu) · joannaoverly.com (morning time menus) · apopofyou.com (teaching with a morning menu) · wanderhomeschooling.com · mudpieswithsprinkles.com (preschool morning menu) · gatheringgracehome.com (morning menus for preschool) · lifeabundantly.squarespace.com (preschool morning binder) · confessionsofahomeschooler.com (preschool daily learning notebook) · treehouseschoolhouse.com (morning time) · rootedchildhood.com (morning work) · aliciahutchinson.com (morning meetings) · homeschoolbettertogether.com (morning basket with older kids; how long morning time should be) · outschool.com (homeschool morning basket)
- Retrieval practice in classrooms, Agarwal, Nunes & Blunt 2021 (b) — https://link.springer.com/10.1007/s10648-021-09595-9
- Bell-ringer research summary, including the 8th-grade review-quiz study and the 6th-grade quizzing study (c) — https://structural-learning.com/post/bell-ringer-activities
