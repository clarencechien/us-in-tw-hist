import * as T from 'three'
import atlas from './assets/saloon.webp?url&inline'
import {pose} from './routes.js'

import {saloonGeometry} from './coachwork.js'
export {saloonGeometry}

let sheet
export function saloonMaterial(refresh){
  if(!sheet){
    sheet=new T.TextureLoader().load(atlas,()=>refresh?.())
    sheet.colorSpace=T.SRGBColorSpace
    sheet.anisotropy=4
  }
  // Only tint the warm ivory paint. Keep reflections, glass and lamps intact.
  const mat=new T.MeshLambertMaterial({map:sheet,side:T.DoubleSide})
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #ifdef USE_COLOR
        float enamel=smoothstep(.17,.46,diffuseColor.g)*smoothstep(.0,.082,diffuseColor.r-diffuseColor.b);
        diffuseColor.rgb*=mix(vec3(1.),vColor,enamel);
      #endif
    `)
  }
  return mat
}

export function contactShade(){
  const tile=document.createElement('canvas')
  tile.width=64;tile.height=128
  const ctx=tile.getContext('2d')
  ctx.filter='blur(5px)'
  ctx.fillStyle='#160f0b'
  ctx.fillRect(6,8,52,112)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(tile),transparent:true,opacity:.93,depthWrite:false})
}

// A few passing cars on the opposite side of the Dadaocheng road.
// Position comes from film time, so cuts, pauses and scrubbing are repeatable.
export function passingCars(scene,refresh){
  const convoy=[
    [2141,8.6,0x994c3d],[1940,9,0xf4efce],[1564,8,0x884438],
    [1170,9,0xb9d1c7],[962,8,0x544941],[528,8.5,0xf1efe9],
    [255,7.7,0x427478],[57,7.6,0xddd5c7]
  ]
  const fleet=new T.InstancedMesh(saloonGeometry(),saloonMaterial(refresh),convoy.length)
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(2.57,5.6).rotateX(-Math.PI/2),contactShade(),convoy.length)
  scene.add(fleet,shadow)
  fleet.visible=shadow.visible=false
  fleet.frustumCulled=shadow.frustumCulled=false
  fleet.receiveShadow=true
  const tmp=new T.Object3D(),color=new T.Color()
  return time=>{
    let n=0
    if(time!==null&&time<137)for(const [start,speed,tone] of convoy){
      const at=start+speed*time
      if(Math.abs(at-2230+time*15)>340)continue
      const {position,yaw}=pose(7,at,3.12)
      tmp.position.copy(position)
      tmp.position.y+=.15
      tmp.rotation.y=yaw
      tmp.updateMatrix()
      fleet.setMatrixAt(n,tmp.matrix)
      shadow.setMatrixAt(n,tmp.matrix)
      fleet.setColorAt(n++,color.setHex(tone))
    }
    fleet.visible=shadow.visible=n>0
    if(n){
      fleet.count=shadow.count=n
      fleet.instanceMatrix.needsUpdate=shadow.instanceMatrix.needsUpdate=true
      fleet.instanceColor.needsUpdate=true
    }
  }
}

// Swap the geometry of a whole spatial batch, without reallocating matrices
// or duplicating materials. Keep culling bounds from the full-size geometry.
export function chooseSaloon(batch,eye){
  const {close,far}=batch.userData
  if(!far)return
  const s=batch.boundingSphere
  batch.geometry=s.center.distanceToSquared(eye)<(s.radius+73)**2?close:far
}
