(() => {
  'use strict';
  const {icon:I, pic:P, jewel:J, minerals, point} = Art;
  const $ = s=>document.querySelector(s);
  const app=$('#app'), overlay=$('#overlay'), shell=$('#shell');
  const book=window.BANK;
  const strokes=window.MugiStrokes;
  const winImage=new Image();winImage.src='mugi-win.png';
  const dog=(win=false)=>`<img class="dog" alt="むぎ" draggable="false" src="${win?'mugi-win.png':'mugi.png'}">`;
  const btn=(action,body,cls='',label='',extra='')=>`<button type="button" class="${cls}" data-go="${action}" ${label?'aria-label="'+label+'"':''} ${extra}>${body}</button>`;
  const join=(arr,fn)=>arr.map(fn).join('');
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  if(!Array.isArray(book)||book.length!==98){ app.textContent='問題を読みこめません。'; return; }
  const labels={write:'書きとり',read:'読みかた',connect:'つなぎ言葉',compound:'熟語'};
  // The public bank is ordered by its learning path: 23 groups of four, then two groups of three.
  const stageSizes=Array.from({length:25},(_,i)=>i<23?4:3);
  let offset=0;
  const stones=stageSizes.map(size=>book.slice(offset,offset+=size));
  const regions=[[0,'レベル1'],[8,'レベル2'],[16,'レベル3']];
  const regionAt=i=>regions.reduce((r,[start],j)=>i>=start?j:r,0);
  const levelFor=new Map(book.map((q,i)=>[q.id,i<32?1:i<64?2:3]));
  const key='mugiKanjiTrail.pages.v1';
  let data={front:0,cursor:0,done:{},hard:{},gems:minerals.map(()=>0),ink:null,sound:true,chain:0,deferred:0};
  try {
    const s=JSON.parse(localStorage.getItem(key));
    if(s && Array.isArray(s.gems) && s.gems.length===minerals.length && s.hard && s.done &&
       Number.isInteger(s.front) && s.front>=0 && s.front<=stones.length) Object.assign(data,s);
  } catch(_){}
  // A streak shorter than the cursor means this attempt has had a skip.
  if(!Number.isInteger(data.cursor)||!stones[data.front]?.[data.cursor]) data.cursor=0;
  if(!Number.isInteger(data.chain)||data.chain<0||data.chain>data.cursor) data.chain=0;
  if(!Number.isInteger(data.deferred)||data.deferred<0||data.deferred>data.cursor) data.deferred=0;
  if(data.chain<data.cursor&&!data.deferred) data.deferred=1;
  const mineralAt=i=>i%minerals.length;
  let failed=false;
  function save(){
    try { localStorage.setItem(key,JSON.stringify(data)); }
    catch(_){ if(!failed) toast('この画面を閉じると、きろくが消えるよ'); failed=true; }
  }
  const total=()=>data.gems.reduce((n,v)=>n+v,0);
  const now=()=>Math.min(data.front,stones.length-1);
  let timer, audio;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function toast(msg) {
    clearTimeout(timer);
    $('#notice').textContent=msg;
    timer=setTimeout(()=>$('#notice').textContent='',1900);
  }
  // Only a recent gesture may play a cue. Cut the entire output (including
  // scheduled notes) on mute or interruption; never replay a pending resume.
  let output, cue=0, lastTap=-Infinity;
  function hush(close=false){
    cue++;
    lastTap=-Infinity;
    if(output){output.disconnect();output=null}
    if(close&&audio){
      const old=audio;audio=null;
      try{old.close().catch(()=>{})}catch(_){}
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  window.addEventListener('pagehide',()=>hush());
  document.addEventListener('pointerup',e=>{
    if(!data.sound||!audio||audio.state==='running'||audio.state==='closed'||e.target.closest('[data-go="sound"]'))return;
    try{audio.resume().catch(()=>{})}catch(_){}
  },{passive:true});
  async function sound(kind='tap'){
    if(!data.sound||document.hidden)return;
    const win=kind==='win', good=kind==='good', soft=kind==='soft';
    const now=Date.now();
    if(!win&&!good&&now-lastTap<125)return;
    lastTap=now;
    const id=++cue;
    try{
      if(!audio||audio.state==='closed'){
        // Ambient follows the physical silent switch where Audio Session is available.
        try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}
        const ctx=new (window.AudioContext||window.webkitAudioContext)();
        audio=ctx;
        ctx.onstatechange=()=>{if(ctx===audio&&ctx.state!=='running')hush()};
      }
      const ctx=audio;
      if(ctx.state!=='running')await ctx.resume();
      if(!data.sound||id!==cue||ctx!==audio||ctx.state!=='running'||document.hidden||Date.now()-now>220)return;
      if(!output){output=ctx.createGain();output.connect(ctx.destination)}
      const notes=win?[329.63,493.88,587.33,739.99]:good?[392,587.33]:soft?[329.63]:[[293.66,329.63,392][Math.floor(Math.random()*3)]];
      const len=win ? .52 : good ? .26 : soft ? .09 : .135;
      // Felt mallet, warm octave and a faint, rapidly fading glass partial.
      const layers=win||good?[[1,.033,1],[2.003,.007,.68],[3.98,.002,.29],[.5,.009,.66]]
        :[[1,soft ? .010 : .018,1],[2.68,.0035,.48],[.5,.006,.84]];
      const start=ctx.currentTime+.005;
      notes.forEach((freq,i)=>{
        const t=start+i*(win ? .099 : .076);
        for(const [ratio,amp,scale] of layers){
          const osc=ctx.createOscillator(), gain=ctx.createGain(), end=t+len*scale;
          osc.frequency.setValueAtTime(freq*ratio*(win||good?1:1.07),t);
          if(!win&&!good)osc.frequency.exponentialRampToValueAtTime(freq*ratio,t+.032);
          gain.gain.setValueAtTime(.00001,t);
          gain.gain.linearRampToValueAtTime(amp,t+(win||good ? .013 : .006));
          gain.gain.exponentialRampToValueAtTime(.00001,end);
          osc.connect(gain).connect(output);osc.start(t);osc.stop(end+.01);
        }
      });
    }catch(_){}
  }
  function burst(big=false){
    if(reduced.matches) return;
    const host=$('#sparks');
    host.innerHTML=Array.from({length:big?28:12},(_,i)=>{
      const a=i*2.4, d=60+Math.random()*(big?160:72);
      return `<i style="--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d)}px;background:${['#ffd034','#16c6ad','#ff9266','#a881ff'][i%4]};animation-delay:${i%5*.038}s"></i>`;
    }).join('');
  }
  let focusBefore;
  function modal(body,title){
    focusBefore=document.activeElement;
    app.setAttribute('aria-hidden','true');
    overlay.innerHTML=`<div class="veil" data-go="dismiss"><section role="dialog" aria-modal="true" aria-label="${title}" class="sheet">${btn('dismiss',I('close'),'round x','閉じる')}${body}</section></div>`;
    $('.x').focus({preventScroll:true});
  }
  function dismiss(){
    overlay.innerHTML=''; app.removeAttribute('aria-hidden'); focusBefore?.focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if(!overlay.childElementCount) return;
    if(e.key==='Escape') dismiss();
    if(e.key==='Tab'){
      const b=overlay.querySelectorAll('button');
      if(e.shiftKey&&document.activeElement===b[0]){b[b.length-1].focus(); e.preventDefault()}
      else if(!e.shiftKey&&document.activeElement===b[b.length-1]){b[0].focus(); e.preventDefault()}
    }
  });
  const audioButton=()=>btn('sound',I(data.sound?'sound':'mute'),'round audio',data.sound?'音を消す':'音をつける',`aria-pressed="${data.sound}"`);
  const nav=active=>`<nav>${join([['map','たんけん'],['practice','れんしゅう'],['album','石ずかん']],([id,label])=>btn(id,P(id)+label,id===active?'selected':'','',id===active?'aria-current="page"':''))}</nav>`;
  let game=null, mapScroll=0, practiceScroll=0;
  const units=()=>shell.clientWidth/375;
  function size(){ shell.style.setProperty('--u',units()+'px'); }
  size();
  window.addEventListener('resize',()=>{ size(); if($('#ink')) drawCurrent(); if($('#map')) updateMap(); });
  function place(i,animate){
    const area=$('#map');
    const top=point(i)[1]*units()-Math.min(238*units(),area.clientHeight*.42);
    area.scrollTo({top:i===0?0:top,behavior:animate&&!reduced.matches?'smooth':'auto'});
    updateMap();
  }
  function updateMap(){
    const el=$('#map'); if(!el)return;
    mapScroll=el.scrollTop;
    const y=(mapScroll+el.clientHeight*.36)/units();
    const atSummit=el.scrollHeight-el.clientHeight-mapScroll<3;
    const region=atSummit?regions.length-1:regionAt(Math.round((y-242)/112));
    if($('#zone').dataset.region!=region){
      $('#zone').dataset.region=region;
      const [i,name]=regions[region];
      $('#zone').textContent=name;
    }
    const dy=point(now())[1]*units()-mapScroll;
    $('#locate').hidden=dy>150*units() && dy<el.clientHeight-120;
  }
  function pin(i){
    const [x,y]=point(i), done=i<data.front, here=i===now(), reverse=x<180;
    const normal=btn('stone:'+i,`<b>${i+1}</b>${done?I('check'):''}`,'stone '+(done?'complete':here?'current':''),`ステージ ${i+1} ${labels[stones[i][0].type]} ${done?'クリア':here?'ここから':'まだ先'}`);
    const text=done?'もう一度':data.cursor||data.ink?'つづき':'はじめる';
    const marker=btn('stone:'+i,'<span>'+text+'</span>'+I('next'),'callout')+btn('stone:'+i,dog(),'guide','むぎと出発');
    return `<div class="pin${here?' here':''}${reverse?' rev':''}" style="left:${x/3.75}%;top:calc(var(--u)*${y})">${normal}${here?marker:''}</div>`;
  }
  function map(center=true) {
    toast('');
    game=null;
    app.innerHTML=`<div id="map" class="scroll"><div class="world">${Art.landscape(stones.length)}
      ${join(stones,(_,i)=>pin(i))}
      ${join(stones,(_,i)=>`<span class="deposit" style="left:${[84,37,11,53][i%4]}%;top:calc(var(--u)*${point(i)[1]+[15,-50,-62,-63][i%4]})">${J(mineralAt(i))}</span>`)}
      <div class="summit">${P('album')}${data.front===stones.length?'全クリア！':'山のてっぺん'}</div>
      </div></div>
      <header class="bar mapbar">${btn('regions',P('mountains')+'<span id="zone"></span>'+I('down'),'zone')}
      ${btn('album',J(0)+total(),'counter','石ずかん '+total()+'こ')}${audioButton()}</header>
      ${btn('locate',I('compass'),'round','むぎのところへ','id="locate" hidden')}${nav('map')}`;
    $('#map').addEventListener('scroll',updateMap,{passive:true});
    if(center) place(now(),false);
    else {$('#map').scrollTop=mapScroll;updateMap()}
  }
  function routeList(){
    modal(`<h2>たんけんマップ</h2><p>石をわたって、むぎと鉱石をさがそう！</p>
      ${join(regions,([i,name],r)=>{
        const last=regions[r+1]?.[0]||stones.length;
        return btn('place:'+i,J(mineralAt(i))+`<span>${name} ・ ステージ ${i+1}〜${last}</span><small>${Math.max(0,Math.min(last,data.front)-i)} / ${last-i}</small>${I('next')}`,'row');
      })}`,'行き先');
  }
  function stone(i){
    const qs=stones[i];
    if(i<=data.front) return start(qs,i===data.front?'trail':'again',i);
    modal(`<h2>ステージ ${i+1}　${labels[qs[0].type]}</h2><div class="preview">${J(mineralAt(i))}</div>
      <p>前のステージをこえると、ここをたんけんできるよ。<br>先に練習しても、ぜんぶできれば<br>この石がもらえるよ！</p>
      ${btn('try:'+i,'先にれんしゅう　'+qs.length+'問','primary')}`,'これからの石');
  }
  const heading=(icon,name,sub)=>`<header class="bar">${P(icon)}<div><small>${sub}</small><h1>${name}</h1></div>${audioButton()}</header>`;
  function album(){
    game=null;
    const found=data.gems.filter(Boolean).length;
    app.innerHTML=`<div class="page album scroll">${heading('album','石ずかん','むぎがほった石　'+total()+'こ')}
      <div class="story">${dog(true)}<div>${found===minerals.length?'ぜんぶ 見つけたね！':'見つけた石'}<strong>${found} <small>/ ${minerals.length} 種類</small></strong></div></div>
      <div class="shelf">${join(minerals,([name],i)=>btn('gem:'+i,J(i,!data.gems[i])+`<b>${data.gems[i]?name:'？？？'}</b><small>${data.gems[i]?'× '+data.gems[i]:I('lock')}</small>`,'specimen',data.gems[i]?name:(i+1)+'番 未発見'))}</div>
      </div>${nav('album')}`;
  }
  function mineral(i){
    const [name,kana,fact]=minerals[i], got=data.gems[i];
    modal(`<div class="preview">${J(i,!got)}</div><small>${got?kana:'まだ見つけていない石'}</small>
      <h2>${got?name:'？？？'}</h2><p>${got?fact:(i+1)+'番の石で見つかるよ。<br>４問の練習で見つかることもあるよ！'}</p>
      ${btn(got?'dismiss':'place:'+i,got?'わかった':'地図で見る','primary')}`,'石のひみつ');
  }
  let filter='write', level=0;
  const pool=()=>book.filter(q=>(!level||levelFor.get(q.id)===level) &&
    (filter==='hard'?data.hard[q.id]:filter==='done'?data.done[q.id]:filter==='all'||filter===q.type));
  function prompt(q){return esc(q.prompt).replace(esc(q.target),'<mark>'+esc(q.target)+'</mark>')}
  function practice(restore=false){
    game=null;
    const list=pool(), hard=Object.values(data.hard).filter(Boolean).length;
    app.innerHTML=`<div id="practice" class="page scroll">${heading('practice','れんしゅう','できた問題　'+Object.keys(data.done).length+' / '+book.length)}
      <div class="tabs">${join([['write','書く'],['read','読む'],['compound','熟語'],['connect','つなぎ'],['all','ぜんぶ'],['hard',I('flag')+'にがて '+hard],['done',I('check')+'できた']],([id,label])=>btn('filter:'+id,label,id===filter?'active':''))}</div>
      <div class="levels">${join([0,1,2,3],n=>btn('level:'+n,n?'レベル'+n:'すべて',level===n?'active':''))}</div>
      ${list.length?btn('mix',P('paw')+(filter==='write'?'どんどん書く':'まぜて練習')+'　'+Math.min(4,list.length)+'問'+I('next'),'primary')+
      `<p class="tip">ひとつずつ、えらんでもいいよ</p>
      ${join(list,q=>btn('single:'+q.id,`<small>レベル${levelFor.get(q.id)}</small><span>${prompt(q)}</span>${data.hard[q.id]?I('flag'):data.done[q.id]?I('check'):I('next')}`,'row'))}`:
      `<div class="empty">${dog()}<p>${filter==='hard'?'むずかしいときは、旗を押してね。':filter==='done'?'できた問題が、ここに集まるよ。':'ほかのレベルをえらんでね。'}</p></div>`}
      </div>${nav('practice')}`;
    if(restore) $('#practice').scrollTop=practiceScroll;
  }
  function mix(){
    const list=pool().slice();
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    if(list.length)start(list.slice(0,4),'mix');
    else practice();
  }

  const question=()=>game.qs[game.at];
  function start(qs,mode,index=-1){
    if($('#practice')) practiceScroll=$('#practice').scrollTop;
    game={qs,mode,index,at:mode==='trail'?data.cursor:0,chain:mode==='trail'?data.chain:0,skips:mode==='trail'?data.deferred:0};
    resetQuestion(mode==='trail');
  }
  function resetQuestion(resume=false){
    const q=question();
    game.review=!!data.hard[q.id]; game.wrong=false; game.phase='answer'; game.trace=false; game.model=false;
    game.pending=null; game.cancelPending=null; game.verdicts=null; game.affirmed=false;
    if(q.type==='write'){
      const stored=resume && data.ink?.id===q.id?data.ink:null;
      game.pages=Array.isArray(stored?.pages)&&stored.pages.length===Array.from(q.answer).length?stored.pages:Array.from(q.answer,()=>[]);
      game.tracePages=Array.isArray(stored?.tracePages)&&stored.tracePages.length===Array.from(q.answer).length?stored.tracePages:Array.from(q.answer,()=>[]);
      game.page=stored?.page||0;
      if(!Number.isInteger(game.page)||game.page<0||game.page>=game.pages.length)game.page=0;
      // Older saves have no `trace` field and correctly reopen as free writing.
      game.trace=!!stored?.trace&&traceAvailable();
    }
    lesson();
  }
  function checkpoint(){
    if(game?.mode!=='trail'||question()?.type!=='write') return;
    const hasFree=game.pages.some(p=>p.length), hasTrace=game.tracePages?.some(p=>p.length);
    // Never store pending ink or verdicts. A resumed answer needs a new submission.
    data.ink=hasFree||hasTrace||game.trace?{id:question().id,pages:game.pages,tracePages:game.tracePages,page:game.page,trace:!!game.trace}:null;
    save();
  }
  function quit(){
    const trail=game.index>=0;
    checkpoint();
    if(trail) map(game.mode==='trail'); else practice(true);
  }
  const flag=()=>btn('flag',I('flag'),'round flag'+(data.hard[question().id]?' marked':''),'にがての旗',`aria-pressed="${!!data.hard[question().id]}"`);
  function mark(on){
    const id=question().id;
    // Keep a flag deliberately added during this lesson for next time.
    if(on){data.hard[id]=true;game.review=false}else delete data.hard[id];
    if($('.flag')) $('.flag').outerHTML=flag();
    save();
  }
  function lesson(){
    toast('');
    const q=question(), w=q.type==='write', comparing=game.phase==='compare';
    const note={read:'線のところの読みかたは？',compound:'熟語の組み立ては？',connect:'どの言葉が入るかな？'};
    const title=game.index>=0&&game.mode!=='try'?'ステージ '+(game.index+1):'練習';
    const caption=game.skips&&game.mode==='trail'
      ?btn('restart',title+'・やり直す'+I('repeat'),'restart','あとでがあるよ。はじめからやり直す')
      :'<b>'+title+' ・ '+labels[q.type]+'</b>';
    app.innerHTML=`<div class="lesson scroll ${q.type} ${comparing?'compare':''}">
      <header class="bar">${btn('quit',I('close'),'round','もどる')}
      <div class="meter"><div>${caption}<span>${game.at+1}/${game.qs.length}</span></div>
      <div class="tracks ${game.skips?'pending':''}">${join(game.qs,(_,j)=>`<i class="${j<game.at?'filled':j===game.at?'on':''}"></i>`)}</div></div>${flag()}${audioButton()}</header>
      <div class="lessonbody">
        ${!w?`<p class="instruction">${note[q.type]}</p>`:''}
        <h2 class="prompt ${q.prompt.length>11?'long':''}">${prompt(q)}</h2>
        ${w?comparing?comparison():desk():quiz(q)}
      </div></div>`;
    if(w && !comparing) attachPad();
    else if(comparing) {
      document.querySelectorAll('.mine').forEach((c,i)=>paint(c,game.pages[i]));
      document.querySelectorAll('.reference').forEach((c,i)=>{
        const template=templatesFor(i);
        if(template?.length)paintGuide(c,template,(game.verdicts[i].stroke||0)-1,true);
        else c.replaceWith(c.textContent);
      });
    }
    else if(q.type==='read') {
      $('#kana').addEventListener('keydown',e=>{
        if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){ e.preventDefault(); checkReading(); }
      });
      $('#kana').addEventListener('input',()=>$('#submit').disabled=!$('#kana').value.trim());
    }
  }
  function desk(){
    return `<div class="letterbar"></div>
      <div class="pad gridpaper"><span id="ghost"></span><canvas id="traceGuide" aria-hidden="true"></canvas><canvas id="ink" aria-label="指で一文字を書くところ"></canvas></div>
      <div class="tools modes">${btn('undo',I('undo')+'もどす')}${btn('clear',I('clear')+'けす')}${btn('free',I('pencil')+'自由に書く','mode')}${btn('model',I('book')+'お手本','mode')}${btn('trace',I('trace')+'なぞる（判定）','mode')}</div>
      <div class="actions">${btn('skip',I('flag')+'あとで','quiet')}${btn('compare','判定する','primary','','id="compare" disabled')}</div>`;
  }
  function templatesFor(page=game.page){
    const ch=Array.from(question().answer)[page];
    return strokes?.get?.(ch)||null;
  }
  function traceAvailable(){ return Array.from(question().answer).every(ch=>strokes?.get?.(ch)); }
  function activePages(){ return game.trace?game.tracePages:game.pages; }
  function pageDone(page=game.page){
    const template=templatesFor(page), lines=game.tracePages?.[page]||[];
    // Exact equality makes an accidental extra line unable to pass a letter.
    return !!template&&lines.length===template.length;
  }
  function cancelPending(){ game?.cancelPending?.(); }
  function syncDesk(){
    const {page,pages,trace,model}=game, chars=Array.from(question().answer), active=activePages();
    const available=traceAvailable();
    $('.letterbar').innerHTML=`<small>${trace?'<span class="miniGuide">'+dog()+'</span>なぞる（１画ずつ） <a class="traceCredit" href="strokes-license.txt">KanjiVGの字形データ</a>':model?'<span class="miniGuide">'+dog()+'</span>お手本':pages.length===1?'自由に書こう':(page+1)+'文字目'}</small>`+
      join(chars,(ch,j)=>btn('page:'+j,trace?(pageDone(j)?I('check'):j+1):(model?esc(ch):pages[j].length?I('pencil'):j+1),j===page?'chosen':'',(j+1)+'文字目'));
    $('#ghost').textContent=!trace&&model?chars[page]:'';
    $('#ghost').hidden=trace||!model;
    const traceButton=$('[data-go="trace"]');
    traceButton.setAttribute('aria-pressed',trace);
    traceButton.classList.toggle('active',trace);
    traceButton.disabled=!available;
    traceButton.title=available?'':'この字形のなぞりデータは、まだありません';
    const modelButton=$('[data-go="model"]');
    modelButton.setAttribute('aria-pressed',model);
    modelButton.classList.toggle('active',model);
    const freeButton=$('[data-go="free"]');
    freeButton.setAttribute('aria-pressed',!trace&&!model);
    freeButton.classList.toggle('active',!trace&&!model);
    const empty=!active[page].length;
    $('[data-go="undo"]').disabled=empty;
    $('[data-go="clear"]').disabled=empty;
    const done=trace&&pageDone();
    const next=trace&&chars.some((_,i)=>i!==page&&!pageDone(i));
    const action=trace?(done?(next?'traceNext':'traceDone'):'traceWait'):'compare';
    const label=trace?(done?(next?'つぎの字':'できた'):'この１画をなぞろう'):(pages.length>1&&pages.some(p=>!p.length)?'つぎの字':'判定する');
    $('#compare').dataset.go=action;
    $('#compare').disabled=trace?!done:empty;
    $('#compare').innerHTML=label+I('next');
  }
  // Ink is stored as normalized coordinates, never a screenshot or device pixels.
  function paint(canvas,strokes,pending=null,trace=false){
    const w=Math.round(canvas.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1));
    if(!w) return;
    if(canvas.width!==w || canvas.height!==w){canvas.width=w;canvas.height=w}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(w/1000,0,0,w/1000,0,0);
    ctx.clearRect(0,0,1000,1000);
    ctx.lineCap=ctx.lineJoin='round'; ctx.lineWidth=21; ctx.strokeStyle='#233f4d';
    function linePath(line,color){
      if(!line?.length)return;
      const [x,y]=line[0];
      ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);
      if(line.length===1)ctx.lineTo(x+.1,y);
      for(let i=1;i<line.length-1;i++){
        const [a,b]=line[i],[c,d]=line[i+1];
        ctx.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);
      }
      ctx.lineTo(...line[line.length-1]);ctx.stroke();
    }
    for(const line of strokes)linePath(line,'#233f4d');
    // This is only a visual preview. Trace progress is stored after judging.
    linePath(pending,trace?'#087b6e':'#233f4d');
  }
  function paintGuide(canvas,templates,active,review=false){
    if(!canvas||!templates)return;
    const w=Math.round(canvas.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1));
    if(!w)return;
    if(canvas.width!==w||canvas.height!==w){canvas.width=w;canvas.height=w}
    const ctx=canvas.getContext('2d');ctx.setTransform(w/1000,0,0,w/1000,0,0);ctx.clearRect(0,0,1000,1000);
    templates.forEach((line,i)=>{
      if(!line?.length)return;
      const on=i===active;ctx.beginPath();ctx.moveTo(...line[0]);
      for(let j=1;j<line.length;j++)ctx.lineTo(...line[j]);
      ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=on?31:20;
      ctx.strokeStyle=review?(on?'#cf581c':'#037c70'):(on?'#18a994':'#bcded5');
      ctx.globalAlpha=review||on?1:.72;ctx.stroke();
      if(on){
        ctx.globalAlpha=1;ctx.fillStyle='#f7c840';ctx.beginPath();ctx.arc(line[0][0],line[0][1],30,0,Math.PI*2);ctx.fill();
        const tip=line[Math.min(2,line.length-1)], dx=tip[0]-line[0][0],dy=tip[1]-line[0][1],len=Math.hypot(dx,dy)||1;
        const x=line[0][0]+dx/len*72,y=line[0][1]+dy/len*72,a=Math.atan2(dy,dx);
        ctx.fillStyle='#087b6e';ctx.beginPath();ctx.moveTo(x+Math.cos(a)*27,y+Math.sin(a)*27);ctx.lineTo(x+Math.cos(a+2.45)*20,y+Math.sin(a+2.45)*20);ctx.lineTo(x+Math.cos(a-2.45)*20,y+Math.sin(a-2.45)*20);ctx.closePath();ctx.fill();
      }
    });ctx.globalAlpha=1;
  }
  function drawCurrent(){
    if(!$('#ink'))return;
    const accepted=activePages()[game.page];
    paint($('#ink'),accepted,game.pending,game.trace);
    const guide=$('#traceGuide');
    guide.hidden=!game.trace;
    if(game.trace)paintGuide(guide,templatesFor(),accepted.length);
  }
  function attachPad(){
    const pad=$('#ink');
    syncDesk(); drawCurrent();
    let pointer=null,rect,stroke,raf;
    function add(e){
      const xy=(value,start)=>Math.round(Math.max(0,Math.min(1000,(value-start)/rect.width*1000)));
      const x=xy(e.clientX,rect.left),y=xy(e.clientY,rect.top),prev=stroke[stroke.length-1];
      if(!prev||Math.hypot(x-prev[0],y-prev[1])>2)stroke.push([x,y]);
    }
    function redraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=null;if(pad.isConnected&&$('#ink')===pad)drawCurrent()})}
    function abandon(){
      if(pointer!==null){try{if(pad.hasPointerCapture(pointer))pad.releasePointerCapture(pointer)}catch(_){} pointer=null;}
      if(game?.pending){game.pending=null;drawCurrent();syncDesk();}
    }
    // Neither mode commits a line before pointerup, even if a second finger
    // changes the letter or mode, or triggers a checkpoint mid-stroke.
    game.cancelPending=abandon;
    function finish(e){
      if(pointer!==e.pointerId||!pad.isConnected)return;
      const canceled=e.type==='pointercancel'||e.type==='lostpointercapture';
      if(e.type==='pointerup')add(e);
      pointer=null;
      game.pending=null;
      if(canceled){
        drawCurrent();syncDesk();checkpoint();return;
      }
      if(game.trace){
        const accepted=game.tracePages[game.page];
        const template=templatesFor()?.[accepted.length];
        const ok=!!template&&!!strokes?.judgeStroke?.(stroke,template,true);
        if(ok){
          // Commit only after the exact next template has passed its judge.
          accepted.push(stroke);sound('soft');drawCurrent();syncDesk();checkpoint();
          if(pageDone())toast(Array.from(question().answer).length>1?'この字はできたよ！':'ぜんぶなぞれたよ！');
        }else{
          drawCurrent();syncDesk();
          pad.classList.add('trace-miss');
          toast('おしい！ 黄色の丸から、もう一度なぞろう');
          // The delayed work is visual-only and bound to this original pad.
          setTimeout(()=>{if(pad.isConnected&&$('#ink')===pad)pad.classList.remove('trace-miss')},650);
        }
      }else{game.pages[game.page].push(stroke);drawCurrent();syncDesk();checkpoint()}
    }
    function move(e){
      if(pointer!==e.pointerId)return;
      const points=e.getCoalescedEvents?.();
      if(points?.length)points.forEach(add);else add(e);redraw();
    }
    pad.onpointerdown=e=>{
      if(pointer!==null||e.button!==0||!e.isPrimary||game.trace&&pageDone())return;
      e.preventDefault();rect=pad.getBoundingClientRect();pointer=e.pointerId;pad.setPointerCapture(pointer);
      game.pending=stroke=[];
      $('#compare').disabled=true;
      add(e);drawCurrent();
    };
    pad.onpointermove=move;pad.onpointerup=finish;pad.onpointercancel=finish;pad.onlostpointercapture=finish;
    pad.oncontextmenu=e=>e.preventDefault();
  }
  function assessLetter(ch,lines){
    // A missing script, template or incomplete verdict must never award credit.
    try {
      const v=window.MugiFreeJudge?.assess(ch,lines);
      if(v?.ok===true&&v.reason==='ok'&&v.actual===lines.length&&
         v.expected===v.actual&&v.expected===strokes?.get(ch)?.length)return v;
      if(v?.ok===false&&['empty','short','count','direction','order','shape'].includes(v.reason))return v;
    }catch(_){}
    return {ok:false,reason:'unavailable',stroke:null};
  }
  function freeReviewed(){
    return game.phase==='compare'&&!game.trace&&!game.pending&&
      game.verdicts?.length===Array.from(question().answer).length&&
      game.pages?.every(page=>page.length>0)&&
      game.verdicts.every((v,i)=>v&&typeof v.ok==='boolean'&&v.actual===game.pages[i].length);
  }
  function freePassed(){ return freeReviewed()&&game.verdicts.every(v=>v.ok); }
  function canAffirmWriting(){
    // This is a human override for a finished free-writing review, never an
    // escape hatch for blank ink, unavailable judging, tracing, or stale UI.
    return freeReviewed()&&!game.affirmed&&game.verdicts.some(v=>!v.ok)&&
      game.verdicts.every(v=>v.ok||['empty','short','count','direction','order','shape'].includes(v.reason));
  }
  function affirmedWriting(){ return game.affirmed&&freeReviewed(); }
  function submitWriting(){
    if(game?.phase!=='answer'||game.trace||game.pending||question().type!=='write')return;
    const missing=game.pages.findIndex(p=>!p.length);
    if(missing>=0){
      game.page=missing;drawCurrent();syncDesk();checkpoint();return;
    }
    game.verdicts=Array.from(question().answer,(ch,i)=>assessLetter(ch,game.pages[i]));
    if(game.verdicts.some(v=>!v.ok&&v.reason!=='unavailable')){
      game.wrong=true;mark(true);
    }
    game.phase='compare';game.model=false;game.cancelPending=null;
    lesson();
  }
  function hint({reason,stroke,expected,actual}){
    const line=stroke?stroke+'画目':'線';
    switch(reason){
      case 'empty':return '字を書いてね';
      case 'short':return stroke?line+'を長く':'大きく書こう';
      case 'count':return actual<expected?'あと'+(expected-actual)+'画だよ':(actual-expected)+'画 多いよ';
      case 'direction':return line+'の向きを見て';
      case 'order':return stroke?line+'の順番を見て':'書き順を見て';
      case 'shape':return stroke?line+'の形を見て':'線の場所と長さを見て';
      default:return 'あとで試してね';
    }
  }
  function comparison(){
    const ok=freePassed(), unavailable=game.verdicts.some(v=>v.reason==='unavailable');
    const title=ok?'やったね！ 全部正解！':unavailable?'判定できない字があるよ':'おしい！ もう一度書こう';
    const n=game.pages.length;
    return `<div class="compareTitle ${ok?'correct':''}" role="status">${dog(ok)}${title}</div>
      <div class="pairs ${n===1?'solo':''}" style="--n:${n}">
        <div class="pair labels"><span>じぶん</span><span>お手本</span><span>判定</span></div>
        ${join(Array.from(question().answer),(ch,i)=>{
          const v=game.verdicts[i], label=(i+1)+'字目';
          const keep=v.reason==='unavailable';
          const action=(n===1?'':label+(keep?'に':'を'))+(keep?'もどる':'書き直す');
          const verdict=v.ok?`<div class="verdict correct">${I('check')}${label} 正解！</div>`:
            btn('redo:'+i,`<b>${I('pencil')}${action}</b><span>${esc(hint(v))}</span>`,'verdict redo');
          return `<div class="pair">
            <div class="gridpaper"><canvas class="mine" aria-label="${label}に書いた字"></canvas></div>
            <div class="gridpaper glyph"><canvas class="reference" aria-label="お手本：${esc(ch)}">${esc(ch)}</canvas></div>
            ${verdict}</div>`;
        })}
      </div>
      <div class="actions compareActions">${n>1||ok||unavailable||canAffirmWriting()?btn('rewrite',I('repeat')+(n===1?'書き直す':'ぜんぶ書き直す'),'secondary'):''}
      ${canAffirmWriting()?btn('affirm','丸にする','primary','判定結果を正解にしてつぎへ'):''}
      ${ok?btn('pass','つぎへ'+I('next'),'primary'):btn('skip',I('flag')+'あとで','quiet')}</div>`;
  }
  function affirmWriting(){
    if(!canAffirmWriting())return;
    // A parent who affirms a false negative gets the same clean success state
    // as a later correct retry, including removal from the hard list.
    game.affirmed=true;game.wrong=false;delete data.hard[question().id];
    advance(true);
  }
  function rewrite(index){
    if(game.phase!=='compare')return;
    if(index==null)game.pages=game.pages.map(()=>[]);
    else if(game.verdicts[index].reason!=='unavailable')game.pages[index]=[];
    game.phase='answer';game.trace=false;game.model=false;game.verdicts=null;
    game.page=index??0;
    checkpoint();lesson();
  }
  function quiz(q) {
    const read=q.type==='read';
    return `<div class="answers">${read?
      `<input id="kana" lang="ja" type="text" autocapitalize="off" spellcheck="false" autocomplete="off" autocorrect="off" maxlength="24" placeholder="ひらがなで入力" enterkeyhint="done" aria-label="ひらがなで入力">
       ${btn('submit','たしかめる','primary','','id="submit" disabled')}`:
      join(q.options,(label,i)=>btn('choice:'+i,`<b>${i+1}</b><span>${esc(label)}</span>`,'choice'))}
      </div>
      <div id="feedback" aria-live="polite">${btn('reveal',I('hint')+'答えを見る','quiet')}</div>`;
  }
  function checkReading(){
    if(game?.phase!=='answer'||!$('#kana')?.value.trim()) return;
    const kana=$('#kana').value.normalize('NFKC').trim().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    $('#kana').blur(); feedback(kana===question().answer);
  }
  function feedback(ok,index=-1,reveal=false){
    const q=question();
    if(ok||reveal){
      game.phase=ok?'ok':'shown';
      document.querySelectorAll('.answers button,.answers input').forEach(el=>el.disabled=true);
      const correct=$('[data-go="choice:'+q.options?.indexOf(q.answer)+'"]');
      correct?.classList.add('right');
    } else if(index>=0){
      const b=$('[data-go="choice:'+index+'"]');
      b.disabled=true; b.classList.add('miss');
    }
    if(!ok){game.wrong=true;mark(true)}
    else {
      // Save the fanfare for the last Next button rather than stacking two jingles.
      if(game.at+1<game.qs.length||game.skips||game.index<0&&game.qs.length<4)sound('good');
      burst()
    }
    $('#feedback').innerHTML=ok?
      `<strong>そのとおり！</strong>${btn('pass','つぎへ'+I('next'),'primary')}`:
      reveal?`<strong>答え：${esc(q.answer)}</strong><div class="actions">${btn('skip','あとで練習','quiet')}${btn('retry','もう一度','primary')}</div>`:
      `<span>もう一度、考えてみよう</span>${btn('reveal',I('hint')+'答えを見る','quiet')}`;
    $('#feedback').scrollIntoView({block:'nearest'});
  }
  function advance(passed){
    if(!game||game.phase==='finish')return;
    const q=question(), g=game;
    if(passed){
      // The results screen alone is not a pass. Tracing has a separate gate.
      const traced=q.type==='write'&&g.phase==='answer'&&g.trace&&!g.pending&&Array.from(q.answer).every((_,j)=>pageDone(j));
      if(q.type==='write'?(!traced&&!freePassed()&&!affirmedWriting()):g.phase!=='ok')return;
      data.done[q.id]=(data.done[q.id]||0)+1;
      if(g.review&&!g.wrong)delete data.hard[q.id];
      g.chain++;
    } else {mark(true); g.skips++;g.chain=0}
    const last=++g.at===g.qs.length;
    if(g.mode==='trail'){
      data.ink=null;data.cursor=last?0:g.at;data.chain=last?0:g.chain;
      data.deferred=last?0:g.skips;
      if(last&&g.skips===0)data.front++;
    }
    if(last) return finish();
    save();
    resetQuestion();
    if(!passed&&g.mode==='trail')toast('「あとで」は にがてに入れたよ');
    if(passed){
      if(q.type==='write'){sound('good');burst()}
      if(g.chain>1)toast(g.chain+'問 つづけてできた！');
    }
  }
  function finish(){
    toast('');
    const g=game, trail=g.mode==='trail', stage=g.index>=0;
    const complete=g.skips===0;
    // Every numbered attempt, including previews and replays, has one fixed mineral.
    // A practice sample shorter than a full four-question mix earns praise, not a gem.
    const found=complete&&(stage||(g.mode==='mix'&&g.qs.length===4));
    const summit=trail&&complete&&data.front===stones.length;
    const prize=stage?mineralAt(g.index):mineralAt(total()*5+1);
    const [name,kana]=minerals[prize], fresh=!data.gems[prize];
    if(found)data.gems[prize]++;
    save();
    g.phase='finish';
    const title=summit?'山のてっぺんだ！':!complete?'よくがんばったね！':!found?'できたね！':fresh?'新しい石だ！':'石を見つけたよ！';
    const label=stage?'ステージ '+(g.index+1)+(g.mode==='try'?'の練習':g.mode==='again'?'の おさらい':'の石'):'れんしゅう';
    const next=!complete?'はじめから もう一度':trail?(summit?'地図にもどる':'つぎの石へ'):g.mode==='mix'?'もっと練習':'もう一度';
    const note=!complete?(stage?'「あとで」があるよ。<br>ぜんぶできたら、石が見つかるよ！':'「あとで」は にがてに入れたよ。<br>むぎと いっしょに またやろう！')
      :g.mode==='try'?'本番は 地図の順にすすもう！':g.chain>1?g.chain+'問 つづけてできたね！':'むぎと また練習しよう！';
    app.innerHTML=`<section class="result scroll"><div>
      <p>${label} ・ ${g.qs.length}問 ${trail&&complete?'クリア！':'おしまい'}</p><h1>${title}</h1>
      <div class="hero">${dog(found)}</div>
      ${found?`<div class="prize">${J(prize)}<span><small>${kana}</small><b>${name}</b></span><strong>+1</strong></div>`
        :complete?`<div class="praise">${P('paw')}${g.qs.length}問 できたよ！</div>`:''}
      <p>${note}</p>
      ${btn('continue',next+I('next'),'primary')}
      <div class="actions">${btn(trail&&complete?'repeat':'quit',trail&&complete?'もう一度':stage?'地図にもどる':'もどる','quiet')}${btn('album',P('album')+'石ずかん','quiet')}</div>
      </div></section>`;
    if(found){sound('win');burst(true)}
    else if(complete&&g.qs[g.qs.length-1].type==='write'){sound('good');burst()}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-go]');
    if(!b){if(e.target.classList.contains('veil'))dismiss();return}
    if(b.disabled||overlay.childElementCount&&!overlay.contains(b))return;
    const [action,arg]=b.dataset.go.split(':'), i=Number(arg);
    if(overlay.childElementCount)dismiss();
    if(action!=='sound')toast('');
    if(['stone','filter','level','regions','practice','album','single','mix','gem','map'].includes(action)) sound();
    if(['compare','model','trace','page','redo','rewrite','retry'].includes(action))sound('soft');
    switch(action){
      case 'dismiss':break;
      case 'map':map();break;
      case 'practice':practice();break;
      case 'album':album();break;
      case 'gem':mineral(i);break;
      case 'regions':routeList();break;
      case 'place':if(!$('#map'))map();place(i,true);break;
      case 'locate':place(now(),true);break;
      case 'stone':stone(i);break;
      case 'sound':
        data.sound=!data.sound; save(); b.outerHTML=audioButton();
        if(data.sound)sound();else hush(true);
        toast(data.sound?'音をつけたよ':'音を消したよ');break;
      case 'filter':filter=arg;practice();break;
      case 'level':level=i;practice();break;
      case 'single':start([book.find(q=>q.id===arg)],'single');break;
      case 'mix':mix();break;
      case 'try':start(stones[i],'try',i);break;
      case 'flag':mark(!data.hard[question().id]);toast(data.hard[question().id]?'にがてに入れたよ':'旗をはずしたよ');break;
      case 'quit':cancelPending();quit();break;
      case 'model':cancelPending();game.model=!game.model;if(game.model)game.trace=false;syncDesk();drawCurrent();checkpoint();break;
      case 'free':cancelPending();game.trace=false;game.model=false;syncDesk();drawCurrent();checkpoint();break;
      case 'trace':
        if(!traceAvailable()){toast('この字のなぞりデータは、まだありません');break}
        cancelPending();game.trace=!game.trace;game.model=false;syncDesk();drawCurrent();checkpoint();break;
      case 'undo':case 'clear':case 'page':
        cancelPending();
        if(action==='undo')activePages()[game.page].pop();
        else if(action==='clear')activePages()[game.page]=[];
        else game.page=i;
        drawCurrent();syncDesk();checkpoint();break;
      case 'traceWait':toast('黄色の丸から、１画ずつなぞろう');break;
      case 'traceNext':{
        cancelPending();
        const next=Array.from(question().answer).findIndex((_,j)=>j!==game.page&&!pageDone(j));
        if(next>=0){game.page=next;drawCurrent();syncDesk();checkpoint()}
        break;
      }
      case 'traceDone':
        cancelPending();
        if(!game.pending&&Array.from(question().answer).every((_,j)=>pageDone(j)))advance(true);
        break;
      case 'compare':submitWriting();break;
      case 'affirm':affirmWriting();break;
      case 'redo':rewrite(i);break;
      case 'rewrite':rewrite();break;
      case 'restart':
        modal('<h2>はじめからやる？</h2><p>「あとで」があるよ。<br>ぜんぶできると石がもらえるよ。<br>この石の１問目にもどるよ。</p>'+
          btn('restartTrail','１問目からやり直す','primary')+btn('dismiss','つづきを練習する','quiet'),'やり直す');break;
      case 'restartTrail':
        data.cursor=data.deferred=data.chain=0;data.ink=null;save();
        start(game.qs,'trail',game.index);break;
      case 'retry':resetQuestion();break;
      case 'submit':checkReading();break;
      case 'choice':feedback(question().options[i]===question().answer,i);break;
      case 'reveal':feedback(false,-1,true);break;
      case 'pass':advance(true);break;
      case 'skip':cancelPending();advance(false);break;
      case 'repeat':start(game.qs,'again',game.index);break;
      case 'continue':
        if(game.mode==='trail'&&game.skips)start(game.qs,'trail',game.index);
        else if(game.mode==='trail')map();
        else if(game.mode==='mix'&&!game.skips)mix();
        else start(game.qs,game.mode,game.index);
    }
  });
  map();
})();

