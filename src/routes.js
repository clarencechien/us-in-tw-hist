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

// Store the nearest road position rather than teleporting into buildings.
export const samples=routes.map((route,i)=>Array.from({length:Math.ceil(route.length/3)+1},(_,n)=>{
  const distance=Math.min(route.length,3*n)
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
  if(index!==0)return offset
  // Same camera corridor through time. The pre-MAAG stages are an unoccupied viewpoint.
  const narrow=MathUtils.smoothstep(distance,380,deckStart)
  const laneCenter=MathUtils.lerp(6,bridge.road/4,narrow)
  const clearance=MathUtils.lerp(2.3,bridge.road/4-1.12,narrow)
  return laneCenter*(phase===0?-1:1)+offset*clearance/2.3
}
