import {advance,circuit,historyShots,shotLength} from './tour.js'
import {timeline,ticks} from './history.js'

const $=s=>document.querySelector(s)
const number=n=>String(n).padStart(2,'0')
const clock=ms=>{
  const seconds=Math.floor(ms/1000)
  return number(Math.floor(seconds/60))+':'+number(seconds%60)
}
const rates=[1,1.5,2,.5]
export function createPlayer({icon,getPhase,getTime,setTime,prepare,beginShot,frame,resetShot,drawRoute,finishMotion}){
  const panel=$('#timeline'),bar=$('#segments'),play=$('#play')
  let city=true,stops=[],stop=0,running=false,ended=false,progress=0,rate=1
  let last,request,tracking=false
  const index=()=>city?stop:getTime()
  const count=()=>city?stops.length:timeline.length
  const shot=()=>city?stops[stop]:historyShots[getTime()]
  const label=i=>city?stops[i].name:ticks[i]
  function refreshStops(){
    const previous=stops[stop]
    stops=circuit(getPhase())
    stop=Math.max(0,stops.findIndex(p=>p.x===previous?.x&&p.z===previous.z))
    bar.replaceChildren(...stops.map((point,i)=>{
      const button=document.createElement('button')
      button.title=number(i+1)+'　'+point.name
      button.setAttribute('aria-label','第 '+(i+1)+' 站，'+point.name)
      button.onclick=()=>seek(i,running)
      return button
    }))
    $('#period').textContent=ticks[getTime()].replace('s',' 年代')
    sync()
  }
  function status(){
    const noun=city?'導覽':'歷史'
    const action=running?'暫停':ended?'重播':progress||tracking?'繼續':'播放'
    const title=action+noun
    play.innerHTML=icon(running?'pause':'play')+title
    play.title=title+(document.body.classList.contains('driving')?'（切換至航拍）':'')
    play.setAttribute('aria-label',title)
    panel.classList.toggle('running',running)
    panel.classList.toggle('finished',ended)
    $('#playState').textContent=running?'播放中':ended?'已播完':progress||tracking?'已暫停':city?'全市巡遊':'歷史回顧'
    $('#upNext').textContent=ended?'全程結束':index()+1<count()?(city?'下一站　':'接著　')+label(index()+1):city?'最後一站':'最後一節'
    updateProgress()
  }
  function updateProgress(){
    const idleEnd=!city&&!running&&!progress&&index()===count()-1
    const stamp=idleEnd?'全長 '+clock(count()*shotLength):
      clock((index()+progress)*shotLength)+' / '+clock(count()*shotLength)
    if($('#counter').textContent!==stamp)$('#counter').textContent=stamp
    panel.style.setProperty('--elapsed',progress)
  }
  function sync(){
    const i=index()
    $('#prev').disabled=i===0
    $('#next').disabled=i===count()-1
    for(const [id,dir] of [['prev','上'],['next','下']]){
      const name=dir+(city?'一站':'一個年代')
      $('#'+id).title=name
      $('#'+id).setAttribute('aria-label',name)
    }
    if(city){
      const place=stops[i]
      $('#ordinal').textContent=number(i+1)+' / '+number(count())
      $('#where').textContent=place.district+'區'
      $('#stopName').textContent=place.name
      $('#stopStory').textContent=place.story
      Array.from(bar.children).forEach((b,n)=>{
        b.classList.toggle('visited',n<i)
        b.setAttribute('aria-current',n===i)
      })
      drawRoute(stops,i)
    }
    status()
  }
  function pause(){
    if(!running)return
    running=false
    cancelAnimationFrame(request)
    finishMotion()
    status()
  }
  function reset(){
    pause()
    tracking=false
    ended=false
    progress=0
    resetShot()
  }
  function mode(next){
    if(city===next)return
    reset()
    city=next
    panel.dataset.mode=city?'city':'time'
    $('#cityMode').setAttribute('aria-pressed',city)
    $('#timeMode').setAttribute('aria-pressed',!city)
    sync()
  }
  function setIndex(i){
    if(city)stop=i
    else return setTime(i)
    sync()
  }
  function begin(){
    prepare()
    tracking=true
    beginShot(shot(),progress)
    running=true
    last=null
    status()
    request=requestAnimationFrame(tick)
  }
  function tick(now){
    if(!running)return
    // A slow first paint or shader compilation should not use up a stop
    // before anyone sees it. Start each shot from a displayed frame.
    const delta=last===null?0:Math.max(0,now-last)
    const state=advance(progress,Math.min(delta,1000),rate,index(),count())
    progress=state.progress
    last=now
    if(state.index!==index()){
      setIndex(state.index)
      beginShot(shot())
      last=null
    }
    updateProgress()
    frame(shot(),progress,delta)
    if(state.ended){
      ended=true
      pause()
      return
    }
    request=requestAnimationFrame(tick)
  }
  function seek(i,autoplay=false){
    if(i<0||i>=count())return
    reset()
    setIndex(i)
    if(autoplay)begin()
    else if(city){
      prepare()
      beginShot(shot())
      frame(shot(),.65)
    }
  }
  function toggle(){
    if(running)return pause()
    if(ended||(!city&&!tracking&&!progress&&index()===count()-1)){
      // Give immediate visual feedback before a historical scene is rebuilt.
      running=true
      ended=false
      status()
      request=requestAnimationFrame(()=>{
        request=requestAnimationFrame(()=>seek(0,true))
      })
      return
    }
    if(!tracking)return begin()
    running=true
    last=null
    status()
    request=requestAnimationFrame(tick)
  }
  function interrupt(){
    pause()
    if(tracking){
      tracking=false
      resetShot()
    }
  }
  $('#cityMode').onclick=()=>{if(!city){mode(true);seek(stop)}}
  $('#timeMode').onclick=()=>mode(false)
  $('#prev').onclick=()=>seek(index()-1,running)
  $('#next').onclick=()=>seek(index()+1,running)
  play.onclick=toggle
  $('#rate').onclick=()=>{
    rate=rates[(rates.indexOf(rate)+1)%rates.length]
    $('#rate').textContent=rate+'×'
    $('#rate').setAttribute('aria-label','播放速度，現在 '+rate+' 倍')
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('blur',pause)
  return {
    get city(){return city},get stop(){return stop},get stops(){return stops},
    get playing(){return running},refreshStops,interrupt,pause,toggle,
    history(){mode(false)},
    showCity({x,z}){mode(true);this.nearby(x,z)},
    selectTime(i){mode(false);seek(i)},
    start(i,play){mode(true);seek(i,play)},
    nearby(x,z){
      if(!city)return
      reset()
      stop=stops.reduce((best,p,i)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(stops[best].x-x,stops[best].z-z)?i:best,0)
      sync()
    }
  }
}
