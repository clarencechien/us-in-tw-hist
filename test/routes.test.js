import test from 'node:test'
import assert from 'node:assert/strict'
import {lane,pose,routes,nearest} from '../src/routes.js'
import {visiblePlaces} from '../src/history.js'
import {ground} from '../src/terrain.js'

test('three continuous roads with traversable grades and clear shoulders',()=>{
  assert.equal(routes.length,3)
  routes.forEach(({length},index)=>{
    for(const offset of [-2.3,0,2.3]){
      let prev
      for(let d=0;d<length;d++){
        const {position:p,slope}=pose(index,d,lane(index,d,offset,5))
        assert.ok(Math.abs(slope)<.25)
        assert.ok(ground(p.x,p.z)-p.y<.12)
        if(prev)assert.ok(p.distanceTo(prev)<1.65)
        prev=p
      }
    }
  })
})
test('bridge deck and two junctions coincide with road coordinates',()=>{
  assert.ok(pose(0,560).position.y>6.8)
  assert.ok(pose(0,202).position.distanceTo(pose(1,373).position)<1)
  assert.ok(pose(0,408).position.distanceTo(pose(2,302).position)<1)
})
test('local destinations resolve to finite on-road positions in all periods',()=>{
  for(let phase=0;phase<=5;phase++)for(const point of visiblePlaces(phase).filter(p=>!p.far)){
    const {index,distance}=nearest(point,phase)
    assert.ok(distance>=0&&distance<=routes[index].length)
    assert.ok(Number.isFinite(pose(index,distance).yaw))
  }
})

test('vehicle body stays inside the pre-widening ten metre carriageway',()=>{
  for(const phase of [0,1,2,3,4,5]){
    for(const d of [441,519,576,637,705]){
      for(const offset of [-2.3,2.3])assert.ok(Math.abs(lane(0,d,offset,phase))+1.1<5)
    }
  }
})
