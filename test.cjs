const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.context().setOffline(true)
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.played=[]
  window.addEventListener('load',()=>Object.values(clips).forEach(clip=>clip.onplaying=()=>played.push(clip.currentSrc)))
  window.notes=[]
  window.peaks=[]
  const ramp=AudioParam.prototype.linearRampToValueAtTime
  AudioParam.prototype.linearRampToValueAtTime=function(...args){
   peaks.push(args[0])
   return ramp.apply(this,args)
  }
  const start=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...args){
   notes.push(this.frequency.value)
   return start.apply(this,args)
  }
 })
 const checkClip=async file=>{
  await p.waitForFunction(()=>played.length>0)
  assert.deepEqual(await p.evaluate(()=>played.splice(0)),['data:audio/mpeg;base64,'+require('fs').readFileSync(file,'base64')])
 }
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Pulo.html').href)
 await p.waitForTimeout(300)
 const xy=await p.evaluate(()=>{
 const path=paths.get(questions[0]),r=path.getBoundingClientRect()
 for(let y=r.top;y<r.bottom;y+=2)for(let x=r.left;x<r.right;x+=2)if(document.elementFromPoint(x,y)===path)return [x,y]
 })
 await p.mouse.click(...xy)
 assert.equal(await p.textContent('#score'),'1 correct')
 const fill=selector=>p.locator('#land '+selector).first().evaluate(el=>getComputedStyle(el).fill)
 assert.equal(await fill('.right'),'rgb(0, 108, 81)')
 await checkClip('correct_pop.mp3')
 await p.click('#next')
 for(let i=1;i<10;i++){await p.click('#skip');await p.click('#next')}
 assert.equal(await p.textContent('#target'),'Round complete')
 assert.equal(await p.isVisible('#roundResults'),true)
 assert.equal(await p.textContent('#roundScore'),'1')
 assert.equal(await p.textContent('#average'),'1.0')
 await p.click('#roundResults button:text("Close")')
 assert.deepEqual(await p.evaluate(()=>notes.splice(0)),[392,494,587,784])
 assert.deepEqual(await p.evaluate(()=>peaks),[0.15,0.15,0.15,0.15])
 await p.click('#next')
 assert.equal(await p.textContent('#counter'),'Question 1 of 9')
 await p.reload()
 assert.equal(await p.evaluate(()=>Object.keys(stats).length),10)
 for(const score of [8,4,0]){
  await p.evaluate(n=>{
   while(index<questions.length){
    answer(index<n?questions[index]:null)
    $('next').click()
   }
  },score)
  assert.equal(await p.textContent('#roundScore'),String(score))
  assert.equal(await p.textContent('#highScore'),'8')
  assert.equal(await p.textContent('#average'),({8:'4.5',4:'4.3',0:'4.0'})[score])
  await p.click('#replay')
  assert.equal(await p.textContent('#counter'),'Question 1 of 10')
 }
 await p.reload()
 await p.selectOption('#level',{index:2})
 await p.check('#cities')
 assert.equal(await p.evaluate(()=>pool.length),16)
 await p.click('#search')
 await p.fill('#query','Cebu')
 await p.locator('#results button').first().click()
 assert.deepEqual(await p.evaluate(()=>[area.selectedOptions[0].text,pool.length]),['Cebu',9])
 await p.selectOption('#level',{index:3})
 await p.click('#search')
 await p.fill('#query','pasig')
 await p.locator('#results button').first().click()
 assert.equal(await p.evaluate(()=>pool.length),30)
 await p.click('#hint')
 await p.evaluate(()=>{answer(pool.find(x=>x!==questions[0]));answer(questions[0])})
 assert.equal(await fill('.wrong'),'rgb(207, 48, 61)')
 assert.equal(await fill('.corrected'),'rgb(80, 200, 90)')
 await p.click('#theme')
 assert.equal(await fill('.wrong'),'rgb(255, 105, 107)')
 assert.equal(await fill('.corrected'),'rgb(40, 180, 75)')
 await checkClip('wrong_zap.mp3')
 assert.deepEqual(await p.evaluate(()=>peaks.splice(0)),[])
 await p.evaluate(()=>{start(pool.slice(0,1));answer(questions[0])})
 await p.click('#next')
 assert.deepEqual(await p.evaluate(()=>notes),[523,659,784,1047,1319])
 assert.deepEqual(await p.evaluate(()=>peaks),[0.15,0.15,0.15,0.15,0.15])
 await p.click('#roundResults button:text("Close")')
 await p.click('#speaker')
 assert.equal(await p.textContent('#percent'),'150%')
 assert.equal(await p.evaluate(()=>master.gain.value),1.5)
 await p.keyboard.press('End')
 await p.waitForFunction(()=>master.gain.value>1.99)
 await p.keyboard.press('Home')
 await p.waitForFunction(()=>master.gain.value<0.001)
 await p.keyboard.press('Escape')
 assert.equal(await p.isVisible('#volumePanel'),false)
 await p.reload()
 await p.click('#speaker')
 assert.equal(await p.textContent('#percent'),'0%')
 await p.click('#target')
 assert.equal(await p.isVisible('#volumePanel'),false)
 assert.equal(await p.getAttribute('#theme','aria-pressed'),'true')
 await p.click('#theme')
 assert.equal(await p.getAttribute('#theme','aria-pressed'),'false')
 assert.deepEqual(errors,[])
 console.log('All checks passed')
 }finally{await b.close()}
})()
