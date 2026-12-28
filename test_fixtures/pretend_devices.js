/*
 * test_fixtures/pretend_devices.js — a pretend Realtime Database and pretend devices, for tests about two devices at once (OLDSAFE, 2026-12-27).
 * The devices run the app's OWN vendored Firebase files; the database speaks the real wire protocol to them (listens with hashes, merges,
 * transactions by hash) through objects that look like WebSockets. No network, no packages. S.cut(who): the line closes · S.dead(who): the
 * line looks open and nothing passes · S.back(who) · device.sleep() / .wake(ms): nothing runs, then the clock has moved on by ms.
 *   const {Server,device}=require("./test_fixtures/pretend_devices.js");
 */
"use strict";
// a pretend Realtime Database that speaks the real wire protocol, so the app's own Firebase file talks to it
const crypto=require('crypto'), fs=require('fs'), path=require('path'), vm=require('vm');
const J=o=>o===undefined?null:JSON.parse(JSON.stringify(o));
const segs=p=>String(p||'').split('/').filter(Boolean).map(decodeURIComponent);
const norm=v=>{ if(v===undefined||v===null) return null; if(typeof v!=='object') return v; if('.sv' in v) return v; const o={}; for(const k in v){ const x=norm(v[k]); if(x!==null) o[k]=x; } return Object.keys(o).length?o:null; };
const dbl=n=>{ const b=Buffer.alloc(8); b.writeDoubleBE(n); return b.toString('hex'); };
const isInt=k=>/^(0|-?[1-9]\d*)$/.test(k)&&Math.abs(+k)<2147483648;
const keyCmp=(a,b)=>{ const x=isInt(a),y=isInt(b); if(x&&y) return +a-+b||a.length-b.length; if(x) return -1; if(y) return 1; return a<b?-1:a>b?1:0; };
const hash=v=>{ if(v===null||v===undefined) return ''; let s; if(typeof v==='object') s=Object.keys(v).sort(keyCmp).map(k=>{ const h=hash(v[k]); return h===''?'':':'+k+':'+h; }).join(''); else s=(typeof v)+':'+(typeof v==='number'?dbl(v):v); return s===''?'':crypto.createHash('sha1').update(s,'utf8').digest('base64'); };
class Server{
 constructor(tree){ this.tree=norm(tree)||{}; this.conns=new Set(); this.log=[]; this.reads=0; this.bytesOut=0; this.bytesIn=0; this.hits=0; this.gets=0; this.pings=0; this.off=new Set(); }
 get(p){ return segs(p).reduce((o,k)=>o&&typeof o==='object'&&k in o?o[k]:null,this.tree); }
 resolve(v,cur){ if(v&&typeof v==='object'){ if('.sv' in v) return v['.sv']==='timestamp'?Date.now():(typeof cur==='number'?cur:0)+v['.sv'].increment; const o={}; for(const k in v) o[k]=this.resolve(v[k],cur&&typeof cur==='object'?cur[k]:null); return o; } return v; }
 put(p,v,who){ const s=segs(p); v=norm(this.resolve(v,this.get(p))); this.log.push({who,p:s.join('/'),v:J(v)}); if(!s.length){ this.tree=v||{}; } else { const rec=(o,i)=>{ const c={...(o&&typeof o==='object'?o:{})}; const x=i===s.length-1?v:rec(c[s[i]],i+1); if(x===null) delete c[s[i]]; else c[s[i]]=x; return Object.keys(c).length?c:null; }; this.tree=rec(this.tree,0)||{}; } this.push(s,v); }
 push(s,v){ for(const c of this.conns) for(const l of c.listens.values()){ const n=Math.min(l.s.length,s.length); let ok=true; for(let i=0;i<n;i++) if(l.s[i]!==s[i]) ok=false; if(!ok) continue;
   if(l.q) c.send({t:'d',d:{a:'d',b:{p:l.s.join('/'),d:this.query(l),t:l.t}}}); else if(s.length>=l.s.length) c.send({t:'d',d:{a:'d',b:{p:s.join('/'),d:v}}}); else c.send({t:'d',d:{a:'d',b:{p:l.s.join('/'),d:this.get(l.s.join('/'))}}}); } }
 query(l){ let v=this.get(l.s.join('/')); if(!v||typeof v!=='object') return v; let k=Object.keys(v).sort(keyCmp); const q=l.q; if(q.i==='.key'||!q.i){ if(q.sp!==undefined) k=k.filter(x=>keyCmp(x,String(q.sp))>=0); if(q.ep!==undefined) k=k.filter(x=>keyCmp(x,String(q.ep))<=0); } else { const f=x=>{ const z=v[x]&&v[x][q.i]; return z===undefined?null:z; }; k.sort((a,b)=>(f(a)>f(b))-(f(a)<f(b))); if(q.sp!==undefined) k=k.filter(x=>f(x)>=q.sp); } if(q.l) k=q.vf==='l'?k.slice(0,q.l):k.slice(-q.l); const o={}; k.forEach(x=>o[x]=v[x]); return Object.keys(o).length?o:null; }
 // one device's line: an object that looks like a browser WebSocket, no network
 socket(who){ const S=this, c={who,listens:new Map(),dead:false,left:0,buf:''}; const ws=c.ws={readyState:0,send(z){ if(!c.dead) setTimeout(()=>{ if(!c.dead) S.raw(c,String(z)); },S.lag||0); },close(){ if(ws.readyState===3) return; ws.readyState=3; c.dead=true; S.conns.delete(c); setTimeout(()=>ws.onclose&&ws.onclose({}),0); }};
  c.send=m=>{ if(c.dead) return; const z=JSON.stringify(m); S.bytesOut+=z.length; if(S.load&&m.d&&m.d.a==='d') c.busy=Math.max(c.busy||0,Date.now())+S.load;   // S.load: each answer to a listen takes that long, and what is behind it waits
    setTimeout(()=>{ if(!c.dead&&ws.onmessage) ws.onmessage({data:z}); },(S.lag||0)+Math.max(0,(c.busy||0)-Date.now())); };
  setTimeout(()=>{ if(S.off.has(who)) return ws.close(); ws.readyState=1; S.conns.add(c); if(ws.onopen) ws.onopen({});
  c.send({t:'c',d:{t:'h',d:{ts:Date.now(),v:'5',h:'localhost',s:'s'+Math.random()}}});
  },0); return ws; }
 raw(c,d){ this.bytesIn+=d.length; if(c.left){ c.buf+=d; if(--c.left===0) this.msg(c,c.buf); return; } if(d.length<=6&&/^\d+$/.test(d)){ if(d==='0') return; c.left=+d; c.buf=''; return; } this.msg(c,d); }
 msg(c,z){ const m=JSON.parse(z); if(m.t!=='d') return; const {r,a,b}=m.d, ok=(d)=>c.send({t:'d',d:{r,b:{s:'ok',d:d===undefined?'':d}}}), key=(b.t||'')+'|'+segs(b.p).join('/')+'|'+JSON.stringify(b.q||{});
  if(a==='q'){ const l={s:segs(b.p),q:b.q&&Object.keys(b.q).length?b.q:null,t:b.t}; c.listens.set(key,l); const v=l.q?this.query(l):this.get(b.p); if(hash(v)!==b.h||b.h==='') { this.reads++; c.send({t:'d',d:{a:'d',b:{p:l.s.join('/'),d:v,...(l.t?{t:l.t}:{})}}}); } else this.hits=(this.hits||0)+1; ok({}); }
  else if(a==='n'){ c.listens.delete(key); ok(); }
  else if(a==='g'){ this.gets=(this.gets||0)+1; ok(this.get(b.p)); }
  else if(a==='p'){ if(b.h!==undefined&&b.h!==hash(this.get(b.p))){ c.send({t:'d',d:{a:'d',b:{p:segs(b.p).join('/'),d:this.get(b.p)}}}); c.send({t:'d',d:{r,b:{s:'datastale',d:'Transaction hash does not match'}}}); return; } this.put(b.p,b.d,c.who); ok(); }
  else if(a==='m'){ for(const k in b.d) this.put(b.p+'/'+k,b.d[k],c.who); ok(); }
  else { if(a==='s'&&b.c&&!Object.keys(b.c).length) this.pings=(this.pings||0)+1; ok(); } }
 // a device drops off: "cut" = the line closes; "dead" = it looks open and nothing passes
 cut(who){ this.off.add(who); for(const c of [...this.conns]) if(c.who===who) c.ws.close(); }
 dead(who){ for(const c of [...this.conns]) if(c.who===who){ c.dead=true; this.conns.delete(c); } }
 back(who){ this.off.delete(who); }
}
const R=path.join(__dirname,'..'), APP=fs.readFileSync(path.join(R,'vendor-firebase-app-v8.js'),'utf8'), SDK=fs.readFileSync(path.join(R,'vendor-firebase-database-v8.js'),'utf8');
function device(S,who,block,store){
  const h={}, lsn=(n,f)=>{ (h[n]=h[n]||[]).push(f); }, d={who,off:0,toasts:[],timers:new Set(),store:store||{},h}; const RD=Date;
  class FD extends RD{ constructor(...a){ if(a.length) super(...a); else super(RD.now()+d.off); } static now(){ return RD.now()+d.off; } }
  const T=f=>(fn,ms,...a)=>{ const t=f(()=>{ if(f===setTimeout) d.timers.delete(t); if(!d.gone&&!(d.asleep)) fn(...a); else if(d.asleep&&f===setTimeout) d.late.push(()=>fn(...a)); },ms); d.timers.add(t); return t; }; d.late=[];
  const w={console:{log(){},info(){},warn(...a){ d.warn&&console.warn(who,...a); },error(...a){ d.warn&&console.warn(who,...a); }},Date:FD,setTimeout:T(setTimeout),clearTimeout:t=>{ d.timers.delete(t); clearTimeout(t); },setInterval:T(setInterval),clearInterval:t=>{ d.timers.delete(t); clearInterval(t); },
    WebSocket:function(){ return S.socket(who); }, navigator:{userAgent:'x',onLine:true}, location:{href:'http://localhost/',protocol:'http:',search:'',hostname:'localhost'},
    document:{hidden:false,addEventListener:lsn,createElement:()=>({}),visibilityState:'visible'},addEventListener:lsn,removeEventListener(){},
    localStorage:{getItem:k=>k in d.store?d.store[k]:null,setItem:(k,v)=>{ d.store[k]=String(v); },removeItem:k=>{ delete d.store[k]; }},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
    TextEncoder,TextDecoder,atob,btoa,URL,Promise,queueMicrotask,toastSeen:m=>d.toasts.push(m)};
  w.window=w.self=w.globalThis=w; w.ld=k=>{ try{ return JSON.parse(d.store[k]); }catch(e){ return null; } }; w.sv=(k,v)=>{ d.store[k]=JSON.stringify(v); };
  vm.createContext(w); vm.runInContext(APP+'\n;'+SDK,w); if(block) vm.runInContext(block+'\nthis.osAttach=osAttach; this.haWait=haWait; this.osO=function(){ return _os; };',w);
  w.firebase.initializeApp({databaseURL:'http://localhost:9?ns='+who,projectId:'x',appId:'x',apiKey:'x'}); d.w=w; w.firebase.database.INTERNAL.forceWebSockets(); d.db=w.firebase.database(); if(block) d.O=w.osAttach(d.db);
  d.touch=()=>(h.pointerdown||[]).forEach(f=>f({})); d.fire=(n,e)=>(h[n]||[]).forEach(f=>f(e||{}));
  d.on=p=>{ const x={}; d.db.ref(p).on('value',s=>{ x.v=s.val(); x.n=(x.n||0)+1; }); return x; };
  // asleep: nothing runs. wake: the clock has moved on, late timers fire, the page is shown again
  d.sleep=()=>{ d.asleep=true; w.document.hidden=true; };
  d.wake=ms=>{ d.off+=ms||0; d.asleep=false; w.document.hidden=false; d.late.splice(0).forEach(f=>f()); d.fire('visibilitychange'); };
  d.close=()=>{ d.gone=true; d.timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); try{ d.db.goOffline(); }catch(e){} };
  return d; }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,ms)=>{ const t=Date.now(); while(Date.now()-t<(ms||6000)){ if(f()) return true; await sleep(10); } return false; };
module.exports={Server,device,sleep,until,hash,norm,J};
