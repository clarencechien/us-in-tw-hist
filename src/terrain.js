import {height as basin} from "./region.js"
import {locate} from "./routes.js"
import * as T from 'three'

export function random(seed) {
  return () => ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const clamp = x=>Math.min(1,Math.max(0,x))
const smooth = x=>clamp(x)**2*(3-2*clamp(x))
function hash(x,z) {
  let n = Math.imul(x,1597334677)^Math.imul(z,3812015801)
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  return ((n^(n>>>16))>>>0)/4294967296
}
function noise(x,z) {
  const u=Math.floor(x),v=Math.floor(z),a=smooth(x-u),b=smooth(z-v)
  return (1-b)*((1-a)*hash(u,v)+a*hash(u+1,v))+b*((1-a)*hash(u,v+1)+a*hash(u+1,v+1))
}
export const river = x=>-114+55*Math.sin((x-30)/158)+18*Math.sin((x+35)/93)
const width = x=>46+6*Math.cos(x/138)+3*Math.sin(x/41)
export const shore = (x,z)=>Math.abs(z-river(x))-width(x)
const gauss = (x,z,a,b)=>Math.exp(-((x/a)**2+(z/b)**2))
function localGround(x,z) {
  const range=Math.hypot(x,z)
  const detail=noise(x/200,z/200)*0.34+noise(x/75,z/75)*0.14+noise(x/29,z/29)*0.055+noise(x/10,z/10)*0.025
  const hills=gauss(x-420,z+836,560,330)*204+gauss(x+47,z+578,333,218)*86+gauss(x-1010,z+700,462,296)*190
  const backdrop=0
  const height=(hills+backdrop)*(0.64+detail+0.28*noise(x/335,z/289))
  const plateau=gauss(x+10,z+370,218,135)*34
  const knoll=gauss(x+432,z+13,130,103)*38
  const natural=Math.max(plateau,knoll,height)*smooth((shore(x,z)-8)/110)
  const level=smooth((140-Math.abs(x+18))/45)*smooth((87-Math.abs(z+352))/41)
  const approach=smooth((54-Math.abs(x-87))/37)*smooth((68-Math.abs(z+196))/38)
  const entrance=smooth((60-Math.abs(z+257))/39)*smooth((207-Math.abs(x+30))/66)
  const park=smooth((35-Math.abs(z-50+x*.049))/20)*smooth((390-Math.abs(x))/56)
  const avenue=smooth((65-Math.abs(x))/32)*smooth((z+66)/66)
  const shops=smooth((43-Math.abs(z-256))/23)*smooth((441-Math.abs(x))/34)
  return (natural*(1-level)+42*level)*(1-approach)*(1-entrance)*(1-park)*(1-avenue)*(1-shops)
}
export function ground(x,z){
  const r=Math.max(Math.abs(x),Math.abs(z))
  const mix=smooth((r-820)/460)
  const h=(mix<1?(1-mix)*localGround(x,z):0)+(mix?mix*basin(x,z):0)
  if(r<182 && z>-216)return h
  const path=locate(x,z,90)
  if(!path||path.index<3)return h
  const flat=path.half+(path.y>0?26:17)
  return path.y+(h-path.y)*smooth((path.gap-flat)/(90-flat))
}
export const bridgePath=[[0,55],[0,22],[7,2],[27,-33],[46,-83],[65,-132],[84,-181],[90,-202],[87,-218],[77,-235],[51,-251],[4,-261],[-119,-270],[-215,-279],[-298,-306],[-380,-385],[-460,-630],[-630,-1110]]
export function surface() {
  const rng=random(745)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=4096
  const ctx=canvas.getContext('2d')
  ctx.scale(1.6,1.6)
  ctx.translate(1280,1280)
  const rect=(x,z,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,z,w,h)}
  function stroke(path,color,size,dash=[]) {
    ctx.lineCap='round'
    ctx.lineJoin='round'
    ctx.beginPath()
    for(const [x,z] of path) ctx.lineTo(x,z)
    ctx.lineWidth=size
    ctx.setLineDash(dash)
    ctx.strokeStyle=color
    ctx.stroke()
    ctx.setLineDash([])
  }
  function road(path,w=7) {
    stroke(path,'#c4ba99',w+3)
    stroke(path,'#978f7b',w+0.9)
    stroke(path,'#a6a399',w)
  }
  rect(-1280,-1280,2560,2560,'#939e64')
  const palette=['#b3ac73','#a8ad69','#9aab6b','#87965b','#b4b37e','#afab73','#99a366','#b1ac64','#bcb484']
  for(let z=-1280;z<1280;z+=32){
    for(let x=-1280;x<1280;){
      const len=21+Math.floor(rng()*86)
      rect(x,z,len-1,31,palette[Math.floor(rng()*palette.length)])
      x+=len
    }
  }
  // Vegetated ridges, meadows and gravel along the bends.
  for(let j=0;j<40000;j++){
    const x=rng()*2560-1280,z=rng()*2560-1280
    if(ground(x,z)>3 || shore(x,z)<28 || (z<52 && z>river(x))){
      ctx.fillStyle=rng()<0.5?'#808f52aa':'#798b5a99'
      ctx.beginPath();ctx.arc(x,z,8+22*rng(),0,7);ctx.fill()
    }
  }
  for(let x=-1280;x<1280;x+=.625) {
    const mid=river(x),w=width(x)+noise(x/7,50)*2
    rect(x,mid-w-5,1.25,w*2+10,'#b9af87')
    rect(x,mid-w-2,1.25,w*2+4,'#daceaa')
    rect(x,mid-w,1.25,w*2,'#748f84')
    rect(x,mid-w+3,1.25,w*2-7,'#468086')
    rect(x,mid-w+8,1.25,w*2-16,'#397986')
  }
  for(let i=0;i<26000;i++){
    const x=rng()*2500-1250, z=river(x)+(rng()-0.5)*82
    rect(x,z,1+rng()*10,.2+rng()*.7,rng()<.5?'#f3efcb34':'#26464519')
  }
  for(let i=-10;i<=10;i++) {
    road([[i*118,490],[i*118,1290]],9)
    if(Math.abs(i)>=4)road([[i*118,river(i*118)+94],[i*118,520]],8)
    if(i<=-4)road([[i*118,river(i*118)-84],[i*118,-1180]],6)
  }
  for(let i=0;i<8;i++){
    road([[-1280,485+i*104],[1280,485+i*104]],10)
    road([[-1280,-343-i*110],[-410,-343-i*110]],6)
    if(i<4) for(const d of [-1,1])road([[d*460,78+i*104],[d*1280,78+i*104]],8)
  }
  road([[-1300,70],[-480,70],[-334,65],[-213,53],[0,50],[296,29],[460,77]],10)
  road([[62,-244],[198,-200],[337,-185],[527,-227],[714,-280],[950,-230]],9)
  const avenue=[[0,1280],[0,28]]
  stroke(avenue,'#a6a572',55)
  stroke(avenue,'#d6cfb8',43)
  stroke(avenue,'#89877a',34)
  stroke(avenue,'#797970',30)
  for(const x of [-8,8])stroke([[x,1280],[x,490]],'#d9cfaa',.48,[6,6])
  stroke(avenue,'#c6b994',3.5)
  stroke(avenue,'#878e53',2)
  road(bridgePath,16)
  stroke(bridgePath,'#e9debf',.65,[6,5])
  function finish() {
    const tex=new T.CanvasTexture(canvas)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    return tex
  }
  return {rect,road,stroke,finish}
}

export function terrain(map) {
  const geometry=new T.PlaneGeometry(2560,2560,268,268).rotateX(-Math.PI/2)
  const {position,uv}=geometry.attributes
  const colors=[],c=new T.Color()
  for(let i=0;i<position.count;i++) {
    // Denser grid within the inner kilometre.
    const scale=v=>v
    const x=scale(position.getX(i)),z=scale(position.getZ(i)),y=ground(x,z)
    position.setXYZ(i,x,y,z)
    uv.setXY(i,.5+x/2560,.5-z/2560)
    const m=smooth((y-1)/43)
    const lit=noise(x/27,z/27)*.31+noise(x/87,z/87)*.27
    c.setRGB(1-m*(.89-lit*.5),1-m*(.76-lit*.79),1-m*(.56-lit*.89))
    colors.push(c.r,c.g,c.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const m=new T.Mesh(geometry,new T.MeshLambertMaterial({map,vertexColors:true}))
  // Keep the ridgeline legible when the road fog is dense. The river plain
  // and the aerial view retain their ordinary distance fog.
  m.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying float ridge;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nridge=smoothstep(45.,148.,position.y);')
    shader.fragmentShader='varying float ridge;\n'+shader.fragmentShader.replace(
      '#include <fog_fragment>',T.ShaderChunk.fog_fragment.replace('fogColor, fogFactor',
        'fogColor, fogFactor*(1.-.24*ridge*smoothstep(.0009,.0026,fogDensity))'))
  }
  m.receiveShadow=true
  // Draw separate patches at street level, sharing the same vertex data
  // and normals along all edges. The distant mesh samples the same grid.
  const root=new T.Group(),stride=269,step=34
  for(let z=0;z<268;z+=step)for(let x=0;x<268;x+=step){
    const tile=new T.BufferGeometry(),indices=[]
    for(const [key,attribute] of Object.entries(geometry.attributes))tile.setAttribute(key,attribute)
    const bounds=new T.Box3(),p=new T.Vector3()
    const endX=Math.min(x+step,268),endZ=Math.min(z+step,268)
    for(let j=z;j<=endZ;j++)for(let i=x;i<=endX;i++){
      const k=j*stride+i
      bounds.expandByPoint(p.fromBufferAttribute(position,k))
      if(j<endZ&&i<endX)indices.push(k,k+stride,k+1,k+stride,k+stride+1,k+1)
    }
    tile.setIndex(indices)
    tile.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
    const patch=new T.Mesh(tile,m.material)
    patch.receiveShadow=true
    root.add(patch)
  }
  const far=[]
  for(let z=0;z<268;z+=2)for(let x=0;x<268;x+=2){
    const k=z*stride+x
    far.push(k,k+stride*2,k+2,k+stride*2,k+stride*2+2,k+2)
  }
  geometry.setIndex(far)
  root.add(m)
  root.userData.farTerrain=m
  return root
}
