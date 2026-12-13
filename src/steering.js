import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const v=(...xyz)=>new T.Vector3(...xyz)
const hub=v(-.398,1.21,.098)
const axle=v(0,Math.cos(1.018),Math.sin(1.018))
const up=v(0,0,1)
const tilt=new T.Quaternion().setFromUnitVectors(up,axle)
export const armLength=.285,lowerLength=.252
const sideAngle=.37

// Right-hand turns reduce the car's world yaw. The wheel rotates about its
// own tilted column, with a little more lock available on tight corners.
export function columnAngle(change,metres){
  const angle=Math.atan2(Math.sin(change),Math.cos(change))
  return .73*Math.tanh(36*angle/(Math.max(1,metres)*.73))
}

export function armPose(side,turn){
  const rotation=tilt.clone().multiply(new T.Quaternion().setFromAxisAngle(up,turn+side*sideAngle))
  const grip=v(side*.193,0,0).applyQuaternion(rotation).add(hub)
  const wrist=v(side*.016,-.048,.086).applyQuaternion(rotation).add(grip)
  const shoulder=v(-.395+side*.194,1.296,.422)
  // Intersect two spheres. The outward, downward pole keeps elbows away
  // from the ribcage and prevents a flip as a hand crosses the top arc.
  const axis=wrist.clone().sub(shoulder)
  const distance=axis.length()
  axis.normalize()
  const foot=(armLength**2-lowerLength**2+distance**2)/(2*distance)
  const pole=v(side*.35,-1,.17).projectOnPlane(axis).normalize()
  const elbow=shoulder.clone().addScaledVector(axis,foot)
    .addScaledVector(pole,Math.sqrt(Math.max(0,armLength**2-foot**2)))
  return {rotation,grip,shoulder,elbow,wrist}
}

// Section rings along local Z. Each row describes the offset and two
// radii. The fourth and fifth columns allow an asymmetric palm or sleeve.
export function loft(rows,segments=12){
  const coords=[],indices=[],uv=[]
  rows.forEach(([z,rx,ry,x=0,y=0],i)=>{
    for(let j=0;j<segments;j++){
      const phi=2*Math.PI*j/segments
      coords.push(x+rx*Math.cos(phi),y+ry*Math.sin(phi),z)
      uv.push(.68+.053*Math.cos(phi),.34-.122*i/(rows.length-1))
      if(!i)continue
      const a=i*segments+j,b=i*segments+(j+1)%segments
      indices.push(a-segments,b-segments,b,b,a,a-segments)
    }
  })
  const last=coords.length/3-segments
  for(let j=1;j<segments-1;j++)indices.push(0,j+1,j,last,last+j,last+j+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function glove(side){
  const s=side
  // The palm lies on the near side of the rim. Four curled fingers pass
  // around the outside, the thumb hooks over the inside edge.
  const palm=loft([[-.006,.014,.034,s*.024,-.003],[.008,.024,.044,s*.023,-.002],
    [.023,.027,.047,s*.017,-.007],[.044,.024,.044,s*.012,-.018],
    [.069,.024,.037,s*.014,-.034],[.092,.027,.034,s*.016,-.049]])
  const cuff=new T.SphereGeometry(.0325,16,10).scale(.98,1,.9).translate(s*.016,-.048,.086)
  const parts=[palm,cuff]
  function digit(points,r){
    const line=new T.CatmullRomCurve3(points.map(([x,y,z])=>v(x*s,y,z)))
    const tube=new T.TubeGeometry(line,10,r,8,false)
    parts.push(tube,new T.SphereGeometry(r,10,7).translate(...line.points.at(-1).toArray()))
  }
  for(let i=0;i<4;i++){
    const h=.031-i*.021,k=.006*Math.abs(i-1)
    digit([[.027,h-.006,.018],[.032-k,h,-.004],[.019,h,-.024],[0,h,-.026],[-.014+k,h,-.013]],.0109-.0005*i)
  }
  digit([[.01,-.026,.047],[-.013,-.007,.034],[-.019,.018,.021],[-.016,.048,.009]],.014)
  const geometry=mergeGeometries(parts)
  // Sample only the skin on the original photograph-style grip atlas.
  // Fingers, palm and forearm have real volume, independent of the camera.
  const {position,uv}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const y=position.getY(i),z=position.getZ(i)
    uv.setXY(i,(431-z*580+y*270)/512,1-(212+z*520-y*740)/512)
  }
  return geometry
}

export function steeringRig(car,skinMap,shirtMap){
  const rim=car.getObjectByName('rim')
  const skin=new T.MeshLambertMaterial({map:skinMap,emissive:0x633724,emissiveIntensity:.65})
  const shirt=new T.MeshLambertMaterial({map:shirtMap,color:0xd4d5b8,emissive:0x242618})
  const arms=new T.Group()
  car.add(arms)
  function piece(geo,material){
    const mesh=new T.Mesh(geo,material)
    arms.add(mesh)
    return mesh
  }
  const upper=loft([[-.068,.025,.03],[-.054,.057,.06],[-.019,.079,.084],[.042,.085,.084],
    [.102,.076,.078],[.12,.081,.08],[.133,.076,.078],[.173,.072,.072],
    [.182,.076,.079],[.209,.075,.076],[.211,.062,.06]])
  const {uv}=upper.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,.202+.056*Math.cos(i*Math.PI/6),.134-.12*Math.floor(i/12)/10)
  const lower=loft([[-.047,.018,.022],[-.032,.042,.04],[0,.049,.047],
    [.045,.052,.05],[.087,.048,.044],[.165,.036,.034],[.222,.031,.028],[.255,.032,.028],[.269,.021,.02]])
  const sides=[-1,1].map(side=>({
    side,hand:piece(glove(side),skin),sleeve:piece(upper,shirt),forearm:piece(lower,skin),
    joint:piece(new T.SphereGeometry(.056,12,9),skin)
  }))
  const watch=piece(new T.CylinderGeometry(.036,.036,.023,20).rotateX(Math.PI/2),
    new T.MeshStandardMaterial({color:0x47352b}))
  const dial=piece(new T.CylinderGeometry(.018,.019,.008,20),new T.MeshStandardMaterial({color:0xd4c9a9}))
  watch.add(dial);dial.position.y=.036
  function link(mesh,a,b){
    mesh.position.copy(a)
    mesh.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
  }
  return (angle,visible)=>{
    rim.quaternion.setFromAxisAngle(axle,angle)
    arms.visible=visible
    if(!visible)return
    for(const {side,hand,sleeve,forearm,joint} of sides){
      const {rotation,grip,shoulder,elbow,wrist}=armPose(side,angle)
      hand.position.copy(grip);hand.quaternion.copy(rotation)
      link(sleeve,shoulder,elbow)
      link(forearm,elbow,wrist)
      joint.position.copy(elbow).lerp(shoulder,.30)
      if(side===-1){
        watch.position.copy(elbow).lerp(wrist,.8)
        watch.quaternion.copy(forearm.quaternion)
      }
    }
  }
}
