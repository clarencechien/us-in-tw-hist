import {takeoff as liftTime,orbit,duration} from './flight.js'
import {columnAngle} from './steering.js'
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
export {liftTime,duration}
export const chapters=[
  [0,'大稻埕街屋'],[62,'沿街東行'],[147,'中山北路'],[182,'圓山營區'],[211,'中山橋'],[liftTime,'環城航拍']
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
  // Look ahead into the bend. A small road correction keeps the hands
  // active on long straights and settles as the jeep comes to a stop.
  const back=at(Math.max(0,d-4))[2],ahead=at(d+7)[2],mid=at(d+1.5)[2]
  const delta=Math.atan2(mid.x-ahead.x,mid.z-ahead.z)-Math.atan2(back.x-mid.x,back.z-mid.z)
  const correction=.058*Math.sin(time*2.24)+.032*Math.sin(time*4.21)
  const steering=(columnAngle(delta,5.5)+correction)*MathUtils.smoothstep(speed,0,3)
  // Follow the lane ahead independently of the wheel corrections.
  // Use a fixed distance so the driver checks a bend before entering it.
  const target=at(d+15)[2]
  const bearing=Math.atan2(x-target.x,z-target.z)-heading
  const headTurn=.255*Math.tanh(2.7*Math.sin(bearing))*MathUtils.smoothstep(speed,0,3)
  const lift=MathUtils.clamp((time-liftTime)/(orbit-liftTime),0,1)
  const chapter=chapters.findLastIndex(([start])=>time>=start)
  return {time,index,distance,d,x,z,heading,slope,speed,steering,headTurn,lift,chapter}
}
