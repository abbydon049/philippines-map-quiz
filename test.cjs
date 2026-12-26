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
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Pulo.html').href)
 await p.waitForTimeout(300)
 const xy=await p.evaluate(()=>{
 const path=paths.get(questions[0]),r=path.getBoundingClientRect()
 for(let y=r.top;y<r.bottom;y+=2)for(let x=r.left;x<r.right;x+=2)if(document.elementFromPoint(x,y)===path)return [x,y]
 })
 await p.mouse.click(...xy)
 assert.equal(await p.textContent('#score'),'1 correct')
 assert.deepEqual(await p.evaluate(()=>notes.splice(0)),[659,988])
 await p.click('#next')
 for(let i=1;i<10;i++){await p.click('#skip');await p.click('#next')}
 assert.equal(await p.textContent('#target'),'Round complete')
 assert.deepEqual(await p.evaluate(()=>notes.splice(0)),[392,494,587,784])
 assert.deepEqual(await p.evaluate(()=>peaks),[0.085,0.085,0.15,0.15,0.15,0.15])
 await p.click('#next')
 assert.equal(await p.textContent('#counter'),'Question 1 of 9')
 await p.reload()
 assert.equal(await p.evaluate(()=>Object.keys(stats).length),10)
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
 assert.deepEqual(await p.evaluate(()=>notes.splice(0)),[247,185])
 assert.deepEqual(await p.evaluate(()=>peaks.splice(0)),[0.22,0.22])
 await p.evaluate(()=>{start(pool.slice(0,1));answer(questions[0])})
 await p.click('#next')
 assert.deepEqual(await p.evaluate(()=>notes),[659,988,523,659,784,1047,1319])
 assert.deepEqual(await p.evaluate(()=>peaks),[0.085,0.085,0.15,0.15,0.15,0.15,0.15])
 assert.deepEqual(errors,[])
 console.log('All checks passed')
 }finally{await b.close()}
})()
