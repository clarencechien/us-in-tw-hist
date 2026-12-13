import {steeringRig} from './steering.js'
import grip from './assets/grip.webp?url&inline'
import {batchJeep} from './coachwork.js'
import profile from './assets/chauffeur.webp?url&inline'
import * as T from 'three'
import {random} from './terrain.js'

// One small paint texture for the jeep. Project it in vehicle space so that
// wear stays fixed to the sheet metal regardless of camera direction.
export function patina(car,render){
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
  batchJeep(car,paint)
  const companion=car.getObjectByName('head').clone()
  companion.name='passengerHead'
  companion.position.set(.79,-.012,-.005)
  car.getObjectByName('officer').add(companion)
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
  instruments(car)
  // From the passenger's fixed eye point we see only the right profile.
  // Anchor it at the collar, keeping the physical arms and steering wheel.
  const print=new T.TextureLoader().load(profile,render)
  print.colorSpace=T.SRGBColorSpace
  // Fit the shirt and collar around the seat-side shoulder. Keep the neck
  // attached as the sleeve flexes in front of it.
  const bust=new T.PlaneGeometry(.344,.374,36,36)
  const points=bust.attributes.position,shade=[]
  for(let i=0;i<points.count;i++){
    const y=points.getY(i),x=points.getX(i)
    // The bottom edge sits inside the uniform. Bring the collar forward
    // over the neck, then tuck both corners under the shoulder yoke.
    const collar=1-T.MathUtils.smoothstep(y,-.152,-.07)
    const tuck=1-T.MathUtils.smoothstep(y,-.171,-.116)
    const edge=T.MathUtils.smoothstep(Math.abs(x),.068,.158)
    points.setX(i,x*(1-.48*T.MathUtils.smoothstep(-y,.078,.155)))
    points.setZ(i,.017*collar-.018*edge-.081*tuck-.016*(x/.17)**2)
    const light=1-.26*collar-.46*tuck
    shade.push(light,light,light)
  }
  bust.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  const face=new T.Mesh(bust,new T.MeshBasicMaterial({map:print,alphaTest:.46,vertexColors:true}))
  bust.translate(0,.142,0)
  face.rotation.y=Math.PI/2
  face.position.set(-.303,1.396,.415)
  face.visible=false
  car.add(face)
  const skin=new T.TextureLoader().load(grip,render)
  skin.colorSpace=T.SRGBColorSpace
  const steer=steeringRig(car,skin)
  return {face,turn(angle,visible){
    steer(angle,visible)
    // Look into the bend around the base of the neck. Ignore small
    // steering corrections on straight roads.
    const lean=Math.sign(angle)*T.MathUtils.smoothstep(Math.abs(angle),.105,.74)
    face.rotation.set(-.022*lean,Math.PI/2+.16*lean,-.032*Math.abs(lean),'YXZ')
  }}
}

function instruments(car){
  const panel=document.createElement('canvas')
  panel.width=1024;panel.height=256
  const c=panel.getContext('2d')
  const map=new T.CanvasTexture(panel)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshBasicMaterial({map})
  const inst=new T.InstancedMesh(new T.CircleGeometry(1,32),mat,4)
  // Bake the needles, numbers, faded ink and reflected sky on the gauge glass.
  const dial=new T.Object3D()
  for(const [i,label] of ['FUEL','MPH','OIL','TEMP'].entries()){
    c.save()
    c.translate(128+256*i,128)
    const g=c.createLinearGradient(0,-128,0,118)
    g.addColorStop(0,'#516660');g.addColorStop(.48,'#283233')
    g.addColorStop(.49,'#191e1e');g.addColorStop(1,'#30352e')
    c.fillStyle=g;c.fillRect(-128,-128,256,256)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#e2dabd'
    for(let j=0;j<=40;j++){
      const a=(j/40-.5)*4.32
      c.save();c.rotate(a);c.fillRect(-2,-114,4,j%5===0?20:10);c.restore()
      if(j%5===0){
        c.font='bold 19px sans-serif'
        c.fillText(i===0?(['E','','','','½','','','','F'][j/5]):String(j*[0,2,2,4][i]+(i===3?60:0)),76*Math.sin(a),-76*Math.cos(a))
      }
    }
    c.font='bold 21px sans-serif';c.fillText(label,0,58)
    c.rotate([.79,-.95,.22,.09][i])
    c.fillStyle='#d39b60';c.fillRect(-3,-101,6,122)
    c.beginPath();c.arc(0,0,10,0,7);c.fill();c.restore()
    const radius=i===1?.06:.043
    dial.scale.setScalar(radius)
    dial.position.set(i*.117-.137,1.106,-.15)
    dial.updateMatrix()
    inst.setMatrixAt(i,dial.matrix)
  }
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vMapUv.x=(vMapUv.x+float(gl_InstanceID))*.25;
    `)
  }
  car.add(inst)
}
