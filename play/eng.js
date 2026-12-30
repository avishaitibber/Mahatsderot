'use strict';
// Builds the pages of an English booklet from BK: words, circle, gaps, order, odd one out, reading, sentences.
const PG=BK.map((g,pi)=>{const W=g.w,n=W.length,uni=(a,all,k)=>{const r=[a];for(const x of all)if(r.length<k&&!r.includes(x))r.push(x);return r},rot=(a,i)=>[...a.slice(i+1),...a.slice(0,i)];
 const eh=i=>({t:'pick',q:'מה הפירוש?',mid:W[i][1],a:W[i][2],opts:uni(W[i][2],rot(W,i).map(w=>w[2]),4),say:W[i][1],fin:W[i][1]+' = '+W[i][2]}),
  he=i=>({t:'pick',q:'איך אומרים באנגלית?',mid:W[i][2],a:W[i][1],opts:uni(W[i][1],rot(W,i).filter(w=>w[2]!==W[i][2]).map(w=>w[1]),4),sayAfter:W[i][1],fin:W[i][1]+' = '+W[i][2]}),
  mt=ix=>({t:'match',q:'התאימו כל מילה לפירוש',pairs:ix.filter((i,j)=>ix.findIndex(x=>W[x][2]===W[i][2])===j).map(i=>[W[i][1],W[i][2]]),fin:'מילים'});
 const gap=(q,s,h,a,o)=>{const full=s.replace('__',a);return{t:'pick',q,mid:s,sub:h||'',a,opts:[a,...o],sayAfter:/[א-ת👍👎]/u.test(full)?'':full,fin:full.trim()}};
 const circ=g.c.map(([s,a,b])=>gap('איזו מילה נכונה?',s,'',a,[b])),gaps=g.g.map(([s,h,a,...o])=>gap('מה משלים את המשפט?',s,h,a,o)),
  odd=g.x.map(([a,...o])=>({t:'pick',q:'מה לא שייך לקבוצה?',a,opts:[a,...o],fin:a})),
  tf=(g.tf||[]).map(([s,ok])=>({t:'pick',q:'נכון או לא נכון לפי הקטע?',txt:g.rd,mid:s,a:ok?'True':'False',opts:['True','False'],fin:s+' '+(ok?'True':'False')})),
  gr=(g.m||[]).map(([k,s,a,...o])=>{if(k==='g'){const m=/^\((.*?)\) (.*)$/.exec(s);return gap('מה משלים את המשפט?',m?m[2]:s,m?m[1]:'',a,o)}
   return{t:'pick',q:k==='r'?'ענו לפי הקטע':k==='b'?'לאיזו קבוצה זה שייך?':s[0]==='—'?'מה הייתה השאלה?':'מה התשובה המתאימה?',txt:k==='r'?g.rd:'',mid:s,a,opts:[a,...o],fin:s+' '+a}});
 const cut=v=>{let t=[];for(const w of v.split(' '))/^[–;]$/.test(w)&&t.length?t[t.length-1]+=' '+w:t.push(w);for(let i=t.length-2;t.length>7&&i>=0;i-=2)t.splice(i,2,t[i]+' '+t[i+1]);if(t.length>7)return cut2(t);return t},cut2=t=>{for(let i=t.length-2;t.length>7&&i>=0;i-=2)t.splice(i,2,t[i]+' '+t[i+1]);return t};
 const ord=(q,mid,t,sub)=>({t:'fill',wide:1,q,mid,sub:sub||'',seq:t.map(()=>null),a:t,tiles:t,sayAfter:t.join(' '),fin:t.join(' ')});
 const seq=g.o.map(t=>ord('סדרו את המשפט','',t)),st=g.s.map(([k,p,v])=>ord(k==='t'?'תרגמו: בנו את המשפט באנגלית':k==='f'?'יש כאן טעות. בנו את המשפט הנכון':'בנו את השאלה שמתאימה לתשובה',p,cut(v)));
 const A=[...Array(n).keys()];
 return{k:g.k,t:g.t,w:W,tip:g.tip||'',lv:1,q:l=>l===0?[...A.slice(0,6).map(eh),mt(A.slice(0,5)),...A.slice(6).map(eh),mt(A.slice(-5)),...circ.slice(0,3),...A.filter(i=>i%3===pi%3).map(he)]
  :l===1?[...A.filter(i=>i%2===pi%2).slice(0,g.m?2:4).map(he),...circ,...gaps,...odd,...gr,...tf,...seq.slice(0,2)]
  :[...A.map(he),...gaps,...circ,...gr.filter(x=>!x.txt),...seq,...st,...st]}});
