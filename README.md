# 臺北時光地圖 · 1944 至 1960 年代

[開啟 GitHub Pages 全景](https://clarencechien.github.io/us-in-tw-hist/)

以 Three.js 重建從中山北路三段向北眺望基隆河、圓山與劍潭山的斜航拍視角。預設開啟 1960 年代。點選時間軸的八個節點，從同一位置回看戰前與戰後。畫面上方的「歷史片」開關預設開啟，關閉後會顯示「全彩」。所有場景均為 3D 情境重建。

## 搭吉普車從大稻埕到圓山，再從空中繞臺北一圈

1960 年代的行車巡遊從右前方的軍官座開始。駕駛兵坐在左側，載入完成後自動開車。裝置若開啟「減少動態效果」，請按「播放行程」。原速共 7 分 32 秒。

| 播放時間 | 途中景象 |
| --- | --- |
| 0:00–3:50 | 吉普車沿街開約 3.2 公里。選「中山北路」跳到 2:27，可看駕駛兵轉動方向盤。 |
| 3:50–4:12 | 在中山橋停車後升空，向北俯瞰圓山。 |
| 4:12–7:32 | 飛過士林、北投、天母和山仔后，轉往內湖、南港、松山及三張犁，再經木柵、景美、臺大、艋舺、西門町、臺北車站與大稻埕，回到圓山北望。 |

- 拉動進度條或選下方地名跳到該段，點「環城航拍」可直接看升空。空中可選「回到街上」重頭搭車，或在升空完成後按「此地開車」，從鏡頭中心附近的道路出發。播放速度可切換 1、2、4 倍。
- 拖曳畫面環視，按住畫面往左拖，可以看向駕駛兵，放開後視線回到前方。可切換「跟車視角」，或選「接手駕駛」改為自己開車。回到「行車巡遊」會從起點重新開始。
- 「天色」有午後晴天、晨霧、陰天和黃昏，會一起調整雲層色調、太陽方位、遠霧與陰影。「歷史片」模擬褪色彩色底片，加入暖色、暗角與顆粒。切換全彩會移除這些效果，保留天色和播放位置。
- 選「航拍視角」可切到全市 20 站導覽。手動開車時，按「年代」展開時間軸。

| 軍官右座，歷史片 | 同一鏡位，全彩 |
| --- | --- |
| ![歷史片效果下的駕駛兵與大稻埕街屋](ride.jpg) | ![關閉歷史片效果後的車內與街景](color.jpg) |
| **大稻埕會車，跟車視角** | **抵達圓山，黃昏航拍** |
| ![從吉普車後方看軍官和駕駛兵](traffic.jpg) | ![黃昏天色下的中山橋與圓山](flight.jpg) |

| **中山北路轉彎** | **環城航拍經過天母** |
| ![駕駛兵的手隨方向盤轉動](turn.jpg) | ![飛越天母住宅區](tianmu.jpg) |

| **從軍官座看駕駛兵，直行** | **從同一側看駕駛兵，轉彎** |
| --- | --- |
| ![從右座往左看直行中的駕駛兵](driver.jpg) | ![轉入中山北路時的駕駛姿勢](driver-left.jpg) |

想看清握方向盤的動作，可在 2:30 或 3:35 暫停，從軍官座按住畫面往左上方拖。另可查看[中山橋右轉](driver-right.jpg)與[手機直向畫面](driver-mobile.jpg)。

[觀看中山橋轉彎的 4.7 秒動態特寫](driver-turn.webp)。這段用巡遊 3:32 至 3:37 的行車資料重新渲染，移除街景和歷史片濾鏡，方便觀察駕駛兵的視線、手腕與握姿。

吉普車與乘員基礎模型以 Blender 製作。駕駛兵的頭、制服和雙臂以 Three.js 建模。車內與跟車視角共用立體頭部，臉的兩側共用一張側臉材質。巡遊時，駕駛兵會先看向前方約 15 公尺處的車道，再打方向盤。開啟「減少動態效果」後，巡遊時會保持頭部朝前。手動駕駛時則依方向盤轉角帶動頭部。墨鏡的反光隨視角改變。

每隻手的食指到小指和手背共用連續網格，四指依長短繞過輪圈，拇指抵住內側。轉動方向盤時，左右手指尖的彎曲程度會略微改變。掌根靠近身體，手腕可以彎曲，肘部位置由肩膀和手腕推算。可放大查看 [臉部](driver-face.jpg) 與 [握姿](driver-grip.jpg) 的模型特寫，這兩張圖在單色背景下拍攝，未套用歷史片濾鏡。

行人的跨步、擺臂與轉身可隨進度條倒回。車流與行人採預設路線。側臉、皮膚、車身、街屋、路面、樹木、天空等材質使用 AI 生成。

行車路線與壓縮時間的環城飛行都是情境設計。鏡頭輕微傾斜、膠片顆粒與色調用來模擬年代感。路線、天氣和畫面均無法作為特定航次的紀錄。

### 如何節省繪製成本

- 近處轎車用 728 個三角形做出圓頂、輪拱和車窗。遠處整批換成 58 個三角形的簡化車殼，兩者共用同一張正面、側面和車尾貼圖。車漆顏色可變，車窗反光與鍍鉻細節留在貼圖上。
- 吉普車把同一個活動部件內的不同漆色寫入頂點，保留四個獨立輪軸。儀表共用一張刻度圖，後照鏡無需另算一次街景。
- 行人在鏡頭附近才更新步態，最多同時顯示 72 人，共用四批實例幾何。升空後停止繪製行人。
- 播放時以約 30 幀為上限，依實際繪製時間降低像素數，暫停後恢復。實際流暢度取決於裝置與 WebGL 硬體加速。

## 吉普車街景與空中對照

| 地區 | 右前座巡遊 | 空中視角 |
| --- | --- | --- |
| 松山機場 | [航站前](https://clarencechien.github.io/us-in-tw-hist/#street-airport) | [跑道兩端與河彎](https://clarencechien.github.io/us-in-tw-hist/#air-airport) |
| 四四南村 | [三張犁巷道](https://clarencechien.github.io/us-in-tw-hist/#street-sisi) | [屋列和周邊空地](https://clarencechien.github.io/us-in-tw-hist/#air-sisi) |

六張讀者提供的 256 × 256 圖像暫按下文的 1969 年圖磚定位。第 14 級每像素約 8.6 公尺，三張犁第 16 級約 2.2 公尺。沒有原檔標記可確認來源和年份。從影像手工取點，描出跑道兩端、滑行道分岔、河彎、南側路網，以及三張犁可見的幾組屋列與開闊地。取點與座標換算見 [footprints.js](src/footprints.js)。圖像右上方的斜屋列不列入四四南村戶數，空地也未逐塊判定為稻田。

機場西圖右緣跑道約在第 211 列，東圖左緣約在第 204 列，相差約 7 像素（約 60 公尺）。模型在接縫取中間值，兩段河道之間的連接為推估。[機場南側的東西向街道](https://clarencechien.github.io/us-in-tw-hist/#street-south)可直接乘車巡遊。路旁兩處環形地物只畫輪廓，無法判定用途。三張犁放大圖的深色開闊帶內不放置屋列。

在[機場](https://clarencechien.github.io/us-in-tw-hist/#photos-airport)或[三張犁](https://clarencechien.github.io/us-in-tw-hist/#photos-sisi)的查照頁展開「比對我的照片與模型描線」。機場四格從左上到右下依序為 `14/13723/7012`、`14/13724/7012`、`14/13723/7013`、`14/13724/7013`。三張犁放大圖暫用 `16/54897/28058`。選取本機圖檔後可調整描線濃度，換站或關閉查照即清除圖片。

路線、門牌位置、戶數、植栽、院牆與航站招牌皆為示意。磚牆及航站窗面採用 AI 生成的共用貼圖。地形、道路與河道在各年代共用，這批圖無法證實戰前配置。限動模式下按「自動巡遊」開始行車。

## 逐站查航照

[三張犁・四四南村](https://clarencechien.github.io/us-in-tw-hist/#photos-sisi)　[松山機場](https://clarencechien.github.io/us-in-tw-hist/#photos-airport)　[圓山](https://clarencechien.github.io/us-in-tw-hist/#photos-yuanshan)　[山仔后美軍宿舍](https://clarencechien.github.io/us-in-tw-hist/#photos-quarters)

環城飛行和分站導覽合計 24 個查照地點。按「查航照」暫停在當站，也能從「史料說明」進入。可選圖層依[公開索引](https://github.com/cypresswoo/liugong_canal_map/blob/a4104c03fbc6b28f282bc57aeb1267e6cb8da670/data/layers.js)的經緯度範圍篩選。預設查 1965 年北市都發局圖層，可選中研院同年圖層，依地點另有 1944、1963、1964、1967、1968 年航照，另列 1966、1969 年 CORONA 衛星圖層。只有按「載入影像」後才向圖資單位請求影像。外部地圖另有現代底圖，請先確認歷史影像已顯示。

| 查照地點 | 定位依據 | 照片可辨與尚待確認之處 |
| --- | --- | --- |
| 四四南村 | [信義公民會館第 45 號景點資料](https://github.com/st9866101/taipei-travel-favorites/blob/9dd3bbd2eba33a141556c680d0a5e0d4589f48c5/src/data/AttractionsAll.json#L1815-L1836) 松勤街 50 號，僅定位今日保留區 | 2007、2013 和 2024 年照片可辨保留眷舍，原聚落範圍、屋列數與周邊田界待查。 |
| 松山機場 | [OurAirports 的 RCSS](https://github.com/davidmegginson/ourairports-data/blob/41d7249ba8ce1dee3e6224ef419b4796041b9206/airports.csv) | 劍潭山望東區的照片出現臺北 101，僅供辨認近年跑道與河岸。當年的機棚、停機坪及跑道端點待查。 |

### 松山機場與四四南村的影像查考

從 [USGS 解密衛星影像的第三方索引快照](https://github.com/harryspacefromspace/declass-map/blob/debd87593b850f13d3bca42a6d6b63c87880e54a/available_scenes.geojson)的 108,067 筆資料，依拍攝日期及圖幅多邊形篩選出 [7 幅同時涵蓋兩個查照中心的紀錄](docs/taipei-1960s.geojson)。點兩站查照頁的片號可前往 USGS 預覽。預覽在查考環境回傳 403，還沒看到像片。範圍只能用來找圖，無法保證整座機場或村落完整入鏡。

| 目錄拍攝日期 | 衛星 | 片號 |
| --- | --- | --- |
| 1969-02-11 | CORONA KH-4B | `DS1106-2086DA121`、`DS1106-2086DF114` |
| 1966-09-27 | CORONA KH-4A | `DS1035-2100DA136` |
| 1964-12-21 | CORONA KH-4A | `DS1015-1021DA109`、`DS1015-1021DF106` |
| 1963-10-29、08-29 | ARGON KH-5 | `DS09059A021MC027`、`DS09058A021MC052` |

飛機航照另查以下資料。尚未取得能核對這兩地的 1960 年代美軍實拍，另以讀者提供的六張圖像作局部平面對照。

- [中研院單張航照的第三方目錄](https://github.com/chiteng369/taiwan-aerial-compare/blob/1a0dddfe95ad7ce08a30a4e2fb3a0ac156547462/public/data/photos-index.json)共 3,707 筆。1965 年 11 月 6 日的 54-0059 第 002 張外接矩形涵蓋機場參考點，但四角連成的圖幅沒有涵蓋該點。這批單張影像中，1960 年代沒有一張圖幅含任一查照中心。此結果僅限這批索引，拼接圖層需另查。
- [美國國家檔案館照片指南 306.14](https://www.archives.gov/research/guides/still-pictures-guide.html)記載 1960 年艾森豪訪臺行程照片，未指明兩地空拍。[美國陸軍檔案 319.29（RC）](https://www.archives.gov/research/guide-fed-records/groups/319.html)收有臺灣地面及空中影像，年份為 1954 至 1957 年。
- [g0v 城市流域筆記](https://github.com/g0v-data/g0v-hackmd-archive/blob/7490c66dd807dd3694e9809af22dcf164aec7f93/notes/uDvE6SpCTDCLmJZ2GwA58Q.md#L134-L135)提到 William Eggert 從松山起飛後於今日花博公園附近拍攝，未註明日期。筆記[另列影片 04:03](https://github.com/g0v-data/g0v-hackmd-archive/blob/7490c66dd807dd3694e9809af22dcf164aec7f93/notes/uDvE6SpCTDCLmJZ2GwA58Q.md#L264)為松山機場上空，尚未核對影像、年份和拍攝者。

另比對[中研院 1969 CORONA 衛星影像的第三方目錄](https://github.com/kevinrose42/timemachine/blob/9456973a80cbd8d253484c2ead5fd9d96347bdf2/data/archives/taiwancorona.json)。12 個查照中心落在該目錄臺北區塊內，四四南村附近對應 `tw69_r7014_c13724`，松山機場對應 `tw69_r7012_c13724`。這些是地圖圖磚識別碼。查得索引，未讀到這些圖磚，無法確認地物或拍攝者。

[1945 年 5 月 31 日美軍臺北空襲航照](docs/taihoku-1945.webp)可在「逐站查航照」下方展開。這張城中區實拍獨立展示，不隨選站改變，也未用於校正 1960 年代場景。採用 [Taiwan.md 保存的 WebP 副本](https://raw.githubusercontent.com/frank890417/taiwan-md/f8bdccb3df5dfd9e47ab6db453aa7bcdc09dfe8a/public/article-images/history/taipei-air-raid-1945-usaf.webp)，[公有領域影像圖說](https://commons.wikimedia.org/wiki/File:Taihoku_Air_Raid_1945.jpg)。頁面只在展開時讀取此檔案。

照片連結來自 [北市影像地圖](https://github.com/learnresearcher/taipei-image-map)、[Taiwan.md](https://github.com/frank890417/taiwan-md) 與 [Taiwan Historical Maps 圖卡](https://github.com/yunching0513/taiwan-historical-maps)。35 筆跨期照片及圖卡已逐張檢視，年份依圖說或檔名，部分僅為鄰近地景。除上述 1945 年影像副本外，其他照片未打包。查照中心有來源者列出定位資料，其他採模型取景範圍。尚未用各地 1960 年代航照校正場景，空白圖磚不代表農田或空地。

## 臺北盆地街廓

以聚落中心、鐵路、河岸與主要道路安排街廓，大稻埕、艋舺和城內採連棟街屋，往東逐漸過渡到平房、廠房和田地。天母與山仔后保留庭院，陽明山上以林地為主。舊城一般街廓以一至三層為主，外圍道路沿線留出成片空地。

街廓生成器（不含額外的沿街店面、手工地標與營區）在 1960 年代場景產生 80,178 個建築量體，戰時場景產生 46,242 個。這只用來比較場景的疏密。每個量體可能表示連棟建築的一部分，無法換算為歷史棟數、戶數或建蔽率。

[舊版存檔 · 士林街、天母與內湖的街廓對照](streets.jpg)

## 播放效能

行車與環城航拍在同一個螢幕更新週期內移動鏡頭並繪製。持續掉幀時，先降低繪圖解析度並減少遠方建物的細部，再暫停即時陰影。暫停行程後恢復細節。遇到長時間停頓時限制單次鏡頭位移，低效能裝置播完全程可能需要較長時間。

## 播放全市導覽

切到「航拍視角」並選取圓山，再按「播放導覽」。1960 年代的航拍導覽共有 20 站，涵蓋現今臺北 12 區，以原速播放約 3 分鐘。地圖虛線代表航拍順序。1955 年以前的路線略過兩處美軍宿舍，保留 18 站。

- **從指定地點開始**　點上方「導覽地圖」或播放器內的小地圖。選擇站點後，按「從這站播放」。也能單獨查看航拍或進入駕車模式。
- **控制進度**　上一站、下一站和底部分段進度條都能跳站。按速度鍵可輪流切換 1、1.5、2、0.5 倍速。拖曳地圖或切到其他分頁時會暫停，按「繼續導覽」可接續。系統開啟減少動態效果時，鏡頭直接切換站點。
- **回看歷史**　選「歷史時間軸」後，點日期可保留觀察位置。「播放歷史」會切換到航拍，按事件移動鏡頭。從最後一個年代按播放會回到 1944 年。切回「全市導覽」可在選定年代遊覽臺北。

## 從圓山開到天母與陽明山

點「導覽地圖」，用選單或地圖選取目的地，按「航拍此地」或「從這裡開車」。可從地點索引搜尋「天母美軍宿舍」「陽明山美軍宿舍」「長春街宿舍群」等地點。駕車時點小地圖會再開啟導覽地圖。

- **手動駕車**　W／S 前進與倒車，A／D 轉向，空白鍵煞車。也可用方向鍵或長按手機控制鍵。路口可以直接轉彎。車輛限制在建模的車道範圍，未設建築和其他車輛的碰撞模擬。
- **看街景**　拖曳環視，按準星回正。「駕駛座」切換視角。結束漫遊可從空中繼續看當地地形。1944 年與 1945 年隱藏美軍吉普車，改用沿街視角。
- **自動巡遊**　沿選取的路線前行，按煞車停止。由中山北路向北會接續士林與天母段。在士林街可按「轉入仰德大道」上陽明山，在山仔后轉入宿舍區。也可以用選單切換路線，跳到沿途地點或拖曳滑桿前往路段中的任意位置。

以現今臺北 12 個行政區的代表地點為導覽範圍，40 條示意路線在模型中合計約 156 公里。地區與路線選單部分使用現代通稱，方便定位。道路分布、街屋、招牌、車輛和行程皆有推估，未逐巷重建。街廓內的小巷供觀景，吉普車可行駛的範圍以導覽圖上的 40 條路線為準。

## 開啟與開發

使用支援 WebGL 2 的瀏覽器。建議使用 Node.js 22.12 以上版本。

```sh
npm ci
npm run dev
npm test
npm run build
```

建置後可直接開啟 `dist/index.html`。Three.js、控制器、模型與樣式都在同一個 HTML 內，無須圖資服務或金鑰。查航照、照片和延伸查考連結須連網。

拖曳旋轉，右鍵拖曳平移，滾輪縮放。手機用雙指縮放與平移。點選地名可看位置說明，或在地點索引裡搜尋當期地名。標籤過密時會自動隱藏一部分。航拍模式可用左右方向鍵逐段回看或前進，播放結束可從頭重播。

### 用 Playwright 檢查操作與取景

先執行 `npm run pages`。以下為選用的本機測試。它會以 Chromium 離線載入 `docs/index.html`，測試自動播放、暫停、切換軍官座與跟車視角、拖曳查看直行與左右轉彎時的駕駛姿勢、升空、從天母接手駕駛、歷史片開關和手機版選單。截圖寫入 `dist/browser-check/`。

```sh
npm install --no-save playwright
npx playwright install chromium
node tools/browser-check.cjs
```

若已安裝 Chromium，可略過瀏覽器下載並用環境變數 `CHROMIUM_PATH` 指定執行檔。

## 史料界線

構圖依據為委託者提供、題有「台北，台灣 1960 年代」的北向斜航拍圖。照片作者及拍攝日期待考，原圖未收錄。由路軸、河彎、橋梁與營區相對關係目視建模。圓山核心以手工構圖，外圍以約東經 121.524°、北緯 25.075° 為原點，在局部平面上換算高程。河道、山形、道路與建物量體均為示意。四周市街、樹木、車輛由固定亂數種子生成，不能用於個別地址辨識。

| 時間 | 事件與場景 |
| --- | --- |
| 1944 | 日治末期，敕使街道、明治橋、臺灣神宮。神宮於該年改稱，未細分火災前後。 |
| 1945-08-15 | 日本天皇廣播宣布接受《波茨坦公告》。 |
| 1945-09-02 | 日本在東京灣簽署降書。與八月沿用同一個戰時示意場景。 |
| 1945-10-25 | 中華民國代表陳儀在臺北公會堂受降。地點索引可定位公會堂。模型由此切換至戰後階段。 |
| 1951-05-01 | 美軍顧問團團長蔡斯抵臺。 |
| 1952 | 圓山大飯店開幕。以低樓示意早期館舍。 |
| 1955 年末 | 以當年 11 至 12 月的職銜標出美軍協防臺灣司令部（USTDC）。 |
| 1960 年代 | 依參考圖標示軍事單位及周邊民生設施。 |

事件日期與建築的拆建、改名、進駐日期須分開理解。早期場景為沿同一地景回推的假設，沒有逐年航測或建築竣工記錄支持。介面在不同節點更換神宮、營舍及福利設施，用於比較時期特徵。

## 史料校核與建模取捨

網站「史料說明」依時間軸節點列出文獻。選取橋梁、飯店或美軍單位，可從「相關史料」開啟該筆說明。文獻資料見 `src/evidence.js`。

| 查閱資料 | 用在模型或時間軸的哪一部分 |
| --- | --- |
| [駐臺美軍鏡頭下1950-60年代的臺灣](https://matters.news/@ecthelion1993/%E9%A7%90%E8%87%BA%E7%BE%8E%E8%BB%8D%E9%8F%A1%E9%A0%AD%E4%B8%8B1950-60%E5%B9%B4%E4%BB%A3%E7%9A%84%E8%87%BA%E7%81%A3-bafyreiavals4w25quexryd62phbmslpwykt3onaudabwch6wml4emeoqma) | 透過[文章存檔](https://github.com/NodeBE4/teahouse/blob/HEAD/_posts/2021-10-12-駐臺美軍鏡頭下1950-60年代的臺灣.md)閱讀 Richard Thompson 與 Jack Hornbeck 的街景圖說。海軍販賣部英文店名與店前停車場參考後者，未能比對照片原片。 |
| [迪化街十連棟](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Taipei/Datong/延平地區/迪化街十連棟/20250130十連棟與迪化街景.jpg)、[剝皮寮](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Taipei/Wanhua/龍山地區/剝皮寮/20220909騎樓紅磚立柱.jpg)、[北投溫泉博物館](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Image/20220319溫泉博物館.jpg)、[四四南村](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Taipei/Xinyi/三張犁地區/四四南村/20240101紅磚牆.jpg) | 北市影像地圖近年照片，參考街屋輪廓、騎樓磚柱、浴場的木造樓層與眷舍窗框。未使用照片作為貼圖。 |
| [山仔后美軍眷區](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Subdistrict/Shilin/Yangmingshan-Shilin/山仔后美軍眷區.html) | 近年現場照片用於比對單層眷舍、低斜屋頂、紅磚牆、窗框、庭院與街廓。天母以相似房型示意。 |
| [大稻埕](https://github.com/frank890417/taiwan-md/blob/f8bdccb3df5dfd9e47ab6db453aa7bcdc09dfe8a/knowledge/Geography/大稻埕.md)、[四四南村](https://github.com/frank890417/taiwan-md/blob/f8bdccb3df5dfd9e47ab6db453aa7bcdc09dfe8a/knowledge/Geography/四四南村.md) | Taiwan.md 二手整理，參考戰後批發商街與低矮眷村的差異。無法由此確認街廓密度。 |
| [1963、1965 年臺北航照索引](https://github.com/cypresswoo/liugong_canal_map/blob/HEAD/data/layers.js) | 查得中研院及臺北市的航照圖層名稱。原始圖磚無法讀取，尚未以航照逐區核對。 |
| [1944 航照索引](https://github.com/cypresswoo/liugong_canal_map/blob/HEAD/tools/build_layers.py) | 查得 Taipei_aerialphoto_1944 圖層名，未取得圖磚。未按該年航照校正建物。 |
| [NASA／USGS SRTM3，AllenAI 鏡像](https://huggingface.co/datasets/allenai/srtm-global-void-filled) | 2000 年現代地貌，格距約 90 公尺。壓低盆地屋頂雜訊，手工整平道路與山區住宅臺地。 |
| [美國國務院 FRUS，1947 年第七卷文件 328](https://history.state.gov/historicaldocuments/frus1947v07/d328) | 以駐臺北領事報告的編註核對 1945 年 10 月 25 日的受降與接收。 |
| [FRUS，1951 年第七卷第二冊文件 128](https://history.state.gov/historicaldocuments/frus1951v07p2/d128) | 7 月 6 日報告引述 6 月 27 日致蔡斯信，明列 5 月 1 日抵臺。顧問團早期營舍的棟數與位置仍為推估。 |
| [FRUS，1955–1957 年第二卷人物表](https://history.state.gov/historicaldocuments/frus1955-57v02/persons) | Alfred M. Pride 條目分列 4 至 10 月與 11 至 12 月的不同司令部名稱。因此選年末呈現 USTDC。 |
| [FRUS，1955–1957 年第三卷文件 153](https://history.state.gov/historicaldocuments/frus1955-57v03/d153) | 1956 年編註同時提及協防司令與顧問團團長。 |
| [FRUS，1958–1960 年第十九卷文件 336](https://history.state.gov/historicaldocuments/frus1958-60v19/d336) | 1960 年 6 月臺北會談背景。遊覽路線未套用任何特定人物的行程。 |
| [北市影像地圖，明治橋部件存放處](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Subdistrict/Shilin/Hougang/明治橋部件存放處.html) | 文史整理所列的 1933 年第二代明治橋全長 120 公尺，車道寬 10 公尺，兩側人行道各 3.5 公尺。模型按此設定橋身、石欄及一對青銅燈柱，兩端另加引道。1960 年代場景採 1968 年拓寬前的形制。橋拱分段和引道曲率仍為示意。 |
| [Taiwan.md，圓山大飯店](https://github.com/frank890417/taiwan-md/blob/0f052d1bfe92bbd73e67e364a6fe2fd165c24c0a/knowledge/History/圓山大飯店.md) | 二手資料用於比對早期兩層樓描述。兩翼依照片位置在 1960 年代呈現，無法確定增建時間。 |

FRUS 文件以[美國國務院歷史辦公室公開 XML](https://github.com/HistoryAtState/frus/tree/e971439bc93cff20e2e72f7ed8a70118b336b954/volumes)核讀。前述文獻只能支持各自列出的細節，未提供建物精確坐標。圓山之外的街區依地理關係與年代特徵推估。外部照片未收錄到網站。

## 延伸查考

- [美國國家檔案館，日本降書](https://www.archives.gov/milestone-documents/surrender-of-japan)
- [國家檔案館](https://www.archives.gov.tw/) 可檢索「臺灣受降」「臺灣省警備總司令部」。
- [美國國務院，Foreign Relations of the United States, 1955–1957, Volume II, China](https://history.state.gov/historicaldocuments/frus1955-57v02)
- [中央研究院，臺北市百年歷史地圖](https://gissrv4.sinica.edu.tw/gis/taipei.aspx)

## 重製區域高程

下載 [N24E121](https://huggingface.co/datasets/allenai/srtm-global-void-filled/resolve/main/N24/SRTM3N24E121V2.tif) 與 [N25E121](https://huggingface.co/datasets/allenai/srtm-global-void-filled/resolve/main/N25/SRTM3N25E121V2.tif)。以安裝 Pillow 的 Python 執行以下命令，產生已隨專案附上的 `src/assets/basin.json`。

```sh
python3 tools/elevation.py SRTM3N24E121V2.tif SRTM3N25E121V2.tif
```

## 檔案

- `src/region.js` 地形取樣、區域地點、道路與水系。
- `src/atlas.js` 站點選擇、導覽路線圖與駕車小地圖。
- `src/tour.js`、`src/player.js` 航拍站點、鏡頭取景、計時與播放控制。
- `test/tour.test.js` 各年代導覽站點、歷史鏡頭與播放進度測試。
- `src/blocks.js` 與 `src/townscape.js` 聚落形狀、分區密度、街廓、屋頂、外牆與植被。
- `test/blocks.test.js` 檢查車道及河岸淨空、街區覆蓋與年代差異。
- `src/city.js` 道路、宿舍、街屋及街區地標。
- `src/coachwork.js`、`src/saloon.js` 與 `src/finish.js` 車身網格、會車、車內近景及材質。
- `src/materials.js` 與 `src/film.js` 路面、磚牆、店招、樹冠及底片效果。

- `src/history.js` 時間軸、年代可見性、位置註解與標示點。
- `src/terrain.js` 地形、河彎、路網與地表材質。
- `src/model.js` 依時期組裝建築、橋梁、植栽及街道物件。
- `src/main.js` 鏡頭、標籤避讓、時間軸和地點索引。
- `test/history.test.js` 年代、地標分布與地形條件測試。

- `src/routes.js` 行車路徑、曲率和最近路段。
- `src/trip.js`、`src/reel.js`、`src/flight.js` 行車路線、彎道、環城鏡位、播放速度和章節。
- `src/portrait.js`、`src/grasp.js`、`src/steering.js` 駕駛兵頭部、握姿與手臂動作，`test/driver.test.js` 檢查臉部深度、手指接縫及輪圈接觸。
- `src/walk.js` 行人步態，`test/motion.test.js` 檢查動作及航拍視線。
- `src/sky.js` 天空、霧色與光照，`src/entourage.js` 植栽貼圖，`src/finish.js` 車身漆面與後視鏡。
- `test/trip.test.js` 乘車路線、路口、座標連續性及升空時機測試。
- `src/drive.js` 車輛控制、沿街鏡頭、巡遊與地標跳轉。
- `src/street.js` 橋面、欄杆、路燈、街道與指標。
- `tools/jeep.py` 以 Blender 4.3 建立原創吉普車。若要重製已附的 GLB，從專案根目錄執行 `blender -b -t 2 -P tools/jeep.py`。
- `test/routes.test.js` 路面、坡度、轉接和地標定位測試。

## 更新 GitHub Pages

原始碼與建置快照在 `main`，公開網站由 `gh-pages` 分支根目錄提供。兩個分支的追蹤內容不同。先在專案根目錄執行 `npm run pages`，測試通過後會建置並更新 `docs/index.html`。檢查結果，將程式變更與 `docs` 一起提交到 `main`，推送後再發布該次提交的靜態檔案。

```sh
git fetch origin main gh-pages
git diff --exit-code origin/main -- docs
tree=$(git rev-parse origin/main:docs)
release=$(git commit-tree "$tree" -p origin/gh-pages -m "Publish $(git rev-parse --short origin/main)")
git push origin "$release:refs/heads/gh-pages"
```

以上發布步驟保留既有網站分支歷史。`docs/.nojekyll` 讓 GitHub Pages 直接提供靜態網頁，模型和程式碼都已內嵌。可在 [Actions](https://github.com/clarencechien/us-in-tw-hist/actions) 查看建置與部署結果。
