// numcheck.js — 🧮 "Where is this child?", the five-minute number check, PRINT half (slice 1 of
// PLAN_number_sense_2026-11-25.md §6b; content = its §3 tables "The five-minute check a parent can run"). Her words 2026-11-30:
// question 8 "Yes, check first" (print first, saving the ticks second), then "Yes, build it" for the printable check only.
//   · Loaded lazily (HA_LAZY_FILES.numcheck, LAZYSPLIT) the first time a grown-up taps 🖨 on the 🧮 Math Fluency Path's kid row
//     (NUMCHECKBTN in index.html is the door) — new code, born lazy, so it weighs on no device that never prints it.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ numcheck.js: NUMCHECK`) for the tests.
// ── end of header ──
// NUMCHECK_START — 🧮 the printable number check: one grown-up page, 8.5×11in, in two sizes — Little (Pre-K to 1st, the plan's
// 8 asks) and Big (2nd to 6th and up, its 7 asks). Each row: what you say out loud, the strand it checks, what "easy" looks like,
// and three tick boxes (easy · working on it · not yet). Little rows also name the 🧮 Math Fluency Path stage(s) that practise
// that skill — only where the plan names one (§4a / §4d / §4e); "—" where the path has no stage for it yet. The Big skills have
// no path stage yet, so the Big page says that once instead of a column of dashes.
//   · Nothing is saved, nothing is written: the page is built from the child's display name and the size, nothing else.
//   · The plan's draft says "he"/"him"; this page never does — the child's name, or "they"/"them" (her standing rule).
//   · Nothing on the page is for the child to read: the numerals in an ask are written by the grown-up on their own paper.
//   · No family's names or themes: the same page for every family.
const NUMCHECK_STAGE_LABELS={1:"Numbers 1–10",2:"Numbers 11–20",3:"More & less",4:"Tens",5:"Number partners"};   // = STARTER_UNITS.math_fluency_path stages 1–5 (test_numcheck.js checks they match)
const NUMCHECK_SIZES={
  little:{ title:"Little check", grades:"Pre-K to 1st grade",
    need:"20 pennies (or cereal pieces), a pencil, scrap paper and this page.",
    stageCol:true,
    asks:[
      { say:"“Count for me as high as you can.”", strand:"Counting words",
        easy:"Pre-K: to 10 or more. Ready for K: to 20. Ready for 1st: to 100, with 30 right after 29.", stages:[1,2,4] },
      { say:"“Start at 6 and keep counting.” Then: “Count backward from 10.”", strand:"Counting on and counting back",
        easy:"Starts at 6 without going back to 1. Gets to 0 or 1 going back.", stages:[] },
      { say:"Put 15 pennies out. “Give me 7.” Then: “How many did you give me?”", strand:"Making a set; how many",
        easy:"Stops at 7. Says “7” without counting again.", stages:[1,2] },
      { say:"Lay 5 pennies like the dots on a die. Let them look for about 2 seconds, then cover the pennies with your hand: “How many?” Try 3, then 4, then 5.", strand:"Seeing amounts at a glance",
        easy:"Says it without pointing or counting.", stages:[] },
      { say:"On your paper write 3, 8, 12, 15, 19 (later 30, 42, 67). Point to each: “What number is this?”", strand:"Naming numerals",
        easy:"Names each one quickly.", stages:[1,2] },
      { say:"“Which is more, 6 or 9?” (no pennies). “What comes after 7? What comes before 7?”", strand:"Comparing; one more and one less",
        easy:"Answers without counting from 1.", stages:[3] },
      { say:"Show 5 pennies: “Put them in two piles. How many here? How many there? Can you make two piles a different way?”", strand:"Parts and wholes",
        easy:"Finds two ways (like 4 and 1, then 3 and 2).", stages:[5] },
      { say:"Lay 10 pennies in two rows of five, and 4 more beside them: “How many?”", strand:"Teens as ten and some more",
        easy:"Says “ten… fourteen” (counts on from 10), not from 1.", stages:[4] }
    ] },
  big:{ title:"Big check", grades:"2nd to 6th grade and up",
    need:"36 pennies (or other small things), a pencil, scrap paper and this page.",
    stageCol:false,
    asks:[
      { say:"On your paper write 36. Put out 36 pennies in a pile: “Show me what the 3 means.”", strand:"Place value (what each digit means)",
        easy:"Moves 30 pennies, not 3." },
      { say:"“Count by tens from 73.” Then: “Count back by tens from 142.”", strand:"Counting by tens off the decade",
        easy:"83, 93, 103 … and 132, 122 …" },
      { say:"Draw a line and label the ends 0 and 100: “Put a mark where 47 goes.” (Older: 0 to 1,000 and 750; 0 to 1 and ¾.)", strand:"Sizes on a number line",
        easy:"Close to the right spot." },
      { say:"On your paper write 4,306 and 30,405: “Read these.”", strand:"Reading big numbers",
        easy:"Reads them, zeros and all." },
      { say:"“What is 10 more than 3,995? What is 100 more?”", strand:"Place value with bigger numbers",
        easy:"4,005 and 4,095." },
      { say:"“Which is bigger, 0.45 or 0.5?” (4th grade and up)", strand:"Place value in decimals",
        easy:"0.5, and can say why." },
      { say:"“About how much is 49 + 52?”", strand:"Estimating",
        easy:"“About 100,” without working it out." }
    ] }
};
function _ncEsc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function _ncStageCell(st){
  if(!st||!st.length) return '<span class="none">—</span>';
  return st.map(n=>'<div class="st"><b>Stage '+n+'</b> '+_ncEsc(NUMCHECK_STAGE_LABELS[n]||"")+'</div>').join("");
}
// The whole printable page (a full HTML document). name = the child's display name ("" → a blank line); size = "little" | "big".
function numCheckHtml(name,size){
  const S=NUMCHECK_SIZES[size==="big"?"big":"little"], nm=String(name==null?"":name).trim(), who=nm?_ncEsc(nm):"your child";
  let rows="";
  S.asks.forEach((a,i)=>{
    rows+='<tr class="ask"><td class="n">'+(i+1)+'</td><td class="say">'+_ncEsc(a.say)+'</td><td class="strand">'+_ncEsc(a.strand)+'</td><td class="easy">'+_ncEsc(a.easy)+'</td>'
      +(S.stageCol?'<td class="stage">'+_ncStageCell(a.stages)+'</td>':'')
      +'<td class="tk"><span class="bx"></span></td><td class="tk"><span class="bx"></span></td><td class="tk"><span class="bx"></span></td></tr>';
  });
  const after=S.stageCol
    ?'Each “not yet” names a skill to work on next. The <b>🧮 Math Fluency Path</b> column shows the path stage that practises it (— means the path has no stage for it yet). Check again in 6–8 weeks.'
    :'Each “not yet” names a skill to work on next. The <b>🧮 Math Fluency Path</b> has no stage for these skills yet. Check again in 6–8 weeks.';
  return '<!doctype html><html><head><meta charset="utf-8"><title>Number check — '+(nm?_ncEsc(nm):"five minutes")+'</title><style>'
    +'@page{size:8.5in 11in;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}'
    +'body{font-family:Helvetica,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    +'.page{width:8.5in;height:11in;overflow:hidden;padding:.5in .5in .45in;display:flex;flex-direction:column}'
    +'h1{font-size:21px;margin:0;line-height:1.2;overflow-wrap:anywhere}.kind{font-size:13px;font-weight:700;color:#2d6a4f;margin-top:3px}'
    +'.who{display:flex;gap:18px;margin:12px 0 8px;font-size:13px}.who .ln{flex:1;border-bottom:1.5px solid #555;padding:0 4px 2px;min-width:0;overflow-wrap:anywhere}.who .dt{flex:0 0 2.1in;border-bottom:1.5px solid #555;padding:0 4px 2px}'
    +'.who b{font-weight:700;color:#444;margin-right:6px}'
    +'.how{font-size:11.5px;line-height:1.45;background:#f5f7f6;border:1px solid #d9e2dd;border-radius:6px;padding:7px 10px;margin-bottom:10px}.how p{margin:0}.how p+p{margin-top:3px}'
    +'table{width:100%;border-collapse:collapse;table-layout:fixed}th{font-size:10px;text-transform:uppercase;letter-spacing:.03em;color:#555;text-align:left;padding:4px 5px;border-bottom:2px solid #333;vertical-align:bottom}'
    +'th.tk{text-align:center;text-transform:none;letter-spacing:0;font-size:10.5px;color:#111}'
    +'td{font-size:11.5px;line-height:1.35;padding:7px 5px;border-bottom:1px solid #ccc;vertical-align:top;overflow-wrap:anywhere}'
    +'td.n{font-weight:700;color:#777;width:.25in}td.say{font-weight:700}td.strand{color:#2d6a4f;font-weight:700}td.easy{color:#333}'
    +'td.stage{font-size:10.5px;color:#333}.st+.st{margin-top:2px}.none{color:#999}'
    +'td.tk{text-align:center;padding-top:8px}.bx{display:inline-block;width:17px;height:17px;border:1.6px solid #333;border-radius:3px}'
    +'.after{margin-top:10px;font-size:11px;line-height:1.45;color:#333}'
    +'.big td{padding:11px 5px}.big td.tk{padding-top:12px}'
    +'</style></head><body><div class="page'+(S.stageCol?'':' big')+'">'
    +'<h1>🧮 Where is '+who+'? A five-minute number check</h1>'
    +'<div class="kind">'+_ncEsc(S.title)+' · '+_ncEsc(S.grades)+' · for the grown-up</div>'
    +'<div class="who"><div class="ln"><b>Child</b>'+(nm?_ncEsc(nm):"")+'</div><div class="dt"><b>Date</b></div></div>'
    +'<div class="how"><p><b>You need:</b> '+_ncEsc(S.need)+'</p>'
    +'<p><b>How:</b> say each ask out loud, without helping. Tick one box in each row: easy, working on it, or not yet. Stop when '+who+' gets tired.</p>'
    +'<p>Nothing on this page is for the child to read. Where an ask has numbers to show, write them on your own paper.</p></div>'
    +'<table><colgroup><col style="width:.25in"><col style="width:'+(S.stageCol?'2.15in':'2.65in')+'"><col style="width:'+(S.stageCol?'1.05in':'1.3in')+'"><col style="width:'+(S.stageCol?'1.45in':'1.75in')+'">'
    +(S.stageCol?'<col style="width:1.05in">':'')+'<col style="width:.5in"><col style="width:.55in"><col style="width:.5in"></colgroup>'
    +'<thead><tr><th>#</th><th>Say this</th><th>It checks</th><th>“Easy” looks like</th>'+(S.stageCol?'<th>🧮 Math Fluency Path</th>':'')
    +'<th class="tk">Easy</th><th class="tk">Working on it</th><th class="tk">Not yet</th></tr></thead><tbody>'+rows+'</tbody></table>'
    +'<div class="after"><b>After:</b> '+after+'</div>'
    +'</div></body></html>';
}
// NUMCHECK_END
// ── end of numcheck.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_numcheck=true;
