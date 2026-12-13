import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import jeep from './assets/jeep.glb?url&inline'
import {radar} from './atlas.js'
import {routeLabel,driveStep,roadY,lane,nearest,pose,routes} from './routes.js'
import {ground} from './terrain.js'
import {visiblePlaces} from './history.js'

const $=q=>document.querySelector(q)
const clamp=T.MathUtils.clamp
const v=(...coords)=>new T.Vector3(...coords)
const codes=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
export function driveMode({scene,camera,controls,render,stopTime,close,resetSize}){
  let active=false,phase=5,index=0,distance=102,offset=0,speed=0,automatic=false
  let manual=null,stopList=[]
  function carState(){
    if(manual)return manual
    const {position:p,yaw:heading}=pose(index,distance,lane(index,distance,0,phase))
    return {x:p.x,z:p.z,heading,index,distance}
  }
  function startAt(x,z){
    brake()
    const spot=nearest({x,z},phase)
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
  const vehicle=new T.Group()
  vehicle.visible=false
  scene.add(vehicle)
  const shade=document.createElement('canvas')
  shade.width=128
  shade.height=224
  const brush=shade.getContext('2d')
  brush.filter='blur(10px)'
  brush.fillStyle='#151510'
  brush.fillRect(25,24,78,176)
  const shadow=new T.Mesh(new T.PlaneGeometry(3.55,5.45),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(shade),transparent:true,opacity:.72,depthWrite:false
  }))
  shadow.rotation.x=-Math.PI/2
  shadow.position.set(.12,.046,.12)
  vehicle.add(shadow)
  new GLTFLoader().load(jeep,({scene:mesh})=>{
    car=mesh
    vehicle.add(car)
    for(let i=0;i<4;i++)wheels.push(car.getObjectByName('wheel'+i))
    car.traverse(obj=>{if(obj.isMesh)obj.receiveShadow=true})
    if(active)render()
  },undefined,()=>{
    $('#driveTip').textContent='車輛模型無法載入，仍可使用沿街視角。'
    cockpit=true
    if(active)render()
  })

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
    if(on){manual=viewTarget=null;yaw=pitch=0}
  }
  function brake(){
    held.clear()
    speed=0
    auto(false)
    last=0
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
    document.body.classList.remove('driving')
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
    index=p.index
    distance=p.distance
    offset=yaw=pitch=0
    updateRoute()
    viewTarget=point
    $('#stop').value=String(stops.findIndex(s=>s.point===point))
    render()
  }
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
    if(car)car.getObjectByName('driver').visible=!seat
    const w=canvas.clientWidth,h=canvas.clientHeight
    const bottom=h-$('#timeline').offsetTop+(w<761?100:76)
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
      camera.position.copy(position).add(v(phase<2?0:-.39,1.64,.39).applyQuaternion(vehicle.quaternion))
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
    const dt=last?Math.min(.16,(now-last)/1000):0
    last=now
    const go=held.has('KeyW')||held.has('ArrowUp')
    const reverse=held.has('KeyS')||held.has('ArrowDown')
    const steer=+(held.has('KeyD')||held.has('ArrowRight'))- +(held.has('KeyA')||held.has('ArrowLeft'))

    const target=automatic?(index<3?10:routes[index].kind==='homes'?8:16):go?17:reverse?-6:0
    const accel=target===0?12:6
    speed+=clamp(target-speed,-accel*dt,accel*dt)
    const travel=dt*speed
    if(automatic){
      distance=clamp(distance+travel,0,routes[index].length)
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
    render()
    if(automatic||speed||held.has('KeyW')||held.has('KeyS')||held.has('ArrowUp')||held.has('ArrowDown'))frame=requestAnimationFrame(step)
    else last=0
  }
  function start(){
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(step)
  }
  function press(code){
    if(code==='Space')return brake()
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
    if(distance>=routes[index].length-1)distance=0
    auto(true)
    start()
  }
  $('#seat').onclick=()=>{
    cockpit=!cockpit
    viewTarget=null
    yaw=pitch=0
    $('#seat').textContent=cockpit?'跟車視角':'駕駛座'
    render()
  }
  $('#road').onchange=e=>{
    brake()
    manual=null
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
  return {get active(){return active},enter,leave,setPhase,jump,orient,brake,forward,carState,startAt}
}
