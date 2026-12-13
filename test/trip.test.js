import {orbit} from '../src/flight.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {tripFrame,chapters,liftTime,duration} from '../src/trip.js'
import {locate,driveStep} from '../src/routes.js'

test('the driving reel follows connected lanes with no camera teleport at junctions',()=>{
  const origin=tripFrame(0)
  assert.ok(Math.hypot(origin.x+1310,origin.z-1940)<100)
  let past=origin
  for(let step=1;step<=liftTime*20;step++){
    const car=tripFrame(step/20)
    const road=locate(car.x,car.z,25,car.index)
    assert.ok(road&&road.gap<=road.half-1.06,'road at '+car.time)
    assert.ok(car.d>=past.d&&car.speed>=0&&car.speed<20)
    assert.ok(Math.hypot(car.x-past.x,car.z-past.z)<1.05)
    assert.ok(Math.cos(car.heading-past.heading)>.997)
    assert.equal(car.lift,0)
    if(step%20===0)assert.ok(!driveStep(car,0,.1).blocked)
    past=car
  }
  assert.ok(past.d>3200&&past.d<3300)
  assert.ok(Math.hypot(past.x-53,past.z+107)<40)
})
test('chapters seek deterministically, the jeep stops and the final shot rises',()=>{
  chapters.forEach(([t],i)=>assert.equal(tripFrame(t).chapter,i))
  assert.deepEqual(tripFrame(-8),tripFrame(0))
  assert.deepEqual(tripFrame(500),tripFrame(duration))
  const end=tripFrame(duration)
  for(let t=liftTime;t<=duration;t++){
    const p=tripFrame(t)
    assert.equal(p.speed,0)
    assert.equal(p.d,end.d)
    assert.equal(p.lift,Math.min(1,(t-liftTime)/(orbit-liftTime)))
  }
})
