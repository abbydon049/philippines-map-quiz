const $=id=>document.getElementById(id)
const icons={
moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
speaker:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',
chart:'M4 19V12M11 19V5M18 19V9',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3M12 17h.01',
map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
pin:'M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
skip:'M5 5l11 7-11 7zM19 5v14',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
fit:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5'}
document.querySelectorAll('i').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i.dataset.i]+'"/></svg>')
maps.push(barangays.filter(x=>x[3]=='Bgy'))
const all=new Map(maps.flat().map(x=>[x[0],x])),level=$('level'),area=$('area'),land=$('land'),svg=$('map'),NS=svg.namespaceURI
const groups=['Luzon','Visayas','Mindanao']
function group(x){let n=x[0]/1e8;return groups[[6,7,8,18].includes(n)?1:[9,10,11,12,15,16,19].includes(n)?2:0]}
const region=x=>all.get(x[2]),name=x=>x[1].replace(/^Region [IVX-]+A? \((.*)\)$/,'$1').replace('Bangsamoro Autonomous Region In Muslim Mindanao (BARMM)','BARMM').replace('Cordillera Administrative Region (CAR)','Cordillera (CAR)').replace('National Capital Region (NCR)','Metro Manila (NCR)').replace(' (Not a Province)','')
function label(x){return x[3]=='City'||x[3]=='Mun'?name(x)+', '+(region(x)[3]=='Dist'?'Metro Manila':name(region(x))):name(x)}
let l,pool,questions,index,answers,answered,hinted,stats={},paths=new Map(),missed=[],fresh=true
let selection
function configure(){
 l=level.selectedIndex
 $('search').hidden=l<2; $('only').hidden=l!==2
 area.replaceChildren()
 const option=(label,id,parent=area)=>parent.append(new Option(label,id))
 const section=title=>{let g=document.createElement('optgroup');g.label=title;area.append(g);return g}
 if(l<3)option('All Philippines','all')
 if(l<2)groups.forEach(g=>option(g,g))
 if(l===1||l===2){
 let g=section('Regions')
 for(let r of maps[0])if(l===2||maps[1].some(x=>x[3]=='Prov'&&region(x)==r))option(name(r),r[0],g)
 }
 if(l===2||l===3){
 const sorted=list=>list.slice().sort((a,b)=>name(a).localeCompare(name(b)))
 if(l===2){let g=section('Provinces & districts');sorted(maps[1]).forEach(x=>option(name(x),x[0],g))}
 else for(let p of sorted(maps[1])){
 let g=section(name(p))
 sorted(maps[2].filter(x=>region(x)==p)).forEach(x=>option(name(x),x[0],g))
 }
 area.value=l===2?1300000000:maps[2].find(x=>x[1].includes('Quezon City')||x[1]=='City of Quezon'&&region(x)[3]=='Dist')?.[0]||maps[2][0][0]
 }
 refresh()
}
const theme=$('theme')
function setDark(dark){
 document.documentElement.classList.toggle('dark',dark)
 theme.setAttribute('aria-pressed',String(dark))
 theme.title=dark?'Switch to light mode':'Switch to dark mode'
}
setDark(false)
try{setDark(localStorage.getItem('pulo.theme')==='dark')}catch{}
theme.onclick=()=>{
 const dark=theme.getAttribute('aria-pressed')!=='true'
 setDark(dark)
 try{localStorage.setItem('pulo.theme',dark?'dark':'light')}catch{}
}
function refresh(){
 let a=area.value
 const mode=l===2&&$('cities').checked?'cities':'all'
 selection=[l,a,mode].join(':')
 stats={}
 try{stats=JSON.parse(localStorage.getItem('pulo.progress:'+selection))||{}}catch{}
 let shapes=maps[l].filter(x=>{
 if(a=='all')return true
 while(x){if(x[0]==a)return true;if(!x[2])return group(x)==a;x=region(x)}
 return false})
 pool=shapes.filter(x=>l===1?x[3]=='Prov':l===2&&$('cities').checked?x[3]=='City':true)
 paths.clear();land.replaceChildren()
 land.classList.toggle('dense',shapes.length>100)
 for(let x of shapes){
 let path=document.createElementNS(NS,'path')
 path.setAttribute('d',x[4])
 path.setAttribute('class',pool.includes(x)?'active':'inactive')
 path.unit=x;paths.set(x,path);land.append(path)
 }
 start()
}
function start(list=pool){
 let copy=list.slice()
 for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 const wins=x=>stats[x[0]]?.wins||0
 copy.sort((a,b)=>wins(a)-wins(b))
 if(fresh&&!Object.keys(stats).length){let first=copy.findIndex(x=>name(x)=='Central Visayas');if(first>=0)[copy[0],copy[first]]=[copy[first],copy[0]]}
 fresh=false
 questions=copy.slice(0,10);answers=[];index=0;missed=[];ask()
}
let records={}
try{records=JSON.parse(localStorage.getItem('pulo.rounds'))||{}}catch{}
function showResults(){
 const score=answers.filter(Boolean).length
 // Legacy length-only records can't be attributed to a study selection.
 const key=selection+':'+questions.length
 const previous=records[key]
 const recent=[score,...(previous?.recent||[])].slice(0,3)
 const best=Math.max(score,previous?.best||0)
 records[key]={recent,best}
 try{localStorage.setItem('pulo.rounds',JSON.stringify(records))}catch{}
 $('roundScore').textContent=score
 $('average').textContent=(recent.reduce((a,b)=>a+b,0)/recent.length).toFixed(1)
 $('highScore').textContent=best
 $('roundResults').showModal()
}
$('replay').onclick=()=>{$('roundResults').close();start()}
function progress(){
 $('counter').textContent=questions.length?'Question '+Math.min(index+1,questions.length)+' of '+questions.length:'No matching places'
 $('score').textContent=answers.filter(Boolean).length+' correct'
 $('track').innerHTML=questions.map((x,i)=>'<span class="'+(i<answers.length?answers[i]?'win':'loss':i===index?'current':'')+'"></span>').join('')
}
const actions=document.querySelector('.actions')
let audio,master
const volume=$('volume'),speaker=$('speaker')
try{
 const saved=localStorage.getItem('pulo.sfxVolume')
 if(saved!==null && saved.trim() && +saved>=0 && +saved<=200)volume.value=saved
}catch{}
function updateVolume(){
 const value=volume.value+'%'
 $('percent').textContent=value
 volume.setAttribute('aria-valuetext',value)
 if(master)master.gain.setTargetAtTime(volume.value/100,audio.currentTime,0.005)
}
updateVolume()
volume.oninput=()=>{
 updateVolume()
 try{localStorage.setItem('pulo.sfxVolume',volume.value)}catch{}
}
function showVolume(open){
 $('volumePanel').hidden=!open
 speaker.setAttribute('aria-expanded',String(open))
 if(open)volume.focus()
}
speaker.onclick=()=>showVolume($('volumePanel').hidden)
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
 if(!$('sound').contains(e.target))showVolume(false)
})
$('sound').onkeydown=e=>{
 if(e.key==='Escape'){showVolume(false);speaker.focus()}
}
function setupAudio(){
 audio=new AudioContext()
 master=audio.createGain()
 master.gain.value=volume.value/100
 // Leave headroom at 200% before applying a soft ceiling above 0.85.
 const headroom=audio.createGain(),limit=audio.createWaveShaper()
 headroom.gain.value=0.5
 limit.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/1024-2
  return Math.abs(x)<=0.85?x:Math.sign(x)*(0.85+0.15*Math.tanh((Math.abs(x)-0.85)/0.15))
 })
 master.connect(headroom).connect(limit).connect(audio.destination)
 for(const clip of Object.values(clips))audio.createMediaElementSource(clip).connect(master)
}
const clips={correct:new Audio('correct_pop.mp3'),wrong:new Audio('wrong_zap.mp3')}
const melodies={
 complete:{peak:0.15,notes:[392,494,587,784]},
 perfect:{peak:0.15,notes:[523,659,784,1047,1319]}
}
function playCue(cue){
 try{
  if(!audio)setupAudio()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const clip=clips[cue]
  if(clip){
   clip.currentTime=0
   clip.play().catch(()=>{})
   return
  }
  const start=audio.currentTime
  const {peak,notes}=melodies[cue]
  notes.forEach((frequency,i)=>{
   const note=audio.createOscillator(),gain=audio.createGain()
   const t=start+i*0.105
   note.frequency.value=frequency
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(peak,t+0.012)
   gain.gain.exponentialRampToValueAtTime(0.0001,t+0.28)
   note.connect(gain).connect(master)
   note.start(t)
   note.stop(t+0.29)
  })
 }catch{} // Audio may be unavailable. Keep the quiz playable.
}
function ask(){
 answered=false;hinted=false
 for(let p of paths.values())p.classList.remove('right','wrong','corrected')
 fit();progress()
 let q=questions[index]
 actions.hidden=!q;$('next').hidden=!!q||!questions.length
 document.querySelector('.prompt').hidden=!q
 $('message').textContent=''
 $('target').textContent=q?name(q):questions.length?'Round complete':'No cities here'
 if(!q){
 answered=true
 if(questions.length){
 playCue(missed.length?'complete':'perfect')
 showResults()
 }
 $('message').textContent=questions.length?(missed.length?'Review '+missed.length+' missed or assisted '+(missed.length===1?'place.':'places.'):'Perfect round! Try another area or level.'):'Turn off Cities only or choose a different area.'
 $('next').textContent=missed.length?'Review places':'New round'
 }else if(l===2&&pool.some(x=>x!==q&&name(x)==name(q)))$('message').textContent=name(region(q))
}
function answer(x){
 if(answered||x&&!pool.includes(x))return
 answered=true
 let q=questions[index],ok=q===x
 if(x)playCue(ok?'correct':'wrong')
 answers.push(ok);if(!ok||hinted)missed.push(q)
 let s=stats[q[0]]??={attempts:0,wins:0};s.attempts++;if(ok&&!hinted)s.wins++
 try{localStorage.setItem('pulo.progress:'+selection,JSON.stringify(stats))}catch{}
 paths.get(q).classList.add(ok?'right':'corrected')
 if(x&&!ok)paths.get(x).classList.add('wrong')
 $('message').textContent=(ok?'Correct! ':x?'You picked '+label(x)+'. ':'Skipped. ')+(l===0?q[1]:l===1?name(region(q)):l===2?label(q):label(region(q)))+(ok?'':' • Answer in green')
 progress();actions.hidden=true;$('next').hidden=false;$('next').textContent=index+1===questions.length?'See results':'Next question  →'
 if(!ok)returnToMap()
}
$('next').onclick=()=>{if(index>=questions.length)start(missed.length?missed:pool);else{index++;ask()}}
$('hint').onclick=()=>{
 hinted=true;let q=questions[index],p=region(q)
 $('message').textContent=(l===0?group(q):l===1||l===2?name(p):label(p))+' · Look near the center of the map.'
 focusPlace(q,5)
}
$('skip').onclick=()=>answer(null)
$('restart').onclick=()=>start()
level.onchange=configure;area.onchange=$('cities').onchange=refresh
let k=1,base=1,tx=0,ty=0
let fitX,fitY,fitWidth,fitHeight,returnFrame
function returnToMap(){
 const start=performance.now(),scale=k,x=tx,y=ty
 // Feedback can change the map height on phones before ResizeObserver runs.
 if(svg.clientWidth!==fitWidth||svg.clientHeight!==fitHeight)fit()
 if(scale===base&&x===fitX&&y===fitY)return
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return fit()
 k=scale;tx=x;ty=y;render()
 function step(now){
  const t=Math.max(0,(now-start)/550)
  if(t>=1){k=base;tx=fitX;ty=fitY;render();return}
  const ease=t*t*(3-2*t)
  // Interpolate scale geometrically for a steady return even from deep zoom.
  k=scale*(base/scale)**ease
  const fraction=scale===base?ease:(k-scale)/(base-scale)
  tx=x+(fitX-x)*fraction;ty=y+(fitY-y)*fraction
  render()
  returnFrame=requestAnimationFrame(step)
 }
 returnFrame=requestAnimationFrame(step)
}
function render(){$('world').setAttribute('transform','translate('+tx+' '+ty+') scale('+k+')')}
function frame(b,factor){
 let w=svg.clientWidth,h=svg.clientHeight
 k=Math.min(w/(b.width*factor),h/(b.height*factor))
 tx=w/2-k*(b.x+b.width/2);ty=h/2-k*(b.y+b.height/2);render()
}
function fit(){
 cancelAnimationFrame(returnFrame)
 if(!paths.size)return
 fitWidth=svg.clientWidth;fitHeight=svg.clientHeight
 frame(land.getBBox(),1.11);base=k;fitX=tx;fitY=ty
 $('seas').innerHTML=area.value==='all'?[[65000,571000,'West Philippine Sea'],[1140000,736000,'Philippine Sea'],[476000,1350000,'Sulu Sea'],[790000,1710000,'Celebes Sea']].map(([x,y,t])=>'<text transform="translate('+x+' '+y+') scale('+Math.min(2750,1/k)+')">'+t+'</text>').join(''):''
}
function focusPlace(q,n){
 const b=paths.get(q).getBBox()
 frame(b,n)
 const next=Math.max(base,Math.min(k,base*160))
 tx=svg.clientWidth/2-next*(b.x+b.width/2);ty=svg.clientHeight/2-next*(b.y+b.height/2);k=next;render()
}
function zoom(f,x=svg.clientWidth/2,y=svg.clientHeight/2){
 cancelAnimationFrame(returnFrame)
 f=Math.min(Math.max(k*f,base*.75),base*200)/k
 tx=x-(x-tx)*f;ty=y-(y-ty)*f;k*=f;render()
}
$('plus').onclick=()=>zoom(1.5);$('minus').onclick=()=>zoom(1/1.5);$('fit').onclick=fit
svg.onwheel=e=>{e.preventDefault();let r=svg.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)}
let fingers=new Map(),drag=false,down
svg.onpointerdown=e=>{
 if(e.button!==0)return
 svg.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);down=e;drag=fingers.size>1
}
const dist=()=>{let [a,b]=fingers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
svg.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return
 if(!drag&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<5)return
 drag=true
 cancelAnimationFrame(returnFrame)
 let d=fingers.size===2?dist():0
 fingers.set(e.pointerId,e)
 if(d){let [a,b]=fingers.values(),r=svg.getBoundingClientRect();zoom(dist()/d,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top)}
 else{tx+=e.clientX-p.clientX;ty+=e.clientY-p.clientY;render()}
}
svg.onpointerup=e=>{if(fingers.delete(e.pointerId)&&!drag&&down.target.unit)answer(down.target.unit)}
svg.onpointercancel=e=>{drag=true;fingers.delete(e.pointerId)}
new ResizeObserver(()=>{
 if(svg.clientWidth===fitWidth&&svg.clientHeight===fitHeight)return
 fit()
 if(index<questions.length&&hinted&&(!answered||answers[index]))focusPlace(questions[index],5)
}).observe(svg)
function show(html){document.querySelector('article').innerHTML=html;$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('help').onclick=()=>show('<h2>How to play</h2><p>Choose a level and study area. Tap the place named in the question. Each round covers up to 10 different places.</p><p>Drag to pan, scroll or pinch to zoom. Use the fit button to return to the whole area. Gray areas are outside the quiz.</p><p>Hints center the target. A correct answer with a hint counts in the round. Missed, skipped and assisted places come back for review.</p><small>Province groupings include independent cities for geographic study. NCR districts are available as study areas. Boundaries are simplified and some barangays lack mapped shapes. Data from <a href="https://github.com/faeldon/philippines-json-maps" target="_blank">Philippines JSON Maps</a>, PSGC Q3 2026. Adapted from NAMRIA and PSA via OCHA COD-AB, <a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank">CC BY 3.0 IGO</a>.</small>')
$('stats').onclick=()=>{
 const title=l===2&&$('cities').checked?'Cities only':level.selectedOptions[0].text
 const count=pool.filter(x=>stats[x[0]]?.wins).length
 show('<h2>My progress</h2><p><b>'+area.selectedOptions[0].text+' · '+title+'</b></p><p>'+count.toLocaleString()+' of '+pool.length.toLocaleString()+' places identified correctly without a hint.</p><small>Each study selection keeps its own progress on this browser.</small>')
}
configure()
$('search').onclick=()=>{
 show('<h2>Find a study area</h2><input id="query" type="search" aria-label="Search" placeholder="Type a place name"><div id="results"></div>')
 let input=$('query'),results=$('results')
 const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const choices=Array.from(area.options,o=>[o,normalize(o.text+' '+(o.parentElement.label||''))])
 input.oninput=()=>{
  results.replaceChildren()
  let terms=normalize(input.value).trim().split(/\s+/)
  for(let [o,text] of choices){
   if(!terms.every(word=>text.includes(word)))continue
   let b=document.createElement('button'),s=document.createElement('small')
   b.textContent=o.text;s.textContent=o.parentElement.label||''
   b.append(s);b.onclick=()=>{area.value=o.value;$('modal').close();refresh()}
   results.append(b)
  }
  results.scrollTop=0
  if(!results.childElementCount)results.textContent='No matching area'
 }
 input.oninput();input.focus()
}
