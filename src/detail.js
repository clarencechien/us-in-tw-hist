// Keep load-bearing shapes first in the instance buffer. Distant cells draw
// only the prefix with broad faces. Roof planes pass even when very thin.
export function orderBlocks(items){
  const bands=[[],[],[],[]]
  for(const item of items){
    const e=item[0].elements
    const a=Math.hypot(e[0],e[1],e[2]),b=Math.hypot(e[4],e[5],e[6]),c=Math.hypot(e[8],e[9],e[10])
    const broad=Math.max(a*b,b*c,c*a)
    bands[broad>=15?0:broad>=4?1:broad>=1?2:3].push(item)
  }
  let i=0
  return bands.map(band=>{
    for(const item of band)items[i++]=item
    return i
  })
}

export function simplify(batch,eye,level){
  const {bands,plain,full}=batch.userData
  if(!bands&&!plain)return
  const s=batch.boundingSphere
  const gap=s.center.distanceTo(eye)-s.radius
  if(plain)batch.geometry=level&&gap>380?plain:full
  if(bands){
    const distance=level===2?gap*1.6:gap
    batch.count=!level?bands[3]:distance>520?bands[0]:distance>210?bands[1]:distance>80?bands[2]:bands[3]
  }
}

// All transforms under these roots are fixed. Crowd and car movement use
// instance matrices, updated independently by Three.js.
export function staticTransforms(root){
  root.updateMatrixWorld(true)
  root.traverse(obj=>{
    obj.matrixAutoUpdate=false
    obj.matrixWorldAutoUpdate=false
  })
  return root
}
