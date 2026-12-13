// Canvas-painted materials for close street views. Reuse a single atlas per theme.
import * as T from 'three'
import {random} from './terrain.js'

function paint(width,height,draw){
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d')
  draw(c,random(2038),width,height)
  const texture=new T.CanvasTexture(canvas)
  texture.anisotropy=4
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  return texture
}
function distress(c,r,w,h,amount){
  const pixels=c.getImageData(0,0,w,h)
  const d=pixels.data
  for(let i=0;i<d.length;i+=4){
    const n=(r()+r()-1)*amount
    d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
  c.putImageData(pixels,0,0)
}
export const asphalt=()=>paint(512,512,(c,r,w,h)=>{
  c.fillStyle='#74746e';c.fillRect(0,0,w,h)
  for(let i=0;i<6400;i++){
    c.fillStyle=r()<.5?'#27241c16':'#ffefde17'
    c.fillRect(r()*w,r()*h,r()*5,r()*4)
  }
  for(let j=0;j<3;j++){
    let a=r()*w,b=r()*h
    c.beginPath();c.moveTo(a,b)
    for(let i=0;i<28;i++){a+=(r()-.55)*10;b+=r()*4;c.lineTo(a,b)}
    c.strokeStyle='#342d2299';c.stroke()
  }
  for(let i=0;i<170;i++){
    const x=r()*w,y=r()*h,span=5+r()*56
    const tone=c.createRadialGradient(x,y,0,x,y,span)
    tone.addColorStop(0,r()<.5?'#372c2118':'#dbcbaa18')
    tone.addColorStop(1,'#766e6500')
    c.fillStyle=tone;c.fillRect(x-span,y-span,2*span,2*span)
  }
  distress(c,r,w,h,32)
})
export const lawn=()=>paint(384,384,(c,r,w,h)=>{
  c.fillStyle='#92945d';c.fillRect(0,0,w,h)
  for(let i=0;i<38000;i++){
    c.fillStyle=r()>.5?'#a2b35e88':'#515a3066'
    c.fillRect(r()*w,r()*h,r()*3,r()*5)
  }
  distress(c,r,w,h,22)
})

export function canopy(){
  return paint(512,512,(c,r)=>{
    c.translate(256,512)
    c.scale(.68,.98)
    c.translate(-256,-512)
    function stroke(x,y,xx,yy,width){
      c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy)
      c.strokeStyle='#3a3627';c.lineWidth=width;c.stroke()
    }
    const leaves=[]
    function branch(x,y,t,span,width,n){
      const xx=x+Math.cos(t)*span,yy=y+Math.sin(t)*span
      stroke(x,y,xx,yy,width)
      if(n>0){
        branch(xx,yy,t-.36-r()*.41,span*.74,width*.65,n-1)
        branch(xx,yy,t+.29+r()*.39,span*.77,width*.65,n-1)
        if(r()<.7)branch(xx,yy,t+(r()-.5)*.5,span*.79,width*.58,n-1)
      }else leaves.push([xx,yy])
    }
    stroke(254,512,255,283,15)
    for(let i=0;i<6;i++)branch(255,327+r()*34,-2.67+i*.435,81+r()*18,11,4)
    leaves.sort((a,b)=>b[1]-a[1])
    for(const [x,y] of leaves){
      const tone=Math.floor(42+r()*39+(360-y)*.15)
      for(let j=0;j<27;j++){
        const a=r()*6.28,d=26*Math.sqrt(r()),v=tone+r()*26-Math.sin(a)*21
        c.fillStyle='rgb('+v+' '+(v+26)+' '+(v*.60)+')'
        c.beginPath();c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,4+r()*7,2+r()*4,a,0,7);c.fill()
      }
    }
  })
}

export function facade(house){
  return paint(768,384,(c,r,w,h)=>{
    if(house){
      c.fillStyle='#d5b291';c.fillRect(0,0,w,h)
      for(let j=0;j<41;j++)for(let i=-1;i<36;i++){
        const n=r()*34
        c.fillStyle='rgb('+(143+n)+' '+(65+n)+' '+(43+n*.65)+')'
        c.fillRect(i*22+11*(j%2),j*10,21,9)
      }
    }else{
      c.fillStyle='#decdab';c.fillRect(0,0,w,h)
      for(let i=0;i<96;i++){
        c.fillStyle='#57452d0e';c.fillRect(r()*w,0,r()*10,90+r()*260)
      }
    }
    const shadow=c.createLinearGradient(0,0,0,h)
    shadow.addColorStop(0,'#342b22b0');shadow.addColorStop(.23,'#352e2800')
    shadow.addColorStop(.79,'#302e2300');shadow.addColorStop(1,'#302e236f')
    c.fillStyle=shadow;c.fillRect(0,0,w,h)
    const window=(x,y,width,height)=>{
      c.fillStyle='#211f18';c.fillRect(x-5,y-5,width+10,height+17)
      c.fillStyle='#ede0c5';c.fillRect(x-5,y-5,width+10,height+10)
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        const a=x+i*width/4,b=y+j*height*.235
        const fill=c.createLinearGradient(a,b,a,y+height)
        fill.addColorStop(0,r()<.5?'#506464':'#5b7073')
        fill.addColorStop(.65,'#313e39');fill.addColorStop(1,'#232a27')
        c.fillStyle=fill;c.fillRect(a,b,width/4-3,height*(j?.765:.235)-3)
        if(j && r()<.52){
          c.fillStyle='#b1aa9099';c.fillRect(a,b,width*.15,height*.76-5)
          c.fillStyle='#eee3c971';c.fillRect(a+6,b,3,height*.76-5)
        }
      }
      c.fillStyle='#f3e5cf';c.fillRect(x-9,y+height,width+18,7)
    }
    if(house){
      window(52,110,211,143);window(515,110,205,143)
      c.fillStyle='#f2e4ca';c.fillRect(330,111,111,258)
      c.fillStyle='#4b5f57';c.fillRect(337,118,97,246)
      c.fillStyle='#293b36';c.fillRect(346,131,79,96)
      c.fillStyle='#deb774';c.fillRect(417,246,8,8)
    }else{
      window(63,36,286,121);window(422,36,285,121)
      c.fillStyle='#362f25';c.fillRect(38,202,693,182)
      for(let j=0;j<8;j++){
        c.fillStyle=j===3||j===4?'#202420':'#424e45'
        c.fillRect(44+j*86,207,76,172)
        c.fillStyle='#c7a8815c';c.fillRect(50+j*86,245,50,85)
        c.fillStyle='#1b1e1c';c.fillRect(45+j*86,273,82,5)
      }
    }
    distress(c,r,w,h,25)
  })
}
// Fictional trade names use traditional characters. Naval shop text follows
// the published caption, not a facsimile of the original lettering.
export const names=['永昌布莊','裕豐米行','蓬萊茶莊','新光照相館','三和車行','中華書局','南北雜貨','華美西服','第一理髮廳','仁和藥房','福記麵店','東方旅社']
export function signboard(text,sub='',color='#943b25',vertical=false){
  return paint(vertical?136:640,vertical?552:158,(c,r,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    c.strokeStyle='#efd9a4';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12)
    c.fillStyle='#fff1c4';c.textAlign='center';c.textBaseline='middle'
    c.font='bold '+(vertical?86:sub?73:94)+'px "Noto Serif CJK TC",serif'
    if(vertical)Array.from(text).forEach((l,i)=>c.fillText(l,w*.5,26+(i+.5)*(h-52)/text.length,100))
    else c.fillText(text,w*.5,sub?58:75,w-52)
    if(sub){c.font='bold 29px Georgia';c.fillText(sub,w*.5,119,w-44)}
    for(let i=0;i<2100;i++){
      c.fillStyle=r()<.5?'#4b3c2c39':'#ffeec838'
      c.fillRect(r()*w,r()*h,r()*5,1+r()*3)
    }
    distress(c,r,w,h,29)
  })
}
export function tiledRoof(){
  return paint(512,256,(c,r,w,h)=>{
    c.fillStyle='#5c4030';c.fillRect(0,0,w,h)
    for(let i=0;i<32;i++)for(let j=0;j<12;j++){
      const x=i*16,y=j*22
      const tile=c.createLinearGradient(x,0,x+16,0)
      tile.addColorStop(0,'#623824');tile.addColorStop(.48,'#b8704e');tile.addColorStop(1,'#804530')
      c.fillStyle=tile;c.fillRect(x,y,16,21)
    }
    distress(c,r,w,h,27)
  })
}
