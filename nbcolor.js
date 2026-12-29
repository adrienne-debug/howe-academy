// nbcolor.js — 🎨 a child colors and decorates their notebook page on the tablet (Adrienne 2026-12-28: "if they have their app online,
// where they would be able to like fill in and color the different ways, kind of like we have on the kids pages … or they could just
// color with the different pencils and stylus that they have, so they could actually decorate their notebook pages").
//   · Loaded lazily (HA_LAZY_FILES.nbcolor, after draw.js, whose drawing board it uses) the first time a child taps 🎨 Color or opens a
//     page that has color on it — a device that never colors never fetches it. NBTCOLOR in index.html is the door.
//   · test_src.js puts the block back at its marker in index.html (`// ⇢ nbcolor.js: NBTCOLORPAGE`) for the tests.
// ── end of header ──
// NBTCOLORPAGE_START — 🎨 the coloring screen for one notebook page. What it does:
//   · THE SCREEN — the whole page fitted to the screen (two fingers zoom), over the notebook. One row of tools: 🪣 Fill (tap a shape), 🖍 marker,
//     🖌 paint, ✏️ pencil, 🧽 erase color, ↩️ undo. A little one (Pre-K to 2nd) gets those as big pictures and ten colors; an older child
//     also gets redo, sizes, more colors, Stay in lines, Clear and 🖨. ⬅️ goes back to writing.
//   · THE BOARD — kcdEngine() in draw.js, the same one the Draw page has. It is given the real page underneath (the iframe's own copy) and the
//     child's writing on top, so color is always between the two: the page's lines and words show through it (multiply), and nothing
//     here can cover, change or erase a written answer. 🧽 and Clear only ever take color.
//   · FILL — the page is drawn once into a picture on this device (never sent anywhere), and the patch a finger is in is found by the Draw
//     page's own kcdRegionAt(): the page's lines and the child's own pen lines are the edges. A tap on a line takes the nearest shape. A
//     patch that has printed words or writing in it is filled PALE, so everything in it can still be read.
//   · SAVED SMALL — not a picture: each tap or stroke is one short line of text, in the page's own record beside the writing,
//     notebookWork/<kid>/<week>/<page>/c/<id>, and each shape's outline once at …/r/<name>. The writing (…/s) is never read or written
//     here, so coloring never ticks a page as done, never opens a covered check page, and moves / goes away with its page as writing does.
//     Saves are the notebook's own kind: only what this device added or took away, one targeted update, noted in the 📮 outbox.
//   · 🖨 — the page with its color and writing on one sheet.
// Reads and writes nothing else. No child's name in code. Test: test_nbt_color.js.
const NCO_W=1020, NCO_H=1320, NCO_K=NCO_W/816;   // the color sheet: 1.25 dots for each page dot (816 × 1056) — sharp enough, light enough for an old tablet
const NCO_TOOLS=[["fill","\u{1FAA3}","Fill"],["marker","\u{1F58D}️","Marker"],["paint","\u{1F58C}️","Paint"],["pencil","✏️","Pencil"],["eraser","\u{1F9FD}","Erase"]];
const NCO_TK={marker:"m",paint:"b",pencil:"c",eraser:"e"}, NCO_KT={m:"marker",b:"paint",c:"pencil",e:"eraser"};
const NCO_MAXPTS=6000;   // letters one outline may take; a busier one is drawn a little simpler
let ncoS=null;           // the open coloring screen
let ncoPick={};          // per child, this visit only: the tool, color and size they had last

// ── numbers as text: each number is one to four letters of a 64-letter alphabet (small steps, so nearly always one or two) ──
const NCO_A="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function ncoEnc(nums){ let o=""; for(let n of nums){ n=n<0?((-n)<<1)|1:n<<1; do{ let d=n&31; n>>>=5; if(n) d|=32; o+=NCO_A[d]; }while(n); } return o; }
function ncoDec(str){ const out=[]; let n=0, sh=0; for(const ch of String(str||"")){ const d=NCO_A.indexOf(ch); if(d<0) continue; n|=(d&31)<<sh; if(d&32) sh+=5; else { out.push((n&1)?-(n>>1):(n>>1)); n=0; sh=0; } } return out; }
function ncoName(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36)+str.length.toString(36); }   // a shape's name = its outline, so the same shape is kept once

// ── a shape's outline: the edge of the patch, walked round and simplified ──
// loops of [x,y,…]; the outside first, holes after it (a hole smaller than `hole` dots is closed: a letter, a speck)
function ncoTrace(id,W,b,hole,eps,stars,only){
  const nx=new Map(), add=(a,z)=>{ const e=nx.get(a); if(e===undefined) nx.set(a,z); else if(typeof e==="number") nx.set(a,[e,z]); else e.push(z); }, S=W+1;
  const at=(x,y)=>x>=b[0]&&y>=b[1]&&x<=b[2]&&y<=b[3]&&id[y*W+x]===1;
  for(let y=b[1];y<=b[3];y++) for(let x=b[0];x<=b[2];x++){ if(id[y*W+x]!==1) continue; const v=y*S+x;
    if(!at(x,y-1)) add(v,v+1); if(!at(x+1,y)) add(v+1,v+1+S); if(!at(x,y+1)) add(v+1+S,v+S); if(!at(x-1,y)) add(v+S,v); }
  const loops=[];
  for(const st of nx.keys()){
    let cur=st, pts=[], pd=0;
    for(;;){ const e=nx.get(cur); if(e===undefined) break; let z; if(typeof e==="number"){ z=e; nx.delete(cur); } else { z=e.pop(); if(e.length===1) nx.set(cur,e[0]); }
      if(z-cur!==pd){ pts.push([cur%S,(cur/S)|0]); pd=z-cur; } cur=z; if(cur===st) break; }
    if(pts.length<3) continue;
    let ar=0; for(let i=0,j=pts.length-1;i<pts.length;j=i++) ar+=(pts[j][0]*pts[i][1]-pts[i][0]*pts[j][1]); ar/=2;
    if(ar<0&&-ar<hole&&(-ar<36||!stars||!stars.length||!ncoHolds(pts,stars,W))) continue;
    if(only&&ar<0&&!ncoHolds(pts,only,W)) continue;   // around a painting: only what has words or stars in it is left out
    loops.push([ar,ncoThin(pts,eps)]);
  }
  loops.sort((p,q)=>q[0]-p[0]); return loops.map(l=>l[1]).filter(p=>p.length>2);
}
function ncoHolds(pts,dots,W){ let x0=1e9, y0=1e9, x1=-1, y1=-1; pts.forEach(p=>{ x0=Math.min(x0,p[0]); x1=Math.max(x1,p[0]); y0=Math.min(y0,p[1]); y1=Math.max(y1,p[1]); }); return dots.some(i=>{ const x=i%W, y=(i/W)|0; return x>x0&&x<x1&&y>y0&&y<y1; }); }
function ncoThin(pts,eps){   // a closed line with the points that change nothing taken out (Douglas–Peucker)
  const n=pts.length; if(n<5) return pts;
  let far=0, fd=-1; for(let i=1;i<n;i++){ const d=(pts[i][0]-pts[0][0])**2+(pts[i][1]-pts[0][1])**2; if(d>fd){ fd=d; far=i; } }
  const keep=new Uint8Array(n+1), P=pts.concat([pts[0]]), st=[[0,far],[far,n]]; keep[0]=keep[far]=keep[n]=1;
  while(st.length){ const [a,z]=st.pop(); if(z-a<2) continue; const ax=P[a][0], ay=P[a][1], dx=P[z][0]-ax, dy=P[z][1]-ay, L=dx*dx+dy*dy||1; let m=-1, md=eps*eps;
    for(let i=a+1;i<z;i++){ const px=P[i][0]-ax, py=P[i][1]-ay; let t=(px*dx+py*dy)/L; t=t<0?0:t>1?1:t; const d=(px-t*dx)**2+(py-t*dy)**2; if(d>md){ md=d; m=i; } }
    if(m>0){ keep[m]=1; st.push([a,m],[m,z]); } }
  return pts.filter((p,i)=>keep[i]);
}
function ncoOutline(id,W,b,hole,stars,only){ let e=0.9, s=""; for(let k=0;k<5;k++,e*=1.7){ s=ncoTrace(id,W,b,hole,e,stars,only).map(l=>{ let x=0, y=0; const o=[]; l.forEach(p=>{ o.push(p[0]-x,p[1]-y); x=p[0]; y=p[1]; }); return ncoEnc(o); }).join("."); if(s.length<=NCO_MAXPTS) break; } return s; }

// ── one board with the page's size, and the shape it is working in ──
function ncoBoard(stage,lines){
  const B={W:NCO_W,H:NCO_H,regions:{id:new Int32Array(NCO_W*NCO_H),box:new Int32Array(8),count:2}};
  B.board=kcdEngine().create(stage,{W:NCO_W,H:NCO_H,linesCanvas:lines||null,regions:B.regions});
  const c=document.createElement("canvas"); c.width=NCO_W; c.height=NCO_H; B.sg=c.getContext("2d",{willReadFrequently:true}); B.sg.lineJoin="round"; B.sg.lineWidth=2;
  return B;
}
// The shape with this outline becomes the board's shape 1; everything else is shape 0, which nothing can fill. → a dot inside it, or null
function ncoUse(B,str){
  if(B.cur===str&&B.curAt) return B.curAt;
  const g=B.sg, id=B.regions.id, box=B.regions.box, W=B.W, H=B.H; let x0=W, y0=H, x1=0, y1=0;
  g.clearRect(0,0,W,H); g.beginPath();
  String(str||"").split(".").forEach(l=>{ const n=ncoDec(l); let x=0, y=0; for(let i=0;i+1<n.length;i+=2){ x+=n[i]; y+=n[i+1]; if(i) g.lineTo(x,y); else g.moveTo(x,y); if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } g.closePath(); });
  x0=Math.max(0,x0-2); y0=Math.max(0,y0-2); x1=Math.min(W-1,x1+2); y1=Math.min(H-1,y1+2); if(x1<x0||y1<y0) return null;
  g.fillStyle=g.strokeStyle="#000"; g.fill("evenodd"); g.stroke();
  const w=x1-x0+1, h=y1-y0+1, d=g.getImageData(x0,y0,w,h).data; let at=null; id.fill(0);
  for(let y=0,k=3;y<h;y++){ const r=(y0+y)*W+x0; for(let x=0;x<w;x++,k+=4) if(d[k]>110){ id[r+x]=1; if(!at) at={x:x0+x,y:y0+y}; } }
  box[0]=box[1]=0; box[2]=box[3]=-1; box[4]=x0; box[5]=y0; box[6]=x1; box[7]=y1;
  B.cur=str; B.curAt=at; return at;
}
// One saved line of text, drawn: "f <tool> <color> <shape>" = a fill · "s <tool> <color> <size> <shape or -> <1 = pen pressure> <points>" = a stroke
function ncoDraw(B,R,s){
  const a=String(s||"").split(" "), b=B.board, t=NCO_KT[a[1]]; if(!t) return;
  b.setTool(t); b.setColor("#"+a[2]);
  if(a[0]==="f"){ const at=R[a[3]]?ncoUse(B,R[a[3]]):null; if(at) b.fillAt(at.x,at.y); return; }
  if(a[0]!=="s") return;
  const inside=a[4]!=="-"; if(inside&&!(R[a[4]]&&ncoUse(B,R[a[4]]))) return;
  const n=ncoDec(a[6]), st=a[5]==="1"?3:2, pts=[]; let x=0, y=0, p=10; for(let i=0;i+st<=n.length;i+=st){ x+=n[i]; y+=n[i+1]; if(st===3) p+=n[i+2]; pts.push({x:x,y:y,p:p/20}); }
  b.setSize(+a[3]||50); b.setStayInLines(inside); b.strokeAt(pts);
}
// all of it, a little at a time, so an old tablet can still be written on while a busy page is drawn. → true when it is finished
async function ncoDrawAll(B,D,alive){
  const ops=D.ops.slice(); let t=performance.now(); B.board.wipe();
  for(const o of ops){ B.board.again(()=>ncoDraw(B,D.R,o.s)); if(performance.now()-t>24){ await new Promise(r=>setTimeout(r,0)); if(!alive()) return false; t=performance.now(); } }
  return true;
}
function ncoStrokeText(tool,color,size,shape,pts){
  const pen=pts.some(p=>Math.abs(p.p-0.5)>0.02), o=[]; let x=0, y=0, q=10, lx=-99, ly=-99;
  pts.forEach((p,i)=>{ const X=Math.round(p.x), Y=Math.round(p.y); if(i&&i<pts.length-1&&(X-lx)**2+(Y-ly)**2<12) return; lx=X; ly=Y; const P=Math.round(p.p*20); o.push(X-x,Y-y); if(pen){ o.push(P-q); q=P; } x=X; y=Y; });
  return "s "+NCO_TK[tool]+" "+color.slice(1)+" "+size+" "+(shape||"-")+" "+(pen?1:0)+" "+ncoEnc(o);
}

// ── the color a page has, shown under the writing on the notebook screen ──
function ncoSig(D){ return D?D.ops.map(o=>o.id).join():""; }
async function ncoShow(v,pg){
  const D=(v.nco||{})[pg], here=()=>nbtView===v&&v.page===pg&&!!document.getElementById("nbt-hold"); if(!here()||!D||!D.ops.length) return;
  const cv=document.getElementById("nbt-color"), sig=pg+"|"+ncoSig(D); if((cv&&cv.getAttribute("data-sig")===sig)||v._ncoBusy===sig) return;
  v._ncoBusy=sig; const B=ncoBoard(document.createElement("div"));
  try{ if(await ncoDrawAll(B,D,()=>here()&&v._ncoBusy===sig&&!ncoS)) ncoPut(sig,B.board.paintCanvas()); }catch(e){ console.warn("[HA] 🎨 notebook color",e); }
  if(v._ncoBusy===sig) v._ncoBusy=""; B.board.destroy();
}
function ncoPut(sig,from){   // the color, as a sheet between the page and the writing; white is clear (multiply)
  const hold=document.getElementById("nbt-hold"); if(!hold) return;
  let cv=document.getElementById("nbt-color"); if(!cv){ cv=document.createElement("canvas"); cv.id="nbt-color"; cv.width=NCO_W; cv.height=NCO_H; cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:multiply"; hold.insertBefore(cv,document.getElementById("nbt-ink")); }
  cv.getContext("2d").drawImage(from,0,0); cv.setAttribute("data-sig",sig);
}

// ── the page itself ──
// this page alone, as a document of its own (the notebook's own styles; no scripts, no other pages)
function ncoDocOf(doc,pg){
  const html=doc.documentElement.cloneNode(true), ps=Array.prototype.slice.call(html.querySelectorAll(".page"));
  ps.forEach((p,i)=>{ if(i!==pg-1) p.remove(); else p.classList.add("nbt-on"); });
  Array.prototype.slice.call(html.querySelectorAll("script,.page-label")).forEach(e=>e.remove());
  return html;
}
// the fonts the page is using, as part of the picture (a picture can't fetch its own); each file once a visit
const ncoFontGot={};
async function ncoFonts(doc,html){
  const used={}; try{ doc.fonts.forEach(f=>{ if(f.status==="loaded") used[f.family.replace(/["']/g,"")+"|"+f.style+"|"+f.weight]=1; }); }catch(e){}
  const css=await Promise.all(Array.prototype.slice.call(html.querySelectorAll('link[rel="stylesheet"]')).map(l=>ncoGet(l.getAttribute("href"),"text")));
  const out=[];
  await Promise.all(css.join("\n").split("@font-face").slice(1).map(async f=>{ const get=k=>((new RegExp(k+"\\s*:\\s*([^;}]+)").exec(f)||[])[1]||"").trim().replace(/["']/g,"");
    const u=/url\(["']?(https?:[^)"']+)/.exec(f), rg=get("unicode-range"); if(!u||!used[get("font-family")+"|"+(get("font-style")||"normal")+"|"+(get("font-weight")||"400")]||(rg&&!/U\+0000/i.test(rg))) return;
    const d=await ncoGet(u[1],"data"); if(d) out.push("@font-face{font-family:'"+get("font-family")+"';font-style:"+(get("font-style")||"normal")+";font-weight:"+(get("font-weight")||"400")+";src:url("+d+")}"); }));
  return out.join("");
}
function ncoGet(u,as){ if(!u) return Promise.resolve(""); return ncoFontGot[u]=ncoFontGot[u]||fetch(u).then(r=>{ if(!r.ok) throw 0; return as==="text"?r.text():r.blob().then(kcdDataUrl); }).catch(()=>{ delete ncoFontGot[u]; return ""; }); }
// the page as a picture, `k` dots for each page dot → canvas (throws when this browser won't let a page be read back)
async function ncoPicture(doc,pg,k){
  const html=ncoDocOf(doc,pg), fonts=await ncoFonts(doc,html); Array.prototype.slice.call(html.querySelectorAll("link")).forEach(e=>e.remove());
  Array.prototype.slice.call(html.querySelectorAll("style")).forEach(s=>{ s.textContent=s.textContent.replace(/@import[^;]+;/g,"").replace(/:root\b/g,"html"); });
  const st=doc.createElement("style"); st.textContent=fonts; html.querySelector("head").appendChild(st);
  const xml='<svg xmlns="http://www.w3.org/2000/svg" width="'+816*k+'" height="'+1056*k+'" viewBox="0 0 816 1056"><foreignObject x="0" y="0" width="816" height="1056">'+new XMLSerializer().serializeToString(html).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"")+'</foreignObject></svg>';
  const im=new Image(); await new Promise((ok,no)=>{ im.onload=ok; im.onerror=()=>no(new Error("page picture")); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml); });
  const c=document.createElement("canvas"); c.width=Math.round(816*k); c.height=Math.round(1056*k); const g=c.getContext("2d",{willReadFrequently:true}); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height);
  g.drawImage(im,0,0,c.width,c.height);
  if(/AppleWebKit/.test(navigator.userAgent)&&!/Chrom/.test(navigator.userAgent)){ await new Promise(r=>setTimeout(r,250)); g.drawImage(im,0,0,c.width,c.height); }   // Safari puts a picture's fonts in a moment after it says it is ready
  g.getImageData(0,0,1,1); return c;
}
// where the page has words (not the outlined letters that are there to be colored): dots of the color sheet, a few to each word
function ncoWords(page){
  const out=Object.assign([],{stars:[],letters:[]}), doc=page.ownerDocument, w=doc.createTreeWalker(page,4), pr=page.getBoundingClientRect();
  page.querySelectorAll("svg path,svg polygon,svg circle,svg ellipse").forEach(e=>{ const q=e.getBoundingClientRect(); if(q.width>8&&q.height>8&&q.width<60&&q.height<60) out.stars.push((((q.top+q.bottom)/2-pr.top)*NCO_K|0)*NCO_W+(((q.left+q.right)/2-pr.left)*NCO_K|0)); });   // drawn stars and the like, beside words
  while(w.nextNode()){ const t=w.currentNode, e=t.parentElement; if(!t.data.trim()||!e||e.closest("style")) continue;
    const cs=doc.defaultView.getComputedStyle(e), f=e.closest("svg")?cs.fill:(cs.webkitTextFillColor||cs.color); if(/^none|rgba?\(2[45]\d, 2[45]\d, 2[45]\d|, 0\)$/.test(f)){ ncoLetters(doc,t,pr,out.letters); continue; }
    const r=doc.createRange(), star=/^[\s\u2605\u2606\u2661\u25cb\u25ef\u25a1]+$/.test(t.data); r.selectNodeContents(t);
    if(star){ Array.prototype.slice.call(r.getClientRects()).forEach(q=>{ for(let x=q.left+2;x<q.right;x+=3) out.stars.push((((q.top+q.bottom)/2-pr.top)*NCO_K|0)*NCO_W+((x-pr.left)*NCO_K|0)); }); continue; }   // "color the stars": a printed star is a shape to color, not a word, and the box around it leaves it alone
    Array.prototype.slice.call(r.getClientRects()).forEach(q=>{ for(let y=q.top+2;y<q.bottom;y+=4) for(let x=q.left+1;x<q.right;x+=4) out.push(((y-pr.top)*NCO_K|0)*NCO_W+((x-pr.left)*NCO_K|0)); }); }
  return out;
}

// the outlined letters that are there to be colored: a box for each one on the sheet. A tap inside a letter's box that lands on the big
// background behind it (a gap, the middle of a "u") was meant for the letter.
function ncoLetters(doc,t,pr,out){ for(let i=0;i<t.data.length;i++){ if(!t.data[i].trim()) continue; const r=doc.createRange(); r.setStart(t,i); r.setEnd(t,i+1); const q=r.getBoundingClientRect(); if(q.width*NCO_K>20) out.push([q.left-pr.left,q.top-pr.top,q.right-pr.left,q.bottom-pr.top].map(v=>v*NCO_K)); } }

// ── tapping a shape ──
function ncoCount(S){ const id=S.B.regions.id, b=S.B.regions.box; let n=0; for(let Y=b[5];Y<=b[7];Y++) for(let X=b[4];X<=b[6];X++) if(id[Y*NCO_W+X]===1) n++; return n; }
function ncoSrcOf(S,flat){ return {W:NCO_W,H:NCO_H,regions:S.B.regions,board:{composite:()=>({getContext:()=>({getImageData:()=>flat||S.src})})}}; }   // the page's own picture, in the place where Draw's fill looks for its lines
// The watercolor looks are finished paintings: no lines to stop at, only paint that changes a little from dot to dot, and a fill came out
// in jagged patches. So on the painting a tap leaves a soft puddle of the color, like a wet brush; on the white around it the color goes
// everywhere up to a printed line, thinly, over the faint edges of the paint too.
function ncoPaintings(page,src){   // where the page has a painting: [x0,y0,x1,y1] on the sheet (a pen drawing or a doodle, black on white, isn't one)
  const pr=page.getBoundingClientRect(), d=src.data; return Array.prototype.slice.call(page.querySelectorAll("svg image")).map(e=>{ const q=e.getBoundingClientRect(); return [q.left-pr.left,q.top-pr.top,q.right-pr.left,q.bottom-pr.top].map((v,i)=>Math.max(0,Math.min(i%2?NCO_H:NCO_W,Math.round(v*NCO_K)))); })
    .filter(r=>{ if(r[2]-r[0]<250||r[3]-r[1]<60) return false; let n=0, c=0; for(let y=r[1];y<r[3];y+=9) for(let x=r[0];x<r[2];x+=9){ const i=(y*NCO_W+x)*4, hi=Math.max(d[i],d[i+1],d[i+2]), lo=Math.min(d[i],d[i+1],d[i+2]); n++; if(hi-lo>18&&hi>90) c++; } return c>n*0.08; });
}
function ncoOnPaint(S,x,y){ const d=S.src.data; let n=0, m=0; if(!(S.art||[]).some(r=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3])) return 0;   // 0 = no painting here · 1 = the white around it · 2 = on the paint
  for(let Y=y-6;Y<=y+6;Y+=2) for(let X=x-6;X<=x+6;X+=2){ if(X<0||Y<0||X>=NCO_W||Y>=NCO_H) continue; const i=(Y*NCO_W+X)*4; n++; m+=Math.min(d[i],d[i+1],d[i+2]); } return m/n>247?1:2; }
function ncoPuddle(x,y){   // a round shape with a wavy edge, the same one for the same dot
  const o=[]; let px=0, py=0; for(let i=0;i<30;i++){ const a=i/30*Math.PI*2, r=56+5*Math.sin(3*a+x)+3*Math.sin(5*a+y)+2*Math.sin(8*a+x+y), X=Math.round(Math.max(1,Math.min(NCO_W-2,x+r*Math.cos(a)))), Y=Math.round(Math.max(1,Math.min(NCO_H-2,y+r*Math.sin(a)))); o.push(X-px,Y-py); px=X; py=Y; }
  return ncoEnc(o);
}
function ncoFlat(S){ if(S.flat) return S.flat; const a=S.src.data, b=new Uint8ClampedArray(a.length).fill(255); for(let i=0;i<a.length;i+=4) if(a[i]*0.3+a[i+1]*0.6+a[i+2]*0.1<150) b[i]=b[i+1]=b[i+2]=0; return S.flat={data:b}; }   // only what is dark is a line
function ncoAt(S,x,y){   // the shape under (or nearest) a dot of the sheet → {str, words} ; S.id then holds it
  const d=S.src.data, W=NCO_W, H=NCO_H, id=S.B.regions.id, box=S.B.regions.box, lum=(X,Y)=>{ const p=(Y*W+X)*4; return d[p]*0.3+d[p+1]*0.6+d[p+2]*0.1; };
  const spots=[[x,y]]; for(let r=3;r<=18;r+=3) for(let a=0;a<8;a++) spots.push([Math.round(x+r*Math.cos(a*Math.PI/4)),Math.round(y+r*Math.sin(a*Math.PI/4))]);
  const ok=spots.filter(s=>s[0]>=0&&s[1]>=0&&s[0]<W&&s[1]<H), light=ok.filter(s=>lum(s[0],s[1])>150); let got=0;
  const on=ncoOnPaint(S,x,y); if(on===2){ const str=ncoPuddle(x,y); S.B.cur=null; return ncoUse(S.B,str)?{str:str,words:false,thin:0.5}:null; }
  let F=ncoSrcOf(S,on?ncoFlat(S):null), around=!!on;
  for(const s of (light.length?light:ok.slice(0,1)).slice(0,6)){
    kcdRegionAt(F,s[0],s[1]); let n=0;
    const need=s[0]===x&&s[1]===y?40:90;   // a small shape touched right inside is that shape (a star, a bit of a doodle); one only near the dot has to be bigger
    for(let Y=box[5];Y<=box[7]&&n<need;Y++) for(let X=box[4];X<=box[6];X++) if(id[Y*W+X]===1) n++;
    if(n>=need){ got=1; break; }
  }
  if(!got) kcdRegionAt(F,x,y);
  if(!on&&(S.art||[]).length&&S.art.some(r=>{ for(let Y=r[1];Y<r[3];Y+=6) for(let X=r[0];X<r[2];X+=6) if(id[Y*W+X]===1) return true; return false; })){ around=true; F=ncoSrcOf(S,ncoFlat(S)); const s=light[0]||[x,y]; kcdRegionAt(F,s[0],s[1]); }   // the page around a painting reaches into it: on past the faint edges of the paint
  const box1=(S.words.letters||[]).find(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]); if(box1&&!on&&ncoCount(S)>NCO_BIG){   // in a letter's box, but on the background: the nearest part of a letter
    let hit=null; for(let r=4;r<=40&&!hit;r+=4) for(let a=0;a<16&&!hit;a++){ const X=Math.round(x+r*Math.cos(a*Math.PI/8)), Y=Math.round(y+r*Math.sin(a*Math.PI/8)); if(X<box1[0]||X>box1[2]||Y<box1[1]||Y>box1[3]||lum(X,Y)<200) continue; if(id[Y*W+X]!==1) hit=[X,Y]; }
    if(hit){ kcdRegionAt(F,hit[0],hit[1]); const n=ncoCount(S); if(n<90||n>NCO_BIG) kcdRegionAt(F,x,y); }
  }
  const words=S.words.some(i=>id[i]===1), str=ncoOutline(id,W,[box[4],box[5],box[6],box[7]],words?900:36,S.words.stars,around?S.words.concat(S.words.stars||[]):null);
  S.B.cur=null; const at=ncoUse(S.B,str); if(!at) return null;
  return {str:str,words:words};
}
function ncoPale(c,k){ const n=parseInt(c.slice(1),16), f=v=>Math.round(255-(255-v)*(k||0.36)).toString(16).padStart(2,"0"); return "#"+f(n>>16)+f((n>>8)&255)+f(n&255); }
function ncoDown(ev){   // before the board hears the touch: the shape it is in (a fill, or a stroke that stays in the lines)
  const S=ncoS; if(!S||!S.B||(ev.pointerType==="mouse"&&ev.button!==0)) return; if(ev.isPrimary===false){ if(S.slide) ncoSlideDown(S,ev,0,0); return; }
  S.slide=null; S.hit=null; const fill=S.tool==="fill"; if(!fill&&!S.stay){ return; }
  if(!S.src){ if(fill) ncoSay(S,S.little?"\u{1FAA3} …":"One moment, getting the page ready."); S.B.regions.id.fill(0); S.B.regions.box.fill(0); S.B.regions.box[2]=S.B.regions.box[3]=S.B.regions.box[6]=S.B.regions.box[7]=-1; S.B.cur=null; return; }
  const cv=S.stage.querySelector(".coloring-paint"), r=cv.getBoundingClientRect(), x=Math.floor((ev.clientX-r.left)/r.width*NCO_W), y=Math.floor((ev.clientY-r.top)/r.height*NCO_H);
  if(x<0||y<0||x>=NCO_W||y>=NCO_H) return;
  S.hit=ncoAt(S,x,y); if(S.hit) S.B.regions.id[y*NCO_W+x]=1; S.B.cur=null;   // the very dot that was touched counts as inside, also on a line
  if(fill&&S.hit){ S.B.board.setTool(S.hit.words?"marker":"paint"); S.B.board.setColor(S.hit.color=S.hit.words||S.hit.thin?ncoPale(S.color,S.hit.thin):S.color); }   // paint in a picture; behind words the flatter marker, pale
  if(fill) ncoSlideDown(S,ev,x,y);
}

// ── sliding: with Fill, a finger or pen that slides on fills each shape it goes into (her "Yes, add sliding", 2026-12-29) ──
// Older kids' tools only; the little ones' six buttons stay tap to fill. Never the big background, never a box with words or writing
// (a tap still does both). One undo takes the whole slide back. Two fingers still move and zoom the page, and stop a slide.
const NCO_BIG=45000;   // dots of the sheet (about 1 in 30): over this a shape is background
function ncoSlideDown(S,ev,x,y){
  if(S.slide){ const o=S.slide; ncoSlideEnd(S); if(o.on&&o.was&&performance.now()-o.t0<350&&S.hist[S.hist.length-1]===o.was) ncoUndo(S); return; }   // the second finger of a zoom: what the first one just filled goes back
  if(S.little||S.busy||!S.src) return; S.slide={id:ev.pointerId,cx:ev.clientX,cy:ev.clientY,x:x,y:y,t0:performance.now(),on:false,was:null,seen:null};
}
function ncoSlideMove(ev){
  const S=ncoS, o=S&&S.slide; if(!o||ev.pointerId!==o.id||S.tool!=="fill") return;
  if(!o.on){ if((ev.clientX-o.cx)**2+(ev.clientY-o.cy)**2<100) return;   // a tap that shakes a little is still a tap
    o.on=true; o.seen=new Uint8Array(NCO_W*NCO_H); S.B.board.setMode("draw"); S.B.board.setMode("fill"); ncoSpot(S,o,o.x,o.y); }   // the board lets go of the tap (and of moving a zoomed page)
  const r=S.stage.querySelector(".coloring-paint").getBoundingClientRect(), L=(ev.getCoalescedEvents&&ev.getCoalescedEvents())||[];
  (L.length?L:[ev]).forEach(e=>{ const X=(e.clientX-r.left)/r.width*NCO_W, Y=(e.clientY-r.top)/r.height*NCO_H, n=Math.max(1,Math.ceil(Math.hypot(X-o.x,Y-o.y)/4)), x0=o.x, y0=o.y;
    for(let i=1;i<=n;i++) ncoSpot(S,o,Math.floor(x0+(X-x0)*i/n),Math.floor(y0+(Y-y0)*i/n)); o.x=X; o.y=Y; });
}
function ncoSpot(S,o,x,y){   // one dot of a slide: a new shape under it is filled
  const W=NCO_W, H=NCO_H, d=S.src.data; if(x<2||y<2||x>=W-2||y>=H-2||o.seen[y*W+x]) return;
  const light=i=>d[i*4]*0.3+d[i*4+1]*0.6+d[i*4+2]*0.1>150, i0=y*W+x; if(!light(i0)||!light(i0-2)||!light(i0+2)||!light(i0-2*W)||!light(i0+2*W)||ncoOnPaint(S,x,y)) return;   // well inside, not brushing past a corner
  const id=S.B.regions.id, box=S.B.regions.box; kcdRegionAt(ncoSrcOf(S),x,y); S.B.cur=null; let n=0;
  for(let Y=box[5];Y<=box[7];Y++) for(let X=box[4];X<=box[6];X++){ const i=Y*W+X; if(id[i]===1){ n++; o.seen[i]=1; } }
  if(n<40||n>NCO_BIG||S.words.some(i=>id[i]===1)) return;
  const str=ncoOutline(id,W,[box[4],box[5],box[6],box[7]],36), k=ncoName(str); if(S.D.ops.some(p=>p.s==="f b "+S.color.slice(1)+" "+k)) return;   // it has this color already
  const at=ncoUse(S.B,str); if(!at) return; S.hit={str:str,words:false,color:S.color}; S.B.board.setTool("paint"); S.B.board.setColor(S.color); S.B.board.fillAt(at.x,at.y);
}
function ncoSlideEnd(S){ if(S&&S.slide){ S.slide=null; ncoTools(S); } }
function ncoSlideUp(ev){ const S=ncoS; if(S&&S.slide&&ev.pointerId===S.slide.id){ if(S.slide.on) ncoSlideEnd(S); else S.slide=null; } }

// ── changes, undo, saving ──
let _ncoN=0, ncoTold=false;   // the slide tip: once a visit
function ncoId(){ return "c"+Date.now().toString(36)+(_ncoN=(_ncoN+1)%1296).toString(36).padStart(2,"0")+Math.random().toString(36).slice(2,4); }   // in the order they were made
function ncoChanged(S){   // the board finished a fill or a stroke
  if(S.skip) return; const D=S.D, before=D.ops; let s="";
  if(S.tool==="fill"){ const h=S.hit; if(!h) return; const n=ncoName(h.str); D.R[n]=h.str; s="f "+(h.words?"m":"b")+" "+h.color.slice(1)+" "+n; D.ops=before.filter(o=>!(o.s[0]==="f"&&o.s.split(" ")[3]===n)); }   // the same shape filled again replaces its last fill
  else { const pts=S.B.board.takeStroke(); if(!pts) return; let n=""; if(S.stay&&S.hit){ n=ncoName(S.hit.str); D.R[n]=S.hit.str; } s=ncoStrokeText(S.tool,S.color,S.size,n,pts); }
  D.ops=D.ops.concat([{id:ncoId(),s:s}]); S.redo=[]; ncoSoon(S); ncoSync(S);
  const sl=S.slide; if(sl&&sl.on&&sl.was) sl.was.n++; else { const b=Object.assign(before.slice(),{n:1}); S.hist.push(b); if(sl&&sl.on) sl.was=b; }   // a whole slide is one step back
}
function ncoStep(S,from,to,can,go){
  const D=S.D, b=S.B.board; if(!from.length) return; const was=from.pop(), n=was.n||1; to.push(Object.assign(D.ops.slice(),{n:n})); D.ops=was.slice();   // n = how many fills one slide made: they go, and come back, together
  let k=0; S.skip=true; try{ while(k<n&&b[can]()){ b[go](); k++; } }finally{ S.skip=false; } if(k<n) ncoAgain(S);
  ncoTools(S); ncoSoon(S); ncoSync(S);
}
async function ncoAgain(S){   // the whole page drawn again on the open screen; nothing can be tapped until it is there
  S.busy=true; S.stage.style.pointerEvents="none";
  try{ await ncoDrawAll(S.B,S.D,()=>ncoS===S); }catch(e){ console.warn("[HA] 🎨 notebook color",e); }
  if(ncoS!==S) return; S.busy=false; S.stage.style.pointerEvents=""; ncoTools(S);
}
function ncoUndo(S){ if(!S.hist.length&&S.D.ops.length) S.hist.push(S.D.ops.slice(0,-1)); ncoStep(S,S.hist,S.redo,"canUndo","undo"); }   // past this visit: the last color that was saved
function ncoClear(S){ if(!S.D.ops.length) return; S.hist.push(S.D.ops.slice()); S.redo=[]; S.D.ops=[]; S.skip=true; try{ S.B.board.clear(); }finally{ S.skip=false; } ncoSoon(S); ncoSync(S); }
function ncoSoon(S){ clearTimeout(S.t); S.t=setTimeout(()=>ncoSave(S.v,S.pg),1500); }
// only what this device added or took away, at the page's own path; kept in the notebook's outbox until the server has it (as nbtSave does)
function ncoSave(v,pg){
  const D=v&&v.nco&&v.nco[pg]; if(!D||!db||_dryRun()) return;
  const upd={}, now={}; let n=0;
  D.ops.forEach(o=>{ now[o.id]=1; if(!D.srv[o.id]){ upd["c/"+o.id]=o.s; n++; const a=o.s.split(" "), h=a[0]==="f"?a[3]:a[4]; if(h!=="-"&&D.R[h]&&!D.srvR[h]){ upd["r/"+h]=D.R[h]; D.srvR[h]=1; } } });
  Object.keys(D.srv).forEach(id=>{ if(!now[id]){ upd["c/"+id]=null; n++; } });
  if(!n) return;
  if(!D.ops.length) Object.keys(D.srvR).forEach(h=>{ upd["r/"+h]=null; delete D.srvR[h]; });   // all the color is gone: so are its shapes
  D.srv=now; upd.ts=Date.now();
  const path=nbtInkPath(v.kid,v.wk,nbtKeepPage(v)); let p=null; try{ p=db.ref(path).update(upd); }catch(e){ p=Promise.reject(e); }
  nbtObNote(path,upd); Promise.resolve(p).then(()=>nbtObDone(path,upd),()=>{});
}

// ── the screen ──
function ncoOpen(){   // the door in index.html calls this (and haLazyReady's sentinel)
  const v=nbtView, fr=document.getElementById("nbt-doc"), ov=document.getElementById("nbt-view"); if(!v||!v.ready||!fr||!fr.contentDocument||!ov||ncoS) return false;
  if(v.dirty) nbtSave(true);
  const pg=v.page, band=(typeof nbLevelCtx==="function"&&nbLevelCtx(v.kid).gradeBand)||"", little=(typeof kcLittle==="function"&&!!kcLittle(v.kid))||/^(pre-?k|k|1st)/i.test(band);
  v.nco=v.nco||{}; const D=v.nco[pg]=v.nco[pg]||{ops:[],R:{},srv:{},srvR:{}}, was=ncoPick[v.kid]||{};
  const S=ncoS={v:v,pg:pg,D:D,little:little,tool:was.tool||"fill",color:was.color||"#e53935",size:was.size||55,stay:was.stay===undefined?little:was.stay,hist:[],redo:[],src:null,words:[],hit:null};
  const root=document.createElement("div"); root.id="kcd-root"; root.className="kcd nco"+(little?" kcd-little":""); root.style.setProperty("--kc",kcdCol(v.kid));
  root.innerHTML='<style>'+KCD_CSS+NCO_CSS+'</style><div class="kcd-top"></div><div class="kcd-main"><div class="kcd-stage"></div><div class="kcd-bar nco-bar"></div></div>';
  S.root=root; S.stage=root.querySelector(".kcd-stage"); ov.appendChild(root); root.addEventListener("click",ncoClick); ncoBar(S);
  const doc=fr.contentDocument, ink=document.getElementById("nbt-ink");
  S.B=ncoBoard(S.stage,ink&&ink.width>2?ink:null);
  // the real page under the color, the writing over it
  const view=S.stage.querySelector(".coloring-view"), mix=document.createElement("div"), page=document.createElement("iframe");
  page.setAttribute("sandbox","allow-same-origin"); page.setAttribute("title","notebook page"); page.style.cssText="position:absolute;left:0;top:0;width:816px;height:1056px;border:0;transform:scale("+NCO_K+");transform-origin:0 0;pointer-events:none;background:#fff"; page.srcdoc="<!doctype html>"+ncoDocOf(doc,pg).outerHTML;
  mix.style.cssText="position:absolute;inset:0;mix-blend-mode:multiply;isolation:isolate;pointer-events:none"; mix.appendChild(view.querySelector(".coloring-paint")); mix.appendChild(view.querySelector(".coloring-live"));
  view.insertBefore(mix,view.firstChild); view.insertBefore(page,mix);
  S.stage.addEventListener("pointerdown",ncoDown,true); S.stage.addEventListener("pointermove",ncoSlideMove,true); ["pointerup","pointercancel"].forEach(k=>S.stage.addEventListener(k,ncoSlideUp,true)); S.B.board.on("change",()=>ncoChanged(S));
  if(D.ops.length){ const cv=document.getElementById("nbt-color"); if(cv&&cv.getAttribute("data-sig")===pg+"|"+ncoSig(D)) S.B.board.paintCanvas().getContext("2d").drawImage(cv,0,0); else ncoAgain(S); }
  ncoTools(S); ncoSync(S);
  S.ready=ncoPicture(doc,pg,NCO_K).then(c=>{ if(ncoS!==S) return; const g=c.getContext("2d"); if(ink&&ink.width>2) g.drawImage(ink,0,0,NCO_W,NCO_H);   // the child's own lines are edges too
    S.words=ncoWords(nbtPages(doc)[pg-1]); (v.strokes||[]).forEach(s=>(s.p||[]).forEach(p=>{ for(let a=0;a<8;a++) S.words.push((Math.round(p[1]*NCO_H+7*Math.sin(a*Math.PI/4)))*NCO_W+Math.round(p[0]*NCO_W+7*Math.cos(a*Math.PI/4))); }));
    const src=g.getImageData(0,0,NCO_W,NCO_H), px=src.data; for(let i=0;i<px.length;i++) px[i]=255-(255-px[i])*1.7;   // a thin gray line counts as a line too (a dot stops at 0)
    S.art=ncoPaintings(nbtPages(doc)[pg-1],src); S.src=src; if(!little&&S.tool==="fill"&&!ncoTold){ ncoTold=true; ncoSay(S,"Tap a shape to fill it, or slide across a few"); } })
    .catch(e=>{ console.warn("[HA] 🎨 page picture",e); if(ncoS!==S) return; S.noFill=true; S.stay=false; if(S.tool==="fill") S.tool="marker"; ncoTools(S); ncoBar(S); if(!S.little) ncoSay(S,"Fill isn’t working on this tablet. The brushes are."); });
  return true;
}
function ncoClose(){   // back to the notebook page (or the notebook itself is closing)
  const S=ncoS; if(!S) return; ncoS=null; clearTimeout(S.t); ncoPick[S.v.kid]={tool:S.noFill?undefined:S.tool,color:S.color,size:S.size,stay:S.stay};
  ncoSave(S.v,S.pg);
  if(nbtView===S.v&&S.v.page===S.pg){ if(S.D.ops.length){ if(S.busy) ncoShow(S.v,S.pg); else ncoPut(S.pg+"|"+ncoSig(S.D),S.B.board.paintCanvas()); } else { const c=document.getElementById("nbt-color"); if(c) c.remove(); } }
  try{ S.B.board.destroy(); }catch(e){} S.root.remove();
}
async function ncoGo(d){   // the next page, still coloring; a page that isn't open yet stops at the notebook
  const v=nbtView; ncoClose(); if(!v) return; await nbtGo(d); if(nbtView===v&&typeof nbtColorOpen==="function") nbtColorOpen();
}
function ncoTools(S){ const b=S.B.board, f=S.tool==="fill"; b.setMode(f?"fill":"draw"); b.setTool(f?"paint":S.tool); b.setColor(S.color); b.setSize(S.size); b.setStayInLines(!f&&S.stay); }
function ncoSync(S){ const u=S.root.querySelector('[data-a="undo"]'), r=S.root.querySelector('[data-a="redo"]'); if(u) u.disabled=!(S.hist.length||S.D.ops.length); if(r) r.disabled=!S.redo.length; }
function ncoSay(S,msg){ let t=S.root.querySelector(".kcd-toast"); if(!t){ t=document.createElement("div"); t.className="kcd-toast"; S.root.appendChild(t); } t.textContent=msg; t.style.display="block"; clearTimeout(S.sayT); S.sayT=setTimeout(()=>{ t.style.display="none"; },2600); }
function ncoBar(S){
  const L=S.little, v=S.v, lbl=t=>L?'':'<span class="kcd-l">'+t+'</span>', b=(a,x,w,on,val)=>'<button class="kcd-b'+(on?' on':'')+'" data-a="'+a+'"'+(val!==undefined?' data-v="'+val+'"':'')+' aria-label="'+w+'">'+x+'</button>';
  const m=(v.meta||[])[S.pg-1], nm=(m&&m.name)||"Page "+S.pg;
  S.root.querySelector(".kcd-top").innerHTML=b("close","⬅️"+(L?"✏️":lbl("Back to writing")),"Back to writing")+'<div class="kcd-ttl">\u{1F3A8} '+kcdE(nm)+'</div>'+(L?'':b("print","\u{1F5A8}️"+lbl("Print"),"Print this page"))+b("go","◀","The page before",false,-1)+b("go","▶","The next page",false,1);
  let h='<div class="kcd-grp">'+NCO_TOOLS.filter(t=>!(S.noFill&&t[0]==="fill")).map(t=>b("tool",t[1]+lbl(t[2]),t[2],S.tool===t[0],t[0])).join("")+b("undo","↩️","Undo")+(L?'':b("redo","↪️","Redo")+b("clear","\u{1F5D1}️","Take off all the color"))+'</div>';
  if(!L&&S.tool!=="fill") h+='<div class="kcd-grp">'+KCD_SIZES_BIG.map((z,i)=>'<button class="kcd-sz'+(S.size===z?' on':'')+'" data-a="size" data-v="'+z+'" aria-label="size '+(i+1)+' of 5"><span style="width:'+(8+i*6)+'px;height:'+(8+i*6)+'px"></span></button>').join("")+(S.noFill?'':b("stay",(S.stay?"✓ ":"")+'<span class="kcd-l">Stay in lines</span>',"Stay in lines",S.stay))+'</div>';
  h+='<div class="kcd-grp kcd-pal nco-pal">'+(L?KCD_LITTLE_COLORS:KCD_BIG_COLORS).map(c=>'<button class="kcd-sw nco-dot'+(S.color===c&&S.tool!=="eraser"?' on':'')+'" data-a="color" data-v="'+c+'" style="background:'+c+'" aria-label="color '+c+'"></button>').join("")+'</div>';
  S.root.querySelector(".kcd-bar").innerHTML=h; ncoSync(S);
}
function ncoClick(ev){
  const b=ev.target.closest&&ev.target.closest("[data-a]"), S=ncoS; if(!b||!S||(S.busy&&!/close|go/.test(b.getAttribute("data-a")))) return; const a=b.getAttribute("data-a"), x=b.getAttribute("data-v");
  if(a==="close") return ncoClose(); if(a==="go") return ncoGo(+x); if(a==="print") return ncoPrint(S);
  if(a==="undo") return ncoUndo(S); if(a==="redo") return ncoStep(S,S.redo,S.hist,"canRedo","redo"); if(a==="clear") return ncoClear(S);   // clear can be undone, so it doesn't ask
  if(a==="tool"){ if(x!=="eraser") S.brush=x; S.tool=x; } else if(a==="color"){ S.color=x; if(S.tool==="eraser") S.tool=S.brush||(S.noFill?"marker":"fill"); } else if(a==="size") S.size=+x||55; else if(a==="stay") S.stay=!S.stay;
  ncoTools(S); ncoBar(S);
}
// ── 🖨 the page, its color and its writing, one sheet ──
async function ncoPrint(S){
  const w=window.open("","_blank"); if(!w){ ncoSay(S,"Allow pop-ups to print"); return; }   // opened inside the tap, so a pop-up blocker lets it through
  try{
    const doc=document.getElementById("nbt-doc").contentDocument, c=await ncoPicture(doc,S.pg,2.5), g=c.getContext("2d"), ink=document.getElementById("nbt-ink");
    g.globalCompositeOperation="multiply"; g.drawImage(S.B.board.paintCanvas(),0,0,c.width,c.height); g.globalCompositeOperation="source-over"; if(ink&&ink.width>2) g.drawImage(ink,0,0,c.width,c.height);
    const u=c.toDataURL("image/jpeg",0.92);
    w.document.open(); w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Notebook page</title><style>@page{size:letter portrait;margin:0}html,body{margin:0;padding:0;background:#fff}img{display:block;width:8.5in;height:10.98in}</style></head><body><img src="'+u+'" alt=""><scr'+'ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr'+'ipt></body></html>'); w.document.close();
  }catch(e){ console.warn("[HA] 🎨 print",e); try{ w.close(); }catch(_e){} ncoSay(S,"Printing did not work."); }
}
const NCO_CSS="#kcd-root.nco{position:absolute;z-index:5}#kcd-root .nco-bar{padding-bottom:calc(12px + env(safe-area-inset-bottom))}#kcd-root .nco-dot{width:54px;height:54px}#kcd-root.nco:not(.kcd-little) .nco-dot{width:32px;height:32px}"+
  "@media (orientation:portrait) and (min-width:560px){#kcd-root.nco:not(.kcd-little) .nco-dot{width:38px;height:38px}#kcd-root.nco:not(.kcd-little) .nco-pal{max-width:540px;gap:7px}}";
// NBTCOLORPAGE_END
// ── end of nbcolor.js — the flag below tells index.html the whole file ran (haLazyReady) ──
if(typeof window!=="undefined") window._haLazy_nbcolor=true;
