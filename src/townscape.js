// Keep the whole basin resident with a small library of shared geometries.
// Each parcel only needs an instance matrix and tint, even at street level.
import * as T from 'three'
import {canopy} from './materials.js'
import {planCity} from './blocks.js'
import {ground,random} from './terrain.js'
import {locate} from './routes.js'

function buildingAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d'),r=random(917)
  function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  // Neutral tile relief, tinted by roof material and sun exposure.
  fill(0,0,512,512,'#897862')
  for(let j=0;j<16;j++)for(let i=0;i<48;i++){
    const x=i*10.67,y=j*16
    const t=172+r()*52
    fill(x,y,10.8,15,'rgb('+t+' '+t+' '+t+')')
    fill(x+3,y,2,15,'#fff7e990')
    fill(x+7,y,3,15,'#23100e44')
  }
  fill(0,256,512,256,'#e4d7c2')
  for(let k=0;k<2;k++){
    const y=256+128*k
    fill(0,y,512,16,'#665a4c')
    for(let i=0;i<6;i++){
      const x=i*83+12
      fill(x,y+29,62,62,'#f6e4c2')
      fill(x+4,y+33,54,54,'#303534')
      for(let m=0;m<3;m++)for(let n=0;n<2;n++)
        fill(x+6+17*m,y+36+25*n,14,22,r()<.65?'#505954':'#948d77')
      fill(x-3,y+91,70,6,'#8d7e63')
    }
  }
  fill(0,485,512,27,'#70624f')
  fill(186,407,144,105,'#352d23')
  for(let i=0;i<8;i++)fill(190+i*17,412,14,99,'#5d5142')
  for(let i=0;i<20000;i++)fill(r()*512,r()*512,2,3,r()<.6?'#34271a18':'#fff5ca22')
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  return texture
}
function houseShape(type){
  const pos=[],uv=[],rgb=[],indices=[]
  const flat=type==='concrete'
  const wall=type==='bungalow'?'#ca805e':type==='tile'?'#edd1b1':'#ffffff'
  const roof={tile:'#ba7151',slate:'#7e7973',concrete:'#dfd5c0',bungalow:'#e8e6d5',shed:'#9ca6a3'}[type]
  function face(points,color,top=false,solid=false){
    const n=pos.length/3,tone=new T.Color(color)
    for(let i=0;i<points.length;i++){
      pos.push(...points[i])
      const u=i===0||i===3?.012:.988
      const v=i<2?.01:.488
      uv.push(u,solid?.296:v+(top?.5:0))
      rgb.push(tone.r,tone.g,tone.b)
    }
    indices.push(n,n+1,n+2)
    if(points.length===4)indices.push(n,n+2,n+3)
  }
  const ridge=type==='bungalow'?1.21:type==='shed'?1.27:1.25
  for(const s of [1,-1]){
    const a=s*.5
    face([[-a,-.18,a],[a,-.18,a],[a,1,a],[-a,1,a]],wall)
    face([[a,-.18,a],[a,-.18,-a],[a,1,-a],[a,1,a]],wall)
    if(!flat){
      face([[a,1,a],[a,1,-a],[a,ridge,0]],wall,false,true)
      face([[-a*1.03,.975,a*1.07],[a*1.03,.975,a*1.07],[a*1.03,ridge,0],[-a*1.03,ridge,0]],roof,true)
    }
  }
  if(flat){
    face([[-.5,1,.5],[.5,1,.5],[.5,1,-.5],[-.5,1,-.5]],roof,false,true)
    // Rooftop stairwell and raised front parapet
    face([[-.5,1.08,.5],[.5,1.08,.5],[.5,1.08,.418],[-.5,1.08,.418]],'#ffffff',false,true)
    face([[-.5,1,.5],[.5,1,.5],[.5,1.08,.5],[-.5,1.08,.5]],'#f2e7d0',false,true)
    face([[-.4,1.2,-.09],[-.04,1.2,-.09],[-.04,1.2,-.4],[-.4,1.2,-.4]],'#f1ebdb',false,true)
    face([[-.4,1,-.09],[-.04,1,-.09],[-.04,1.2,-.09],[-.4,1.2,-.09]],'#b2a587',false,true)
    face([[-.04,1,-.09],[-.04,1,-.4],[-.04,1.2,-.4],[-.04,1.2,-.09]],'#b2a587',false,true)
    face([[-.04,1,-.4],[-.4,1,-.4],[-.4,1.2,-.4],[-.04,1.2,-.4]],'#b2a587',false,true)
    face([[-.4,1,-.4],[-.4,1,-.09],[-.4,1.2,-.09],[-.4,1.2,-.4]],'#b2a587',false,true)
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return geo
}
// Overlapping photographed-style foliage cards keep the edge of the canopy
// irregular from above as well as in the driver's seat.
function foliage(){
  const geo=new T.BufferGeometry(),positions=[],uv=[],indices=[]
  for(let i=0;i<3;i++){
    const a=i*Math.PI/3,co=Math.cos(a),si=Math.sin(a)
    const j=i*4
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const x=u-.5,z=(v-.4)*(i===2?.5:-.17)
      positions.push(x*co+z*si,v-.5,z*co-x*si)
      uv.push(u,v)
    }
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
export function addTownscape(root,phase){
  const cells=new Map(),rng=random(748)
  const greens=[0xeceecc,0xeeffdb,0xfff6cc,0xbad3b3,0xd7e5b9,0xbac9ac]
  const tones=[0xeeeade,0xfff9f0,0xcec7bf,0xbdb6a7,0xe7e9df,0xded1bd,0xada99f]
  function put(key,x,y,z,w,h,d,yaw,color){
    const id=key+'|'+Math.floor(x/610)+'|'+Math.floor(z/610)
    let cell=cells.get(id)
    if(!cell)cells.set(id,cell={key,items:[]})
    cell.items.push(x,y,z,w,h,d,yaw,color)
  }
  function tree(x,y,z,h,yaw){
    const w=h*(1+rng()*.64)
    put('crown',x,y+h*.45,z,w,h,w,yaw,greens[Math.floor(rng()*greens.length)])
  }
  planCity(phase,(key,x,y,z,w,h,d,yaw)=>{
    if(key==='tree')tree(x,y,z,w,yaw)
    else if(key==='lane'||key==='yard'){
      put('slab',x,y,z,w,1,d,yaw,key==='lane'?0x8f8a7f:0xb6a889)
    }else put(key,x,y,z,w,h,d,yaw,tones[Math.floor(rng()*tones.length)])
  })
  // Forest beyond the roadside rows, including the upper approach to the park.
  for(let i=0;i<36000;i++){
    const x=1030+rng()*3240,z=-2450-rng()*7490
    const y=ground(x,z)
    if(y<32||Math.hypot(x-1949,z+8990)<65||Math.abs(x-2100)<460&&Math.abs(z+6985)<269||locate(x,z,19))continue
    tree(x,y-3,z,11+rng()*20,rng()*3)
  }
  const architecture=new T.MeshLambertMaterial({map:buildingAtlas(),vertexColors:true})
  const stone=new T.MeshLambertMaterial()
  const leaves=new T.MeshBasicMaterial({map:canopy(),alphaTest:.42,side:T.DoubleSide})
  const shapes={slab:new T.PlaneGeometry().rotateX(-Math.PI/2),crown:foliage()}
  const m=new T.Object3D(),tint=new T.Color()
  let plain
  for(const {key,items} of cells.values()){
    const geo=shapes[key]??=houseShape(key)
    const material=key==='crown'?leaves:key==='slab'?stone:architecture
    const batch=new T.InstancedMesh(geo,material,items.length/8)
    for(let i=0;i<items.length;i+=8){
      m.position.fromArray(items,i)
      m.scale.fromArray(items,i+3)
      m.rotation.y=items[i+6]
      m.updateMatrix()
      batch.setMatrixAt(i/8,m.matrix)
      batch.setColorAt(i/8,tint.setHex(items[i+7]))
    }
    if(key==='concrete'){
      // The first ten triangles are the walls and roof. Parapets and
      // stairwells contribute little at long range.
      if(!plain){
        plain=geo.clone()
        plain.setDrawRange(0,30)
      }
      Object.assign(batch.userData,{plain,full:geo})
    }
    batch.computeBoundingSphere()
    batch.castShadow=key!=='slab'
    batch.receiveShadow=key!=='crown'
    batch.userData.distance=key==='crown'?1130:2010
    batch.userData.streetRange=key==='crown'?340:215
    root.add(batch)
  }
}
