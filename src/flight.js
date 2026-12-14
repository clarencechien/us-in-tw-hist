import {MathUtils,Vector3} from 'three'

// Editorial route for an oblique survey. Metres relative to Yuanshan.
// Seconds, focus X/Z, focus elevation, height above focus, horizontal
// standoff and unwrapped camera azimuth. Interpolating the last two
// independently keeps the lens off the nadir while banking around a bend.
export const takeoff=230,orbit=252
const keys=[
  [252,0,92,0,302,698,0],
  [257,115,-850,209,560,918,6],
  [261,51,-2114,0,749,1090,12],
  [277,-1780,-6770,100,1120,1480,0],
  [287,560,-4810,34,974,1280,-36],
  [298,2100,-6900,347,826,1080,-75],
  [311,3990,-2770,110,1380,1340,-131],
  [322,6660,-1090,0,1010,1260,-164],
  [336,8320,2430,0,1070,1190,-202],
  [345,5690,2480,0,1050,1080,-247],
  [358,3390,574,0,1250,644,-347],
  [370,3870,4840,0,748,580,-321],
  [385,4740,9370,0,1230,1460,-226],
  [396,1550,9300,0,1200,1350,-282],
  [407,1060,6320,0,880,1080,-322],
  [418,-1980,4570,0,870,1190,-344],
  [425,-1610,3650,0,730,910,-350],
  [432,-668,3011,0,610,805,-356],
  [439,-1310,1940,0,679,982,-371],
  [452,0,92,0,302,698,-360]
]
export const duration=keys.at(-1)[0]
export const captions=[
  [230,'圓山升空'],[257,'士林街'],[269,'北投溫泉'],[283,'天母'],[293,'山仔后美軍宿舍'],
  [304,'陽明山南麓'],[316,'內湖庄'],[329,'南港車站'],[341,'松山街'],[352,'松山機場'],
  [364,'三張犁・四四南村'],[378,'木柵'],[391,'景美'],[402,'臺大校園'],
  [413,'艋舺'],[422,'西門町'],[429,'臺北車站'],[436,'大稻埕'],[445,'圓山北望']
]
// The caption begins on the approach. A direct jump frames the landmark.
export const airChapters=[[0,'回到街上'],[230,'圓山升空'],[283,'天母',287],[316,'內湖',322],
  [352,'松山',358],[402,'城南',407],[445,'北望',450]]

export function flightPose(time,mobile=false){
  const t=MathUtils.clamp(time,orbit,duration)
  const i=Math.min(keys.length-2,keys.findLastIndex(row=>row[0]<=t))
  const a=keys[i],b=keys[i+1],before=keys[i-1],after=keys[i+2]
  const span=b[0]-a[0],u=(t-a[0])/span
  function read(k){
    const left=before?(b[k]-before[k])/(b[0]-before[0]):0
    const right=after?(after[k]-a[k])/(after[0]-a[0]):0
    return MathUtils.lerp(a[k],b[k],u*u*(3-2*u))+span*u*(1-u)*(left*(1-u)-right*u)
  }
  const ease=MathUtils.smoothstep(Math.min(t-orbit,duration-t),0,10)
  const phone=mobile?1-ease:0
  // A narrow screen would otherwise crop both the runway end and river.
  const east=mobile?1-MathUtils.smoothstep(Math.abs(t-358),0,10):0
  const target=new Vector3(read(1)+420*east,read(3),read(2)+103*phone)
  const angle=read(6)*Math.PI/180
  const reach=read(5)+187*phone
  const eye=target.clone().add(new Vector3(Math.sin(angle)*reach+24-15*phone,read(4)+53*phone,Math.cos(angle)*reach))
  return {eye,target,roll:ease*(.033*Math.sin(.128*(t-orbit))+.0019*Math.sin(t*4.9)),
    fov:(mobile?49:40)+ease*5}
}
