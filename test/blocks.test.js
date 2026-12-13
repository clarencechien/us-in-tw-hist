import test from 'node:test'
import assert from 'node:assert/strict'
import {planCity,protectedLot,riverside} from '../src/blocks.js'
import {districts} from '../src/region.js'
import {locate} from '../src/routes.js'

function survey(phase){
  const counts=new Map(districts.map(([,name])=>[name,0]))
  let total=0,interior=0,lanes=0,terraces=0
  planCity(phase,(kind,x,y,z,w,h,d,yaw)=>{
    if(kind==='lane')lanes++
    if(['lane','yard','tree'].includes(kind))return
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite))
    assert.ok(h>3&&h<16&&w>0&&d>0)
    assert.ok(!protectedLot(x,z)&&!riverside(x,z))
    const street=locate(x,z,55)
    if(street)assert.ok(street.gap>street.half+Math.hypot(w,d)*.5)
    else interior++
    if(kind==='bungalow')terraces++
    total++
    for(const [,name,a,b] of districts){
      if((x-a)**2+(z-b)**2<400**2)counts.set(name,counts.get(name)+1)
    }
  })
  return {total,counts,interior,lanes,terraces}
}

test('basin blocks extend behind the main roads while keeping the carriageways and riverbanks clear',()=>{
  const late=survey(5)
  assert.ok(late.interior>late.total*.6)
  assert.ok(late.lanes>10000)
  for(const [name,count] of late.counts){
    // Yuanshan, the runway, the forest park and dormitory streets have bespoke scenery.
    if(['圓山','松山機場','陽明山公園','陽明山・山仔后'].includes(name))continue
    assert.ok(count>250,name+' '+count)
  }
  assert.ok(late.counts.get('大稻埕')>late.counts.get('四四南村')*2)
  assert.ok(late.terraces>0)
  const early=survey(0)
  assert.equal(early.terraces,0)
  assert.ok(early.total<late.total)
  assert.ok(early.counts.get('天母')<late.counts.get('天母'))
  assert.ok(early.counts.get('四四南村')<late.counts.get('四四南村')*.5)
})
