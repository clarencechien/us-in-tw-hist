import * as T from 'three'
import panorama from './assets/clouds.webp?url&inline'

// Illustrative lighting, not a weather record. The same direction controls
// the solar halo, highlights and cached directional shadow map.
const light=[
  {sun:0xffefda,power:3.24,ambient:0xe6eeff,earth:0xbdb29e,fill:1.47,fog:0xe2e5de,density:1,
    vector:[-648,710,-382],tone:0xffffff,cloud:.03},
  {sun:0xffdeaf,power:2.53,ambient:0xfff4e9,earth:0xc8b7a2,fill:1.66,fog:0xf9e6ce,density:1.45,
    vector:[872,347,-328],tone:0xffe8ce,cloud:.28},
  {sun:0xf3f6ff,power:.7,ambient:0xdce5f5,earth:0xbfc3bf,fill:2.58,fog:0xcbd2d8,density:1.62,
    vector:[-614,700,-395],tone:0xc1ccd6,cloud:.94},
  {sun:0xffb16d,power:3.15,ambient:0xdacdea,earth:0xc29383,fill:1.4,fog:0xf1b388,density:1.19,
    vector:[-879,195,-446],tone:0xffa478,cloud:.12}
]
export function skyLight(scene,sun,refresh){
  const hemi=new T.HemisphereLight()
  const texture=new T.TextureLoader().load(panorama,refresh)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=T.RepeatWrapping
  const uniforms={
    clouds:{value:texture},daylight:{value:new T.Color()},horizon:{value:scene.fog.color},
    offset:{value:0},cover:{value:0},solar:{value:new T.Vector3()}
  }
  const sky=new T.Mesh(new T.SphereGeometry(5300,40,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform sampler2D clouds;
      uniform vec3 daylight,horizon,solar;
      uniform float cover,offset;
      void main(){
        vec3 dir=normalize(ray);
        float h=max(0.,dir.y);
        float u=atan(dir.x,-dir.z)*.159155+.58+offset;
        vec3 sky=texture2D(clouds,vec2(u,.057+h*1.35)).rgb;
        float gray=dot(sky,vec3(.28,.58,.14));
        sky=mix(sky,vec3(.37+.55*gray),cover);
        sky=mix(sky*daylight,sky*vec3(.73,.8,.91),smoothstep(.06,.72,h)*.75);
        sky=mix(sky,vec3(.065,.19,.39)*daylight,smoothstep(.59,1.,h)*.43);
        float glare=max(dot(dir,solar),0.);
        sky+=daylight*(1.-cover)*(.48*pow(glare,15.)+1.6*pow(glare,370.)+smoothstep(.99992,.99997,glare));
        sky=mix(horizon,sky,smoothstep(-.009,.135,h));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }))
  sky.frustumCulled=false
  sky.renderOrder=1000
  scene.add(hemi,sky,sun,sun.target)
  const select=document.querySelector('#weather')
  let mode=light[0],prevLayer
  function change(){
    mode=light[Number(select.value)]
    prevLayer=null
    uniforms.daylight.value.setHex(mode.tone)
    uniforms.cover.value=mode.cloud
    uniforms.solar.value.fromArray(mode.vector).normalize()
    scene.fog.color.setHex(mode.fog)
    sun.color.setHex(mode.sun)
    sun.intensity=mode.power
    hemi.color.setHex(mode.ambient)
    hemi.groundColor.setHex(mode.earth)
    hemi.intensity=mode.fill
  }
  change()
  select.onchange=()=>{change();refresh();select.blur()}
  return {
    get direction(){return mode.vector},
    update(camera,time,density,layer){
      if(prevLayer!==layer){
        // These baked cutouts use unlit materials. Match their tint to the
        // ambient light once per weather/epoch change, not per frame.
        const tint=new T.Color(mode.tone).lerp(new T.Color(mode.ambient),.52)
        scene.traverse(obj=>{
          const mat=obj.material
          if(mat?.isMeshBasicMaterial&&mat.alphaTest>0)mat.color.copy(tint)
        })
        prevLayer=layer
      }
      scene.fog.density=density*mode.density
      sky.position.copy(camera.position)
      uniforms.offset.value=time*.000068
    }
  }
}
