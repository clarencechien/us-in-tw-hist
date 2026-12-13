import {locate} from './routes.js'
import {card,entourage} from './entourage.js'
import {addStreet} from './street.js'
import * as T from 'three'
import { ground, random, river, shore, surface, terrain } from './terrain.js'

// Batch repeated architecture and vegetation so moving the camera costs few draw calls.
function pieces(root) {
  const shapes={
    leafy:card(0),
    block:new T.BoxGeometry(),
    wheel:new T.CylinderGeometry(.5,.5,1,14).rotateZ(Math.PI/2),
    crown:new T.IcosahedronGeometry(1,1),
    copse:new T.IcosahedronGeometry(1,0),
    trunk:new T.CylinderGeometry(.35,.6,1,6),
    ridge:new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4),
  }
  const {position}=shapes.crown.attributes, colors=[]
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const r=1+Math.sin(17*x+42*y+z*21)*.14
    position.setXYZ(i,x*r,y*r,z*r)
    const l=.68+.35*y
    colors.push(l,l,l*.94)
  }
  shapes.crown.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shapes.crown.computeVertexNormals()
  const batches={},obj=new T.Object3D()
  function put(kind,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
    obj.position.set(x,y,z)
    obj.scale.set(w,h,d)
    obj.rotation.set(rx,ry,rz,'YXZ')
    obj.updateMatrix()
    const cell=kind+'|'+Math.floor(x/325)+'|'+Math.floor(z/325)
    const batch=batches[cell]??=[]
    batch.push([obj.matrix.clone(),color])
  }
  function finish(){
    const leaves=new T.MeshBasicMaterial({map:entourage(),alphaTest:.43,side:T.DoubleSide})
    for(const [cell,items] of Object.entries(batches)){
      const key=cell.split('|')[0]
      const geometry=shapes[key]
      const mesh=new T.InstancedMesh(geometry,key==='leafy'?leaves:new T.MeshLambertMaterial({vertexColors:key==='crown',flatShading:key!=='copse'&&key!=='crown'}),items.length)
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
      mesh.castShadow=mesh.receiveShadow=true
      root.add(mesh)
    }
  }
  return {box:(...args)=>put('block',...args),put,finish}
}

export function buildModel(phase) {
  const root=new T.Group(),{box,put,finish}=pieces(root)
  const map=surface()
  let rnd=random(273)
  const pick=list=>list[Math.floor(rnd()*list.length)]
  const greens=['#637836','#6f853e','#839345','#4f753d','#50764b','#52703b','#9a9d4c','#709047','#3d623c']
  function tree(x,z,h=8,shrub=false){
    if((Math.abs(x)<16 && z>22) || (Math.abs(z-256)<8 && Math.abs(x)<414) ||
       (z<28 && z>-207 && Math.abs(x-(18-z*.37))<22) ||
       (z<=-207 && z>-280 && x>-162 && x<122) ||
       (x>=-330 && x<274 && Math.abs(z-50+x*.049)<10))return
    if(Math.max(Math.abs(x),Math.abs(z))>162){
      const near=locate(x,z,23)
      if(near&&near.index>=3&&near.gap<near.half+5)return
    }
    const base=ground(x,z)-.6,c=pick(greens),w=h*(.25+.19*rnd())
    if(!shrub&&h>5){
      const angle=rnd()*3
      put('leafy',x,base+h*.54,z,h*.86,h*1.19,1,'#ece8cf',angle)
      put('leafy',x,base+h*.54,z,h*.86,h*1.19,1,'#ffffeb',angle+1.57)
      return
    }
    if(!shrub)put('trunk',x,base+h*.28,z,h*.072,h*.63,h*.072,'#665642')
    if(shrub && h>6){
      const angle=rnd()*Math.PI
      const tone=new T.Color(c).lerp(new T.Color('#eeeeea'),.57)
      put('leafy',x,base+h*.35,z,w*3.18,h*1.5,1,tone,angle)
      put('leafy',x,base+h*.35,z,w*3.18,h*1.5,1,tone,angle+1.57)
    }
    else put(shrub||Math.abs(x)>455||z>510?'copse':'crown',x,base+h*.68,z,w,h*.44,w*.97,c,6*rnd())
    if(!shrub && h>6 && Math.abs(x)<455 && z<515)put('crown',x+w*.59,base+h*.54,z+w*.18,w*.74,h*.31,w*.79,c,rnd()*6)
  }
  for(let i=0;i<19300;i++){
    const x=(rnd()-.5)*3100,z=(rnd()-.5)*2200-410
    if(ground(x,z)>6 && Math.abs(shore(x,z))>12 && !(Math.abs(x+15)<105 && z>-400 && z< -270 || (x>261 && x<389 && z>-290 && z< -177)))tree(x,z,(z>-190?7:11)+rnd()*13,true)
  }
  for(let i=0;i<2400;i++){
    const x=(rnd()-.5)*2110,z=river(x)+(rnd()<.5?-1:1)*(57+rnd()*24)
    if(shore(x,z)>3 && Math.abs(x-50)>61)tree(x,z,3+rnd()*10,true)
  }
  for(let z=36;z<1190;z+=13){
    if([50,258,370,485].some(a=>Math.abs(z-a)<9))continue
    for(const s of [-1,1]){
      tree(20*s,z,7+rnd()*5)
      if(rnd()<.6)tree(25*s,z+4,4+rnd()*4)
    }
  }

  const roofs=['#8f614a','#935b41','#b37655','#765749','#7e7870','#676662','#965d4b','#736e61']
  const walls=['#e0cfb2','#dfd2b4','#f3e7d1','#c7b594','#ded2bf']
  function house(x,z,w,d,h,style='gable',color=pick(roofs),base=0,detail=true) {
    const road=locate(x,z,Math.hypot(w,d)/2+24)
    if(road&&road.index>=3&&road.gap<road.half+Math.hypot(w,d)/2+(road.index===7?15:1))return
    const wall=pick(walls)
    box(x,base+h/2,z,w,h,d,wall)
    const eave=base+h
    if(style==='flat'){
      box(x,eave,z,w+1,.75,d+1,color)
      if(detail){
        box(x-w*.24,eave+1.3,z,w*.21,2.6,d*.52,'#bcb6a5')
        box(x+w*.5,eave+.44,z,.42,.76,d,'#eeeadb')
        box(x,eave+.44,z+d*.5,w,.76,.42,'#eeeadb')
      }
    }else if(style==='arch'){
      for(let j=-3;j<=3;j++){
        const angle=j*.24, r=w*.67
        box(x+Math.sin(angle)*r,eave+(Math.cos(angle)-.68)*r,z,r*.25,.61,d+.8,color,0,-angle)
      }
      for(const s of [-1,1]){
        box(x,eave+w*.061,z+s*d*.5,w*.85,w*.13,.36,wall)
        box(x,eave+w*.14,z+s*d*.5,w*.6,w*.1,.36,wall)
        box(x,eave-.9,z+s*(d*.5+.2),w*.37,h*.62,.48,'#645f53')
      }
    }else{
      const alongX=w>=d, pitch=.34, half=Math.min(w,d)*.5+.55
      for(const s of [-1,1]){
        const off=s*half*.5
        box(x+(alongX?0:off),eave+half*.164,z+(alongX?off:0),
          alongX?w+1:half*1.07,.62,alongX?half*1.07:d+1,color,0,alongX?0:-s*pitch,alongX?s*pitch:0)
      }
      if(detail)box(x,eave+.35*half,z,alongX?w+1:.72,.75,alongX?.72:d+1,color)
    }
    if(!detail)return
    // Doors, awnings and a recessed sill on the street side.
    if(h>=4 && w>=10 && style!=='arch'){
      box(x,base+1.54,z+d/2+.13,2.52,3.1,.36,'#594c3f')
      box(x,base+3.43,z+d/2+.58,4,.18,1.63,'#797961')
      box(x,base+.16,z+d/2+.76,3.48,.32,1.53,'#a59883')
    }
    const floors=Math.max(1,Math.round(h/3.85))
    for(let f=0;f<floors;f++){
      const y=base+(f+.58)*h/floors
      for(const s of [-1,1]){
        for(let i=2.5;i<w-1;i+=4.6)box(x-w/2+i,y,z+s*d*.5,2.6,1.85,.19,'#545b52')
        for(let i=2.5;i<d-1;i+=4.6)box(x+s*w*.5,y,z-d/2+i,.19,1.85,2.4,'#57625a')
      }
    }
    box(x,base+.23,z,w+.9,.57,d+.9,'#a39a85')
  }
  // Surrounding city blocks give way to fields towards Shilin.
  for(let i=-9;i<=9;i++)for(let j=-8;j<=8;j++){
    const x=i*118+59,z=j<0?-290+(j+1)*110:537+j*104
    if(j<0 && i>=-4)continue
    for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
      const u=x+a*20+rnd()*3,v=z+b*28+rnd()*4
      if(ground(u,v)>2 || shore(u,v)<28)continue
      if(rnd()<(j<0?.24:.76))house(u,v,12+rnd()*6,13+rnd()*10,4+rnd()*6,'gable',pick(roofs),0,false)
      else if(rnd()<.7)tree(u,v,6+12*rnd())
    }
  }
  for(const dir of [-1,1])for(let i=0;i<6;i++)for(let j=-1;j<4;j++){
    for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
      const x=dir*(531+i*118+a*20),z=130+j*104+b*27
      if(ground(x,z)>2 || shore(x,z)<25)continue
      if(rnd()<.68)house(x,z,13+rnd()*6,15+rnd()*8,4+rnd()*8,'gable',pick(roofs),0,Math.abs(x)<596)
      else tree(x,z,7+9*rnd())
    }
  }
  for(let i=0;i<660;i++){
    const x=rnd()*860-430,z=409+rnd()*65
    if(Math.abs(x)<32 || (Math.abs(x-118)<29 && z<440))continue
    if(i%5===0 && i<400)house(x,z,12,14,5,'gable',pick(roofs),0,false)
    else tree(x,z,6+rnd()*8)
  }
  // Zoo and park loop on the south bank
  function loop(x,z,w,d){
    const path=Array.from({length:49},(_,i)=>[x+w*Math.cos(i*Math.PI/24),z+d*Math.sin(i*Math.PI/24)])
    map.stroke(path,'#d9c9a3',4)
  }
  loop(-204,-4,148,45);loop(-117,1,48,29)
  for(let i=0;i<355;i++)tree(-40-rnd()*390,-74+rnd()*121,5+rnd()*10)
  for(let i=0;i<10;i++)house(-78-i*26,32+Math.sin(i)*6,17,9,4)
  if(phase===5){
    const x=-157,y=17,z=-6
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9
      box(x+Math.cos(a)*14,y+Math.sin(a)*14,z,5,.44,.48,'#e0d7bb',0,a+Math.PI/2)
      box(x+Math.cos(a)*7,y+Math.sin(a)*7,z,14,.18,.24,'#f1e9d9',0,a)
      box(x+Math.cos(a)*14,y+Math.sin(a)*14,z,2.1,2,2,pick(roofs))
    }
    for(const s of [-1,1])box(x+s*4,8,z,.7,19,.7,'#dbd7c6',0,s*.48)
  }
  // Hilltop complex, no contemporary 14-storey hotel.
  const hill=ground(-18,-352)
  box(-18,hill-17,-352,185,34,85,'#857e64')
  for(let i=0;i<4;i++)box(-18,hill-i*4-2,-310+i*3,184+i*5,4,7,'#b6aa85')
  box(-18,hill,-352,186,1,85,'#cfbb94')
  for(let i=0;i<32;i++)box(-18,hill-(i+1)*(hill-5)/32,-310+i*1.66,22,2.1,1.8,'#d6c8ac')
  if(phase>=3){
    house(-18,-360,128,27,9,'gable','#764331',hill)
    house(-18,-340,62,17,9,'gable','#a1553a',hill)
    if(phase===5)for(const x of [-90,54])house(x,-347,22,59,9,'gable','#954c35',hill)
    for(let i=-7;i<=7;i++)box(-18+i*4,hill+4.8,-330,1.2,9.6,1.3,'#c64f2e')
    for(let i=-13;i<=13;i++)box(-18+i*4.5,hill+4.65,-346,1.12,9.27,1.26,'#f6e9d0')
    box(-18,hill+9,-329,69,.86,4,'#7e3d2a')
    for(let k=0;k<4;k++)box(-18,hill+.29*k,-321-1.4*k,31,1,1.55,'#e2d6bc')
    put('ridge',-18,hill+13.6,-355,52,6,34,'#984127')
  }else if(phase===0){
    for(const z of [-367,-338]){
      box(-18,hill+5,z,38,10,18,'#915437')
      put('ridge',-18,hill+13,z,58,10,32,'#485957')
      box(-18,hill+17,z,26,3,5,'#495a53')
    }
    for(const x of [-29,-7])box(x,hill+8,-315,1.8,16,1.8,'#ad4628')
    for(const s of [-1,1])for(let n=0;n<6;n++){
      const x=-18+s*15,z=-313+n*9,y=ground(x,z)
      box(x,y+1.66,z,.8,3.32,.8,'#928674')
      box(x,y+3.29,z,1.52,1.38,1.52,'#d2c19e')
      put('ridge',x,y+4.35,z,2.56,1,2.56,'#504940')
    }
    for(const y of [12,16])box(-18,hill+y,-315,y*2.2,1.5,2,'#b04429')
  }
  for(let i=0;i<130;i++){
    const x=-133+rnd()*238
    if(Math.abs(x+18)>17)tree(x,-305+rnd()*21,4+rnd()*7)
  }

  // Development south of the river. Later footprints are inferred from the oblique view.
  rnd=random(813)
  const concrete='#bcb6a4'
  const roof=()=>pick(['#b4aa99','#abb3b2','#828984','#96978f','#dfdcce','#afb1ad'])
  const lot=(x,z,w,d)=>map.rect(x-w/2,z-d/2,w,d,concrete)
  const line=(x1,z1,x2,z2,w)=>map.road([[x1,z1],[x2,z2]],w)
  function grove(x,z,w,d,n){
    for(let i=0;i<n;i++)tree(x+rnd()*w,z+rnd()*d,6+rnd()*9)
  }
  const cars=['#e9e4cf','#f2eee5','#9b5240','#42565c','#a6aa9c','#40453d','#d4cab6']
  function car(x,z,yaw=0){
    if(Math.abs(z-256)<8)return
    const c=pick(cars),hood=rnd()<.46?'#e4dbc9':c
    if(Math.abs(x)>19){
      box(x,.73,z,2,1.06,4.86,c,yaw)
      box(x,1.41,z,1.85,.47,2.85,'#445050',yaw)
      box(x,1.71,z,1.89,.17,2.81,hood,yaw)
      return
    }
    // Sloped windscreens, chrome trim and whitewall tyres for street-level views.
    const sign=x<0?-1:1
    const part=(a,y,d,w,h,l,color,angle=0)=>box(x+a,y,z+d*sign,w,h,l,color,0,0,angle*sign)
    part(0,.79,0,1.94,.75,4.83,c)
    part(0,1.16,0,1.89,.085,4.76,hood)
    part(0,1.435,.087,1.76,.51,2.23,'#344a4d')
    part(0,1.44,1.31,1.76,.115,.775,'#43565a',.74)
    part(0,1.44,-1.25,1.76,.115,.802,'#536a68',-.74)
    part(0,1.73,.04,1.85,.125,2.15,hood)
    part(0,.597,2.45,1.98,.17,.15,'#aaaca2')
    part(0,.82,2.43,.54,.205,.05,'#e3d9b9')
    part(0,.91,-2.438,1.08,.32,.071,'#414c49')
    for(const a of [-1,1]){
      for(const d of [-1.52,1.52]){
        put('wheel',x+a*.919,.358,z+d,.235,.723,.723,'#292b28')
        put('wheel',x+a*1.044,.358,z+d,.022,.506,.506,'#c5c6b4')
        put('wheel',x+a*1.066,.358,z+d,.025,.371,.371,'#838a80')
      }
      part(a*.888,1.43,.03,.067,.5,.094,c)
      part(a*.889,1.43,1.30,.072,.16,.79,c,.74)
      part(a*.889,1.43,-1.25,.072,.145,.84,c,-.74)
      part(a*.971,.978,0,.035,.055,4.76,'#babab1')
      part(a*.74,.96,2.43,.29,.185,.08,'#a74630')
      part(a*.74,.91,-2.435,.32,.252,.08,'#f3e2b6')
    }
  }
  function parking(x,z,cols,rows) {
    lot(x+cols*1.7,z+rows*6,cols*3.4+9,rows*12+7)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=x+i*3.4,v=z+j*12
      map.rect(u-1.55,v-2.5,.19,5,'#eae2cb')
      if(rnd()<.68)car(u,v,rnd()*.18)
    }
  }
  for(const s of [-1,1]){
    for(let z=75;z<460;z+=47)grove(s*445,z,17,36,8)
    grove(s*40,54,6,350,60)
  }
  if(phase<2){
    for(const s of [-1,1]){
      for(let i=1;i<8;i++){
        line(27*s,i*56+28,s*454,i*56+28,4)
        for(let j=0;j<6;j++){
          const x=(76+j*65)*s,z=i*56+55
          if(rnd()<.45)house(x,z,47,14,4,'gable',pick(roofs))
          else grove(x-28,z-16,46,28,11)
        }
      }
    }
  } else {
    for(const s of [-1,1]){
      map.rect(s===1?30:-458,67,428,336,'#a8ac7c')
      for(const z of [121,256,372])line(20*s,z,460*s,z,8)
      for(const x of [52,166,277,418])line(x*s,58,x*s,399,6)
    }
    lot(-161,192,199,114)
    for(let i=0;i<(phase===2?3:7);i++){
      const x=-74-i*27
      house(x,191,22,90,5.5,'arch',roof())
      tree(x,242,8)
    }
    for(const s of [-1,1]){
      for(let z=85;z<=240;z+=33){
        if(s===1 && phase>=5)continue
        for(let x=314;x<439;x+=65)house(x*s,z,51,17,5,'gable',roof())
        grove(s*339,z+10,64,10,6)
      }
    }
    if(phase===5)house(-113,90,84,23,7,'gable','#8b6956')
    if(phase>=3)house(-204,90,56,25,7,'gable',roof())
    lot(149,301,190,72)
    for(const x of [96,188])for(const z of [278,305,330])house(x,z,74,16,6,'gable',roof())
    for(const z of [64,114,249,365])for(const s of [-1,1])grove(48*s,z,370*s,6,37)
    if(phase>=4){
      lot(155,186,200,115)
      house(104,183,47,97,13,'flat','#bebaaa')
      house(167,154,84,27,7,'flat',roof())
      parking(146,184,22,5)
      for(let i=0;i<9;i++)tree(68,133+i*13,8)
      box(123,13,145,.56,31,.56,'#544e40')
    }else grove(70,130,160,98,120)
    for(let i=0;i<3;i++)house(110+i*61,84,50,19,5,'gable',roof())
    if(phase>=5){
      lot(334,213,187,154)
      house(344,204,147,36,8,'gable','#948e82')
      parking(280,232,34,3)
      for(let i=0;i<14;i++)tree(260+i*13,168,6+rnd()*5)
      house(341,306,125,38,7,'gable',roof())
      house(445,304,42,62,8,'gable',roof())
      house(447,152,27,17,5,'gable',roof())
      house(398,91,67,56,9,'arch','#787b72')
      for(let i=0;i<3;i++)house(305,54+i*36,78,23,5,'gable',roof())
      house(340,-231,77,32,7,'gable','#80584a',ground(340,-231))
      grove(265,-215,152,15,35)
      for(const x of [186,236])house(x,352,45,16,5,'gable',roof())
      lot(-207,329,317,132)
      parking(-209,324,32,5)
      house(-190,390,214,18,6,'flat','#e4dfd2')
      for(const x of [-288,-91])house(x,352,17,82,6,'flat','#dfdacb')
      for(const x of [-76,-149,-218,-292,-352])house(x,275,51,21,6,'gable',roof())
      house(-216,306,29,11,5,'flat','#ece4cb')
      house(-247,349,33,20,5,'flat','#d3cfc0')
      house(-331,355,46,18,5,'gable',roof())
      house(118,417,40,17,6)
    }
  }
  for(let i=0;i<(phase<2?5:32);i++){
    const z=80+18*i+rnd()*5
    if(Math.abs(z-372)>10)car(pick([-12,12]),z)
  }
  addStreet(root,phase,box,put,map)
  finish()
  const land=terrain(map.finish())
  land.userData.coreTerrain=true
  root.add(land)
  return root
}

export function freeModel(root){
  const released=new Set()
  root.traverse(m=>{
    if(!m.isMesh)return
    for(const resource of [m.geometry,m.material.map,m.material]){
      if(resource&&!released.has(resource)){resource.dispose();released.add(resource)}
    }
    if(m.isInstancedMesh)m.dispose()
  })
}
