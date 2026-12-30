'use strict';
// Students on this device: user names, best scores and every attempt. Nothing here is sent anywhere by itself.
const ME=(()=>{const K='mahat',G={
 abc:{t:'אנגלית: ABC',d:'אותיות וצלילים',c:'9 10',n:12,e:'🔤',u:'abc',s:'eng'},en1:{t:'אנגלית: הכול עליי',d:'חוברת 1',c:'9 10',n:12,e:'👋',u:'en1',s:'eng'},
 en2:{t:'אנגלית: היום שלי',d:'חוברת 2',c:'9',n:12,e:'⏰',u:'en2',s:'eng'},en3:{t:'אנגלית: ניהול זמן',d:'חוברת 3',c:'9',n:12,e:'⏳',u:'en3',s:'eng'},en4:{t:'אנגלית: טרנדים וצעצועים',d:'חוברת 4',c:'9',n:12,e:'🔥',u:'en4',s:'eng'},en5:{t:'אנגלית: חברים ובחירות',d:'חוברת 5',c:'9',n:12,e:'🧭',u:'en5',s:'eng'},
 bb2:{t:'אנגלית: Bully Busters 2',d:'חוברת 2',c:'10',n:12,e:'🛑',u:'bully2',s:'eng'},bb3:{t:'אנגלית: Bully Busters 3',d:'חוברת 3',c:'10',n:12,e:'🦸',u:'bully3',s:'eng'},
 bam:{t:'תנ״ך: ספר במדבר',d:'28 דפים',c:'10',n:28,e:'🏜️',u:'bamidbar',s:'tan'},tos:{t:'תושב״ע: שתי התורות',d:'4 חלקים',c:'9 10',n:4,e:'📜',u:'toshba',s:'tos'}};
const LV=['תרגול','מתקדם','אתגר נגד השעון'],PASS=70;let d;
const load=()=>{d={u:[],cur:null,mute:false};try{const x=JSON.parse(localStorage.getItem(K));if(x&&Array.isArray(x.u))d={...d,...x}}catch(e){}
 if(!d.mig){d.mig=1;let any=0;for(const [k,g] of [['abcgame','abc'],['bamidbargame','bam'],['toshbagame','tos']])try{for(const p of (JSON.parse(localStorage.getItem(k)||'{}').p||[])){let u=d.u.find(u=>u.n===p.n);if(!u)d.u.push(u=make(p.n,'',''));const b={};for(const s in p.st)b[s+'.0']=[0,50,70,90][p.st[s]];u.g[g]={pts:p.pts||0,b};any=1}}catch(e){}if(any)save()}};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(d));return true}catch(e){return false}};
const make=(n,c,pin)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,c,pin,run:0,top:0,h:[],g:{}});
const user=()=>d.u.find(u=>u.id===d.cur)||null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const of=(u,g)=>u.g[g]||(u.g[g]={pts:0,b:{}});
const floors=(u,g)=>Object.entries(u.g).filter(([k])=>!g||k===g).reduce((a,[,x])=>a+Object.values(x.b||{}).filter(v=>v>=PASS).length,0);
const pts=u=>Object.values(u.g).reduce((a,x)=>a+(x.pts||0),0);
const avg=a=>a.length?Math.round(a.reduce((s,x)=>s+x[3],0)/a.length):0;
const trend=h=>{const n=Math.min(5,h.length>>1);return n<2?null:avg(h.slice(-n))-avg(h.slice(0,n))};
const day=m=>new Date(m*6e4).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'});
// a result travels as a link: the part after # never reaches a server
const pack=(u,all)=>{const o={i:u.id,n:u.n,c:u.c,h:u.h.slice(all?-150:-40)};if(all){o.p=u.pin;o.g={};for(const k in u.g)o.g[k]=[u.g[k].pts,u.g[k].b]}return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const num=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
const unpack=t=>{try{const m=/[#&](?:r|in)=([\w-]+)/.exec(t);const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob((m?m[1]:t.trim()).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt())));
 if(typeof o.i!=='string'||!/^\w{4,24}$/.test(o.i)||typeof o.n!=='string'||!o.n.trim()||!Array.isArray(o.h))return null;
 const u={id:o.i,n:o.n.trim().slice(0,20),c:o.c==='9'||o.c==='10'?o.c:'',pin:/^\d{4}$/.test(o.p)?o.p:'',run:0,top:0,g:{},h:o.h.filter(x=>Array.isArray(x)&&G[x[0]]&&num(x[1],0,G[x[0]].n-1)&&num(x[2],0,2)&&num(x[3],0,100)&&num(x[4],2e7,9e7)).map(x=>x.slice(0,5)).slice(-400)};
 for(const k in o.g||{})if(G[k]&&Array.isArray(o.g[k])){const b={};for(const q in o.g[k][1])if(/^\d+\.[012]$/.test(q)&&num(o.g[k][1][q],0,100))b[q]=o.g[k][1][q];u.g[k]={pts:num(o.g[k][0],0,1e7)?o.g[k][0]:0,b}}return u}catch(e){return null}};
const merge=(a,b)=>{const m=new Map();for(const x of [...a,...b])m.set(x.join(),x);return[...m.values()].sort((x,y)=>x[4]-y[4]).slice(-400)};
const share=async(text,url)=>{try{if(navigator.share)return await navigator.share(url?{text,url}:{text})}catch(e){if(e.name==='AbortError')return}location.href='https://wa.me/?text='+encodeURIComponent(text+(url?' '+url:''))};
const name=x=>`${G[x[0]].t}, דף ${x[1]+1}, ${LV[x[2]]}`;
// score of each attempt, oldest on the left; the dashed line is the pass mark
const chart=(el,h)=>{h=h.slice(-30);if(!h.length){el.innerHTML='<p class="none">עוד אין כאן תרגולים.</p>';return}
 const w=Math.max(280,el.clientWidth||320),H=190,L=34,R=16,T=18,B=26,x=i=>h.length===1?(L+w-R)/2:L+8+(w-L-R-16)*i/(h.length-1),y=v=>T+(H-T-B)*(1-v/100),bi=h.reduce((m,p,i)=>p[3]>=h[m][3]?i:m,0),la=h.length-1;
 const lab=i=>`<text class="v" x="${Math.min(w-R-6,Math.max(L+10,x(i)))}" y="${Math.max(12,y(h[i][3])-9)}" text-anchor="middle">${h[i][3]}</text>`;
 el.innerHTML=`<div class="ch" dir="ltr"><svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="ציונים ב-${h.length} תרגולים, מ-${h[0][3]} עד ${h[la][3]}. השיא ${h[bi][3]}.">${[0,50,100].map(v=>`<line class="gr" x1="${L}" x2="${w-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-7}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('')}<line class="ps" x1="${L}" x2="${w-R}" y1="${y(PASS)}" y2="${y(PASS)}"/><text x="${L-7}" y="${y(PASS)+4}" text-anchor="end">${PASS}</text>
 <polyline class="ln" points="${h.map((p,i)=>x(i)+','+y(p[3])).join(' ')}"/>${h.map((p,i)=>`<circle class="pt" data-p="${i}" cx="${x(i)}" cy="${y(p[3])}" r="4.500"/>`).join('')}${bi===la?lab(la):lab(bi)+(la-bi>1||w/h.length>30?lab(la):'')}<text x="${L}" y="${H-6}">${day(h[0][4])}</text>${h.length>1?`<text x="${w-R}" y="${H-6}" text-anchor="end">${day(h[la][4])}</text>`:''}</svg><div class="tt" dir="rtl" hidden></div></div>`;
 const c=el.firstChild,t=c.lastChild,sv=c.firstChild;const hide=()=>{t.hidden=true;c.querySelectorAll('.on').forEach(e=>e.classList.remove('on'))};
 const mv=e=>{const r=sv.getBoundingClientRect(),px=(e.clientX-r.left)*w/r.width;let i=0;for(let j=1;j<h.length;j++)if(Math.abs(x(j)-px)<Math.abs(x(i)-px))i=j;hide();c.querySelector(`[data-p="${i}"]`).classList.add('on');t.innerHTML=`<b>${h[i][3]}</b> ${esc(name(h[i]))} · ${day(h[i][4])}`;t.hidden=false;t.style.top=y(h[i][3])>H/2?'0px':H-62+'px'};
 sv.onpointermove=mv;sv.onpointerdown=mv;c.onpointerleave=hide};
const table=(h,n=8)=>{const r=x=>`<tr><td>${day(x[4])}</td><td>${esc(G[x[0]].t)}<small>דף ${x[1]+1} · ${LV[x[2]]}</small></td><td><b>${x[3]}</b></td></tr>`,a=[...h].reverse(),hd='<table><thead><tr><th>מתי</th><th>מה</th><th>ציון</th></tr></thead><tbody>';return h.length?hd+a.slice(0,n).map(r).join('')+'</tbody></table>'+(a.length>n?`<details><summary>עוד ${a.length-n} תרגולים</summary>${hd}${a.slice(n).map(r).join('')}</tbody></table></details>`:''):''};
load();return{get d(){return d},load,save,make,user,of,floors,pts,avg,trend,day,pack,unpack,merge,share,chart,table,esc,G,LV,PASS}})();
