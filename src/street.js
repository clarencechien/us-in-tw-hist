import * as T from 'three'
import {bridge,deck,deckLength,deckStart,pose} from './routes.js'
import {asphalt} from './materials.js'
import {random} from './terrain.js'

export function addStreet(root,phase,box,put,map){
  const rand=random(1430)
  const curb='#c9bc9d',metal='#4f5550'
  // A continuous ribbon replaces the three disconnected slabs in the first model.
  const half=bridge.road/2+bridge.walk
  const rail=half-.34
  const south=bridge.center-bridge.length/2
  const north=south+bridge.length
  const pos=[],indices=[],uv=[]
  for(let i=0;i<=140;i++){
    const t=i/140,p=deck.getPointAt(t)
    const tangent=deck.getTangentAt(t),right=new T.Vector3(-tangent.z,0,tangent.x).normalize()
    for(const side of [-1,1]){
      const edge=p.clone().addScaledVector(right,side*half)
      pos.push(edge.x,edge.y+.025,edge.z)
      uv.push(side*half/7,t*deckLength/8)
    }
    if(i)indices.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setIndex(indices)
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  const roadMat=new T.MeshLambertMaterial({map:asphalt(),side:T.DoubleSide})
  const surface=new T.Mesh(geometry,roadMat)
  const boulevard=new T.PlaneGeometry(30,434).rotateX(-Math.PI/2)
  const tex=boulevard.attributes.uv
  for(let i=0;i<tex.count;i++)tex.setXY(i,tex.getX(i)*30/7,tex.getY(i)*434/8)
  const road=new T.Mesh(boulevard,roadMat)
  road.position.set(0,.009,241)
  road.receiveShadow=true
  root.add(road)
  surface.receiveShadow=true
  root.add(surface)
  const count=Math.ceil(deckLength/2)
  for(let i=0;i<count;i++){
    const dist=deckStart+(i+.5)*deckLength/count
    const {position:p,yaw,slope}=pose(0,dist)
    const strip=(x,y,w,h,d,color)=>{
      box(p.x+Math.cos(yaw)*x,p.y+y,p.z-Math.sin(yaw)*x,w,h,d,color,yaw,0,slope)
    }
    strip(0,-.91,half*2-.25,1.68,2.25,'#a39985')
    if(i%4<2)strip(0,.046,.14,.018,2,'#e9d8ac')
    for(const s of [-1,1]){
      strip(s*(half-bridge.walk/2),.09,bridge.walk,.23,2.13,curb)
      if(dist-deckStart<south || dist-deckStart>north)continue
      strip(s*rail,.99,.33,.21,2.15,curb)
      strip(s*rail,.48,.18,.68,.32,curb)
      if(i%7===0){
        strip(s*rail,.71,.76,1.5,.76,curb)
        strip(s*rail,1.49,.94,.15,.94,'#a59e8c')
      }
      if(Math.abs(dist-deckStart-south-1)<1){
        strip(s*rail,1.17,.86,2.35,.86,'#bcb5a5')
        strip(s*rail,2.31,1.04,.2,1.04,'#8b8878')
        strip(s*rail,3.22,.34,1.83,.34,'#415949')
        strip(s*rail,4.36,.22,1.38,.22,'#3c5648')
        strip(s*rail,4.91,.46,.59,.46,'#f1e5bc')
        strip(s*rail,5.23,.58,.1,.58,metal)
      }
    }
  }
  // Three illustrative spans cover the historical 120 m main bridge.
  const pier=(d,side,height,w,h,depth,colour,angle=0)=>{
    const {position:p,yaw}=pose(0,deckStart+south+d,side*5.7)
    box(p.x,height,p.z,w,h,depth,colour,yaw,0,angle)
  }
  const span=bridge.length/3
  for(const side of [-1,1]){
    for(let i=0;i<=3;i++)pier(i*span,side,2.9,4,7,5,'#d3cbb5')
    for(let i=0;i<3;i++)for(let j=-6;j<=6;j++){
      pier((i+.5)*span+j*span/13,side,5-.108*j*j,1.7,1.15,3.74,'#e2dcc5',j*.071)
    }
  }
  // Curb, centre planting and fine road markings visible from a car.
  for(const s of [-1,1]){
    for(let z=33;z<490;z+=2){
      if(Math.abs(z-50)<8||Math.abs(z-256)<8||Math.abs(z-372)<7)continue
      box(15.2*s,.105,z,.49,.21,2,curb)
      box(1.72*s,.11,z,.32,.22,2,curb)
      if((z-33)%10<4)box(8.65*s,.014,z,.16,.02,2,'#e0d9be')
      if(phase>=2 && z%4===1)box(33*s,.51,z,.48,1.02,3.98,'#b9ab8a')
    }
    for(let z=73;z<474;z+=32){
      if(Math.abs(z-256)<10)continue
      box(15.67*s,4.47,z,.18,9,.18,metal)
      box(14.58*s,8.84,z,2.44,.105,.125,metal,0,-.21*s)
      box(13.27*s,9.05,z,.97,.23,.47,'#ddd7b8')
    }
    // Period-inspired roadside utility poles and sagging wires.
    for(let z=37;z<443;z+=48){
      const x=28*s
      box(x,4.6,z,.24,9.2,.24,'#665139')
      box(x,8.77,z,2.7,.16,.19,'#655b4c')
      for(const d of [-1,1]){
        box(x+d,8.96,z,.14,.31,.14,metal)
        for(let i=0;i<6;i++)box(x+d,9-.8*Math.sin((i+.5)*Math.PI/6),z+i*8+4,.038,.038,8.08,metal,0,0,.053*Math.cos((i+.5)*Math.PI/6))
      }
    }
  }
  for(let z=37;z<470;z+=3){
    if([50,256,372].some(v=>Math.abs(z-v)<8))continue
    put('leafy',0,.07,z,2.45,1.75+rand()*.38,1,rand()>.45?'#b7c791':'#c3cd89',.18)
    put('leafy',0,.11,z,3,1.78+rand()*.32,1,'#bec88e',-.67)
    for(const s of [-1,1])put('leafy',s*.69,.08,z,5.8,1.77+rand()*.33,1,'#cfdb9e',Math.PI/2)
  }
  // Preserve the access roads through the parking areas.
  map.road([[-401,256],[408,256]],10)
  map.road([[-323,64],[-213,53],[-100,51],[0,50],[180,37],[264,31]],10)
  for(const z of [50,256]){
    map.rect(-16,z-6,32,12,'#797970')
    for(const s of [-1,1])for(let a=-14;a<15;a+=1.55)box(a,.032,z+s*8,.77,.02,3.6,'#d9d1b9')
  }
  // Wayfinding text is illustrative, not a transcription of historic signage.
  function sign(x,z,title,sub,yaw=0){
    const w=7.1
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=236
    const c=canvas.getContext('2d')
    c.fillStyle='#234541';c.fillRect(0,0,768,236)
    c.strokeStyle='#e3d5a8';c.lineWidth=5;c.strokeRect(10,10,748,216)
    c.textAlign='center';c.fillStyle='#fff4d5'
    c.font='bold 88px serif';c.fillText(title,384,119,704)
    c.font='bold 44px Georgia';c.fillText(sub,384,190,700)
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    const board=new T.Mesh(new T.PlaneGeometry(w,2.2),new T.MeshBasicMaterial({map:texture}))
    board.position.set(x,3.4,z)
    board.rotation.y=yaw
    root.add(board)
    box(x-.07*Math.sin(yaw),3.4,z-.07*Math.cos(yaw),w+.11,2.3,.122,metal,yaw)
    for(const d of [-2.52,2.52])box(x+d*Math.cos(yaw),1.25,z-d*Math.sin(yaw),.155,2.5,.155,metal)
  }
  if(phase>=2){
    sign(-24,240,'美軍顧問團','MAAG  ·  WEST',.65)
    sign(24,334,'美軍顧問團','MAAG  ·  EAST',-.63)
    if(phase>=4)sign(24,212,'協防司令部','USTDC',-.64)
    if(phase===5){
      sign(297,227,'海軍販賣部','NAVY EXCHANGE')
      sign(-207,287,'加油站','SERVICE STATION',Math.PI)
      sign(-30,108,'顧問團俱樂部','MAAG CLUB',.96)
      sign(198,364,'郵局','POST OFFICE')
    }
  }
  sign(-107,42,'圓山動物園',phase===0?'圓 山':'TAIPEI ZOO',.42)
  sign(18,62,phase<2?'明治橋':'中山橋',phase<2?'明 治 橋':'CHUNG SHAN BRIDGE',-.32)
  if(phase>=3)sign(70,-227,'圓山大飯店','THE GRAND HOTEL',.73)
  if(phase===0)sign(70,-227,'臺灣神宮','參 道',.73)
}
