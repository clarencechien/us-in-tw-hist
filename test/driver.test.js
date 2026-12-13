import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Texture,Vector3} from 'three'
import {driverHead} from '../src/portrait.js'
import {thumb} from '../src/grasp.js'
import {tripFrame} from '../src/trip.js'
import {armPose,steeringRig} from '../src/steering.js'

test('the driver has two cheeks and a projecting nose under the glasses',()=>{
  const face=driverHead(new Texture())
  face.updateMatrixWorld(true)
  assert.equal(face.material.transparent,false)
  assert.equal(face.material.alphaTest,0)
  function cast(from,direction){
    const ray=new Raycaster(from.add(face.position),direction)
    // Exclude the lenses and collar, testing the underlying skin.
    const [hit]=ray.intersectObject(face,false)
    assert.ok(hit)
    return hit.point
  }
  const cheeks=[-1,1].map(side=>cast(new Vector3(side,.174,0),new Vector3(-side,0,0)))
  assert.ok(cheeks[0].distanceTo(cheeks[1])>.15)
  const front=x=>cast(new Vector3(x,.165,-1),new Vector3(0,0,1))
  const nose=front(0)
  for(const side of [-1,1])assert.ok(front(.036*side).z-nose.z>.02)
})

// Adjacent triangles must traverse each shared edge in opposite directions,
// including the webs where one palm splits into four separate fingers.
function checkSeams(geometry){
  const edges=new Set(),index=geometry.index
  for(let i=0;i<index.count;i++){
    const a=index.getX(i),b=index.getX(i%3===2?i-2:i+1)
    assert.notEqual(a,b)
    assert.ok(!edges.has(a+','+b))
    edges.add(a+','+b)
  }
  for(const edge of edges)assert.ok(edges.has(edge.split(',').reverse().join(',')))
}

test('fingers join the palm and flex around the rim without slipping through it',()=>{
  const car=new Group(),rim=new Group()
  rim.name='rim'
  car.add(rim)
  const steer=steeringRig(car,null),arms=[]
  car.traverse(part=>{
    if(part.geometry?.userData.fingers)arms.push(part.geometry)
  })
  assert.equal(arms.length,2)
  for(const [i,geometry] of arms.entries()){
    checkSeams(geometry)
    const side=i?1:-1
    const {position}=geometry.attributes
    const {start,stride}=geometry.userData.fingers
    assert.equal(position.count-start,4*stride)
    function fingertips(angle){
      steer(angle,true)
      const {grip,rotation}=armPose(side,angle)
      rotation.invert()
      const tips=[]
      for(let j=start;j<position.count;j+=stride){
        let contacts=0
        const p=new Vector3()
        for(let k=j;k<j+stride;k++){
          p.fromBufferAttribute(position,k).sub(grip).applyQuaternion(rotation)
          const distance=Math.hypot(Math.hypot(.193*side+p.x,p.y)-.193,p.z)
          assert.ok(distance>=.0119)
          if(distance<.013)contacts++
        }
        assert.ok(contacts>=5)
        tips.push(p)
      }
      return tips
    }
    const left=fingertips(.73),right=fingertips(-.73)
    left.forEach((p,j)=>{
      const shift=p.distanceTo(right[j])
      assert.ok(shift>.001&&shift<.005)
    })
  }
})

test('thumb pads oppose the fingers and palms stay outside the wheel',()=>{
  const car=new Group(),rim=new Group(),hands=[]
  rim.name='rim'
  car.add(rim)
  const steer=steeringRig(car,null)
  car.traverse(part=>{
    if(part.geometry?.userData.fingers)hands.push(part.geometry)
  })
  for(const [i,hand] of hands.entries()){
    const side=i?1:-1
    const pad=thumb(side).attributes.position
    function radius(p){
      return Math.hypot(Math.hypot(.193*side+p.x,p.y)-.193,p.z)
    }
    const point=new Vector3()
    let contact=false
    for(let j=0;j<pad.count;j++){
      point.fromBufferAttribute(pad,j)
      assert.ok(radius(point)>=.0119)
      if(radius(point)<.013&&point.x*side<0&&point.z>0)contact=true
    }
    assert.ok(contact)
    for(const angle of [-.81,0,.81]){
      steer(angle,true)
      const {grip,rotation}=armPose(side,angle)
      rotation.invert()
      for(let j=0;j<hand.userData.fingers.start;j++){
        point.fromBufferAttribute(hand.attributes.position,j).sub(grip).applyQuaternion(rotation)
        assert.ok(radius(point)>=.0119)
      }
    }
  }
})

test('the driver looks into the bend before steering, then straightens up',()=>{
  const approach=tripFrame(146)
  assert.ok(approach.headTurn>.045&&Math.abs(approach.steering)<.02)
  assert.ok(tripFrame(150).headTurn>.18)
  assert.ok(tripFrame(215).headTurn<-.16)
  assert.equal(Math.abs(tripFrame(230).headTurn),0)
  let previous=0
  for(let i=0;i<=230*10;i++){
    const yaw=tripFrame(i/10).headTurn
    assert.ok(Math.abs(yaw)<.26&&Math.abs(yaw-previous)<.045)
    previous=yaw
  }
})
