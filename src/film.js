// Reuse one grain tile. Playback steps it without regenerating noise.
export function film(){
  const grain=document.createElement('canvas')
  grain.width=grain.height=270
  const c=grain.getContext('2d')
  const frame=c.createImageData(270,270)
  let seed=17
  for(let i=0;i<frame.data.length;i+=4){
    seed=Math.imul(1664525,seed)+1013904223>>>0
    const n=seed>>>24
    frame.data.set([n,n,n,255],i)
  }
  c.putImageData(frame,0,0)
  document.querySelector('#grain').style.backgroundImage='url('+grain.toDataURL()+')'
  const control=document.querySelector('#film')
  control.onclick=()=>{
    const active=document.body.classList.toggle('film')
    control.setAttribute('aria-checked',String(active))
    control.querySelector('span').textContent=active?'歷史片':'全彩'
    control.title=active?'切換至全彩':'切換至歷史片'
  }
}
