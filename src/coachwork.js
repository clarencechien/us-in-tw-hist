import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function batchJeep(car,paint){
  const p=new T.Vector3()
  car.updateMatrixWorld(true)
  const finish=new T.MeshStandardMaterial({vertexColors:true,map:paint,roughness:.55})
  // The glTF has one primitive per paint colour. Bake colours into vertices,
  // then draw each rigid assembly once. Preserve the original wheel pivots.
  for(const part of car.children){
    const pieces=part.children.map(o=>{
      const geo=o.geometry
      const {position}=geo.attributes,uv=[],rgb=[]
      const paintable=['505435','606540','eee9cf','52563b','7c7750'].includes(o.material.name)
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
        if(paintable)uv.push(p.x*.77+p.y*.46,p.z*.77+p.y*.42)
        else uv.push(.5,.5)
        // Ambient occlusion below the sill and in the footwell.
        const ao=.61+.39*T.MathUtils.smoothstep(p.y,.49,1.18)
        const {r,g,b}=o.material.color
        rgb.push(r*ao,g*ao,b*ao)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      return geo
    })
    const mesh=new T.Mesh(mergeGeometries(pieces),finish)
    mesh.receiveShadow=true
    part.clear()
    part.add(mesh)
  }
}

// Measured in pixels on the original three-view sheet. Local -Z is forward.
// Each station specifies longitudinal position, sill, belt, roof, half-width.
// The raised sill over each axle leaves real open arches around the tyres.
const sections=[
  [125,373,221,214,.75],[147,380,212,204,.846],[197,384,204,192,.88],
  [220,311,202,189,.88],[261,274,200,185,.88],[332,259,195,179,.88],
  [403,274,190,174,.88],[443,310,186,171,.88],[474,403,182,167,.88],
  [508,407,176,154,.88],[616,408,174,29,.88],[649,409,174,16,.88],
  [842,408,174,10,.88],[1048,406,174,15,.88],[1060,311,174,17,.88],
  [1104,278,174,31,.88],[1170,269,174,114,.88],[1211,272,175,159,.88],
  [1245,286,181,170,.88],[1279,320,187,173,.88],[1299,386,190,175,.88],
  [1380,378,197,186,.86],[1417,361,211,206,.76]
]
export function saloonGeometry(){
  const pos=[],uv=[],index=[]
  function vertex(x,y,z,u,v){
    pos.push(x,(494-y)/310,(z-770)/310)
    uv.push(u/1536,1-v/1024)
    return pos.length/3-1
  }
  function join(i,stride){index.push(i-stride-1,i-stride,i,i-stride-1,i,i-1)}
  // Separate UV islands for the flanks and the top. Use the front/rear
  // projection on the sloping glass, and clean paint samples on the roof.
  for(const side of [-1,1]){
    sections.forEach(([z,b,m,t,w],i)=>{
      const upper=Math.min(1,(m-t)/140)
      const row=[[b,w-.034],[m,w],[t+(m-t)*.08,w-.023-.1*upper],[t,w-.045-.108*upper]]
      row.forEach(([y,x],j)=>{
        const n=vertex(side*x,y,z,z,y)
        if(i&&j)join(n,4)
      })
    })
  }
  for(let i=1;i<sections.length;i++){
    const front=i===10, rear=i>=15&&i<=17
    for(const n of [i-1,i]){
      const [z,,m,t,w]=sections[n]
      for(const f of [-1,-.87,0,.87,1]){
        const x=f*(w-.045-.108*Math.min(1,(m-t)/140))
        const y=t-(1-Math.abs(f)**4)*8
        const u=front?405-x*305:rear?1125+x*305:795+x*270
        const v=front||rear?Math.min(666,511+t):247+(z-125)*.076
        const a=vertex(x,y,z,u,v)
        if(n===i&&f!==-1)join(a,5)
      }
    }
  }
  for(const end of [-1,1]){
    const front=end<0,mid=front?405:1125
    const rows=[[380,.73,910,2.04],[360,.82,884,2.13],[320,.845,857,2.14],[296,.83,838,2.08],
      [230,.83,753,2.082],[203,.77,704,2.06],[183,.66,684,2.016]]
    rows.forEach(([y,w,v,d],i)=>{
      for(const f of [-1,-.86,0,.86,1]){
        const a=vertex(f*w,y+20*Math.abs(f)**5,770+end*(d+.045*(1-f*f))*310,mid+f*(front?-1:1)*267,v)
        if(i&&f!==-1)join(a,5)
      }
    })
    // Hubcaps and tyre sidewalls sampled from the side view. Inset the
    // tread a little so the wing overlaps it at oblique angles.
    for(const z of [332,1170]){
      const centre=vertex(.862*end,384,z,z,384)
      for(let j=0;j<=16;j++){
        const a=j*Math.PI/8,x=Math.cos(a)*110,y=Math.sin(a)*110
        const k=vertex(.851*end,384+y,z+x,z+x*.975,384+y*.975)
        if(j)index.push(centre,k-1,k)
      }
      for(let j=0;j<=16;j++){
        const a=j*Math.PI/8,x=Math.cos(a)*110,y=Math.sin(a)*110
        for(const d of [.851,.61]){
          const k=vertex(d*end,384+y,z+x,326+(d-.61)*70,279+j%2*12)
          if(j&&d===.61)join(k,2)
        }
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

// A second, very coarse silhouette for aerial shots and distant parking lots.
// Its UVs still point at the same three photos on the sheet.
export function distantSaloon(){
  const xyz=[],uv=[],indices=[]
  const profile=[[128,205,.8],[501,157,.86],[633,25,.71],[1095,25,.71],[1211,158,.86],[1415,206,.8]]
  function point(x,y,z,u,v){
    xyz.push(x,(494-y)/310,(z-770)/310)
    uv.push(u/1536,1-v/1024)
  }
  function quad(a,b,c,d){
    const i=xyz.length/3
    for(const p of [a,b,c,d])point(...p)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(let i=1;i<profile.length;i++){
    const [a,y,l]=profile[i-1],[b,t,r]=profile[i]
    for(const s of [-1,1]){
      quad([s*l,y,a,a,y],[s*r,t,b,b,t],[s*.84,396,b,b,396],[s*.84,396,a,a,396])
    }
    const glass=i===2||i===4
    const center=i===2?405:1125
    const top=(x,h,z)=>[x,h,z,glass?center+x*290:792+x*214,glass?513+h:244+z*.075]
    quad(top(l,y,a),top(r,t,b),top(-r,t,b),top(-l,y,a))
  }
  for(const [z,t,w] of [profile[0],profile.at(-1)]){
    const mid=z<770?405:1125
    quad([-w,t,z,mid-253,694],[w,t,z,mid+253,694],[.84,396,z,mid+253,910],[-.84,396,z,mid-253,910])
  }
  for(const side of [-1,1])for(const center of [332,1170]){
    const i=xyz.length/3
    for(let j=0;j<8;j++){
      const u=110*Math.cos(j*Math.PI/4),v=110*Math.sin(j*Math.PI/4)
      point(.866*side,384+v,center+u,center+u,384+v)
      if(j>=2)indices.push(i,i+j-1,i+j)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}
