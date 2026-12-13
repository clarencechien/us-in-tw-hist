# 臺北時光地圖 · 圓山

[開啟 GitHub Pages 全景](https://clarencechien.github.io/us-in-tw-hist/)

以 Three.js 重建從中山北路三段向北眺望基隆河、圓山與劍潭山的局部全景。預設開啟 1960 年代。切換年代會保持鏡頭位置，方便觀察同一地點。

## 駕車回到圓山

點選「駕車漫遊」進入中山北路。按「自動巡遊」沿路行駛，或以 W／S 前進與倒車、A／D 左右偏移、空白鍵煞車。手機可長按控制鍵。點「駕駛座」切換視角，拖曳環視，按準星看回前方。點「結束漫遊」回到航拍。

- **中山北路** ｜ 自南向北經營區、橋面、基隆河與北岸山腳。
- **營區商店街** ｜ 自西向東穿過林蔭大道，途經商店和海軍販賣部一帶。
- **圓山公園** ｜ 沿動物園和兒童樂園南側往東。

可在路口按「轉入」換路，也能從選單切換路線、跳到附近景點或用滑桿調整進度。地點索引會把鏡頭移到鄰近路段。駕車採引導路線，僅在道路範圍內偏移。車速依場景單位估算。路線、路牌和車輛都是敘事示意，沒有對應到特定軍人的實際行程。

在橋上停車並切換年份，可以從同一路段看明治橋與中山橋的地名更迭。1944 和 1945 年隱藏美軍吉普車，改用沿街視角。

## 開啟與開發

使用支援 WebGL 2 的瀏覽器。建議使用 Node.js 22.12 以上版本。

```sh
npm ci
npm run dev
npm test
npm run build
```

建置後可直接開啟 `dist/index.html`。Three.js、控制器、模型與樣式都在同一個 HTML 內，無須圖資服務或金鑰。延伸查考連結須連網。

拖曳旋轉，右鍵拖曳平移，滾輪縮放。手機用雙指縮放與平移。點選地名可看位置說明，或在地點索引裡搜尋當期地名。標籤過密時會自動隱藏一部分。左右方向鍵可逐段回看或前進，末段按播放會從頭開始。

## 史料界線

構圖依據為委託者提供、題有「台北，台灣 1960 年代」的北向斜航拍圖。照片作者及拍攝日期待考，原圖未收錄。由路軸、河彎、橋梁與營區相對關係目視建模。坐標屬場景內部單位，無經緯度校正。河道、山形、道路與建物量體均為示意。四周市街、樹木、車輛由固定亂數種子生成，不能用於個別地址辨識。

| 時間 | 事件與場景 |
| --- | --- |
| 1944 | 日治末期，敕使街道、明治橋、臺灣神宮。神宮於該年改稱，未細分火災前後。 |
| 1945-08-15 | 日本天皇廣播宣布接受《波茨坦公告》。 |
| 1945-09-02 | 日本在東京灣簽署降書。與八月沿用同一個戰時示意場景。 |
| 1945-10-25 | 中華民國代表陳儀在臺北公會堂受降，會場位於畫面範圍外。模型由此切換至戰後階段。 |
| 1951-05-01 | 美軍顧問團團長蔡斯抵臺。 |
| 1952 | 圓山大飯店開幕。以低樓示意早期館舍。 |
| 1955 年末 | 以當年 11 至 12 月的職銜標出美軍協防臺灣司令部（USTDC）。 |
| 1960 年代 | 依參考圖標示軍事單位及周邊民生設施。 |

事件日期與建築的拆建、改名、進駐日期須分開理解。早期場景為沿同一地景回推的假設，沒有逐年航測或建築竣工記錄支持。介面在不同節點更換神宮、營舍及福利設施，用於比較時期特徵。

## 史料校核與建模取捨

網站「史料說明」依時間軸節點列出文獻。選取橋梁、飯店或美軍單位，可從「相關史料」開啟該筆說明。文獻資料見 `src/evidence.js`。

| 查閱資料 | 用在模型或時間軸的哪一部分 |
| --- | --- |
| [美國國務院 FRUS，1947 年第七卷文件 328](https://history.state.gov/historicaldocuments/frus1947v07/d328) | 以駐臺北領事報告的編註核對 1945 年 10 月 25 日的受降與接收。 |
| [FRUS，1951 年第七卷第二冊文件 128](https://history.state.gov/historicaldocuments/frus1951v07p2/d128) | 7 月 6 日報告引述 6 月 27 日致蔡斯信，明列 5 月 1 日抵臺。顧問團早期營舍的棟數與位置仍為推估。 |
| [FRUS，1955–1957 年第二卷人物表](https://history.state.gov/historicaldocuments/frus1955-57v02/persons) | Alfred M. Pride 條目分列 4 至 10 月與 11 至 12 月的不同司令部名稱。因此選年末呈現 USTDC。 |
| [FRUS，1955–1957 年第三卷文件 153](https://history.state.gov/historicaldocuments/frus1955-57v03/d153) | 1956 年編註同時提及協防司令與顧問團團長。 |
| [FRUS，1958–1960 年第十九卷文件 336](https://history.state.gov/historicaldocuments/frus1958-60v19/d336) | 1960 年 6 月臺北會談背景。遊覽路線未套用任何特定人物的行程。 |
| [北市影像地圖，明治橋部件存放處](https://github.com/learnresearcher/taipei-image-map/blob/c2852f8def687ee5e50f9610b70619d695961aa8/Subdistrict/Shilin/Hougang/明治橋部件存放處.html) | 文史整理所列的 1933 年第二代明治橋全長 120 公尺，車道寬 10 公尺，兩側人行道各 3.5 公尺。模型按此設定橋身、石欄及一對青銅燈柱，兩端另加引道。1960 年代場景採 1968 年拓寬前的形制。橋拱分段和引道曲率仍為示意。 |
| [Taiwan.md，圓山大飯店](https://github.com/frank890417/taiwan-md/blob/0f052d1bfe92bbd73e67e364a6fe2fd165c24c0a/knowledge/History/圓山大飯店.md) | 二手資料用於比對早期兩層樓描述。兩翼依照片位置在 1960 年代呈現，無法確定增建時間。 |

FRUS 文件以[美國國務院歷史辦公室公開 XML](https://github.com/HistoryAtState/frus/tree/e971439bc93cff20e2e72f7ed8a70118b336b954/volumes)核讀。前述文獻只能支持各自列出的細節，未提供建物精確坐標。其他街道與地標仍以使用者的斜航拍圖為主要依據。

## 延伸查考

- [美國國家檔案館，日本降書](https://www.archives.gov/milestone-documents/surrender-of-japan)
- [國家檔案館](https://www.archives.gov.tw/) 可檢索「臺灣受降」「臺灣省警備總司令部」。
- [美國國務院，Foreign Relations of the United States, 1955–1957, Volume II, China](https://history.state.gov/historicaldocuments/frus1955-57v02)
- [中央研究院，臺北市百年歷史地圖](https://gissrv4.sinica.edu.tw/gis/taipei.aspx)

## 檔案

- `src/history.js` 時間軸、年代可見性、位置註解與標示點。
- `src/terrain.js` 地形、河彎、路網與地表材質。
- `src/model.js` 依時期組裝建築、橋梁、植栽及街道物件。
- `src/main.js` 鏡頭、標籤避讓、時間軸和地點索引。
- `test/history.test.js` 年代、地標分布與地形條件測試。

- `src/routes.js` 行車路徑、曲率和最近路段。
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
