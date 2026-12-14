// Approximate visual traces on two 256 px user-supplied crops. Registration
// assumes the 1969 z14 tiles linked by the photo viewer, north up. A pixel
// spans about 8.6 metres. Endpoints are not survey coordinates.
export function fromPixel(row,u,v){
  const lon=(13724+u/256)*360/16384-180
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(row+v/256)/16384)))*180/Math.PI
  return [(lon-121.524)*100900,(25.075-lat)*110800]
}
export const air=(u,v)=>fromPixel(7012,u,v)
export const south=(u,v)=>fromPixel(7014,u,v)
export const bend=[[0,3],[30,15],[70,17],[86,21],[96,39],[101,81],[99,117],
  [91,150],[94,168],[106,174],[133,166],[177,139],[194,135],[205,142],
  [215,176],[218,211],[211,256]].map(([x,y])=>air(x,y))

// Exclude the generic shop and parcel generators from the hand-traced areas.
export function eastSite(x,z){
  if(x>1570&&x<4340&&z>370&&z<1330 || x>=2890&&x<4990&&z>-1150&&z<=370)return 'airport'
  if(x>2920&&x<4980&&z>3370&&z<5400)return 'sisi'
}

// The western runway extension and southern apron continue outside the image.
// Keep these separate from the visible eastern taxiway forks.
export const strips=[
  [57,[[-142,196],[0,204],[148,212]]],
  [24,[[-80,233],[0,232],[42,230],[75,230],[98,230],[117,227],[138,230]]],
  [22,[[11,204],[31,205],[42,208],[49,216],[54,230],[55,241],[50,248],[40,251],[0,251]]],
  [21,[[79,208],[93,210],[99,216],[105,230],[110,238],[117,245],[120,255]]],
  [22,[[131,211],[125,213],[123,217],[123,224],[129,234],[134,247]]],
  [23,[[54,241],[87,238],[108,236],[125,236]]],
  [25,[[77,256],[86,244],[100,239]]],
  [23,[[104,256],[111,249],[133,246]]],
  [26,[[19,251],[-8,263],[-41,263]]]
]
// Roof bands are visible in separate groups. The bright diagonal roofs in
// the NE are context only, with no attribution to the residential village.
export const roofs=[
  [101,172,101,192],[112,173,112,192],[126,174,126,192],
  [133,183,134,192],[143,180,144,192],
  [102,198,111,198],[102,203,111,203],[102,210,111,210],
  [102,216,111,216],[102,223,110,223],
  [115,199,125,199],[115,204,126,204],[115,210,126,210],
  [115,217,125,217],[115,224,124,224]
]
export const approach=[
  ['松山機場・航站前',9,[[2920,1270],[2935,1260],[2937,1244],[2928,1235],[2905,1234],[2860,1234],[2810,1234],[2740,1238],[2650,1245],[2530,1251],[2410,1285]],'forecourt'],
  ['三張犁・眷村巷道',6.4,[[3878,4657],[3881,4770],[3881,4870],[3878,4900],[3878,4986],[3878,5053],[3878,5065],[3868,5071],[3838,5071],[3745,5071],[3650,5071]],'alley']
]
