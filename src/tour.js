import {districts} from './region.js'
import {timeline} from './history.js'

// The numbered circuit is an aerial itinerary, independent of the road network.
// The final values give each shot a viewing distance and starting azimuth.
export function circuit(phase){
  const early=phase<2
  const place=(i,story,range,angle,name=districts[i][1])=>{
    const [district,,x,z]=districts[i]
    return {district,name,x,z,story,range,angle}
  }
  const stops=[
    place(0,early?'從敕使街道北望，明治橋通往劍潭山麓。':'沿中山北路向北望，林蔭大道在基隆河邊轉向中山橋。',485,-.26),
    place(1,'越過基隆河，沿著山腳來到士林。沿街的店舖在這裡聚成市街。',255,.55),
    place(2,'從士林一路北上，街屋漸稀，天母聚落就在山腳下。',260,-.58),
    ...(phase>=4?[
      {district:'士林',name:'天母美軍宿舍',x:770,z:-5110,range:143,angle:.42,story:'沿著彎曲的巷道看美眷住宅。這裡的房型參考了山仔后的現存眷舍。'},
    ]:[]),
    {district:'士林',name:early?'草山山路':'仰德大道',x:2428,z:-3514,range:325,angle:.08,
      story:'順著等高線轉彎的山路，一頭連著士林，一頭通往山仔后。'},
    place(3,'從山仔后回望盆地，臺北市街漸漸隱入山霧。',335,2.91,'山仔后'),
    ...(phase>=4?[{district:'士林',name:'陽明山美軍宿舍',x:2275,z:-6882,range:193,angle:-.46,
      story:'山仔后的紅磚平房沿方格街道排列，屋前留著一片草坪。'}]:[]),
    place(5,'沿山路的彎道往上，在林間找尋通往公園的入口。',285,.46,early?'草山公園':'陽明山公園'),
    place(4,'轉到山脈西側，沿北投溪一帶的溫泉聚落俯看低矮的旅館。',311,-.34),
    place(6,'淡水河東岸的老街上，茶行、布莊與南北貨店沿著騎樓相連。',236,.78),
    place(7,'鐵路還在地面上。從站前廣場望去，第三代車站就在鐵道前。',340,-.7,early?'臺北驛':'臺北車站'),
    place(8,'沿城西一帶的街道轉進西門町，留意騎樓上方的橫匾和直式店招。',210,.63),
    {district:'中正',name:early?'臺北公會堂':'中山堂',x:-1090,z:3680,range:193,angle:-.36,
      story:'這座建築落成於日治時期。1945 年 10 月 25 日，臺北受降典禮在這裡舉行。'},
    place(9,'一路往公館，市街漸漸讓位給校園、樹叢與田地。',307,-.58,early?'臺北帝國大學':'臺大校園'),
    place(14,'沿盆地南緣俯瞰木柵。山腳的田地與聚落分布為示意。',258,.8),
    place(11,early?'從三張犁一帶向西望。戰前地貌仍待航照核對。':'沿著低矮的連棟屋頂往北看，屋列外可見成片空地。巷道與各戶立面為示意。',317,2.53,early?'臺北東郊':'四四南村'),
    place(13,'沿著鐵路東行，南港的小站就在街道與鐵道之間。',173,2.87),
    place(12,'回到基隆河北側俯瞰內湖。田界和聚落範圍待查。',295,-.45,'內湖'),
    place(10,'從南側望向機場，西端的弧形滑行道與東端的分岔都能看見。航站與機棚外觀為示意。',1230,.05),
    {district:'中山',name:early?'明治橋':'中山橋',x:53,z:-107,range:280,angle:-.86,
      story:'回到基隆河上空看舊橋與河彎。切換歷史時間軸，回顧圓山的變化。'}
  ]
  return stops
}

// The three wartime events share a model. Frame a different subject for each.
export const historyShots=[
  [-18,-352,245,.27],[53,-107,288,-.69],[-668,3011,270,.37],
  [-1090,3680,192,-.48],[-136,222,250,.32],[-18,-352,228,-.25],
  [117,163,258,-.62],[0,145,490,.28]
].map(([x,z,range,angle],i)=>({x,z,range,angle,name:timeline[i][2]}))

export const shotLength=9000
export function advance(progress,delta,rate,index,count){
  const next=progress+delta*rate/shotLength
  if(next<1)return {index,progress:next,ended:false}
  if(index===count-1)return {index,progress:1,ended:true}
  // Never skip an entire stop after a slow frame or a model rebuild.
  return {index:index+1,progress:0,ended:false}
}
