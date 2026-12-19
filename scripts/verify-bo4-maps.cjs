// Run with NODE_PATH pointing to Playwright. Set CHROMIUM_PATH for a local Brave installation.
// node scripts/verify-bo4-maps.cjs http://127.0.0.1:3000 .cache/bo4-qa [map substring]
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const [site='http://127.0.0.1:3000', out='.cache/bo4-qa', match=''] = process.argv.slice(2)
const dir = path.join(__dirname,'../app/data/maps')
const widths = (process.env.BO4_WIDTHS || '1440,390').split(',').map(Number)
const layoutOnly = process.env.BO4_LAYOUT_ONLY==='1'
const maps = fs.readdirSync(dir).filter(file=>file.startsWith('bo4-') && file.endsWith('.json') && file.includes(match))
assert(maps.length)
fs.mkdirSync(out,{recursive:true})

function checkGeometry(data) {
  const ctx=document.createElement('canvas').getContext('2d')
  const bad=[]
  const layers=new Map(data.layers.map(l=>[l.id,l]))
  const shapes=new Map(data.locations.filter(l=>l.shape).map(l=>[l.room,new Path2D(l.shape)]))
  function check(room,id,x,y) {
    if(!ctx.isPointInPath(shapes.get(room),x,y)) bad.push([room,id,Math.round(x),Math.round(y)])
  }
  for(const loc of data.locations) {
    const layer=layers.get(loc.layerId)
    check(loc.room,loc.id,loc.x*layer.width,loc.y*layer.height)
  }
  for(const edge of data.floorplan.links) {
    if(edge.start) check(edge.from,edge.id,...edge.start)
    if(edge.end) check(edge.to,edge.id,...edge.end)
  }
  return bad
}

function checkLayout(root) {
  const all=s=>[...root.querySelectorAll(s)]
  const hits=all('.bf-point,.bf-room,.bf-jump,.bf-finder,.bf-zones button,.bf-controls button')
  const obstructed=[]
  for(let i=0;i<hits.length;i++) {
    const a=hits[i].getBoundingClientRect()
    for(let j=i+1;j<hits.length;j++){
      const b=hits[j].getBoundingClientRect()
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>8 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>8) {
        obstructed.push([hits[i],hits[j]].map(el=>el.getAttribute('aria-label') || el.title || el.innerText))
      }
    }
  }
  return {width:document.body.scrollWidth,labels:all('.bf-room').length,rooms:all('[data-label]').map(el=>el.dataset.label),pins:all('.bf-point').length,
    jumps:all('.bf-jump').length,obstructed,
    clipped:all('.bf-quick button,.bf-head button,.bf-filter').filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.innerText)}
}

async function check(browser,d,width) {
  const mobile=width<600
  const page=await browser.newPage({viewport:{width,height:mobile?844:960},isMobile:mobile,hasTouch:mobile})
  const name=d.id+'-'+width
  page.setDefaultTimeout(6500)
  const errors=[],report={name,errors,floors:{}}
  page.on('pageerror',e=>errors.push(e.message.slice(0,200)))
  page.on('response',res=>{
    if(res.status()>=400 && (res.url().includes('/maps/bo4-') || res.url().includes('/_nuxt/'))) errors.push(res.status()+' '+res.url())
  })
  const root=page.locator('.bf')
  const find=s=>root.locator(s)
  const btn=name=>root.getByRole('button',{name,exact:true})
  const shot=async(suffix='')=>page.screenshot({path:path.join(out,name+suffix+'.png')})
  const settle=()=>page.evaluate(async()=>{
    await document.fonts.ready
    await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
  })
  const url=site.replace(/\/$/,'')+'/guides/'+d.id
  try {
    await page.goto(url+'#map',{waitUntil:'domcontentloaded',timeout:40000})
    await find('.bf-field').waitFor({timeout:25000})
    await settle()
    assert.equal(await find('[data-floor]').count(),d.layers.length)
    if(!layoutOnly) await shot()
    report.outside=await page.evaluate(checkGeometry,d)
    for (const l of d.layers) {
      await find(`[data-floor="${l.id}"]`).click()
      await find(`.bf-art image[href="${l.image}"]`).waitFor()
      await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode()},l.image)
      await settle()
      report.floors[l.id]=await root.evaluate(checkLayout)
      assert(report.floors[l.id].width<=width+2,'horizontal page overflow')
      if(!layoutOnly || report.floors[l.id].obstructed.length || report.floors[l.id].clipped.length) await find('.bf-plane').screenshot({path:path.join(out,`${name}-${l.id}.png`)})
    }
    if(layoutOnly) {
      assert.deepEqual(errors,[])
      report.passed=true
      return report
    }
    await find(`[data-floor="${d.defaultLayer}"]`).click()
    await btn('Fit map').click()
    await btn('Zoom in').click()
    assert.equal(await find('.bf-scale').textContent(),'138%')
    await find('.bf-field').press('Home')
    assert.equal(await find('.bf-scale').textContent(),'100%')
    await btn('Expand map').click()
    await page.locator('.bf-expanded').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('.bf-expanded').waitFor({state:'hidden'})
    await find('.bf-filter').click()
    await btn('Show all').click()
    assert.equal(await find('.bf-panel [data-result]').count(),d.locations.filter(l=>!l.shape).length)
    await shot('-all')
    await find('select[aria-label="Pin availability"]').selectOption('candidate')
    await find('select[aria-label="Quest type"]').selectOption('main-quest')
    assert.equal(await find('.bf-panel [data-result]').count(),d.locations.filter(l=>!l.shape && l.availability==='candidate' && l.activityIds?.includes('main-quest')).length)
    await btn('Hide all').click()
    assert.equal(await find('.bf-point').count(),0)
    await find('.bf-options input').first().check()
    await btn('Close filters').click()
    await page.reload({waitUntil:'domcontentloaded',timeout:30000})
    await find('.bf-field').waitFor({timeout:20000})
    await find('.bf-filter').click()
    assert.equal(await find('.bf-options input:checked').count(),1)
    assert.equal(await find('select[aria-label="Pin availability"]').inputValue(),'candidate')
    await btn('Reset').click()
    await find('.bf-filter').click()
    await find('[data-only="pack-a-punch"]').click()
    assert.equal(await find('[data-result]').count(),d.locations.filter(l=>l.typeId==='pack-a-punch').length)
    await find('.bf-filter').click()
    const set=d.filterGroups[0].filters[0]
    await find('[data-set="'+set.id+'"]').click()
    assert.equal(await find('[data-result]').count(),set.locationIds.length)
    const id=set.locationIds[0]
    await find('[data-result="'+id+'"]').click()
    await btn('Mark as checked').click()
    await btn('Checked this run').waitFor()
    await btn('Close details').click()
    await find('.bf-checks input').check()
    assert.equal(await find('[data-result]').count(),set.locationIds.length-1)
    await page.waitForURL(u=>u.hash==='#map')
    await page.reload({waitUntil:'domcontentloaded',timeout:30000})
    await find('.bf-checks input').waitFor({timeout:20000})
    assert.equal(await find('[data-result]').count(),set.locationIds.length-1)
    await find('.bf-checks input').uncheck()
    await find('[data-result="'+id+'"]').click()
    await btn('Checked this run').click()
    await btn('Mark as checked').waitFor()
    await btn('Close details').click()
    // A new run should clear pin progress but keep the user's selected set.
    await find('[data-result="'+id+'"]').click()
    await btn('Mark as checked').click()
    await btn('Close details').click()
    await find('.bf-checks input').check()
    assert.equal(await find('[data-result]').count(),set.locationIds.length-1)
    await page.locator('.guide-toolbar').getByText('Start new run',{exact:true}).click()
    await page.locator('.companion-confirm').getByText('Start new run',{exact:true}).click()
    await page.locator('.reading-switch').getByText('Map',{exact:true}).click()
    await find('.bf-checks button').waitFor()
    assert.equal(await find('[data-result]').count(),set.locationIds.length)
    assert.equal(await find('.bf-checks input').isChecked(),true)
    await find('.bf-checks input').uncheck()
    await find('.bf-checks button').click()
    await btn('Fit map').click()
    const stack=find('.bf-point:not([data-size="1"])').first()
    if(await stack.count()){
      const count=Number(await stack.getAttribute('data-size'))
      await stack.click()
      assert.equal(await find('[data-result]').count(),count)
      await btn('Close results').click()
      report.cluster=count
    }
    const pin=d.locations.find(l=>!l.shape && !l.linkId && l.layerId!==d.defaultLayer && l.typeId==='pack-a-punch')
      || d.locations.find(l=>!l.shape && !l.linkId && l.layerId!==d.defaultLayer)
    await page.keyboard.press('/')
    const search=find('input[type=search]')
    assert(await search.evaluate(el=>document.activeElement===el))
    await search.fill(pin.label)
    await find(`[data-result="${pin.id}"]`).click()
    await find(`[data-pin="${pin.id}"].chosen`).waitFor()
    assert.equal(await find('.bf-picked h4').innerText(),pin.label)
    assert.equal(await find('[data-floor][aria-pressed=true]').getAttribute('data-floor'),pin.layerId)
    await shot('-selected')
    await page.waitForURL(u=>decodeURIComponent(u.hash)==='#map:'+pin.id)
    await btn('Route here').click()
    await find('.bf-run').waitFor()
    await btn('Next step').click()
    assert.match(await find('.bf-instruction').innerText(),/^2 \//)
    await btn('Reverse directions').click()
    assert.equal(await find('.bf-planner select').first().inputValue(),pin.id)
    await btn('Close directions').click()
    await btn('Directions').click()
    assert.equal(await find('.bf-runs button').count(),d.floorplan.runs.length)
    await find('.bf-runs button').first().click()
    await find('.bf-run').waitFor()
    await btn('Next step').click()
    await settle()
    await shot('-route')
    await btn('Close directions').click()
    if(d.cutaway) {
      await btn('Directions').click()
      await find('.bf-runs button').filter({hasText:'Four Pack-a-Punch pedestals'}).click()
      const travelSummary=find('.bf-panel .bf-sub')
      assert.equal((await travelSummary.textContent()).trim(),'34 stops')
      assert.equal(await find('.bf-drains input').count(),0)
      await root.getByLabel('Allow fast travel after Artifact').check()
      assert.match(await travelSummary.textContent(),/29 stops\s+500 pts/)
      await root.getByLabel('Machinery drained').check()
      assert.match(await travelSummary.textContent(),/20 stops\s+1,500 pts/)
      await root.getByLabel('Cargo Hold drained').check()
      assert.match(await travelSummary.textContent(),/11 stops\s+2,500 pts/)
      const rooms=['sentinel-deck','poop-deck','sentinel-deck','boat-deck','mid-deck','engine-floor','turbine-room','cargo-hold','boiler-room','lower-grand-staircase-cabins','stairs-base']
      for (let i=0;i<rooms.length;i++) {
        if(i) await btn('Next step').click()
        assert.equal(await find('[data-floor][aria-pressed=true]').getAttribute('data-floor'),d.locations.find(l=>l.shape && l.room===rooms[i]).layerId)
        assert.ok((await find('.bf-instruction').innerText()).startsWith((i+1)+' / 11'))
      }
      assert.match(await find('.bf-instruction').innerText(),/Arrived/)
      await btn('Done').click()
      await btn('Directions').click()
      await find('.bf-runs button').filter({hasText:'Ice sprint'}).click()
      assert.equal(await find('.bf-panel .bf-check').count(),0)
      assert.equal(await find('.bf-planner select').last().inputValue(),'ice')
      await btn('Next step').click()
      assert.match(await find('.bf-run').innerText(),/Forecastle stairs/)
      await btn('Close directions').click()
      await btn('Directions').click()
      await find('.bf-runs button').filter({hasText:'Eye of Odin'}).click()
      assert.equal(await find('.bf-planner').count(),0)
      for(const [i,level] of ['1','minus-4','0','2','1'].entries()) {
        if(i) await btn('Next step').click()
        assert.equal(await find('[data-floor][aria-pressed=true]').getAttribute('data-floor'),'level-'+level)
        assert.ok((await find('.bf-instruction').textContent()).includes('Wave '+(i+1)+' / 5'))
        assert.equal(await find('.bf-run').innerText().then(s=>s.includes('In the same room')),false)
      }
      await btn('Done').click()
      await search.fill('deck -3')
      assert.equal(await find('[data-result]').count(),d.locations.filter(l=>l.layerId==='level-minus-3').length)
      await search.fill('-3 Cargo')
      assert.equal(await find('[data-result]').first().getAttribute('data-result'),'area-cargo-hold')
      await search.fill('')
      await btn('Side view').click()
      assert.equal(await find('.ship-level').count(),d.layers.length)
      await find('.ship-room-buttons button').first().click()
      await btn('View overhead').click()
      await find('.bf-picked').waitFor()
      await btn('Fit map').click()
      await find('.bf-jump').first().click()
      await btn('Stern').click()
      await btn('Midships').click()
      await btn('Bow').click()
    }
    const arena=d.layers.find(l=>l.encounter)
    if(arena) {
      const inside=d.locations.find(l=>l.shape && l.layerId===arena.id)
      await btn('Directions').click()
      await find('.bf-planner select').last().selectOption(inside.id)
      await find('.bf-run').waitFor()
      await btn('Reverse directions').click()
      await find('.bf-panel [role=status]').filter({hasText:'no exit back'}).waitFor()
      await btn('Close directions').click()
    }
    const target=d.targets.find(t=>t.guideAnchor)
    await page.goto(url+'#'+target.guideAnchor,{waitUntil:'domcontentloaded'})
    const link=page.locator('#'+target.guideAnchor+' .show-on-map').first()
    await link.click()
    await find('.bf-group').waitFor()
    assert.equal(await find('[data-result]').count(),target.locationIds.length)
    await btn('Back to guide').click()
    await link.waitFor()
    assert.equal(decodeURIComponent(new URL(page.url()).hash),'#'+target.guideAnchor)
    assert.deepEqual(errors,[])
    report.passed=true
  } catch(err) {
    await shot('-error').catch(()=>{})
    report.failure=err.stack.slice(0,1400)
    console.error(name,report.failure)
  } finally {
    await page.close()
  }
  console.log(name,report.passed?'OK':'FAILED',report.outside?.length,'outside',Object.values(report.floors).flatMap(f=>f.obstructed).length,'overlaps')
  return report
}

;(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined})
  const results=[]
  try {
    for(const file of maps) {
      const d=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))
      for (let i=0;i<widths.length;i+=3) {
        const reports=await Promise.all(widths.slice(i,i+3).map(width=>check(browser,d,width)))
        results.push(...reports)
      }
      fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(results,null,2))
    }
  } finally { await browser.close() }
  assert(results.every(r=>r.passed && !r.outside.length && Object.values(r.floors).every(f=>!f.clipped.length && !f.obstructed.length)),  'See report.json for failing interactions or positions')
})().catch(err=>{console.error(err);process.exitCode=1})
