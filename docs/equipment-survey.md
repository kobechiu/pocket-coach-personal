# 台大健身中心器材實地調查

| 器材 | 對應代號 | 數量 | 備註 |
| --- | --- | --- | --- |
| 槓鈴 | barbell | 3 | 有不同使用方式：硬舉用、練二頭、直空槓 |
| 深蹲架 | rack | 3 | |
| 臥推椅 | bench | 3 | |
| 啞鈴 | db | 3 | 兩組重量為1kg-50kg，一組重量為1kg-10kg的啞鈴塔 |
| 壺鈴 | kb | 3 | 重量為6kg、12kg、20kg |
| 纜繩機 | cable | 2 | 12.5pd-200pd |
| 滑輪下拉機 | lat | 2 | 12.5pd-200pd |
| 坐姿划船機 | row | 1 | |
| 蝴蝶機 | pecdeck | 2 | 12.5pd-200pd |
| 史密斯機 | smith | 2 | |
| 腿推機 | legpress | 1 | 10kg–180kg |
| 腿伸屈機 | legext | 2 | 12.5pd-200pd |
| 腿彎舉機 | legcurl | 2 | 見下方 12/18 補充 |
| 引體向上架 | pullup | 1 |  |
| 雙槓 | dip | 1 | 12.5pd-200pd |
| 胸推機 | chestpress | 1 | 12.5pd-200pd |
| 三頭下壓機 | triceppress | 1 | 12.5pd-200pd |
| 肩推機 | shoulderpress | 1 | 12.5pd-200pd |
| 坐姿背部伸展機 | backext | 1 | 12.5pd-200pd |
| 趴姿彎腿機 | pronelegcurl | 1 | 12.5pd-200pd |
| 腰部旋轉訓練機 | torsorot | 1 | 12.5pd-200pd |

## 12/18 補充：配重片數字與新增器材

實地拍照確認。配重片上沒有寫單位，對照 Life Fitness／Hammer Strength 官方規格判斷為**公斤**：坐姿划船機配重 295 lb（138 kg）、肩推機 200 lb（95 kg），和配重片上最大的數字 138、95 一樣。纜繩機在使用者測試中也確認是公斤。上表寫的「12.5pd-200pd」以這裡為準。

| 器材 | 品牌 | 配重片數字（公斤） | 程式裡的代號 |
| --- | --- | --- | --- |
| 肩推機 | Hammer Strength | 5、10、15、20、25，之後每格 +7 到 95；上方另有 2.5 加重塊 | shoulderpress |
| 腿伸屈機 | Hammer Strength | 5、12、19…每格 +7（照片看得到 75，以下推測到 96） | legext |
| 腿彎舉機（2 台） | Hammer Strength | 5、10、15、20…（只看得到上半部，推測和肩推機相同） | legcurl |
| 坐姿划船機 | Life Fitness | 5、12、19…每格 +7 到 138 | row |
| 腰部旋轉機 | Life Fitness | 5、12.5、20…每格 +7.5 到 80；另有 2.5／5 加重 | torsorot |
| 纜繩機（可調高度，附繩索） | — | 2.5、5…17.5，之後 21.25、25…每格 +3.75 到 47.5 | cable |
| 雙邊滑輪 Low Row（貼紙：每個把手的阻力） | Life Fitness | 5、12.5、20…每格 +7.5 到 50，之後每格 +10 到 130 | 纜繩坐姿划船（cablerow） |
| 側平舉機（新增） | Life Fitness | 和肩推機相同 | lateralm |
| 二頭彎舉機（新增） | Hammer Strength | 和肩推機相同 | curlm |
| 坐姿腿推機，插銷式（新增） | Hammer Strength | 5、15、25…每格 +10（看得到 65，以下推測到 135） | seatlegpress |
| 臀推機，掛槓片（新增） | Nautilus | 掛公斤槓片 | hipthrustm |
| 輔助引體向上／雙槓機 | Hammer Strength | 有配重片，數字看不清楚 | 尚未加入 |
| 白色掛片機（有肩墊與斜踏板，可能是鐘擺深蹲機） | — | 掛公斤槓片 | 尚未加入，待確認 |

程式寫在 `app.js` 的 `STACK`；以後確認了推測的部分，只要改那一行。

