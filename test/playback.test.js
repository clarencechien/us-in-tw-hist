import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3,Sphere} from 'three'
import {orderBlocks,simplify} from '../src/detail.js'
import {motionBudget,playbackClock} from '../src/playback.js'

test('regular playback follows the display, smoothing delayed frames without drift',()=>{
  for(const hz of [30,60,90,120]){
    const step=playbackClock()
    let t=0
    for(let i=0;i<hz;i++)t+=step(1000/hz)
    assert.ok(Math.abs(t-1000)<.001)
  }
  const step=playbackClock()
  const first=step(75)
  assert.ok(first<75)
  assert.equal(Math.round(first+step(16)+step(16)+step(16)),123)
  assert.ok(step(1100)<=100)
  step(null)
  assert.equal(step(16),16)
})

test('alternating stalls lower the budget, stable intervals and pause restore it',()=>{
  const sample=motionBudget()
  assert.equal(sample(120),0)
  for(let i=0;i<6;i++){sample(82);sample(16)}
  assert.equal(sample(16),2)
  for(let i=0;i<240;i++)sample(16)
  assert.equal(sample(16),1)
  assert.equal(sample(null),0)
  for(let i=0;i<360;i++)assert.equal(sample(1000/30),0)
})

test('far cells keep broad roofs, nearby and paused views restore every detail',()=>{
  const items=[[.1,.2,.1],[3,2,2],[8,.06,3],[1,1,1]].map(s=>[new Matrix4().makeScale(...s)])
  const bands=orderBlocks(items)
  assert.deepEqual(bands,[1,2,3,4])
  const batch={userData:{bands},boundingSphere:new Sphere(new Vector3(),100)}
  simplify(batch,new Vector3(650,0,0),1)
  assert.equal(batch.count,1)
  assert.equal(items[0][0].elements[0],8)
  simplify(batch,new Vector3(650,0,0),0)
  assert.equal(batch.count,4)
  simplify(batch,new Vector3(),2)
  assert.equal(batch.count,4)
})
