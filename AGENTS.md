# AGENTS.md

給 AI 寫程式工具（Claude Code、Cursor、Codex 等）看的專案說明。人類組員請先看 README.md。目前進度與待辦見 `docs/進度與待辦.md`。

## 專案

口袋教練 Pocket Coach：手機優先的重訓網頁，程式設計課期末專題（第 24 組，四人，12/21 繳交）。功能：點肌肉圖選部位並附系統建議、產生附動畫示意圖的課表、器材被占用時換動作、每組回報感覺並建議下次重量、顯示台大健身中心人數。

## 技術限制（不要改變）

- 純 HTML／CSS／JavaScript，**沒有框架、沒有 build、沒有 npm**。不要加 React、TypeScript、打包工具或任何需要安裝的東西。
- 直接由 GitHub Pages 發布 `main` 分支的根目錄；`index.html` 必須能直接被瀏覽器打開。
- 外部資源只有 Google Fonts。不要新增 CDN 函式庫，除非組員明確要求。
- **不要把任何 API 金鑰、密碼或權杖寫進前端程式**。之後若要接 AI，必須透過後端（例如 Cloudflare Workers），並先和組員討論。

## 檔案與程式結構

- `index.html`：頁面骨架，很少改。
- `style.css`：樣式。顏色只用最上面 `:root` 定義的變數；淺色和深色兩組都要改（`@media (prefers-color-scheme: dark)` 與 `:root[data-theme="dark"]` 兩處）。
- `logic.js`：重量建議、起始重量、組數次數與恢復狀態的純計算函式（不讀全域狀態 `S`，供瀏覽器與 Node.js 測試共用）。
- **地點與重量單位**：`S.loc` 是 `ntu`（台大健身中心）或 `other`。選台大時 `applyLoc()` 把 `LB_EQ` 裡的插銷式機器設成 `e.lb=true`、加重單位每格 `LB_STEP` 磅。**重量內部一律存公斤**，只在畫面上用 `showW()`／`wTxt()` 換成磅；不要把磅存進紀錄。
- `app.js`：整個程式在一個 IIFE 裡，依註解標題分區（搜尋 `/* ───── `）：
  - `肌群、器材`：`MUS`、`EQ`、`MACHINE` 等常數。
  - `動作資料`：用 `X(id, 名稱, 英文, 主要肌群, 次要肌群, 動作模式, 器材, 難度, 多關節, 加重單位, 單位, 中等起始重量, 要點, 示意圖)` 新增動作。`id` 一旦用過就不要改，訓練紀錄靠它對應。`unit` 是 `kg`、`each`（啞鈴每手）、`bw`（徒手）、`sec`（秒）。
  - `示意圖`：`POSE[鍵] = [起始, 結束]`。座標是 100×90 的格子，地板 y=84；`l` 是身體折線，第一段必須是軀幹（脖子 → 髖），從髖出發的是腿，其餘是手臂；`p` 是器材（`r` 方塊、`l` 線、`k` 纜繩、`c` 槓片）。起始和結束的折線數量與點數要一致，動畫才能平滑內插。
  - `狀態與儲存`：狀態物件 `S` 存在 localStorage，鍵是 `KEY`。**如果改了 `S` 的結構而舊資料會出錯，要把 `KEY` 的版本號加一**，不要寫會讓舊使用者當掉的程式。
  - `計算`：恢復狀態、起始重量、課表產生（`makePlan`）、換動作（`alts`）、下次重量建議（`suggest`）。
  - `畫面`：每個畫面一個 `render…()` 函式，用樣板字串產生 HTML。使用者輸入或資料中的文字一律經過 `esc()`。
  - `事件`：所有按鈕用 `data-act` 屬性，集中在一個 click 監聽器處理。新增按鈕時沿用這個模式，不要另外綁事件。

## 寫法慣例

- 介面文字一律**繁體中文（台灣用語）**，簡短、直接，從使用者角度寫（例如「有人在用，換一個」）。
- 手機優先：主要測試寬度 375px，按鈕高度至少 44px，不能出現橫向捲動。
- 動作提示、起始重量、恢復時間都是一般原則；不要寫成醫療建議，涉及疼痛或受傷時只提醒諮詢專業人員。
- 保持現有的小函式與短變數風格，不要為了改一個功能就大規模重構或重新排版整個檔案，方便組員看 PR 的差異。

## 改完要檢查

1. 在專案資料夾執行 `node --test`，確認重量建議與計算邏輯的自動測試全部通過。
2. 在專案資料夾執行 `python3 -m http.server 8000`，用瀏覽器打開 <http://localhost:8000>。
3. 用手機寬度（375px）走一遍：問卷 → 選部位 → 產生課表 → 開始訓練 → 打勾一組並回報感覺 → 換動作 → 結束訓練 → 看紀錄。
4. 切換深色模式再看一次。
5. 瀏覽器 console 不能有錯誤。
6. 有改 `index.html`、`style.css`、`app.js`、`logic.js` 時，把 `sw.js` 的 `VERSION` 加一（例如 `pc-v1` → `pc-v2`），使用者才會拿到新版。新增檔案也要加進 `sw.js` 的 `FILES`。

## 協作

- 不要直接改 `main`。每項修改開一個分支，用 Pull Request 合併，PR 說明寫清楚改了什麼、怎麼測的。
- 每項工作對應一個 GitHub issue，裡面寫了要改哪裡、範例程式與完成標準；動手前先讀對應的 issue。#3、#5 的畫面要照 `docs/mockups/` 的示意圖做。
- 整體架構的流程圖在 `README.md` 的「整體怎麼運作」。

## 人數資料

- 來自另一個 repo `kobechiu/gym-crowd`，由 cron-job.org 每 10 分鐘觸發 GitHub Actions 收集，實際間隔約 10 分鐘。**不要在這個 repo 裡抓取場館網站**，網頁只讀 gym-crowd 產生的檔案。
- 讀取網址用 `https://raw.githubusercontent.com/kobechiu/gym-crowd/main/data/…`，可以跨網站讀取（CORS 允許），但有約 5 分鐘快取。
  - `data/latest.json`：最新一筆人數。
  - `data/YYYY-MM.csv`：每月的歷史紀錄（欄位 `time, venue, facility, count, capacity, status`）。
  - `data/weekly_avg.json`：每週各時段平均人數，由 #5 製作中，格式寫在 issue #5。
- `app.js` 的 `loadCrowd()` 讀 `latest.json`、`loadWeek()` 讀 `weekly_avg.json`，`crowdPanel()` 依讀取狀態畫卡片；`NTU` 只剩最適與上限人數。
- 資料可能過舊或讀取失敗：要顯示「更新於幾分鐘前」，超過 30 分鐘標示可能過舊，失敗時其他功能照常運作（見 `docs/mockups/` 的四種狀態）。
- 做統計時只用 gym-crowd `analysis/clean.py` 判定為「正常」的資料；官方開放時間：平日 6–22、週六 9–22、週日 9–18。
