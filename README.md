# Our Next Chapter

繁體中文雙人備婚手帳，以 HTML、元件化 SCSS 和原生 JavaScript 開發。公開頁面可見登入介面，備婚內容透過 Supabase Auth 和 PostgreSQL 資料列安全性保護。

## 登入與共用

- 使用已受邀且驗證過的 Email 與密碼登入。忘記密碼時請輸入信箱，再按「忘記密碼？」並使用同一瀏覽器開啟信件連結。此動作會更新同一 Supabase 專案使用的共用密碼。新帳號請先建立帳號並驗證信箱。與同一 Supabase 專案的其他服務共用登入身分，勿重複註冊。
- 預設在目前分頁保留登入狀態。勾選「在這台裝置上記住我」會在此瀏覽器保存登入工作階段，直到登出、驗證失效或清除網站資料。請只在個人裝置勾選。共用電腦離開前請按登出。
- 編輯後會立即儲存。前景分頁每 15 秒及切回時檢查雲端版本。編輯中不會直接替換畫面。兩人同時改動時，先儲存者成功，較舊版本會要求重新載入。可先匯出未同步版本再手動補上差異。
- 「還原備份」會取代兩人共用的完整資料，請先匯出目前的版本。JSON 是明文，請妥善保管。舊版離線入口 private.html 仍保留瀏覽器本機資料，與雲端分開。切勿部署私人檔案、備份、服務金鑰或邀請名單。
- 廠商報價不計入支出。實際支出包含已付和待付。親友群組獨立於桌次，試算包括已確認、待回覆、攜伴及小孩。登記提醒需自行匯入行事曆，請另向戶政所確認規則。

## 開發與部署

使用 Node.js 20 以上。執行 `npm ci`、`npm test` 和 `npm run build`。SCSS 入口為 scss/main.scss，以 768、1024、1440px 為主要斷點。測試以 PGlite 執行權限及版本衝突檢查。

新環境在 Supabase 執行一次 supabase/schema.sql。管理者透過 SQL 編輯器將兩筆小寫信箱寫入 chapter_private.partners 的 slot 1、2。保持 Email 驗證啟用，將網站網址加入可接受的驗證跳轉網址。請勿將 chapter_private 加入公開 API。僅使用 Supabase 公開網址及 publishable key 設定 config.js。首次登入可匯入備份或設定婚禮。

靜態網站需 index.html、style.css、ajisai.jpg、config.js、supabase-client.js、app.js、cloud.js、recovery.js。不要直接發布含私人檔案的工作目錄。
