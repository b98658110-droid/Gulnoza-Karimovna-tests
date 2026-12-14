{
const SUBJ={math:'Математика',phys:'Физика',chem:'Химия',bio:'Биология',geo:'География',hist:'История',art:'Культура'};
const ABC='АБВГ', KEY='quiz35-ru', $=id=>document.getElementById(id), app=$('app');
const ALL=QUESTIONS.map((_,i)=>i);
// mode: solve (отвечать на экране) или flip (листать, ответы на бумаге)
let st={view:'start',mode:'solve',set:ALL,pos:0,ans:{}};
try{ // восстановить прогресс, если он не повреждён
  const v=JSON.parse(localStorage.getItem(KEY));
  if(v&&Array.isArray(v.set)&&v.set.length&&v.set.every(i=>QUESTIONS[i])&&v.set[v.pos]!==undefined&&v.ans&&['start','quiz','result','answers'].includes(v.view)&&['solve','flip'].includes(v.mode)) st=v;
}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const src=q=>`img/${String(q.n).padStart(2,'0')}.${q.k||'jpg'}`;
const cut=q=>q.cut?'cut':'';
const wrong=()=>st.set.filter(i=>st.ans[i]!==QUESTIONS[i].a);
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3 12h18M14 5l7 7-7 7"/></svg>';

const views={
  start(){
    const going=st.mode==='flip'?st.pos>0&&st.pos<st.set.length-1:Object.keys(st.ans).length&&st.set.some(i=>st.ans[i]===undefined);
    return `<section class="start"><div class="intro"><h1>35 вопросов</h1>
      <p>Викторина о науке, истории и географии: от фотосинтеза до волапюка.</p>
      <div class="modes">
        <button data-do="solve"><b>Отвечать на экране</b><span>Сразу видно, верно или нет, с пояснением</span>${ARROW}</button>
        <button data-do="flip"><b>Листать вопросы</b><span>Ответы записываем на бумаге</span>${ARROW}</button>
      </div>
      ${going?`<button class="link" data-do="resume">Продолжить с вопроса ${QUESTIONS[st.set[st.pos]].n}</button>`:''}</div>
      <div class="wall" aria-hidden="true">${[12,13,21,18,25].map(n=>{const q=QUESTIONS.find(q=>q.n===n);return `<div class="${cut(q)}" data-s="${q.s}"><img src="${src(q)}" alt=""></div>`}).join('')}</div></section>`;
  },
  quiz(){
    const i=st.set[st.pos],q=QUESTIONS[i],n=st.pos+1,last=n===st.set.length;
    const flip=st.mode==='flip',a=flip?undefined:st.ans[i],done=a!==undefined;
    const opts=q.o.map((o,j)=>{
      const c=!done?'':j===q.a?'ok':j===a?'no':'';
      const inner=`<span>${ABC[j]}</span><span>${o}</span>${c?`<em>${c==='ok'?'Верно':'Ваш ответ'}</em>`:''}`;
      return `<li>${flip?`<div class="opt">${inner}</div>`:`<button class="opt ${c}" data-pick="${j}" ${done?'disabled':''}>${inner}</button>`}</li>`;
    }).join('');
    const foot=flip
      ?`<button class="btn alt" data-do="prev" ${st.pos?'':'disabled'}>Назад</button><button class="btn" data-do="next">${last?'К ответам':'Дальше'}</button>`
      :done?`<p>${q.e}</p><button class="btn" data-do="next">${last?'Узнать результат':'Следующий вопрос'}</button>`:'';
    return `<section class="quiz ${flip?'flip':''}" data-s="${q.s}"><div class="stage ${cut(q)}"><img src="${src(q)}" style="--r:${q.r}" alt=""></div>
      <div class="ask"><div class="meta"><span>${SUBJ[q.s]}</span><span>${flip?`Вопрос ${q.n} из ${st.set.length}`:`${n} из ${st.set.length}`}</span></div>
      <div class="bar"><i style="width:${(flip||done?n:n-1)/st.set.length*100}%"></i></div>
      <div class="body"><h1 class="${q.q.length>85?'long':''}">${q.q}</h1><ol class="opts">${opts}</ol></div>
      <div class="foot" aria-live="polite">${foot}</div></div></section>`;
  },
  result(){
    const bad=wrong(),ok=st.set.length-bad.length,p=ok/st.set.length;
    return `<section class="page"><div class="score">${ok}<small> из ${st.set.length}</small></div>
      <h1>${p>=.85?'Блестяще':p>=.6?'Хороший результат':'Есть куда расти'}</h1>
      <p>${bad.length?'Ниже вопросы, к которым стоит вернуться.':'Все ответы верны, ни одной ошибки.'}</p>
      <div class="row"><button class="btn" data-do="solve">Пройти ещё раз</button>${bad.length?'<button class="link" data-do="fix">Повторить только ошибки</button>':''}</div>
      ${bad.length?`<h2>Ошибки: ${bad.length}</h2><div class="grid">${bad.map(i=>card(i,true)).join('')}</div>`:''}</section>`;
  },
  answers(){
    return `<section class="page"><h1>Ответы</h1>
      <ol class="key">${QUESTIONS.map(q=>`<li><span>${q.n}</span><b>${ABC[q.a]}</b></li>`).join('')}</ol>
      <h2>С пояснениями</h2><div class="grid">${ALL.map(i=>card(i)).join('')}</div></section>`;
  }
};
function card(i,mine){
  const q=QUESTIONS[i];
  return `<article class="card" data-s="${q.s}"><figure class="${cut(q)}"><img src="${src(q)}" alt="" loading="lazy"></figure>
    <h3>${q.n}. ${q.q}</h3>${mine?`<p class="bad">${ABC[st.ans[i]]}. ${q.o[st.ans[i]]}</p>`:''}<p class="ans">${ABC[q.a]}. ${q.o[q.a]}</p><p class="why">${q.e}</p></article>`;
}
function draw(top){
  app.innerHTML=views[st.view]();
  $('answers').hidden=st.view==='quiz'||st.view==='answers'; // во время игры ответы случайно не открыть
  if(top){scrollTo(0,0);app.focus({preventScroll:true})}
  save();
  if(st.view==='quiz'&&st.set[st.pos+1]!==undefined) new Image().src=src(QUESTIONS[st.set[st.pos+1]]);
}
const go=o=>{Object.assign(st,o);draw(true)};
function pick(j){
  const i=st.set[st.pos];
  if(st.view!=='quiz'||st.mode!=='solve'||st.ans[i]!==undefined) return;
  st.ans[i]=j;
  const img=app.querySelector('.stage img');
  draw();
  app.querySelector('.stage img').replaceWith(img); img.style.animation='none'; // картинка не мигает
  const b=app.querySelector('[data-do=next]'); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest'});
}
const act={
  solve:()=>go({view:'quiz',mode:'solve',set:ALL,pos:0,ans:{}}),
  flip:()=>go({view:'quiz',mode:'flip',set:ALL,pos:0,ans:{}}),
  resume:()=>go({view:'quiz'}),
  fix:()=>go({view:'quiz',mode:'solve',set:wrong(),pos:0,ans:{}}),
  prev:()=>{if(st.pos) go({pos:st.pos-1})},
  next:()=>st.pos<st.set.length-1?go({pos:st.pos+1}):go({view:st.mode==='flip'?'answers':'result'})
};
app.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.pick) pick(+b.dataset.pick); else if(act[b.dataset.do]) act[b.dataset.do]();
});
$('home').onclick=()=>go({view:'start'});
$('answers').onclick=()=>go({view:'answers'});

// на весь экран
const root=document.documentElement, full=$('full');
if(!root.requestFullscreen) full.hidden=true;
full.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen()).catch(()=>{});full.blur()};
document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Свернуть':'На весь экран'});

// клавиатура, пульт-кликер и свайп по доске
addEventListener('keydown',e=>{
  if(st.view!=='quiz'||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return;
  if(st.mode==='flip'){
    const onBtn=e.target.closest&&e.target.closest('button');
    if(['ArrowRight','PageDown'].includes(e.key)||!onBtn&&[' ','Enter'].includes(e.key)){
      e.preventDefault(); if(st.pos<st.set.length-1) act.next(); // к ответам только кнопкой
    }else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();act.prev()}
  }else if(/^[1-4]$/.test(e.key)) pick(e.key-1);
  else if(e.key==='Enter'&&e.target===app&&st.ans[st.set[st.pos]]!==undefined) act.next();
});
let t0=null;
app.addEventListener('touchstart',e=>{t0=e.touches.length===1?e.touches[0]:null},{passive:true});
app.addEventListener('touchend',e=>{
  if(!t0||st.view!=='quiz'||st.mode!=='flip') return;
  const t=e.changedTouches[0],dx=t.clientX-t0.clientX,dy=t.clientY-t0.clientY; t0=null;
  if(Math.abs(dx)<70||Math.abs(dx)<2*Math.abs(dy)) return;
  if(dx>0) act.prev(); else if(st.pos<st.set.length-1) act.next();
});
draw();
}
