import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,circuit,historyShots,shotLength} from '../src/tour.js'
import {timeline} from '../src/history.js'
import {locate} from '../src/routes.js'

test('every tour covers twelve districts and has road access in every period',()=>{
  for(const phase of new Set(timeline.map(row=>row[4]))){
    const stops=circuit(phase)
    assert.equal(new Set(stops.map(p=>p.district)).size,12)
    assert.equal(new Set(stops.map(p=>p.name)).size,stops.length)
    assert.equal(stops.length,phase>=4?20:18)
    assert.equal(stops.filter(p=>p.name.includes('美軍宿舍')).length,phase>=4?2:0)
    assert.equal(stops.at(-1).name,phase<2?'明治橋':'中山橋')
    for(const p of stops){
      assert.ok(locate(p.x,p.z,155),p.name)
      assert.ok(p.story && p.range>0 && Number.isFinite(p.angle))
    }
  }
})

test('each historical event has a shot, with different subjects for the wartime events',()=>{
  assert.equal(historyShots.length,timeline.length)
  assert.equal(new Set(historyShots.slice(0,4).map(p=>p.x+','+p.z)).size,4)
  assert.equal(historyShots[3].name,'臺北受降典禮')
})

test('elapsed time advances at the selected rate and preserves the last stop',()=>{
  assert.equal(advance(0,shotLength/4,2,0,20).progress,.5)
  assert.equal(advance(.5,shotLength/2,.5,0,20).progress,.75)
  assert.deepEqual(advance(.75,shotLength/4,1,0,20),{index:1,progress:0,ended:false})
  assert.deepEqual(advance(.25,shotLength*6,1,2,20),{index:3,progress:0,ended:false})
  assert.deepEqual(advance(.75,shotLength/4,1,19,20),{index:19,progress:1,ended:true})
})
