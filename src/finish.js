import * as T from 'three'
import {random} from './terrain.js'

// One small paint texture for the jeep. Project it in vehicle space so that
// wear stays fixed to the sheet metal regardless of camera direction.
export function patina(car){
  const rng=random(751),canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')
  c.fillStyle='#eeece8';c.fillRect(0,0,512,512)
  for(let j=0;j<160;j++){
    const x=rng()*512,y=rng()*512,r=rng()*63+1
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,j%2?'#80684124':'#fffff340')
    g.addColorStop(1,'#ecebe800')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let i=0;i<25000;i++){
    c.fillStyle=i%2?'#5e534339':'#fffeeb70'
    c.fillRect(rng()*512,rng()*512,rng()*2+.5,rng()*2+.4)
  }
  for(let i=0;i<260;i++){
    c.fillStyle='#58453385';c.fillRect(rng()*512,rng()*512,rng()*4,rng()*2)
  }
  const paint=new T.CanvasTexture(canvas)
  paint.colorSpace=T.SRGBColorSpace
  paint.wrapS=paint.wrapT=T.RepeatWrapping
  const p=new T.Vector3()
  car.updateMatrixWorld(true)
  car.traverse(o=>{
    if(!o.isMesh)return
    o.receiveShadow=true
    if(!['505435','606540','eee9cf'].includes(o.material.name))return
    const vertex=o.geometry.attributes.position,uv=[]
    for(let i=0;i<vertex.count;i++){
      p.fromBufferAttribute(vertex,i).applyMatrix4(o.matrixWorld)
      uv.push(p.x*.77+p.y*.46,p.z*.77+p.y*.42)
    }
    o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    o.material.map=paint
    o.material.roughness=.52
  })

  // A faint static sky/road glint avoids a second render pass for the mirror.
  const mirror=document.createElement('canvas')
  mirror.width=mirror.height=128
  const ctx=mirror.getContext('2d')
  const g=ctx.createLinearGradient(0,0,0,128)
  for(const [at,color] of [[0,'#92abb2'],[.42,'#faf5df'],[.56,'#c7c3a1'],[.59,'#8b8a76'],[1,'#67665d']])g.addColorStop(at,color)
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  for(let j=0;j<35;j++){
    const x=rng()*112
    ctx.fillStyle=j%2?'#526048aa':'#33442c9a'
    ctx.beginPath();ctx.arc(x,68-(115-x)*rng()*.34,1+(115-x)*.18,0,7);ctx.fill()
  }
  ctx.fillStyle='#ebe1c8'
  ctx.beginPath();ctx.moveTo(115,74);ctx.lineTo(10,108);ctx.lineTo(19,111);ctx.fill()
  const map=new T.CanvasTexture(mirror)
  map.colorSpace=T.SRGBColorSpace
  const glass=new T.MeshBasicMaterial({map})
  for(const side of [-1,1]){
    const disc=new T.Mesh(new T.CircleGeometry(.076,24),glass)
    disc.position.set(side,1.58,-.413)
    car.add(disc)
  }
}
