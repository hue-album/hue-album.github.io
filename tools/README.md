# Play 版建置與驗證

母版為根目錄 `studio.html`；請修改建置腳本中的 Play 版轉換，不要手改生成的 `index.html`。需要 Python 3.13、Node.js 22、Edge 或 Chromium，以及可存取字型與 Three.js CDN 的網路。

密碼門底部顯示 Play 版版號。建置腳本由生成首頁、播放器模組、貼圖、音檔和歌詞內容計算版號。每次發布請一併提交重新建置的 index.html。

在專案根目錄執行（PowerShell 5.1 可用，逐行執行並確認成功）：

```powershell
python -m pip install -r tools/requirements.txt
npm --prefix tools ci --no-audit --no-fund
python tools/build_play_edition.py
python tools/check_generated_js.py
python tools/verify_play_edition.py
python tools/verify_screensaver.py
python tools/verify_header_ui.py
python tools/verify_onboarding.py
python tools/benchmark_play_edition.py --label current --out-json artifacts/current-perf.json
```

`screensaver_runtime.js` 與 `screensaver.css` 是 Play 版建置來源，會內嵌至首頁，沒有新增外部執行期請求。解鎖後閒置 10 秒隱藏控制按鈕。播放有專屬背景特效的曲目時，控制介面隱藏後再等 5 秒，於閒置第 15 秒開始淡入。淡入持續 5 秒，這組時序適用於所有曲目的背景特效。桌機在專輯首頁移動滑鼠、或在播放頁移向頂端或底部控制區，都能喚醒控制列並保留背景特效。滑鼠在播放器中央移動時保持沉浸畫面。首次點按或按空白鍵只喚醒，第二次才操作播放，Esc 可退出特效。歌詞保持可見。播放頁沿用既有動畫迴圈，以音檔播放進度插值五個緩慢構圖，曲目 BPM 與既有光影繼續作用；這些進度關鍵點不是人工標註的主副歌。手機保留 CD／PET 選擇與原 DPR；減少動態偏好採固定角度、無橫移與約1%的慢速縮放，控制列仍自動隱藏。歌單／控制面板開啟、RGB 燈箱、密碼門、背景分頁都不會進入此模式。

`verify_screensaver.py` 用實際等待驗證第 10 秒隱藏介面、第 15 秒開始淡入，也驗證桌機、手機 CD／PET、減少動態、九首歌各五個進度位置、點按及鍵盤喚醒、暫停續播、選單與背景休眠。既有功能測試的 `pump_frames()` 代表持續操作的使用者，會重設閒置期限；螢幕保護測試刻意不呼叫它。

`onboarding.js`／`onboarding.css` 統一管理純圖示引導與控制狀態；建置將 JS 複製成 `assets/play-ui-<hash>.js` 並以 defer 載入，CSS 內嵌，密碼門不需等待協調器。一次最多一個提示，RGB與手機傾斜每次進站最多展示一次、累計最多三次；真正開啟RGB列／完成傾斜才記為學會。一般展示8秒，未滿1秒即被操作／背景中斷不計次；切換頁面或操作時立即收起。純色貼合提示每次頁面首次進入顯示8秒。隨機／循環以圖示顏色及 `aria-pressed` 表示狀態，播放與進度有動態無障礙名稱；原生按鈕的空白鍵操作與純色頁焦點循環均有回歸驗證。測試不代表完整WCAG稽核或實體手機感應器實測。

點播放鍵上方的薄拉把展開 CD／PET 控制列，拉把會收起，點列外或按 Esc 可收合；桌機保留雙物件並切換聚焦位置，手機保持單主角構圖。右上包含原生全螢幕與返回／進入播放頁，RGB 仍置中。可操作圖示皆至少44px，歌單從左上控制組下方展開；短手機依標頭高度與相機FOV預留模型空間，DPR不變。Fullscreen API 不支援或被政策停用時隱藏全螢幕按鈕；全螢幕中的 Esc 先退出全螢幕，不離開播放頁。`verify_header_ui.py` 覆蓋320、390、768、1440px寬度、九首歌名、CD／PET、全螢幕進出、Esc、閒置喚醒及不支援情境。

`tools/package-lock.json` 固定 Tailwind CSS 3.4.17 與其依賴。Python 版本固定於 requirements.txt。建置預設直接重用已提交的 10 張 `assets/LYRIC_*.webp` 作為高解析歌詞來源，先讀取並驗證 VP8L 無損格式、1536px 尺寸及 64px 空白背面，再原樣寫回。不要刪除這些來源檔。若有新的原始 PNG，可透過 `--lyric-source-dir` 指定包含 `LYRIC_1_FRONT_1536.png` 等檔案的目錄。

驗證工具自動啟動隨機埠本機 HTTP server 與獨立訪客瀏覽器，結束時釋放。截圖預設存於 `artifacts/round2/screenshots/`；可使用 `--out-dir` 指定。`HUE_BROWSER_BIN` 可指定瀏覽器執行檔。正式驗證不要使用開發用 `--skip-20s-idle`。

若有 `artifacts/round2/baseline_6f958a0.html` 舊版快照，以下命令會保存建置、JS 檢查、前後效能量測與完整功能驗證的 stdout、stderr、exit code：

```powershell
python tools/run_round2_suite.py
```

舊版快照不在時仍會建置與驗證當前版本，但不會產生前後比較。量測工具在伺服器根路徑提供受測快照，確保貼圖、音訊、歌詞相對路徑一致。

效能報告包含密碼門可操作、3D 就緒、解鎖等待、拖曳 rAF 影格、實際 WebGL 繪製影格、長幀、draw calls、幾何與貼圖數。拖曳採本機 headless 實驗室環境，手機為裝置模擬，不能當成真機 FPS 或真實使用者百分位。無效場景、無實際繪製或不足影格樣本會失敗。GPU 記憶體按可存取的紋理及 buffer 尺寸估算，不是驅動程式測得的 VRAM。LCP 不等於 3D 就緒時間；本地觀測也不是完整的正式 INP/RUM 收集。

背景休眠測試使用合成 `visibilitychange` 驗證應用程式處理邏輯，並檢查恢復後狀態；不宣稱量到作業系統背景分頁節流。靜止測試允許 CD 慣性與相機緩動自然收斂，再量測是否仍有繪製或 rAF 回呼。

拖曳量測預設1300ms；CI以 `HUE_BENCH_DRAG_MS=8000` 延長持續拖曳取樣，適應軟體渲染環境，仍要求至少20個有效樣本與實際3D繪製，不因低FPS跳過驗證。不同硬體與取樣窗口的結果不可直接當成同條件比較。

CI另設 `HUE_TEST_RENDER_SCALE=0.125`，由CDP的測試前置腳本縮小WebGL繪圖緩衝區，保留CSS視窗尺寸、相機比例、全部模型/材質與互動。這是軟體渲染功能驗證，3D截圖不是全解析度品質證據；DPR檢查代表應用程式設定值。正式畫質、歌詞可讀性與實際完整DPR，使用未設定該環境變數的本機完整解析度測試及截圖驗收。CI效能JSON會標示test_render_scale，不能與全解析度結果比較，也不會將測試鉤子寫入index.html。

GitHub Actions 在 push / pull request 時使用 Ubuntu 24.04 映像預裝的 Edge/Chromium、唯讀權限執行建置、語法檢查、桌機與手機驗證及當前版本效能量測，並保存測試產物。它不修改或推送生成檔。靜止測試先透過公開控制 API 設定組裝完成、無自轉及無 CD 慣性的靜止情境，再等待動畫排程自然停止；不直接取消待測 rAF。
