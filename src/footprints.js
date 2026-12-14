// Approximate visual traces on six 256 px user-supplied crops. Registration
// assumes the 1969 z14 tiles linked by the photo viewer, north up. A pixel
// spans about 8.6 m at z14, 2.2 m at z16. Endpoints are not survey coordinates.
export function fromPixel(row,u,v){
  const lon=(13724+u/256)*360/16384-180
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(row+v/256)/16384)))*180/Math.PI
  return [(lon-121.524)*100900,(25.075-lat)*110800]
}
export const air=(u,v)=>fromPixel(7012,u,v)
export const south=(u,v)=>fromPixel(7014,u,v)
// W, SW, S and the village detail, in the order of the follow-up images.
// Keep the tile transforms independent of any manual seam correction.
export const west=(x,y)=>air(x-256,y)
export const southwest=(x,y)=>air(x-256,256+y)
export const southeast=(x,y)=>air(x,256+y)
export const detail=(x,y)=>south(64+x/4,128+y/4)
const project=(fn,points)=>points.map(([x,y])=>fn(x,y))

// The new reach runs almost due east. The eastern crop shows a different
// course. Do not join mismatched riverbanks across the tile seam as surveyed.
export const westBank=project(west,[[67,119],[111,120],[154,122],[199,126],[237,130]])
export const bend=[[0,3],[30,15],[70,17],[86,21],[96,39],[101,81],[99,117],
  [91,150],[94,168],[106,174],[133,166],[177,139],[194,135],[205,142],
  [215,176],[218,211],[211,256]].map(([x,y])=>air(x,y))

// Exclude the generic shop and parcel generators from the hand-traced areas.
export function eastSite(x,z){
  if(x>1430&&x<4340&&z>280&&z<1340 || x>=2890&&x<4990&&z>-1150&&z<=370)return 'airport'
  if(x>3120&&x<3780&&z>1550&&z<2310)return 'sheds'
  if(x>1930&&x<4890&&z>1130&&z<3160&&clearings.some(p=>inside(x,z,p)))return 'open'
  if(x>2920&&x<4980&&z>3370&&z<5400)return 'sisi'
}

// The pavement at the seam is at y~211 on the west and ~204 on
// the east. Split this residual, blending to zero at the south edges.
export const runwayJoin=[211,204]
const mid=(runwayJoin[0]+runwayJoin[1])/2
function register(offset,dy,points){
  return points.map(([u,v])=>[u+offset,v+dy*Math.min(1,(256-v)/42)])
}
const w=points=>register(-256,mid-runwayJoin[0],points)
const e=points=>register(0,mid-runwayJoin[1],points)
export const strips=[
  [57,[[-153,200.5],[0,mid],[148,214.5]]],
  [23,w([[115,205],[116,217],[120,222],[136,227],[153,236],[171,247],[185,256]])],
  [19,w([[109,205],[111,218],[117,226],[135,231],[159,244],[178,256]])],
  [21,w([[167,246],[168,236],[171,228],[176,221],[184,215],[194,211]])],
  [22,w([[241,211],[241,224],[242,241],[244,251],[247,256]])],
  [24,e([[0,232],[42,230],[75,230],[98,230],[117,227],[138,230]])],
  [22,e([[11,204],[31,205],[42,208],[49,216],[54,230],[55,241],[50,248],[40,251],[0,251]])],
  [21,e([[79,208],[93,210],[99,216],[105,230],[110,238],[117,245],[120,255]])],
  [22,e([[131,211],[125,213],[123,217],[123,224],[129,234],[134,247]])],
  [23,e([[54,241],[87,238],[108,236],[125,236]])],
  [25,e([[77,256],[86,244],[100,239]])],
  [23,e([[104,256],[111,249],[133,246]])],
  [26,[[19,251],[-8,263],[-41,263]]]
]

// Lines on the enlargement are parcel edges or paths of uncertain use.
// In particular the dark strip south of the rectangles is left unbuilt.
export const boundaries=[
  [[0,95],[45,111],[118,0]],[[39,138],[89,46],[114,0]],
  [[116,121],[118,59],[228,60]],[[168,0],[167,122]],
  [[229,0],[228,125],[228,218]],[[48,120],[115,122],[228,126],[256,127]],
  [[167,78],[227,78]],[[227,109],[256,107]],[[123,0],[97,55],[83,120]]
].map(line=>project(detail,line))
export const southEdge=project(detail,[[39,139],[64,164],[104,195],[149,202],[196,208],[228,215],[256,220]])
export const openGround=project(detail,[[39,139],[49,123],[228,126],[227,211],[109,191]])
// Only retain the southern portions of the older apparent north-south
// strips where the new image shows a road passing in front of them.
// Roof bands are visible in separate groups. The bright diagonal roofs in
// the NE are context only, with no attribution to the residential village.
export const roofs=[
  [101,183,101,192],[112,184,112,192],[126,186,126,192],
  [133,187,134,192],[143,187,144,192],
  [102,198,111,198],[102,203,111,203],[102,210,111,210],
  [102,216,111,216],[102,223,110,223],
  [115,199,125,199],[115,204,126,204],[115,210,126,210],
  [115,217,125,217],[115,224,124,224]
]
// Major axes and gentle bends from the two southern tiles. The light
// ovals east of the junction are surface features, not identified buildings.
export const southCross=[
  ...project(southwest,[[0,176],[60,177],[111,177],[161,179],[207,181],[256,183]]),
  ...project(southeast,[[49,184],[116,184],[183,185],[232,185]])
]
export const airportAccess=project(southwest,[[5,45],[29,45],[114,46],[180,47],[210,50],[230,52]])
export const northSouth=project(southwest,[[210,50],[210,97],[209,136],[207,181],[207,224]])
export const approach=[
  ['松山機場・航站前',9,[[2920,1270],[2935,1260],[2937,1244],[2928,1235],[2905,1234],[2860,1234],[2810,1234],[2740,1238],[2650,1245],[2530,1251],[2477,1260],[2454,1272],[2455,1303],[2486,1392],northSouth[0]],'forecourt'],
  ['三張犁・眷村巷道',6.4,[[3881,4786],[3881,4813],[3881,4870],[3878,4900],[3878,4986],[3878,5053],[3878,5065],[3868,5071],[3838,5071],[3745,5071],[3650,5071]],'alley'],
  ['松山南側・東西向街道',15,southCross,'village']
]

// Use the same outline to mask procedural construction and paint ground.
// Pale east-west bands and the paired ovals do not identify a building use.
export const clearings=[
  project(southwest,[[170,136],[207,136],[206,177],[151,175]]),
  project(southwest,[[210,186],[255,187],[254,242],[210,239]]),
  project(southeast,[[98,27],[220,15],[210,97],[151,114],[114,106]]),
  project(southeast,[[140,131],[206,115],[213,178],[146,179]])
]
export const ovals=[[234,210,9.8,14],[218,218,7.4,8.5]].map(([x,y,w,h])=>
  Array.from({length:49},(_,i)=>southwest(x+w*Math.cos(i*Math.PI/24),y+h*Math.sin(i*Math.PI/24))))
export function inside(x,z,polygon){
  let hit=false
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[j],[c,d]=polygon[i]
    if((z>b)!==(z>d)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}
export const sidePaths=[
  ...[
    [[30,0],[30,35],[30,89],[30,176],[29,255]],
    [[78,54],[78,112],[74,175],[76,249]],[[2,91],[99,91],[177,94]],
    [[5,122],[75,124],[181,126],[205,127]],[[116,51],[115,121],[116,177]],
    [[47,222],[117,223],[207,225]],[[158,175],[167,153],[179,148],[205,148]],
    [[176,0],[202,16],[223,31],[236,47]]
  ].map(line=>project(southwest,line)),
  ...[
    [[0,45],[54,46],[108,46],[134,39],[156,33]],
    [[0,100],[66,99],[131,93],[171,90]],
    [[7,128],[110,123],[152,115],[178,111]],
    [[0,153],[86,149],[151,147]],[[57,45],[60,120],[64,181],[65,251]],
    [[89,5],[91,43],[97,92],[101,149]],[[159,11],[176,65],[189,117],[177,180]]
  ].map(line=>project(southeast,line)),
  ...[
    [[36,151],[36,174],[44,211],[58,256]],[[88,170],[90,222],[115,226]],
    [[0,188],[36,171],[89,171],[136,172],[217,182],[256,180]],
    [[141,18],[139,88],[137,109]],[[160,6],[160,117]],
    [[35,55],[130,57],[163,57]]
  ].map(line=>project(west,line))
]
