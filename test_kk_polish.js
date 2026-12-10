/*
 * 🧭 KKPOLISH — the General Console's All grid, dressed like a finished product (Andrew's ask 2026-12-10: "decide how we could make
 * this console mode simple like it is but look more ideal for the product"; of three mock-ups he picked "A: Polished grid").
 * On the console only: a boxed top bar (greeting + date, the app's name, the time), the grid on a white card, a badge and a progress line by each kid's name, a picture by each
 * list name, the list for this time of day lit with NOW, done circles filled. Looks only: same rows, same circles, nothing saved,
 * and the grid everywhere else (the full app's Schedule, Mom's Day) draws exactly as before.
 *   run: node test_kk_polish.js
 */
"use strict";
const fs=require("fs"), path=require("path"), vm=require("vm");
const src=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
let pass=0, fail=0; const ok=(n,c,x)=>{ if(c){ pass++; console.log("  ok  - "+n); } else { fail++; console.log("  FAIL- "+n+(x!==undefined?"  ("+JSON.stringify(x).slice(0,400)+")":"")); } };

// ── the CSS block ──
const A=src.indexOf("/* KKPOLISH_START"), B=src.indexOf("/* KKPOLISH_END */");
ok("the CSS block is marked, once, in the page's stylesheet",A>0&&B>A&&src.split("/* KKPOLISH_START").length===2&&A<src.indexOf("</style>",A)&&src.lastIndexOf("<script",A)<src.lastIndexOf("<style",A));
const css=src.slice(src.indexOf("*/",A)+2,B);
const rules=css.split("}").map(r=>r.trim()).filter(Boolean).map(r=>{ const i=r.indexOf("{"); return [r.slice(0,i).trim(),r.slice(i+1).trim()]; });
ok("every rule is for the console's grid only (each selector starts with body.kioskr #sl-grid)",rules.length>=10&&rules.every(r=>r[0].split(",").every(s=>/^body\.kioskr #sl-grid /.test(s.trim()))),rules.map(r=>r[0]));
ok("cheap for a slow tablet: no animation, transition, shadow, blur, gradient or image",!/animation|transition|box-shadow|filter|gradient|url\(/.test(css));
ok("the circles keep their size (no width/height on .sl-dot here)",!rules.some(r=>/\.sl-dot/.test(r[0])&&/width|height|font-size/.test(r[1])));
ok("the grid everywhere else is as it was",src.indexOf(".sl-dot{width:30px;height:30px;border-radius:50%;")>0&&src.indexOf(".sl-header{display:grid;grid-template-columns:70px repeat(4,1fr);margin-bottom:4px}")>0);

// ── the script block, run with a small stand-in family ──
const J=src.indexOf("// KKPOLISH_START"), K=src.indexOf("// KKPOLISH_END");
ok("the script block is marked, once",J>0&&K>J&&src.split("// KKPOLISH_START").length===2);
const blk=src.slice(J,K);
ok("it reads only: no database, no storage, no save",!/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS\.setItem|slSave/.test(blk.replace(/^\/\/.*$/gm,"")));
const R0=src.indexOf("function renderSkylight(){"), R1=src.indexOf("// ── TAB ROUTING", R0);
const D0=src.indexOf("function slDotHTML("), D1=src.indexOf("// KIDBAR_END", D0);
ok("found renderSkylight and slDotHTML",R0>0&&R1>R0&&D0>0&&D1>D0);
function world(o){
  const els={"hdr-family":{textContent:o.family===undefined?"The Test Family":o.family}}; const el=id=>els[id]||(/^kkp-/.test(id)?null:(els[id]={style:{},className:"",textContent:"",innerHTML:""}));
  const done=o.done||{};
  const w={ console, Date:o.Date||Date, document:{getElementById:el,querySelector:q=>q==="#app-header .header-title"?{innerHTML:"Howe <span>Academy</span>"}:null},
    SL_KIDS:["kid_a","kid_b","kid_c","kid_d"], SL_KLBL:{kid_a:"Ann",kid_b:"Bo",kid_c:"Cy",kid_d:"Di"},
    SL_KCOL:{kid_a:"#2563eb",kid_b:"#16a34a",kid_c:"#db2777",kid_d:"#ea580c"},
    SL_SLBL:{morning:"Morning",afternoon:"Afternoon",chores:"Chores",evening:"Evening"},
    kid:"all", momModeActive:false, tab:"schedule", schedShowAdmin:false, schedShowHistory:false, schedShowPace:false, schedShowBoard:false, schedShowPeek:false,
    day:o.day||"thu", _todayDay:"thu",
    activeSlots:()=>o.slots||["morning","afternoon","chores","evening"],
    slCellState:(s,k)=>({done:!!done[s+"/"+k],ts:"9:00 AM"}), getSlot:(k,s)=>({done:!!done[s+"/"+k],ts:""}), morningComplete:(k)=>!!done["morning/"+k],
    esc:s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),
    _kioskR:()=>!!o.console, els };
  vm.createContext(w);
  vm.runInContext(blk+"\n"+src.slice(D0,D1)+"\n"+src.slice(R0,R1),w);
  return w;
}
const at=h=>{ const RD=Date; return class extends RD{ constructor(...a){ if(a.length) super(...a); else super(2026,11,10,h,5,0); } }; };   // Thursday, December 10, 2026
const done={"morning/kid_a":1,"chores/kid_a":1,"morning/kid_b":1,"afternoon/kid_b":1,"chores/kid_b":1,"evening/kid_b":1};

// the full app: exactly the old grid
let w=world({console:false,done,Date:at(9)}); w.renderSkylight(); let g=w.els["sl-grid"].innerHTML;
ok("the full app's grid has none of the dressing",g.indexOf("kkp-")<0&&g.indexOf("Good ")<0&&g.indexOf("NOW")<0,g.slice(0,200));
ok("the full app's grid is the old markup: plain names, plain list names, tinted done circles",
  g.indexOf('<div class="sl-header"><div></div><div style="color:#2563eb">Ann</div>')===0&&g.indexOf('<div class="sl-row"><div class="sl-label">Morning</div>')>0&&g.indexOf("background:#2563eb22;border-color:#2563eb;color:#2563eb")>0,g.slice(0,300));
const dots=h=>(h.match(/class="sl-dot /g)||[]).length, ticks=h=>(h.match(/>✓<\/div>/g)||[]).length;
const plain=g;

// the console, 9 AM
const lit=h=>(h.match(/<div class="sl-row kkp-now" data-kkp="(\w+)"/g)||[]).map(x=>/data-kkp="(\w+)"/.exec(x)[1]);
const txt=(h,id)=>{ const m=new RegExp('id="'+id+'">([^<]*)<').exec(h); return m?m[1]:null; };
w=world({console:true,done,Date:at(9)}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("the top bar opens with the greeting by the clock and the date",g.indexOf('<div class="kkp-top"><div><div class="kkp-big" id="kkp-hello">Good morning</div><div class="kkp-sub" id="kkp-date">Thursday, December 10</div></div>')===0,g.slice(0,200));
ok("the middle is the app's name exactly as the page's own header shows it — and no family line, even when the header has one (his word 2026-12-10)",g.indexOf('<div class="kkp-brand"><div class="kkp-big">Howe <span>Academy</span></div><div class="kkp-sub"></div></div>')>0&&g.indexOf("The Test Family")<0,g.slice(100,400));
ok("the right is the time, with the NOW list named under it",g.indexOf('<div class="kkp-time"><div class="kkp-big" id="kkp-clock">9:05 AM</div><div class="kkp-sub" id="kkp-nowlbl">Morning lists</div></div></div>')>0,g.slice(200,700));
const topRule=(rules.find(x=>x[0]==="body.kioskr #sl-grid .kkp-top")||["",""])[1];
ok("all three use the same lettering (the one .kkp-big rule, the one .kkp-sub rule) inside one boxed bar, centred on one line",g.split('class="kkp-big"').length===4&&g.split('class="kkp-sub"').length===4&&rules.filter(r=>/\.kkp-big$/.test(r[0])).length===1&&rules.filter(r=>/\.kkp-sub$/.test(r[0])).length===1&&/background:var\(--header\);color:#fff;border-radius:18px/.test(topRule)&&/grid-template-columns:1fr auto 1fr;align-items:center/.test(topRule),topRule);
ok("the bar wears the app header's own colours (navy --header, white words, #a5b4fc Academy, #c7d2fe small line)",src.indexOf("#app-header{background:var(--header);color:#fff;")>0&&src.indexOf(".header-title span{color:#a5b4fc}")>0&&(rules.find(x=>x[0]==="body.kioskr #sl-grid .kkp-brand span")||["",""])[1]==="color:#a5b4fc"&&/color:#c7d2fe/.test((rules.find(x=>x[0]==="body.kioskr #sl-grid .kkp-sub")||["",""])[1]));
ok("the grid sits on one card that opens and closes",g.split('<div class="kkp-card">').length===2&&/<\/div><\/div>$/.test(g));
ok("the same circles: as many, and as many ticked, as the full app draws",dots(g)===16&&dots(g)===dots(plain)&&ticks(g)===6&&ticks(g)===ticks(plain),[dots(g),ticks(g)]);
ok("each kid has a badge with their first letter in their colour, and their name",["Ann","Bo","Cy","Di"].every((n,i)=>g.indexOf('<span class="kkp-av" style="background:'+["#2563eb","#16a34a","#db2777","#ea580c"][i]+'">'+n[0]+'</span><span class="kkp-nm">'+n+'</span>')>0));
const bars=(g.match(/<span class="kkp-bar"><i style="width:(\d+)%/g)||[]).map(x=>+/(\d+)%/.exec(x)[1]);
ok("the line under a name is lists done of today's lists (2 of 4, 4 of 4, none, none)",JSON.stringify(bars)==="[50,100,0,0]",bars);
ok("each list row is named for the timer and has its picture and a NOW tag",["morning","afternoon","chores","evening"].every((s,i)=>g.indexOf('data-kkp="'+s+'"><div class="sl-label"><span class="kkp-em">'+["\u{1F305}","☀️","\u{1F9F9}","\u{1F319}"][i]+'</span><span><span class="kkp-tag">NOW</span>'+["Morning","Afternoon","Chores","Evening"][i]+'</span></div>')>0));
const tagRule=(rules.find(x=>x[0]==="body.kioskr #sl-grid .kkp-tag")||["",""])[1], tagOn=(rules.find(x=>x[0]==="body.kioskr #sl-grid .kkp-now .kkp-tag")||["",""])[1];
ok("the NOW tag shows on the lit row only (hidden by its rule, shown under .kkp-now)",/display:none/.test(tagRule)&&tagOn==="display:block",[tagRule,tagOn]);
ok("9 AM: Morning is the one lit row",JSON.stringify(lit(g))==='["morning"]',lit(g));
ok("a done circle is filled with the kid's colour, a white tick; no tinted ones",g.indexOf("background:#2563eb;border-color:#2563eb;color:#fff")>0&&g.indexOf("#2563eb22")<0);
const hdr=g.slice(g.indexOf('<div class="sl-header">')+23,g.indexOf('<div class="sl-row'));
ok("the header and the rows still have a corner + four cells each (the grid's columns hold)",(g.match(/<div class="sl-cell">/g)||[]).length===16&&(hdr.match(/<div/g)||[]).length===5&&hdr.indexOf("<div>")===0,hdr.slice(0,200));
ok("inside the names row the dressing is spans, not divs (the row's own text rule is for its divs)",!/<div/.test(hdr.replace(/^<div>/,"").replace(/<div style="color:#[0-9a-f]{6}"[^>]*>/g,"")));

// the timer: in place, text and one class only
{
  const mk=t=>({textContent:t}), row=(s,on)=>{ const r={on:on,n:0,getAttribute:()=>s,classList:{contains:()=>r.on,toggle:(c,v)=>{ r.on=v; r.n++; }}}; return r; };
  const rows=[row("morning",true),row("afternoon",false),row("chores",false),row("evening",false)];
  w=world({console:true,done,Date:at(13)});
  Object.assign(w.els,{"kkp-clock":mk("11:59 AM"),"kkp-hello":mk("Good morning"),"kkp-date":mk("Thursday, December 10"),"kkp-nowlbl":mk("Morning lists")});
  w.document.querySelectorAll=q=>q==="#sl-grid .sl-row[data-kkp]"?rows:[];
  const before=w.els["sl-grid"]; w.kkPolishTick();
  ok("past noon the timer sets the time, the greeting and the list under the time",w.els["kkp-clock"].textContent==="1:05 PM"&&w.els["kkp-hello"].textContent==="Good afternoon"&&w.els["kkp-nowlbl"].textContent==="Afternoon lists"&&w.els["kkp-date"].textContent==="Thursday, December 10");
  ok("…and moves the lit row from Morning to Afternoon, touching no other row",!rows[0].on&&rows[1].on&&!rows[2].on&&!rows[3].on&&rows[2].n===0&&rows[3].n===0);
  ok("…without redrawing the grid",w.els["sl-grid"]===before&&!before);
  w=world({console:true,done,Date:at(9)}); w.kkPolishTick();
  ok("with no clock on the page (another view is up) the timer does nothing",Object.keys(w.els).join()==="hdr-family");
  const tick=blk.slice(blk.indexOf("function kkPolishTick(){"),blk.indexOf("function kkPolishBrand(){"));
  ok("the timer's code never redraws or saves (no render*, innerHTML, db, set/update)",tick.length>100&&!/render[A-Z]|innerHTML|\bdb\b|\.set\(|\.update\(|slSave/.test(tick));
  ok("one timer at most, started with the bar",/if\(!kkPolishTimer&&typeof setInterval==="function"\)/.test(blk)&&blk.split("setInterval(").length===2);
}

// other times of day
w=world({console:true,done,Date:at(13)}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("1 PM: Good afternoon, Afternoon lit and named under the time",txt(g,"kkp-hello")==="Good afternoon"&&txt(g,"kkp-clock")==="1:05 PM"&&txt(g,"kkp-nowlbl")==="Afternoon lists"&&JSON.stringify(lit(g))==='["afternoon"]');
w=world({console:true,done,Date:at(19)}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("7 PM: Good evening, Evening lit",txt(g,"kkp-hello")==="Good evening"&&txt(g,"kkp-nowlbl")==="Evening lists"&&JSON.stringify(lit(g))==='["evening"]');
w=world({console:true,done,Date:at(9),slots:["afternoon","chores"]}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("a day with no Morning list: no row is lit, the lines count only today's lists",lit(g).length===0&&txt(g,"kkp-nowlbl")===""&&(g.match(/class="sl-row/g)||[]).length===2&&g.indexOf('width:50%;background:#2563eb')>0);
w=world({console:true,done,Date:at(9),day:"wed"}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("another day than today: no row is lit, nothing named under the time",lit(g).length===0&&txt(g,"kkp-nowlbl")==="");
w=world({console:true,done,Date:at(9),family:""}); w.renderSkylight(); g=w.els["sl-grid"].innerHTML;
ok("a family with no family line: the name alone, the line under it empty",g.indexOf('<div class="kkp-brand"><div class="kkp-big">Howe <span>Academy</span></div><div class="kkp-sub"></div></div>')>0);
w=world({console:true,done,Date:at(9),slots:[]}); w.renderSkylight();
ok("a day with every list off: the panel hides as before",w.els["skylight-panel"].style.display==="none");

ok("no \u{1F500} anywhere in index.html",src.indexOf("\u{1F500}")<0);
console.log("\n"+pass+" passed, "+fail+" failed");
process.exit(fail?1:0);
