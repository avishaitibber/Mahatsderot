'use strict';
// Shared engine of the practice games. Each game page defines GAME (texts, colours) and PG (its pages) before this file.
const COL=GAME.col,HE=!!GAME.he,L=s=>s.split(' ');document.body.classList.toggle('he',HE);document.documentElement.style.setProperty('--ink',GAME.ink);document.querySelector('meta[name=theme-color]').content=GAME.ink;
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- memory, sound, screens ---------- */
let S={p:[],mute:false};try{S={...S,...JSON.parse(localStorage.getItem(GAME.key)||'{}')}}catch(e){}
const keep=()=>{try{localStorage.setItem(GAME.key,JSON.stringify(S))}catch(e){}};
let P=null,G=null,voice=null,ac=null,timer=0;
const voices=()=>{try{const v=speechSynthesis.getVoices().filter(v=>(HE?/^(he|iw)/i:/^en/i).test(v.lang));voice=v.find(x=>/en[-_]US/i.test(x.lang))||v[0]||null}catch(e){}document.body.classList.toggle('tts',!!voice);document.querySelectorAll('.say').forEach(b=>b.hidden=!voice)};
try{voices();speechSynthesis.addEventListener('voiceschanged',voices)}catch(e){}
const say=(t,force)=>{if(!voice||!t||(S.mute&&!force))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(HE?t.replace(/ה׳/g,'השם').replace(/[״_]/g,' '):t);u.voice=voice;u.lang=voice.lang;u.rate=HE?.95:.8;speechSynthesis.speak(u)}catch(e){}};
const beep=(...f)=>{if(S.mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22)})}catch(e){}};
const party=()=>{for(let i=0;i<40;i++){const d=document.createElement('div');d.className='cf';d.style.cssText=`left:${Math.random()*100}vw;background:${[...COL,'#f0b429'][i%5]};animation-delay:${Math.random()*.7}s`;document.body.append(d);setTimeout(()=>d.remove(),3200)}};
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const muteB=()=>`<button type="button" data-do="mute" aria-pressed="${S.mute}">${S.mute?'בלי צליל':'עם צליל'}</button>`;
// screens by depth, so the phone's back button goes one screen back
const stk=[];const stop=()=>{clearTimeout(timer);$('fb').hidden=true;try{speechSynthesis.cancel()}catch(e){}};
const paint=()=>{stop();const d=(history.state&&history.state.d)||0;(stk[d]||home)();scrollTo(0,0)};
function go(d,f){const n=(history.state&&history.state.d)||0;stk[d]=f;stk.length=d+1;if(d<n)return history.go(d-n);if(d>n)history.pushState({d},'');paint()}
addEventListener('popstate',paint);history.replaceState({d:0},'');stk[0]=()=>home();
const act={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)act[b.dataset.do](b.dataset.v,b)});
act.mute=(v,b)=>{S.mute=!S.mute;keep();b.outerHTML=muteB();if(S.mute)try{speechSynthesis.cancel()}catch(e){}};
act.back=()=>history.back();act.say=v=>say(v,1);
const sum=p=>Object.values(p.st).reduce((a,b)=>a+b,0);
let rm=null;
function home(){P=G=null;const pl=[...S.p].sort((a,b)=>b.pts-a.pts);
 $('a').innerHTML=`<div class="hero"><div class="in"><div class="abc" aria-hidden="true">${GAME.logo.map((c,i)=>`<span style="background:${COL[i%COL.length]}">${c}</span>`).join('')}</div><h1>${GAME.title}</h1><p>${GAME.sub}</p></div></div>
 <main class="in">${pl.length?`<h2>מי משחק?</h2><div class="stack">${pl.map(p=>`<div class="pl"><button type="button" class="b" data-do="player" data-v="${p.id}"><span>${esc(p.n)}</span><small>${sum(p)} ★ · ${p.pts} נק'</small></button><button type="button" class="link" data-do="rm" data-v="${p.id}" aria-label="הסרת ${esc(p.n)}">${rm===p.id?'להסיר?':'הסרה'}</button></div>`).join('')}</div>`:''}
 <h2>${pl.length?'שחקן נוסף':'איך קוראים לכם?'}</h2><form id="f"><input id="nm" maxlength="20" autocomplete="off" aria-label="שם או כינוי" placeholder="שם או כינוי"><button class="b">כניסה</button></form>
 <h2>משחקים יחד</h2><button type="button" class="b go" data-do="teams">תחרות בין קבוצות</button>
 <p style="margin-top:10px;color:var(--mut)">2 עד 4 קבוצות או תלמידים על מכשיר אחד, בתורות. מתאים גם להקרנה בכיתה.</p>
 <h2>לתלמידים בבית</h2><button type="button" class="b" style="width:100%" data-do="link">שליחת הקישור למשחק</button></main><footer>השמות והניקוד נשמרים רק במכשיר הזה</footer>`;
 $('f').onsubmit=e=>{e.preventDefault();const n=$('nm').value.trim();if(!n)return $('nm').focus();let p=S.p.find(x=>x.n===n);if(!p){p={id:Date.now().toString(36),n,pts:0,st:{}};S.p.push(p);keep()}act.player(p.id)}}
act.player=id=>{rm=null;P=S.p.find(p=>p.id===id);const me=P;go(1,()=>{P=me;map()})};
act.rm=id=>{if(rm===id){S.p=S.p.filter(p=>p.id!==id);rm=null;keep()}else rm=id;home()};
const share=async(text,url)=>{try{if(navigator.share)return await navigator.share(url?{text,url}:{text})}catch(e){if(e.name==='AbortError')return}location.href='https://wa.me/?text='+encodeURIComponent(text+(url?' '+url:''))};
act.link=()=>share(GAME.share,location.href.split('#')[0]);
function map(){G=null;const nx=P.at?P.at.s:PG.findIndex((x,i)=>!P.st[i]);
 $('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">יציאה</button><h1>${esc(P.n)}</h1><span>${P.pts} נק'</span></div></header><main class="in"><h2>${P.at?'ממשיכים מהמקום שעצרתם':nx<0?'סיימתם את הכול!':'בחרו '+GAME.unit+''}</h2>${(GAME.units||[['',0,PG.length]]).map(([ut,f,t],ui)=>`${ut?`<h2 class="u">${ut}</h2>`:''}<div class="map">${PG.slice(f,t).map((g,j)=>[g,f+j]).map(([g,i])=>`<button type="button" class="${i===nx?'nx':''}" style="background:${COL[(GAME.units?ui:GAME.he?i:i/3|0)%COL.length]}" data-do="open" data-v="${i}" aria-label="${GAME.word} ${i+1}, ${esc(g.t)}, ${P.st[i]||0} כוכבים מתוך 3"><span>${GAME.word} ${i+1}</span><b>${g.k}</b><i>${stars(P.st[i]||0)}</i></button>`).join('')}</div>`).join('')}</main>`;const x=document.querySelector('.nx');if(x&&i0++===0&&x.getBoundingClientRect().bottom>innerHeight)x.scrollIntoView({block:'center'})}let i0=0;
act.open=v=>{const s=+v,me=P;if(P.at&&P.at.s===s)return start(s,P.at);go(2,()=>{P=me;intro(s)})};
const sumH=g=>`<ul class="sum">${g.sum.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function intro(s){const g=PG[s];if(HE){$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>${g.t}</h1></div></header><main class="in"><p class="tip">${g.goal}</p><h2>קוראים קודם</h2>${sumH(g)}<button type="button" class="say" data-do="say" data-v="${esc(g.sum.join(' '))}" ${voice?'':'hidden'}>🔊 להקשיב לסיכום</button>${g.voc?`<h2>מילים חשובות</h2><dl class="voc">${g.voc.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}<br><button type="button" class="b go" data-do="start" data-v="${s}">מתחילים לשחק</button><br></main>`;return}
$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1 dir="ltr" style="text-align:right">${g.t}</h1></div></header><main class="in"><h2>המילים של ${GAME.word} ${s+1}</h2>${g.mute?'':'<p class="say2" style="margin-bottom:10px">לחצו על מילה כדי לשמוע אותה.</p>'}<div class="ws">${g.w.map(([p,e,h])=>`<button type="button" class="b" ${g.mute?'disabled':`data-do="say" data-v="${esc(e.replace(/^. – /,''))}"`}><em>${p}</em><b>${e}</b>${h}</button>`).join('')}</div><p class="tip">${g.tip}</p><button type="button" class="b go" data-do="start" data-v="${s}">מתחילים לשחק</button><br></main>`;
 const t=document.querySelector('.say2');if(t&&!voice)t.remove()}
act.start=v=>start(+v);
/* ---------- one player ---------- */
function start(s,at){const q=PG[s].q();G={s,q,line:at?at.line:q.map((_,i)=>i),i:at?at.i:0,ok:at?at.ok:0,miss:at?at.miss:[],got:at?at.got:0,run:0};const g=G,me=P;go(2,()=>{P=me;G=g;ask()})}
const store=()=>{if(G&&!G.team){P.at={s:G.s,line:G.line,i:G.i,ok:G.ok,miss:G.miss,got:G.got};keep()}};
let Q=null,err=0,done=false;
function ask(){stop();if(G.i>=G.line.length)return G.team?teamEnd():finish();
 Q=G.q[G.line[G.i]];err=0;done=false;const sayB=Q.say?`<button type="button" class="say" data-do="say" data-v="${esc(Q.say)}" ${voice?'':'hidden'}>🔊 להקשיב</button>`:'';
 const top=G.team?`<div class="turn">${G.team.map((t,i)=>`<div class="${i===G.i%G.team.length?'on':''}">${esc(t.n)}<b>${t.p}</b></div>`).join('')}</div>`:'';
 $('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">יציאה</button><div class="pr" role="progressbar" aria-label="התקדמות" aria-valuemin="0" aria-valuemax="${G.line.length}" aria-valuenow="${G.i}"><div style="width:${G.i/G.line.length*100}%"></div></div>${muteB()}</div></header>
 <main class="in" id="play">${top}<h2>${esc(Q.q)}</h2>${Q.pic||Q.big||Q.mid||sayB?`<div class="show">${Q.pic?`<div class="pic">${Q.pic}</div>`:''}${Q.big?`<div class="big" dir="auto">${esc(Q.big).replace(/_+/,'<u>&nbsp;</u>')}</div>`:''}${Q.mid?`<div class="big" style="font-size:${HE?25:28}px" dir="${HE?'rtl':'ltr'}">${esc(Q.mid).replace(/_+/,'<u class="wd">&nbsp;</u>')}</div>`:''}${Q.sub?`<div>${Q.sub}</div>`:''}${sayB}</div>`:''}<div id="z"></div>${HE&&!G.team?`<details class="peek"><summary>הצצה לסיכום</summary>${sumH(PG[G.s])}</details>`:''}</main>`;
 scrollTo(0,0);T[Q.t]($('z'));if(!HE&&Q.say&&Q.t==='pick'&&Q.pic)say(Q.say)}
const good=['נכון!','מעולה!','יפה מאוד!','בדיוק!','כל הכבוד!'];
function end(ok,txt){if(done)return;done=true;$('z').querySelectorAll('button').forEach(b=>b.disabled=true);
 const first=ok&&!err;let pts=0;const id=G.line[G.i];
 if(G.team){if(ok){pts=10;G.team[G.i%G.team.length].p+=10}}
 else{const again=G.line.indexOf(id)<G.i;if(!again){if(first){if(Q.t!=='think')G.ok++;G.run++}else{G.run=0;if(Q.t!=='match'&&Q.t!=='mem')G.line.push(id);if(Q.rev||Q.fin)G.miss.push(Q.rev||Q.fin)}}pts=first?10:ok?5:0;P.pts+=pts;G.got+=pts}
 G.i++;store();
 const u=((Q.big||'')+(Q.mid||'')).includes('_')&&document.querySelector('.show u');if(u)u.textContent=Q.a;
 if(HE)ok?beep(660,880):beep(220,180);else if(ok){beep(660,880);say(Q.sayAfter||(Q.t==='pick'&&!Q.pic&&/^[A-Z]$/.test(Q.say||'')?'':Q.say))}else{beep(220,180);say(Q.sayAfter||Q.say)}
 const run=!G.team&&ok&&G.run>=3&&G.run%3===0;
 $('fb').className=ok?'':'bad';$('fb').innerHTML=`<div class="in"><p><b>${ok?(Q.t==='think'?'תשובה אפשרית:':run?G.run+' ברצף!':good[Math.random()*good.length|0])+(pts?' +'+pts:''):'לא נורא, התשובה:'}</b><span dir="auto">${esc(txt||(ok&&Q.quiet?'':Q.t==='match'||Q.t==='mem'?'':Q.fin)||'')}</span></p><button type="button" class="b go" style="width:auto" data-do="next">המשך</button></div>`;$('fb').hidden=false;
 const ms=1500+(HE&&!Q.quiet&&Q.fin?Q.fin.length*50:0);if(ok&&Q.t!=='name'&&Q.t!=='think')timer=setTimeout(act.next,ms);else $('fb').querySelector('button').focus()}
act.next=()=>{clearTimeout(timer);if(G&&done)ask()};
const bad=el=>{err++;beep(220);if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')}};
const lives=()=>G.team?1:Q.t==='pick'?Math.min(2,Q.opts.length-1):2;
const btn=(x,c='b',i='')=>`<button type="button" class="${c}" data-i="${i}" dir="auto">${esc(x)}</button>`;
const T={
 pick(z){const o=mix(Q.opts),lg=o.some(x=>x.length>9);z.innerHTML=`<div class="op ${lg||HE&&o.length===3?'long':o.length===3?(o.some(x=>x.length>3)?'long':'n3'):''}">${o.map((x,i)=>btn(x,'b',i)).join('')}</div>`;
  z.onclick=e=>{const b=e.target.closest('.b');if(!b||done||b.disabled)return;if(o[b.dataset.i]===Q.a){b.classList.add('ok');return end(true)}
   b.classList.add('no');b.disabled=true;bad(b);if(err>=lives()){z.querySelectorAll('.b').forEach((x,i)=>o[i]===Q.a&&x.classList.add('ok'));end(false)}}},
 match(z){const l=mix(Q.pairs.map((_,i)=>i)),r=mix(l);z.innerHTML=`<div class="two">${l.map((a,i)=>btn(Q.pairs[a][0],'b','l'+a)+btn(Q.pairs[r[i]][1],'b','r'+r[i])).join('')}</div>`;let on=null,left=l.length;
  z.onclick=e=>{const b=e.target.closest('.b');if(!b||done||b.disabled)return;const c=b.dataset.i;if(!on||on.dataset.i[0]===c[0]){on&&on.classList.remove('on');on=on===b?null:b;on&&on.classList.add('on');if(on&&c[0]==='l'&&/^[a-z]+$/i.test(b.textContent)&&Q.fin)say(b.textContent);return}
   if(on.dataset.i.slice(1)===c.slice(1)){for(const x of [on,b]){x.classList.remove('on');x.classList.add('ok');x.disabled=true}on=null;beep(660);if(!--left){if(err<2)err=0;end(true)}}else{const o=on;on=null;o.classList.remove('on');bad(b);b.classList.add('no');setTimeout(()=>b.classList.remove('no'),450)}}},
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
function finish(){const th=G.q.filter(q=>q.t==='think').length,n=G.q.length-th;G.ok=Math.min(G.ok,n);const r=G.ok/n,st=r>=.9?3:r>=.65?2:1,s=G.s,g=G,nw=st>(P.st[s]||0);if(nw)P.st[s]=st;delete P.at;keep();
 const ms=[...new Set(g.miss)].slice(0,8);const scr=()=>{$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">לרשימה</button><h1>${GAME.word} ${s+1}</h1></div></header><main class="in end"><div class="st" aria-label="${st} כוכבים מתוך 3">${stars(st)}</div><h2>${['סיימתם!','עבודה טובה!','אלופים!'][st-1]}</h2><p>${g.ok} מתוך ${n} נכונות בניסיון הראשון</p><p>${g.got} נקודות</p>${ms.length&&HE?`<h2>כדאי לחזור על</h2><ul class="sum" style="text-align:start">${ms.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:ms.length?`<p class="tip">כדאי לחזור על: <bdi dir="ltr">${ms.map(m=>`<bdi>${esc(m)}</bdi>`).join(', ')}</bdi></p>`:''}
 ${PG[s].life?`<p class="tip" style="text-align:start"><b>לחשוב ולדבר על זה:</b><br>${PG[s].life}</p>`:''}<div class="stack">${s<PG.length-1?`<button type="button" class="b go" data-do="open" data-v="${s+1}">ל${GAME.word} הבא</button>`:''}<button type="button" class="b" data-do="open" data-v="${s}">לשחק שוב</button><button type="button" class="b" data-do="send">שליחת התוצאה למורה</button></div></main>`};
 act.send=()=>share(`${GAME.title} – ${P.n}\n${GAME.word} ${s+1}: ${PG[s].t}\n${g.ok} מתוך ${n} נכונות בניסיון הראשון, ${st} כוכבים`);stk[2]=scr;scr();scrollTo(0,0);beep(523,659,784,1047);if(st>1)party()}
/* ---------- teams on one device ---------- */
let TN=['קבוצה 1','קבוצה 2'];
act.teams=()=>go(1,teams);
function teams(){G=null;$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>תחרות בין קבוצות</h1></div></header><main class="in"><form id="tf" class="stack" style="display:grid"><h2>מי מתחרה?</h2>${TN.map((n,i)=>`<input data-n="${i}" maxlength="16" value="${esc(n)}" aria-label="שם קבוצה ${i+1}">`).join('')}<div>${TN.length<4?'<button type="button" class="link" data-do="addt">עוד קבוצה</button>':''}${TN.length>2?'<button type="button" class="link" data-do="delt">פחות קבוצה</button>':''}</div>
 <h2><label for="pg">על מה משחקים?</label></h2><select id="pg"><option value="all">הכול, שאלות מעורבבות</option>${(GAME.units||[]).map(([t],i)=>`<option value="u${i}">${t}</option>`).join('')}${PG.map((g,i)=>`<option value="${i}">${GAME.word} ${i+1} · ${g.t}</option>`).join('')}</select><h2><label for="rn">כמה שאלות לכל קבוצה?</label></h2><select id="rn"><option>5</option><option>8</option><option>10</option></select><br><button class="b go">מתחילים</button></form></main>`;
 $('tf').oninput=e=>{if(e.target.dataset.n)TN[e.target.dataset.n]=e.target.value};
 $('tf').onsubmit=e=>{e.preventDefault();rules($('pg').value,+$('rn').value)}}
act.addt=()=>{TN.push('קבוצה '+(TN.length+1));teams()};act.delt=()=>{TN.pop();teams()};
function rules(pg,n){const ts=TN.map((x,i)=>({n:x.trim()||'קבוצה '+(i+1),p:0}));
 const from=(pg==='all'?PG:pg[0]==='u'?PG.slice(GAME.units[pg.slice(1)][1],GAME.units[pg.slice(1)][2]):[PG[pg]]).map(g=>g.q());const pool=mix(from.flat().filter(q=>q.t==='pick'||q.t==='fill'));const need=n*ts.length,q=Array.from({length:need},(_,i)=>pool[i%pool.length]);
 G={team:ts,q,line:q.map((_,i)=>i),i:0,re:()=>rules(pg,n)};const g=G;go(2,()=>{G=g;ask()})}
function teamEnd(){const t=[...G.team].sort((a,b)=>b.p-a.p),w=t.filter(x=>x.p===t[0].p),g=G;const scr=()=>{$('a').innerHTML=`<header><div class="in"><button type="button" data-do="back">חזרה</button><h1>תוצאות</h1></div></header><main class="in end"><div class="st" aria-hidden="true">🏆</div><h2>${w.length>1?'תיקו! '+w.map(x=>esc(x.n)).join(' ו'):'ניצחון: '+esc(w[0].n)}</h2><ol class="ls">${t.map(x=>`<li class="${w.length===1?'win':''}"><span>${esc(x.n)}</span><b>${x.p} נק'</b></li>`).join('')}</ol><div class="stack"><button type="button" class="b go" data-do="re">משחק חוזר</button></div></main>`};act.re=g.re;stk[2]=scr;scr();scrollTo(0,0);beep(523,659,784,1047);party()}
home();
