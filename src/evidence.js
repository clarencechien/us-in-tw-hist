// References support a specific date or shape. They do not verify the whole model.
const frus='https://history.state.gov/historicaldocuments/'
export const sources={
  streets:{
    title:'戰後大稻埕的店街',
    label:'Taiwan.md〈大稻埕〉，二手資料',
    url:'https://github.com/frank890417/taiwan-md/blob/f8bdccb3df5dfd9e47ab6db453aa7bcdc09dfe8a/knowledge/Geography/大稻埕.md',
    text:'地方史整理提到戰後的批發業與 1962 年迪化街的藥行。模型在舊街保留相連店面，這份資料無法確認各店的位置、層數或招牌。'
  },
  airport:{
    title:'松山機場與基隆河',
    label:'北市影像地圖・從劍潭山眺望東區',
    url:'https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Taipei/Shilin/街上地區/劍潭山/眺望東區.jpg',
    text:'連結是近年遠景。另依讀者提供的影像描繪跑道兩端、滑行道、河彎與南側街道。河道接縫、航站立面與機棚仍為示意。'
  },
  village:{
    title:'三張犁的低矮眷村',
    label:'Taiwan.md〈四四南村〉，二手資料',
    url:'https://github.com/frank890417/taiwan-md/blob/f8bdccb3df5dfd9e47ab6db453aa7bcdc09dfe8a/knowledge/Geography/四四南村.md',
    text:'資料記述四四南村的低矮房舍與 1962 年的合作社。另依讀者提供的影像分組呈現屋列與空地。村界、戶數及各戶外觀仍為示意。'
  },
  index1963:{
    title:'1963 與 1965 年的臺北航照索引',
    label:'瑠公圳地圖的歷史圖層清單',
    url:'https://github.com/cypresswoo/liugong_canal_map/blob/HEAD/data/layers.js',
    text:'索引列出中研院與臺北市的歷年航照圖層。本次未能讀取原始航照，不能據此確認各區的建蔽率或房屋數量。'
  },
  photos:{
    title:'美軍鏡頭裡的街景與海軍販賣部',
    label:'書院街五丁目的美術史筆記〈駐臺美軍鏡頭下1950-60年代的臺灣〉',
    url:'https://matters.news/@ecthelion1993/%E9%A7%90%E8%87%BA%E7%BE%8E%E8%BB%8D%E9%8F%A1%E9%A0%AD%E4%B8%8B1950-60%E5%B9%B4%E4%BB%A3%E7%9A%84%E8%87%BA%E7%81%A3-bafyreiavals4w25quexryd62phbmslpwykt3onaudabwch6wml4emeoqma',
    text:'文中記述 Richard Thompson 於 1959 年拍下城門前的雙十街景，Jack Hornbeck 於 1960 年代拍攝 U.S. Navy Exchange 與店前停車場。這次讀到文章與圖說，未能核看原片。販賣部採長形店面、英文店招和前方停車區，字體與顏色為設計推估。'
  },
  housing:{
    title:'陽明山山仔后的美軍眷舍',
    label:'北市影像地圖〈山仔后美軍眷區〉',
    url:'https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Subdistrict/Shilin/Yangmingshan-Shilin/山仔后美軍眷區.html',
    text:'對照現存 C 區住宅的近年照片，重建單層紅磚牆、低斜屋頂、白色分格窗與草坪。天母借用相似房型。房屋位置、棟數和入住年份尚待比對原始圖紙。'
  },
  town:{
    title:'臺北街屋、浴場與眷村的外觀',
    label:'北市影像地圖，現存建物照片集',
    url:'https://github.com/learnresearcher/taipei-image-map/tree/c2852f8def687ee5e50f9610b70619d695961aa8',
    text:'比對迪化街十連棟、剝皮寮的磚柱、北投溫泉博物館和四四南村的紅磚牆等近年照片。用來推估牆面、窗格和屋瓦。全市街廓按聚落位置與年代分布生成，建物數量、街巷走向及店名未經逐戶核對。'
  },
  terrain:{
    title:'臺北盆地與陽明山地勢',
    label:'SRTM3 雷達高程資料，AllenAI 公開鏡像',
    url:'https://huggingface.co/datasets/allenai/srtm-global-void-filled',
    text:'取 2000 年雷達測得的 N24E121、N25E121 兩幅資料，格距約 90 公尺。盆地底部與路廊作過整平。仰德大道的坡度、轉彎及住宅平臺以手工調整。'
  },
  aerial:{
    title:'1944 年美軍航照的查找線索',
    label:'中央研究院〈臺北市百年歷史地圖〉',
    url:'https://gissrv4.sinica.edu.tw/gis/taipei.aspx',
    text:'可對照戰時航照及不同年份的市街圖。這次僅查到航照圖層索引，未取得原始影像。圓山的空間配置依所提供的 1960 年代斜航拍圖回推。'
  },
  surrender:{
    title:'1945 年 10 月 25 日的受降與接收',
    label:'《美國外交文件》1947 年第七卷，文件 328 編註',
    url:frus+'frus1947v07/d328',
    text:'美國駐臺北領事 1947 年報告的編註追述日軍在臺受降的日期。美軍顧問團是在數年後來臺。'
  },
  chase:{
    title:'1951 年 5 月 1 日，蔡斯抵臺',
    label:'《美國外交文件》1951 年第七卷第二冊，文件 128',
    url:frus+'frus1951v07p2/d128',
    text:'7 月 6 日臺北發出的報告引述一封 6 月 27 日寫給蔡斯的信，信中點明他於 5 月 1 日抵臺。這個日期只對應團長本人。'
  },
  command:{
    title:'1955 年，兩種司令部稱呼',
    label:'《美國外交文件》1955–1957 年第二卷，人物表',
    url:frus+'frus1955-57v02/persons',
    text:'人物表的 Alfred M. Pride 條目記載，4 至 10 月的職銜使用 Formosa Defense Command，11 至 12 月使用 United States Taiwan Defense Command。圖中選用年末稱呼。'
  },
  maag:{
    title:'協防司令部與顧問團並存',
    label:'《美國外交文件》1955–1957 年第三卷，文件 153',
    url:frus+'frus1955-57v03/d153',
    text:'1956 年文件的編註同時提到協防司令與顧問團團長。這能辨別兩個單位，營區方位則依 1960 年代的照片。'
  },
  visit:{
    title:'1960 年 6 月，艾森豪訪臺',
    label:'《美國外交文件》1958–1960 年第十九卷，文件 336',
    url:frus+'frus1958-60v19/d336',
    text:'臺北會談紀錄及其編註記下 6 月 18 至 19 日的訪問。資料用來交代時代背景，無法據此推斷航拍日期或車隊行程。'
  },
  bridge:{
    title:'1933 年的第二代明治橋',
    label:'北市影像地圖〈明治橋部件存放處〉',
    url:'https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Subdistrict/Shilin/Hougang/明治橋部件存放處.html',
    text:'地方文史整理記載橋長 120 公尺、車道寬 10 公尺、人行道各 3.5 公尺。模型取 1968 年拓寬前的斷面，橋拱曲率、引道和石欄細節為推估。'
  },
  hotel:{
    title:'神社舊址與早期圓山飯店',
    label:'Taiwan.md〈圓山大飯店〉，二手資料',
    url:'https://github.com/frank890417/taiwan-md/blob/0f052d1bfe92bbd73e67e364a6fe2fd165c24c0a/knowledge/History/圓山大飯店.md',
    text:'參考早期兩層樓的描述及航拍照片中的低矮輪廓。主體採兩層，兩翼的出現時間和外觀為示意。'
  }
}
export const years=[['aerial','hotel','bridge'],['surrender'],['surrender'],['surrender'],['chase'],['hotel'],['command','maag','housing'],['visit','bridge','photos','housing','town','streets','village','airport','index1963','terrain']]
export function referenceFor(name){
  if(/宿舍|山仔后|長春街/.test(name))return 'housing'
  if(/大稻埕/.test(name))return 'streets'
  if(name==='松山機場')return 'airport'
  if(/四四南村/.test(name))return 'village'
  if(/北投溫泉|西門町/.test(name))return 'town'
  if(/海軍販賣/.test(name))return 'photos'
  if(/公會堂|中山堂/.test(name))return 'surrender'
  if(/陽明山公園|草山公園/.test(name))return 'terrain'
  if(/明治橋|中山橋/.test(name))return 'bridge'
  if(/神宮|圓山大飯店/.test(name))return 'hotel'
  if(name.startsWith('MAAG'))return 'chase'
  if(name.startsWith('USTDC'))return 'command'
}
