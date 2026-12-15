# 卡面圖鑑（192 張，分片懶載入）

- 線上：`gallery/`（GitHub Pages：https://dingjun1028.github.io/OmniCard_TCG/gallery/）
- 內容：OmniCard 68＋維度信使 124，全域設計（一體成型框、圓角 r18、陣營信物、不遮字、不變形）
- 懶載入：`gallery/index.html` 只帶 192 筆 metadata（約 34KB，原約 5.1MB）；300×420 WebP 縮圖（等比例）依群組分片於 `gallery/thumbs/*.js`（DC01 細分五片，單片 <600KB），卡片進視窗（IntersectionObserver，預載 400px）才載入該片，點卡放大亦按需載入。
- 不變形：`aspect-ratio:5/7;object-fit:contain`，佔位同比例不跳版。
- 功能：搜尋、群組篩選、點卡放大（搜尋／篩選只用 metadata，不需先載縮圖）
- 全套 750×1050 PNG 打包檔另行交付（192 張，含 manifest 與 SHA-256）
