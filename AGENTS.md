# 專案工作規範

## 工作位置與文件

- 在此雲端工作區的既有倉庫內進行後續更新；除非使用者要求，無需建立 Git worktree。
- 修改前閱讀 `README.md`，並依工作範圍參照 `art/IDENTITY.md`、`art/HUB_PORTRAIT_ZONES.md`、`art/STORY_INDEX.md` 及 `art/STORY_INDEX_R32_PARTIAL.md`。
- 遊戲文案使用繁體中文及香港書面語，內容適合香港小學二年級。

## 提交與同步

- 每次完成更新，執行適合該變更的驗證，並建立有清楚說明的 git commit。
- 所有遊戲修改以 `angusQAQ/tianyuan-yuyou` 的 `main` 為版本來源；將完成的 commit 推送至 `main`，並同步更新 GitHub Pages 與 Surge 兩個永久網站。
- GitHub Pages 固定網址：<https://angusqaq.github.io/tianyuan-yuyou/>；Surge 固定網址：<https://tianyuan-yuyou.surge.sh>。README 須保留這兩個可點擊的永久網站連結。
- 推送前確認遠端狀態，保留他人的變更；不要強制推送或覆寫歷史。
- 網頁更新後分別確認 GitHub Pages 與 Surge 的部署結果及線上內容，核對本次修改涉及的遊戲檔案。推送成功或只有其中一站成功，不代表兩站已同步；若權限、網路或部署失敗阻擋驗證，明確報告各站已完成及未完成的步驟，並在阻擋解除後重試。
- `main` 推送亦會觸發 `.github/workflows/deploy-surge.yml`，將建置結果發布到 Surge；預設 `tianyuan-yuyou.surge.sh`，可由 Actions variable `SURGE_DOMAIN` 覆寫。確認 Actions 的部署及首頁核對結果，不要把推送成功當作 Surge 部署成功。憑證使用 Actions secrets `SURGE_TOKEN`、`SURGE_LOGIN`。
- Surge 網站已移交至使用者的新帳號。部署使用有權發布該網站的帳號；移交後須更新 Actions secrets `SURGE_TOKEN`、`SURGE_LOGIN`，不可假設舊帳號憑證仍有權限。Mac 本機登入與 GitHub Secrets 是分開的設定。
- 完成回報應包含 commit 識別碼、驗證結果、推送狀態，以及 GitHub Pages 和 Surge 各自的部署及線上驗證結果。
- 不要提交憑證、暫存測試產物或與更新無關的檔案。

## 開發驗證

- 專案為靜態 HTML／CSS／JavaScript 遊戲。直接開發無需編譯；Surge 部署使用 Node.js 22 或以上，執行 `npm ci` 及 `npm run build`，產物在 `dist/`。
- 可在倉庫根目錄執行 `python3 -m http.server 3000 --bind 0.0.0.0` 啟動本地伺服器；檢查部署產物時加上 `--directory dist`。雲端保留的 8000 埠不要使用。
- JavaScript 修改需檢查語法，並在瀏覽器驗證受影響的互動；版面修改需檢查桌面及手機尺寸。
- Three.js 0.160.0 隨網站提供於 `js/vendor/`，保留授權文件；遊玩不依賴外部 CDN。背景與答題在 WebGL 不可用時也須保持可用。
- 修改遊戲機制或版面後，執行 `npm run test:assets` 和 `npm test`；Playwright 涵蓋桌面、iPhone 觸控尺寸與 WebKit。保留失敗證據，修正後重測受影響流程，不得把模擬結果當作 iPhone 真機驗證。
- 答對與關卡完成畫面應等待學生點選「繼續」／「返回農場」，避免自動計時換題打斷閱讀或令按鍵消失。
- 前端 JavaScript／CSS 更新時，同步更新 `index.html` 的 `app-version` 與樣式表版本查詢字串，避免舊快取混用新舊介面；核對兩站版本。
