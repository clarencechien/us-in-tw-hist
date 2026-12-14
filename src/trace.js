import {air,westBank,bend,strips,sidePaths,southCross,northSouth,airportAccess,ovals,openGround,boundaries,southEdge,roofs,south} from './footprints.js'

// Inverse of the local projection used by the scene. All overlays are
// drawn from model coordinates, including the blended runway alignment.
export function tracePixel([x,z],airport){
  const scale=airport?1:4
  const lon=121.524+x/100900,lat=(25.075-z/110800)*Math.PI/180
  return [
    ((lon+180)/360*16384*scale-(airport?13723:54897))*256,
    ((1-Math.asinh(Math.tan(lat))/Math.PI)*8192*scale-(airport?7012:28058))*256
  ]
}

function draw(canvas,airport){
  const size=airport?512:256
  canvas.width=canvas.height=size*3
  const c=canvas.getContext('2d')
  c.scale(3,3)
  c.lineCap=c.lineJoin='round'
  const gold='#ffcd68',blue='#80ddd8',light='#eddcb8'
  function line(points,ink,width,fill=false){
    c.beginPath()
    for(const p of points)c.lineTo(...tracePixel(p,airport))
    if(fill){c.closePath();c.fillStyle=ink+'40';c.fill()}
    c.lineWidth=width+.9;c.strokeStyle='#132b33ba';c.stroke()
    c.lineWidth=width;c.strokeStyle=ink;c.stroke()
  }
  if(airport){
    for(const path of sidePaths)line(path,light,1.45)
    for(const bank of [westBank,bend.slice(2)])line(bank,blue,3)
    for(const [width,path] of strips)line(path.map(p=>air(...p)),gold,width/8.65)
    for(const path of [airportAccess,northSouth,southCross,...ovals])line(path,gold,2.15)
  }else{
    for(const path of boundaries)line(path,light,1.25)
    line(openGround,blue,1,true)
    line(southEdge,gold,2.6)
    for(const [x,y,u,v] of roofs)line([south(x,y),south(u,v)],gold,3)
  }
}

export function bindTrace(){
  const el=id=>document.getElementById(id)
  const panel=el('tracePanel'),grid=el('traceImages'),canvas=el('traceOverlay')
  const files=new Set()
  function clear(){
    for(const url of files)URL.revokeObjectURL(url)
    files.clear()
    grid.replaceChildren()
    panel.open=false
    el('traceMessage').textContent=''
  }
  const fade=el('traceOpacity')
  fade.oninput=()=>canvas.style.opacity=fade.value/100
  function select(site){
    clear()
    const airport=site==='airport'
    panel.hidden=!airport&&site!=='sisi'
    if(panel.hidden)return
    el('traceCaption').textContent=airport?
      '金線為跑道、滑行道及南側道路與環形輪廓，藍線為河道。東西兩圖的跑道相差約 7 像素，模型取中間值，河道接縫未核實。':
      '金線為通路與屋列，藍色為保留的開闊帶，細線為可辨的分界。這張放大圖無法確認每棟房屋的用途。'
    const names=airport?['西側','東側','西南側','東南側']:['四四南村放大圖']
    grid.style.gridTemplateColumns=airport?'1fr 1fr':'1fr'
    for(const name of names){
      const label=document.createElement('label'),input=document.createElement('input')
      const img=new Image(),hint=document.createElement('span')
      hint.textContent='＋ '+name
      input.type='file'
      input.accept='image/png,image/jpeg,image/webp'
      input.setAttribute('aria-label','選擇'+name+'圖片')
      img.alt=name
      img.hidden=true
      input.onchange=()=>{
        const file=input.files?.[0]
        if(!file)return
        if(files.delete(img.src))URL.revokeObjectURL(img.src)
        const url=URL.createObjectURL(file)
        files.add(url)
        img.onload=()=>{
          if(!files.has(url))return
          img.hidden=false
          label.classList.add('loaded')
          el('traceMessage').textContent=img.naturalWidth===img.naturalHeight?'':'圖幅不是正方形，縮放後可能無法對齊。'
        }
        img.onerror=()=>{
          if(!files.has(url))return
          img.hidden=true
          label.classList.remove('loaded')
          el('traceMessage').textContent='圖片無法開啟，請換一張。'
        }
        img.src=url
      }
      label.append(input,img,hint)
      grid.append(label)
    }
    fade.value=85
    fade.oninput()
    draw(canvas,airport)
  }
  return {select,clear}
}
