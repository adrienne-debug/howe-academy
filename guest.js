// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// guest.js — 🧸 the GUEST SCREEN (lazy). index.html's GUESTSCREEN block loads it (haLazyLoad("guest")) only on a device in guest mode,
// or when Mom taps 🧸 Guest screen on Mom's Day. A classic script: its functions join the page's one global scope.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GUESTSCREEN_START — 🧸 a screen for visiting kids. Another family's mom, with a full house of guests Dec 24 – Jan 2, was asked
//   "Visiting kids and your tablets: what do you want?" and picked "A guest screen with only Draw and a few games, nothing of ours"
//   (2026-12-03). Adrienne's go 2026-12-04 ("do all 5").
//   TURNING IT ON (Mom only): Mom's Day ▸ 🧒 Kids today ▸ 🧸 Guest screen turns THIS device into one (guestTurnOn), or Mom HQ ▸
//     📱 Screens & links ▸ Guest screen copies the ?kiosk=guest link, like the other kiosk links. Either way the device remembers it in
//     localStorage "ha_guest"+<the site's path> (guestKey). The site's path, not HA_LS's family prefix: the check runs in <head>, before
//     family-config.js says which family this is, and each family's site has a path of its own.
//   WHAT RUNS ON A GUEST DEVICE: index.html's <head> check sets window.HA_GUEST (the key) and hides the page while it loads; the boot
//     block then runs NOTHING of the family app — no boot(), no initFb(): no database, no sign-in, no listener — and asks for this file.
//     guestStart() empties the page and draws the guest screen. The family's data never arrives on this device, so none of it can be on
//     screen: no names, schedule, lists, stars, messages. Every repaint the app's code asks for (renderAll, renderAllSoon, _mastRe — the
//     games and the Draw page end in them) draws the guest screen instead (guestPaint), so no family page can be reached.
//   WHAT A GUEST SEES: "Hi! Pick something to do" and four big buttons — 🎨 Draw and three games — plus a small 🔒 in the corner for Mom.
//     · 🎨 DRAW — draw.js's own page, with no 💾 Save and no 🖼 My Art (no kid's shelf). A guest picture is kept on the SCREEN only: never
//       in the family cloud, never on a kid's shelf, not even in the device's unfinished-page store (guestDrawHooks). Why screen only: a
//       guest is not family, so nothing of theirs should land in the family's database or wait for Mom to clean up, and a "Guest art"
//       shelf on the device would fill its storage (the bug class that cost sign-ins in September). ⬅️ with a drawing on the page asks
//       first ("Leave your picture? It won't be kept.").
//     · THE GAMES — every game in GAMES_LIST plays a kid's own Mastery cards; none has a deck of its own. A guest has no cards, so this
//       file hands them a BUILT-IN deck (guestCards: the app's own animal pictures, colors, shapes, numbers 1–20, letters A–Z — words the
//       app already ships, nothing of any family's). With it these games need no kid's cards or progress (a round starts fresh, nothing
//       is read back) and no reading:
//         🧠 Memory flip — two of the same picture (classic memory: no "say it first" step); the app's own pictures.
//         🎱 Bingo — the app SAYS a name, the guest finds the picture (or letter / number) and taps it.
//         🏁 Number Race — spin a 1 or 2, step along the numbers; vs the computer, or two guests together.
//       Others light up on that deck too but are left out on purpose: they quiz (Connect Four, Battleship, Jeopardy, Go Fish, Kaboom,
//       Sure? asks a card's answer to move), need reading (Sort it, Name all, Which one?'s words, Teach it), or level up from a kid's own
//       rounds (ABC Train, Number Train). Scores are never kept: a game's save is behind db && !_dryRun(), and a guest device has no db.
//   LEAVING (guestLeave): the 🔒 opens the same Mom PIN door as everywhere (kitPinGate: the Mom PIN or the Admin code; Dad's code alone
//     does not). Right code → the mark is removed, Mom mode is switched back off, and the page reloads without ?kiosk=guest. Until then a
//     reload stays a guest screen. Guest mode switches Mom mode off on this device first, so the door always asks. One exception: a device
//     that has never had the family's code (a guest's own tablet opened from the link) has nothing to check a code against, so 🔒 leaves
//     at once — behind it is the family app's own sign-in, which such a device does not have.
//   WRITES: nothing to the database, ever (there is no db here). The device: the one localStorage mark, set and removed.
//   No kid or family names here.
const GUEST_KID="you";   // the guest's "kid" key: the games call a player by cap(kid) → "You got to 20 first!"
const GUEST_GAMES=["memory","bingo","race"];
const GUEST_COLOR="#2B7A78";
let guestS={at:"home"};   // what the guest screen shows: "home" | a GUEST_GAMES key (Draw is its own layer, draw.js)
function guestKey(){ return "ha_guest"+location.pathname.replace(/index\.html$/,""); }   // the SAME key index.html's <head> check reads
// The built-in deck: the app's own pictures and words, one card shape the games already read ({id, prompt, subject, status}).
function guestCards(){
  const out=[], add=function(subject,list){ list.forEach(function(p,i){ out.push({id:"g_"+subject+"_"+i,prompt:String(p),subject:subject,status:"active"}); }); };
  add("Animals",Object.keys((typeof MAST_ANIMAL_EMOJI!=="undefined"&&MAST_ANIMAL_EMOJI)||{}));
  add("Colors",Object.keys((typeof MAST_COLOR_MAP!=="undefined"&&MAST_COLOR_MAP)||{}).filter(function(c){ return c!=="White"; }));
  add("Shapes",["Circle","Star","Heart","Triangle","Square","Rectangle","Diamond","Oval","Pentagon","Hexagon"]);
  add("Numbers",Array.from({length:20},function(_,i){ return i+1; }));
  add("Letters","ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
  return out;
}
function guestGame(key){ return GUEST_GAMES.indexOf(key)<0?null:(GAMES_LIST.find(function(g){ return g.key===key; })||null); }
// The boot block's call on a guest device (index.html: if(window.HA_GUEST) guestGo("guestStart")).
function guestStart(){
  if(!window.HA_GUEST) return false;
  try{ haMomOff(); }catch(e){}   // the 🔒 door always asks (kitPinGate opens at once while Mom mode is on)
  renderAll=guestPaint; renderAllSoon=guestPaint; _mastRe=guestPaint;   // every repaint draws the guest screen, never a family page
  tab="guest"; mastView="guest"; masteryData={}; masteryData[GUEST_KID]=guestCards(); masteryKid=GUEST_KID;
  masteryData[GUEST_KID+"_settings"]={match_then:"none"};   // Memory flip as the classic game: no "say it first" step (MATCH_THEN)
  try{ document.title="\u{1F9F8} Guest screen"; }catch(e){}
  const b=document.body; while(b.firstChild) b.removeChild(b.firstChild);   // the page's own frame (header, tabs) goes; boot never filled it
  const css=document.getElementById("ha-guest-css"); if(css&&css.parentNode) css.parentNode.removeChild(css);
  const root=document.createElement("div"); root.id="ha-guest"; b.appendChild(root);
  guestS={at:"home"}; guestPaint();
  return true;
}
const GUEST_CSS='<style>#ha-guest{min-height:100vh;background:#f5f2ec;font-family:\'DM Sans\',sans-serif;color:#292524}'+
  '#ha-guest .hg-top{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border-bottom:3px solid '+GUEST_COLOR+';position:sticky;top:0;z-index:5}'+
  '#ha-guest .hg-ttl{flex:1;min-width:0;font-family:\'Fraunces\',serif;font-size:22px;font-weight:800;color:'+GUEST_COLOR+'}'+
  '#ha-guest .hg-back{min-height:48px;padding:0 16px;border-radius:14px;border:2px solid #e7e5e4;background:#fff;font-size:18px;font-weight:800;cursor:pointer;font-family:inherit}'+
  '#ha-guest .hg-mom{width:40px;height:40px;border-radius:50%;border:1.5px solid #e7e5e4;background:#fff;font-size:16px;cursor:pointer;opacity:.6}'+
  '#ha-guest .hg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:18px;padding:22px;max-width:980px;margin:0 auto}'+
  '#ha-guest .hg-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:190px;border-radius:26px;border:4px solid #e7e5e4;background:#fff;cursor:pointer;font-family:inherit;font-size:24px;font-weight:800;color:#292524;box-shadow:0 4px 16px rgba(0,0,0,.08)}'+
  '#ha-guest .hg-tile span{font-size:76px;line-height:1}'+
  '#ha-guest .hg-game{padding:8px 6px 30px;max-width:1240px;margin:0 auto}</style>';
// The one painter on a guest device: the four buttons, or the open game. Never reads anything of a family.
function guestPaint(){
  const root=document.getElementById("ha-guest"); if(!root) return;
  const g=guestS.at==="home"?null:guestGame(guestS.at);
  let h=GUEST_CSS+'<div class="hg-top">';
  h+=g?'<button class="hg-back" onclick="guestOpen(\'home\')" aria-label="Back">⬅️ Back</button><div class="hg-ttl">'+g.emoji+' '+g.label+'</div>'
    :'<div class="hg-ttl">\u{1F9F8} Hi! Pick something to do</div>';
  h+='<button class="hg-mom" onclick="guestLeave()" aria-label="For Mom">\u{1F512}</button></div>';
  if(!g){
    h+='<div class="hg-grid"><button class="hg-tile" onclick="guestOpen(\'draw\')"><span>\u{1F3A8}</span>Draw</button>';
    GUEST_GAMES.forEach(function(k){ const x=guestGame(k); if(x) h+='<button class="hg-tile" onclick="guestOpen(\''+k+'\')"><span>'+x.emoji+'</span>'+x.label+'</button>'; });
    h+='</div>';
  } else {
    let body;
    if(!gamesLoaded(g.key)) body=GAMES_LOADING;
    else { try{ body=g.render(GUEST_COLOR); }catch(e){ console.error("[HA] 🧸 guest game",e); body='<div class="mast-none">Oops — tap ⬅️ Back and try again.</div>'; } }
    h+='<div class="hg-game">'+body+'</div>';
  }
  root.innerHTML=h;
}
function guestOpen(what){
  if(what==="draw"){
    guestS={at:"home"}; mastView="guest";   // ⬅️ from Draw lands on the four buttons
    haLazyLoad("draw").then(function(){ guestDrawHooks(); kcdOpen(GUEST_KID); },function(){ guestSay("That didn’t open — try again"); });
    return;
  }
  const g=what==="home"?null:guestGame(what); if(what!=="home"&&!g) return;
  guestS={at:g?g.key:"home"};
  mastView=g?g.view:"guest";   // the games know they are on screen by mastView (gamesCurrentKey); "guest" = none
  if(g&&g.style){ matchStyle=g.style; matchPairMode="same"; matchState=null; }   // Memory flip: two of the same picture
  if(g&&!gamesLoaded(g.key)) haLazyLoad("games").then(function(){ guestPaint(); },function(){ guestSay("That didn’t open — try again"); });
  guestPaint();
  try{ window.scrollTo(0,0); }catch(e){}
}
function guestSay(msg){ try{ alert(msg); }catch(e){} }
// 🎨 Draw for a guest: draw.js's page as it is, with three changes made here, on a guest device only (draw.js is not edited):
//   no unfinished-page store, a top bar with only ⬅️ and "🎨 Draw" (no 💾 Save, no 🖼 My Art), and ⬅️ asks before a picture is left.
function guestDrawHooks(){
  if(window._hgDraw) return; window._hgDraw=1;
  kcdWipSave=function(){ return Promise.resolve(); }; kcdWipClear=function(){ return Promise.resolve(); };
  const paint=kcdPaint;
  kcdPaint=function(){
    const S=kcdS; if(S&&S.view!=="draw"){ S.view="draw"; S.cur=null; }   // no shelf for a guest
    paint();
    const top=S&&S.root&&S.root.querySelector(".kcd-top");
    if(top) top.innerHTML='<button class="kcd-b" onclick="guestDrawBack()" aria-label="Back">⬅️</button><div class="kcd-ttl">\u{1F3A8} Draw</div>';
  };
}
async function guestDrawBack(){
  const S=kcdS; if(!S) return false;
  if(S.dirty&&!(await kcdAsk("Leave your picture? It won’t be kept.","Leave it","Keep drawing"))) return false;
  if(kcdS===S) kcdClose();   // → renderAll → guestPaint: the four buttons again
  return true;
}
// 🔒 Leaving needs the Mom PIN or the Admin code — the app's one code door.
function guestCodeKnown(){ try{ return !!(_pinStr(APP_PIN)||_pinStr(ADMIN_PIN)); }catch(e){ return true; } }
function guestLeaveNow(){
  try{ localStorage.removeItem(window.HA_GUEST||guestKey()); }catch(e){}
  try{ haMomOff(); }catch(e){}   // the door turned Mom mode on; the device goes back locked, as a kids' device should
  window.HA_GUEST=null;
  let u=location.href; try{ const x=new URL(location.href); if(x.searchParams.get("kiosk")==="guest") x.searchParams.delete("kiosk"); u=x.href; }catch(e){}
  location.replace(u);
}
function guestLeave(){
  if(!guestCodeKnown()){ guestLeaveNow(); return; }   // nothing to check a code against (see LEAVING above)
  kitPinGate(guestLeaveNow,"Leaving the guest screen is for Mom.");
}
// Mom's 🧸 Guest screen button (Mom's Day ▸ Kids today): THIS device becomes a guest screen, after one question.
function guestTurnOn(){
  if(!(typeof momHere==="function"&&momHere())) return false;
  if(!confirm("Make this device a guest screen?\n\nIt will show only \u{1F3A8} Draw and a few games — nothing of the family’s — even after a reload. To leave, tap \u{1F512} in the corner and enter your Mom PIN.")) return false;
  try{ localStorage.setItem(guestKey(),"1"); }catch(e){ return false; }
  try{ haMomOff(); }catch(e){}
  location.reload();
  return true;
}
// GUESTSCREEN_END
if(typeof window!=="undefined") window._haLazy_guest=true;   // haLazyReady("guest")
