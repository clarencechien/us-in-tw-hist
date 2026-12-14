import test from 'node:test'
import assert from 'node:assert/strict'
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
  for(const [name,kind,d] of [['松山機場','forecourt',57],['四四南村','alley',93]]){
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
        block(){},panel(key){panels.add(key)},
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
