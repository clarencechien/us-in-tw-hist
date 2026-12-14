import {flightPose,orbit} from './flight.js'
import {columnAngle} from './steering.js'
import {passingCars} from './saloon.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import jeep from './assets/jeep.glb?url&inline'
import {patina} from './finish.js'
import {radar} from './atlas.js'
import {routeLabel,driveStep,roadY,lane,nearest,pose,routes} from './routes.js'
import {ground} from './terrain.js'
import {visiblePlaces} from './history.js'

const $=q=>document.querySelector(q)
const clamp=T.MathUtils.clamp
const v=(...coords)=>new T.Vector3(...coords)
const codes=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
export function driveMode({scene,camera,controls,render,renderNow,stopTime,close,resetSize,quality}){
  let active=false,phase=5,index=0,distance=102,offset=0,speed=0,automatic=false
  const speedLimits={homes:8,forecourt:5,alley:4}
  let manual=null,stopList=[],routeSign=1,passenger=false
  function carState(){
    if(manual)return manual
    const {position:p,yaw:heading}=pose(index,distance,routeSign*lane(index,distance,0,phase))
    return {x:p.x,z:p.z,heading:heading+(routeSign<0?Math.PI:0),index,distance}
  }
  function visit(id,play){
    brake()
    index=routes.findIndex(r=>id==='south'?r.name.startsWith('松山南側'):r.kind===(id==='airport'?'forecourt':'alley'))
    distance={airport:57,sisi:38,south:1728}[id]
    routeSign=1
    manual=viewTarget=null
    cockpit=passenger=true
    offset=yaw=pitch=0
    updateRoute()
    auto(play)
    $('#seat').textContent='跟車視角'
    if(!play)yaw={airport:-.48,sisi:-.51,south:-.32}[id]
    else if(id==='south')yaw=-.32
    if(play)start()
    render()
  }
  function startAt(x,z){
    brake()
    const spot=nearest({x,z},phase)
    routeSign=1
    index=spot.index
    distance=spot.distance
    manual=viewTarget=null
    offset=yaw=pitch=0
    updateRoute()
    render()
  }
  let yaw=0,pitch=0,drag=null,cockpit=false,last=0,frame=0,car,stops=[],current,viewTarget=null
  const held=new Set(),canvas=controls.domElement
  const wheels=[]
  const passing=passingCars(scene,render)
  let portrait,steerAngle=0,streetTime=0
  function occupants(visible,inside,angle,headTurn){
    if(!car)return
    car.getObjectByName('driver').visible=visible
    car.getObjectByName('officer').visible=!inside&&visible
    const {face,turn}=portrait
    face.visible=visible&&face.material.map.image!=null
    turn(angle,visible,headTurn)
    car.getObjectByName('head').visible=visible&&!face.visible
    for(const wheel of wheels.slice(2)){
      wheel.rotation.order='YXZ'
      wheel.rotation.y=angle*.28
    }
  }
  const vehicle=new T.Group()
  vehicle.visible=false
  scene.add(vehicle)
  const shade=document.createElement('canvas')
  shade.width=128
  shade.height=224
  const brush=shade.getContext('2d')
  brush.filter='blur(7px)'
  brush.fillStyle='#151510'
  brush.fillRect(17,18,94,190)
  const shadow=new T.Mesh(new T.PlaneGeometry(3.55,5.45),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(shade),transparent:true,opacity:.92,depthWrite:false
  }))
  shadow.rotation.x=-Math.PI/2
  shadow.position.set(.19,.067,.19)
  vehicle.add(shadow)
  const ready=new GLTFLoader().loadAsync(jeep).then(({scene:mesh})=>{
    car=mesh
    vehicle.add(car)
    for(let i=0;i<4;i++)wheels.push(car.getObjectByName('wheel'+i))
    portrait=patina(car,render)
    render()
  }).catch(()=>{
    $('#driveTip').textContent='車輛模型無法載入，仍可使用沿街視角。'
    cockpit=true
    render()
  })

  $('#showDates').onclick=()=>{
    const open=document.body.classList.toggle('driveDates')
    $('#showDates').setAttribute('aria-expanded',open)
    render()
  }
  function updateRoute(){
    const road=$('#road')
    road.replaceChildren()
    routes.forEach((r,i)=>{
      const name=routeLabel(i,phase)
      road.add(new Option(name,i))
    })
    road.value=String(index)
    stopList[phase]??=visiblePlaces(phase).filter(p=>!p.far&&!p.road).map(point=>({point,...nearest(point,phase)}))
    stops=stopList[phase].filter(p=>p.index===index).sort((a,b)=>a.distance-b.distance)
    const select=$('#stop')
    select.replaceChildren(new Option('沿途地點',''))
    stops.forEach(({point},i)=>select.add(new Option(point.name,i)))
    current=null
    $('#seat').hidden=phase<2
    $('#driveTip').textContent=phase<2?'沿街視角 · 此時期隱藏美軍車輛':'W / S 前後　A / D 轉向　空白鍵停車　拖曳環視'
  }
  function auto(on){
    automatic=on
    $('#cruise').setAttribute('aria-pressed',on)
    $('#cruise').textContent=on?'暫停巡遊':'自動巡遊'
    if(on){
      passenger=true
      $('#seat').textContent=cockpit?'跟車視角':'軍官座'
      const angle=pose(index,distance).yaw
      if(manual)routeSign=Math.cos(manual.heading-angle)<0?-1:1
      manual=viewTarget=null
      yaw=routes[index].kind==='forecourt'?-.48:routes[index].kind==='alley'?-.51:0
      pitch=0
    }
  }
  function brake(){
    held.clear()
    speed=0
    auto(false)
    last=0
    quality(null)
    cancelAnimationFrame(frame)
    if(active)render()
  }
  function setPhase(value){
    phase=value
    if(active){
      brake()
      updateRoute()
      viewTarget=null
      render()
    }
  }
  function enter(value){
    if(active)return
    stopTime()
    close()
    phase=value
    active=true
    passenger=false
    $('#seat').textContent=cockpit?'跟車視角':'駕駛座'
    controls.enabled=false
    document.body.classList.add('driving')
    $('#ride').hidden=false
    $('#drive').setAttribute('aria-pressed',true)
    $('#drive').lastChild.textContent='結束漫遊'
    updateRoute()
    resetSize()
    render()
  }
  function leave(){
    if(!active)return
    active=false
    brake()
    controls.enabled=true
    vehicle.visible=false
    viewTarget=null
    drag=null
    document.body.classList.remove('driving','driveDates')
    $('#showDates').setAttribute('aria-expanded',false)
    $('#ride').hidden=true
    $('#drive').setAttribute('aria-pressed',false)
    $('#drive').lastChild.textContent='駕車漫遊'
    camera.clearViewOffset()
    resetSize()
  }
  function jump(point){
    brake()
    manual=null
    const p=nearest(point,phase)
    routeSign=1
    index=p.index
    distance=p.distance
    offset=yaw=pitch=0
    updateRoute()
    viewTarget=point
    $('#stop').value=String(stops.findIndex(s=>s.point===point))
    render()
  }
  // The film and free drive share one vehicle, wheel transforms and road surface.
  function takeWheel(state){
    brake()
    index=state.index
    streetTime=state.time
    steerAngle=state.steering
    distance=state.distance
    manual={...state}
    cockpit=state.seat
    viewTarget=null
    yaw=pitch=0
    $('#seat').textContent=cockpit?'跟車視角':'駕駛座'
    updateRoute()
    render()
  }
  function shoot(state,home,reduced){
    const {x,z,heading,slope,d,lift,seat}=state
    const w=canvas.clientWidth,h=canvas.clientHeight
    const y=roadY(x,z)
    vehicle.visible=lift<.38
    vehicle.position.set(x,y,z)
    vehicle.rotation.set(slope,heading,0,'YXZ')
    passing(state.time)
    if(state.time>=orbit){
      const {eye,target,roll,fov}=flightPose(state.time,w<760)
      camera.position.copy(eye)
      camera.near=2
      camera.far=12500
      camera.fov=fov
      camera.clearViewOffset()
      camera.lookAt(target)
      if(!reduced)camera.rotateZ(roll)
      controls.target.copy(target)
      const look=camera.getWorldDirection(v())
      $('#compass svg').style.transform='rotate('+Math.atan2(-look.x,-look.z)+'rad)'
      return
    }
    occupants(true,seat&&lift<.005,state.steering,reduced?0:state.headTurn)
    for(const wheel of wheels)wheel.rotation.x=-d/.39
    const motion=reduced?0:Math.min(1,state.speed/8)
    const swing=(Math.sin(d*.056)*.022+Math.sin(d*.017)*.046)*motion
    const bob=(Math.sin(d*1.6)*.004+Math.sin(d*.44)*.009)*motion
    // Front right officer's seat. A short glance towards the driver settles
    // on the road. The wheel and the chauffeur stay on the left.
    // The passenger sees a narrower horizontal field on a portrait screen.
    // Frame the shoulders and wheel together before looking down the road.
    const lookLeft=T.MathUtils.lerp(1.125,.59,T.MathUtils.smoothstep(w/h,.54,1.48))
    const glance=seat&&!reduced&&!state.yaw?1-T.MathUtils.smoothstep(state.time,0,4):0
    const turnView=seat&&!reduced&&!state.yaw?
      T.MathUtils.smoothstep(state.time,145,148)*(1-T.MathUtils.smoothstep(state.time,152,155)):0
    const gaze=heading+state.yaw+swing+lookLeft*(glance+turnView)+(seat?.055:0)
    const direction=v(-Math.sin(gaze),0,-Math.cos(gaze))
    const angle=state.pitch+slope+(seat?-.073:-.16)-turnView*.115-glance*.065
    const eye=seat?v(.37,1.57+bob,.548):v(0,2.55+bob,w<760?7.9:6.7)
    camera.position.copy(eye.applyQuaternion(vehicle.quaternion)).add(vehicle.position)
    const target=camera.position.clone().addScaledVector(direction,36)
    target.y+=Math.tan(angle)*36
    const ease=T.MathUtils.smoothstep(lift,0,1)
    const climb=T.MathUtils.smoothstep(lift,0,.31)
    // Rise on the bridge before tracking back, banking across the river to
    // the north-facing composition of the supplied oblique photograph.
    camera.position.y+=climb*33
    camera.position.lerp(home[0],ease)
    camera.position.x+=Math.sin(lift*Math.PI)*104
    target.y+=climb*8
    target.lerp(home[1],T.MathUtils.smoothstep(lift,.19,.96))
    camera.near=lift>.23?1:.068
    camera.far=12500
    camera.fov=T.MathUtils.lerp(w<760?76:seat?71:57,w<760?49:40,ease)
    camera.setViewOffset(w,h,0,Math.round(h*(w<760?.093:.042)*(1-ease)),w,h)
    camera.lookAt(target)
    if(!reduced)camera.rotateZ(.027*Math.sin(lift*Math.PI*2)+.0016*motion*Math.sin(d*.33))
    controls.target.copy(target)
    const look=camera.getWorldDirection(v())
    $('#compass svg').style.transform='rotate('+Math.atan2(-look.x,-look.z)+'rad)'
  }
  // Reserve the projected cap-to-collar area for the passenger view.
  // Use the actual camera projection, including its mobile view offset.
  function driverBounds(width,height){
    const face=portrait?.face
    if(!vehicle.visible||!face?.visible)return
    if(!face.geometry.boundingBox)face.geometry.computeBoundingBox()
    const {min,max}=face.geometry.boundingBox
    const p=v(),area={l:Infinity,r:-Infinity,t:Infinity,b:-Infinity}
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      p.set(x,y,z).applyMatrix4(face.matrixWorld).project(camera)
      if(Math.abs(p.z)>1)continue
      const u=(p.x+1)*width/2,screenY=(1-p.y)*height/2
      area.l=Math.min(area.l,u);area.r=Math.max(area.r,u)
      area.t=Math.min(area.t,screenY);area.b=Math.max(area.b,screenY)
    }
    if(area.r>=0&&area.l<=width&&area.b>=0&&area.t<=height)return area
  }
  function wrap(){passing(null);vehicle.visible=false;camera.clearViewOffset()}
  function orient(){
    const carPose=carState()
    const {x,z,heading}=carPose
    const position=v(x,roadY(x,z),z)
    const dx=Math.sin(heading)*1.4,dz=Math.cos(heading)*1.4
    const slope=Math.atan2(roadY(x-dx,z-dz)-roadY(x+dx,z+dz),2.8)
    radar(carPose)
    vehicle.position.copy(position)
    vehicle.rotation.set(slope,heading,0,'YXZ')
    const seat=cockpit||phase<2
    vehicle.visible=phase>=2
    occupants(passenger||!seat,seat,steerAngle)
    const w=canvas.clientWidth,h=canvas.clientHeight
    const bottom=$('#timeline').offsetHeight?h-$('#timeline').offsetTop+(w<761?100:76):w<761?124:82
    const cut=Math.min(.48,bottom/h+(w<761?0:.02))
    camera.fov=w<760?76:seat?70:55
    camera.setViewOffset(w,h,0,Math.round(h*cut*.5),w,h)
    const f=v(0,0,-1).applyQuaternion(vehicle.quaternion)
    let az=heading+yaw,elevation=pitch
    if(viewTarget){
      const delta=v(viewTarget.x,ground(viewTarget.x,viewTarget.z)+(viewTarget.height||5),viewTarget.z).sub(position)
      if(delta.length()>8){
        az=Math.atan2(-delta.x,-delta.z)
        elevation=Math.atan2(delta.y-2,Math.hypot(delta.x,delta.z))
      }
    }
    const direction=v(-Math.sin(az),0,-Math.cos(az))
    if(seat){
      camera.position.copy(position).add(v(phase<2?0:passenger?.37:-.39,passenger?1.57:1.64,passenger?.548:.39).applyQuaternion(vehicle.quaternion))
      camera.lookAt(camera.position.clone().add(direction).add(v(0,Math.tan(elevation+slope-.072),0)))
    }else{
      const back=direction.clone().multiplyScalar(w<760?-7.4:-8.35)
      camera.position.copy(position).add(back)
      camera.position.y+=Math.max(1.55,2.84+Math.sin(elevation)*4.5-slope*7.8)
      camera.position.y=Math.max(camera.position.y,ground(camera.position.x,camera.position.z)+1.5)
      const toward=position.clone().addScaledVector(direction,3.6)
      toward.y+=.65+f.y*3.5+Math.sin(elevation)*5
      camera.lookAt(toward)
    }
    $('#compass svg').style.transform='rotate('+az+'rad)'
    // Road selection remains a shortcut. In manual mode A/D turns the
    // chassis across intersections without switching to a scripted path.
    const crossing=index===0?(Math.abs(distance-202)<17?1:Math.abs(distance-408)<17?2:-1):
      index===3&&Math.abs(position.z+2120)<32?4:
      index===4&&Math.abs(position.z+6860)<23?5:
      index===3&&Math.abs(position.z+4810)<24?21:
      (index===1||index===2)&&Math.abs(position.x)<16?0:-1
    $('#turn').hidden=crossing<0
    if(crossing>=0){
      $('#turn').textContent='轉入'+$('#road').options[crossing].text
      $('#turn').onclick=()=>{
        brake()
        distance=crossing===0?(index===1?202:408):crossing===1?373:crossing===2?302:0
        routeSign=1
        index=crossing
        offset=yaw=pitch=0
        manual=viewTarget=null
        updateRoute()
        render()
      }
    }
    const nearestStop=stops.reduce((a,b)=>!a||Math.abs(distance-b.distance)<Math.abs(distance-a.distance)?b:a,null)
    const near=nearestStop&&Math.abs(nearestStop.distance-distance)<180?nearestStop:null
    if(near!==current){
      current=near
      $('#stop').value=near?String(stops.indexOf(near)):''
    }
    $('#speed').textContent=Math.round(Math.abs(speed)*3.6)
    $('#distance').value=distance/routes[index].length*1000
  }
  function step(now){
    if(!active)return
    if(last)quality(now-last)
    const dt=last?Math.min(.16,(now-last)/1000):0
    last=now
    const go=held.has('KeyW')||held.has('ArrowUp')
    const reverse=held.has('KeyS')||held.has('ArrowDown')
    const steer=+(held.has('KeyD')||held.has('ArrowRight'))- +(held.has('KeyA')||held.has('ArrowLeft'))

    const speedLimit=speedLimits[routes[index].kind]
    const target=automatic?(index<3?10:speedLimit??16):go?17:reverse?-6:0
    const accel=target===0?12:6
    speed+=clamp(target-speed,-accel*dt,accel*dt)
    streetTime+=dt
    const travel=dt*speed
    const desired=automatic?columnAngle(pose(index,distance+routeSign*4).yaw-
      pose(index,distance-routeSign*4).yaw,8):-steer*.7
    steerAngle=T.MathUtils.damp(steerAngle,desired,8,dt)
    if(automatic){
      distance=clamp(distance+travel*routeSign,0,routes[index].length)
      if(distance===0&&routeSign<0)brake()
      if(distance>=routes[index].length){
        if(index===0){index=3;distance=0;updateRoute()}
        else brake()
      }
    }else if(travel){
      manual=carState()
      const count=Math.ceil(Math.abs(travel)/.49)
      for(let i=0;i<count;i++){
        manual=driveStep(manual,steer,travel/count)
        if(manual.blocked){speed=0;break}
      }
      distance=manual.distance
      if(index!==manual.index){index=manual.index;updateRoute()}
    }
    wheels.forEach(w=>w.rotation.x-=travel/.39)
    renderNow()
    if(automatic||speed||held.size||Math.abs(steerAngle)>.003)frame=requestAnimationFrame(step)
    else{last=0;quality(null)}
  }
  function start(){
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(step)
  }
  function press(code){
    if(code==='Space')return brake()
    passenger=false
    $('#seat').textContent=cockpit?'跟車視角':'駕駛座'
    if(!held.size&&!automatic)last=0
    stopTime()
    auto(false)
    if(viewTarget)yaw=pitch=0
    viewTarget=null
    held.add(code)
    start()
  }
  window.addEventListener('keydown',e=>{
    if(!active||$('#mapPanel').open||$('#sources').open||e.target.matches('input[type=search],select'))return
    if(!codes.includes(e.code))return
    e.preventDefault()
    if(!e.repeat)press(e.code)
  })
  window.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',brake)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)brake()})
  document.querySelectorAll('[data-hold]').forEach(el=>{
    const code=el.dataset.hold
    el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(code)}
    el.onlostpointercapture=()=>held.delete(code)
    el.onclick=e=>{if(e.detail===0){press(code);setTimeout(()=>held.delete(code),300)}}
  })
  $('#cruise').onclick=()=>{
    if(automatic)return brake()
    stopTime()
    if(!manual&&routeSign>0&&distance>=routes[index].length-1)distance=0
    if(!manual&&routeSign<0&&distance<=1)distance=routes[index].length
    auto(true)
    start()
  }
  $('#seat').onclick=()=>{
    cockpit=!cockpit
    viewTarget=null
    yaw=pitch=0
    $('#seat').textContent=cockpit?'跟車視角':passenger?'軍官座':'駕駛座'
    render()
  }
  $('#road').onchange=e=>{
    brake()
    manual=null
    routeSign=1
    index=Number(e.target.value)
    distance=offset=yaw=pitch=0
    viewTarget=null
    updateRoute()
    e.target.blur()
    render()
  }
  $('#stop').onchange=e=>{
    if(e.target.value!=='')jump(stops[Number(e.target.value)].point)
    e.target.blur()
  }
  $('#distance').oninput=e=>{
    brake()
    manual=null
    distance=Number(e.target.value)*routes[index].length/1000
    viewTarget=null
    yaw=pitch=0
    render()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY}
    if(viewTarget){
      const {x,z,heading:h}=carState()
      yaw=Math.atan2(x-viewTarget.x,z-viewTarget.z)-h
      viewTarget=null
    }
  })
  canvas.addEventListener('pointermove',e=>{
    if(!active||!drag)return
    yaw+=(drag.x-e.clientX)*.006
    pitch=clamp(pitch+(e.clientY-drag.y)*.004,-.32,.42)
    drag={x:e.clientX,y:e.clientY}
    render()
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null})
  function forward(){yaw=pitch=0;viewTarget=null;render()}
  $('#ahead').onclick=forward
  return {get active(){return active},get time(){return streetTime},ready,takeWheel,visit,press,shoot,driverBounds,wrap,enter,leave,setPhase,jump,orient,brake,forward,carState,startAt}
}
