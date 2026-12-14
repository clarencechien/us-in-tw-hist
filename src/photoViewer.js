import {bindTrace} from './trace.js'
import {photos} from './photoLinks.js'
import {sites,siteFor,layers,frameTiles,coronaFrame} from './aerial.js'

import footprintData from '../docs/taipei-1960s.geojson?raw'

export function bindPhotoViewer(stop){
  const $=selector=>document.querySelector(selector)
  const modal=$('#survey'),place=$('#surveySite'),source=$('#surveySource')
  const frame=$('#surveyFrame'),status=$('#surveyStatus')
  let site,layer,zoom,revision=0,loading
  const hashSite=()=>sites.find(s=>location.hash==='#photos-'+s.id)
  for(const [i,s] of sites.entries())place.add(new Option(String(i+1).padStart(2,'0')+'　'+s.name,s.id))
  // Keep the period photograph out of both the 3D textures and startup downloads.
  const trace=bindTrace()
  const scenes=$('#usgsScenes')
  const catalogue=JSON.parse(footprintData)
  $('#sceneSource').href=catalogue.source
  $('#footprints').href=import.meta.env.DEV?'./docs/taipei-1960s.geojson':'./taipei-1960s.geojson'
  for(const {properties:p} of catalogue.features){
    const row=document.createElement('div'),a=document.createElement('a')
    a.href=p.browse
    a.target='_blank'
    a.rel='noreferrer'
    a.textContent=p.entityId+' ↗'
    const satellite=p.satellite.startsWith('KH-5')?'ARGON':'CORONA'
    row.append(p.acquisitionDate.slice(0,10)+' · '+satellite+' '+p.satellite.split(' ')[0],a)
    $('#sceneRows').append(row)
  }
  const raid=$('#raidPhoto'),image=$('#raidImage')
  $('#raidSource').href=photos.raid[1]
  $('#raidFull').href=import.meta.env.DEV?'./docs/taihoku-1945.webp':'./taihoku-1945.webp'
  raid.ontoggle=()=>{
    if(raid.open&&!image.hasAttribute('src'))image.src=$('#raidFull').href
  }
  function clear(){
    revision++
    clearTimeout(loading)
    frame.replaceChildren()
    frame.hidden=true
    status.textContent='按下載入後才會連線至圖資單位。圖層範圍內也可能缺圖。'
    $('#fetchSurvey').textContent='載入影像'
  }
  function update(){
    layer=layers.find(l=>l.id===source.value)
    zoom=Math.min(zoom,layer.maxZoom)
    $('#surveyMap').href=layer.map(site,zoom)
    $('#surveyMinus').disabled=zoom<=14
    $('#surveyPlus').disabled=zoom>=layer.maxZoom
    const metres=512*40075017*Math.cos(site.lat*Math.PI/180)/(256*2**zoom)
    $('#surveyWidth').textContent='視野寬約 '+Math.round(metres)+' 公尺'
    clear()
  }
  function load(){
    clear()
    const ticket=revision,tiles=frameTiles(site,zoom,layer)
    let received=0,failed=0
    frame.hidden=false
    frame.setAttribute('aria-label',site.name+'附近，'+layer.title+'，北方朝上')
    $('#fetchSurvey').textContent='重新載入'
    status.textContent='載入中…'
    loading=setTimeout(()=>{
      status.textContent='部分影像尚未回應，可改選圖源或開啟外部地圖。'
    },12000)
    function count(ok){
      if(revision!==ticket)return
      if(!ok)failed++
      if(++received!==tiles.length)return
      clearTimeout(loading)
      if(failed===tiles.length){
        frame.hidden=true
        status.textContent='無法取得此處影像。請換圖源或開啟外部地圖。'
      }else if(failed){
        status.textContent='部分圖磚無法載入。格紋處缺圖，無法判讀地貌。'
      }else status.textContent='已收到圖磚，北方朝上。內容未核實，空白區可能缺圖。'
    }
    for(const tile of tiles){
      const image=new Image()
      image.alt=''
      image.referrerPolicy='no-referrer'
      image.style.left=tile.left+'%'
      image.style.top=tile.top+'%'
      image.onload=()=>count(true)
      image.onerror=()=>{image.hidden=true;count(false)}
      frame.append(image)
      image.src=tile.url
    }
  }
  function choose(next){
    trace.select(next.id)
    scenes.open=false
    scenes.hidden=next.id!=='airport'&&next.id!=='sisi'
    $('#eastVisit').hidden=scenes.hidden
    $('#visitSouth').hidden=next.id!=='airport'
    for(const a of $('#eastVisit').querySelectorAll('a[data-view]'))a.href='#'+a.dataset.view+'-'+next.id
    raid.open=false
    site=next
    zoom=site.zoom
    place.value=site.id
    const last=source.value
    source.replaceChildren()
    for(const l of layers)if(l.contains(site))source.add(new Option(l.title,l.id))
    if([...source.options].some(o=>o.value===last))source.value=last
    $('#surveyAnchor').textContent=site.anchor+' · '+site.lat.toFixed(5)+' N, '+site.lon.toFixed(5)+' E'
    const credit=$('#surveyCredit')
    credit.hidden=!site.source
    if(site.source)[credit.textContent,credit.href]=site.source
    const satellite=coronaFrame(site)
    $('#surveySatellite').hidden=!satellite
    if(satellite){
      $('#surveyTile').href=satellite.url
      $('#surveyTile').textContent=satellite.id
    }
    $('#surveyNote').textContent=site.description
    $('#surveyPhotos').replaceChildren(...site.photos.map(([text,url])=>{
      const a=document.createElement('a')
      a.href=url
      a.textContent=text+' ↗'
      a.target='_blank'
      a.rel='noopener noreferrer'
      return a
    }))
    update()
    modal.scrollTop=0
    if(location.protocol.startsWith('http'))history.replaceState(null,'','#photos-'+site.id)
  }
  function open(next){
    stop()
    choose(next)
    if(!modal.open)modal.showModal()
  }
  place.onchange=()=>choose(sites[place.selectedIndex])
  source.onchange=update
  $('#fetchSurvey').onclick=load
  function scale(delta){
    const visible=!frame.hidden
    zoom+=delta
    update()
    if(visible)load()
  }
  $('#surveyMinus').onclick=()=>scale(-1)
  $('#surveyPlus').onclick=()=>scale(1)
  $('#surveyClose').onclick=()=>modal.close()
  modal.onclose=()=>{
    trace.clear()
    clear()
    if(hashSite()&&location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname+location.search)
  }
  function direct(){
    const target=hashSite()
    if(target)open(target)
    else if(modal.open)modal.close()
  }
  window.addEventListener('hashchange',direct)
  direct()
  return name=>open(siteFor(name)||sites[0])
}
