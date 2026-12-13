import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {batchJeep,saloonGeometry,distantSaloon} from '../src/coachwork.js'

test('one painted mesh per rigid assembly preserves wheel pivots and geometry',async()=>{
  const bytes=await readFile(new URL('../src/assets/jeep.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const original=scene.children.map(part=>({
    name:part.name,position:part.position.clone(),indices:part.children.reduce((n,m)=>n+m.geometry.index.count,0)
  }))
  batchJeep(scene,null)
  assert.equal(scene.children.length,10)
  for(const {name,position,indices} of original){
    const part=scene.getObjectByName(name)
    assert.ok(part.position.equals(position))
    assert.equal(part.children.length,1)
    const {geometry}=part.children[0]
    assert.equal(geometry.index.count,indices)
    for(const key of ['color','uv','normal']){
      const attr=geometry.getAttribute(key)
      assert.equal(attr.count,geometry.attributes.position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
  }
})

test('the shared saloon fits a lane and keeps all three projected views on the sheet',()=>{
  const geo=saloonGeometry()
  geo.computeBoundingBox()
  const {max,min}=geo.boundingBox
  assert.equal(min.y,0)
  assert.ok(max.y>1.45&&max.y<1.7)
  assert.ok(max.x-min.x<1.9&&max.z-min.z<4.6)
  assert.ok(geo.attributes.uv.array.every(coord=>coord>0&&coord<1))
  assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count))
  assert.ok(geo.index.count/3<750)
  const far=distantSaloon()
  assert.ok(far.index.count<geo.index.count/10)
  assert.ok(far.attributes.uv.array.every(n=>n>0&&n<1))
  assert.ok(far.index.array.every(i=>i<far.attributes.position.count))
})
