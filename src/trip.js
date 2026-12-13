import {MathUtils,QuadraticBezierCurve3} from 'three'
import {pose,roadY,locate} from './routes.js'

// Follow the right-hand lane north out of Dadaocheng, then east, then north
// again. The first two reference lines run opposite the direction of travel.
const outbound=2230
const turnAt=outbound-15
const cornerStart=pose(7,15,-3).position
const cornerEnd=pose(6,425,-6).position
const corner=new QuadraticBezierCurve3(cornerStart,cornerStart.clone().setX(cornerEnd.x),cornerEnd)
const boulevard=turnAt+corner.getLength()
const avenue=boulevard+425
const stop=avenue+545
const limits=[
  // time (s), distance (m), velocity (m/s). Slow down before the bend.
  [0,0,6],[9,103,14],[62,908,13],[74,1045,12],
  [142,turnAt-45,13],[147,turnAt,5],[153,boulevard,5],
  [182,avenue,14],[211,avenue+398,12],[224,stop-22,8],[230,stop,0]
]
export const liftTime=230,duration=252
export const chapters=[
  [0,'大稻埕街屋'],[62,'沿街東行'],[147,'中山北路'],[182,'圓山營區'],[211,'中山橋'],[liftTime,'圓山航拍']
]
function distanceAt(time){
  if(time>=liftTime)return stop
  const i=limits.findIndex(([at])=>at>time)
  const [start,a,u]=limits[i-1], [end,b,v]=limits[i]
  const dt=end-start,k=(time-start)/dt
  // Cubic Hermite interpolation avoids abrupt changes in speed.
  return a+(b-a)*k*k*(3-2*k)+dt*k*(1-k)*(u*(1-k)-v*k)
}
function at(d){
  if(d<turnAt)return [7,outbound-d,pose(7,outbound-d,-3).position]
  if(d<boulevard){
    const point=corner.getPointAt((d-turnAt)/corner.getLength())
    const street=locate(point.x,point.z,27,7)
    return [street.index,street.distance,point]
  }
  if(d<avenue)return [6,avenue-d,pose(6,avenue-d,-6).position]
  const distance=d-avenue
  return [0,distance,pose(0,distance,6-3.5*MathUtils.smoothstep(distance,380,434)).position]
}
export function tripFrame(second){
  const time=MathUtils.clamp(second,0,duration)
  const d=distanceAt(time)
  const [index,distance,{x,z}]=at(d)
  const before=at(Math.max(0,d-1.5))[2],after=at(d+1.5)[2]
  const heading=Math.atan2(before.x-after.x,before.z-after.z)
  const slope=Math.atan2(roadY(after.x,after.z)-roadY(before.x,before.z),after.distanceTo(before))
  const speed=(distanceAt(Math.min(liftTime,time+.05))-d)*20
  const lift=MathUtils.clamp((time-liftTime)/(duration-liftTime),0,1)
  const chapter=chapters.findLastIndex(([start])=>time>=start)
  return {time,index,distance,d,x,z,heading,slope,speed,lift,chapter}
}
