// Optional Playwright check for the self-contained Pages build.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const output='dist/browser-check'

async function check(browser){
  const page=await browser.newPage({viewport:{width:945,height:685},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(180000)
  await page.context().setOffline(true)
  await page.setContent(fs.readFileSync('docs/index.html','utf8'))
  const click=id=>page.locator(id).click()
  const seek=t=>page.locator('#seek').fill(String(t))
  const chapter=async label=>assert.equal(await page.textContent('#chapter'),label)
  const shot=async name=>{
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    await page.screenshot({path:output+'/'+name+'.jpg',quality:91})
    console.log(name,await page.textContent('#chapter'),await page.textContent('#runtime'))
  }
  async function filter(){
    const state=()=>page.evaluate(()=>{
      const style=getComputedStyle(document.querySelector('#viewport canvas'))
      return [document.querySelector('#film').getAttribute('aria-checked'),style.filter,
        getComputedStyle(document.querySelector('#grain')).opacity,document.querySelector('#seek').value]
    })
    const start=await state()
    assert.match(start[1],/sepia/)
    await click('#film')
    assert.deepEqual(await state(),['false','none','0',start[3]])
    await click('#film')
    assert.deepEqual(await state(),start)
  }
  await page.waitForFunction(()=>Number(document.querySelector('#seek').value)>0)
  await click('#roll')
  await seek(0)
  await shot('ride')
  await click('#film')
  await shot('color')
  await click('#film')
  await seek(4.2)
  await click('#filmSeat')
  await shot('traffic')
  await click('#filmSeat')
  await click('#chapters button:nth-child(3)')
  await chapter('中山北路')
  await seek(150)
  await shot('turn')
  await seek(229.8)
  await click('#roll')
  await page.waitForSelector('body.airborne')
  await click('#roll')
  await chapter('圓山升空')
  await click('#chapters button:nth-child(3)')
  await chapter('天母')
  await shot('tianmu')
  await filter()
  await click('#drive')
  await page.waitForSelector('#ride')
  assert.match(await page.locator('#road option:checked').textContent(),/天母/)
  await click('#roadMovie')
  await click('#roll')
  await page.selectOption('#weather','3')
  await seek(452)
  await chapter('圓山北望')
  assert.equal(await page.textContent('#roll'),'重播')
  await shot('flight')
  await page.setViewportSize({width:390,height:844})
  await click('#chapters button:nth-child(5)')
  await chapter('松山機場')
  await shot('mobile-air')
  await click('#chapters button:first-child')
  await chapter('大稻埕街屋')
  await filter()
  await shot('mobile-road')
  assert.ok(await page.evaluate(()=>document.querySelector('#filmHistory').getBoundingClientRect().right<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('Playwright checks passed')
}

async function main(){
  fs.mkdirSync(output,{recursive:true})
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
  })
  try{await check(browser)}finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
