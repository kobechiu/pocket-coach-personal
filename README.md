# 口袋教練 Pocket Coach

今天練什麼、器材被占用換什麼、下次加多少。

手機優先的重訓網頁：點肌肉圖選部位（附系統建議），產生附動畫示意圖的課表；器材有人在用時一鍵換動作；每組回報「太輕／剛好／太重」，自動調整下一組和下次的重量。程式設計期末專題。

## 整體怎麼運作

專案分成兩個 repo：**gym-crowd** 負責收集台大健身中心人數，**pocket-coach**（這裡）是使用者看到的網頁。兩邊只透過「資料檔」連在一起，網頁不需要後端伺服器。

```mermaid
flowchart TD
    subgraph 收集["① 資料收集（gym-crowd repo，自動執行）"]
        A["cron-job.org<br>每 10 分鐘叫一次"] --> B["GitHub Actions<br>collect.yml"]
        B --> C["collector/collect.py<br>抓臺大體育室場地租借系統的人數"]
        C --> D[("data/2026-MM.csv<br>每筆歷史紀錄")]
        C --> E[("data/latest.json<br>最新一筆")]
    end

    subgraph 分析["② 資料分析（gym-crowd repo）"]
        D --> F["analysis/clean.py<br>標成 正常／閉館／異常／缺值"]
        F --> G[("data/weekly_avg.json<br>每週各時段平均（#5 製作中）")]
    end

    subgraph 網頁["③ 口袋教練網頁（pocket-coach repo，GitHub Pages）"]
        H["index.html + style.css + app.js"]
        H --> I["首頁：即時人數卡片（#3）<br>時段熱度圖、何時人少（#5）"]
        H --> J["選部位 → 產生課表 → 訓練中換動作、回報重量"]
        J --> K[("手機瀏覽器 localStorage<br>訓練紀錄、個人設定")]
    end

    E -- "網頁直接讀 raw.githubusercontent.com" --> I
    G -- "網頁直接讀" --> I
    L(["使用者手機"]) --> H
```

**一句話：** 機器每 10 分鐘把人數存成檔案 → 網頁打開時去讀那個檔案 → 顯示給使用者看。訓練紀錄只存在使用者自己的手機，不會上傳。

## 我們怎麼一起改

```mermaid
flowchart LR
    A["在 GitHub 認領 issue"] --> B["開新分支<br>例：issue-3-crowd"]
    B --> C["修改程式<br>本機打開網頁測試"]
    C --> D["commit + push"]
    D --> E["開 Pull Request<br>寫上 closes #3"]
    E --> F{"組員看過<br>沒問題？"}
    F -- 要修改 --> C
    F -- 可以 --> G["合併到 main"]
    G --> H["GitHub Pages 自動更新<br>線上版就看得到"]
```

| 誰 | 負責的 issue | 內容 |
|---|---|---|
| 邱詩蘋 | #1、#2、#6，#5 的資料端 | 人數收集、資料品質、產生 weekly_avg.json |
| 王宥羚 | #3、#7，#5 的網頁端 | 網頁讀即時人數、畫熱度圖 |
| 王紹恩 | #4、#8 | 見各 issue |
| 邱耀陞 | #9、#10 | 見各 issue |
| 待定 | #11 | 期末報告統整 |

詳細的做法與完成條件寫在每個 [issue](https://github.com/kobechiu/pocket-coach/issues) 裡。

## 線上版

GitHub Pages 開啟後的網址：`https://kobechiu.github.io/pocket-coach/`

## 文件

- 期末專案企劃書（11/24 繳交）：[內容](docs/proposal.md)｜[Word 檔](docs/proposal.docx)｜[PDF](docs/proposal.pdf)

修改企劃書時，`proposal.md` 是原稿；改完記得同步更新 Word 檔與 PDF。

## 在自己電腦上跑

不需要安裝任何套件，只要有 Python（macOS 內建）：

```bash
cd pocket-coach
python3 -m http.server 8000
```

打開 <http://localhost:8000>。改完檔案重新整理就看得到。

也可以直接用瀏覽器打開 `index.html`，但部分瀏覽器對本機檔案有限制，建議用上面的方式。

## 檔案

| 檔案 | 內容 | 誰最常改 |
|---|---|---|
| `index.html` | 頁面骨架 | 很少改 |
| `style.css` | 所有樣式；最上面的 `:root` 是顏色與字型設定（淺色、深色各一組） | 介面 |
| `logic.js` | 重量建議、起始重量與恢復狀態的純計算規則 | 計算規則 |
| `test/` | 自動測試（在專案資料夾執行 `node --test`） | 測試 |
| `app.js` | 所有程式。依區塊分段，搜尋註解標題就能找到 | 見下表 |
| `sw.js`、`manifest.webmanifest`、`icons/` | 離線使用與加到主畫面（PWA）。**改版時把 `sw.js` 的 `VERSION` 加一** | 介面 |

`app.js` 的主要區塊：

| 區塊（搜尋這段註解） | 內容 |
|---|---|
| `動作資料` | 55 個動作：名稱、肌群、器材、難度、起始重量、動作要點。**校對動作資料改這裡** |
| `示意圖` | 每個動作模式的起始／結束姿勢座標，以及繪製方式 |
| `台大健身中心人數` | 首頁的即時人數（`latest.json`）、每週各時段熱度圖與「何時人少」（`weekly_avg.json`） |
| `計算` | 恢復狀態、起始重量、課表產生、換動作、下次重量建議的規則 |
| `畫面` | 問卷、首頁、課表、訓練中、紀錄、我的 |
| `事件` | 按鈕點擊後做什麼 |

## 組員怎麼一起改

1. 接受 repo 的協作邀請（email 或 GitHub 通知）。
2. 下載專案：
   ```bash
   git clone https://github.com/kobechiu/pocket-coach.git
   ```
3. 每次要改東西，先開一個自己的分支：
   ```bash
   git switch -c 你的名字/要改的事
   ```
4. 改完、在本機確認沒問題後：
   ```bash
   git add -A
   git commit -m "說明改了什麼"
   git push -u origin HEAD
   ```
5. 到 GitHub 網頁按 **Compare & pull request** 開 PR，請另一位組員看過再按 Merge。合併到 `main` 後，線上版約 1 分鐘內自動更新。

開始改之前先 `git switch main && git pull`，拿到大家最新的版本，可以減少衝突。

## 注意

- 紀錄存在使用者手機的瀏覽器裡（localStorage），換手機或清除瀏覽器資料就會不見。
- 動作提示、起始重量與示意圖都是一般原則，正式使用前要請懂重訓的人校對。
- 台大健身中心人數來自另一個 repo [`gym-crowd`](https://github.com/kobechiu/gym-crowd) 的收集程式；網頁之後可以改成直接讀取它的 `data/latest.json`。
