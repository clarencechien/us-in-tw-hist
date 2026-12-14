import test from 'node:test'
import assert from 'node:assert/strict'
import {tracePixel} from '../src/trace.js'
import {west,southwest,southeast,detail,openGround,inside,ovals,southCross,runwayJoin} from '../src/footprints.js'
import {buildEast} from '../src/east.js'
import {air,south,bend,roofs,strips,eastSite} from '../src/footprints.js'
import {routes,locate,pose,nearest} from '../src/routes.js'
import {visiblePlaces} from '../src/history.js'

test('crop registration, runway slope and river return match the supplied views',()=>{
  const [x,z]=air(1,236),[u,v]=south(107.6,186.2)
  assert.ok(Math.hypot(x-2908,z-859)<2)
  assert.ok(Math.hypot(u-3831,v-4841)<3)
  const [,centre,end]=strips[0][1].map(p=>air(...p))
  assert.ok(end[0]>centre[0]&&end[1]>centre[1])
  assert.ok(bend[7][1]>bend[13][1]&&bend.at(-1)[1]>end[1])
})

test('both street entrances are reachable and roof footprints clear the road',()=>{
  for(const [name,kind,d] of [['松山機場','forecourt',57],['四四南村','alley',38]]){
    const point=visiblePlaces(5).find(p=>p.name===name)
    const {index}=nearest(point,5)
    assert.equal(routes[index].kind,kind)
    const {x,z}=pose(index,d).position
    assert.equal(eastSite(x,z),kind==='forecourt'?'airport':'sisi')
  }
  for(const [u,v,a,b] of roofs)for(let j=0;j<=50;j++){
    const [x,z]=south(u+(a-u)*j/50,v+(b-v)*j/50)
    const q=locate(x,z,24)
    if(q)assert.ok(q.gap>q.half+5.5,[u,v,j].join(','))
  }
})

test('street geometry contains both facade types and leaves the driving lanes clear',()=>{
  const sample=phase=>{
    const panels=new Set()
    buildEast(phase,{
      site:(x,z,y,angle)=>({
        block(u,h,v,w,height,d){
          if(h!==2.8||height!==6)return
          for(let t=u-w/2;t<=u+w/2;t+=2){
            const q=locate(x+t*Math.cos(angle),z-t*Math.sin(angle),36)
            if(q)assert.ok(q.gap>q.half+d/2,'roof band overlaps '+routes[q.index].name)
          }
        },
        panel(key){panels.add(key)},
        at:(u,h,v)=>[x+u*Math.cos(angle)+v*Math.sin(angle),y+h,z-u*Math.sin(angle)+v*Math.cos(angle)]
      }),
      tree(x,y,z,h){
        if(h<2)return
        const q=locate(x,z,15)
        if(q)assert.ok(q.gap>q.half,'tree in traffic lane at '+[x,z])
      },
      sign(){},parked(){},box(){}
    })
    return panels
  }
  assert.ok(!sample(0).has('wall0'))
  const late=sample(5)
  for(const key of ['wall0','wall1','tile'])assert.ok(late.has(key))
})


test('the local photo overlay projects all four airport crops and the village enlargement',()=>{
  for(const [p,u,v,airport] of [
    [west(103,205),103,205,true],[air(148,212),404,212,true],
    [southwest(210,50),210,306,true],[southeast(0,183),256,439,true],
    [detail(118,60),118,60,false],[detail(228,126),228,126,false]
  ]){
    const [x,y]=tracePixel(p,airport)
    assert.ok(Math.hypot(x-u,y-v)<1e-6)
  }
  assert.equal(strips[0][1][1][1],(runwayJoin[0]+runwayJoin[1])/2)
})

test('the southern street follows the traced junctions and both rings remain open',()=>{
  const index=routes.findIndex(r=>r.name.startsWith('松山南側'))
  assert.ok(index>=0)
  for(const [x,z] of southCross){
    const q=locate(x,z,10)
    assert.ok(q&&q.gap<2)
  }
  for(const ring of ovals)for(const p of ring)assert.equal(eastSite(...p),'open')
})

test('the dark strip on the enlargement is free of village roof rows',()=>{
  assert.ok(inside(...detail(150,160),openGround))
  for(const [u,v,a,b] of roofs)for(let i=0;i<=20;i++){
    assert.equal(inside(...south(u+(a-u)*i/20,v+(b-v)*i/20),openGround),false)
  }
})
