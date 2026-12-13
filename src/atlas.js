import {waterways,height} from './region.js'
import {routeLabel,samples,routes,nearest,pose} from './routes.js'

const $=q=>document.querySelector(q)
const width=920,H=1100,cx=345,cz=540,scale=.039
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

const mapPoint=({x,z})=>[cx+x*scale,cz+z*scale]
function pathOf(c,stops,project){
  c.beginPath()
  stops.forEach(p=>c.lineTo(...project(p)))
  c.stroke()
}
function circle(c,x,y,r,fill,edge){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  c.fillStyle=fill;c.fill()
  if(edge){c.lineWidth=3;c.strokeStyle=edge;c.stroke()}
}
export function drawRoute(stops,index){
  const c=$('#miniRoute canvas').getContext('2d')
  const project=p=>[126+p.x*.0105,109+p.z*.0105]
  c.fillStyle='#1e4b48';c.fillRect(0,0,320,220)
  c.lineWidth=1;c.strokeStyle='#ffffff12'
  for(let i=0;i<320;i+=28){
    c.beginPath();c.moveTo(0,i);c.lineTo(320,i);c.moveTo(i,0);c.lineTo(i,220);c.stroke()
  }
  c.lineWidth=5;c.strokeStyle='#508787'
  for(const [,points] of waterways)pathOf(c,points,([x,z])=>project({x,z}))
  c.lineWidth=2;c.strokeStyle='#b7d1bb56'
  for(const route of samples)pathOf(c,route.filter((_,i)=>i%14===0),p=>project(p.position))
  c.strokeStyle='#efd18f';c.lineWidth=3
  pathOf(c,stops,project)
  for(const point of stops)circle(c,...project(point),3,'#fff2ca')
  const [x,y]=project(stops[index])
  circle(c,x,y,18,'#f3be655e')
  circle(c,x,y,9,'#df612e','#fff5de')
  c.font='bold 21px Georgia';c.fillStyle='#ffecbf';c.fillText('N ↑',16,32)
}
export function bindAtlas({pause,getPhase,drive,fly,getCar,player}){
  const map=$('#cityMap canvas'),panel=$('#mapPanel'),select=$('#destination'),list=$('#itinerary')
  const project=(x,z)=>mapPoint({x,z})
  const relief=document.createElement('canvas')
  relief.width=width;relief.height=H
  const ctx=relief.getContext('2d')
  for(let j=0;j<H;j+=4)for(let i=0;i<width;i+=4){
    const x=(i-cx)/scale,z=(j-cz)/scale,h=height(x,z)
    const shade=Math.min(1,h/620),slope=Math.max(-30,Math.min(30,(height(x+90,z+90)-h)*.38))
    ctx.fillStyle='rgb('+(234-shade*130+slope)+' '+(227-shade*85+slope)+' '+(201-shade*96+slope)+')'
    ctx.fillRect(i,j,4,4)
  }
  ctx.globalAlpha=.57
  lines(ctx,project,scale)
  let choice,selected,hits
  function refresh(i,point,scroll=true){
    const stops=player.stops
    selected=i
    choice=point||stops[i]
    const c=map.getContext('2d')
    c.drawImage(relief,0,0)
    c.lineJoin='round';c.lineCap='round'
    c.strokeStyle='#fffbeb';c.lineWidth=10
    pathOf(c,stops,mapPoint)
    c.strokeStyle='#b45128';c.lineWidth=5;c.setLineDash([8,9])
    pathOf(c,stops,mapPoint)
    c.setLineDash([])
    // Labels are arranged along both margins with leaders to the actual
    // locations. This keeps closely spaced stops independently selectable.
    const labels=stops.map((p,n)=>{
      const [x,y]=mapPoint(p)
      return {x,y,n,name:p.name,right:p.x>800||p.name==='圓山'||p.name.includes('天母美軍')}
    })
    hits=[]
    for(const right of [false,true]){
      const side=labels.filter(p=>p.right===right).sort((a,b)=>a.y-b.y)
      let bottom=995
      for(const p of side.slice().reverse()){
        p.v=Math.min(p.y,bottom)
        bottom=p.v-69
      }
      let top=90
      for(const p of side){
        p.v=Math.max(top,p.v)
        top=p.v+69
        const edge=right?687:229
        c.beginPath();c.moveTo(p.x,p.y);c.lineTo(edge,p.v)
        c.lineWidth=p.n===i?4:2;c.strokeStyle=p.n===i?'#a54b26':'#3b594ca1';c.stroke()
        const x=right?edge+3:edge-215
        c.fillStyle=p.n===i?'#974222':'#fffaf0ee'
        c.beginPath();c.roundRect(x,p.v-26,214,52,12);c.fill()
        c.font='bold 26px "Noto Serif CJK TC",serif'
        c.fillStyle=p.n===i?'white':'#163c37'
        c.fillText(String(p.n+1).padStart(2,'0')+'  '+p.name,x+9,p.v+9,195)
        hits.push({x,y:p.v,n:p.n})
      }
    }
    labels.forEach(p=>circle(c,p.x,p.y,8,'#284e45','#fff8db'))
    const car=getCar()
    if(car)dot(c,...mapPoint(car),car.heading)
    circle(c,...mapPoint(choice),15,'#b44b24','#fffaeb')
    c.fillStyle='#23463e';c.font='bold 28px Georgia';c.fillText('N ↑',37,52)
    $('#district').textContent=choice.district?choice.district+'區 · '+choice.name:choice.name
    $('#startTour').hidden=i<0
    select.value=String(i)
    Array.from(list.children).forEach((el,n)=>el.setAttribute('aria-current',n===i))
    if(scroll&&i>=0)list.scrollTop=list.children[i].offsetTop-list.clientHeight*.42
  }
  select.onchange=()=>refresh(Number(select.value))
  map.onclick=e=>{
    const rect=map.getBoundingClientRect()
    const u=(e.clientX-rect.left)*width/rect.width,v=(e.clientY-rect.top)*H/rect.height
    const hit=hits.find(p=>u>=p.x&&u<=p.x+214&&Math.abs(v-p.y)<32)
    if(hit)return refresh(hit.n)
    const x=(u-cx)/scale,z=(v-cz)/scale
    const closest=player.stops.map((p,i)=>({i,d:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.d-b.d)[0]
    if(closest.d<430)return refresh(closest.i)
    const q=nearest({x,z},getPhase())
    const p=pose(q.index,q.distance).position
    refresh(-1,{x:p.x,z:p.z,name:routeLabel(q.index,getPhase())})
  }
  $('#startTour').onclick=()=>{panel.close();player.start(selected,true)}
  $('#fly').onclick=()=>{
    panel.close()
    if(selected>=0)player.start(selected,false)
    else fly(choice.x,choice.z)
  }
  $('#arrive').onclick=()=>{panel.close();drive(choice.x,choice.z)}
  $('#mapPanel .panelhead button').onclick=()=>panel.close()
  $('#atlas').onclick=$('#minimap').onclick=$('#miniRoute').onclick=()=>{
    pause()
    select.replaceChildren()
    list.replaceChildren()
    const stops=player.stops
    $('#mapPeriod').textContent=$('#period').textContent
    $('#tourTotal').textContent='12 區　·　'+stops.length+' 站'
    stops.forEach((p,i)=>{
      const n=String(i+1).padStart(2,'0')
      select.add(new Option(n+'　'+p.name,i))
      const b=document.createElement('button')
      b.innerHTML='<b>'+n+'</b><span>'+p.name+'</span><small>'+p.district+'區</small>'
      b.onclick=()=>refresh(i,null,false)
      list.append(b)
    })
    panel.showModal()
    const car=getCar()
    const i=car?stops.reduce((j,p,n)=>Math.hypot(p.x-car.x,p.z-car.z)<Math.hypot(stops[j].x-car.x,stops[j].z-car.z)?n:j,0):player.stop
    refresh(i)
  }
}
