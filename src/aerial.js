// Search centres only. Index coordinates do not move geometry or fix historical extents.
import {circuit} from './tour.js'
import {flightPose} from './flight.js'
import {photos} from './photoLinks.js'

const tourism=['景點資料','https://github.com/Yneq/Taipei_day_trip/blob/5d42abd1f424f96abdd31bd62d9c122710a3dc46/data/taipei-attractions.json']
const village=['景點資料第 45 號','https://github.com/st9866101/taipei-travel-favorites/blob/9dd3bbd2eba33a141556c680d0a5e0d4589f48c5/src/data/AttractionsAll.json#L1815-L1836']
const station=['2022 站點資料','https://github.com/NCUE-CS-AI-Applications-2026-Spring/dataset/blob/5307adb6ffd2643fd75b36b8c0ea58ed38913cf2/youbike_stations/taipei_youbike_stations.csv']
const airfield=['OurAirports','https://github.com/davidmegginson/ourairports-data/blob/41d7249ba8ce1dee3e6224ef419b4796041b9206/airports.csv']
const cards=['明信片索引','https://github.com/yunching0513/taiwan-historical-maps/blob/ab10a1dfb447bcbf372922eccdd08ba21dc87f82/data/postcards.js']
function centre(source,anchor,lat,lon,zoom=15){return {source,anchor,lat,lon,zoom}}
function area(name,time){
  const {x,z}=time?flightPose(time).target:circuit(5).find(p=>p.name===name)
  return centre(null,'模型取景範圍，未定位原址',25.075-z/110800,121.524+x/100900,14)
}
function site(id,name,location,description,...ids){
  return {id,name,...location,description,photos:ids.map(id=>photos[id])}
}
export const sites=[
  site('yuanshan','圓山',centre(tourism,'市立美術館附近',25.072852,121.52434),
    '原始斜航拍照可辨中山北路、橋頭和兩側營區。拍攝年份待考。下列戰前影像可用來對照動物園與山麓。','zoo','shrine'),
  site('shilin','士林街',area('士林街'),'劍潭山遠景可辨河道與街區。當年士林街的範圍及周圍田界待查。','shilin','market'),
  site('beitou','北投溫泉',centre(tourism,'北投溫泉博物館',25.136691,121.507153,16),
    '可對看公共浴場的屋頂和立面。兩張照片都無法確認 1965 年附近旅館的間距。','bath','beitou'),
  site('tianmu','天母',centre(station,'中山天母路口',25.118843,121.529738),
    '近照可見白屋周邊的庭院與道路。當年聚落與農田的交界待查。','tianmu'),
  site('quarters','陽明山美軍宿舍',area('陽明山美軍宿舍'),
    '山仔后現存住宅可見紅磚、分格窗和庭院。原始棟距、街廓和戶數待查。','garden','windows','lane'),
  site('foothills','陽明山南麓',area(null,311),'外雙溪和山上俯瞰照只供辨認地形。山坡耕作範圍待查。','creek','basin'),
  site('neihu','內湖',area('內湖'),'照片記錄庄役場的山牆與窗列。聚落外緣、田界和水路仍待核對。','neihu'),
  site('nangang','南港車站',centre(station,'南港車站興華路側',25.053432,121.606331),
    '近照可辨瓶蓋工廠與現代站區。舊站位置、地面鐵道及周圍廠房待查。','nangang'),
  site('songshan','松山街',centre(tourism,'松山慈祐宮',25.05103,121.57774),
    '松山街和機場分開查照。今日車站已改建，地面鐵道和沿河街屋需另核對。','songshan'),
  site('airport','松山機場',centre(airfield,'RCSS 現代機場參考點',25.067244,121.552822,14),
    '劍潭山遠景中可見基隆河、跑道與臺北 101，拍攝年代晚於本場景。讀者提供的圖像可見跑道兩端、滑行道、河彎與南側街道。航站街景、機棚及影像日期待核對。','airport'),
  site('sisi','四四南村',centre(village,'信義公民會館・松勤街 50 號',25.03131,121.56197,16),
    '查照中心取今日保留區。近照可見連棟斜屋頂與磚牆，拍攝時村落已改建。讀者提供的圖像可辨不同方向的屋列與空地。年代、各棟用途與巷距待核對。','sisi','square','brick'),
  site('muzha','木柵',centre(station,'木柵公園周邊',24.987144,121.560627,14),
    '廟口照片只記錄今日街景。山腳的聚落、溪岸和耕作範圍待查。','muzha'),
  site('jingmei','景美',centre(station,'羅斯福路與景中街口',24.993254,121.541059),
    '集應廟照片可辨山牆輪廓。老街長度、沿溪田地及鐵道位置待查。','jingmei'),
  site('ntu','臺大校園',centre(station,'臺大資訊大樓附近',25.02101,121.54153),
    '校門照片可辨入口形制。當時校舍、試驗田及周邊聚落待查。','ntu'),
  site('wanhua','艋舺',centre(tourism,'艋舺龍山寺',25.036798,121.499962),
    '以龍山寺附近為查照起點。屋頂和廟埕可供辨識，周邊街廓仍待核對。','wanhua'),
  site('ximen','西門町',centre(tourism,'西門紅樓',25.042057,121.506885,16),
    '中華商場店面照的檔名標為 1965 年，拍攝時間待考。店景無法證明整列商場的規模。','shop','ximen'),
  site('station','臺北車站',centre(cards,'臺北驛圖卡定位',25.04780,121.51720),
    '圖卡所示為第二代車站，地下大廳則是後期景象。兩者都不能代替 1960 年代第三代車站的照片。','station','hall'),
  site('dadaocheng','大稻埕',centre(tourism,'霞海城隍廟',25.055565,121.510085),
    '戰前街景與近年俯瞰照分屬不同年代。河岸、碼頭和街屋進深仍需比對同期影像。','taihei','dadaocheng'),
  site('whitehouse','天母美軍宿舍',area('天母美軍宿舍'),
    '天母白屋現況可見白色外牆與斜屋頂。其他宿舍房型及分布待查，模型暫借用山仔后房型。','whitehouse','tianmu'),
  site('yangde','仰德大道',area('仰德大道'),'僅有附近山景與外雙溪照片。尚缺可辨認當年路幅與彎道的照片。','creek','basin'),
  site('shanzihou','山仔后',area('山仔后'),'長春街近照可見街道與庭院的關係。聚落邊界和道路寬度待查。','lane','basin'),
  site('park','陽明山公園',centre(tourism,'陽明山溫泉區附近',25.15579,121.547742,14),
    '僅有從天母古道望向大屯山的遠景。公園入口、步道和園內建物仍缺同期照片。','ridge'),
  site('zhongshan','中山堂',centre(station,'延平南路與武昌街口',25.044091,121.510250,16),
    '1945 年美軍航照記錄城中區，可作跨期參考。未在該圖定位中山堂單棟，亦未以戰時影像推算戰後密度。','raid','downtown','zhongshan'),
  site('bridge','中山橋',area('中山橋'),
    '原始斜照可辨橋頭轉彎和河道相對位置。近照拍攝的是拆下的橋構件存放處。','bridge')
]
const aliases={'圓山升空':'圓山','圓山北望':'圓山','山仔后美軍宿舍':'陽明山美軍宿舍','內湖庄':'內湖','三張犁・四四南村':'四四南村',
  '明治橋':'中山橋','臺北東郊':'四四南村','草山公園':'陽明山公園','草山山路':'仰德大道','臺北驛':'臺北車站','臺北公會堂':'中山堂','臺北帝國大學':'臺大校園'}
export const siteFor=name=>sites.find(s=>s.name===(aliases[name]||name))

// Layer IDs, bounds and XYZ templates from the published WMTS catalogue.
// Bounds describe an envelope only. Empty tiles inside it are possible.
export const layers=[
  ['Image_1965','1965　北市都發局',[24.98692,121.43982,25.18282,121.67862],'Image_Ortho_1965'],
  ['Taipei_aerialphoto_1965','1965　中研院',[24.96609,121.40173,25.19986,121.67197]],
  ['Image_1963','1963　北市都發局',[24.95442,121.4397,25.11782,121.67826],'Image_Image_1963'],
  ['Image_1967','1967　北市都發局',[24.98713,121.43982,25.18282,121.631],'Image_Ortho_1967'],
  ['Taipei_aerialphoto_1963','1963　中研院',[24.9579,121.46799,25.11809,121.63896]],
  ['Taipei_aerialphoto_1964','1964　中研院',[24.96373,121.49082,25.05631,121.63856]],
  ['Taipei_aerialphoto_1967','1967　中研院',[24.9579,121.46799,25.11809,121.63896]],
  ['sinica_19670629','1967 年 6 月　中研院',[24.97185,121.53233,25.12556,121.70316]],
  ['Taipei_aerialphoto_1968','1968　中研院',[24.95751,121.44048,25.21226,121.65967]],
  ['Taiwan_Corona_1966','1966　CORONA 衛星',[23.22554,119.25316,25.47165,122.32178]],
  ['Taiwan_Corona_1969','1969　CORONA 衛星',[23.5952,120.25561,25.64234,122.23724]],
  ['Taipei_aerialphoto_1944','1944　中研院・美軍航照',[24.97559,121.43521,25.10284,121.60037]]
].map(([id,title,[south,west,north,east],city])=>({
  id,title,maxZoom:id.startsWith('Taiwan_Corona_')?16:18,
  contains:({lat,lon})=>lat>=south&&lat<=north&&lon>=west&&lon<=east,
  tile:(z,x,y)=>city?'https://www.historygis.udd.gov.taipei/UDDWMTS/tile/'+city+'/'+z+'/'+y+'/'+x:
    'https://gis.sinica.edu.tw/'+(id.startsWith('Taiwan_Corona_')?'tileserver':'taipei')+'/file-exists.php?img='+id+'-png-'+z+'-'+x+'-'+y,
  map:({lat,lon},z)=>'https://cypresswoo.github.io/liugong_canal_map/#'+new URLSearchParams({z,ll:[lat,lon].join(','),o:id,op:100})
}))

// Matching z14 frames from the Taipei block in the 1969 CORONA catalogue.
// Only link to entries checked in the catalogue. Its extent is smaller than
// the island-wide layer bounds. Coordinates identify a tile, not its contents.
export function coronaFrame({lat,lon}){
  const x=Math.floor((lon+180)/360*16384)
  const y=Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192)
  if(x<13721||x>13724||y<7011||y>7015)return null
  return {id:'tw69_r'+y+'_c'+x,
    url:'https://gis.sinica.edu.tw/tileserver/file-exists.php?img=Taiwan_Corona_1969-png-14-'+x+'-'+y}
}

// Two tiles wide, 1.5 high. Crop only at the edges and keep fractional offsets.
export function frameTiles({lat,lon},zoom,layer){
  const count=2**zoom,rad=lat*Math.PI/180
  const left=(lon+180)/360*count-1,top=(1-Math.asinh(Math.tan(rad))/Math.PI)*count/2-.75
  const out=[]
  for(let y=Math.floor(top);y<top+1.5;y++)for(let x=Math.floor(left);x<left+2;x++){
    out.push({left:(x-left)*50,top:(y-top)*100/1.5,url:layer.tile(zoom,x,y)})
  }
  return out
}
