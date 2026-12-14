import {playbackClock} from './playback.js'
import {captions,airChapters} from './flight.js'
import {chapters,duration,liftTime,tripFrame} from './trip.js'
import {MathUtils} from 'three'

const $=q=>document.querySelector(q)
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function roadMovie({icon,canvas,enter,exit,render,renderNow,quality}){
  let active=false,running=false,second=0,last=null,frame,rate=1,seat=true
  let yaw=0,pitch=0,drag=null,position=tripFrame(0)
  const play=$('#roll'),seek=$('#seek'),title=$('#chapter')
  seek.max=duration
  let menu,keys=[]
  function navigation(){
    const flying=second>=liftTime
    const list=flying?airChapters:chapters
    if(menu!==list){
      menu=list
      keys=list.map(([at,name,focus=at])=>{
        const button=document.createElement('button')
        button.textContent=name
        button.onclick=()=>jump(focus)
        return button
      })
      $('#chapters').replaceChildren(...keys)
    }
    const selected=list.findLastIndex(([at])=>second>=at)
    keys.forEach((button,i)=>{
      const next=String(i===selected)
      if(button.getAttribute('aria-current')!==next)button.setAttribute('aria-current',next)
    })
    const name=flying?captions.findLast(([at])=>second>=at)[1]:chapters[position.chapter][1]
    if(title.textContent!==name)title.textContent=name
  }
  function sync(){
    const finished=second>=duration
    const word=running?'暫停':finished?'重播':second?'繼續':'播放行程'
    play.innerHTML=icon(running?'pause':'play')+word
    play.setAttribute('aria-pressed',String(running))
    $('#filmSeat').textContent=seat?'跟車視角':'軍官座'
    $('#filmSeat').hidden=second>=liftTime
    $('#movie').classList.toggle('playing',running)
    document.body.classList.toggle('airborne',active&&second>=liftTime)
    if(active)$('#drive').lastChild.textContent=second>=liftTime?'此地開車':'接手駕駛'
    navigation()
    $('#leg').textContent=second>=liftTime?'環城航拍 · 3D 模擬':seat?'軍官右座 · 自動駕駛':'跟車 · 自動駕駛'
  }
  const advance=playbackClock()
  function paint(immediate=false){
    const prev=position.chapter
    position=tripFrame(second)
    if(position.chapter!==prev)sync()
    else if(second>=liftTime)navigation()
    seek.value=second
    seek.style.setProperty('--pos',second/duration*100+'%')
    const time=stamp(second)+' / '+stamp(duration)
    if($('#runtime').textContent!==time)$('#runtime').textContent=time
    if(immediate)renderNow()
    else render()
  }
  function pause(){
    if(!running)return
    running=false
    cancelAnimationFrame(frame)
    last=null
    sync()
    quality(null)
  }
  function tick(now){
    if(!running)return
    if(last!==null){
      const delta=Math.max(0,now-last)
      quality(delta)
      second=Math.min(duration,second+advance(delta)*.001*rate)
    }else advance(null)
    last=now
    paint(true)
    if(second>=duration)pause()
    else frame=requestAnimationFrame(tick)
  }
  function jump(at){
    second=MathUtils.clamp(at,0,duration)
    last=null
    yaw=pitch=0
    paint()
    sync()
  }
  function toggle(){
    if(running)return pause()
    if(second>=duration)jump(0)
    running=true
    sync()
    last=null
    frame=requestAnimationFrame(tick)
  }
  function open(){
    if(active)return
    enter()
    seat=true
    active=true
    document.body.classList.add('screening')
    $('#movie').hidden=false
    $('#roadMovie').setAttribute('aria-pressed',true)
    $('#drive').lastChild.textContent='接手駕駛'
    $('#perspective').setAttribute('aria-pressed',false)
    $('#top').setAttribute('aria-pressed',false)
    jump(0)
  }
  function close(){
    if(!active)return
    pause()
    drag=null
    active=false
    $('#movie').hidden=true
    document.body.classList.remove('screening','airborne')
    $('#roadMovie').setAttribute('aria-pressed',false)
    $('#drive').lastChild.textContent='駕車漫遊'
    exit()
  }
  $('#roadMovie').onclick=()=>{
    if(active)jump(0)
    else open()
    if(!running&&!matchMedia('(prefers-reduced-motion: reduce)').matches)toggle()
  }
  play.onclick=toggle
  seek.oninput=()=>jump(Number(seek.value))
  $('#filmSeat').onclick=()=>{seat=!seat;yaw=pitch=0;sync();render()}
  $('#filmRate').onclick=()=>{
    rate=rate===4?1:rate*2
    $('#filmRate').textContent=rate+'×'
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active||second>=liftTime)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY}
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return
    yaw=MathUtils.clamp(yaw+(drag.x-e.clientX)*.005,-1.42,1.65)
    pitch=MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,-.18,.33)
    drag={x:e.clientX,y:e.clientY}
    render()
  })
  canvas.addEventListener('lostpointercapture',()=>{drag=null;yaw=pitch=0;if(active)render()})
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  return {open,close,toggle,pause,jump,recenter(){yaw=pitch=0;render()},
    get active(){return active},get playing(){return running},
    get state(){return {...position,seat,yaw,pitch}}}
}
