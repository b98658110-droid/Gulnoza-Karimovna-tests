{
const T = {
  all:['Alle Fragen','Все вопросы','All questions'],
  title:['35 Fragen aus Berlin','35 вопросов из Берлина','35 questions from Berlin'],
  lead:['Von der Photosynthese bis Volapük: ein Schülerquiz über Wissenschaft, Geschichte und Geografie, mit Erklärung zu jeder Antwort.','От фотосинтеза до волапюка: школьная викторина о науке, истории и географии с пояснением к каждому ответу.','From photosynthesis to Volapük: a school quiz on science, history and geography, with an explanation for every answer.'],
  start:['Quiz starten','Начать викторину','Start the quiz'],
  resume:['Weiter bei Frage','Продолжить с вопроса','Continue from question'],
  restart:['Von vorn beginnen','Начать заново','Start over'],
  note:['Inoffizielle Übungsseite nach Fragen der Lomonossow-Tage in Berlin 2026. Die Lösungen sind nicht vom Veranstalter bestätigt.','Неофициальный тренажёр по вопросам Lomonossow-Tage in Berlin 2026. Ответы не подтверждены организаторами.','An unofficial practice site based on questions from Lomonossow-Tage in Berlin 2026. The answers have not been confirmed by the organisers.'],
  of:['von','из','of'],
  right:['Richtig','Верно','Correct'], yours:['Deine Antwort','Ваш ответ','Your answer'],
  next:['Nächste Frage','Следующий вопрос','Next question'], finish:['Zum Ergebnis','Узнать результат','See the result'],
  hint:['Tasten 1–4 zum Antworten, Enter für weiter','Клавиши 1–4 — ответ, Enter — дальше','Keys 1–4 to answer, Enter to continue'],
  r3:['Hervorragend','Блестяще','Brilliant'], r2:['Ein gutes Ergebnis','Хороший результат','A good result'], r1:['Da geht noch mehr','Есть куда расти','Room to grow'],
  perfect:['Alles richtig, kein einziger Fehler.','Все ответы верны, ни одной ошибки.','Every answer is correct, not a single mistake.'],
  some:['Unten stehen die Fragen, die du dir noch einmal ansehen solltest.','Ниже вопросы, к которым стоит вернуться.','Below are the questions worth another look.'],
  again:['Noch einmal','Пройти ещё раз','Play again'], fix:['Nur Fehler wiederholen','Повторить только ошибки','Retry mistakes only'],
  wrong:['Fehler','Ошибки','Mistakes'],
  alllead:['Alle Fragen mit der richtigen Antwort und einer kurzen Erklärung.','Все вопросы с правильным ответом и коротким пояснением.','All questions with the correct answer and a short explanation.'],
  s:{math:['Mathematik','Математика','Maths'],phys:['Physik','Физика','Physics'],chem:['Chemie','Химия','Chemistry'],bio:['Biologie','Биология','Biology'],geo:['Geografie','География','Geography'],hist:['Geschichte','История','History'],art:['Kultur','Культура','Culture']}
};
const KEY='quiz35', app=document.getElementById('app');
const ALL=QUESTIONS.map((_,i)=>i);
let st={lang:1,view:'start',set:ALL,pos:0,ans:{}};
try{ // восстановить прогресс, если он не повреждён
  const v=JSON.parse(localStorage.getItem(KEY));
  if(v&&[0,1,2].includes(v.lang)&&Array.isArray(v.set)&&v.set.length&&v.set.every(i=>QUESTIONS[i])&&v.set[v.pos]!==undefined&&v.ans) st={...v,view:v.view==='quiz'||v.view==='result'?v.view:'start'};
}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const t=x=>Array.isArray(x)?x[st.lang]:x;
const src=q=>`img/${String(q.n).padStart(2,'0')}.${q.k||'jpg'}`;
const cut=q=>q.cut?'cut':'';
const byN=n=>QUESTIONS.findIndex(q=>q.n===n);

const views={
  start(){
    const going=Object.keys(st.ans).length&&st.set.some(i=>st.ans[i]===undefined);
    const q=QUESTIONS[st.set[st.pos]];
    return `<section class="start"><div class="intro"><h1>${t(T.title)}</h1><p>${t(T.lead)}</p>
      <div class="row">${going?`<button class="btn" data-do="resume">${t(T.resume)} ${q.n}</button><button class="link" data-do="new">${t(T.restart)}</button>`:`<button class="btn" data-do="new">${t(T.start)}</button>`}</div>
      <small>${t(T.note)}</small></div>
      <div class="wall">${[12,13,21,18,25].map(n=>{const q=QUESTIONS[byN(n)];return `<button class="${cut(q)}" data-s="${q.s}" data-do="new" tabindex="-1" aria-hidden="true"><img src="${src(q)}" alt=""></button>`}).join('')}</div></section>`;
  },
  quiz(){
    const i=st.set[st.pos],q=QUESTIONS[i],a=st.ans[i],done=a!==undefined,last=st.pos===st.set.length-1;
    const n=st.pos+1;
    return `<section class="quiz" data-s="${q.s}"><div class="stage ${cut(q)}"><img src="${src(q)}" alt=""></div>
      <div class="ask"><div class="meta"><span>${t(T.s[q.s])}</span><span>${n} ${t(T.of)} ${st.set.length}</span></div>
      <div class="bar"><i style="width:${(n-1+(done?1:0))/st.set.length*100}%"></i></div>
      <h1 class="${t(q.q).length>110?'long':''}">${t(q.q)}</h1>
      <ol class="opts">${q.o.map((o,j)=>{
        const c=!done?'':j===q.a?'ok':j===a?'no':'';
        return `<li><button data-pick="${j}" class="${c}" ${done?'disabled':''}><span>${'abcd'[j]}</span><span>${t(o)}</span>${c?`<em>${t(c==='ok'?T.right:T.yours)}</em>`:''}</button></li>`}).join('')}</ol>
      <div class="after" aria-live="polite">${done?`<p>${t(q.e)}</p><button class="btn" data-do="next">${t(last?T.finish:T.next)}</button>`:`<p class="hint">${t(T.hint)}</p>`}</div></div></section>`;
  },
  result(){
    const bad=wrong(),ok=st.set.length-bad.length,p=ok/st.set.length;
    return `<section class="page"><div class="score">${ok}<small> ${t(T.of)} ${st.set.length}</small></div>
      <h1>${t(p>=.85?T.r3:p>=.6?T.r2:T.r1)}</h1><p>${t(bad.length?T.some:T.perfect)}</p>
      <div class="row"><button class="btn" data-do="new">${t(T.again)}</button>${bad.length?`<button class="link" data-do="fix">${t(T.fix)}</button>`:''}</div>
      ${bad.length?`<h2>${t(T.wrong)}: ${bad.length}</h2><div class="grid">${bad.map(i=>card(i,true)).join('')}</div>`:''}</section>`;
  },
  all(){
    return `<section class="page"><h1>${t(T.all)}</h1><p>${t(T.alllead)}</p><div class="grid">${ALL.map(i=>card(i)).join('')}</div></section>`;
  }
};
function card(i,mine){
  const q=QUESTIONS[i];
  return `<article class="card" data-s="${q.s}"><figure class="${cut(q)}"><img src="${src(q)}" alt="" loading="lazy"></figure>
    <h3>${q.n}. ${t(q.q)}</h3>${mine?`<p class="bad">${t(q.o[st.ans[i]])}</p>`:''}<p class="ans">${t(q.o[q.a])}</p><p class="why">${t(q.e)}</p></article>`;
}
const wrong=()=>st.set.filter(i=>st.ans[i]!==QUESTIONS[i].a);
function draw(top){
  document.documentElement.lang=['de','ru','en'][st.lang];
  document.title=t(T.title);
  document.getElementById('nav-all').textContent=t(T.all);
  document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lang===st.lang));
  app.innerHTML=views[st.view]();
  if(top){scrollTo(0,0);app.focus({preventScroll:true})}
  save();
  if(st.view==='quiz'&&st.set[st.pos+1]!==undefined) new Image().src=src(QUESTIONS[st.set[st.pos+1]]);
}
const go=o=>{Object.assign(st,o);draw(true)};
function pick(j){
  const i=st.set[st.pos];
  if(st.view!=='quiz'||st.ans[i]!==undefined) return;
  st.ans[i]=j;
  const img=app.querySelector('.stage img');
  draw();
  app.querySelector('.stage img').replaceWith(img); img.style.animation='none'; // картинка не мигает
  const b=app.querySelector('[data-do=next]'); b.focus({preventScroll:true}); b.scrollIntoView({block:'nearest'});
}
const act={
  new:()=>go({view:'quiz',set:ALL,pos:0,ans:{}}),
  resume:()=>go({view:'quiz'}),
  fix:()=>go({view:'quiz',set:wrong(),pos:0,ans:{}}),
  next:()=>st.pos<st.set.length-1?go({pos:st.pos+1}):go({view:'result'})
};
app.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.pick) pick(+b.dataset.pick); else act[b.dataset.do]?.();
});
document.getElementById('home').onclick=()=>go({view:'start'});
document.getElementById('home').setAttribute('aria-label','Home');
document.getElementById('nav-all').onclick=()=>go({view:'all'});
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{st.lang=+b.dataset.lang;draw()});
addEventListener('keydown',e=>{
  if(st.view!=='quiz'||e.ctrlKey||e.metaKey||e.altKey||e.repeat) return;
  if(/^[1-4]$/.test(e.key)) pick(e.key-1);
  else if(e.key==='Enter'&&e.target===app&&st.ans[st.set[st.pos]]!==undefined) act.next();
});
draw();
}
