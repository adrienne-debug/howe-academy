// raceboard.js — 🎲 Race to 100, the printed race board game (slice 11 of PLAN_number_sense_2026-11-25.md §6b, print half only;
// her words 2026-12-01: "start these New Pre-K pages and decks: … number lines and the race board"). Research: Siegler & Ramani.
//   · Loaded lazily (HA_LAZY_FILES.raceboard) the first time a grown-up taps 🖨 on the 🧮 Math Fluency Path's kid row
//     (RACEBOARDBTN in index.html is the door). test_src.js puts the block back at `// ⇢ raceboard.js: RACEBOARD` for the tests.
//   · Nothing is saved, nothing is written. More: NOTES_notebook_hub_blocks.md § RACEBOARDBTN.
// ── end of header ──
// RACEBOARD_START — 🎲 two US Letter sheets: (1) the board, (2) how to play + three ways to get a 1 or a 2.
//   · The board: 1–100 as ONE path of equal squares in ten rows of ten. The rows snake (1–10 left to right, 11–20 right to left …)
//     so every move is to the very next square, and the path turns only at a tens square — 10 and 11, 20 and 21 … touch.
//     A thick wall runs between rows except where the path turns, so a counter can only go one way. Tens are grey and bigger.
//   · Black and grey only (prints the same on a black-and-white printer). The child's name, or a blank line — nothing else.
const RACEBOARD_PX=96, RACEBOARD_SQ=66, RACEBOARD_SIDE=30, RACEBOARD_TOP=60, RACEBOARD_W=720;   // px at 96/in; board 660px = 6.875in wide
// Square n (1–100) → {n, row, col, x, y}. Row 0 is the top row; even rows run left to right, odd rows right to left.
function raceBoardSquares(){
  return Array.from({length:100},(_,k)=>{ const n=k+1, row=Math.floor(k/10), i=k%10, col=row%2===0?i:9-i;
    return {n,row,col,x:RACEBOARD_SIDE+col*RACEBOARD_SQ,y:RACEBOARD_TOP+row*RACEBOARD_SQ}; });
}
function _rbEsc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function _rbBoardSvg(){
  const S=RACEBOARD_SQ, L=RACEBOARD_SIDE, T=RACEBOARD_TOP, R=L+10*S, B=T+10*S, H=B+70, sq=raceBoardSquares();
  let g='';
  sq.forEach(s=>{ const ten=s.n%10===0, last=s.n===100, turn=ten&&!last, rtl=s.row%2===1;
    g+='<g class="sq" data-n="'+s.n+'"><rect class="sqr" x="'+s.x+'" y="'+s.y+'" width="'+S+'" height="'+S+'" fill="'+(ten?"#d4d4d4":"#ffffff")+'" stroke="#555555" stroke-width="1.2"/>'
      +'<text class="num" x="'+(s.x+S/2)+'" y="'+(s.y+(ten?41:39))+'" text-anchor="middle" font-size="'+(ten?31:26)+'" font-weight="'+(ten?900:700)+'" fill="#111111">'+s.n+'</text>'
      +'<text x="'+(s.x+S/2)+'" y="'+(s.y+S-6)+'" text-anchor="middle" font-size="12" fill="#888888">'+(last?"★":turn?"↓":rtl?"←":"→")+'</text></g>'; });
  // walls between rows: thick, open only over the square where the path turns down (right end after 10, 30 …; left end after 20, 40 …)
  let w='';
  for(let r=0;r<9;r++){ const y=T+(r+1)*S, open=r%2===0?9:0, x0=L+(open===0?S:0), x1=L+(open===9?9*S:10*S);
    w+='<line class="wall" x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" stroke="#111111" stroke-width="5" stroke-linecap="square"/>'; }
  // the turns, drawn outside the board: a curved arrow from the tens square down to the next square
  let a='';
  for(let r=0;r<9;r++){ const right=r%2===0, x=right?R+3:L-3, y0=T+r*S+S/2, y1=y0+S, bend=right?24:-24;
    a+='<path d="M'+x+' '+y0+' C'+(x+bend)+' '+y0+' '+(x+bend)+' '+y1+' '+(x+(right?5:-5))+' '+y1+'" fill="none" stroke="#111111" stroke-width="2.5" marker-end="url(#rbHead)"/>'; }
  const start='<rect x="'+L+'" y="4" width="'+(2*S)+'" height="38" rx="8" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>'
    +'<text x="'+(L+S)+'" y="30" text-anchor="middle" font-size="19" font-weight="900" fill="#111111">START</text>'
    +'<text x="'+(L+2*S+10)+'" y="29" font-size="13" fill="#333333">Both counters start here, off the board.</text>'
    +'<path d="M'+(L+S/2)+' 42 L'+(L+S/2)+' '+(T-3)+'" stroke="#111111" stroke-width="2.5" marker-end="url(#rbHead)"/>';
  const fin='<path d="M'+(L+S/2)+' '+(B+2)+' L'+(L+S/2)+' '+(B+22)+'" stroke="#111111" stroke-width="2.5"/>'
    +'<rect class="finish" x="'+L+'" y="'+(B+22)+'" width="'+(3*S)+'" height="40" rx="8" fill="#111111"/>'
    +'<text x="'+(L+1.5*S)+'" y="'+(B+49)+'" text-anchor="middle" font-size="19" font-weight="900" fill="#ffffff">★ FINISH ★</text>'
    +'<text x="'+(L+3*S+12)+'" y="'+(B+47)+'" font-size="13" fill="#333333">First to 100 wins. Grey squares are the tens.</text>';
  return '<svg class="board" xmlns="http://www.w3.org/2000/svg" width="'+RACEBOARD_W+'" height="'+H+'" viewBox="0 0 '+RACEBOARD_W+' '+H+'" font-family="Helvetica, Arial, sans-serif">'
    +'<defs><marker id="rbHead" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#111111"/></marker></defs>'
    +start+g+w+'<rect x="'+L+'" y="'+T+'" width="'+(10*S)+'" height="'+(10*S)+'" fill="none" stroke="#111111" stroke-width="5"/>'+a+fin+'</svg>';
}
// The paper-clip spinner: a circle cut in two equal halves, 1 (one dot) and 2 (two dots).
function _rbSpinnerSvg(){
  const r=78, c=84;
  return '<svg class="spin" xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 168 168" font-family="Helvetica, Arial, sans-serif">'
    +'<path d="M'+c+' '+(c-r)+' A'+r+' '+r+' 0 0 1 '+c+' '+(c+r)+' Z" fill="#e3e3e3"/>'
    +'<circle cx="'+c+'" cy="'+c+'" r="'+r+'" fill="none" stroke="#111111" stroke-width="3"/><line x1="'+c+'" y1="'+(c-r)+'" x2="'+c+'" y2="'+(c+r)+'" stroke="#111111" stroke-width="3"/>'
    +'<text x="'+(c-40)+'" y="'+(c-6)+'" text-anchor="middle" font-size="44" font-weight="900" fill="#111111">1</text><circle cx="'+(c-40)+'" cy="'+(c+24)+'" r="6" fill="#111111"/>'
    +'<text x="'+(c+40)+'" y="'+(c-6)+'" text-anchor="middle" font-size="44" font-weight="900" fill="#111111">2</text><circle cx="'+(c+31)+'" cy="'+(c+24)+'" r="6" fill="#111111"/><circle cx="'+(c+49)+'" cy="'+(c+24)+'" r="6" fill="#111111"/>'
    +'<circle cx="'+c+'" cy="'+c+'" r="5" fill="#ffffff" stroke="#111111" stroke-width="2"/></svg>';
}
// Six cards to cut out: three 1s and three 2s (each with its dots, for a child who doesn't read the numeral yet).
function _rbCardsHtml(){
  let h=''; [1,2,1,2,1,2].forEach(v=>{ h+='<div class="card"><b>'+v+'</b><span>'+(v===1?"●":"●&#8239;●")+'</span></div>'; });
  return '<div class="cards">'+h+'</div>';
}
// The whole printable document (two sheets). name = the child's display name ("" → a blank line, "your child" in the text).
function raceBoardHtml(name){
  const nm=String(name==null?"":name).trim(), who=nm?_rbEsc(nm):"your child";
  const css='@page{size:8.5in 11in;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff}'
    +'body{font-family:Helvetica,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    +'.page{width:8.5in;height:11in;overflow:hidden;padding:.5in;display:flex;flex-direction:column;break-after:page;page-break-after:always}.page:last-child{break-after:auto;page-break-after:auto}'
    +'h1{font-size:26px;margin:0;line-height:1.15;overflow-wrap:anywhere}h1 small{font-size:15px;font-weight:700;color:#444}'
    +'.players{display:flex;gap:22px;margin:10px 0 12px;font-size:14px}.players div{flex:1;min-width:0;border-bottom:1.5px solid #555;padding:0 4px 2px;overflow-wrap:anywhere}.players b{color:#444;margin-right:6px}'
    +'.board{display:block}.foot{margin-top:6px;font-size:13.5px;line-height:1.4;font-weight:700;text-align:center}'
    +'.kind{font-size:13px;font-weight:700;color:#444;margin:4px 0 10px}'
    +'.need{font-size:12.5px;line-height:1.45;border:1.5px solid #888;border-radius:6px;padding:7px 10px;margin-bottom:9px}'
    +'h2{font-size:14.5px;margin:9px 0 4px}ol,ul{margin:0;padding-left:20px}li{font-size:12.5px;line-height:1.42;margin:2px 0}p{font-size:12.5px;line-height:1.42;margin:0}'
    +'.ways{display:flex;gap:14px;margin-top:6px;align-items:flex-start}.way{flex:1;min-width:0;border:1.5px solid #888;border-radius:6px;padding:7px 9px}.way h3{font-size:13px;margin:0 0 4px}.way p{font-size:11.5px;line-height:1.38}'
    +'.way.coin{flex:0 0 1.45in}.way.spinw{flex:0 0 2.15in;text-align:center}.way.spinw p{text-align:left}.spin{display:block;margin:4px auto 0}'
    +'.cards{display:grid;grid-template-columns:repeat(3,.78in);justify-content:center;gap:0;margin:8px 0 0}'
    +'.card{height:.78in;border:1.5px dashed #555;display:flex;flex-direction:column;align-items:center;justify-content:center}.card b{font-size:30px;line-height:1}.card span{font-size:12px;margin-top:3px}';
  const board='<div class="page sheet-board"><h1>🎲 Race to 100 <small>· a number board game for two</small></h1>'
    +'<div class="players"><div><b>Player</b>'+(nm?_rbEsc(nm):"")+'</div><div><b>Player</b></div></div>'
    +_rbBoardSvg()
    +'<div class="foot">Move 1 or 2. Say the number on each square as you move: on 4 with a 2, say “5, 6” — not “1, 2”.</div></div>';
  const howto='<div class="page sheet-howto"><h1>🎲 Race to 100 — how to play</h1>'
    +'<div class="kind">For the grown-up · 2 players · about 10 to 15 minutes · playing with '+who+'</div>'
    +'<div class="need"><b>You need:</b> the board (the other sheet), a counter for each player (a coin, a button, a dried bean — two that look different), and one way to get a 1 or a 2 (below).</div>'
    +'<h2>How to play</h2><ol>'
    +'<li>Put both counters on START.</li>'
    +'<li>Take turns. On your turn, get a 1 or a 2.</li>'
    +'<li>Move your counter that many squares, one square at a time, and <b>say the number on each square</b> as you go. On 4 with a 2, say “5, 6” — not “1, 2”.</li>'
    +'<li>First to 100 wins. A 2 from 99 still wins.</li>'
    +'<li>Play the same way yourself, so '+who+' hears you say the numbers too. If a number is new, say it, and '+who+' says it after you.</li></ol>'
    +'<h2>What to notice</h2><p>Does '+who+' say the numbers on the squares (“5, 6”) or count “1, 2”? Saying the numbers on the squares is the part that helps. If it is “1, 2”, touch each square together and say its number. Notice where the numbers get hard — often just after a grey tens square (29, then 30).</p>'
    +'<h2>Easier</h2><p>Race to 20 first (the end of the second row), then to 30. Move on when '+who+' says the numbers easily.</p>'
    +'<h2>Harder</h2><ul>'
    +'<li><b>Count on first:</b> before you move, say where you will land — “I’m on 37 and I got a 2, so 39.” Then move and check.</li>'
    +'<li><b>One more:</b> before each turn, say the number that is one more than your square.</li>'
    +'<li><b>Backwards:</b> both start on 100 and race down to 1, saying the numbers as they get smaller (“73, 72”).</li></ul>'
    +'<h2>How often</h2><p>A few games a week for two weeks is plenty. In the research, young children who played a game like this four times, for about 15 minutes each, got better at counting, reading numbers and telling which number is bigger.</p>'
    +'<h2>Get a 1 or a 2 — pick one way</h2><div class="ways">'
    +'<div class="way coin"><h3>A coin</h3><p>Flip a coin. <b>Heads = 1. Tails = 2.</b></p></div>'
    +'<div class="way spinw"><h3>A paper-clip spinner</h3><p>Lay this sheet flat. Hold a pencil point on the middle dot, through the end of a paper clip. Flick the clip and move what it points to.</p>'+_rbSpinnerSvg()+'</div>'
    +'<div class="way"><h3>Number cards</h3><p>Cut out the 6 cards. Mix them face down, turn one over, then put it back and mix again.</p>'+_rbCardsHtml()+'</div>'
    +'</div></div>';
  return '<!doctype html><html><head><meta charset="utf-8"><title>Race to 100 — '+(nm?_rbEsc(nm):"board game")+'</title><style>'+css+'</style></head><body>'
    +board+howto+'</body></html>';
}
// RACEBOARD_END
// ── end of raceboard.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_raceboard=true;
