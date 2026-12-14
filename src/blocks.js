// A layout in local metres, not a cadastral survey. The envelopes are deliberately
// broad: interpolate neighbourhoods, not rows of houses along the tour spline.
// [centre east, south, east radius, south radius, early strength, late strength]
import {eastSite} from './footprints.js'
import {CatmullRomCurve3,Vector3} from 'three'
import {waterways,height} from './region.js'
import {random,ground} from './terrain.js'
import {locate} from './routes.js'

const centres=[
  // Dadaocheng, walled city, Bangka, Zhongshan and the southern suburbs
  [-1220,2130,1440,1660,1.16,1.32],[-960,3630,1760,1600,1.21,1.36],
  [-1940,4320,1210,1780,1.15,1.32],[-1380,5410,1300,1240,.54,.88],
  [225,2530,1810,1750,.83,1.16],[300,4250,1520,1660,.75,1.03],
  [330,5570,1120,1350,.49,.88],[890,6570,860,919,.4,.66],
  [-1510,720,982,1040,.32,.73],[-1320,-80,815,980,.21,.45],
  // Eastern expansion and former villages along the railway
  [1620,2330,2020,1200,.25,.79],[2060,3700,2340,1440,.26,.74],
  [1720,5110,1540,1280,.25,.69],[3680,4690,1020,650,.14,.56],
  [4260,2460,1910,1500,.19,.48],[5410,2470,1330,1110,.6,.89],
  [7050,2340,1530,770,.23,.46],[8320,2460,1030,840,.45,.73],
  [9950,2580,1200,740,.18,.45],[1340,665,800,870,.16,.42],
  // Northern settlements, hot springs and the residential terraces
  [-60,-2140,1130,1050,.66,.95],[-460,-1150,990,740,.27,.53],
  [270,-3160,1050,960,.32,.6],[580,-4830,1080,1000,.27,.59],
  [-945,-4510,1130,1000,.24,.46],[-2010,-6050,1150,1240,.33,.68],
  [-1850,-6820,940,750,.56,.75],[-3320,-5380,1320,780,.23,.44],
  [-5160,-5980,1330,910,.28,.49],[-1760,-3020,1320,1090,.18,.37],
  [-2990,-2320,990,850,.2,.38],[2070,-6980,730,520,.15,.63],
  // Dazhi, Neihu, Jingmei and Muzha
  [2160,-890,1360,740,.28,.51],[4200,-660,1060,920,.18,.41],
  [5730,-810,1400,920,.26,.48],[6700,-1100,1160,860,.42,.65],
  [8230,-1100,1230,980,.2,.41],[9740,-520,870,790,.16,.35],
  [1750,7700,1100,1120,.23,.46],[1550,9300,1150,950,.42,.67],
  [3140,9560,1360,740,.24,.39],[4740,9370,1160,980,.41,.62],
  [6220,8740,1030,860,.18,.36]
]

// Buffer the same smoothed banks as the terrain texture. Bucket each sample
// once so rejecting a parcel near water never scans the whole river.
const banks=new Map()
const key=(x,z)=>Math.floor(x/128)+4096*Math.floor(z/128)
for(const [width,path] of waterways){
  const curve=new CatmullRomCurve3(path.map(([x,z])=>new Vector3(x,0,z)))
  for(const {x,z} of curve.getPoints(1600)){
    const k=key(x,z),radius=width/2+32
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const id=k+i+j*4096
      if(!banks.has(id))banks.set(id,[])
      banks.get(id).push([x,z,radius*radius])
    }
  }
}
export function riverside(x,z){
  return banks.get(key(x,z))?.some(([a,b,s])=>(x-a)**2+(z-b)**2<s)??false
}
export function protectedLot(x,z){
  return Math.abs(x)<1130&&Math.abs(z)<1260 ||
    !!eastSite(x,z) ||
    Math.abs(x+668)<142&&Math.abs(z-3020)<76 ||
    Math.abs(x+667)<531&&Math.abs(z-2946)<41 ||
    Math.abs(x-8320)<314&&Math.abs(z-2507)<22 ||
    Math.abs(x-8320)<41&&Math.abs(z-2472)<28 ||
    Math.abs(x+1090)<81&&Math.abs(z-3690)<90 ||
    Math.abs(x+1433)<34&&Math.abs(z-3138)<28 ||
    Math.abs(x+2290)<65&&Math.abs(z-4640)<54 ||
    Math.abs(x+1780)<158&&Math.abs(z+6886)<55 ||
    Math.abs(x-3633)<110&&Math.abs(z-4834)<60 ||
    Math.abs(x-1100)<165&&Math.abs(z-6160)<200 ||
    Math.abs(x-2100)<333&&Math.abs(z+6985)<152
}

// Different bearings for the city, piedmont and river valleys. Clip blocks at
// sector boundaries so lots from two differently aligned grids cannot overlap.
const sectors=[
  [-2820,930,390,6020,-.035], [930,5110,390,6020,-.105],
  [5110,11000,390,4020,.061],[-2640,2710,6020,8620,-.15],
  [400,7190,8620,10500,.18],[-2560,1560,-3810,390,-.18],
  [-6780,-2560,-3810,390,.38],[-6770,-950,-7800,-3810,.16],
  [-950,1560,-6310,-3810,.057],[1560,2880,-7570,-6300,0],
  [1560,5060,-2600,390,.17],[5060,10870,-2600,390,.046]
]
export function planCity(phase,emit){
  const growth=[0,0,.39,.39,.68,1][phase]
  for(const [left,right,top,bottom,angle] of sectors){
    const co=Math.cos(angle),si=Math.sin(angle)
    const cx=(left+right)/2,cz=(top+bottom)/2
    const extentX=(right-left)*co/2+(bottom-top)*Math.abs(si)/2
    const extentZ=(bottom-top)*co/2+(right-left)*Math.abs(si)/2
    const peaks=centres.filter(([x,z,w,d])=>x+w>left&&x-w<right&&z+d>top&&z-d<bottom)
    const seed=Math.imul(left,971033)^Math.imul(top,593)
    const layout=random(seed)
    for(let b=-extentZ;b<extentZ;){
      const depth=43+layout()*18
      const row=layout()
      for(let a=-extentX+row*85;a<extentX;){
        const width=73+layout()*54
        const x=cx+(a+width/2)*co+(b+depth/2)*si
        const z=cz+(b+depth/2)*co-(a+width/2)*si
        a+=width
        if(x<left||x>right||z<top||z>bottom||Math.abs(x)<1060&&Math.abs(z)<1195)continue
        const terrace=left===1560&&top<-6000
        const elev=height(x,z)
        if(terrace?phase<4||Math.abs(elev-347)>8:elev>9)continue
        let intensity=0
        for(const [u,v,w,d,early,late] of peaks){
          const s=1-((x-u)/w)**2-((z-v)/d)**2
          intensity=Math.max(intensity,(early+(late-early)*growth)*s)
        }
        const r=random(seed^Math.imul(Math.floor(x),73856093)^Math.imul(Math.floor(z),19349663))
        if(intensity<.21){
          const road=locate(x,z,185)
          if(road)intensity=Math.max(intensity,(1-road.gap/195)*(.26+.23*growth))
          else if(intensity<=0&&x>-2280&&z>1510&&z<5710&&x<4810)intensity=.075+.15*growth
        }
        // Keep the historic commercial centres compact. Away from them,
        // leave contiguous field parcels between settlements, rather than
        // turning every route into a continuous ribbon of development.
        const core=x<740&&x>-2650&&z>1350&&z<5250
        const fringe=x>1450||z<600||z>6100
        const clusters=.5+.5*Math.sin(x/138+Math.sin(z/235))*Math.cos(z/166)
        const coverage=core||terrace?1:fringe?.43+.53*clusters:.68+.3*clusters
        if(!intensity||r()>Math.min(1,intensity*1.65)*coverage)continue
        const town=intensity>.61
        const dense=intensity>.83
        const industry=!dense&&!terrace&&z>1300&&z<3950&&x>1580&&r()<.17
        const cross=town&&r()<.27
        const bearing=angle+(cross?Math.PI/2:0)
        const frontage=cross?depth:width,span=cross?width:depth
        const cos=Math.cos(bearing),sin=Math.sin(bearing)
        const lane=dense?7.2:town?6:4
        const rows=cross?4:2
        const pitch=(span-lane)/rows
        const count=Math.max(1,Math.floor((frontage-lane)/(industry?27:terrace?26:dense?7+r()*4:town?10+r()*5:14+r()*6)))
        const lot=(frontage-lane)/count
        const within=(u,v,pad)=>u>left+pad&&u<right-pad&&v>top+pad&&v<bottom-pad
        if(!terrace&&elev===0&&!riverside(x,z)&&!protectedLot(x,z)){
          // The ground ribbons meet adjacent blocks at their edges.
          for(const side of [-1,1]){
            const u=x+si*depth/2*side,v=z+co*depth/2*side
            if(within(u,v,0)&&!protectedLot(u,v)&&!riverside(u,v))emit('lane',u,-.15,v,width+.4,.03,lane,angle)
          }
          const u=x+co*width/2,v=z-si*width/2
          if(within(u,v,0)&&!protectedLot(u,v)&&!riverside(u,v))emit('lane',u,-.12,v,lane,.03,depth,angle)
          if(town)emit('yard',x,-.22,z,width,.03,depth,angle)
        }
        const style=r(),base=terrace?347:0
        for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
          const u=(i+.5-count/2)*lot
          const face=j%2===0?-1:1
          const v=(j+.5-rows/2)*pitch
          const px=x+cos*u+sin*v,pz=z-sin*u+cos*v
          if(!within(px,pz,Math.max(lot,pitch)*.52)||protectedLot(px,pz)||riverside(px,pz))continue
          const road=locate(px,pz,48)
          if(road&&road.gap<road.half+(terrace?24:15)+Math.max(lot,pitch)*.48)continue
          const y=height(px,pz)
          if(Math.abs(y-base)>(terrace?4:2))continue
          const garden=terrace||(!town&&!industry)
          const h=terrace?ground(px,pz):y
          if(r()>(industry||terrace?.88:Math.min(.975,.25+intensity*.87))){
            if(r()<.52)emit('tree',px,h,pz,7+10*r(),0,0,r()*3)
            continue
          }
          const w=lot*(garden?.59+r()*.24:1)-.26
          const d=Math.min(pitch-1,terrace?10:garden?8+r()*6:pitch*(.63+r()*.31))
          const shift=face*((pitch-d)*.36-.5)
          const xx=px+shift*sin,zz=pz+shift*cos
          if(protectedLot(xx,zz)||riverside(xx,zz))continue
          const floors=industry?2:terrace?1:dense&&core?1+Math.floor(.64+r()*(1.1+growth*.5)):r()<intensity*.79?2:1
          const flat=!garden&&!industry&&r()<.13+growth*.34+style*.14
          const type=terrace?'bungalow':industry?'shed':flat?'concrete':
            r()*.65+style*.35<.53?'tile':'slate'
          emit(type,xx,h,zz,w,floors*3.45+.38+r()*.58,d,bearing+(face<0?Math.PI:0))
          if(r()<(garden?.67:dense?.08:.23))emit('tree',px-sin*face*pitch*.41,h,pz-cos*face*pitch*.41,6+r()*9,0,0,r()*3)
        }
      }
      b+=depth
    }
  }
}
