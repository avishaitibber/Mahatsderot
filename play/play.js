'use strict';
// Shared engine of the practice games. Each game page defines GAME (texts, colours) and PG (its pages) before this file.
const COL=GAME.col,HE=!!GAME.he,L=s=>s.split(' ');document.body.classList.toggle('he',HE);document.documentElement.style.setProperty('--ink',GAME.ink);document.querySelector('meta[name=theme-color]').content=GAME.ink;
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- memory, sound, screens ---------- */
const S=ME.d,GK=GAME.id,LV=ME.LV,PASS=ME.PASS,keep=()=>ME.save();let U=ME.user();
let P=null,G=null,voice=null,ac=null,timer=0;
const voices=()=>{try{const v=speechSynthesis.getVoices().filter(v=>(HE?/^(he|iw)/i:/^en/i).test(v.lang));voice=v.find(x=>/en[-_]US/i.test(x.lang))||v[0]||null}catch(e){}document.body.classList.toggle('tts',!!voice);document.querySelectorAll('.say').forEach(b=>b.hidden=!voice)};
try{voices();speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}
const say=(t,force)=>{if(!voice||!t||(S.mute&&!force))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(HE?t.replace(/ה׳/g,'השם').replace(/[״_]/g,' '):t);u.voice=voice;u.lang=voice.lang;u.rate=HE?.95:.8;speechSynthesis.speak(u)}catch(e){}};
const beep=(...f)=>{if(S.mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch(e){}};
const party=()=>{for(let i=0;i<40;i++){const d=document.createElement('div');d.className='cf';d.style.cssText=`left:${Math.random()*100}vw;background:${[...COL,'#f0b429'][i%5]};animation-delay:${Math.random()*.7}s`;document.body.append(d);setTimeout(()=>d.remove(),3200)}};
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const muteB=()=>`<button type="button" data-do="mute" aria-pressed="${S.mute}">${S.mute?'בלי צליל':'עם צליל'}</button>`;
// screens by depth, so the phone's back button goes one screen back
const stk=[];const stop=()=>{document.querySelectorAll('.co').forEach(e=>e.remove());clearTimeout(timer);clearInterval(tick);$('fb').hidden=true;try{speechSynthesis.cancel()}catch(e){}};
const paint=()=>{stop();const d=(history.state&&history.state.d)||0;(stk[d]||home)();scrollTo(0,0)};
function go(d,f){const n=(history.state&&history.state.d)||0;stk[d]=f;stk.length=d+1;if(d<n)return history.go(d-n);if(d>n)history.pushState({d},'');paint()}
addEventListener('popstate',paint);history.replaceState({d:0},'');stk[0]=()=>home();
const act={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)act[b.dataset.do](b.dataset.v,b)});
act.mute=(v,b)=>{S.mute=!S.mute;keep();b.outerHTML=muteB();if(S.mute)try{speechSynthesis.cancel()}catch(e){}};
act.back=()=>history.back();act.say=v=>say(v,1);
// levels: 0 practice, 1 harder (one try, no help), 2 against the clock. Each one opens after 70 in the one before.
const best=(s,l)=>P.b[s+'.'+l],open=(s,l)=>!l||best(s,l-1)>=PASS,done3=s=>[0,1,2].filter(l=>best(s,l)>=PASS).length;
const tap=q=>q.t!=='think'&&q.t!=='name';
const pool=(s,l)=>{const g=PG[s];if(g.lv)return g.q(l);const q=g.q().filter(tap);return l?q.filter(x=>x.t==='pick'||x.t==='fill'||l===1&&x.t==='multi'):q};
const pickL=(q,l)=>{const a=q.map((_,i)=>i);return l===0?a:mix(a).slice(0,l===1?15:12)};
function home(){if(U){P=ME.of(U,GK);return map()}P=G=null;
 $('a').innerHTML=`<div class="hero"><div class="in"><div class="abc" aria-hidden="true">${GAME.logo.map((c,i)=>`<span style="background:${COL[i%COL.length]}">${c}</span>`).join('')}</div><h1>${GAME.title}</h1><p>${GAME.sub}</p></div></div>
 <main class="in"><h2>משחקים לבד</h2><button type="button" class="b go" data-do="login">כניסה עם שם משתמש</button><p style="margin-top:10px;color:var(--mut)">הציונים, הרמות והכוכבים נשמרים לכם, ואפשר להשתפר בכל פעם.</p>
 <h2>משחקים יחד</h2><button type="button" class="b" style="width:100%" data-do="teams">תחרות בין קבוצות</button>
 <p style="margin-top:10px;color:var(--mut)">2 עד 4 קבוצות או תלמידים על מכשיר אחד, בתורות. מתאים גם להקרנה בכיתה.</p>
 <h2>לתלמידים בבית</h2><button type="button" class="b" style="width:100%" data-do="link">שליחת הקישור למשחק</button></main><footer>השמות והציונים נשמרים רק במכשיר הזה</footer>`}
act.login=()=>{location.href='../student/?g='+GK};act.mine=()=>{location.href='../student/'};
const share=ME.share;
act.link=()=>share(GAME.share,location.href.split('#')[0]);
function map(){G=null;const nx=P.at?P.at.s:[0,1,2].reduce((a,l)=>a>=0?a:PG.findIndex((x,i)=>!(best(i,l)>=PASS)),-1);
 $('a').innerHTML=`<header><div class="in"><button type="button" data-do="mine">האזור שלי</button><h1>${esc(U.n)}</h1><span>${P.pts} נק'</span></div></header><main class="in"><h2>${P.at?'ממשיכים מהמקום שעצרתם':nx<0?'סיימתם את הכול!':'בחרו '+GAME.unit+''}</h2>${(GAME.units||[['',0,PG.length]]).map(([ut,f,t],ui)=>`${ut?`<h2 class="u">${ut}</h2>`:''}<div class="map">${PG.slice(f,t).map((g,j)=>[g,f+j]).map(([g,i])=>`<button type="button" class="${i===nx?'nx':''}" style="background:${COL[(GAME.units?ui:GAME.he?i:i/3|0)%COL.length]}" data-do="open" data-v="${i}" aria-label="${GAME.word} ${i+1}, ${esc(g.t)}, עברתם ${done3(i)} רמות מתוך 3"><span>${GAME.word} ${i+1}</span><b>${g.k}</b><i class="lv">${[0,1,2].map(l=>`<s class="${best(i,l)>=PASS?'f':''}">${l+1}</s>`).join('')}</i></button>`).join('')}</div>`).join('')}<br><button type="button" class="b" style="width:100%" data-do="teams">תחרות בין קבוצות</button></main>`;const x=document.querySelector('.nx');if(x&&i0++===0&&x.getBoundingClientRect().bottom>innerHeight)x.scrollIntoView({block:'center'})}let i0=0;
act.open=v=>{const s=+v;go(1,()=>intro(s))};
const past=(s,l)=>U.h.filter(x=>x[0]===GK&&x[1]===s&&x[2]===l).slice(-5).map(x=>x[3]);
const lvH=s=>`<div class="lvs">${LV.map((n,l)=>{const o=open(s,l),b=best(s,l),h=past(s,l),at=P.at&&P.at.s===s&&P.at.l===l;return`<button type="button" class="b ${o&&!(b>=PASS)?'go':''}" data-do="start" data-v="${s}.${l}" ${o?'':'disabled'}><span><b>רמה ${l+1}: ${n}</b><small>${!o?`נפתחת עם ${PASS} ומעלה ברמה ${l}`:at?'ממשיכים מהמקום שעצרתם':h.length>1?`הציונים שלי: <bdi dir="ltr">${h.join(' → ')}</bdi>`:['שתי הזדמנויות לכל שאלה','ניסיון אחד לכל שאלה, בלי עזרה','12 שאלות על זמן'][l]}</small></span><i>${o?b!=null?b+'<em>'+'★'.repeat(b>=90?3:b>=PASS?2:1)+'</em>':'▶':'🔒'}</i></button>`}).join('')}</div>`;
const sumH=g=>`<ul class="sum">${g.sum.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function intro(s){const g=PG[s];if(HE){$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>${g.t}</h1></div></header><main class="in"><p class="tip">${g.goal}</p><h2>קוראים קודם</h2>${sumH(g)}<button type="button" class="say" data-do="say" data-v="${esc(g.sum.join(' '))}" ${voice?'':'hidden'}>🔊 להקשיב לסיכום</button>${g.voc?`<h2>מילים חשובות</h2><dl class="voc">${g.voc.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}<h2>באיזו רמה משחקים?</h2>${lvH(s)}<br></main>`;return}
$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1 dir="ltr" style="text-align:right">${g.t}</h1></div></header><main class="in"><h2>באיזו רמה משחקים?</h2>${lvH(s)}<h2>המילים של ${GAME.word} ${s+1}</h2>${g.mute?'':'<p class="say2" style="margin-bottom:10px">לחצו על מילה כדי לשמוע אותה.</p>'}<div class="ws">${g.w.map(([p,e,h])=>`<button type="button" class="b ${p?'':'np'}" ${g.mute?'disabled':`data-do="say" data-v="${esc(e.replace(/^. – /,''))}"`}>${p?`<em>${p}</em>`:''}<b>${e}</b><bdi>${h}</bdi></button>`).join('')}</div>${g.tip?`<p class="tip">${g.tip}</p>`:''}</main>`;
 const t=document.querySelector('.say2');if(t&&!voice)t.remove()}
act.start=v=>{const [s,l]=v.split('.').map(Number);if(open(s,l))start(s,l,P.at&&P.at.s===s&&P.at.l===l?P.at:null)};
/* ---------- one player ---------- */
function start(s,l=0,at){const q=pool(s,l),line=at?at.line:pickL(q,l);G={s,l,q,line,n:at?at.n:line.length,i:at?at.i:0,ok:at?at.ok:0,miss:at?at.miss:[],got:at?at.got:0,seen:at?at.seen:[]};if(line.some(i=>!q[i])){G.line=pickL(q,l);G.n=G.line.length;G.i=G.ok=0}const g=G;go(2,()=>{G=g;ask()})}
const store=()=>{if(G&&!G.team){P.at={s:G.s,l:G.l,n:G.n,line:G.line,i:G.i,ok:G.ok,miss:G.miss,got:G.got};keep()}};
let Q=null,err=0,done=false,tick=0;
const secs=q=>q.txt?70:q.t==='fill'?45:HE?30:18;
function ask(){stop();if(G.i>=G.line.length)return G.team?teamEnd():finish();
 Q=G.q[G.line[G.i]];err=0;done=false;const sayB=Q.say?`<button type="button" class="say" data-do="say" data-v="${esc(Q.say)}" ${voice?'':'hidden'}>🔊 להקשיב</button>`:'';
 const top=G.team?`<div class="turn">${G.team.map((t,i)=>`<div class="${i===G.i%G.team.length?'on':''}">${esc(t.n)}<b>${t.p}</b></div>`).join('')}</div>`:'';
 $('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">יציאה</button><div class="pr" role="progressbar" aria-label="התקדמות" aria-valuemin="0" aria-valuemax="${G.line.length}" aria-valuenow="${G.i}"><div style="width:${G.i/G.line.length*100}%"></div></div>${G.team?'':`<span class="run" id="run" aria-label="רצף תשובות נכונות">${U.run>1?'🔥'+U.run:''}</span>`}${muteB()}</div></header>${!G.team&&G.l===2?'<div class="clk" role="timer"><div id="clk"></div></div>':''}
 <main class="in" id="play">${top}<h2>${esc(Q.q)}</h2>${Q.txt?`<div class="rd" dir="ltr" tabindex="0">${esc(Q.txt)}</div>`:''}${Q.pic||Q.big||Q.mid||sayB?`<div class="show">${Q.pic?`<div class="pic">${Q.pic}</div>`:''}${Q.big?`<div class="big" dir="auto">${esc(Q.big).replace(/_+/,'<u>&nbsp;</u>')}</div>`:''}${Q.mid?`<div class="big" style="font-size:${HE?25:28}px" dir="${HE||/[א-ת]/.test(Q.mid)?'rtl':'ltr'}">${esc(Q.mid).replace(/_+/,'<u class="wd">&nbsp;</u>')}</div>`:''}${Q.sub?`<div>${Q.sub}</div>`:''}${sayB}</div>`:''}<div id="z"></div>${HE&&!G.team&&!G.l?`<details class="peek"><summary>הצצה לסיכום</summary>${sumH(PG[G.s])}</details>`:''}</main>`;
 scrollTo(0,0);T[Q.t]($('z'));if(!G.team&&G.l===2){const all=secs(Q)*1000,t0=Date.now(),q=Q;tick=setInterval(()=>{const f=1-(Date.now()-t0)/all,c=$('clk');if(q!==Q||done||!c)return clearInterval(tick);c.style.width=Math.max(0,f*100)+'%';c.classList.toggle('low',f<.3);if(f<=0){clearInterval(tick);end(false,'',1)}},200)}if(!HE&&Q.say&&Q.t==='pick'&&Q.pic)say(Q.say)}
const good=['נכון!','מעולה!','יפה מאוד!','בדיוק!','כל הכבוד!'];
// combo call-outs: the longer the streak, the wilder
const CO=[[3,'Good!'],[5,'Sweet!'],[8,'Great!'],[11,'Super!'],[15,'Wow!'],[20,'Amazing!'],[25,'Extreme!'],[32,'Fantastic!'],[40,'Splendid!'],[50,'NO WAY!']];
const call=(t,k,sub='')=>{document.querySelectorAll('.co').forEach(e=>e.remove());const d=document.createElement('div');d.className='co k'+Math.min(4,k>>1);d.setAttribute('aria-hidden','true');d.innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:''}${Array.from({length:4+k*2},(_,i)=>`<i style="--a:${360/(4+k*2)*i}deg;--d:${24+Math.random()*22}vmin">★</i>`).join('')}`;document.body.append(d);setTimeout(()=>d.remove(),1500+k*60);beep(...[523,587,659,784,880,1047,1175,1319,1568,1760].slice(0,3+(k>>1)+1).map(f=>f*(1+k*.03)))};
function end(ok,txt,late){if(done)return;done=true;clearInterval(tick);$('z').querySelectorAll('button').forEach(b=>b.disabled=true);
 const first=ok&&!err;let pts=0,co=null;const id=G.line[G.i];
 if(G.team){if(ok){pts=10;G.team[G.i%G.team.length].p+=10}}
 else{const again=G.line.indexOf(id)<G.i;if(!again){if(first){G.ok++;U.run++;U.top=Math.max(U.top,U.run);const k=CO.findIndex(c=>c[0]===U.run);if(k>=0)co=[CO[k][1],k];else if(U.run>50&&U.run%10===0)co=['NO WAY!',9]}else{U.run=0;if(G.l<2&&Q.t!=='match'&&Q.t!=='mem')G.line.push(id);if(Q.rev||Q.fin)G.miss.push(Q.rev||Q.fin)}}pts=(first?10:ok?5:0)*(1+G.l/2);P.pts+=pts;G.got+=pts}
 G.i++;store();
 const u=((Q.big||'')+(Q.mid||'')).includes('_')&&document.querySelector('.show u');if(u)u.textContent=Q.a;
 if(co){call(co[0],co[1],U.run+' ברצף');if($('run'))$('run').textContent='🔥'+U.run}else if(HE)ok?beep(660,880):beep(220,180);else if(ok){beep(660,880);say(Q.sayAfter||(Q.t==='pick'&&!Q.pic&&/^[A-Z]$/.test(Q.say||'')?'':Q.say))}else{beep(220,180);say(Q.sayAfter||Q.say)}
 $('fb').className=ok?'':'bad';$('fb').innerHTML=`<div class="in"><p><b>${ok?(Q.t==='think'?'תשובה אפשרית:':good[Math.random()*good.length|0])+(pts?' +'+pts:''):late?'נגמר הזמן. התשובה:':'לא נורא, התשובה:'}</b><span dir="auto">${esc(txt||(ok&&Q.quiet?'':Q.t==='match'||Q.t==='mem'?'':Q.fin)||'')}</span></p><button type="button" class="b go" style="width:auto" data-do="next">המשך</button></div>`;$('fb').hidden=false;
 const ms=(co?1900:1500)+(HE&&!Q.quiet&&Q.fin?Q.fin.length*50:0);if(ok&&Q.t!=='name'&&Q.t!=='think')timer=setTimeout(act.next,ms);else $('fb').querySelector('button').focus()}
act.next=()=>{clearTimeout(timer);if(G&&done)ask()};
const bad=el=>{err++;beep(220);if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}};
const lives=()=>G.team||G.l?1:Q.t==='pick'?Math.min(2,Q.opts.length-1):2;
const btn=(x,c='b',i='')=>`<button type="button" class="${c}" data-i="${i}" dir="auto">${esc(x)}</button>`;
const T={
 pick(z){const o=mix(Q.opts),lg=o.some(x=>x.length>(HE?9:7));z.innerHTML=`<div class="op ${lg||HE&&o.length===3?'long':o.length===3?(o.some(x=>x.length>3)?'long':'n3'):''}">${o.map((x,i)=>btn(x,'b',i)).join('')}</div>`;
  z.onclick=e=>{const b=e.target.closest('.b');if(!b||done||b.disabled)return;if(o[b.dataset.i]===Q.a){b.classList.add('ok');return end(true)}
   b.classList.add('no');b.disabled=true;bad(b);if(err>=lives()){z.querySelectorAll('.b').forEach((x,i)=>o[i]===Q.a&&x.classList.add('ok'));end(false)}}},
 match(z){const l=mix(Q.pairs.map((_,i)=>i)),r=mix(l);z.innerHTML=`<div class="two ${Q.pairs.some(p=>p.some(x=>x.length>9))?'sm':''}">${l.map((a,i)=>btn(Q.pairs[a][0],'b','l'+a)+btn(Q.pairs[r[i]][1],'b','r'+r[i])).join('')}</div>`;let on=null,left=l.length;
  z.onclick=e=>{const b=e.target.closest('.b');if(!b||done||b.disabled)return;const c=b.dataset.i;if(!on||on.dataset.i[0]===c[0]){on&&on.classList.remove('on');on=on===b?null:b;on&&on.classList.add('on');if(on&&c[0]==='l'&&/^[a-z]+$/i.test(b.textContent)&&Q.fin)say(b.textContent);return}
   if(on.dataset.i.slice(1)===c.slice(1)){for(const x of [on,b]){x.classList.remove('on');x.classList.add('ok');x.disabled=true}on=null;beep(660);if(!--left){if(err<2&&!G.l)err=0;end(true)}}else{const o=on;on=null;o.classList.remove('on');bad(b);b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450)}}},
 fill(z){const t=mix(Q.tiles),put=[];if(!Q.seq.includes(Q.seq.find(x=>x!==null))&&t.join()===Q.a.join())t.reverse();
  const slots=Q.seq.map((c,i)=>c===null?i:-1).filter(i=>i>=0);
  const dr=(st={})=>{let k=0;z.innerHTML=`<div class="sl ${Q.seq.length>7?'s':''} ${Q.wide?'w':''} ${Q.col?'col':''}">${Q.seq.map(c=>{if(c!==null)return`<span>${esc(c)}</span>`;const i=k++;return`<button type="button" class="${st[i]||''}" data-s="${i}" aria-label="${put[i]==null?'מקום ריק':esc(t[put[i]])}">${put[i]==null?'':esc(t[put[i]])}</button>`}).join('')}</div><div class="ti ${Q.wide?'w':''} ${Q.col?'col':''}">${t.map((c,i)=>`<button type="button" class="b ${put.includes(i)?'gone':''}" data-t="${i}">${esc(c)}</button>`).join('')}</div>`};dr();let busy=0;
  z.onclick=e=>{const b=e.target.closest('button');if(!b||done||busy)return;if(b.dataset.s){put[b.dataset.s]=null;return dr()}
   let k=slots.findIndex((_,i)=>put[i]==null);if(k<0)return;put[k]=+b.dataset.t;dr();beep(520);if(slots.some((_,i)=>put[i]==null))return;
   const ok=slots.map((_,i)=>t[put[i]]===Q.a[i]),st=Object.fromEntries(ok.map((v,i)=>[i,v?'ok':'no']));dr(st);
   if(ok.every(Boolean))return end(true);bad(z.querySelector('.sl'));if(err>=lives())return end(false);busy=1;const q=Q;setTimeout(()=>{if(Q!==q||done)return;busy=0;ok.forEach((v,i)=>{if(!v)put[i]=null});dr()},900)}},
 multi(z){z.innerHTML=`<div class="op">${Q.opts.map((x,i)=>btn(x,'b',i)).join('')}</div><br><button type="button" class="b go" id="chk">בדיקה</button>`;
  z.onclick=e=>{const b=e.target.closest('button');if(!b||done)return;if(b.id!=='chk'){b.classList.remove('no');b.setAttribute('aria-pressed',b.classList.toggle('on'));return}
   const bs=[...z.querySelectorAll('.op .b')],ok=bs.every(x=>x.classList.contains('on')===Q.a.includes(x.textContent));if(!ok){bad(b);if(err<lives()){bs.forEach(x=>{if(x.classList.contains('on')&&!Q.a.includes(x.textContent)){x.classList.remove('on');x.classList.add('no')}});return}}
   bs.forEach(x=>{x.classList.remove('on','no');if(Q.a.includes(x.textContent))x.classList.add('ok')});end(ok)}},
 mem(z){const c=mix(Q.pairs.flatMap((p,i)=>p.map(x=>[x,i])));z.innerHTML=`<div class="mm">${c.map((x,i)=>`<button type="button" class="b dn" data-i="${i}" aria-label="קלף ${i+1}">?</button>`).join('')}</div>`;let on=null,left=Q.pairs.length,busy=0;
  const flip=(b,up)=>{b.classList.toggle('dn',!up);b.textContent=up?c[b.dataset.i][0]:'?';b.setAttribute('aria-label',up?c[b.dataset.i][0]:'קלף '+(+b.dataset.i+1))};
  z.onclick=e=>{const b=e.target.closest('.b');if(!b||done||busy||b===on||b.classList.contains('ok'))return;flip(b,1);if(!on){on=b;return}const o=on;on=null;
   if(c[o.dataset.i][1]===c[b.dataset.i][1]){o.classList.add('ok');b.classList.add('ok');beep(660);if(!--left)end(true)}else{busy=1;setTimeout(()=>{busy=0;flip(o,0);flip(b,0)},850)}}},
 think(z){z.innerHTML=`<textarea rows="4" aria-label="התשובה שלכם" placeholder="כתבו כאן במילים שלכם"></textarea><p id="h" role="status" style="margin:8px 0"></p><button type="button" class="b go" id="chk">להשוות לתשובה</button>`;
  $('chk').onclick=()=>{if(done)return;if(z.querySelector('textarea').value.trim().length<6)return $('h').textContent='כתבו קודם כמה מילים, גם אם לא בטוחים.';z.querySelector('textarea').readOnly=true;end(true)}},
 name(z){z.innerHTML=`<form><input dir="ltr" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(Q.q)}"><button class="b">בדיקה</button></form><p id="h" style="margin-top:12px" role="status"></p>`;const f=z.querySelector('form'),i=f.querySelector('input');
  f.onsubmit=e=>{e.preventDefault();if(done)return;const v=i.value.trim(),h=$('h');if(!/^[A-Za-z][A-Za-z' -]*$/.test(v))return h.textContent=v?'כתבו באותיות אנגליות בלבד.':'כתבו כאן באנגלית.';
   if(!v.split(/[ -]/).filter(Boolean).every(w=>/^[A-Z][a-z']*$/.test(w)))return h.textContent='אות גדולה רק בהתחלה, וכל השאר קטנות. נסו שוב.';
   i.disabled=true;if(Q.spell)say(v+'. '+[...v].filter(c=>/\w/.test(c)).join(', '));end(true,Q.city?v:'My name is '+v+(Q.spell?'. '+[...v].filter(c=>/\w/.test(c)).join(' – ').toUpperCase():'.'))}}
};
function finish(){const g=G,{s,l,n}=g;g.ok=Math.min(g.ok,n);const pc=Math.round(g.ok/n*100),st=pc>=90?3:pc>=PASS?2:1,k=s+'.'+l,was=P.b[k],up=pc>=PASS&&!(was>=PASS),rec=was!=null&&pc>was;
 P.b[k]=Math.max(pc,was||0);delete P.at;U.h.push([GK,s,l,pc,Date.now()/6e4|0]);U.h=U.h.slice(-400);const sv=keep(),fl=ME.floors(U);
 const ms=[...new Set(g.miss)].slice(0,8),nl=l<2&&open(s,l+1);
 const scr=()=>{$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>${GAME.word} ${s+1}, רמה ${l+1}</h1></div></header><main class="in end"><div class="st" aria-label="${st} כוכבים מתוך 3">${stars(st)}</div><div class="sc">${pc}</div><h2>${pc===100?'מושלם! בלי אף טעות':pc>=90?'אלופים!':pc>=PASS?'עברתם את הרמה!':'עוד סיבוב ואתם שם'}</h2><p>${g.ok} מתוך ${n} נכונות בניסיון הראשון · ${g.got} נקודות</p>
 ${rec?`<p class="tip"><b>שיא חדש!</b> עליתם מ-${was} ל-${pc}</p>`:was!=null?`<p class="tip">השיא שלכם ברמה הזאת: ${Math.max(was,pc)}</p>`:''}${up?`<p class="tip"><b>עליתם רמה!</b> ${fl===1?'זו הרמה הראשונה שעברתם':'כבר עברתם '+fl+' רמות'}</p>`:''}${sv?'':'<p class="tip">הציון לא נשמר: הדפדפן חוסם שמירה (אולי חלון פרטי).</p>'}
 ${ms.length&&HE?`<h2>כדאי לחזור על</h2><ul class="sum" style="text-align:start">${ms.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:ms.length?`<div class="tip">כדאי לחזור על:<ul class="ms" dir="ltr">${ms.map(m=>`<li dir="auto">${esc(m)}</li>`).join('')}</ul></div>`:''}
 ${PG[s].life?`<p class="tip" style="text-align:start"><b>לחשוב ולדבר על זה:</b><br>${PG[s].life}</p>`:''}<div class="stack">${nl?`<button type="button" class="b go" data-do="start" data-v="${s}.${l+1}">לרמה ${l+2}: ${LV[l+1]}</button>`:''}<button type="button" class="b ${nl||pc>=PASS?'':'go'}" data-do="start" data-v="${s}.${l}">${pc===100?'לשחק שוב':'לשפר את הציון'}</button>${s<PG.length-1?`<button type="button" class="b ${nl||pc<PASS?'':'go'}" data-do="open" data-v="${s+1}">ל${GAME.word} הבא</button>`:''}<button type="button" class="b" data-do="mine">הגרף והציונים שלי</button></div></main>`};
 stk[2]=scr;scr();scrollTo(0,0);if(up)call('LEVEL UP!',5+l*2,'עברתם את רמה '+(l+1));else if(pc>=PASS)call(pc===100?'NO WAY!':pc>=95?'Fantastic!':pc>=90?'Extreme!':pc>=80?'Amazing!':'Sweet!',pc===100?9:pc>=90?6:3,rec?was+' ← '+pc:'');else beep(523,659);if(pc>=90||up)party()}
/* ---------- teams on one device ---------- */
let TN=['קבוצה 1','קבוצה 2'];
act.teams=()=>go(1,teams);
function teams(){G=null;$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>תחרות בין קבוצות</h1></div></header><main class="in"><form id="tf" class="stack" style="display:grid"><h2>מי מתחרה?</h2>${TN.map((n,i)=>`<input data-n="${i}" maxlength="16" value="${esc(n)}" aria-label="שם קבוצה ${i+1}">`).join('')}<div>${TN.length<4?'<button type="button" class="link" data-do="addt">עוד קבוצה</button>':''}${TN.length>2?'<button type="button" class="link" data-do="delt">פחות קבוצה</button>':''}</div>
 <h2><label for="pg">על מה משחקים?</label></h2><select id="pg"><option value="all">הכול, שאלות מעורבבות</option>${(GAME.units||[]).map(([t],i)=>`<option value="u${i}">${t}</option>`).join('')}${PG.map((g,i)=>`<option value="${i}">${GAME.word} ${i+1} · ${g.t}</option>`).join('')}</select><h2><label for="rn">כמה שאלות לכל קבוצה?</label></h2><select id="rn"><option>5</option><option>8</option><option>10</option></select><br><button class="b go">מתחילים</button></form></main>`;
 $('tf').oninput=e=>{if(e.target.dataset.n)TN[e.target.dataset.n]=e.target.value};
 $('tf').onsubmit=e=>{e.preventDefault();rules($('pg').value,+$('rn').value)}}
act.addt=()=>{TN.push('קבוצה '+(TN.length+1));teams()};act.delt=()=>{TN.pop();teams()};
function rules(pg,n){const ts=TN.map((x,i)=>({n:x.trim()||'קבוצה '+(i+1),p:0}));
 const from=(pg==='all'?PG:pg[0]==='u'?PG.slice(GAME.units[pg.slice(1)][1],GAME.units[pg.slice(1)][2]):[PG[pg]]).map(g=>pool(PG.indexOf(g),1));const pl=mix(from.flat().filter(q=>q.t==='pick'||q.t==='fill'));const need=n*ts.length,q=Array.from({length:need},(_,i)=>pl[i%pl.length]);
 G={team:ts,l:0,q,line:q.map((_,i)=>i),i:0,re:()=>rules(pg,n)};const g=G;go(2,()=>{G=g;ask()})}
function teamEnd(){const t=[...G.team].sort((a,b)=>b.p-a.p),w=t.filter(x=>x.p===t[0].p),g=G;const scr=()=>{$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>תוצאות</h1></div></header><main class="in end"><div class="st" aria-hidden="true">🏆</div><h2>${w.length>1?'תיקו! '+w.map(x=>esc(x.n)).join(' ו'):'ניצחון: '+esc(w[0].n)}</h2><ol class="ls">${t.map(x=>`<li class="${w.length===1?'win':''}"><span>${esc(x.n)}</span><b>${x.p} נק'</b></li>`).join('')}</ol><div class="stack"><button type="button" class="b go" data-do="re">משחק חוזר</button></div></main>`};act.re=g.re;stk[2]=scr;scr();scrollTo(0,0);beep(523,659,784,1047);party()}
home();
