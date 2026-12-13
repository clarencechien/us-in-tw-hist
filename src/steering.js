import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const v=(...xyz)=>new T.Vector3(...xyz)
const hub=v(-.398,1.21,.098)
const axle=v(0,Math.cos(1.018),Math.sin(1.018))
const up=v(0,0,1)
const tilt=new T.Quaternion().setFromUnitVectors(up,axle)
export const armLength=.285,lowerLength=.252
const sideAngle=.49

// Right-hand turns reduce the car's world yaw. The wheel rotates about its
// own tilted column, with a little more lock available on tight corners.
export function columnAngle(change,metres){
  const angle=Math.atan2(Math.sin(change),Math.cos(change))
  return .73*Math.tanh(36*angle/(Math.max(1,metres)*.73))
}

export function armPose(side,turn){
  const rotation=tilt.clone().multiply(new T.Quaternion().setFromAxisAngle(up,turn+side*sideAngle))
  const grip=v(side*.193,0,0).applyQuaternion(rotation).add(hub)
  // Solve to the metacarpals so the wrist follows the forearm instead of
  // pitching backwards with the plane of the steering column.
  const palm=v(side*.017,-.008,.020).applyQuaternion(rotation).add(grip)
  const shoulder=v(-.395+side*.176,1.312,.448)
  const reach=lowerLength+.073
  // Intersect two spheres. The outward, downward pole keeps elbows away
  // from the ribcage and prevents a flip as a hand crosses the top arc.
  const axis=palm.clone().sub(shoulder)
  const distance=axis.length()
  axis.normalize()
  const foot=(armLength**2-reach**2+distance**2)/(2*distance)
  const pole=v(side*.24,-1,.34).projectOnPlane(axis).normalize()
  const elbow=shoulder.clone().addScaledVector(axis,foot)
    .addScaledVector(pole,Math.sqrt(Math.max(0,armLength**2-foot**2)))
  const wrist=elbow.clone().lerp(palm,lowerLength/reach)
  return {rotation,grip,shoulder,elbow,wrist,palm}
}

// Section rings along local Z. Each row describes the offset and two
// radii. The fourth and fifth columns allow an asymmetric palm or sleeve.
function loft(rows,segments=12){
  const coords=[],indices=[],uv=[]
  rows.forEach(([z,rx,ry,x=0,y=0],i)=>{
    for(let j=0;j<segments;j++){
      const phi=2*Math.PI*j/segments
      coords.push(x+rx*Math.cos(phi),y+ry*Math.sin(phi),z)
      uv.push(0,0)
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

// Shared cotton weave with two diagonal thread directions. One small
// repeating swatch avoids stretching the portrait over the moving arms.
function twill(){
  const size=256,pixels=new Uint8Array(size*size*4)
  let seed=11
  function noise(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
  const warp=Array.from({length:size},()=>noise()*12-6)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const k=(y*size+x)*4
    const thread=((x+y)%4<2?8:-7)+warp[x]+warp[y]+(noise()-.5)*22
    pixels[k]=105+thread;pixels[k+1]=104+thread;pixels[k+2]=79+thread
    pixels[k+3]=255
  }
  const texture=new T.DataTexture(pixels,size,size)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

function fabric(geo,wrinkles=0){
  const {position,uv}=geo.attributes,colors=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const angle=Math.atan2(y,x)
    const crease=wrinkles*(.0026*Math.sin(7*angle+12*z)+.0032*Math.sin(4*angle+9*z)+
      .0036*Math.sin(2*angle+126*z+.9*Math.cos(angle*4)))
    position.setXYZ(i,x+crease*Math.cos(angle),y+crease*Math.sin(angle),z)
    const tone=(.95+crease*60)*([.148,.136,.191].includes(Math.round(z*1000)/1000)?.55:1)
    colors.push(tone,tone,tone)
    uv.setXY(i,(x+y*.69)*7,(z-y*.36)*7)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

function uniform(piece,shirt){
  // Local Z runs up the spine. Offset the sections towards the seat back
  // at the waist. The raised neck surrounds the bottom of the profile.
  const cut=[
    [.79,.176,.121,0,-.022],[.89,.181,.139,0,-.013],[.936,.182,.144],
    [.962,.177,.135],[.977,.183,.143],[1.04,.176,.14],[1.054,.184,.146],
    [1.077,.177,.142],[1.137,.189,.15],[1.198,.199,.151],[1.253,.212,.146],
    [1.31,.213,.131],[1.344,.198,.112],[1.367,.165,.102],
    [1.386,.115,.085],[1.403,.088,.075],[1.417,.052,.055]
  ]
  const torso=fabric(loft(cut,44),1)
  // Lower the front of the neckline so the shirt opens towards the
  // chest and the portrait collar slides into the yoke.
  const {position}=torso.attributes
  for(let i=0;i<position.count;i++){
    const z=position.getZ(i),front=position.getY(i)
    const drop=.043*T.MathUtils.smoothstep(z,1.28,1.4)*T.MathUtils.smoothstep(front,-.048,.075)
    position.setZ(i,z-drop)
  }
  torso.computeVertexNormals()
  const body=piece(torso,shirt)
  body.rotation.x=-Math.PI/2
  body.position.set(-.395,0,.418)
}

function sleeve(){
  return fabric(loft([[-.073,.01,.012],[-.07,.031,.03],[-.061,.051,.051],
    [-.043,.069,.069],[-.023,.078,.078],[0,.082,.084],[.023,.084,.085],
    [.05,.081,.084],[.068,.078,.081],[.082,.082,.084],[.092,.077,.078],
    [.11,.079,.079],[.128,.073,.075],[.136,.075,.073],[.145,.069,.071],
    [.148,.078,.078],[.154,.08,.08],[.188,.078,.076],[.191,.079,.077],
    [.196,.077,.076],[.198,.067,.067],[.194,.059,.061]],32),1)
}

// The fingers turn as a single grip. The palm and wrist are instead one
// continuous surface with the forearm, without an intersecting wrist cap.
function fingers(side){
  const parts=[]
  function digit(points,r){
    const line=new T.CatmullRomCurve3(points.map(([x,y,z])=>v(x*side,y,z)))
    parts.push(new T.TubeGeometry(line,14,r,10,false))
    for(const p of [line.points[0],line.points.at(-1)]){
      parts.push(new T.SphereGeometry(r,10,8).translate(...p.toArray()))
    }
  }
  for(let i=0;i<4;i++){
    const h=.031-i*.020,k=.0015*i
    digit([[.020,h,.016],[.025-k,h,.003],[.019-k,h,-.015],[.004,h,-.022],[-.013+k,h,-.017]],.0107-.00055*i)
  }
  digit([[.011,-.012,.031],[-.006,.011,.025],[-.017,.032,.012],[-.017,.051,.003]],.013)
  const geometry=mergeGeometries(parts)
  const {position,uv}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)*side,y=position.getY(i),z=position.getZ(i)
    uv.setXY(i,(437+x*480-z*420)/512,1-(222-y*780)/512)
  }
  return geometry
}

const sections=[
  // From beneath the folded sleeve to the elbow, wrist and knuckles.
  [-.126,.054,.059],[-.093,.053,.052],[-.068,.046,.047],[-.05,.044,.045],[-.035,.044,.045],[-.018,.044,.045],
  [0,.045,.047],[.018,.046,.047],[.035,.046,.048],[.05,.046,.048],[.065,.047,.048],[.092,.045,.045],
  [.128,.04,.041],[.159,.035,.038],[.187,.031,.035],[.214,.027,.033],
  [.234,.026,.032],[.252,.025,.033],[.269,.029,.037],[.286,.032,.043],
  [.302,.027,.046],[.315,.024,.047],[.325,.018,.044],[.333,.009,.037]
]
const segments=24
function lowerArm(){
  const geo=loft(sections,segments)
  const {position,uv}=geo.attributes,colors=[]
  position.setUsage(T.DynamicDrawUsage)
  geo.attributes.normal.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<position.count;i++){
    const t=(position.getZ(i)+.126)/.459,theta=2*Math.PI*i/segments
    const shade=.48+.49*T.MathUtils.smoothstep(t,.065,.18)
    colors.push(shade,shade,shade)
    uv.setXY(i,(268+157*t+23*Math.sin(theta)+8*Math.cos(theta))/512,
      1-(471-241*t+17*Math.cos(theta)+18*Math.sin(theta))/512)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geo
}

function shapeArm(geo,pose){
  const {rotation,elbow,shoulder,wrist}=pose
  const upper=elbow.clone().sub(shoulder).normalize()
  const lower=wrist.clone().sub(elbow).normalize()
  const bendAxis=upper.clone().cross(lower).normalize()
  const palmAxis=v(1,0,0).applyQuaternion(rotation)
  const normal=v(0,0,1).applyQuaternion(rotation)
  const p=geo.attributes.position
  const axis=v(),x=v(),y=v(),centre=v(),point=v()
  sections.forEach(([d,rx,ry],i)=>{
    // Follow a rounded elbow bend. Parallel transport the elbow's outer
    // axis down the arm and rotate towards the knuckles near the wrist.
    const arc=.069
    const fold=T.MathUtils.clamp((d+arc)/(2*arc),0,1)
    const spread=T.MathUtils.smoothstep(d,.265,.333)
    axis.lerpVectors(upper,lower,fold).normalize()
    x.lerpVectors(bendAxis,palmAxis,T.MathUtils.smoothstep(d,.08,.30)).projectOnPlane(axis).normalize()
    if(spread>0)axis.lerp(point.copy(normal).negate(),spread).normalize()
    x.projectOnPlane(axis).normalize()
    y.crossVectors(x,axis).normalize()
    centre.copy(elbow)
    if(Math.abs(d)<arc)centre.addScaledVector(upper,-arc*(1-fold)**2).addScaledVector(lower,arc*fold*fold)
    else centre.addScaledVector(d<0?upper:lower,d)
    if(spread>0){
      centre.lerp(pose.palm,spread).addScaledVector(normal,(.325-d)*spread)
    }
    for(let j=0;j<segments;j++){
      const phi=2*Math.PI*j/segments
      point.copy(centre).addScaledVector(x,rx*Math.cos(phi)).addScaledVector(y,ry*Math.sin(phi))
      p.setXYZ(i*segments+j,point.x,point.y,point.z)
    }
  })
  p.needsUpdate=true
  geo.computeVertexNormals()
}

export function steeringRig(car,skinMap){
  const rim=car.getObjectByName('rim')
  // The textures already contain directional light. Blend in the cabin
  // lighting gently so the face, palms and arms keep the same complexion.
  function material(map,fill){
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,
      emissiveIntensity:fill,color:new T.Color().setScalar(1-fill),side:T.DoubleSide})
  }
  const skin=material(skinMap,.36)
  const sleeveSkin=skin.clone()
  sleeveSkin.vertexColors=true
  const shirt=material(twill(),.18)
  shirt.vertexColors=true
  const arms=new T.Group()
  car.add(arms)
  function piece(geo,material){
    const mesh=new T.Mesh(geo,material)
    arms.add(mesh)
    return mesh
  }
  uniform(piece,shirt)
  const upper=sleeve()
  const sides=[-1,1].map(side=>({
    side,hand:piece(fingers(side),skin),sleeve:piece(upper,shirt),forearm:piece(lowerArm(),sleeveSkin)
  }))
  const watch=piece(new T.CylinderGeometry(.036,.036,.023,20).rotateX(Math.PI/2),
    new T.MeshStandardMaterial({color:0x47352b}))
  const dial=new T.Mesh(new T.CylinderGeometry(.018,.019,.008,20),new T.MeshStandardMaterial({color:0x746545}))
  const dialFace=new T.Mesh(new T.CylinderGeometry(.015,.015,.002,20),new T.MeshBasicMaterial({color:0xd4c9a9}))
  dial.add(dialFace)
  dialFace.position.y=.004
  const needle=new T.MeshBasicMaterial({color:0x372b21})
  for(const angle of [-.83,1.35]){
    const hand=new T.Mesh(new T.BoxGeometry(.0018,.001,.012).translate(0,.0055,.006),needle)
    hand.rotation.y=angle
    dial.add(hand)
  }
  watch.add(dial);dial.position.y=.036
  let previous
  return (angle,visible)=>{
    arms.visible=visible
    if(!visible||previous===angle)return
    previous=angle
    rim.quaternion.setFromAxisAngle(axle,angle)
    for(const {side,hand,sleeve,forearm} of sides){
      const pose=armPose(side,angle)
      const {rotation,grip,shoulder,elbow,wrist}=pose
      hand.position.copy(grip);hand.quaternion.copy(rotation)
      sleeve.position.copy(shoulder)
      sleeve.quaternion.setFromUnitVectors(up,elbow.clone().sub(shoulder).normalize())
      shapeArm(forearm.geometry,pose)
      forearm.frustumCulled=false
      if(side===-1){
        watch.position.copy(elbow).lerp(wrist,.84)
        const z=wrist.clone().sub(elbow).normalize()
        const y=v(.7,.75,.32).projectOnPlane(z).normalize()
        watch.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))
      }
    }
  }
}
