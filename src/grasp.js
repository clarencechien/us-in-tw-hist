import * as T from 'three'

// Wheel coordinates in millimetres. X points outwards, Y follows the
// rim and Z faces the driver. Bend the grasp around both radii of the
// wheel, including the falloff near the little finger.
const R=193,step=10
const sizes=[.81,.964,1,.94]
const centres=[-31,-12,8.8,30.5]
const radii=[8.8,9.7,10.15,10.1]
const arc=[
  // Angle around the tube, thickness, longitudinal shift, skin tone.
  [.90,1.15,0,.92],[1.17,1.12,.12,1.01],[1.45,1.06,.28,.99],
  [1.67,.99,.42,.88],[1.89,1,.51,.89],[2.05,1.035,.65,1.04],
  [2.23,.99,.75,.97],[2.45,.93,.8,.82],[2.64,.92,.9,.82],
  [2.81,.96,1,.99],[3.04,.94,1.1,1],[3.28,.89,1.2,.91],
  [3.51,.87,1.35,.85],[3.72,.84,1.46,.91],[3.91,.75,1.48,.94],
  [4.07,.57,1.5,.97],[4.17,.32,1.5,.95],[4.2,.08,1.5,.84]
]

export function wrapRim(out,side,x,y,z){
  const angle=y/R
  return out.set(side*((R+x)*Math.cos(angle)-R)*.001,(R+x)*Math.sin(angle)*.001,z*.001)
}

// Share vertices with both sides of the palm. The boundaries between
// adjacent finger roots use opposite sides of the same web edge.
export function addDigits(geo,side){
  const pos=geo.attributes.position
  const root=pos.count-32
  const coords=Array.from(pos.array),uv=Array.from(geo.attributes.uv.array)
  const colors=Array.from(geo.attributes.color.array)
  const indices=Array.from(geo.index.array)
  const point=new T.Vector3(),base=[],flex=[]
  function triangle(a,b,c){
    if(a!==b&&b!==c&&c!==a)indices.push(a,b,c)
  }
  for(let i=0;i<4;i++){
    const edge=4*i
    let prev=[]
    for(let j=0;j<step;j++){
      const k=edge+(j<=4?j:9-j)
      const outer=(j<=4)===(side===1)
      prev.push(root+(outer?24+k:24-k)%32)
    }
    for(const [theta,thickness,shift,tone] of arc){
      const ring=[],taper=T.MathUtils.smoothstep(theta,1.3,4.2)
      const lead=[-.26,-.12,.012,.105][i]
      const angle=theta+lead*(1-taper)-(1-sizes[i])*taper*3.2
      const y=centres[i]+shift*(3.2-i*.5)
      const r=radii[i]*thickness*.955
      const knuckle=1-T.MathUtils.smoothstep(theta,1,1.84)
      const rho=12+r+.12+2.3*knuckle
      const move=T.MathUtils.smoothstep(theta,1.55,3.91)
      for(let j=0;j<step;j++){
        const phi=(j-2)*2*Math.PI/step
        const s=Math.sin(phi),c=Math.cos(phi)
        // Flatten the tops of the proximal joints where skin still
        // spans the knuckles. Round off each digit towards the pads.
        const thick=rho+r*c+knuckle*(1.2-2.1*Math.max(0,c))
        const at=y+s*r*(1-.09*knuckle)
        const x=thick*Math.sin(angle),z=thick*Math.cos(angle)
        const next=angle-move*(i===0?.23:.16)
        const loose=thick+move*(i===0?2.65:1.55)
        wrapRim(point,side,x,at,z)
        const k=coords.length/3
        ring.push(k)
        coords.push(0,0,0)
        base.push(point.x,point.y,point.z)
        wrapRim(point,side,loose*Math.sin(next),at,loose*Math.cos(next))
        flex.push(point.x,point.y,point.z)
        const seam=(s<0&&i>0)||(s>0&&i<3)
        const shade=seam?.46+.54*T.MathUtils.smoothstep(Math.abs(c),.24,.95):.92
        const ao=tone*(.46+.54*T.MathUtils.smoothstep(c,-1,.25))*shade
        colors.push(ao,ao*.96,ao*.93)
        const u=454+Math.min(25,(theta-.74)*29)-at*.47
        const v=218-1.31*at+6*(1-c)
        uv.push(u/512,1-v/512)
      }
      for(let j=0;j<step;j++){
        const a=(j+1)%step
        if(side>0){
          triangle(prev[j],prev[a],ring[j]);triangle(prev[a],ring[a],ring[j])
        }else{
          triangle(prev[j],ring[j],prev[a]);triangle(prev[a],ring[j],ring[a])
        }
      }
      prev=ring
    }
    for(let j=1;j<step-1;j++){
      if(side>0)triangle(prev[0],prev[j],prev[j+1])
      else triangle(prev[0],prev[j+1],prev[j])
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.userData.fingers={start:pos.count,stride:arc.length*step}
  const p=new T.Float32BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',p)
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const rest=new Float32Array(base),relax=new Float32Array(flex)
  return {geometry,update(pose,pressure){
    for(let k=0;k<rest.length;k+=3){
      point.set(T.MathUtils.lerp(relax[k],rest[k],pressure),
        T.MathUtils.lerp(relax[k+1],rest[k+1],pressure),
        T.MathUtils.lerp(relax[k+2],rest[k+2],pressure))
      point.applyQuaternion(pose.rotation).add(pose.grip)
      p.setXYZ(pos.count+k/3,point.x,point.y,point.z)
    }
    p.needsUpdate=true
    geometry.computeVertexNormals()
  }}
}

// The thumb crosses the near face of the rim. Its pad rests on the
// inner curve while the fingertips curl around from the opposite side.
export function thumb(side){
  const path=[[4,-33,54,10],[1,-24,49,15],[-5,-9,42,18],[-10,4,33,16],
    [-13,17,27,14.7],[-13,27,22.5,13],[-13,33,21,13.3],[-13,39,20.3,12.2],
    [-13,44,19.5,11.7],[-13,50,19.4,10.7],[-13,55,19,9.6],[-13,59,18,7.6],
    [-13,61,17.5,5],[-13,62,17,.6]]
  const pts=[],indices=[],uv=[],colors=[],n=16
  for(let i=0;i<path.length;i++){
    const [cx,cy,cz,r]=path[i]
    const tone=i===7?.74:i<3?.86:1
    for(let j=0;j<n;j++){
      const t=j*2*Math.PI/n
      const nail=i>=9&&i<=11&&j>=3&&j<=7
      const x=cx+Math.cos(t)*r
      const z=cz+(nail?.94-.25*Math.cos(t)**2:Math.sin(t)*.92)*r
      pts.push(wrapRim(new T.Vector3(),side,x,cy,z))
      const u=T.MathUtils.lerp(400,437,T.MathUtils.smoothstep(cy,-32,44))
      uv.push((u+Math.cos(t)*11)/512,1-(239-cy*.65+Math.sin(t)*6)/512)
      colors.push(nail?1.21:tone*.92,nail?1.4:tone*.92,nail?1.55:tone*.92)
      if(!i)continue
      const a=i*n+j,b=i*n+(j+1)%n
      indices.push(a-n,b-n,a,b-n,b,a)
    }
  }
  const last=pts.length-n
  for(let j=1;j<n-1;j++)indices.push(last,last+j+1,last+j)
  if(side>0)indices.reverse()
  const geo=new T.BufferGeometry().setFromPoints(pts)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  return geo
}
