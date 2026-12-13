import * as T from 'three'
import {height,waterways} from './region.js'
import {routes,samples,pose,locate} from './routes.js'
import {ground,random} from './terrain.js'
import {asphalt,lawn,canopy,facade,tiledRoof,names,signboard} from './materials.js'

function landscape(){
  const group=new T.Group(),r=random(181)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d')
  const size=32768
  c.translate(1024,1024)
  c.scale(1/16,1/16)
  const tones=['#9eaa70','#929c62','#a8aa6b','#b8b476','#919663','#adb074','#978c5d']
  c.fillStyle='#878c59';c.fillRect(-16384,-16384,size,size)
  for(let z=-16384;z<16384;z+=72)for(let x=-16384;x<16384;){
    const width=54+r()*170
    c.fillStyle=tones[Math.floor(r()*tones.length)]
    c.fillRect(x,z,width-2,70)
    x+=width
  }
  for(let i=0;i<45000;i++){
    const x=r()*28000-12000,z=r()*27600-14200
    if(height(x,z)>14){
      c.fillStyle=r()<.46?'#516e43':'#627447'
      c.beginPath();c.arc(x,z,42+r()*150,0,7);c.fill()
    }
  }
  function stroke(path,width,tone){
    c.beginPath()
    for(const [x,z] of path)c.lineTo(x,z)
    c.strokeStyle=tone;c.lineWidth=width;c.lineJoin='round';c.stroke()
  }
  for(const [w,p] of waterways){
    const path=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(160).map(q=>[q.x,q.z])
    stroke(path,w+65,'#9c9f68');stroke(path,w+32,'#cbbb91');stroke(path,w,'#4e7e81')
  }
  // Built-up texture at basin scale, with fields still visible in the east.
  for(let i=0;i<260;i++){
    const x=r()*3950-1750,z=880+r()*4150
    for(let j=0;j<46;j++){
      c.fillStyle=r()<.4?'#957960':'#b2a588'
      c.fillRect(x+r()*172,z+r()*168,28,17)
    }
  }
  for(const points of samples)stroke(points.map(p=>[p.position.x,p.position.z]),24,'#b7aa8f')
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshLambertMaterial({map,vertexColors:true})
  // Tiles keep most out-of-view mountain faces out of street-level rendering.
  const tileSize=1280
  for(let row=-12;row<10;row++)for(let col=-8;col<12;col++){
    if(row>=-1&&row<1&&col>=-1&&col<1)continue
    const res=Math.abs(row)<9&&Math.abs(col)<9?32:12
    const geo=new T.PlaneGeometry(tileSize,tileSize,res,res).rotateX(-Math.PI/2)
    const {position,uv}=geo.attributes,colors=[]
    for(let i=0;i<position.count;i++){
      const x=position.getX(i)+(col+.5)*tileSize,z=position.getZ(i)+(row+.5)*tileSize
      let y=height(x,z)
      if(y>0 || (x>1200&&x<3500&&z<-2500)){
        const q=locate(x,z,110)
        if(q)y=T.MathUtils.lerp(q.y-(q.y>0?2.7:0),y,T.MathUtils.smoothstep(q.gap,46,110))
      }
      const shade=(.86+r()*.23)*(1-.17*Math.min(1,y/70))
      colors.push(shade,shade,shade)
      position.setXYZ(i,x,y-.36,z)
      uv.setXY(i,x/size+.5,.5-z/size)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true;group.add(mesh)
  }
  return group
}
function paving(){
  const group=new T.Group()
  const materials=[asphalt(),lawn()].map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide}))
  const stone=new T.MeshLambertMaterial({color:'#b9af93',side:T.DoubleSide})
  const stripe=new T.MeshLambertMaterial({color:'#d1c8a4',side:T.DoubleSide})
  for(let id=3;id<routes.length;id++){
    const points=samples[id],half=routes[id].width*.5
    const h=.12+id*.0014
    function band(start,end,edges,mat,dashed=false){
      if(edges[0][0]>edges.at(-1)[0])edges.reverse()
      const verts=[],uv=[],indices=[]
      for(let i=start;i<=end;i++){
        const {position:p,distance,yaw}=points[i]
        edges.forEach(([x,y],j)=>{
          verts.push(p.x+Math.cos(yaw)*x,p.y+y,p.z-Math.sin(yaw)*x)
          uv.push(x/7,distance/8)
          if(i===start||j===0||(dashed&&i%2))return
          const k=verts.length/3-1,n=edges.length
          indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
        })
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,mat)
      mesh.receiveShadow=true;group.add(mesh)
    }
    for(let start=0;start<points.length-1;start+=110){
      const end=Math.min(points.length-1,start+110)
      const bank=routes[id].kind==='hill'
      band(start,end,[[-half,h],[half,h]],materials[0])
      if(half>5.2)band(start,end,[[-.085,h+.025],[.085,h+.025]],stripe,true)
      for(const s of [-1,1]){
        const edge=half+(bank?.82:2.15)
        band(start,end,[[s*half,.085],[s*edge,.085]],stone)
        band(start,end,[[s*edge,.05],[s*32,-.09],[s*51,-4],[s*66,-14]],materials[1])
      }
    }
  }
  return group
}
export function baseRegion(){
  const base=new T.Group()
  base.add(landscape(),paving())
  return base
}

// Batch architecture by material and spatial cell. Detail meshes are culled
// beyond their reading distance, while silhouettes remain in aerial views.
function factory(root){
  const batches=new Map(),tmp=new T.Object3D(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const materials=new Map()
  const stock={
    brick:()=>facade(true), arcade:()=>facade(false),tile:tiledRoof,tree:canopy,
  }
  function material(key){
    if(!materials.has(key)){
      const tree=key==='tree'
      const options=key==='solid'?{}:{map:stock[key](),side:T.DoubleSide}
      materials.set(key,tree?new T.MeshBasicMaterial({...options,alphaTest:.45}):
        key.startsWith('sign')?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial(options))
    }
    return materials.get(key)
  }
  function add(type,x,y,z,w,h,d,color,yaw=0,tilt=0,detail=false){
    const size=detail?420:890
    const key=[type,Math.floor(x/size),Math.floor(z/size),detail].join('|')
    let b=batches.get(key)
    if(!b){b={type,data:[],detail};batches.set(key,b)}
    tmp.position.set(x,y,z);tmp.rotation.set(tilt,yaw,0,'YXZ')
    tmp.scale.set(w,h,d);tmp.updateMatrix()
    b.data.push([tmp.matrix.clone(),color])
  }
  function finish(){
    const color=new T.Color()
    for(const {type,data,detail} of batches.values()){
      const mesh=new T.InstancedMesh(type==='solid'?cube:plane,material(type),data.length)
      data.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      mesh.castShadow=type==='solid'||type==='tree'
      mesh.receiveShadow=type!=='tree'
      mesh.computeBoundingSphere()
      mesh.userData.distance=detail?480:type==='tree'?1300:2850
      root.add(mesh)
    }
    batches.clear()
  }
  const box=(...args)=>add('solid',...args)
  function sign(title,subtitle,x,y,z,w,h,yaw,color,vertical=false){
    const id='sign'+title+vertical
    stock[id]??=()=>signboard(title,subtitle,color,vertical)
    add(id,x,y,z,w,h,1,0xffffff,yaw,0,true)
  }
  return {add,box,finish,sign}
}
export function neighbourhoods(phase){
  const root=new T.Group(),{add,box,finish,sign}=factory(root),r=random(10661)
  function tree(x,y,z,h,yaw=0){
    add('tree',x,y+h*.48,z,h*1.09,h,1,'#fffdea',yaw)
    add('tree',x,y+h*.48,z,h*1.09,h,1,'#eeebda',yaw+1.57)
    box(x,y+h*.2,z,h*.031,h*.45,h*.031,'#564535',yaw,0,true)
  }
  function site(x,z,y,angle){
    const co=Math.cos(angle),si=Math.sin(angle)
    function at(a,h,b){return [x+a*co+b*si,y+h,z+b*co-a*si]}
    const block=(a,h,b,w,t,d,c,detail=false,pitch=0)=>box(...at(a,h,b),w,t,d,c,angle,pitch,detail)
    const panel=(type,a,h,b,w,t,c='#ffffff',pitch=0)=>add(type,...at(a,h,b),w,t,1,c,angle,pitch,true)
    return {at,block,panel}
  }
  function dorm(x,z,y,angle){
    const {at,block,panel}=site(x,z,y,angle)
    const wall=['#a85a42','#985038','#a66749','#b26247'][Math.floor(r()*4)]
    const roof=['#e2deca','#d9d1bc','#b6b6a5','#d3cdb6'][Math.floor(r()*4)]
    block(0,.17,0,18,.5,10,'#afaa91')
    block(0,2.02,0,17.8,3.45,9.6,wall)
    panel('brick',0,2.03,4.825,17.8,3.43)
    for(const side of [-1,1]){
      block(0,4.08,side*2.72,19.4,.29,5.8,roof,false,side*.22)
      block(0,3.47,side*5.47,19.55,.24,.18,'#fff2d4')
      block(side*8.89,3.95,0,.15,.76,5.4,'#e8e1ca',true)
      for(let i=-1;i<=1;i++){
        block(side*8.96,2.05,i*2.9,.12,1.9,1.78,'#e8dac1',true)
        block(side*9.04,2.05,i*2.9,.08,1.65,1.53,'#455754',true)
        block(side*9.09,2.05,i*2.9,.07,1.65,.06,'#eee5cc',true)
      }
      block(side*1.61,1.64,6.44,.13,3.23,.13,'#e4dec6',true)
      block(side*5,1.47,4.94,4.97,.15,.34,'#e8dec6',true)
      block(side*9,.4,6,1.6,.8,1.1,'#708142',true)
    }
    block(-5.4,4.83,-1.7,1.13,2.48,1.16,'#994630')
    block(-5.4,6.11,-1.7,1.37,.17,1.43,'#ddd3b8')
    block(0,3.29,5.73,3.91,.22,2.08,'#efe5cb',true)
    block(0,.16,6.12,3.9,.29,2.46,'#c8b998',true)
    block(0,.084,10.9,1.42,.095,7.85,'#c8bc9e',true)
    block(2,.88,12,.13,1.77,.13,'#ddd1b5',true)
    block(2,1.65,12,.53,.41,.58,'#41574b',true)
    tree(...at(-10.3+r()*3,0,7+r()*4),8+r()*8,angle+r()*3)
    if(r()<.66)tree(...at(8.7,0,10+r()*2),5+r()*8,angle+.37)
    for(const s of [-1,1]){
      const n=Math.floor(r()*8)
      for(let i=0;i<n;i++){
        const h=1.24+r()*.91
        add('tree',...at(s*(2.47+i*.93),h*.25,5.89),2.85,h,1,'#b5c488',angle)
      }
    }
  }
  function shop(x,z,y,angle,n){
    const {block,panel,at}=site(x,z,y,angle)
    const w=10.2,h=7.9
    block(0,h*.5,0,w,h,10,'#baa989')
    panel('arcade',0,3.98,5.04,w,7.92,['#fff2d9','#d4d3c7','#fffbf3','#fff7ed'][n%4])
    block(0,8.16,0,w+.18,.44,10.7,'#beb298')
    block(0,7.76,5.3,w,.24,.85,'#e7dac0',true)
    block(0,3.67,6.28,w+.1,.28,2.7,'#b5a98e',true)
    const tint=['#943b25','#2a4b42','#5a3330','#263e48'][n%4]
    block(0,4.36,6.96,w,1.29,.52,tint,true)
    block(0,.175,6.21,w,.31,3.21,'#b1a892',true)
    for(const d of [-4.77,4.77])block(d,1.85,7.31,.45,3.65,.46,'#d5c7a7',true)
    if(phase>=1){
      const title=names[n%names.length]
      sign(title,'',...at(0,4.36,7.246),w-.07,1.26,angle,tint)
      if(n%3===0){
        block(-4,5.52,7.85,.18,4.7,1.2,tint,true)
        for(const side of [-1,1])sign(title,'',...at(-4+side*.105,5.52,7.85),1.25,4.7,angle+side*Math.PI/2,tint,true)
      }
    }
    if(n%4===0)block(0,3,7.86,8.9,.14,1.81,tint,true,.17)
  }
  function cottage(x,z,y,angle,scale=1){
    const {block,panel}=site(x,z,y,angle)
    block(0,1.92,0,12*scale,3.85,8,'#d1bd96')
    for(const s of [-1,1]){
      block(0,4.15,s*2.28,13*scale,.26,4.93,'#925840',false,s*.31)
      panel('tile',0,4.29,s*2.28,13*scale,4.95,'#f5ebda',s*.31-Math.PI/2)
      block(3.64*s,1.94,4.023,2.51,1.54,.14,'#3d504c',true)
    }
    block(0,1.3,4.07,2.11,2.69,.2,'#624634',true)
    block(0,4.96,0,13*scale,.27,.34,'#773e2d')
  }
  function reserved(x,z){
    return Math.abs(z-2472)<35&&Math.abs(x-8320)<32 ||
      Math.abs(z-3090)<135&&Math.abs(x+668)<154 ||
      Math.abs(z-3690)<115&&Math.abs(x+1090)<88 ||
      Math.abs(z-3138)<30&&Math.abs(x+1433)<25 ||
      Math.abs(z-4640)<68&&Math.abs(x+2290)<60
  }
  // Each corridor has its own street section, setbacks, and density.
  for(let id=3;id<routes.length;id++){
    const {kind,length,width}=routes[id]
    const homes=kind==='homes',hill=kind==='hill'
    for(let d=14;d<length-13;){
      const p=pose(id,d).position
      const dense=kind==='old'||(kind==='city'&&p.x<3100&&p.z<5650)||
        (kind==='north'&&((id===3&&Math.abs(p.z+2100)<490)||Math.abs(p.z+4760)<360))
      const shops=dense && (phase>=2||kind==='old')
      const step=homes?28:hill?17:shops?10.55:23
      if(Math.max(Math.abs(p.x),Math.abs(p.z))<910){d+=step;continue}
      for(const side of [-1,1]){
        const setback=width/2+(homes?16:shops?9.3:13)
        const {position:b,yaw}=pose(id,d,setback*side)
        const angle=yaw-side*Math.PI/2
        const q=locate(b.x,b.z,45)
        if(q&&q.index!==id&&q.gap<q.half+12)continue
        if(reserved(b.x,b.z))continue
        if(homes&&phase>=4)dorm(b.x,b.z,b.y,angle)
        else if(shops)shop(b.x,b.z,b.y,angle,Math.floor(r()*100))
        else if(!hill&&r()<(dense?.62:phase>=2?.36:.18))cottage(b.x,b.z,b.y,angle)
        else tree(b.x,b.y,b.z,9+r()*11,angle)
        if(dense&&!homes&&r()<.33){
          const t=pose(id,d,(width/2+1.23)*side).position
          if(locate(t.x,t.z,25)?.index===id)tree(t.x,t.y,t.z,8+r()*5,yaw)
        }
        if(hill||!dense&&r()<.5){
          const g=pose(id,d,side*(setback+13+r()*8)).position
          if((locate(g.x,g.z,45)?.gap??45)>13)tree(g.x,ground(g.x,g.z),g.z,12+r()*11,yaw)
        }
      }
      d+=step
    }
    for(let d=24;d<length-40;d+=hill?50:39){
      const p=pose(id,d,width/2+1.12)
      if(Math.max(Math.abs(p.position.x),Math.abs(p.position.z))<910)continue
      if(locate(p.position.x,p.position.z,30)?.index!==id)continue
      const {block}=site(p.position.x,p.position.z,p.position.y,p.yaw)
      block(0,4,0,.22,8.2,.22,'#645341')
      block(0,7.8,0,2.23,.17,.18,'#564639',true)
      const to=pose(id,d+(hill?50:39),width/2+1.12).position
      const delta=to.sub(p.position)
      const a=Math.atan2(-delta.x,-delta.z),span=Math.hypot(delta.x,delta.z)
      for(let j=0;j<5;j++){
        const f=(j+.5)/5
        box(p.position.x+delta.x*f,p.position.y+7.92+delta.y*f-.75*Math.sin(Math.PI*f),p.position.z+delta.z*f,
          .045,.045,span/5+.18,'#443c31',a,Math.atan2(delta.y-2.36*Math.cos(Math.PI*f),span),true)
      }
    }
  }

  // Groves around the residential terraces and on the approach to the park.
  const grove=random(1996)
  for(let i=0;i<6000;i++){
    const x=2100+(grove()-.5)*2000,z=-6900+(grove()-.5)*3150
    const road=locate(x,z,250)
    if(!road||road.gap<33)continue
    const y=ground(x,z)
    const rise=grove()*12+13
    tree(x,y-3,z,rise,grove()*3.14)
  }
  // Small-scale built form in the basin. Omit modern towers.
  for(let i=0;i<15400;i++){
    const x=r()*6600-2020,z=820+r()*5350
    if(z<1190&&Math.abs(x)<1270||x>1640&&z<1700||height(x,z)>3||x>2080&&r()>.36)continue
    if(reserved(x,z)||locate(x,z,44)||Math.abs(z-900)<115&&x>1650)continue
    if(phase<2&&x>1340)continue
    const w=8+r()*13,d=12+r()*14,h=3+r()*(phase>=3?9:5)
    box(x,h/2-.38,z,w,h,d,'#c6b798')
    box(x,h-.36,z,w+.6,.69,d+.6,r()<.56?'#965c41':'#8a8272')
  }
  // Railway halt, low village roofs, university entrance and hot-spring inns.
  const stop=site(8320,2472,0,Math.PI)
  stop.block(0,2.5,0,32,5,16,'#c5ad8b')
  for(const s of [-1,1])stop.block(0,6.12,s*4.45,35,.54,10,'#594b3c',false,s*.29)
  for(let i=-3;i<4;i++)stop.block(i*4.4,1.86,8.1,2.22,3.6,.32,'#45483c')
  sign('南 港 驛','',8320,4.55,2463.6,7,1.36,Math.PI,'#36484b')
  for(const s of [-1,1])box(8310,0,2510+s*4,586,.25,3,'#5d564a')
  for(let i=0;i<5;i++){
    const x=-1880+i*53,z=-6865-i*3,y=ground(x,z)
    const inn=site(x,z,y,0)
    inn.block(0,3.45,0,40,7.12,16,'#927251')
    for(let j=0;j<4;j++)inn.panel('arcade',j*10-15,3.51,8.04,9.96,6.92,'#c4ad8c')
    for(const s of [-1,1])inn.block(0,8.2,s*4.45,43,.38,10,'#55514a',false,s*.29)
    sign('溫 泉 旅 館','',x,3.71,z+8.4,12,1.55,0,'#743e29')
  }
  if(phase>=2)for(let row=0;row<5;row++)for(let col=0;col<6;col++)
    cottage(3560+col*29,4800+row*18,0,Math.PI,2.18)
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    const x=1000+col*59,z=6030+row*56
    if(!locate(x,z,42))cottage(x,z,0,-.08,3.3)
  }
  // Distinct silhouettes for the station, North Gate, temple, and airfield.
  // Taipei Public Hall, interpreted low wings, central entrance and tower.
  const hall=site(-1090,3680,0,0)
  hall.block(0,8,0,105,16.4,58,'#b29976')
  hall.block(0,16.3,0,107,1.2,59,'#c1ae8a')
  hall.block(0,10.2,27,46,20.6,22,'#bba583')
  hall.block(0,21.1,27,47,1.5,22,'#ddcba9')
  hall.block(-29,13.7,21,12,27.6,12,'#ae9070')
  hall.block(-29,28,21,13,1.3,13,'#c4b091')
  for(let i=-10;i<=10;i++){
    const front=Math.abs(i)<5?38.2:29.2
    hall.block(i*4.8,10.3,front,3.3,8.3,.61,'#4e5148')
    hall.block(i*4.8,3.21,front,3.3,4.8,.61,'#55493a')
    hall.block(i*4.8+2.39,9,front+.3,.81,15,.86,'#d5bd96')
  }
  hall.block(0,6,40,46,.81,6.7,'#d4c1a0')
  hall.block(0,.25,47,51,.65,15,'#ae9e83')
  sign(phase<2?'臺 北 公 會 堂':'中 山 堂','',-1090,17.83,3718.6,21,3.48,0,'#63543c')
  const station=site(-668,3011,0,0)
  station.block(0,5.9,0,184,12.4,55,'#d4c5a4')
  station.block(0,12.6,0,190,1.3,60,'#8c806e')
  station.block(0,9.1,9,45,19,39,'#e6d7b9')
  for(let i=-14;i<=14;i++){
    station.block(i*6,6,28.6,3.94,7.95,1.21,'#475353')
    station.block(i*6-2.69,5.65,29.68,.75,11.3,1.26,'#e5d4b1')
  }
  sign(phase?'臺 北 車 站':'臺 北 驛','',-668,14.26,29.9+3011,33,4.3,0,'#5c4b33')
  for(let i=0;i<4;i++)box(-668,0,2926+i*12,1030,.66,4,'#564f45')
  const gate=site(-1433,3138,0,.12)
  gate.block(0,3.5,0,24,7.5,12,'#75685b')
  gate.block(0,4,6.1,5,8,.5,'#352b21')
  gate.block(0,10,0,21,6.4,11,'#9a442b')
  for(const s of [-1,1])gate.block(0,14,s*3.38,25,.74,7.63,'#4e5045',false,s*.36)
  for(const s of [-1,1]){
    const t=site(-2290+s*14,4640,0,0)
    t.block(0,4,0,26,8,23,'#a04d38')
    for(let j=0;j<2;j++)for(const k of [-1,1])
      t.block(0,8+j*4,k*(5-j),31-j*5,.8,12-j*2,'#ad692d',false,k*.34)
  }
  box(2850,.33,900,2180,.38,59,'#8b897b',.047)
  for(let i=0;i<43;i++)box(1820+i*48,.57,949-i*2.26,25,.05,1.25,'#e9e0c7',.047)
  for(let i=0;i<5;i++)cottage(2730+60*i,1170,.06,0,3)
  if(phase===5){
    sign('U.S. NAVY EXCHANGE','',344,6.3,222.36,55,3.4,0,'#234745')
    for(let i=0;i<16;i++)box(277+i*8.95,3.3,222.94,.57,6.6,.68,'#ede3ce')
    box(344,5.01,224,146,.33,4.9,'#cec4ac')
    sign('POST OFFICE','',186,4.37,360.2,17,1.42,0,'#294550')
    sign('BOOK STORE','',236,4.37,360.2,18,1.42,0,'#813c25')
  }
  for(const s of [-1,1])for(let z=70;z<438;z+=19)
    if(Math.abs(z-256)>11&&Math.abs(z-372)>13)tree(23*s,0,z,12+r()*4,.36)
  finish()
  return root
}
