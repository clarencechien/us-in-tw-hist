import test from 'node:test'
import assert from 'node:assert/strict'
import {layers,sites,siteFor,frameTiles,coronaFrame} from '../src/aerial.js'
import {captions} from '../src/flight.js'
import {circuit} from '../src/tour.js'
import {photos} from '../src/photoLinks.js'

test('all air captions and tour stops link to the photo index',()=>{
  const used=new Set()
  const names=[...captions.map(c=>c[1]),...[0,2,5].flatMap(phase=>circuit(phase).map(s=>s.name))]
  for(const name of names){
    const site=siteFor(name)
    assert.ok(site,name)
    used.add(site.id)
  }
  assert.equal(used.size,sites.length)
  assert.equal(siteFor('三張犁・四四南村').id,'sisi')
  assert.equal(siteFor('松山機場').id,'airport')
  assert.notEqual(siteFor('松山街'),siteFor('松山機場'))
  for(const s of sites){
    assert.ok(s.photos.length && s.description && s.anchor)
    for(const [title,url] of s.photos){
      assert.ok(title)
      assert.match(url,/^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[a-f0-9]{40}\//)
    }
  }
  assert.equal(new Set(sites.flatMap(s=>s.photos)).size,Object.keys(photos).length)
})

test('compare two 1965 sources at the same point, skip out-of-bounds layers',()=>{
  for(const s of sites){
    for(const l of layers.slice(0,2)){
      assert.ok(l.contains(s))
      const params=new URLSearchParams(new URL(l.map(s,s.zoom)).hash.slice(1))
      assert.equal(params.get('o'),l.id)
      assert.equal(params.get('ll'),[s.lat,s.lon].join(','))
      assert.equal(params.get('op'),'100')
    }
    for(let z=14;z<=18;z++){
      const tiles=frameTiles(s,z,layers[0])
      assert.ok(tiles.length>=6 && tiles.length<=9)
      assert.ok(tiles[0].left<=0 && tiles[0].top<=0)
      assert.ok(tiles.at(-1).left>=49.99 && tiles.at(-1).top>=33.33)
    }
  }
  assert.ok(!layers.at(-1).contains(siteFor('陽明山公園')))
  assert.ok(layers.at(-1).contains(siteFor('松山機場')))
  assert.match(layers[0].tile(16,123,456),/Image_Ortho_1965\/16\/456\/123$/)
  assert.match(layers[1].tile(16,123,456),/Taipei_aerialphoto_1965-png-16-123-456$/)
})

test('1969 satellite links use only matching Taipei catalogue entries',()=>{
  assert.equal(coronaFrame(siteFor('松山機場')).id,'tw69_r7012_c13724')
  assert.equal(coronaFrame(siteFor('四四南村')).id,'tw69_r7014_c13724')
  assert.equal(coronaFrame(siteFor('山仔后')),null)
  assert.equal(sites.filter(coronaFrame).length,12)
})
