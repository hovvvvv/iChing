# 數字卦易經占卜計算器

起卦計算器。輸入姓名、所問之事與三個三位正整數，依餘數得出本卦、動爻與變卦，並連至易學網對應卦頁。

V2 在結果頁提供「複製解卦 Prompt」：以程式鎖定的卦象事實組成繁體中文 Prompt，供使用者自行貼到 Grok 或 Gemini。本程式仍不呼叫後端 API，也不代為解卦。

## 計算規則

- 內卦（下卦）= `num1 % 8`
- 外卦（上卦）= `num2 % 8`
- 動爻 = `num3 % 6`（1=初爻、2=二爻、3=三爻、4=四爻、5=五爻、0=上爻）
- 先天八卦：1 乾、2 兌、3 離、4 震、5 巽、6 坎、7 艮、0 坤

三個數須為 100 至 999 的三位正整數，不可留空、不可 0 開頭。

## 本機開發

```bash
npm install
npm run typecheck
npm test
npm run build
npm run preview
```

`vite.config.ts` 使用 `base: './'`，同一份 `dist/` 可放在網站根路徑或 GitHub Pages 子路徑 `/iChing/`。

## 發佈

合併至 `main` 後，`.github/workflows/deploy-pages.yml` 會建置並部署到 GitHub Pages。啟用前請先在倉庫 Settings → Pages 將來源設為 GitHub Actions。

同一份靜態檔亦可另行發佈至其他靜態託管。
