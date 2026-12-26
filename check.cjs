const {chromium}=require("playwright-core");
(async()=>{
const browser=await chromium.launch({channel:"chrome",headless:true})
try{
const p=await browser.newPage({viewport:{width:1280,height:800}})
await p.context().setOffline(true)
p.on("pageerror",e=>console.log(e.message))
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.waitForTimeout(350)
await p.screenshot({path:"desktop.png"})
console.log(await p.evaluate(()=>maps[0].map(x=>[x[0],name(x),group(x)])))
for(let i of [1,2,3]){
await p.selectOption('#level',{index:i})
console.log(await p.evaluate(()=>[area.selectedOptions[0].text,pool.length,questions[0]?.[1]]))
await p.click('#hint');await p.click('#skip');await p.click('#next')
}
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(250)
await p.screenshot({path:"mobile.png"})
}finally{await browser.close()}
})()
