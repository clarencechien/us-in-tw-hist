import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Cross-sections in the existing 512-pixel profile atlas, with X measured
// out from the sagittal plane. All surfaces have physical depth. In the
// vehicle the head looks along -Z and rotates about the base of the neck.
const unit=.00072
const smooth=T.MathUtils.smoothstep
const point=(x,y,f)=>new T.Vector3(x*unit,(450-y)*unit,(253-f)*unit)
const bell=(t,s)=>Math.exp(-((t/s)**2))
const tau=Math.PI*2
function meshData(points,uv,indices,tones){
  const geo=new T.BufferGeometry().setFromPoints(points)
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Each ring stores height, occiput, front, half-width, central relief.
// Keep the projection off the transparent boundary of the texture.
function solid(rows,shape,n=80){
  const pts=[],uv=[],indices=[],tones=[]
  for(let i=0;i<rows.length;i++){
    const [y,back,front,width,relief=0]=rows[i]
    for(let j=0;j<n;j++){
      const a=tau*j/n,c=Math.cos(a),s=Math.sin(a)
      const x=width*s
      const f=(back+front)/2+(front-back)/2*c
      const [p,u,v,light=1]=shape(x,y,f,c,relief,a)
      pts.push(p);uv.push(u/512,1-v/512);tones.push(light,light,light)
      const k=i*n+j,l=i*n+(j+1)%n
      if(i)indices.push(k-n,l-n,k,l-n,l,k)
    }
  }
  const last=pts.length-n
  for(let j=1;j<n-1;j++)indices.push(0,j+1,j,last,last+j,last+j+1)
  return meshData(pts,uv,indices,tones)
}

function head(){
  return solid([
    [63,213,310,42],[82,153,360,86],[109,125,390,105],[128,118,407,110],
    [140,114,410,112],[151,114,407,111],[162,115,399,110,9],
    [173,111,394,112,17],[184,111,393,113,24],[193,114,396,113,28],
    [201,116,398,112,33],[209,118,399,111,40],[215,121,399,110,44],
    [221,123,398,109,46],[226,125,398,108,44],[230,126,399,106,39],
    [234,129,401,104,30],[239,132,403,102,21],[245,136,404,101,18],
    [253,141,405,100,19],[259,144,406,98,21],[264,147,404,97,22],
    [269,150,403,96,19],[272,151,402,95,18],[276,154,402,94,22],
    [281,157,402,93,24],[286,160,402,92,22],[292,162,402,90,18],
    [299,165,400,87,19],[306,169,399,83,22],[316,178,401,77,23],
    [324,199,400,70,24],[332,235,397,61,24],[339,273,391,51,22],
    [344,308,382,40,17],[348,339,372,25,9],[350,351,363,10,3]
  ],(x,y,f,c,relief)=>{
    const front=smooth(c,0,.65)
    const nose=bell(y-214,30)
    const lip=bell(y-271,18)
    const central=bell(x,55-35*nose-13*lip)
    const cheek=bell(Math.abs(x)-67,36)*bell(y-220,28)
    const nostril=bell(Math.abs(x)-20,10)*bell(y-228,7)
    const brow=bell(y-153,11)*bell(Math.abs(x)-56,40)
    const forward=f+front*(central*relief*(1-.12*nose)+nostril*11+cheek*9+brow*5-7*bell(y-192,24)*bell(Math.abs(x)-48,30))
    // Model the helix and recessed concha on both sides of the skull.
    const ear=Math.hypot((f-234-.32*(y-216))/28,(y-216)/40)
    const pinna=bell(ear-.81,.22)*10+bell(ear,.88)*10+bell(ear-.46,.14)*3
    const side=Math.sign(x)*(pinna*.67+cheek*2)
    // Ease in the angle of the mandible near the ear and pull the
    // corners of the mouth back around the cheeks.
    const jaw=bell(y-306,39)*bell(f-261,50)
    const vertex=point(x+side+Math.sign(x)*5*jaw,y+4*jaw,forward)
    let u=forward+4-7*smooth(c,-.3,.3),v=y
    u+=5*lip*front*bell(Math.abs(x)-29,12)
    v+=lip*1.8*bell(Math.abs(x)-23,11)
    if(y>338)v-=smooth(y,338,350)*8
    const light=1-.34*bell(y-151,38)*front-.24*smooth(y,307,350)
      -.16*bell(y-229,10)*bell(Math.abs(x)-22,12)*front
    return [vertex,u,v,light]
  })
}

function neck(){
  return solid([[240,162,334,74],[276,160,350,82],[300,162,355,87],
    [320,165,356,87],[346,169,349,83],[374,171,341,81],
    [403,175,329,75],[432,170,328,72],[476,166,330,72]],
  (x,y,f,c)=>{
    const muscle=bell(f-(200+.58*(y-300)),18)*smooth(y,272,343)*3
    return [point(x+Math.sign(x)*muscle,y,f),Math.min(316,f+6),Math.min(311+.27*(f-170),y)+.29*Math.max(0,y-323),.86-.18*smooth(c,0,1)]
  },48)
}

function collar(){
  return solid([[359,169,338,79],[360,153,346,88],[365,150,350,91],
    [399,138,364,105],[405,134,370,108],[408,136,367,106],
    [410,141,361,100],[438,132,377,111],[464,136,376,111],[485,141,365,103]],
    (x,y,f,c)=>{
      const fold=smooth(y,365,405)*(1-smooth(y,422,461))
      const lapel=bell(c-.61,.28)
      const opening=smooth(c,.7,1)
      const drop=(30*c+19*smooth(c,0,.96)+28*fold*lapel+29*opening)*(1-smooth(y,398,485))
      const u=169+(f-143)*.39
      const v=372+.97*(u-174)+.57*(y-359)
      const light=(y===410?.38:.89)-.28*smooth(y,417,472)
      const edge=smooth(y,361,407)*(1-smooth(y,408,424))
      return [point(x*(1+.14*edge*lapel),y+drop,f-12*opening+edge*lapel*16),u,v,light]
    },64)
}

function cap(){
  return solid([[5,228,322,29],[9,208,350,60],[18,180,362,85],[33,146,369,104],
    [48,126,371,115],[57,118,374,119],[71,113,383,120],[84,111,390,119],
    [92,111,394,120],[100,113,398,119],[103,114,398,118],[105,112,401,121],
    [124,112,405,122],[132,111,405,122],[135,116,401,119]],(x,y,f,c,_,a)=>{
    const dy=-25*c*smooth(y,45,119)
    const ripple=(Math.sin(7*a+y/21)*2+Math.sin(13*a-y/16))*smooth(y,8,43)
    const u=Math.min(378,264+(f-264)*.93)
    return [point(x+ripple*Math.sin(a),y+dy+5-4*smooth(y,16,122),f+ripple*c),u,Math.max(18,y+dy-3),y>132?.65:1]
  },64)
}

function visor(){
  const points=[],uv=[],indices=[],tones=[]
  // Curved bill with a rolled edge and a shaded underside.
  const edge=[[0,0],[.4,0],[.82,0],[.99,1],[1,3],[.99,6],[.76,7],[0,7]]
  const n=edge.length
  for(let i=0;i<=40;i++){
    const t=i/20-1,x=t*112
    const from=324-34*t*t,to=345+116*Math.sqrt(1-t*t)
    edge.forEach(([s,thick],j)=>{
      const f=from+s*(to-from)
      const y=97+30*t*t+s*14+thick
      points.push(point(x,y,f))
      uv.push((279+157*s)/512,1-(116+Math.abs(t)*6)/512)
      const light=j>=5?.31:j===4?.7:1
      tones.push(light,light,light)
      if(i){
        const k=i*n+j,l=i*n+(j+1)%n
        indices.push(k-n,k,l-n,k,l,l-n)
      }
    })
  }
  return meshData(points,uv,indices,tones)
}

function shades(map){
  const wires=[],lenses=[]
  function wire(points,r){
    wires.push(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,r*unit,7,false))
  }
  for(const s of [-1,1]){
    const loop=[]
    for(let i=0;i<44;i++){
      const a=tau*i/44,u=Math.cos(a),v=Math.sin(a)
      loop.push(point(s*(53+40*u-3*v),180+32*v-5*u,403-32*u+v))
    }
    wires.push(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),48,1.65*unit,7,true))
    const centre=point(s*54,181,410)
    const points=[centre],indices=[]
    for(let i=1;i<=5;i++){
      loop.forEach((p,j)=>{
        const k=points.length,l=i*44+1-44+(j+1)%44
        const t=i/5,q=centre.clone().lerp(p,t)
        q.z-=unit*5*t*(1-t)
        points.push(q)
        if(i===1)indices.push(0,k,l)
        else indices.push(k-44,k,l,l,l-44,k-44)
      })
    }
    if(s===-1)indices.reverse()
    const g=new T.BufferGeometry().setFromPoints(points)
    g.setIndex(indices);g.computeVertexNormals()
    lenses.push(g)
    wire([point(s*92,170,372),point(s*108,168,331),point(s*117,175,272),
      point(s*116,177,222),point(s*107,192,213)],2.2)
  }
  for(const y of [154,173])wire([point(-21,y+4,429),point(0,y,434),point(21,y+4,429)],1.85)
  const metal=new T.MeshStandardMaterial({color:0x958060,metalness:.48,roughness:.31})
  const glass=new T.MeshPhongMaterial({color:0x27251e,specular:0x6c6a60,shininess:41,side:T.DoubleSide})
  // Reflect a soft horizon and sky in both convex lenses. No second
  // camera or environment capture is needed when the head moves.
  glass.onBeforeCompile=shader=>{
    shader.uniforms.profile={value:map}
    shader.fragmentShader='uniform sampler2D profile;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float sky = smoothstep(-0.18,0.62,ray.y);
      vec2 lens = vec2(389.+ray.x*11.,512.-(178.-ray.y*17.));
      vec3 reflection=texture2D(profile,lens/512.).rgb;
      float glint = pow(max(0.,dot(ray,normalize(vec3(.46,.28,-.86)))),60.);
      outgoingLight = outgoingLight*.28 + reflection*.68 + vec3(.013,.019,.024)*sky + vec3(.14,.17,.18)*glint;
      #include <opaque_fragment>`)
  }
  return [new T.Mesh(mergeGeometries(wires),metal),new T.Mesh(mergeGeometries(lenses),glass)]
}

export function driverHead(map){
  const surface=mergeGeometries([head(),neck(),cap(),visor()])
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,
    color:new T.Color().setScalar(.39),emissiveMap:map,emissive:0xffffff,emissiveIntensity:.61})
  // Sample adjacent skin under the raised frames instead of doubling
  // the original wire and lenses. Share the sample with the fill light.
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 px = vec2(vMapUv.x, 1.0-vMapUv.y)*512.;
      float wire = abs(px.y - (179.-.074*(px.x-240.)));
      float strip = (1.-smoothstep(5.,10.,wire))*smoothstep(235.,245.,px.x);
      vec4 cloth = texture2D(map,vMapUv);
      vec4 below = texture2D(map,vMapUv - vec2(0.,.029));
      float edge = smoothstep(394.,416.,px.x);
      float socket = smoothstep(328.,351.,px.x)*smoothstep(130.,148.,px.y)
        *(1.-smoothstep(218.-17.*edge,232.-13.*edge,px.y));
      float shadow=abs(px.y-(177.+.32*(px.x-299.)));
      float line=(1.-smoothstep(5.,11.,shadow))*smoothstep(292.,321.,px.x);
      strip=max(strip,line)*(1.-smoothstep(342.,362.,px.x));
      vec2 uvSkin = vec2(304.+(px.x-350.)*.39,207.+(px.y-145.)*.58);
      vec4 skin = texture2D(map,vec2(uvSkin.x,512.-uvSkin.y)/512.);
      // The atlas is a side view. Remap the top of the nose to a strip
      // of skin so the dark border of the original lens cannot cross it.
      vec4 tint = mix(mix(cloth,below,strip),skin,socket);
      vec4 bridge=texture2D(map,vec2(414.+.34*(px.x-414.),512.-(216.+.25*(px.y-208.)))/512.);
      tint=mix(tint,bridge,smoothstep(396.,416.,px.x)*smoothstep(171.,198.,px.y)*(1.-smoothstep(211.,224.,px.y)));
      diffuseColor *= tint;
    `).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= tint.rgb * vColor.rgb;')
  }
  const face=new T.Mesh(surface,material)
  face.name='chauffeur'
  face.add(...shades(map))
  const neckline=new T.Mesh(collar(),material)
  face.add(neckline)
  face.position.set(-.395,1.381,.413)
  neckline.name='collar'
  return face
}
