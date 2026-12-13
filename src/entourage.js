import * as T from 'three'
import url from './assets/streetscape.webp?url&inline'

// UV rectangles on one sheet. Reuse the GPU texture for the whole scene.
// Both the trees and the pedestrians are illustrative, not historical photos.
let page
export function entourage(refresh){
  if(!page){
    page=new T.TextureLoader().load(url,()=>refresh?.())
    page.colorSpace=T.SRGBColorSpace
    page.anisotropy=2
  }
  return page
}
const bounds=[
  [5,0,689,543],[695,0,1536,543],
  [51,547,234,1013],[302,547,530,1008],[597,547,718,1004],
  [801,547,999,1008],[1068,547,1223,1010],[1318,547,1496,1010]
]
export function card(i){
  const [x,y,r,b]=bounds[i]
  const geo=new T.PlaneGeometry((r-x)/(b-y),1)
  const uv=geo.attributes.uv
  for(let j=0;j<4;j++){
    uv.setXY(j,(x+(r-x)*uv.getX(j))/1536,1-(b-(b-y)*uv.getY(j))/1024)
  }
  return geo
}
