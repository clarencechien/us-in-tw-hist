import {avenues,grade} from './region.js'
import {CatmullRomCurve3,Vector3, MathUtils} from 'three'

function road(nodes) {
  const path = new CatmullRomCurve3(nodes.map(([x,z,y=0])=>new Vector3(x,y,z)))
  path.arcLengthDivisions=1600
  return path
}

// A shared elevation profile keeps the deck and the tyre contact points together.
export const deck = road([
  [0,24,0],[0,14,.15],[6,3,1.6],[17,-16,5.1],[27,-33,6.9],
  [46,-82,6.9],[65,-131,6.9],[84,-180,6.9],[89,-198,4.7],
  [89,-211,2.4],[86,-226,.37],[79,-233,0]
])
export const deckLength=deck.getLength()
// Second Meiji Bridge, before widening. The splines also include the land approaches.
export const bridge={length:120,road:10,walk:3.5,center:142}
export const deckStart=434
const approach=road([[0,458],[0,260],[0,58],[0,24]])
const hillRoad=road([[79,-233],[69,-243],[50,-251],[4,-261],[-62,-266],[-120,-270]])
const cross=road([[-373,256],[0,256],[395,256]])
const park=road([[-302,62],[-213,53],[-100,51],[0,50],[180,37],[259,32]])
export const routes=[
  {name:'中山北路',early:'敕使街道',paths:[approach,deck,hillRoad]},
  {name:'營區商店街',paths:[cross]},
  {name:'圓山公園',paths:[park]},
  ...avenues.map(([name,width,points,kind])=>({
    name,width,kind,paths:[road(points.map(([x,z])=>[x,z,kind==='hill'||(kind==='homes'&&x>1600)?grade(x,z):0]))]
  })),
]
for(const route of routes)route.length=route.paths.reduce((sum,p)=>sum+p.getLength(),0)

export function pose(index,distance,shift=0){
  const route=routes[index]
  let remaining=MathUtils.clamp(distance,0,route.length)
  for(const path of route.paths){
    const length=path.getLength()
    if(remaining>length+.0001){remaining-=length;continue}
    const t=Math.min(1,remaining/length)
    const position=path.getPointAt(t),dir=path.getTangentAt(t)
    const yaw=Math.atan2(-dir.x,-dir.z)
    position.x+=Math.cos(yaw)*shift
    position.z-=Math.sin(yaw)*shift
    return {position,yaw,slope:Math.asin(dir.y)}
  }
}

export function routeLabel(i,phase){
  let name=routes[i].name
  if(phase<2){
    if(routes[i].kind==='alley')return '三張犁小徑'
    if(i===0)return routes[0].early
    if(i===1)return '東西向小徑'
    name=name.replace('陽明山','草山').replace('臺大','臺北帝大')
  }
  if(phase<4)name=name.replace(/美軍宿舍|眷舍街廓|宿舍巷/,'小徑')
  return name
}

// Store the nearest road position rather than teleporting into buildings.
export const samples=routes.map((route,i)=>Array.from({length:Math.ceil(route.length/(i<3?3:7))+1},(_,n)=>{
  const distance=Math.min(route.length,(i<3?3:7)*n)
  return {distance,...pose(i,distance)}
}))
export function nearest(point,phase){
  let best=Infinity,result
  samples.forEach((points,i)=>{
    if(i===1 && phase<2 && point.road)return
    for(const {position,distance} of points){
      const score=(position.x-point.x)**2+(position.z-point.z)**2
      if(score<best){best=score; result={index:i,distance}}
    }
  })
  return result
}

export function lane(index,distance,offset,phase){
  if(index!==0)return routes[index].width?routes[index].width*.205*(phase===0?-1:1)+offset*.38:offset
  // Same camera corridor through time. The pre-MAAG stages are an unoccupied viewpoint.
  const narrow=MathUtils.smoothstep(distance,380,deckStart)
  const laneCenter=MathUtils.lerp(6,bridge.road/4,narrow)
  const clearance=MathUtils.lerp(2.3,bridge.road/4-1.12,narrow)
  return laneCenter*(phase===0?-1:1)+offset*clearance/2.3
}

// Spatial index for steering, surface elevation, and clearing the right-of-way.
// A pose is a point on a road reference line. Manual driving retains independent
// x/z and heading; only tyres at the edge are constrained to the carriageway.
const grid=new Map()
const key=(x,z)=>Math.floor(x/80)+10000*Math.floor(z/80)
export function halfWidth(i,d){
  if(i===0)return 15-10*MathUtils.smoothstep(d,380,deckStart)
  return (routes[i].width||10)/2
}
samples.forEach((points,index)=>{
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const x=a.position.x,z=a.position.z
    const dx=b.position.x-x,dz=b.position.z-z
    const length=Math.hypot(dx,dz)
    if(length<.001)continue
    const seg={index,a,b,x,z,dx,dz,length,yaw:Math.atan2(-dx,-dz)}
    const k=key(x,z)
    if(!grid.has(k))grid.set(k,[])
    grid.get(k).push(seg)
  }
})
export function locate(x,z,radius=35,prefer=-1){
  const k=key(x,z),r=Math.ceil((radius+8)/80)
  let best=radius*radius,hit=null,t=0,u=0,v=0
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    const cell=grid.get(k+i+10000*j)
    if(!cell)continue
    for(const s of cell){
      const f=MathUtils.clamp(((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.length*s.length),0,1)
      const a=x-s.x-s.dx*f,b=z-s.z-s.dz*f
      let score=a*a+b*b
      // At a junction the nearest centreline may be a narrower crossing.
      // Keep the current road while the entire car fits on it, and otherwise
      // prefer any drivable strip before clamping to an outer edge.
      if(prefer>=0 && score<radius*radius){
        const allowance=halfWidth(s.index,s.a.distance+(s.b.distance-s.a.distance)*f)-1.06
        if(score<=allowance*allowance)score-=radius*radius*(s.index===prefer?2:1)
      }
      if(score<best){best=score;hit=s;t=f;u=a;v=b}
    }
  }
  if(!hit)return null
  const {index,a,b,yaw,dx,dz,length}=hit,distance=a.distance+(b.distance-a.distance)*t
  return {index,distance,yaw,x:x-u,z:z-v,y:a.position.y+(b.position.y-a.position.y)*t,
    gap:Math.hypot(u,v),side:(v*dx-u*dz)/length,half:halfWidth(index,distance)}
}
// Search the union of driveable strips rather than locking the car to a path.
export function driveStep(car,steer,travel){
  const angle=car.heading-steer*travel*.125
  const x=car.x-Math.sin(angle)*travel,z=car.z-Math.cos(angle)*travel
  const p=locate(x,z,27,car.index)
  if(!p)return {...car,blocked:true}
  const edge=p.half-1.06
  const ratio=Math.min(1,edge/Math.max(.001,p.gap))
  let nx=p.x+(x-p.x)*ratio,nz=p.z+(z-p.z)*ratio
  if(p.index===0 && p.distance<409 && Math.abs(nx)<2.85 &&
    ![50,256,372].some(at=>Math.abs(nz-at)<8))nx=Math.sign(car.x||1)*2.85
  const moved=Math.hypot(nx-car.x,nz-car.z)
  return {x:nx,z:nz,heading:angle,index:p.index,distance:p.distance,
    blocked:Math.abs(travel)>.01&&moved<Math.abs(travel)*.12}
}
export function roadY(x,z){
  const road=locate(x,z,25)
  return road?road.y+(road.index<3?.04:.16):0
}
