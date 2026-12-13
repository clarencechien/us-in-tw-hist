import test from 'node:test'
import assert from 'node:assert/strict'
import {lane,pose,routes,nearest} from '../src/routes.js'
import {visiblePlaces} from '../src/history.js'
import {ground} from '../src/terrain.js'

test('continuous roads with traversable grades and clear shoulders',()=>{
  assert.ok(routes.length>=25)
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

import {samples,driveStep,locate,routeLabel} from '../src/routes.js'
import {districts} from '../src/region.js'

test('manual driving turns through the junction, continues independently and reverses',()=>{
  let car={x:6,z:265,heading:0,index:0}
  for(let i=0;i<63;i++)car=driveStep(car,1,.2)
  for(let i=0;i<130;i++)car=driveStep(car,0,.2)
  assert.equal(car.index,1)
  assert.ok(car.x>39 && Math.abs(car.z-256)<2)
  const x=car.x
  for(let i=0;i<60;i++)car=driveStep(car,0,-.2)
  assert.ok(car.x<x-11 && !car.blocked)
})

test('all roads form a connected network through the twelve districts',()=>{
  assert.equal(new Set(districts.map(p=>p[0])).size,12)
  const edges=samples.map(()=>new Set())
  // Two centrelines passing within 6 m have overlapping driving surfaces.
  const buckets=new Map()
  for(const [i,points] of samples.entries())for(const {position:p} of points){
    const key=Math.floor(p.x/10)+10000*Math.floor(p.z/10)
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      for(const [j,q] of buckets.get(key+dx+dz*10000)??[]){
        if(j!==i&&q.distanceTo(p)<6){edges[i].add(j);edges[j].add(i)}
      }
    }
    if(!buckets.has(key))buckets.set(key,[])
    buckets.get(key).push([i,p])
  }
  const reachable=new Set([0])
  for(const i of reachable)for(const j of edges[i])reachable.add(j)
  assert.deepEqual([...reachable].sort((a,b)=>a-b),routes.map((_,i)=>i))
  for(const [,name,x,z] of districts)assert.ok(locate(x,z,150),name)
  for(const [from,to] of [[0,3],[3,4],[3,21],[4,5],[4,23]])assert.ok(edges[from].has(to))
})
test('both residential districts have usable roads and period-specific names',()=>{
  for(const [name,id] of [['天母美軍宿舍',21],['陽明山美軍宿舍',5]]){
    const point=visiblePlaces(5).find(p=>p.name===name)
    assert.equal(nearest(point,5).index,id)
    assert.ok(!visiblePlaces(0).some(p=>p.name===name))
    assert.doesNotMatch(routeLabel(id,0),/美軍/)
    assert.match(routeLabel(id,5),/美軍/)
  }
  assert.ok(locate(2100,-6860).y>300)
  assert.ok(locate(1940,-9000).y>400)
})

test('a narrower cross street never traps a car continuing straight',()=>{
  let car={x:6,z:356,index:0,heading:0}
  for(let i=0;i<1140;i++){
    car=driveStep(car,0,.25)
    assert.equal(car.blocked,false)
    assert.equal(car.index,0)
  }
  assert.ok(Math.abs(car.z-71)<.001)
})
