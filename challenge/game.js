'use strict';
const $ = id => document.getElementById(id);
const arena = $('arena'), modal = document.querySelector('dialog');
const rounds = [
  ['Refleks','#c7ff2e','Yeşili görünce hemen dokun. Erken dokunursan 5 puan kaybedersin.',
   '<path fill="black" d="M38 4 10 37h18l-3 23 29-35H35z"/>'],
  ['Hafıza','#b098ff','Siyah kareleri aklında tut. Kaybolunca hepsini istediğin sırayla seç.',
   '<rect x="7" y="7" width="20" height="20" fill="black"/><path d="M37 7h20v20H37zM7 37h20v20H7z"/><circle cx="47" cy="47" r="10" fill="black"/>'],
  ['Hassasiyet','#ff814c','Hedefin merkezine dokun. Merkeze yaklaştıkça daha çok puan alırsın.',
   '<circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="9" fill="black"/><path d="M32 0v19m0 26v19M0 32h19m26 0h19"/>'],
  ['Görsel algı','#73caff','Farklı renkteki kareyi bul. Yanlış seçim 3 puan götürür.',
   '<path d="M3 32Q32-9 61 32 32 73 3 32Z"/><circle cx="32" cy="32" r="13" fill="black"/><circle cx="36" cy="27" r="4" stroke="none" fill="white"/>'],
  ['Zamanlama','#ff9dcc','5 saniyede durdur. Yeşil aralık 20 puan, 2 saniyeye kadar fark da puan kazandırır.',
   '<circle cx="32" cy="32" r="26"/><path d="M32 12v20l14 8M10 32h4m36 0h4M32 50v4"/>']
];
$('cards').innerHTML = rounds.map(([title,color,,icon],i)=>`<article style="--color:${color}"><div class="meta">0${i+1}<span>60 SN</span></div><svg viewBox="0 0 64 64" fill="none" stroke="black" stroke-width="4" aria-hidden="true">${icon}</svg><h3>${title}</h3></article>`).join('');
const key = 'fiveMinutesLab.challenge.v1';
const today = () => Math.floor((Date.now()+10800000)/86400000);
const dateLabel = day => new Date(day*86400000).toLocaleDateString('tr-TR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).toLocaleUpperCase('tr');
let stats = {};
function refresh(){
  try {stats = JSON.parse(localStorage.getItem(key)) || stats} catch {}
  document.querySelector('time').textContent=dateLabel(today());
  $('stats').innerHTML = `<span>REKOR · ${stats.best??'—'}</span><span>SERİ · ${stats.day>=today()-1?stats.streak:0} GÜN</span>`;
}
refresh();
setInterval(refresh,30000);
let sound=true, audio;
function soundIcon(){
  $('sound').setAttribute('aria-label',sound?'Sesi kapat':'Sesi aç');
  $('sound').innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="'+(sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
}
soundIcon();
function beep(hz){
  if(!sound || !window.AudioContext)return;
  audio??=new AudioContext();
  const tone=audio.createOscillator(), gain=audio.createGain();
  tone.frequency.value=hz;
  tone.connect(gain).connect(audio.destination);
  gain.gain.value=.06;
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.16);
  tone.start();tone.stop(audio.currentTime+.17);
}
$('sound').onclick=()=>{sound=!sound;soundIcon();beep(650)};
let day,stage,scores,seed,started,paused,frame,due,task,update,attempt,active=false;
const total=()=>scores.reduce((a,b)=>a+b,0);
const elapsed=()=>performance.now()-started;
function rand(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
function show(id){
  for(const main of document.querySelectorAll('main'))main.hidden=main.id!==id;
  window.scrollTo(0,0);
}
function after(ms,fn){due=elapsed()+ms;task=fn}
function award(points,msg){
  const old=scores[stage];
  scores[stage]=Math.max(0,Math.min(200,old+points));
  const delta=scores[stage]-old;
  $('points').textContent=scores[stage]+' / 200';
  $('feedback').textContent=(msg?msg+' · ':'')+(scores[stage]===200?'200 / 200 · Tam puan!':(delta>0?'+':'')+delta+' puan');
  beep(points>0?700:180);
}
function button(text,fn,parent=arena){
  const b=document.createElement('button');
  b.textContent=text;
  b.onclick=e=>{if(active && paused===null && elapsed()<60000)fn(e)};
  parent.append(b);
  return b;
}
function pad(text,fn,bg){
  arena.replaceChildren();
  const b=button(text,fn);
  b.className='pad';
  b.style.background=bg;
  return b;
}
function reflex(){
  let green;
  const b=pad('Bekle…',()=>{
    if(green===undefined)award(-5,'Çok erken');
    else {
      const ms=Math.round(elapsed()-green);
      award(ms<90?-5:Math.max(1,Math.min(12,Math.round(16-ms/50))),ms+' ms');
    }
    reflex();
  },'#ff8369');
  after(1200+rand()*2450,()=>{
    b.style.background='#c7ff2e';b.textContent='ŞİMDİ!';green=elapsed();
  });
}
function grid(n){
  arena.replaceChildren();
  const g=document.createElement('div');
  g.className='grid';g.style.gridTemplateColumns='repeat('+n+',1fr)';
  arena.append(g);return g;
}
function memory(){
  const n=attempt<3?3:attempt<8?4:5,g=grid(n);
  const targets=new Set();
  while(targets.size<Math.min(7,3+Math.floor(attempt/3)))targets.add(Math.floor(rand()*n*n));
  let ready=false;
  $('feedback').textContent='Aklında tut · '+targets.size+' kare';
  for(let i=0;i<n*n;i++){
    const b=button('',()=>{
      if(!ready||b.disabled)return;
      if(!targets.delete(i)){
        ready=false;b.style.background='#ff653d';
        targets.forEach(j=>g.children[j].className='lit');
        award(-3,'Yanlış kare');after(950,memory);return;
      }
      b.disabled=true;b.className='lit';
      if(!targets.size){ready=false;attempt++;award(14,'Hepsi doğru');after(650,memory)}
    },g);
    b.ariaLabel='Kare '+(i+1);
    if(targets.has(i))b.className='lit';
  }
  after(1450,()=>{
    for(const b of g.children)b.className='';
    ready=true;$('feedback').textContent='Şimdi seç';
  });
}
function precision(){
  arena.replaceChildren();
  const b=button('',e=>{
    e.stopPropagation();
    if(!e.detail)return;
    const r=b.getBoundingClientRect();
    const off=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);
    award(Math.max(1,Math.ceil(4-8*off/r.width)),Math.round(off)+' px');
    b.remove();after(350,precision);
  });
  b.id='target';b.ariaLabel='Hedef';
  const size=Math.max(56,88-attempt++*.65);
  Object.assign(b.style,{width:size+'px',height:size+'px',left:'calc((100% - '+size+'px) * '+rand()+')',top:'calc((100% - '+size+'px) * '+rand()+')'});
}
arena.onclick=e=>{
  if(active&&stage===2&&e.target===arena&&$('target')&&paused===null&&elapsed()<60000)award(-1,'Iska');
};
function vision(){
  const n=Math.min(7,3+Math.floor(attempt/6)),g=grid(n);
  const odd=Math.floor(rand()*n*n),hue=Math.floor(rand()*360);
  for(let i=0;i<n*n;i++){
    const b=button('',()=>{
      if(task)return;
      if(i===odd){attempt++;award(6,'Doğru')}
      else {award(-3,'Yanlış');g.children[odd].style.outline='3px solid white'}
      after(i===odd?230:650,vision);
    },g);
    b.ariaLabel='Kare '+(i+1);
    b.style.background='hsl('+hue+' 72% '+(44+(i===odd?Math.max(7,27-attempt):0))+'%)';
  }
}
function timingPoints(ms){
  const error=Math.abs(5000-ms);
  return error<=300?20:error<=600?16:error<=1000?12:error<=1500?8:error<=2000?4:0;
}
function timing(){
  const pink=rounds[4][1];
  pad('Başlat · 5 sn',()=>{
    const start=elapsed();
    const b=pad('',()=>{
      const ms=Math.round(elapsed()-start);
      update=null;
      const diff=Math.abs(ms-5000);
      const result=diff<5?'Tam isabet!':format(diff)+' sn '+(ms<5000?'erken':'geç');
      award(timingPoints(ms),format(ms)+' sn · '+result);
      timing();
    },pink);
    const format=ms=>(ms/1000).toFixed(2).replace('.',',');
    b.innerHTML='<span></span><br><small>DURDUR</small>';
    b.style.fontVariantNumeric='tabular-nums';
    const value=b.firstElementChild, action=b.lastElementChild;
    update=()=>{
      const ms=Math.round(elapsed()-start);
      if(ms>7000){
        update=null;
        award(0,'7 saniye geçti · Tekrar dene');
        timing();
        return;
      }
      const perfect=timingPoints(ms)===20;
      value.textContent=format(ms)+' sn';
      b.style.background=perfect?'#c7ff2e':pink;
      action.textContent=perfect?'ŞİMDİ DURDUR!':'DURDUR';
    };
    update();
  },pink);
}
function next(){
  stage++;
  task=update=null;
  if(stage===5){finish();return}
  started=performance.now();attempt=0;seed=(day*997+stage*11717)>>>0;
  const [name,color,hint]=rounds[stage];
  $('name').textContent=name;$('hint').textContent=hint;$('feedback').textContent='';
  $('round').textContent='TUR 0'+(stage+1)+' / 05';
  $('points').textContent='0 / 200';
  arena.style.setProperty('--color',color);arena.replaceChildren();
  [reflex,memory,precision,vision,timing][stage]();
  beep(440+stage*80);
}
function tick(){
  if(!active||paused!==null)return;
  if(elapsed()>=60000)next();
  if(!active)return;
  if(task&&elapsed()>=due){const fn=task;task=null;fn()}
  update?.();
  const left=Math.ceil((60000-elapsed())/1000);
  $('timer').textContent=left===60?'01:00':'00:'+String(left).padStart(2,'0');
  $('progress').style.width=(100-elapsed()/600)+'%';
  frame=requestAnimationFrame(tick);
}
function begin(){
  day=today();scores=[0,0,0,0,0];stage=-1;active=true;paused=null;
  show('play');next();tick();
}
$('start').onclick=$('retry').onclick=begin;
function pause(){
  if(!active||paused!==null)return;
  paused=performance.now();cancelAnimationFrame(frame);
  $('help').textContent=rounds[stage][2];modal.showModal();
}
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else refresh()});
$('resume').onclick=()=>modal.close();
modal.onclose=()=>{if(active){started+=performance.now()-paused;paused=null;tick()}};
$('quit').onclick=()=>{active=false;modal.close();show('home')};
$('back').onclick=()=>show('home');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)pause()});
function finish(){
  active=false;beep(990);refresh();
  const score=total(),best=score>(stats.best??-1);
  if(stats.day!==day){
    stats.streak=stats.day===day-1?stats.streak+1:1;
    stats.day=day;
  }
  stats.best=Math.max(stats.best||0,score);
  $('notice').textContent='';
  try{localStorage.setItem(key,JSON.stringify(stats))}catch{$('notice').textContent='Tarayıcı kayda izin vermedi.'}
  refresh();show('end');
  const rank=score>=900?'S':score>=800?'A+':score>=700?'A':score>=550?'B':score>=350?'C':'D';
  $('summary').textContent=(best?'Yeni rekor! ':'')+score+' / 1000 puan · '+rank+' · '+stats.streak+' günlük seri';
  const c=$('card').getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function print(value,x,y,size,color='#101010'){
    c.fillStyle=color;c.font='bold '+size+'px Arial';c.fillText(value,x,y);
  }
  rect(0,0,1000,1020,'#f3f2ea');rect(0,0,1000,380,'#101010');
  print('FIVE MINUTES LAB',55,70,32,'#c7ff2e');
  print(dateLabel(day),630,70,30,'white');
  print('THE 5 MINUTE CHALLENGE',50,155,60,'white');
  print(score,45,325,160,'#c7ff2e');print('/ 1000',430,320,60,'white');
  rect(760,200,180,140,'#c7ff2e');print(rank,795,302,86);
  rounds.forEach(([name,color],i)=>{
    const y=470+i*100;
    print(name,55,y,39);rect(330,y-30,480,35,'#deddd6');
    rect(330,y-30,480*scores[i]/200,35,color);print(scores[i],850,y,39);
  });
  print('Bugünkü skorumu geçebilir misin?',55,973,37);
  $('card').ariaLabel=rounds.map(([title],i)=>title+' '+scores[i]).join(', ');
}
const png=()=>new Promise(resolve=>$('card').toBlob(resolve));
$('save').onclick=async()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(await png());a.download='five-minutes-'+day+'.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('share').onclick=async()=>{
  const text='The 5 Minute Challenge · '+dateLabel(day)+' · '+total()+'/1000. Skorumu geçebilir misin?'+(location.protocol.startsWith('http')?' '+location.href:'');
  try{
    const files=[new File([await png()],'challenge.png',{type:'image/png'})];
    if(navigator.share){
      await navigator.share(navigator.canShare?.({files})?{text,files}:{text});return;
    }
    await navigator.clipboard.writeText(text);$('notice').textContent='Skor metni kopyalandı.';
  }catch(e){if(e.name!=='AbortError')$('notice').textContent=text}
};
