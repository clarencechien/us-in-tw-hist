import {districts,waterways,height} from './region.js'
import {routeLabel,samples,routes,nearest,pose} from './routes.js'

const $=q=>document.querySelector(q)
const width=920,H=1100,cx=380,cz=540,scale=.046
const points=[...districts,['士林','天母美軍宿舍',770,-5110],['士林','陽明山美軍宿舍',2275,-6860],['士林','仰德大道',2428,-3514]]
// Cache local stretches so moving the jeep only redraws nearby roads.
const stretches=samples.map(points=>{
  const chunks=[]
  for(let start=0;start<points.length-1;start+=90){
    const end=Math.min(start+90,points.length-1),coords=[]
    for(let i=start;i<end;i+=3)coords.push([points[i].position.x,points[i].position.z])
    coords.push([points[end].position.x,points[end].position.z])
    chunks.push(coords)
  }
  return chunks
})
function lines(c,project,k,current=-1,car=null){
  function path(path,color,w){
    c.beginPath()
    for(const [x,z] of path)c.lineTo(...project(x,z))
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  for(const [w,p] of waterways)path(p,'#79adb4',Math.max(5,Math.min(60,k*w)))
  path([[-1280,-167],[-475,-130],[-125,-169],[0,-114],[250,-57],[600,-125],[875,-100],[1200,-57]],'#79adb4',Math.max(5,k*93))
  for(let i=0;i<samples.length;i++){
    for(const coords of stretches[i]){
      if(car&&(Math.abs(coords[0][0]-car.x)>1010||Math.abs(coords[0][1]-car.z)>910))continue
      path(coords,current===i?'#b7552c':'#344f48',current===i?8:k>.3?6:3)
    }
  }
}
function dot(c,x,y,heading){
  c.save();c.translate(x,y);c.rotate(-heading)
  c.fillStyle='#ba4827';c.strokeStyle='white';c.lineWidth=3
  c.beginPath();c.moveTo(0,-19);c.lineTo(12,12);c.lineTo(0,7);c.lineTo(-12,12);c.closePath();c.fill();c.stroke()
  c.restore()
}
let last=null
export function radar(car){
  const name=$('#road').selectedOptions[0]?.text||routes[car.index].name
  if($('#roadName').textContent!==name)$('#roadName').textContent=name
  if(last&&Math.hypot(last.x-car.x,last.z-car.z)<1&&Math.abs(car.heading-last.heading)<.04&&last.index===car.index)return
  last={...car}
  const canvas=$('#radar'),c=canvas.getContext('2d')
  c.fillStyle='#e4dfc9';c.fillRect(0,0,380,282)
  const project=(x,z)=>[190+(x-car.x)*.56,141+(z-car.z)*.56]
  lines(c,project,.56,car.index,car)
  c.fillStyle='#24433b';c.font='bold 25px Georgia';c.fillText('N',14,32)
  dot(c,190,141,car.heading)
}
export function bindAtlas({pause,getPhase,drive,fly,getCar}){
  const map=$('#cityMap canvas'),panel=$('#mapPanel'),select=$('#destination')
  const project=(x,z)=>[cx+x*scale,cz+z*scale]
  const relief=document.createElement('canvas')
  relief.width=width;relief.height=H
  const ctx=relief.getContext('2d')
  for(let j=0;j<H;j+=4)for(let i=0;i<width;i+=4){
    const x=(i-cx)/scale,z=(j-cz)/scale,h=height(x,z)
    const shade=Math.min(1,h/620),slope=Math.max(-30,Math.min(30,(height(x+90,z+90)-h)*.38))
    ctx.fillStyle='rgb('+(234-shade*130+slope)+' '+(227-shade*85+slope)+' '+(201-shade*96+slope)+')'
    ctx.fillRect(i,j,4,4)
  }
  lines(ctx,project,scale)
  function title(p){
    const name=p[1],phase=getPhase()
    if(phase<2){
      if(name==='臺大校園')return '臺北帝國大學'
      if(name==='四四南村')return '臺北東郊'
      return name.replace('陽明山','草山')
    }
    return name
  }
  let choice
  function refresh(p){
    choice=p
    const c=map.getContext('2d')
    c.drawImage(relief,0,0)
    const offsets=[[13,5],[-90,2],[-83,13],[-225,0],[-162,-7],[12,-4],[-115,-18],[16,3],[-120,31],[-2,35],[14,-16],[26,28],[12,-14],[10,32],[14,19]]
    c.font='bold 25px "Noto Serif CJK TC",serif'
    c.lineWidth=6;c.strokeStyle='#f2ead5';c.lineJoin='round'
    districts.forEach((point,i)=>{
      const name=title(point),[,,x,z]=point
      const [u,v]=project(x,z)
      c.fillStyle='#1c3935'
      c.beginPath();c.arc(u,v,5,0,7);c.fill()
      const [a,b]=offsets[i]
      c.strokeText(name,u+a,v+b);c.fillText(name,u+a,v+b)
    })
    const car=getCar()
    if(car)dot(c,...project(car.x,car.z),car.heading)
    const [u,v]=project(p[2],p[3])
    c.beginPath();c.arc(u,v,13,0,Math.PI*2);c.fillStyle='#af4527';c.stroke();c.fill()
    c.fillStyle='#23463e';c.font='bold 28px Georgia';c.fillText('N ↑',37,68)
    $('#district').textContent=p[0]+(p[0]?'區  ·  ':'')+title(p)
  }
  select.onchange=()=>refresh(points[Number(select.value)])
  map.onclick=e=>{
    const rect=map.getBoundingClientRect()
    const x=((e.clientX-rect.left)*width/rect.width-cx)/scale
    const z=((e.clientY-rect.top)*H/rect.height-cz)/scale
    const exact=districts.find(p=>Math.hypot(x-p[2],z-p[3])<450)
    if(exact){select.value=String(points.indexOf(exact));refresh(exact);return}
    const q=nearest({x,z},getPhase())
    const v=pose(q.index,q.distance).position
    select.value=''
    refresh(['',routeLabel(q.index,getPhase()),v.x,v.z])
  }
  $('#fly').onclick=()=>{panel.close();fly(choice[2],choice[3])}
  $('#arrive').onclick=()=>{panel.close();drive(choice[2],choice[3])}
  $('#mapPanel .panelhead button').onclick=()=>panel.close()
  $('#atlas').onclick=$('#minimap').onclick=()=>{
    pause()
    select.replaceChildren()
    points.forEach((p,i)=>{
      if(getPhase()<4&&p[1].includes('美軍'))return
      select.add(new Option(title(p),i))
    })
    refresh(points[0])
    panel.showModal()
  }
}
