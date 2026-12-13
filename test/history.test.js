import {test} from 'node:test'
import assert from 'node:assert/strict'
import {timeline,ticks,visiblePlaces} from '../src/history.js'
import {ground,river,shore} from '../src/terrain.js'

const names=i=>visiblePlaces(timeline[i][4]).map(p=>p.name)
test('event labels and anchors are valid in every stage',()=>{
  assert.equal(timeline.length,ticks.length)
  for(const [i,entry] of timeline.entries()){
    assert.equal(new Set(names(i)).size,names(i).length)
    for(const p of visiblePlaces(entry[4])){
      assert.ok(Number.isFinite(ground(p.x,p.z)))
      assert.ok(p.info)
    }
  }
})
test('surrender in 1945, MAAG in 1951, hotel in 1952, USTDC in 1955',()=>{
  assert.deepEqual(timeline.slice(1,4).map(e=>e[1]),['8 月 15 日','9 月 2 日','10 月 25 日'])
  for(let i=0;i<timeline.length;i++){
    assert.equal(names(i).includes('臺灣神宮'),i<3)
    assert.equal(names(i).includes('MAAG 西營區'),i>=4)
    assert.equal(names(i).includes('圓山大飯店'),i>=5)
    assert.equal(names(i).includes('USTDC 營區'),i>=6)
    assert.equal(names(i).includes('NCO 俱樂部'),i>=7)
  }
})
test('bridge crosses river, hilltop complex sits on a level terrace',()=>{
  assert.ok(shore(53,-107)<0)
  assert.ok(shore(27,-33)>0 && shore(84,-181)>0)
  assert.equal(ground(53,river(53)),0)
  for(const x of [-90,-18,54])assert.equal(ground(x,-350),42)
})

import {sources,years,referenceFor} from '../src/evidence.js'
test('each event points to a documented source and named bridge changes after 1945',()=>{
  assert.equal(years.length,timeline.length)
  assert.equal(timeline[4][1],'5 月 1 日')
  assert.ok(names(3).includes('明治橋') && names(4).includes('中山橋'))
  for(const keys of years){
    assert.ok(keys.length)
    for(const k of keys)assert.equal(new URL(sources[k].url).protocol,'https:')
  }
  for(const name of names(7))if(referenceFor(name))assert.ok(sources[referenceFor(name)])
})
