import {baseRegion,neighbourhoods} from './city.js'
import {createPlayer} from './player.js'
import {bindAtlas,drawRoute} from './atlas.js'
import {film} from './film.js'
import {sources,years,referenceFor} from './evidence.js'
import {driveMode} from './drive.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildModel,freeModel } from './model.js'
import { ground } from './terrain.js'
import { timeline,ticks,visiblePlaces } from './history.js'

const $=q=>document.querySelector(q)
const icons={
  route:'M7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM21 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 6h10a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h10',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  film:'M3 4h18v16H3zM7 4v16m10-16v16M3 8h4m-4 4h4m-4 4h4m10-8h4m-4 4h4m-4 4h4M7 12h10',
  car:'M3 16v-5l2-6h14l2 6v5H3ZM3 11h18M6 16v3H3v-3M18 16v3h3v-3M6 13.6h2M16 13.6h2',
  cube:'M12 2 2 7.5v10L12 23l10-5.5v-10L12 2ZM2 7.5l10 5.4 10-5.4M12 13v10M7 5l10 5.3',
  map:'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
  plus:'M4 12h16M12 4v16', minus:'M4 12h16', close:'M5 5l14 14M5 19 19 5',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
  locate:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0Z',
  list:'M9 5h13M9 12h13M9 19h13M3 5h1M3 12h1M3 19h1',
  book:'M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4Q16 2 12 6v15',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  play:'M6 4v16l14-8Z',pause:'M6 5h4v14H6ZM14 5h4v14h-4Z',next:'M8 5l8 7-8 7',prev:'M16 5l-8 7 8 7',
  mouse:'M5.5 9a6.5 6.5 0 0 1 13 0v6a6.5 6.5 0 0 1-13 0ZM12 6v4'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="${['play','pause'].includes(k)?'currentColor':'none'}"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const viewport=$('#viewport'),panel=$('#timeline'),drawer=$('#drawer'),detail=$('#detail')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,2,6600)
const canvas=document.createElement('canvas')
const context=canvas.getContext('webgl2',{antialias:true,alpha:false})
if(!context){
  $('#loading').textContent='這部裝置目前無法顯示 3D 全景。請開啟瀏覽器的硬體加速，並使用支援 WebGL 2 的瀏覽器重新載入。'
  throw new Error('WebGL 2 unavailable')
}
const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
viewport.appendChild(renderer.domElement)
scene.background=new T.Color('#d6e2dc')
const pixels=new Uint8Array(256*256)
let seed=1147
for(let i=0;i<pixels.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  pixels[i]=seed>>>24
}
const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
noise.magFilter=noise.minFilter=T.LinearFilter
noise.wrapS=noise.wrapT=T.RepeatWrapping
noise.needsUpdate=true
const sky=new T.Mesh(new T.SphereGeometry(5300,40,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{grain:{value:noise}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;
    uniform sampler2D grain;
    float cloud(vec2 uv){
      return .49*texture2D(grain,uv).r+.27*texture2D(grain,uv*2.1).r+
             .14*texture2D(grain,uv*4.4).r+.07*texture2D(grain,uv*9.1).r+.03*texture2D(grain,uv*19.).r;
    }
    void main(){
      vec3 dir=normalize(ray);
      vec3 sky=mix(vec3(.91,.87,.71),vec3(.196,.48,.69),smoothstep(-.035,.64,dir.y));
      if(dir.y>.015){
        vec2 uv=dir.xz*(.016/max(.05,dir.y));
        float haze=smoothstep(.4,.69,cloud(uv));
        sky=mix(sky,vec3(.99,.945,.855),haze*.78*smoothstep(.015,.23,dir.y));
      }
      float glare=max(dot(dir,normalize(vec3(-.64,.63,-.3))),0.);
      sky+=vec3(.94,.73,.44)*(pow(glare,16.)*.26+pow(glare,600.));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
}))
sky.renderOrder=1000
scene.add(sky)
scene.fog=new T.FogExp2('#f5f0db',.00047)
const sun=new T.DirectionalLight('#fff0d4',2.92)
sun.position.set(-640,630,-300)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-745,right:745,bottom:-745,top:745,near:10,far:2250})
sun.shadow.normalBias=.75
sun.shadow.bias=-.00016
scene.add(sun,new T.HemisphereLight('#ebf3ff','#bfbdab',1.34))

const controls=new OrbitControls(camera,renderer.domElement)
controls.minDistance=95
controls.maxDistance=4800
controls.maxPolarAngle=Math.PI*.466
controls.minPolarAngle=.001
controls.screenSpacePanning=false
controls.rotateSpeed=.55
controls.panSpeed=.65
controls.zoomSpeed=.86
let width,height,current=-1,phase=-1,model,labels=[],selection=null,flight,scheduled,shotStart,featured
const ride=driveMode({scene,camera,controls,render:requestDraw,stopTime:pause,close:closePanels,resetSize:resize})
film()
const base=baseRegion()
let city,cityStage=-1
scene.add(base,sun.target)
const shadowCenter=new T.Vector3(0,0,0)
function drawWorld(){
  const anchor=ride.active?camera.position:controls.target
  const height=camera.position.y-anchor.y
  const radius=ride.active?146:Math.min(1500,Math.max(580,height*1.6))
  if(shadowCenter.distanceTo(anchor)>radius*.39||Math.abs(sun.shadow.camera.right-radius)>radius*.3){
    shadowCenter.copy(anchor)
    sun.position.set(-640,630,-300).add(anchor)
    sun.target.position.copy(anchor)
    Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius})
    sun.shadow.normalBias=ride.active?.09:.75
    sun.shadow.camera.updateProjectionMatrix()
    renderer.shadowMap.needsUpdate=true
  }
  const limit=ride.active?1650:Math.max(draft?1750:3000,height*2.6)
  scene.fog.density=ride.active?(anchor.y>130?.00172:.00126):Math.min(.00056,1.45/Math.max(height,1))
  sky.scale.setScalar(Math.max(1,(height+3900)/5100))
  sky.position.copy(camera.position)
  // Keep the central terrain tile visible across district boundaries.
  model.visible=Math.hypot(camera.position.x,camera.position.z)<limit+1811
  for(const m of city.children){
    const d=m.userData.distance
    if(!d)continue
    const s=m.boundingSphere
    m.visible=s.center.distanceTo(camera.position)<s.radius+Math.min(limit,d+(ride.active?0:height*1.3))
  }
  for(const layer of base.children)for(const mesh of layer.children){
    if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
    const s=mesh.geometry.boundingSphere
    mesh.visible=s.center.distanceTo(camera.position)<s.radius+limit
  }
  renderer.render(scene,camera)
}
// On slow devices cut rendering cost during the flight only. Pausing returns
// to a full-resolution still with the same camera and shadow map.
let draft=false,slowFrames=0,stalls=0
function finishMotion(){
  if(!draft)return
  draft=false
  sun.castShadow=true
  renderer.shadowMap.needsUpdate=true
  resize()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const player=createPlayer({
  icon,getPhase:()=>phase,getTime:()=>current,setTime,drawRoute,finishMotion,
  prepare(){
    cancelAnimationFrame(flight)
    closePanels()
    ride.leave()
  },
  beginShot(point,progress=0){
    cancelAnimationFrame(scheduled)
    scheduled=null
    const from=controls.target.clone()
    const span=Math.hypot(point.x-from.x,point.z-from.z)
    shotStart={from,eye:camera.position.clone(),span,progress}
    featured=labels.find(label=>label.point.name===point.name)?.point
  },
  frame(point,progress,delta=0){
    // If even the lower resolution takes over a second per frame, switch
    // to one composed view per stop so playback controls remain usable.
    if(draft&&delta>1000)stalls++
    const still=reduced.matches||stalls>=2
    if(still&&shotStart.settled)return
    shotStart.settled=still
    const moving=player.playing&&!still
    if(moving&&delta>100)slowFrames++
    if(moving&&slowFrames>=2&&!draft){
      draft=true
      renderer.setPixelRatio(Math.min(devicePixelRatio,.82,860/width))
      sun.castShadow=false
    }
    const {from,eye,span,progress:start}=shotStart
    const p=still?1:progress
    const t=still?1:T.MathUtils.clamp((p-start)/Math.min(.35,1-start||1),0,1)
    const blend=t*t*(3-2*t)
    const angle=point.angle+(still ? .28 : p*.67)
    const r=point.range*(width<760?1.42:1)*(1.2-.36*p)
    const focus=new T.Vector3(point.x,ground(point.x,point.z),point.z)
    const end=focus.clone().add(new T.Vector3(Math.sin(angle)*r,r*(.64-.16*p),Math.cos(angle)*r))
    controls.target.lerpVectors(from,focus,blend)
    camera.position.lerpVectors(eye,end,blend)
    camera.position.y+=Math.sin(Math.PI*blend)*Math.min(1350,span*.26)
    // Clear the rising terrain on the approach to Yangmingshan.
    camera.position.y=Math.max(camera.position.y,ground(camera.position.x,camera.position.z)+45)
    // The shot clock already runs in an animation frame. Project labels and
    // render now so a new caption never leads the camera by an extra frame.
    if(player.playing){
      cancelAnimationFrame(scheduled)
      drawFrame()
    }else requestDraw()
  },
  resetShot(){featured=null;requestDraw()}
})
function pause(){player.interrupt()}
bindAtlas({
  player,
  getPhase:()=>phase,getCar:()=>ride.active?ride.carState():null,
  pause(){pause();ride.brake();closePanels();cancelAnimationFrame(flight)},
  fly(x,z){
    ride.leave()
    player.nearby(x,z)
    const y=ground(x,z)
    move(new T.Vector3(x+78,y+255,z+520),new T.Vector3(x,y,z+77),false)
  },
  drive(x,z){
    if(!ride.active)$('#drive').click()
    ride.startAt(x,z)
  }
})
function resize(){
  width=viewport.clientWidth
  height=viewport.clientHeight
  camera.near=ride.active?.076:2
  camera.far=ride.active?6100:12500
  camera.aspect=width/height
  camera.fov=width<760?49:40
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(draft?Math.min(devicePixelRatio,.82,860/width):Math.min(devicePixelRatio,1.6))
  renderer.setSize(width,height)
  measureLabels()
  requestDraw()
}
function home(){
  const mobile=width<760
  return [new T.Vector3(mobile?9:24,mobile?355:302,mobile?1080:790),new T.Vector3(0,0,mobile?195:92)]
}
function move(end,look,animate=true){
  pause()
  const start=camera.position.clone(),focus=controls.target.clone(),time=performance.now()
  cancelAnimationFrame(flight)
  const duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?700:0
  function update(now){
    const t=duration?Math.min(1,(now-time)/duration):1
    const k=t*t*(3-2*t)
    camera.position.lerpVectors(start,end,k)
    controls.target.lerpVectors(focus,look,k)
    controls.update()
    if(t<1)flight=requestAnimationFrame(update)
    else requestDraw()
  }
  update(time)
}
controls.addEventListener('start',()=>{pause();cancelAnimationFrame(flight)})
controls.addEventListener('change',requestDraw)
window.addEventListener('resize',resize)
function requestDraw(){
  if(!scheduled)scheduled=requestAnimationFrame(drawFrame)
}
function drawFrame(){
  scheduled=null
  if(ride.active){
    ride.orient()
    drawWorld()
    drawLabels()
    return
  }
  controls.target.y=ground(controls.target.x,controls.target.z)
  const before=controls.target.clone()
  controls.target.clamp(new T.Vector3(-7180,0,-14800),new T.Vector3(14400,1300,13000))
  camera.position.add(controls.target.clone().sub(before))
  camera.position.y=Math.max(ground(camera.position.x,camera.position.z)+20,camera.position.y)
  camera.lookAt(controls.target)
  drawWorld()
  // A tour changes the camera directly, outside OrbitControls' own updates.
  const offset=camera.position.clone().sub(controls.target)
  $('#compass svg').style.transform='rotate('+Math.atan2(offset.x,offset.z)+'rad)'
  const top=offset.angleTo(camera.up)<.16
  $('#top').setAttribute('aria-pressed',top)
  $('#perspective').setAttribute('aria-pressed',!top)
  drawLabels()
}
function zoom(factor){
  const d=camera.position.clone().sub(controls.target)
  move(controls.target.clone().add(d.multiplyScalar(factor)),controls.target.clone())
}
$('#plus').onclick=()=>zoom(.7)
$('#minus').onclick=()=>zoom(1.45)
$('#drive').onclick=()=>{
  if(ride.active){aerial(false);player.showCity(controls.target)}
  else{
    cancelAnimationFrame(flight)
    const {x,z}=controls.target
    player.history()
    ride.enter(phase)
    if(Math.hypot(x,z)>600)ride.startAt(x,z)
    else if(Math.hypot(ride.carState().x,ride.carState().z)>600)ride.startAt(0,356)
    $('#top').setAttribute('aria-pressed',false)
    $('#perspective').setAttribute('aria-pressed',false)
  }
}
function aerial(vertical){
  const animate=!ride.active
  const {x,z}=ride.active?ride.carState():controls.target
  ride.leave()
  closePanels()
  const focus=new T.Vector3(x,ground(x,z),z)
  const offset=vertical?new T.Vector3(0,width<760?1350:1580,2):new T.Vector3(24,284,615)
  move(focus.clone().add(offset),focus,animate)
}
$('#home').onclick=()=>{player.nearby(0,145);const animate=!ride.active;ride.leave();closePanels();move(...home(),animate)}
$('#perspective').onclick=()=>aerial(false)
$('#top').onclick=()=>aerial(true)
$('#compass').onclick=()=>{
  if(ride.active)return ride.forward()
  const d=camera.position.clone().sub(controls.target)
  move(controls.target.clone().add(new T.Vector3(0,d.y,Math.hypot(d.x,d.z))),controls.target.clone())
}
$('#fullscreen').hidden=!document.fullscreenEnabled
$('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.addEventListener('fullscreenchange',()=>{
  const b=$('#fullscreen')
  b.innerHTML=icon(document.fullscreenElement?'shrink':'expand')
  b.title=document.fullscreenElement?'離開全螢幕':'全螢幕'
  b.setAttribute('aria-label',b.title)
})

function createLabels(){
  $('#markers').replaceChildren()
  labels=visiblePlaces(phase).map(point=>{
    const el=document.createElement('button')
    const {water,road,far,name,x,z}=point
    el.className='marker '+(water?'water':road?'road':far?'far':'')
    el.textContent=name
    el.onclick=()=>select(point)
    $('#markers').append(el)
    return {el,point,position:new T.Vector3(x,ground(x,z)+(point.height??(water||road?1:far?26:7)),z)}
  })
}
function measureLabels(){
  const container=$('#markers'),hidden=container.hidden
  container.hidden=false
  for(const label of labels)label.el.hidden=false
  for(const label of labels){
    label.w=label.el.offsetWidth
    label.h=label.el.offsetHeight
  }
  container.hidden=hidden
}
function drawLabels(){
  if($('#markers').hidden)return
  const maxY=panel.offsetTop-(ride.active?143:56)
  const tools=$('.camera').getBoundingClientRect(),top=viewport.getBoundingClientRect().top
  const taken=[{l:0,t:0,r:width<760?300:433,b:ride.active?156:width<760?66:82},{l:width-125,t:0,r:width,b:104},
    {l:tools.left,t:tools.top-top,r:width,b:tools.bottom-top}]
  if(ride.active){
    const rect=$('#minimap').getBoundingClientRect()
    taken.push({l:rect.left,t:rect.top-top,r:rect.right,b:rect.bottom-top})
  }
  const featuredPoint=selection||featured
  const order=featuredPoint?[...labels].sort((a,b)=>(b.point===featuredPoint)-(a.point===featuredPoint)):labels
  for(const {el,point,position,w,h} of order){
    const pos=position.clone().project(camera)
    const x=Math.round((pos.x+1)*width/2),y=Math.round((1-pos.y)*height/2)
    el.hidden=true
    if(point.regional && position.distanceTo(camera.position)>Math.max(2600,controls.getDistance()*2))continue
    if(ride.active && (point.far||point.water||point.road||position.distanceTo(camera.position)>235))continue
    if(Math.abs(pos.z)>1||x<8||x>width-8||y<8||y>maxY)continue
    const plain=point.water||point.road||point.far
    el.hidden=false
    if(!w)continue

    const options=plain?[0]:width<760?[16,45]:[22,54,85]
    el.classList.toggle('active',featuredPoint===point)
    let placed=false
    for(const stem of options){
      const leftLimit=width<760?6:10
      const l=Math.max(leftLimit,Math.min(x-w/2,width-w-leftLimit)),t=y-(plain?h/2:h+stem),r=l+w,b=t+h
      if(Math.abs(l+w/2-x)>w*.38||t<10||b>maxY||taken.some(q=>l<q.r+10 && r>q.l-10 && t<q.b+9 && b>q.t-9))continue
      taken.push({l,t,r,b:plain?b:y})
      el.style.left=(l+w/2)+'px'
      el.style.setProperty('--pin',(x-l)+'px')
      el.style.top=y+'px'
      el.style.setProperty('--stem',stem+'px')
      placed=true
      break
    }
    el.hidden=!placed
  }
}
document.fonts.ready.then(()=>{measureLabels();drawLabels()})
function showNames(show){
  $('#labels').setAttribute('aria-checked',show)
  $('#markers').hidden=!show
  if(show)drawLabels()
}
$('#labels').onclick=()=>showNames($('#markers').hidden)
function closePanels(){
  drawer.hidden=detail.hidden=true
  selection=null
  drawLabels()
}
function select(point){
  pause()
  if(ride.active)ride.brake()
  selection=point
  drawer.hidden=true
  detail.hidden=false
  $('#detail h2').textContent=point.name
  $('#detail p').textContent=point.info
  const ref=referenceFor(point.name)
  $('#confidence').textContent=point.regional?'區域示意 · 道路與建築推估':point.far?'遠景方位示意':ref==='bridge'?'橋寬參照文史資料 · 橋位概估':
    phase===5?'依航拍圖定位 · 外觀推估':'由後期照片回推 · 位置待考'
  $('#cite').hidden=!ref
  $('#cite').onclick=()=>showSources([ref])
  detail.classList.toggle('lower',width<760 && (labels.find(l=>l.point===point)?.el.offsetTop??0)<height*.42)
  $('#focus').hidden=!!point.far
  drawLabels()
}
function focus(point){
  showNames(true)
  if(ride.active)return ride.jump(point)
  const {x,z}=point
  player.nearby(x,z)
  const y=ground(x,z)
  const target=new T.Vector3(x,y,z+(point.height?12:50))
  move(new T.Vector3(x+68,y+(point.height?211:156),z+306),target,!point.regional)
}
function filterList(){
  const query=$('#drawer input').value.trim().toLowerCase().replaceAll('台','臺')
  const list=$('#list')
  list.replaceChildren()
  for(const {point} of labels){
    if(!point.name.toLowerCase().includes(query))continue
    const row=document.createElement('button')
    row.innerHTML=icon('pin')+point.name
    row.onclick=()=>{
      select(point)
      if(!point.far)focus(point)
      else{ride.leave();showNames(true);move(...home(),false)}
    }
    list.append(row)
  }
  if(!list.children.length)list.textContent='這個年代沒有符合的地點'
}
$('#drawer input').oninput=filterList
$('#index').onclick=()=>{
  const open=drawer.hidden
  closePanels()
  if(open){
    pause()
    if(ride.active)ride.brake()
    drawer.hidden=false
    $('#drawer input').value=''
    filterList()
    $('#drawer input').focus()
  }
}
$('#focus').onclick=()=>{focus(selection);detail.hidden=true}
document.querySelectorAll('aside .panelhead button').forEach(el=>el.onclick=closePanels)
function showSources(keys){
  pause()
  ride.brake()
  const main=$('#records'),others=$('#otherRecords')
  main.replaceChildren()
  others.replaceChildren()
  $('#records').previousElementSibling.textContent=keys===years[current]?'與所選年代相關的史料':'與此地點相關的史料'
  for(const [key,source] of Object.entries(sources)){
    const item=document.createElement('details')
    item.open=keys.includes(key)
    const heading=document.createElement('summary')
    heading.textContent=source.title
    const text=document.createElement('p')
    text.textContent=source.text
    const link=document.createElement('a')
    link.href=source.url
    link.textContent=source.label
    link.target='_blank'
    link.rel='noopener'
    item.append(heading,text,link)
    ;(item.open?main:others).append(item)
  }
  $('#sources').showModal()
  $('#sources').scrollTop=keys===years[current]?0:main.offsetTop-64
}
$('#about').onclick=()=>showSources(years[current])
$('#sources button').onclick=()=>$('#sources').close()

const nodes=ticks.map((label,i)=>{
  const el=document.createElement('button')
  el.className='tick'
  el.style.left=100*i/(ticks.length-1)+'%'
  el.innerHTML='<span>'+label+'</span>'
  el.setAttribute('aria-label',label+' '+timeline[i][2])
  el.onclick=()=>player.selectTime(i)
  $('#ticks').append(el)
  return el
})
function setTime(i){
  if(i<0||i>=timeline.length)return
  closePanels()
  current=i
  const [year,month,heading,story,stage]=timeline[i]
  $('#year').textContent=year
  $('#month').textContent=month
  $('#eventName').textContent=heading
  $('#eventStory').textContent=story
  nodes.forEach((node,n)=>{
    node.classList.toggle('past',n<i)
    node.setAttribute('aria-current',i===n)
  })
  $('#ticks').style.setProperty('--position',100*i/(timeline.length-1)+'%')
  if(phase!==stage){
    if(model){scene.remove(model);freeModel(model)}
    phase=stage
    ride.setPhase(phase)
    const tier=phase===3?2:phase
    if(tier!==cityStage){
      if(city){scene.remove(city);freeModel(city)}
      city=neighbourhoods(phase)
      scene.add(city)
      cityStage=tier
    }
    model=buildModel(phase)
    scene.add(model)
    renderer.shadowMap.needsUpdate=true
    createLabels()
    measureLabels()
  }
  requestDraw()
  player.refreshStops()
}
document.addEventListener('keydown',e=>{
  if($('#sources').open||$('#mapPanel').open)return
  if(e.key==='Escape'){
    player.pause()
    if(drawer.hidden && detail.hidden && ride.active)$('#drive').click()
    else closePanels()
  }
  if(ride.active||e.target.matches('input,select,textarea'))return
  if(e.code==='Space'&&!e.target.closest('button,a')){
    e.preventDefault()
    if(!e.repeat)player.toggle()
  }
  if(e.key==='ArrowLeft')$('#prev').click()
  if(e.key==='ArrowRight')$('#next').click()
})
resize()
setTime(timeline.length-1)
move(...home(),false)
$('#loading').hidden=true
