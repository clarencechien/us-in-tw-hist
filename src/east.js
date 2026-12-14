import {air,south,strips,roofs,bend,westBank,clearings,ovals,sidePaths,boundaries,openGround,detail,west,southeast} from './footprints.js'
import {locate} from './routes.js'
import {random} from './terrain.js'

// Paint the large, flat features once into the landscape atlas. Retain a
// single level surface at the intersections of the curved taxiways.
export function paintEast(c,stroke){
  const r=random(461)
  // Drainage lines and field boundaries visible on the airport crop.
  c.save()
  for(const line of [[[0,47],[26,65],[68,52],[85,58]],[[7,161],[31,147],[79,159],[80,180],[92,201]],
      [[14,180],[82,180],[130,179],[158,170],[166,191],[189,199]],[[29,68],[42,130],[46,180]],
      [[66,55],[67,101],[81,146],[83,199]],[[124,38],[142,115],[133,152]],
      [[214,0],[215,23],[230,57],[220,91],[208,124]],[[161,19],[174,68],[210,89],[255,103]]]){
    stroke(line.map(p=>air(...p)),8,'#b9b18b')
  }
  c.restore()
  c.save()
  c.beginPath()
  for(const [x,y] of [[3,86],[155,2],[187,62],[252,195],[205,225],[77,163],[3,163]])
    c.lineTo(...south(x,y))
  c.closePath()
  c.clip()
  c.translate(...south(100,100))
  c.rotate(-.597)
  const tones=['#84915f','#949757','#777f49','#a3a564','#869158','#767d52']
  for(let x=-1700;x<1800;x+=91){
    for(let z=-1800;z<1800;){
      const h=126+r()*260
      c.fillStyle=tones[Math.floor(r()*tones.length)]
      c.fillRect(x,z,87,h-4)
      z+=h
    }
  }
  c.restore()
  for(const points of [[[39,140],[168,48],[215,130],[254,184]],[[3,164],[97,160],[166,119],[224,207]],[[4,178],[93,176]],[[141,215],[221,162]]]){
    stroke(points.map(p=>south(...p)),9,'#b0a588')
  }
  c.save()
  c.translate(...air(0,207.5))
  c.rotate(.046)
  c.fillStyle='#8b955d'
  c.fillRect(-1370,-115,2720,514)
  for(let i=0;i<460;i++){
    c.fillStyle=i%2?'#54553418':'#d5d29618'
    c.fillRect(-1290+r()*2490,-105+r()*478,r()*203,3+r()*12)
  }
  c.restore()
  c.save()
  function fill(outline,colour){
    c.beginPath()
    for(const p of outline)c.lineTo(...p)
    c.closePath()
    c.fillStyle=colour
    c.fill()
  }
  for(const poly of clearings)fill(poly,'#818557')
  for(const path of sidePaths){
    stroke(path,14,'#7d755d')
    stroke(path,8,'#c2b699')
  }
  for(const [i,oval] of ovals.entries()){
    fill(oval,i?'#827f50':'#76834e')
    stroke(oval,i?8:13,'#c7b798')
  }
  // A darker continuous strip is visible below the rectangular parcels.
  fill(openGround,'#5f7149')
  for(const [x,y,w,h,colour] of [[118,62,48,59,'#85895c'],[169,63,56,14,'#9e9666'],[169,81,56,41,'#848355']]){
    fill([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>detail(...p)),colour)
  }
  for(const path of boundaries)stroke(path,7,'#c2af8b')
  c.lineCap='round'
  for(const [w,path] of strips.slice(1)){
    const xy=path.map(p=>air(...p))
    stroke(xy,w+13,'#a6a27c')
    stroke(xy,w,'#c3bda7')
  }
  c.restore()
}

export function buildEast(phase,{box,site,tree,parked,sign}){
  const r=random(1969)
  function link(x1,z1,x2,z2,w,tone,y=.025,h=.1){
    box((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),h,w,tone,Math.atan2(z1-z2,x2-x1))
  }
  const [a,,b]=strips[0][1].map(p=>air(...p))
  // Reinforce narrow joins over the low-resolution basin texture.
  for(const [w,points] of strips.slice(1)){
    const xy=points.map(p=>air(...p))
    for(let j=1;j<xy.length;j++)link(...xy[j-1],...xy[j],w,'#c9c5b4',-.085,.08)
  }
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
  const span=Math.hypot(b[0]-a[0],b[1]-a[1])
  const runway=site(...a,0,angle)
  runway.block(span/2,.08,0,span,.3,57,'#afa998')
  for(const side of [-1,1])runway.block(span/2,.24,side*27,span,.03,1.3,'#e6e0ca')
  for(let i=40;i<span-35;i+=53)runway.block(i,.25,0,27,.045,1.55,'#eee7d5')
  for(const x of [20,span-20])for(let i=0;i<8;i++)
    runway.block(x,.25,(i-3.5)*5.5,24,.05,3.1,'#e9e2cf')
  // The strong patch crosses the horizontal seam at the south apron.
  // The terminal and hangar elevations remain illustrative.
  const [ax,az]=west(210,252)
  box(ax,-.068,az,202,.16,111,'#b1aa98')
  link(...west(168,245),...west(189,257),26,'#c4bda9',-.04)
  link(...west(241,244),...west(246,263),21,'#c4bda9',-.04)
  box(2870,-.055,1062,857,.22,168,'#a9a18b')
  for(let j=0;j<12;j++)box(2470+j*68,.065,1062,.34,.03,166,'#767468')
  for(let j=0;j<5;j++)box(2870,.065,1000+j*31,852,.03,.25,'#878275')
  link(2850,968,2850,1040,95,'#b5ad99')
  for(const x of [2550,2626,3100,3176]){
    const hangar=site(x,1172,0,0)
    hangar.block(0,5.3,0,67,11,51,'#aaa89a')
    for(const side of [-1,1]){
      hangar.block(0,5.25,side*25.55,62,10.48,.23,'#686e67')
      for(let j=-5;j<=5;j++)hangar.block(j*5.61,5.33,side*25.77,.22,10.63,.27,'#4d524f',true)
      hangar.block(0,11.94,side*13.12,69,.55,27.1,'#a8a99f',false,side*.106)
    }
    hangar.block(0,11.55,0,66,1.9,23,'#888878')
  }
  const terminal=site(2890,1203,0,0)
  const {block,panel}=terminal
  block(0,4,0,96,8.45,21,'#cdbf9f')
  block(0,8.42,0,98,.64,23.8,'#c4beab')
  block(0,.07,18,108,.26,15,'#c8bca6')
  for(let i=-8;i<=8;i++){
    for(const y of [2.13,6.05])panel('wall1',i*5.6,y,10.55,5.6,3.93,'#d8d7c7')
    block(i*5.6-2.8,4.12,10.77,.3,8.33,.72,'#e1d9bf')
    if(Math.abs(i)<=5){
      block(i*5.6,2.12,16.68,.36,4.28,.36,'#d6cfba')
      block(i*5.6,2.12,17.01,.075,4.03,.07,'#887d6b',true)
    }
  }
  block(0,4.13,12.16,98,.34,4.94,'#eee2c9')
  block(0,4.16,14.6,65,.44,7.38,'#dbd1b8')
  block(0,4.24,18.3,65,.48,.21,'#94765c')
  block(0,1.89,10.72,15.4,3.48,.25,'#344848')
  for(let i=-4;i<=4;i++)block(i*1.86,1.92,10.9,.12,3.54,.13,'#cec8b1',true)
  block(0,13,0,9.3,10,9.3,'#c5bba0')
  for(const [y,w] of [[17.9,14.4],[21.8,14.9]])block(0,y,0,w,.54,w,'#ded7bd')
  block(0,19.82,0,12,3.32,12,'#415458')
  for(let k=-3;k<=3;k++)for(const side of [-1,1]){
    block(k*2,19.8,6.1*side,.18,3.4,.23,'#d7d2bd')
    block(6.1*side,19.8,k*2,.23,3.4,.18,'#d7d2bd')
  }
  if(phase===5){
    block(0,5.09,18.25,16.1,1.55,.19,'#dcc6a3')
    sign('臺 北 航 空 站','',2890,5.1,1221.38,16,1.41,0,'#385657')
  }
  for(const s of [-1,1]){
    for(const j of [0,1,2,3]){
      const x=2889+s*(27+j*10)
      safeTree(x,0,1250,8+r()*3)
      if(j>=2)tree(x,0,1204,9+r()*4,r())
    }
    block(s*45,.36,16.45,4.5,.58,1.4,'#8b806b')
    block(s*45,.89,16.45,4.31,.59,1.31,'#627146')
  }
  for(let j=-18;j<=18;j++)block(j*2.9,.208,18,.03,.012,14.92,'#948a75',true)
  for(const x of [2845,2856,2927])if(phase>=2)parked(x,.17,1224,Math.PI*.5)
  for(let j=0;j<31;j++){
    const x=2835-j*12.8
    const z=1215
    box(x,1.02,z,.17,2.18,.17,'#766f61')
    for(const y of [.44,1.01,1.67,2])box(x-6.4,y,z,12.82,.034,.034,'#655d50',0,0,true)
    if(j%6===1)tree(x,0,1219,6+r()*3,r())
  }
  // Keep banks irregular at a distance without adding generic city blocks.
  for(const bank of [westBank,bend.slice(2)])for(let j=1;j<bank.length;j++){
    const [x,z]=bank[j-1],[u,v]=bank[j]
    for(let i=0;i<36;i++){
      const t=r(),s=(r()<.5?-1:1)*(60+r()*51)/Math.hypot(u-x,v-z)
      const px=x+(u-x)*t-(v-z)*s,pz=z+(v-z)*t+(u-x)*s
      if(pz<440&&r()<.61)safeTree(px,0,pz,6+r()*12)
    }
  }
  if(phase<2)return
  for(const line of [...boundaries,...ovals]){
    for(let j=1;j<line.length;j++)link(...line[j-1],...line[j],line.length>40?7:4.5,'#c3b496',-.1)
  }
  // Shallow field ridges and the diagonal path on the enlarged crop.
  // No buildings or tree rows inside the unclassified dark area.
  for(let i=0;i<5;i++)link(...detail(119,67+i*11),...detail(165,68+i*11),.7,'#64683d',-.06)
  for(let i=0;i<11;i++){
    const a=detail(40+i*5,141+i*4.4)
    safeTree(a[0]-6,0,a[1]+13,r()*5+5)
  }
  for(const line of sidePaths.slice(0,5)){
    for(let i=0;i<42;i++){
      const j=Math.floor(r()*(line.length-1)),[x,z]=line[j],[u,v]=line[j+1],t=r()
      const px=x+(u-x)*t-10,pz=z+(v-z)*t-10
      if(pz<1350&&px>1490)safeTree(px,0,pz,5+r()*5)
    }
  }
  // Break up the continuous repeating field texture with yard surfaces,
  // footpaths and vegetation at the edges of the observed roof groups.
  for(const [x,z,w,d] of [[3850,4856,242,86],[3884,5050,271,310],[4115,4889,163,85],[3320,5160,780,318]]){
    box(x,-.22,z,w,.11,d,'#8c875e')
  }
  for(const [u,v,a,b] of [[99,182,99,225],[113,195,113,228],[129,195,129,230],
      [95,195,143,195],[96,227,134,227],[3,212,99,212],[21,225,96,225],[6,232,98,232]]){
    link(...south(u,v),...south(a,b),6,'#afa186',-.07,.06)
  }
  function safeTree(x,y,z,h){
    const q=locate(x,z,24)
    if(!q||q.gap>q.half+3)tree(x,y,z,h,r()*3)
  }
  for(const [u,v,a,b] of [[93,185,94,226],[136,193,149,241],[65,187,78,193],[175,124,209,164],[102,231,115,251],[28,190,92,187],[10,205,73,206],[175,70,221,137]]){
    const p=south(u,v),q=south(a,b)
    for(let j=0;j<40;j++){
      const f=r()
      safeTree(p[0]+(q[0]-p[0])*f+r()*13,0,p[1]+(q[1]-p[1])*f+r()*12,7+r()*7)
    }
  }

  // Secondary roof bands are kept as simple volumes. Trace only the
  // orientation and extent of the groups, not the use of individual sheds.
  function band(x1,y1,x2,y2,width,project=south){
    const [x,z]=project(x1,y1),[u,v]=project(x2,y2)
    const w=Math.hypot(u-x,v-z)
    // These coarse roof strokes cross some of the approximate street axes.
    // Clip beside roads in world space before adding the two roof slopes.
    const {block}=site(x,z,0,Math.atan2(z-v,u-x))
    const count=Math.ceil(w/5),step=w/count
    let start=0
    for(let i=0;i<=count;i++){
      const t=(i+.5)/count
      const road=locate(x+(u-x)*t,z+(v-z)*t,36)
      if(i<count&&(!road||road.gap>road.half+width*.54+4))continue
      const span=(i-start)*step,mid=(i+start)*step/2
      start=i+1
      if(span<10)continue
      block(mid,2.8,0,span,6,width,'#867962')
      const panels=Math.ceil(span/29),pitch=span/panels
      for(const s of [-1,1]){
        block(mid,5.48,width*.51*s,span,.21,.48,'#625e52')
        for(let n=0;n<panels;n++){
          const tone=['#aaa390','#b6afa1','#bdb4a0','#b0a992'][(n+Math.floor(w))%4]
          block(mid+(n+.5-panels/2)*pitch,6.4,width*.255*s,pitch+.08,.44,width*.55,tone,false,s*.15)
        }
      }
    }
  }
  // Narrow east-west roofs visible just south and east of the airport.
  for(const row of [[63,67,88,66,15],[65,71,96,70,14],[65,77,90,76,12],
    [61,95,94,94,13],[70,102,94,101,11],[32,137,53,136,11],[67,141,89,140,14]]){
    band(...row,southeast)
  }
  for(const row of [[174,76,209,119,18],[183,68,218,111,18],[192,60,226,103,23],[201,57,235,99,25],
    [212,56,244,96,22],[222,56,251,90,20],[131,157,157,138,16],[147,179,181,154,22],
    [163,194,192,173,21],[187,185,215,164,20],[7,208,39,209,13],[45,210,89,211,14],
    [8,218,47,219,12],[58,219,92,220,14],[5,236,55,236,16],[60,236,95,235,15]])band(...row)

  // Trees and utility wires line the shoulder clear of the driveable lane.
  for(let j=0;j<11;j++){
    const x=3887,z=4810+25*j
    safeTree(x+4+r()*6,0,z+10,7+r()*4)
    box(x,3.23,z,.2,6.5,.2,'#685643')
    box(x,6.15,z,1.53,.14,.16,'#514a40',0,0,true)
    for(const off of [-.52,.52]){
      box(x+off,6.35,z,.11,.23,.11,'#d8d5b9',0,0,true)
      if(j===10)continue
      for(let k=0;k<4;k++){
        const f=(k+.5)/4
        box(x+off,6.46-.59*Math.sin(Math.PI*f),z+f*25,.035,.035,6.3,'#41372c',0,.072*Math.cos(Math.PI*f),true)
      }
    }
  }
  for(const [i,[u,v,a,b]] of roofs.entries()){
    const [x,z]=south(u,v),[x2,z2]=south(a,b)
    const length=Math.hypot(x2-x,z2-z),depth=9.6
    const yaw=Math.atan2(z-z2,x2-x)
    const midX=(x+x2)/2,midZ=(z+z2)/2
    const row=site(midX,midZ,0,yaw)
    const tone=['#71685b','#7b5e50','#6e665f','#856b58'][i%4]
    row.block(0,1.47,0,length,3.26,depth,'#a46148')
    row.block(0,.065,0,length+1,.19,13,'#af9f82')
    for(let j=0;j<5;j++)row.block(0,3.14+j*.21,0,length,.23,depth-1.77*j,'#8b5543')
    row.block(0,4.28,0,length+.75,.28,.34,'#5f5344')
    link(x,z,x2,z2,20,'#a69a81',-.11,.06)
    const n=Math.round(length/5.7),bay=length/n
    for(const side of [-1,1]){
      const {block,panel,at}=site(midX,midZ,0,yaw+(side<0?Math.PI:0))
      block(0,3.57,2.72,length+.72,.21,5.66,tone,false,.21)
      panel('tile',0,3.695,2.72,length+.75,5.65,'#bcb6ab',.21-Math.PI/2)
      block(0,2.96,5.48,length+.78,.15,.19,'#524335',true)
      const front=i===1&&side<0
      block(0,.032,6.36,length,.08,3.04,'#b2a185')
      for(let j=0;j<n;j++){
        const t=(j+.5)*bay-length/2
        panel('wall0',t,1.58,4.823,bay,2.91,['#d8ccc0','#ecd6bb','#ced2c5'][j%3])
        const low=front?.58:.83
        const wall=t-bay*.13
        block(wall,low/2,7.18,bay*.71,low,.2,'#9b5c43',true)
        block(wall,low,7.18,bay*.72,.103,.3,'#bba88d',true)
        block(t-.43*bay,.59,7.18,.32,1.18,.32,'#8c5644',true)
        if(j%3!==1){
          if(i===1||j%5===0)tree(...at(wall,.15,6.61),1.1+r()*.62,r())
          block(wall,.16,6.62,1.52,.3,.7,'#a87b5b',true)
        }
        block(t-bay*.5,1.58,4.89,.15,3.03,.24,'#81503f',true)
        block(t+bay*.29,.21,5.05,bay*.29,.19,.49,'#afa089',true)
        if(front){
          block(t-1.42,1.04,4.94,1.59,.12,.26,'#ad9c85',true)
          block(t+1.62,2.79,5.12,1.92,.1,.69,'#706357',true,.23)
          if(j%3===0){
            block(t-.23,1.36,5.68,.08,2.8,.09,'#6b5441',true)
            block(t+.77,1.62,5.74,1.57,.045,.04,'#645241',true)
            block(t+.45,1.24,5.74,.92,.73,.023,'#c6b493',true)
          }
        }
        if(j%4===2){
          block(t,2.72,5.59,bay,.13,1.75,'#747a71',true,.18)
          safeTree(...at(t,0,9.4),5+r()*4)
        }
      }
      const end=site(midX+Math.cos(yaw)*length*.5*side,midZ-Math.sin(yaw)*length*.5*side,0,yaw+side*Math.PI/2)
      for(let j=-1;j<=1;j+=2)end.panel('brick',j*2.39,1.58,.042,4.8,3)
      end.block(0,1.67,.1,.16,3.4,.23,'#846049',true)
      end.block(0,2.89,.36,10,.19,.84,'#624737',true)
    }
  }
}
