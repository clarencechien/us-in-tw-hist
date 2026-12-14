import * as T from 'three'
import {locate,pose,routes} from './routes.js'
import {random} from './terrain.js'

const tau=2*Math.PI
const blend=t=>t*t*(3-2*t)

// Walk between two points on one continuous pavement. Each endpoint has
// a brief pause and pivot so nobody jumps back to the start.
export function walkCycle(person,time){
  const {length,speed,offset,scale}=person
  const turn=.85,span=length/speed+turn
  const t=(time+offset)%(2*span)
  const back=t>=span,local=back?t-span:t
  const walk=Math.min(local,span-turn)*speed
  const reverse=blend(Math.max(0,(local-span+turn)/turn))
  const stride=length/Math.max(1,Math.round(length/(1.21*scale)))
  const mix=Math.min(1,walk/.53,(length-walk)/.53)
  return {at:back?length-walk:walk,angle:Math.PI*((back?1:0)+reverse),
    gait:walk/stride%1,stride:stride/scale,weight:blend(Math.max(0,mix))}
}

// A planted shoe moves backwards relative to the pelvis at walking speed.
// Solve two equal-length links in the sagittal plane to put the knee forward.
export function legPose(gait,stride,weight){
  const swing=gait>.5,step=swing?gait*2-1:gait*2
  const lift=swing?Math.sin(Math.PI*step):0
  const foot=(swing?blend(step)-.5:.5-step)*stride*.5*weight
  const ankle=.073+.119*lift*weight
  const hip=.864-.026*weight*Math.cos(gait*tau*2)
  const length=Math.hypot(hip-ankle,foot)
  const bend=Math.sqrt(Math.max(0,.422**2-length*length*.25))
  return {foot,ankle,hip,knee:foot*.5+bend*(hip-ankle)/length,
    kneeY:(hip+ankle)*.5+bend*foot/length,roll:lift*(step-.67)*weight}
}

// Index short, non-overlapping walks by cell. The same uniforms, caps,
// hand bags and shoes are assembled from a handful of instanced geometries.
export function sidewalkCrowd(root){
  const cells=new Map(),rand=random(6403),capacity=72
  const key=(x,z)=>Math.floor(x/110)+4096*Math.floor(z/110)
  function path(id,start,length,side,lateral,scale=1){
    const shift=side*lateral
    const {position}=pose(id,start+length/2,shift)
    for(let i=0;i<=4;i++){
      const {x,z}=pose(id,start+length*i/4,shift).position
      const road=locate(x,z,22,id)
      if(road&&road.index!==id&&road.gap<road.half+.25)return
    }
    const k=key(position.x,position.z)
    if(!cells.has(k))cells.set(k,[])
    const style=Math.floor(rand()*7)
    cells.get(k).push({id,start,length,shift,style,offset:rand()*91,speed:.91+rand()*.52,
      scale:scale*(.93+rand()*.093),x:position.x,z:position.z})
  }
  // Leave gaps at junctions, garden walls and driveways. Use the actual
  // curve for each step, including on curved sections around Shilin.
  function populate(phase){
    if(phase<1)return
    for(let id=3;id<routes.length;id++){
      const {width,length,kind}=routes[id]
      if(kind==='hill')continue
      const busy=kind==='old'||kind==='city'
      for(const side of [-1,1]){
        for(let d=5+rand()*7;d<length-24;){
          const span=12+rand()*12,mid=d+span/2
          const {x,z}=pose(id,mid).position
          const town=busy&&x<2900&&z<6100||Math.abs(z+2120)<410||Math.abs(z+4800)<440
          if((id===7||Math.max(Math.abs(x),Math.abs(z))>910)&&rand()<(town?.93:.32)){
            path(id,d,span,side,width*.5+.58)
            if(town&&rand()<.3)path(id,d+.6,span-1.4,side,width*.5+.95,.95)
          }
          d+=span+3+rand()*(town?5:27)
        }
      }
    }
    for(const side of [-1,1])for(let z=83;z<434;z+=31){
      if(Math.abs(z-256)<19||Math.abs(z-372)<19)continue
      path(0,458-z-11,22,side,17+rand()*1.4)
    }
  }

  const material=new T.MeshLambertMaterial(),ball=new T.SphereGeometry(1,9,7)
  const items=[],tmp=new T.Object3D(),color=new T.Color(),world=new T.Object3D()
  function pool(geo,budget,mat=material){
    const mesh=new T.InstancedMesh(geo,mat,capacity*budget)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count=0;mesh.visible=false
    root.add(mesh);items.push(mesh)
    return mesh
  }
  const soft=pool(ball,15),cloth=pool(new T.CylinderGeometry(.84,1,1,10),12)
  const goods=pool(new T.BoxGeometry(),4)
  const shadow=pool(new T.CircleGeometry(1,14).rotateX(-Math.PI/2),1,
    new T.MeshBasicMaterial({transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}))
  function add(mesh,x,y,z,w,h,d,tone,tilt=0,zrot=0){
    tmp.position.set(x,y,z)
    tmp.scale.set(w,h,d);tmp.rotation.set(tilt,0,zrot)
    tmp.updateMatrix();tmp.matrix.premultiply(world.matrix)
    mesh.setMatrixAt(mesh.count,tmp.matrix)
    mesh.setColorAt(mesh.count++,color.setHex(tone))
  }
  function link(x,ay,az,by,bz,r,tint){
    add(cloth,x,(ay+by)/2,(az+bz)/2,r,Math.hypot(ay-by,az-bz)+.026,r,tint,Math.atan2(az-bz,ay-by))
  }
  const shirts=[0xf3eedc,0x7c958d,0xad593e,0xe7dcc2,0x607285,0x374840,0xd5b687]
  const pants=[0x3c4452,0x4b3e38,0x373d3d,0x535347,0x45433d,0x61605b,0x664943]
  function walk(p,time){
    const {at,angle,gait,stride,weight}=walkCycle(p,time)
    const {position,yaw}=pose(p.id,p.start+at,p.shift)
    body.center.copy(position).y+=1
    if(!frustum.intersectsSphere(body))return
    world.position.copy(position)
    world.position.y+=p.id===0?.048:.092
    world.rotation.y=yaw+angle
    world.scale.setScalar(p.scale)
    world.updateMatrix()
    const k=p.style,top=shirts[k],trousers=pants[k],skin=0xbb8059,hair=0x272321
    const skirt=k===2||k===4||k===6
    const bob=-.026*weight*Math.cos(gait*tau*2),twist=.036*Math.cos(gait*tau)*weight
    add(shadow,.045,.004,.025,.21,1,.37,0x191612)
    add(soft,0,.939+bob,0,.177,.125,.12,trousers)
    add(cloth,0,1.154+bob,-.015,.181,.433,.126,top)
    add(soft,0,1.344+bob,-.02,.235,.097,.13,top)
    add(soft,0,1.444+bob,-.05,.06,.115,.062,skin)
    add(soft,0,1.569+bob,-.062,.099,.132,.105,skin)
    add(soft,0,1.632+bob,-.047,.109,.095,.122,hair)
    add(soft,0,1.56+bob,-.16,.023,.031,.024,skin)
    if(k===0||k===5){
      add(soft,0,1.673+bob,-.077,.164,.018,.186,k?0x5c5547:0xd3b887)
      add(cloth,0,1.7+bob,-.06,.115,.087,.119,k?0x675e50:0xbba379)
    }
    if(skirt){
      add(soft,0,1.558+bob,.032,.114,.137,.089,hair)
      add(cloth,0,.801+bob,0,.223,.421,.176,trousers)
    }
    for(const side of [-1,1]){
      add(soft,side*.04,1.586+bob,-.154,.018,.008,.009,0x472e22)
      add(soft,side*.097,1.564+bob,-.05,.017,.029,.018,skin)
      const x=.086*side
      const {hip,ankle,foot,knee,kneeY,roll}=legPose((gait+(side<0?.5:0))%1,stride,weight)
      link(x,hip,0,kneeY,-knee,skirt?.06:.08,trousers)
      link(x,kneeY,-knee,ankle,-foot,skirt?.043:.065,skirt?skin:trousers)
      add(soft,x,ankle-.023,-foot-.044,.06,.051,.135,0x2d2623,roll)
      const arm=twist*side*5.6,handY= .835+bob+arm*arm
      const elbowZ=arm*.55+.027
      link(.209*side,1.35+bob,twist*side,1.09+bob,elbowZ,.065,top)
      link(.215*side,1.09+bob,elbowZ,handY,arm-.062,.037,skin)
      add(soft,.215*side,handY,arm-.062,.038,.056,.039,skin)
      if(side===1&&(k===1||k===3||k===6)){
        add(goods,.234,handY-.15,arm-.064,.105,.215,.302,0x754a30)
        add(goods,.234,handY-.038,arm-.064,.015,.08,.096,0x4a362a)
      }
    }
  }

  const frustum=new T.Frustum(),projection=new T.Matrix4(),body=new T.Sphere(new T.Vector3(),1.2)
  function update(camera,time,active){
    if(active){
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    }
    for(const mesh of items)mesh.count=0
    if(active){
      const {x,z}=camera.position,centre=key(x,z)
      let live=0
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const patch=cells.get(centre+i+j*4096)
        if(!patch)continue
        for(const p of patch){
          if((x-p.x)**2+(z-p.z)**2>97**2||live>=capacity)continue
          walk(p,time);live++
        }
      }
    }
    for(const mesh of items){
      mesh.visible=mesh.count>0
      if(mesh.visible){
        mesh.instanceMatrix.needsUpdate=true
        mesh.instanceColor.needsUpdate=true
      }
    }
  }
  return {populate,update}
}
