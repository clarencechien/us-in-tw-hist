import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,DynamicDrawUsage,PerspectiveCamera} from 'three'
import {flightPose,orbit,duration,captions} from '../src/flight.js'
import {tripFrame,liftTime} from '../src/trip.js'
import {ground} from '../src/terrain.js'
import {walkCycle,legPose,sidewalkCrowd} from '../src/walk.js'
import {armPose,armLength,lowerLength,columnAngle,steeringRig} from '../src/steering.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} differs from ${b}`)
test('hands stay on the steering rim with fixed arm lengths on both locks',()=>{
  const hub=new Vector3(-.398,1.21,.098)
  for(const side of [-1,1]){
    const grip0=armPose(side,0).grip
    for(let i=-81;i<=81;i++){
      const angle=i/100
      const {grip,wrist,elbow,shoulder,palm}=armPose(side,angle)
      close(grip.distanceTo(hub),.193)
      close(grip.distanceTo(grip0),2*.193*Math.abs(Math.sin(angle/2)))
      close(elbow.distanceTo(shoulder),armLength)
      close(elbow.distanceTo(wrist),lowerLength)
      close(wrist.distanceTo(palm),.073)
      // The wrist is a joint. Test the two fixed segments and the bend
      // instead of requiring a rigid line all the way to the palm.
      const bend=wrist.clone().sub(elbow).angleTo(palm.clone().sub(wrist))
      assert.ok(bend>Math.PI/9&&bend<Math.PI/4)
      assert.ok(elbow.y<shoulder.y)
    }
  }
  assert.ok(tripFrame(150).steering>.6)
  assert.ok(tripFrame(215).steering<-.6)
  close(tripFrame(liftTime).steering,0)
  close(columnAngle(.03,5),columnAngle(.03-2*Math.PI,5))
})

test('both arm surfaces move continuously and are restored on rewind',()=>{
  const car=new Group(),rim=new Group()
  rim.name='rim'
  car.add(rim)
  const turn=steeringRig(car,null)
  const arms=[]
  car.traverse(part=>{
    if(part.geometry?.attributes.position.usage===DynamicDrawUsage)arms.push(part)
  })
  assert.equal(arms.length,2)
  function snapshot(angle){
    turn(angle,true)
    return arms.map(({geometry})=>{
      const {position,normal}=geometry.attributes
      assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
      return position.array.slice()
    })
  }
  const start=snapshot(-.81)
  let prev=start
  for(let i=-80;i<=81;i++){
    const next=snapshot(i/100)
    next.forEach((points,k)=>{
      let change=0
      for(let j=0;j<points.length;j++)change=Math.max(change,Math.abs(points[j]-prev[k][j]))
      assert.ok(change>0&&change<.008,'no vertex should jump when steering slowly')
    })
    prev=next
  }
  turn(0,false)
  assert.ok(arms.every(arm=>!arm.parent.visible))
  assert.deepEqual(snapshot(-.81),start)
  assert.ok(arms.every(arm=>arm.parent.visible))
})

test('a planted shoe stays put, lifts on the swing and turns at the end of a walk',()=>{
  const stride=1.2
  const a=legPose(.1,stride,1),b=legPose(.35,stride,1)
  close(a.foot-b.foot,.25*stride)
  close(a.ankle,b.ankle)
  assert.ok(legPose(.75,stride,1).ankle>a.ankle+.1)
  const p={length:18,speed:1,scale:1,offset:0}
  close(walkCycle(p,18.425).angle,Math.PI/2)
  close(walkCycle(p,18.85).at,18)
  close(walkCycle(p,19.85).at,17)
  close(walkCycle(p,37.7).at,0)
})

test('street motion follows playback, supports rewind and is culled in the air',()=>{
  const root=new Group(),people=sidewalkCrowd(root)
  people.populate(5)
  const {x,z,heading}=tripFrame(0)
  const camera=new PerspectiveCamera(71,1.5,.068,12500)
  camera.position.set(x,1.57,z)
  camera.rotation.y=heading
  function snapshot(t){
    people.update(camera,t,true)
    return root.children.map(mesh=>{
      assert.ok(mesh.count>0&&mesh.count<=mesh.instanceMatrix.count)
      const data=mesh.instanceMatrix.array.slice(0,mesh.count*16)
      assert.ok(data.every(Number.isFinite))
      return data
    })
  }
  const start=snapshot(0)
  assert.notDeepEqual(start,snapshot(.4))
  assert.deepEqual(start,snapshot(0))
  camera.rotation.x=Math.PI/2
  people.update(camera,0,true)
  assert.ok(root.children.every(m=>m.count===0))
  camera.rotation.x=0
  assert.deepEqual(start,snapshot(0))
  people.update(camera,252,false)
  assert.ok(root.children.every(m=>!m.visible&&m.count===0))
})

test('the oblique survey joins the climb and returns to the supplied composition without clipping hills',()=>{
  assert.equal(captions[0][0],liftTime)
  assert.equal(orbit-liftTime,22)
  assert.equal(duration-orbit,200)
  for(const mobile of [true,false]){
    const eye=new Vector3(...(mobile?[9,355,1080]:[24,302,790]))
    const target=new Vector3(0,0,mobile?195:92)
    for(const t of [orbit,duration]){
      const frame=flightPose(t,mobile)
      close(frame.eye.distanceTo(eye),0)
      close(frame.target.distanceTo(target),0)
      close(frame.roll,0)
    }
    let prev=eye
    for(let t=orbit;t<=duration;t+=.25){
      const {eye,target,roll}=flightPose(t,mobile)
      assert.ok(Math.abs(roll)<.036&&eye.distanceTo(prev)<125)
      assert.ok(eye.y-ground(eye.x,eye.z)>200)
      for(let i=1;i<=20;i++){
        const p=eye.clone().lerp(target,i*.04)
        assert.ok(p.y-ground(p.x,p.z)>40,`obstructed at ${t}s`)
      }
      prev=eye
    }
  }
})
