'use strict';
// ---------- data ----------
const ITEMS=[];UNITS.forEach((u,ui)=>u.items.forEach((it,i)=>ITEMS.push({id:u.k+'_'+i,u:ui,lvl:u.lvl,en:it[0],ar:it[1],ex:it[2],exAr:it[3]})));
const BY={};ITEMS.forEach(x=>BY[x.id]=x);
const UORDER=['hello','daily','files','email','interview','press','color','materials','quality'];
const POOL=[...ITEMS].sort((a,b)=>UORDER.indexOf(UNITS[a.u].k)-UORDER.indexOf(UNITS[b.u].k)||a.id.localeCompare(b.id,undefined,{numeric:true}));
const INT=[0,1,2,4,8,16,32];
const BANDS=['','مبتدئ','متوسط','متقدم'];
const KEY='eng_v1';
// ---------- state ----------
let S;
function fresh(){return{placed:false,band:0,unlocked:1,xp:0,streak:0,best:0,last:-1,days:{},items:{},lessons:0}}
function load(){try{S=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){S=fresh()}}
function save(){localStorage.setItem(KEY,JSON.stringify(S))}
function today(){const off=+(localStorage.getItem('dbg_off')||0);return Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5)+off}
function curStreak(){return S.last>=today()-1?S.streak:0}
function level(){return Math.floor(Math.sqrt(S.xp/40))+1}
function addXP(n){S.xp+=n;const d=S.days[today()]||(S.days[today()]={xp:0,n:0});d.xp+=n}
const N=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// ---------- audio ----------
const au=new Audio();
function play(f){try{au.pause();au.src='a/'+f+'.mp3';au.currentTime=0;const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function spk(f,sm){return `<button class="spk ${sm?'sm':''}" data-play="${f}" aria-label="استمع">🔊</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b){play(b.dataset.play)}});
// ---------- helpers ----------
function norm(s){return s.toLowerCase().replace(/[’‘]/g,"'").replace(/\.\.\./g,'').replace(/[^a-z0-9' -]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim()}
function lev(a,b){const m=a.length,n=b.length;const d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);for(let j=0;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function distract(it,n=3){const same=shuffle(ITEMS.filter(x=>x.id!==it.id&&x.ar!==it.ar&&x.u===it.u)),oth=shuffle(ITEMS.filter(x=>x.id!==it.id&&x.ar!==it.ar&&x.u!==it.u));return [...same,...oth].slice(0,n)}
function nav(tab){return `<nav>${[['home','🏠','الرئيسية'],['progress','📈','التقدم'],['words','📚','الكلمات'],['more','⚙️','المزيد']].map(([k,i,t])=>`<button class="${tab===k?'on':''}" data-go="${k}"><span>${i}</span>${t}</button>`).join('')}</nav>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
function go(v){({home,progress,words,more,placement:()=>startPlacement()})[v]();window.scrollTo(0,0)}
// ---------- SRS ----------
function dueItems(){const t=today();return ITEMS.filter(x=>{const s=S.items[x.id];return s&&s.b>0&&s.d<=t}).sort((a,b)=>S.items[a.id].d-S.items[b.id].d)}
function newPool(){let p=POOL.filter(x=>!S.items[x.id]&&x.lvl<=S.unlocked);if(!p.length&&S.unlocked<3){S.unlocked++;save();return newPool()}return p}
function applyResult(id,ok){const s=S.items[id]||(S.items[id]={b:0,d:0,c:0,w:0});if(ok){s.b=Math.min(s.b+1,6);s.c++}else{s.b=1;s.w++}s.d=today()+INT[s.b]}
function strength(id){const s=S.items[id];if(!s||s.c===0)return 0;return s.b>=5?2:1}
// ---------- home ----------
function home(){
  const t=today(),d=S.days[t],due=dueItems().length,done=d&&d.n>0;
  const st=curStreak();
  const wk=[];for(let i=6;i>=0;i--){const dd=S.days[t-i];wk.push(`<div class="dot"><i class="${dd&&dd.n?'on':''}"></i>${['ح','ن','ث','ر','خ','ج','س'][new Date((t-i)*864e5).getUTCDay()]}</div>`)}
  const lv=level(),lo=(lv-1)**2*40,hi=lv**2*40,learned=ITEMS.filter(x=>strength(x.id)>0).length;
  app.innerHTML=`<div class="page">
  <h1>أهلاً يا محمد 👋</h1>
  <div class="row"><div class="stat"><b class="flame">${st>0?'🔥':'⚪'}</b><b>${N(st)}</b><span>يوم متتالي</span></div>
  <div class="stat"><b>${N(lv)}</b><span>مستواك في التطبيق</span></div>
  <div class="stat"><b>${N(learned)}</b><span>كلمة اتعلمتها</span></div></div>
  <div class="card" style="margin-top:12px"><div class="row sp muted"><span>${N(S.xp)} نقطة</span><span>فاضل ${N(hi-S.xp)} نقطة للمستوى ${N(lv+1)}</span></div><div class="bar"><i style="width:${(S.xp-lo)/(hi-lo)*100}%"></i></div></div>
  <div class="card"><div class="dots">${wk.join('')}</div></div>
  <button class="btn" id="lesson">${done?'درس إضافي':'ابدأ درس النهاردة'} (من ١٠ لـ ١٥ دقيقة)</button>
  <div style="height:12px"></div>
  <button class="btn sec" id="rev" ${due?'':'disabled'}>مراجعة سريعة${due?`<span class="badge">${N(due)}</span>`:' (مفيش حاجة مستحقة)'}</button>
  ${done?`<p class="muted" style="text-align:center">خلصت درس النهاردة ✅ ستريكك محفوظ.</p>`:(st>0?`<p class="muted" style="text-align:center">خلص درس النهاردة عشان الستريك ميضيعش.</p>`:'')}
  <div id="offl" class="muted" style="text-align:center;margin-top:10px"></div>
  </div>${nav('home')}`;
  $('#lesson').onclick=()=>startLesson(false);$('#rev').onclick=()=>startLesson(true);
  offlineStatus();
}
function offlineStatus(){const e=$('#offl');if(!e)return;if(localStorage.getItem('eng_off')==='1')e.textContent='✔ التطبيق شغال بدون نت';else if(!('serviceWorker' in navigator))e.textContent='';else e.textContent='جاري تحميل الصوت للعمل بدون نت…'}
// ---------- placement ----------
let P;
function startPlacement(){P={i:0,r:[]};placeQ()}
function placeQ(){
  const q=PLACEMENT[P.i];
  const o=q.o.map((x,i)=>[x,i]);const so=shuffle(o);
  const aud=q.t==='listen'?`<div style="text-align:center;margin:20px 0">${spk('p'+P.i)}</div>`:'';
  const prompt=q.t==='listen'?'اسمع الجملة واختار معناها':q.t==='gap'?'كمّل الجملة':'اختار المعنى الصح';
  const isEn=q.t==='gap';
  app.innerHTML=`<div class="top"><div class="bar" style="flex:1"><i style="width:${P.i/PLACEMENT.length*100}%"></i></div></div>
  <div class="q"><div class="muted">اختبار تحديد المستوى سؤال ${N(P.i+1)} من ${N(PLACEMENT.length)}</div><div class="prompt">${prompt}</div>
  ${q.t==='mc'||q.t==='gap'?`<div class="big en" style="font-size:${q.t==='gap'?24:34}px;display:block">${esc(q.q)}</div>`:''}${aud}
  ${so.map(([x,i])=>`<button class="opt ${isEn?'en':''}" ${isEn||/^[A-Za-z]/.test(x)?'dir="ltr"':''} data-i="${i}">${esc(x)}</button>`).join('')}
  <button class="opt" data-i="-1" style="color:var(--m);text-align:center;box-shadow:none">مش عارف</button></div>`;
  if(q.t==='mc'){} 
  if(q.t==='listen'){const pi=P.i;setTimeout(()=>{if(P.i===pi)play('p'+pi)},300)}
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{P.r.push(+b.dataset.i===q.a);P.i++;P.i<PLACEMENT.length?placeQ():placeDone()});
}
function placeDone(){
  const sc={1:0,2:0,3:0};PLACEMENT.forEach((q,i)=>{if(P.r[i])sc[q.b]++});
  let band=1;if(sc[1]>=4){band=2;if(sc[2]>=4){band=3}}
  // if band1 passed but band 2 weak -> 2 only when band1 strong; allow 3 only if 2 strong
  S.placed=true;S.band=band;S.unlocked=band;
  const t=today();
  ITEMS.filter(x=>x.lvl<band&&!S.items[x.id]).forEach(x=>{S.items[x.id]={b:2,d:t+1+(Math.random()*13|0),c:0,w:0}});
  save();
  app.innerHTML=`<div class="page hero"><div style="font-size:60px">🎯</div><h1>مستواك: ${BANDS[band]}</h1>
  <div class="card" style="text-align:right">الأساسيات: ${N(sc[1])} من ٥<br>الشغل اليومي: ${N(sc[2])} من ٥<br>المتقدم: ${N(sc[3])} من ٥</div>
  <p>هنبدأ من المكان المناسب ليك، والمستوى بيتظبط مع الوقت حسب أدائك.</p>
  <button class="btn" id="ok">يلا نبدأ</button></div>`;
  $('#ok').onclick=home;
}
// ---------- lesson ----------
let L;
function startLesson(reviewOnly){
  const due=dueItems().slice(0,reviewOnly?12:8);
  let nw=[];if(!reviewOnly){nw=newPool().slice(0,due.length>=8?3:4)}
  if(reviewOnly&&!due.length)return home();
  const q=[];
  nw.forEach(it=>{q.push({t:'intro',it});q.push({t:'mc',it,dir:'en2ar',g:1})});
  shuffle(due).forEach(it=>{const b=S.items[it.id].b;const typeable=it.en.split(' ').length<=3;
    if(b<=1)q.push(Math.random()<.5?{t:'mc',it,dir:'listen',g:1}:{t:'mc',it,dir:'en2ar',g:1});
    else if(b<=3)q.push(typeable?{t:'type',it,mode:'ar2en',g:1}:{t:'mc',it,dir:'ar2en',g:1});
    else q.push(typeable?{t:'type',it,mode:'dict',g:1}:{t:'build',it,g:1})});
  if(!reviewOnly){nw.forEach(it=>{if(it.en.split(' ').length<=3)q.push({t:'type',it,mode:'ar2en',g:1});else q.push({t:'mc',it,dir:'ar2en',g:1})})}
  const pool=shuffle([...nw,...due]);
  pool.slice(0,reviewOnly?2:2).forEach(it=>q.push({t:'build',it}));
  pool.slice(2,4).forEach(it=>q.push({t:'lsent',it}));
  pool.slice(0,reviewOnly?1:2).forEach(it=>q.push({t:'speak',it}));
  if(!q.length)return home();
  L={q,i:0,res:{},xp:0,review:reviewOnly,retry:[],right:0,total:0,newIds:nw.map(x=>x.id)};
  step();
}
function step(){
  if(L.i>=L.q.length){if(L.retry.length){L.q.push(...L.retry);L.retry=[]}else return lessonDone()}
  const ex=L.q[L.i];
  app.innerHTML=`<div class="top"><button class="x" id="quit">✕</button><div class="bar" style="flex:1"><i style="width:${L.i/L.q.length*100}%"></i></div></div><div class="q" id="q"></div><div id="fbh"></div>`;
  $('#quit').onclick=()=>{if(confirm('تخرج من الدرس؟ التقدم في الدرس ده مش هيتحفظ.'))home()};
  R[ex.t](ex,$('#q'));
}
function finish(ex,ok,correctHtml,opts={}){
  // record
  if(ex.g&&!ex.retry){const r=L.res[ex.it.id]||(L.res[ex.it.id]={ok:true});if(!ok)r.ok=false}
  if(ok){L.right++;L.xp+=ex.retry?5:10}
  L.total++;
  if(!ok&&!ex.retry&&!opts.noRetry)L.retry.push({...ex,retry:true});
  const fb=$('#fbh');
  fb.innerHTML=`<div class="fb ${ok?'ok':'bad'}"><p>${ok?'<b class="ok">✔ تمام!</b>':'<b class="bad">✘ مش دقيقة</b>'} ${correctHtml||''}</p><button class="btn ${ok?'':'red'}" id="nx">استمر</button></div>`;
  $('#nx').onclick=()=>{L.i++;step()};
  $('#nx').focus();
}
function mcRender(box,prompt,promptHtml,opts,correctIdx,ex,rev){
  box.innerHTML=`<div class="prompt">${prompt}</div>${promptHtml}${opts.map((o,i)=>`<button class="opt ${o.en?'en':''}" ${o.en?'dir="ltr"':''} data-i="${i}">${esc(o.t)}</button>`).join('')}`;
  box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(box.dataset.done)return;box.dataset.done=1;const i=+b.dataset.i,ok=i===correctIdx;
    b.classList.add(ok?'ok':'bad');if(!ok)box.querySelectorAll('.opt')[correctIdx].classList.add('ok');
    play(ex.it.id);
    finish(ex,ok,ok?'':`الإجابة: <span class="en">${esc(rev)}</span>`);
  });
}
const R={
  intro(ex,box){const it=ex.it;
    box.innerHTML=`<div class="muted">كلمة جديدة</div><div class="hero" style="padding:10px"><div class="big en" style="display:block;text-align:center">${esc(it.en)}</div>${spk(it.id)}
    <div class="big" style="font-size:26px">${esc(it.ar)}</div></div>
    <div class="card"><div class="row sp"><div class="en" style="font-size:19px">${esc(it.ex)}</div>${spk(it.id+'s',1)}</div><div class="muted" style="margin-top:6px">${esc(it.exAr)}</div></div>
    <button class="btn" id="go">فهمت</button>`;
    play(it.id);$('#go').onclick=()=>{L.i++;step()}},
  mc(ex,box){const it=ex.it,d=distract(it);
    if(ex.dir==='en2ar'){const o=shuffle([{t:it.ar,c:1},...d.map(x=>({t:x.ar}))]);
      mcRender(box,'إيه معنى الكلمة دي؟',`<div class="big en" style="display:block">${esc(it.en)}</div><div>${spk(it.id)}</div><br>`,o,o.findIndex(x=>x.c),ex,it.ar);}
    else if(ex.dir==='listen'){const o=shuffle([{t:it.ar,c:1},...d.map(x=>({t:x.ar}))]);
      mcRender(box,'اسمع واختار المعنى',`<div style="text-align:center;margin:14px 0">${spk(it.id)}</div>`,o,o.findIndex(x=>x.c),ex,it.ar);setTimeout(()=>play(it.id),250)}
    else{const o=shuffle([{t:it.en,en:1,c:1},...d.map(x=>({t:x.en,en:1}))]);
      mcRender(box,'إزاي تقول بالإنجليزي؟',`<div class="big" style="font-size:26px">${esc(it.ar)}</div>`,o,o.findIndex(x=>x.c),ex,it.en)}},
  type(ex,box){const it=ex.it,dict=ex.mode==='dict';
    box.innerHTML=`<div class="prompt">${dict?'اسمع واكتب اللي سمعته':'اكتب بالإنجليزي'}</div>
    ${dict?`<div style="text-align:center;margin:10px 0">${spk(it.id)}</div>`:`<div class="big" style="font-size:26px">${esc(it.ar)}</div>`}
    <input class="t" id="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><br><br><button class="btn" id="chk">تحقق</button>
    <button class="btn sec" id="skip" style="margin-top:10px">مش عارف</button>`;
    if(dict)setTimeout(()=>play(it.id),250);
    const check=giveUp=>{if(box.dataset.done)return;box.dataset.done=1;const a=norm($('#inp').value),c=norm(it.en);let ok=!giveUp&&a===c,near=false;
      if(!giveUp&&!ok&&a&&c.length>5&&lev(a,c)<=1){ok=true;near=true}
      play(it.id);finish(ex,ok,(near?'قريب جدًا، الصح: ':'الصح: ')+`<span class="en">${esc(it.en)}</span>`)};
    $('#chk').onclick=()=>check(false);$('#skip').onclick=()=>check(true);
    $('#inp').addEventListener('keydown',e=>{if(e.key==='Enter')check(false)});$('#inp').focus()},
  build(ex,box){const it=ex.it,toks=it.ex.split(' '),bank=shuffle([...toks.map((w,i)=>({w,i}))]);
    const extra=shuffle(ITEMS.filter(x=>x.id!==it.id)).slice(0,1).map(x=>x.ex.split(' ')[1]||'the').map((w,i)=>({w,i:100+i}));
    const all=shuffle([...bank,...extra]);const ans=[];
    const draw=()=>{box.querySelector('.ans').innerHTML=ans.map((a,k)=>`<button class="chip" data-r="${k}">${esc(a.w)}</button>`).join('');
      box.querySelector('#bank').innerHTML=all.map((a,k)=>`<button class="chip ${ans.includes(a)?'used':''}" data-a="${k}">${esc(a.w)}</button>`).join('');
      box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(box.dataset.done)return;ans.splice(+b.dataset.r,1);draw()});
      box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(box.dataset.done)return;const a=all[+b.dataset.a];if(!ans.includes(a)){ans.push(a);draw()}});
      $('#chk').disabled=!ans.length};
    box.innerHTML=`<div class="prompt">رتّب الجملة بالإنجليزي</div><div class="card" style="font-size:20px">${esc(it.exAr)}</div><div class="ans"></div><div class="chips" id="bank"></div><button class="btn" id="chk">تحقق</button>`;
    $('#chk').onclick=()=>{if(box.dataset.done)return;box.dataset.done=1;const n=s=>norm(s).split(' ').join(' ');const ok=n(ans.map(a=>a.w).join(' '))===n(it.ex);play(it.id+'s');finish(ex,ok,`<span class="en">${esc(it.ex)}</span>`)};
    draw()},
  lsent(ex,box){const it=ex.it,d=shuffle(ITEMS.filter(x=>x.id!==it.id&&x.exAr!==it.exAr)).slice(0,3);
    const o=shuffle([{t:it.exAr,c:1},...d.map(x=>({t:x.exAr}))]);
    mcRender(box,'اسمع الجملة واختار معناها',`<div style="text-align:center;margin:14px 0">${spk(it.id+'s')}</div>`,o,o.findIndex(x=>x.c),{...ex,it},it.exAr);
    setTimeout(()=>play(it.id+'s'),250)},
  speak(ex,box){const it=ex.it,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    box.innerHTML=`<div class="prompt">قول الجملة دي بصوت عالي</div><div class="card"><div class="en" style="font-size:22px;display:block">${esc(it.ex)}</div><div class="muted">${esc(it.exAr)}</div></div>
    <div style="text-align:center">${spk(it.id+'s')} <span class="muted">اسمعها الأول</span></div>
    <button class="mic" id="mic">🎤</button><div id="sres" class="muted" style="text-align:center;min-height:24px">${SR?'دوس وقول الجملة':'دوس، سجّل نفسك، وقارن بالصوت الأصلي'}</div>
    <div id="sact"></div><button class="btn sec" id="skp" style="margin-top:10px">تخطي</button>`;
    $('#skp').onclick=()=>{L.i++;step()};
    const grade=ok=>{if(box.dataset.done)return;box.dataset.done=1;finish({...ex,g:0},ok,`<span class="en">${esc(it.ex)}</span>`,{noRetry:1})};
    const selfRate=()=>{$('#sact').innerHTML=`<div class="row" style="margin-top:12px"><button class="btn" id="y">نطقتها كويس</button><button class="btn sec" id="n">محتاج أعيد</button></div>`;$('#y').onclick=()=>grade(true);$('#n').onclick=()=>{L.q.push({...ex,retry:true});grade(false)}};
    if(SR){let rec;$('#mic').onclick=()=>{try{rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=3;
        $('#mic').classList.add('rec');$('#sres').textContent='بسمعك…';
        rec.onresult=ev=>{const heard=norm(ev.results[0][0].transcript),want=norm(it.ex).split(' ');const hs=heard.split(' ');const hit=want.filter(w=>hs.includes(w)).length/want.length;
          $('#sres').innerHTML=`سمعتك بتقول: <span class="en">${esc(heard)}</span> (${Math.round(hit*100)}%)`;$('#mic').classList.remove('rec');
          if(hit>=.75)grade(true);else selfRate()};
        rec.onerror=()=>{$('#mic').classList.remove('rec');$('#sres').textContent='ماقدرتش أسمع. قيّم نفسك:';selfRate()};
        rec.onend=()=>$('#mic').classList.remove('rec');rec.start()}catch(e){selfRate()}}}
    else{let mr,chunks=[],stream;$('#mic').onclick=async()=>{
        if(mr&&mr.state==='recording'){mr.stop();return}
        try{stream=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(stream);chunks=[];
          mr.ondataavailable=e=>chunks.push(e.data);
          mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());$('#mic').classList.remove('rec');const url=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType}));
            $('#sres').innerHTML=`<div class="row" style="justify-content:center"><button class="btn sec" style="width:auto;padding:10px 16px" id="pm">▶ صوتك</button><button class="btn sec" style="width:auto;padding:10px 16px" data-play="${it.id}s">▶ الأصلي</button></div>`;
            $('#pm').onclick=()=>{const a=new Audio(url);a.play()};selfRate()};
          mr.start();$('#mic').classList.add('rec');$('#sres').textContent='بسجّل… دوس تاني لما تخلص';
        }catch(e){$('#sres').textContent='المايك مش متاح. قول الجملة بصوت عالي وقيّم نفسك:';selfRate()}}}
  }
};
function lessonDone(){
  const t=today();
  Object.entries(L.res).forEach(([id,r])=>applyResult(id,r.ok));
  const bonus=20;addXP(L.xp+bonus);const d=S.days[t];d.n=(d.n||0)+1;S.lessons++;
  if(S.last!==t){S.streak=S.last===t-1?S.streak+1:1;S.last=t;S.best=Math.max(S.best,S.streak)}
  // promote band when pool emptied
  const acc=L.total?Math.round(L.right/L.total*100):0;
  save();
  app.innerHTML=`<div class="page hero"><div style="font-size:70px">🔥</div><div class="big">${N(S.streak)} يوم متتالي</div><h1>خلصت الدرس!</h1>
  <div class="row"><div class="stat"><b>${N(L.xp+bonus)}</b><span>نقطة</span></div><div class="stat"><b>${N(acc)}٪</b><span>إجابات صح</span></div><div class="stat"><b>${N(L.newIds.length)}</b><span>كلمة جديدة</span></div></div><br>
  ${L.newIds.length?`<div class="card" style="text-align:right"><b>كلمات النهاردة:</b><br>${L.newIds.map(id=>`<span class="en">${esc(BY[id].en)}</span> = ${esc(BY[id].ar)}`).join('<br>')}</div>`:''}
  <p class="muted">الكلمات هترجعلك في المراجعة في الوقت اللي قبل ما تنساها.</p><button class="btn" id="h">تمام</button></div>`;
  $('#h').onclick=home;
}
// ---------- progress ----------
function progress(){
  const t=today(),lv=level();let bars='';
  UNITS.forEach((u,ui)=>{const its=ITEMS.filter(x=>x.u===ui),l=its.filter(x=>strength(x.id)===1).length,m=its.filter(x=>strength(x.id)===2).length;
    bars+=`<div style="margin:10px 0"><div class="row sp"><span>${u.e} ${u.t}</span><span class="muted">${N(l+m)} من ${N(its.length)}</span></div><div class="bar seg"><i style="width:${m/its.length*100}%;background:var(--g)"></i><i style="width:${l/its.length*100}%;background:var(--o)"></i></div></div>`});
  const days=[];for(let i=13;i>=0;i--){days.push(S.days[t-i]?S.days[t-i].xp:0)}const mx=Math.max(1,...days);
  const learned=ITEMS.filter(x=>strength(x.id)>0).length,mast=ITEMS.filter(x=>strength(x.id)===2).length;
  app.innerHTML=`<div class="page"><h1>تقدمك</h1>
  <div class="row"><div class="stat"><b>🔥 ${N(curStreak())}</b><span>الستريك الحالي</span></div><div class="stat"><b>${N(S.best)}</b><span>أطول ستريك</span></div><div class="stat"><b>${N(S.lessons)}</b><span>دروس</span></div></div>
  <div class="row" style="margin-top:10px"><div class="stat"><b>${N(lv)}</b><span>المستوى</span></div><div class="stat"><b>${N(learned)}</b><span>اتعلمتها</span></div><div class="stat"><b>${N(mast)}</b><span>متقنة</span></div></div>
  <h2>آخر ١٤ يوم (نقاط)</h2><div class="card"><div class="chart">${days.map(v=>`<i style="height:${v/mx*100}%"></i>`).join('')}</div></div>
  <h2>إيه اللي اتعلمته</h2><div class="card">${bars}<div class="muted"><span style="color:var(--o)">●</span> بتتعلمها &nbsp; <span style="color:var(--g)">●</span> متقنة (رجعتلها كذا مرة وجاوبت صح)</div></div>
  </div>${nav('progress')}`;
}
function words(){
  let h='';UNITS.forEach((u,ui)=>{h+=`<h2>${u.e} ${u.t}</h2><div class="card">`+ITEMS.filter(x=>x.u===ui).map(x=>{const s=strength(x.id);return `<div class="word"><i class="s ${s===1?'l':s===2?'m':''}"></i><button class="spk sm" data-play="${x.id}">🔊</button><div style="flex:1"><div class="en">${esc(x.en)}</div><div class="muted">${esc(x.ar)}</div></div></div>`}).join('')+'</div>'});
  app.innerHTML=`<div class="page"><h1>كل الكلمات</h1><p class="muted">النقطة الرمادية = لسه ماتعلمتهاش، البرتقالي = بتتعلمها، الأخضر = متقنة.</p>${h}</div>${nav('words')}`;
}
function more(){
  app.innerHTML=`<div class="page"><h1>المزيد</h1>
  <div class="card"><b>نسخة احتياطية</b><p class="muted">تقدمك محفوظ على موبايلك. لو هتمسح بيانات المتصفح أو هتغير الموبايل، انسخ الكود ده واحفظه (مثلاً في رسالة لنفسك).</p>
  <button class="btn sec" id="exp">اعرض كود التقدم</button><textarea id="code" style="display:none;margin-top:10px"></textarea>
  <button class="btn sec" id="imp" style="margin-top:10px">استرجع من كود</button></div>
  <div class="card"><b>اختبار المستوى</b><p class="muted">مستواك الحالي: ${S.band?BANDS[S.band]:'لسه'}.</p><button class="btn sec" id="rp">أعد الاختبار</button></div>
  <div class="card"><b>مسح كل حاجة</b><button class="btn red" id="rs" style="margin-top:8px">امسح التقدم</button></div>
  <p class="muted">النطق: لو متصفحك بيدعم التعرف على الكلام بيحاول يسمعك، ولو لأ بتسجّل نفسك وتقارن بالأصلي وتقيّم نفسك.</p></div>${nav('more')}`;
  $('#exp').onclick=()=>{const c=$('#code');c.style.display='block';c.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));c.select()};
  $('#imp').onclick=()=>{const c=$('#code');if(c.style.display==='none'){c.style.display='block';c.value='';c.placeholder='الصق الكود هنا وادوس تاني';return}
    try{const o=JSON.parse(decodeURIComponent(escape(atob(c.value.trim()))));if(!o.items)throw 0;S=o;save();alert('تم الاسترجاع');home()}catch(e){alert('الكود مش سليم')}};
  $('#rp').onclick=()=>{if(confirm('تعيد الاختبار؟ التقدم هيفضل زي ما هو.'))startPlacement()};
  $('#rs').onclick=()=>{if(confirm('متأكد؟ هيتمسح كل التقدم.')){S=fresh();save();boot()}};
}
// ---------- boot ----------
function welcome(){
  app.innerHTML=`<div class="page hero"><div style="font-size:64px">🇬🇧</div><h1>إنجليزي الشغل</h1>
  <p>إنجليزي البريبريس والطباعة والتغليف، ومقابلات الشغل والإيميلات. دروس قصيرة كل يوم، وكلمات بترجعلك قبل ما تنساها.</p>
  <p class="muted">هنبدأ باختبار قصير (١٥ سؤال) نعرف منه مستواك. مفيش مشكلة لو مش عارف، دوس "مش عارف".</p>
  <button class="btn" id="st">ابدأ الاختبار</button></div>`;$('#st').onclick=startPlacement;
}
function boot(){load();if(!S.placed)welcome();else home()}
boot();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>{
    if(localStorage.getItem('eng_off')==='1')return;
    const urls=[];ITEMS.forEach(x=>{urls.push('a/'+x.id+'.mp3','a/'+x.id+'s.mp3')});PLACEMENT.forEach((p,i)=>{if(p.say)urls.push('a/p'+i+'.mp3')});
    reg.active.postMessage({type:'precache',urls});
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='precached'&&e.data.ok===e.data.total){localStorage.setItem('eng_off','1');offlineStatus()}});
}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
