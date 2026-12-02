# 田園語遊

香港小學二年級中國語文練習遊戲（網頁版）。學生在農場地圖上選擇地點，以「點選」完成五類語文任務；答對／答錯即時回饋，完成關卡後返回總圖繼續探索。

**永久試玩連結：**

| 網站 | 固定網址 |
|------|----------|
| GitHub Pages | [https://angusqaq.github.io/tianyuan-yuyou/](https://angusqaq.github.io/tianyuan-yuyou/) |
| Surge | [https://tianyuan-yuyou.surge.sh](https://tianyuan-yuyou.surge.sh) |

無需安裝。電腦與手機瀏覽器皆可開啟（建議直式手機或平板）。

---

## 這是一款怎樣的程式

| 項目 | 說明 |
|------|------|
| 類型 | 網頁瀏覽器遊戲（HTML／CSS／JavaScript） |
| 對象 | 香港小二中文學習 |
| 文案 | 繁體中文（香港書面語） |
| 操作 | 觸控與滑鼠同一套「點選」 |
| 存檔 | 僅本機（例如錯題紀錄）；不上網帳號、不連線伺服器答題 |
| 聲音 | 背景音樂可循環；可調音量或靜音；無粵語語音朗讀 |

畫面風格為柔和扁平卡通農場（粉綠／奶油／淺藍），角色與答題塊為透明底剪影。

---

## 遊戲截圖

![主頁](readme-shots/01-home.png)

![農場選關總圖](readme-shots/02-hub.png)

![關卡答題畫面](readme-shots/03-level.png)

---

## 怎麼玩（跟著環節學）

不必先讀長篇說明。請依下列環節順序玩一輪：每完成一步，下一關的操作就會自然學會。

### 1. 進入主頁，開始遊戲

開啟上方永久連結 → 進入主頁 → 點「開始遊戲」（或同等入口）。可先略過開場教學分頁。

### 2. 選擇難度

簡單／中等／困難會改變題目份量與選項數量。可在總圖或主頁重選。

### 3. 在農場總圖選地點

總圖上有五個地點。點一個熱點，就進入該關：

| 地點 | 學什麼 | 你怎麼做 |
|------|--------|----------|
| 菜園 | 錯別字判斷 | 點句子裏的錯字 |
| 魚塘 | 重組句子 | 依序點字塊填入空格 |
| 牧場 | 排句成段 | 依序點句塊填入空格 |
| 穀倉 | 量詞填空 | 點正確選項 |
| 果園 | 看圖造句 | 點字詞與標點填入句槽，組成呼應圖意的完整句 |

完成的關會蓋上完成印章。手機直式畫面可上下捲動，確保五個地點都能點到。

### 4. 關內答題

- **看題幹**（菜園看句子；果園先看故事圖）。
- **點選作答**：點字、點選項，或點字塊／句塊入空格。
- **答對**：看到解釋，繼續下一題。
- **答錯**：彈出書面語解釋（說明錯在哪、應怎樣），可再試。沒有「關內回主頁」；走完本關或重開才回總圖。

### 5. 提示與錯題本

- **提示**：可多次使用；內容是本題具體線索，不是空泛鼓勵。
- **錯題本**：答錯會自動記下題目、解釋與正確答案，方便稍後重看（資料留在本機）。

### 6. 聲音

頂欄可開音量面板：靜音，或分別調背景音樂與按鈕音效。首次在手機上播放音樂，通常要先點一下畫面解鎖音訊。

### 7. 單一關卡結束

該關題目全部完成後，會出現完結畫面，點「返回農場」回到總圖。該地點會蓋上完成印章，可再選其他地點。答對解釋也會保留至點「繼續」，方便讀完後再進下一題。

### 8. 五關都完成

同一難度下，菜園、魚塘、牧場、穀倉、果園五個印章都齊了，會先出現全屏稱讚畫面（「五關完成！你是語文小能手！」），再點「回到主頁」返回總圖。

這樣一路玩下來，不用先背長篇說明，也能學會五種點選答題方式。

---

## 學習重點（對應關卡）

1. **錯別字**：在真實句子中找出形近或常見錯字，並看見正確寫法。  
2. **重組句子**：按語序把字排成通順的句子。  
3. **排句成段**：把句子排成一段，注意句末標點。  
4. **量詞**：為名詞選恰當量詞。  
5. **看圖造句**：根據圖意組成完整、有標點、前後一致的書面語句子。

---

## 本機開啟（開發用）

倉庫根目錄已含可直接託管的靜態檔（`index.html`、`js/`、`art/`、`audio/` 等）。用任何靜態伺服器開啟根目錄即可，例如：

```bash
npx --yes serve .
```

正式公開網址請用上方 **GitHub Pages** 或 **Surge** 永久連結。

---

## GitHub Actions → Surge 部署

部署流程：**GitHub 儲存程式碼 → GitHub Actions 檢查及建置 → 發布到 Surge → 核對線上首頁**。參考「[速攻文憑試](https://github.com/angusQAQ/hkdse-chi)」的自動部署方式。

Surge 固定發布網址為 [https://tianyuan-yuyou.surge.sh](https://tianyuan-yuyou.surge.sh)。GitHub Pages 固定網址為 [https://angusqaq.github.io/tianyuan-yuyou/](https://angusqaq.github.io/tianyuan-yuyou/)。

往後的遊戲修改以 GitHub `main` 為版本來源，同步更新 GitHub Pages 與 Surge。推送後須分別確認兩個網站的部署結果，並核對線上遊戲檔案；只有推送成功或其中一站更新成功，尚未完成兩站同步。若任何一站部署失敗，應記錄原因並修復後重試。

### 首次設定

在本倉庫的 [Settings → Secrets and variables → Actions](https://github.com/angusQAQ/tianyuan-yuyou/settings/secrets/actions) 設定以下 **Repository secrets**：

| 名稱 | 內容 |
|------|------|
| `SURGE_TOKEN` | 有權發布目標網站的 Surge 帳號 token |
| `SURGE_LOGIN` | 同一 Surge 帳號的登入電郵 |

可在自己的電腦以 Surge CLI 登入並取得部署 token；憑證只放入 GitHub Secrets，不要寫進原始碼、commit 或聊天訊息。另一個倉庫的 Repository secrets 不會自動共用；若已使用 Organization secrets，須確認此倉庫獲准存取。

網站移交至新 Surge 帳號後，須將這兩項 Secrets 更新為有權發布該網站的新帳號資料，再執行部署流程。Mac 上的 Surge 登入不會自動更新 GitHub Secrets。

若要使用另一個網站網址，在同一設定頁的 **Variables** 新增 `SURGE_DOMAIN`，例如 `your-site.surge.sh`，只填主機名稱，不含 `https://` 或路徑。帳號必須擁有該網域的發布權限。

### 自動與手動發布

- 每次推送至 `main`，GitHub Pages 部署及 `.github/workflows/deploy-surge.yml` 會各自執行；須確認兩者均成功。
- Pull request 只執行安裝、檢查和建置，不會部署。
- Surge 發布前會執行完整遊戲回歸測試；發布後再對 GitHub Pages 和 Surge 各自執行桌面 Chromium、桌面 WebKit 及 iPhone WebKit 的線上測試。報告與失敗截圖會保存在 Actions artifacts 七天。
- 可到 [Actions → Build and deploy to Surge](https://github.com/angusQAQ/tianyuan-yuyou/actions/workflows/deploy-surge.yml) 選擇 **Run workflow**，使用 `main` 手動發布。
- 建置會先檢查 JavaScript 語法，再把 `index.html`、CSS、manifest、`js/`、`art/`、`audio/` 複製至 `dist/`。只有 `dist/` 會發布，建置結果亦會保存為 Actions artifact 七天。
- 部署後會透過 HTTPS 下載首頁，與本次建置的 `index.html` 比對。請確認 Actions 的部署和驗證步驟均成功；缺少憑證或網域權限時會失敗，不代表網站已上線。

本機重現建置（Node.js 22 或以上）：

```bash
npm ci
npm run build
python3 -m http.server 3000 --bind 0.0.0.0 --directory dist
```

需要從本機發布時，先建置，再於已安全設定 `SURGE_TOKEN`、`SURGE_LOGIN`（及選填 `SURGE_DOMAIN`）的環境執行 `npm run deploy`。Three.js 0.160.0 已隨網站提供於 `js/vendor/`，授權見同目錄的 `THREE-LICENSE.txt`；遊玩時無需連線外部 CDN。WebGL 不可用或中斷時，會使用原生圖片背景繼續答題。

目前使用的圖片副檔名須與實際編碼一致。部分舊 PNG 網址為相容已快取的版本而保留，新版會使用格式正確的 JPEG 網址。

### 遊戲回歸檢查

```bash
npm ci
npx playwright install --with-deps chromium webkit
npm run test:assets
npm test
```

測試涵蓋桌面 Chromium／WebKit、iPhone 尺寸的觸控模擬及 WebKit 豎屏和橫屏，逐題完成五關與三種難度，並檢查錯答重試、提示、錯題本、音量、教學、旋轉、背景重試和載入失敗復原。WebKit 是 Safari 引擎測試；iPhone 真機、瀏覽器網址列及安全區仍需實機確認。

可用 `QA_BASE_URL` 指定網站網址作線上檢查，或以 `QA_CHROMIUM_ONLY=1` 只跑 Chromium。雲端若已有系統 Chromium，可設定 `QA_SYSTEM_CHROMIUM=/usr/bin/chromium` 使用它。不要關閉 HTTPS 憑證驗證來讓測試通過。

---

## 倉庫說明

- 本專案為靜態網頁，可透過 GitHub Actions 部署至 Surge，並保留 GitHub Pages。
- 遊戲內容與介面文案均為繁體中文，依現代漢語書面語書寫。  
- 截圖取自實際遊玩畫面，置於 `readme-shots/`。

---

## 授權與注意

教材與題目為本專案教學用途編寫。圖像為原創卡通素材。請勿將本遊戲誤認為其他商業 IP 的官方產品。
