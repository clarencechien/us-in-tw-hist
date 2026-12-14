import {orderBlocks} from './detail.js'
import {sidewalkCrowd} from './walk.js'
import {distantSaloon} from './coachwork.js'
import {saloonGeometry,saloonMaterial,contactShade} from './saloon.js'
import upper from './assets/upper.webp?url&inline'
import {card,entourage} from './entourage.js'
import storefronts from './assets/storefronts.webp?url&inline'
import {addTownscape} from './townscape.js'
import * as T from 'three'
import {height,waterways} from './region.js'
import {routes,samples,pose,locate} from './routes.js'
import {ground,random} from './terrain.js'
import {asphalt,lawn,facade,tiledRoof,names,signboard} from './materials.js'

function landscape(){
  const group=new T.Group(),r=random(181)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=4096
  const c=canvas.getContext('2d')
  const size=32768
  c.translate(2048,2048)
  c.scale(1/8,1/8)
  const tones=['#9eaa70','#929c62','#a8aa6b','#b8b476','#919663','#adb074','#978c5d']
  c.fillStyle='#878c59';c.fillRect(-16384,-16384,size,size)
  for(let z=-16384;z<16384;z+=72)for(let x=-16384;x<16384;){
    const width=54+r()*170
    c.fillStyle=tones[Math.floor(r()*tones.length)]
    c.fillRect(x,z,width-2,70)
    x+=width
  }
  // Paint the forest edge from elevation. A small, softly resampled
  // texture avoids giant overlapping circles visible in oblique views.
  const forest=document.createElement('canvas')
  forest.width=forest.height=1024
  const g=forest.getContext('2d'),mask=g.createImageData(1024,1024),pixel=mask.data
  for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){
    const x=(i-511.5)*32,z=(j-511.5)*32
    const h=height(x,z)
    if(h<1)continue
    const shade=(r()-.5)*37+6*Math.sin(x/85+Math.cos(z/125))+5*Math.cos(z/87)
    const k=(j*1024+i)*4
    pixel[k]=78+shade
    pixel[k+1]=103+shade
    pixel[k+2]=61+.75*shade
    pixel[k+3]=255*T.MathUtils.smoothstep(h+r()*7,2,16)
  }
  g.putImageData(mask,0,0)
  c.drawImage(forest,-16384,-16384,size,size)
  function stroke(path,width,tone){
    c.beginPath()
    for(const [x,z] of path)c.lineTo(x,z)
    c.strokeStyle=tone;c.lineWidth=width;c.lineJoin='round';c.stroke()
  }
  for(const [w,p] of waterways){
    const path=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(160).map(q=>[q.x,q.z])
    stroke(path,w+65,'#9c9f68');stroke(path,w+32,'#cbbb91');stroke(path,w,'#4e7e81')
  }
  for(const points of samples)stroke(points.map(p=>[p.position.x,p.position.z]),24,'#b7aa8f')
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  // Repeat fine paddy bunds across the agricultural lowlands.
  const plots=document.createElement('canvas')
  plots.width=plots.height=1024
  const f=plots.getContext('2d')
  f.fillStyle='#6f6f6f';f.fillRect(0,0,1024,1024)
  for(let z=0;z<1024;z+=96){
    for(let x=0;x<1024;){
      const w=84+Math.round(r()*145)
      const gray=175+Math.floor(r()*80)
      f.fillStyle='rgb('+gray+' '+gray+' '+gray+')'
      f.fillRect(x+2,z+3,w-3,92)
      f.fillStyle='#fff6';f.fillRect(x+2,z+3,w-3,2)
      f.fillStyle='#403f3921'
      for(let i=9;i<92;i+=7)f.fillRect(x+2,z+i,w-3,1.5)
      x+=w
    }
  }
  // Pack a second, irregular canopy texture into the unused green channel.
  const detailPixels=f.getImageData(0,0,1024,1024)
  for(let i=1;i<detailPixels.data.length;i+=4)detailPixels.data[i]=r()*145+110
  f.putImageData(detailPixels,0,0)
  const aoMap=new T.CanvasTexture(plots)
  aoMap.wrapS=aoMap.wrapT=T.RepeatWrapping
  aoMap.channel=1
  const mat=new T.MeshLambertMaterial({map,aoMap,aoMapIntensity:.74,vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying float flatland;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nflatland=1.0-smoothstep(0.0,8.0,position.y);')
    shader.fragmentShader='varying float flatland;\n'+shader.fragmentShader.replace(
      '#include <aomap_fragment>',
      `vec2 detail = texture2D(aoMap, vAoMapUv, -1.0).rg;
       float fieldTone = mix(1.0, detail.r, flatland * aoMapIntensity * smoothstep(0.0,0.08,diffuseColor.g-diffuseColor.b));
       fieldTone *= mix(0.52+detail.g*0.63, 1.0, flatland);
       reflectedLight.indirectDiffuse *= fieldTone;
       reflectedLight.directDiffuse *= fieldTone;`)
  }
  // Tiles keep most out-of-view mountain faces out of street-level rendering.
  const tileSize=1280
  for(let row=-12;row<10;row++)for(let col=-8;col<12;col++){
    if(row>=-1&&row<1&&col>=-1&&col<1)continue
    const res=Math.abs(row)<9&&Math.abs(col)<9?32:12
    const geo=new T.PlaneGeometry(tileSize,tileSize,res,res).rotateX(-Math.PI/2)
    const {position,uv}=geo.attributes,colors=[],detail=[]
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
      detail.push((x+.15*z)/330,(z-.15*x)/330)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setAttribute('uv1',new T.Float32BufferAttribute(detail,2))
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true;group.add(mesh)
  }
  return group
}
function paving(){
  const group=new T.Group()
  const materials=[asphalt(),lawn()].map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide}))
  const stone=new T.MeshLambertMaterial({color:'#beb79f',side:T.DoubleSide,map:asphalt()})
  stone.color.multiplyScalar(3.45)
  const gutter=new T.MeshLambertMaterial({color:'#514f46',side:T.DoubleSide})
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
          uv.push(x/6,distance/8)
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
      mesh.userData.trim=mat===gutter||mat===stone||mat===stripe
      mesh.receiveShadow=true;group.add(mesh)
    }
    for(let start=0;start<points.length-1;start+=110){
      const end=Math.min(points.length-1,start+110)
      const bank=routes[id].kind==='hill'
      band(start,end,[[-half,h],[half,h]],materials[0])
      if(!bank)for(const side of [-1,1]){
        band(start,end,[[side*half,h+.015],[side*(half-.36),h+.015]],gutter)
        band(start,end,[[side*half,h-.04],[side*(half+.14),h+.065],[side*(half+.31),h+.065]],stone)
      }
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
function factory(root,refresh){
  const batches=new Map(),tmp=new T.Object3D(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const materials=new Map()
  const cutouts=Array.from({length:8},(_,i)=>card(i))
  const sedan=saloonGeometry(),far=distantSaloon(),shade=new T.PlaneGeometry(2.68,5.64).rotateX(-Math.PI/2)
  materials.set('sedan',saloonMaterial(refresh))
  materials.set('shade',contactShade())
  const stock={
    brick:()=>facade(true), arcade:()=>facade(false),tile:tiledRoof,tree:()=>entourage(refresh),
  }
  // All four shop bays share one compressed diffuse atlas. Inset the UVs
  // slightly so the next shop never bleeds across the edge at an angle.
  const bays=Array.from({length:4},(_,i)=>{
    const geo=new T.PlaneGeometry()
    const uv=geo.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,(i%2)*.5+.006+uv.getX(j)*.488,(i<2?.5:0)+.006+uv.getY(j)*.488)
    return geo
  })
  for(const [key,url] of Object.entries({bay:storefronts,upper}))stock[key]=()=>{
    const texture=new T.TextureLoader().load(url,()=>refresh?.())
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    return texture
  }
  function material(key){
    if(!materials.has(key)){
      const tree=key==='tree'
      const options=key==='solid'?{}:{map:stock[key](),side:T.DoubleSide}
      materials.set(key,tree?new T.MeshBasicMaterial({...options,alphaTest:.45}):
        key.startsWith('sign')||key==='bay'?new T.MeshBasicMaterial(options):new T.MeshLambertMaterial(options))
    }
    return materials.get(key)
  }
  function add(type,x,y,z,w,h,d,color,yaw=0,tilt=0,detail=false){
    const size=detail?155:430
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
      const bay=type.startsWith('bay')||type.startsWith('upper')
      const sprite=type.startsWith('card')
      const geo=sprite?cutouts[Number(type.at(-1))]:bay?bays[Number(type.at(-1))]:type==='solid'?cube:type==='sedan'?sedan:type==='shade'?shade:plane
      const mesh=new T.InstancedMesh(geo,material(sprite?'tree':bay?type.slice(0,-1):type),data.length)
      if(type==='solid')mesh.userData.bands=orderBlocks(data)
      data.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(c))})
      if(type==='sedan')mesh.userData={close:geo,far}
      mesh.castShadow=type==='solid'||type==='sedan'||sprite
      mesh.receiveShadow=!sprite
      mesh.computeBoundingSphere()
      mesh.userData.distance=detail?480:sprite?1300:2850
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
export function neighbourhoods(phase,refresh){
  const root=new T.Group(),{add,box,finish,sign}=factory(root,refresh),r=random(10661)
  function tree(x,y,z,h,yaw=0){
    const broad=Math.floor(Math.abs(x+z))%2
    const w=h*(broad?.64:.73)
    add('card'+broad,x,y+h*.485,z,w,h,1,'#fffdea',yaw)
    add('card'+broad,x,y+h*.485,z,w,h,1,'#d8e4cb',yaw+Math.PI/2)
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
    panel('brick',0,2.03,-4.825,17.8,3.43)
    if(r()<.66)tree(...at(8.7,0,10+r()*2),5+r()*8,angle+.37)
    for(const s of [-1,1]){
      const n=Math.floor(r()*8)
      for(let i=0;i<n;i++){
        const h=1.24+r()*.91
        add('card0',...at(s*(2.47+i*.93),h*.19,5.89),1.8,h,1,'#b5c488',angle)
      }
    }
  }
  const frontage=random(695)
  function shop(x,z,y,angle,n,old){
    const brick=old&&n%3!==0
    const pier=brick?'#a9593c':'#d5c7a7'
    const wall=['#caba9e','#ad997a','#958c7e','#c6c1aa','#a7aaa0'][n%5]
    const {block,panel,at}=site(x,z,y,angle)
    const w=10.2,h=7.9
    block(0,h*.5,-1,w,h,12,wall)
    panel('arcade',0,3.98,-7.05,w,7.92,'#cfbfa3')
    const top=h+(n%6===0&&phase>=2?3.55:0)
    if(top>h){
      block(0,9.67,-1,w,3.55,12,wall)
      for(let i=-1;i<=1;i++){
        block(i*3.16,9.72,5.03,2.47,2.26,.19,'#4d5750')
        block(i*3.16,9.72,5.17,.09,2.26,.13,'#d6caae',true)
      }
      block(0,8.16,5.48,w,.31,1.45,pier)
    }
    if(brick||n%4===2){
      for(const s of [-1,1]){
        block(0,top+.88,s*3.2-1,w+.15,.24,6.92,'#82503a',false,s*.28)
        panel('tile',0,top+1.03,s*3.2-1,w+.14,6.82,'#e6d1bb',s*.28-Math.PI/2)
      }
      block(0,top+1.93,-1,w+.2,.31,.32,'#754832')
    }else if(n%4!==0){
      block(n%2?2:-2,top+1.31,-3.9,4.3,2.11,4.24,wall)
      block(n%2?2:-2,top+2.42,-3.9,4.57,.19,4.55,'#bbb5a2')
    }
    block(0,top+.49,5.31,w,.96,.53,pier)
    block(0,top+.98,5.31,w+.12,.17,.69,'#e3d6be')
    if(brick){
      block(0,top+1.36,5.31,5,.85,.53,pier)
      block(0,top+1.9,5.31,3.5,.28,.61,'#dcc297')
      for(const side of [-1,1])block(side*4.8,6.1,5.15,.65,4.94,.52,pier)
    }
    panel('arcade',0,3.98,5.04,w,7.92,['#fff2d9','#d4d3c7','#fffbf3','#fff7ed'][n%4])
    // The arcade hides the lower edge. A mix of plaster, brick and shuttered
    // windows breaks up the upper floor without individual window meshes.
    const sash=brick?0:1+n%3
    panel('upper'+sash,0,6.41,5.09,w-.09,2.94,'#fff9ee')
    if(top>h)panel('upper'+(1+(n+1)%3),0,9.8,5.26,w-.11,3.02)
    block(0,top+.16,-1,w+.18,.44,12.7,wall)
    block(0,7.76,5.3,w,.24,.85,'#e7dac0',true)
    block(0,3.67,6.28,w+.1,.28,2.7,'#b5a98e',true)
    const tint=['#943b25','#2a4b42','#5a3330','#263e48','#675238','#6b2c1e'][n%6]
    block(0,4.36,6.96,w,1.29,.52,tint,true)
    block(0,.175,6.21,w,.31,3.21,'#918574',true)
    // Darken the covered arcade and anchor the sidewalk edge.
    block(0,.345,5.61,w,.046,1.13,'#554539',true)
    block(0,.134,7.94,w,.099,.24,'#918774',true)
    for(const d of [-4.77,4.77])block(d,1.85,7.31,.45,3.65,.46,pier,true)
    if(phase>=1){
      const trade=n%names.length
      const bay=[1,2,0,1,3,1,2,1,1,2,2,1][trade]
      for(const s of [-1,1]){
        panel('bay'+(s===1?bay:(n%3===0?2:1)),s*2.48,1.94,5.11,4.91,3.25,n%2?'#ffeacf':'#efdfc9')
        block(4.76*s,.65,7.31,.58,.94,.59,'#615446',true)
        block(4.76*s,3.3,7.31,.64,.34,.67,'#dbccaa',true)
        block(4.76*s,2,7.56,.3,.87,.024,'#92664d',true)
      }
      block(0,1.99,5.18,.19,3.32,.3,'#625344',true)
      block(0,3.42,5.8,1.41,.1,.21,'#eee5bf',true)
      if(bay===2||bay===0){
        for(let j=0;j<=2;j++){
          block(1.72+j,.77,6.07,.92,.85,.78,'#836044',true)
          for(const y of [.5,.98])block(1.72+j,y,6.48,.96,.084,.07,'#c19663',true)
          block(1.72+j,1.21,6.07,.99,.14,.84,'#ad8a58',true)
        }
      }
      if(n%3!==1){
        block(-2.2,3.27,7.82,4.88,.12,2.28,tint,true,.16)
        block(-2.2,3.0,8.93,4.89,.28,.06,tint,true)
        for(let i=-3;i<=3;i++)block(-2.2+i*.68,3.34,7.82,.15,.033,2.29,'#d8b07c',true,.16)
      }
      const title=names[trade]
      sign(title,'',...at(0,4.36,7.246),w-.07,1.26,angle,tint)
      if(n%3===0){
        block(-4,5.52,7.85,.18,4.7,1.2,tint,true)
        for(const side of [-1,1])sign(title,'',...at(-4+side*.105,5.52,7.85),1.25,4.7,angle+side*Math.PI/2,tint,true)
      }
    }
    if(n%4===0)block(2.21,3.03,7.86,4.32,.14,1.81,tint,true,.17)
  }
  function cottage(x,z,y,angle,scale=1){
    const {block,panel}=site(x,z,y,angle)
    block(0,1.92,0,12*scale,3.85,8,scale>2?'#a05c45':'#d1bd96')
    if(scale>2){
      for(const side of [-1,1])for(let i=-1;i<=1;i++){
        panel('brick',i*scale*4,1.98,side*4.04,scale*4,3.74)
      }
    }
    for(const s of [-1,1]){
      block(0,4.15,s*2.28,13*scale,.26,4.93,'#925840',false,s*.31)
      panel('tile',0,4.29,s*2.28,13*scale,4.95,'#f5ebda',s*.31-Math.PI/2)
      block(3.64*s,1.94,4.023,2.51,1.54,.14,'#3d504c',true)
    }
    block(0,1.3,4.07,2.11,2.69,.2,'#624634',true)
    block(0,4.96,0,13*scale,.27,.34,'#773e2d')
  }
  // Parked saloons stay outside the travelled lanes.
  const traffic=random(489)
  function parked(x,y,z,yaw){
    const paint=['#585356','#b3b4a3','#9a4431','#fff9ed','#407171','#697885'][Math.floor(traffic()*6)]
    const length=.96+traffic()*.15
    add('sedan',x,y,z,1,1,length,paint,yaw,0,true)
    add('shade',x,y+.023,z,1,1,length,'#ffffff',yaw,0,true)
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
      if(Math.max(Math.abs(p.x),Math.abs(p.z))<910&&id!==7){d+=step;continue}
      for(const side of [-1,1]){
        const setback=width/2+(homes?16:shops?9.3:13)
        const {position:b,yaw}=pose(id,d,setback*side)
        const angle=yaw-side*Math.PI/2
        const q=locate(b.x,b.z,45)
        if(q&&q.index!==id&&q.gap<q.half+12)continue
        if(reserved(b.x,b.z)||id===7&&Math.abs(b.x)<34&&b.z<940)continue
        if(homes&&phase>=4)dorm(b.x,b.z,b.y,angle)
        else if(shops){
          // Break long terraces at lanes and leave courtyards behind the shopfront.
          const oldCentre=p.x<750&&p.z>1460&&p.z<5300&&p.x>-2550
          const village=kind==='north'||p.x>1600||p.z>5650
          const patch=.5+.5*Math.cos(d/77+side*1.1)
          const open=oldCentre?.09:village?.38+patch*.54:.17+patch*.54
          if(frontage()<open){
            // Fields and courtyard houses replace continuous commercial
            // frontages outside the established shopping districts.
            if(!oldCentre&&frontage()<.48)cottage(b.x,b.z,b.y,angle,.78)
            else if(frontage()<.6)tree(b.x,b.y,b.z,8+r()*5,angle)
          }else if((Math.floor(d/step)+side*3)%9===0){
            const lane=site(b.x,b.z,b.y,angle)
            lane.block(0,.069,-11,6,.075,36,'#a09884')
            tree(...lane.at(-4,0,-6),11+r()*5,angle)
          }else{
            shop(b.x,b.z,b.y,angle,Math.floor(r()*100),kind==='old')
            if(r()<.57)tree(...site(b.x,b.z,b.y,angle).at(-3,0,-11),9+r()*8,angle)
          }
        }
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
    if(phase>=2&&(kind==='city'||kind==='old'))for(let d=45;d<length-25;d+=32+traffic()*68){
      const side=traffic()<.5?-1:1
      const {position:p,yaw}=pose(id,d,side*(width*.5-1.41))
      if(reserved(p.x,p.z)||locate(p.x,p.z,22)?.index!==id||Math.max(Math.abs(p.x),Math.abs(p.z))<1150)continue
      parked(p.x,p.y+.14,p.z,yaw+(side<0?Math.PI:0))
    }
    for(let d=24;d<length-40;d+=hill?50:39){
      const p=pose(id,d,width/2+1.12)
      if(Math.max(Math.abs(p.position.x),Math.abs(p.position.z))<910&&id!==7)continue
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

  // A second row of garden plots on the plateau, behind the street fronts.
  if(phase>=4)for(const z of [-7051,-6922])for(const x of [1860,1891,1922,1953,1984,2015,2046,2156,2187,2218,2249,2280,2311,2342,2373]){
    if(locate(x,z,32))continue
    dorm(x,z,347,z<-7000?0:Math.PI)
  }
  // A sheltered rest stop on the inside of the bend at the park.
  const lodge=site(1916,-9030,ground(1916,-9030),.95)
  lodge.block(0,-1.4,0,24,4.3,16,'#9c8e78')
  lodge.block(0,3.21,0,20,5.08,11,'#9e7b52')
  lodge.panel('arcade',0,3.18,5.54,19.92,4.85)
  for(const s of [-1,1])lodge.block(0,6.63,s*3.48,24,.46,7.68,'#5d5042',false,s*.32)
  sign(phase<2?'草 山 公 園':'陽 明 山 公 園','',...lodge.at(0,5.21,6.1),11,1.45,.95,'#395141')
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
  addTownscape(root,phase)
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
    if(i===2){
      const bath=site(x,z+17,y,0)
      bath.block(0,2,0,27,4.1,18,'#ae5537')
      bath.block(0,6,0,27,4,18,'#805737')
      for(let j=-3;j<=3;j++){
        bath.block(j*3.74,2,9.01,1.94,2.95,.22,'#514735')
        bath.block(j*3.74,6,9.01,2.46,3.1,.22,'#dbc99d')
        bath.block(j*3.74,6,9.16,2.12,2.88,.22,'#49514c')
      }
      for(const s of [-1,1])bath.block(0,9.55,s*5,30,.48,11,'#504a41',false,s*.34)
      continue
    }
    for(let j=0;j<4;j++)inn.panel('arcade',j*10-15,3.51,8.04,9.96,6.92,'#c4ad8c')
    for(const s of [-1,1])inn.block(0,8.2,s*4.45,43,.38,10,'#55514a',false,s*.29)
    sign('溫 泉 旅 館','',x,y+3.71,z+8.4,12,1.55,0,'#743e29')
  }
  if(phase>=2){
    for(let row=0;row<5;row++){
      const z=4800+row*18
      box(3633,.016,z-8,188,.13,4.2,'#b5a47f')
      for(let col=0;col<6;col++){
        const x=3560+col*29
        cottage(x,z,0,Math.PI,2.18)
        if((row+col)%3===1)tree(x-11,0,z-5.8,7+r()*5,.56)
        box(x,.8,z+5.3,24,1.75,.29,'#9b593b')
      }
    }
    for(const x of [3540,3727])box(x,.025,4813,5,.14,128,'#b5a47f')
  }
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    const x=1000+col*59,z=6030+row*56
    if(!locate(x,z,42))cottage(x,z,0,-.08,3.3)
    for(const side of [-1,1])tree(x+24*side,0,z+13,11+r()*5,.7)
    box(x,.006,z+19,59,.11,5,'#aaa087')
  }
  // Campus walk with palms and brick teaching wings.
  box(1073,.04,6307,213,.18,11,'#a59b83')
  for(const side of [-1,1]){
    for(let j=0;j<14;j++){
      const x=974+15*j,z=6307+side*10,h=12+r()*6
      box(x,h*.5,z,.56,h,.56,'#725a41')
      for(let k=0;k<9;k++)box(x+1.85*Math.sin(k*.7),h,z+1.85*Math.cos(k*.7),1.34,.53,4.9,'#586c32',k*.7,.33)
    }
    const wing=site(1080,6307+side*43,0,side>0?Math.PI:0)
    wing.block(0,4.3,0,112,9,15,'#9f5134')
    for(let i=-5;i<=5;i++)for(const s of [-1,1])
      wing.panel('arcade',i*10,4.4,7.52*s,9.8,8.55,'#d6a585')
    for(const s of [-1,1])wing.block(0,9.95,s*4.22,115,.47,9.36,'#5f5650',false,s*.32)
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
  box(-668,.03,3068,247,.34,53,'#9e9885')
  for(const s of [-1,1]){
    for(let i=0;i<8;i++)tree(-668+s*(33+11*i),0,3088,8+r()*5)
    station.block(s*66,6.1,31,51,.57,9,'#a79e8a')
    for(let j=0;j<6;j++)station.block(s*(42+9*j),3.03,34,.66,6.05,.62,'#cfc0a5')
  }
  if(phase>=2)for(let i=-12;i<=12;i++){
    if(traffic()<.78)parked(-668+i*7.31,.24,3078,.43)
  }
  station.block(0,7.2,36,46,.81,15,'#beb9a5')
  station.block(0,19.37,9,47,.79,41,'#bab4a2')
  for(let i=0;i<4;i++){
    const z=2926+i*12
    box(-668,0,z,1030,.66,4,'#564f45')
    for(const s of [-1,1])box(-668,.38,z+s*.77,1030,.19,.14,'#b0ab9f')
    if(i%2===0){
      box(-668,.46,z+6,305,1,7.3,'#aca58f')
      for(let j=-10;j<=10;j++)box(-668+14*j,3,z+6,.5,5.6,.64,'#564938')
      for(const s of [-1,1])box(-668,5.76,z+6+s*2.28,299,.38,5,'#767575',0,s*.16)
    }
  }
  for(let i=0;i<7;i++){
    const car=site(-730+i*21,2938,0,0)
    car.block(0,2.21,0,20,3.72,3.16,'#5d372c')
    car.block(0,4.24,0,20.35,.61,3.32,'#b1a388')
    for(let j=-6;j<=6;j++)car.block(1.42*j,2.98,0,1.08,1.26,3.31,'#343831')
  }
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
  const terminal=site(2890,1203,0,0)
  terminal.block(0,4,0,93,8.4,21,'#c4b795')
  terminal.block(0,8.42,0,96,.65,23,'#ada696')
  for(let i=-9;i<=9;i++)terminal.block(i*4.7,4.13,10.5,3.5,6.1,.55,'#484d49')
  terminal.block(0,14,0,11,12,11,'#d2c8ab')
  terminal.block(0,20,0,14,3.46,14,'#475454')
  terminal.block(0,21.91,0,15,.64,15,'#dcd3b7')
  // Field apron, hangars and taxiway south of the runway.
  box(2855,.015,1103,712,.31,74,'#958f7e')
  for(const x of [2580,3170])box(x,.03,1010,29,.32,147,'#958f7e')
  for(const x of [2550,2626,3100,3176]){
    box(x,6.01,1172,67,12.45,51,'#a5a69b')
    box(x,5.43,1146,61,10.83,.7,'#4c524f')
    for(const s of [-1,1])box(x,14.22,1172+s*13.11,70,.67,27.64,'#888b83',0,s*.17)
  }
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
  const crowd=sidewalkCrowd(root)
  crowd.populate(phase)
  root.userData.walk=crowd.update
  return root
}
