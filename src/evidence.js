// References support a specific date or shape. They do not verify the whole model.
const frus='https://history.state.gov/historicaldocuments/'
export const sources={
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
export const years=[['hotel','bridge'],['surrender'],['surrender'],['surrender'],['chase'],['hotel'],['command','maag'],['visit','bridge']]
export function referenceFor(name){
  if(/明治橋|中山橋/.test(name))return 'bridge'
  if(/神宮|圓山大飯店/.test(name))return 'hotel'
  if(name.startsWith('MAAG'))return 'chase'
  if(name.startsWith('USTDC'))return 'command'
}
