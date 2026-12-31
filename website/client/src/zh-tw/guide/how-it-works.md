---
title: "Repomix 的運作方式"
description: "從執行命令到產生輸出檔案，Repomix 會對你的程式碼做什麼：挑選檔案、檢查機密資訊、壓縮程式碼、計算 token，以及拆分輸出。"
---

# Repomix 的運作方式

Repomix 會找出專案中的文字檔案，去掉不該包含的內容，視需要精簡其餘部分，再全部寫入一個檔案。它處理的是內容的副本，因此被打包的檔案本身不會改變。

打包本機資料夾時，所有步驟都在你的電腦上完成。Repomix 本身不會把程式碼傳送到任何地方，也不會呼叫 AI 模型。

## 處理步驟

1. **[載入設定](#load-settings)**：合併預設值、設定檔和命令列選項。
2. **[尋找檔案](#find-files)**：套用忽略規則。
3. **[讀取檔案](#read-files)**：不包含二進位檔案和超大檔案的內容。
4. **[檢查機密資訊](#check-secrets)**：如果在檔案中發現機密資訊，就不包含該檔案的內容。
5. **[處理內容](#process-contents)**：例如移除註解或壓縮程式碼。
6. **[寫入輸出](#write-output)**：寫入一個檔案，也可以指定拆分成多個檔案。
7. **[計算 token](#count-tokens)**：顯示摘要。

有些步驟會同時進行。例如，寫入輸出的同時就會開始計算 token，總數則在寫入之後得出。

## 範例

這個小專案中，每種情況各有一個檔案：

```text
shop/
├── .gitignore            包含一行 "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     包含私鑰
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` 的內容如下：

```typescript
import { Item } from './item';

// 價格以分為單位
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

在 `shop` 資料夾中執行 Repomix，並加上兩個精簡程式碼的選項：

```bash
repomix --remove-comments --compress
```

以下是 `repomix-output.xml` 的內容，省略了開頭的摘要：

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| 檔案 | 處理結果 | 步驟 |
|---|---|---|
| `node_modules/`、`debug.log` | 已被忽略，因此完全不會出現 | 2 |
| `assets/logo.png` | 二進位檔案，因此只列出路徑 | 3 |
| `config/deploy.pem` | 包含私鑰，因此內容被省略 | 4 |
| `src/cart.ts` | 註解和函式主體被省略 | 5 |
| `src/item.ts` | 沒有變化，因為壓縮會保留型別 | 5 |

如果不加這兩個選項，`src/cart.ts` 會完整輸出。

## 各步驟詳解

### 1. 載入設定 {#load-settings}

Repomix 從預設值開始，先套用設定檔，再套用命令列選項。它使用目前目錄中的設定檔，如果沒有，則使用全域設定檔。如果設定檔和命令列指定了同一項設定，以命令列為準。`--include` 和 `--ignore` 的模式會加到設定檔的模式中。

請參閱[設定](/zh-tw/guide/configuration)和[命令列選項](/zh-tw/guide/command-line-options)。

### 2. 尋找檔案 {#find-files}

Repomix 會走訪資料夾。如果你透過 `--include` 或設定檔設定了包含模式，則只選取至少符合其中一個模式的檔案。接著排除符合以下任一項的內容：

- 內建清單，例如 `node_modules` 和鎖定檔
- `.gitignore`、`.ignore` 和 `.repomixignore`
- 你自己設定的忽略模式

忽略規則同樣適用於符合包含模式的檔案。檔案不必提交到 Git 也能打包。Repomix 還會排除自己的輸出檔案。不過，使用 `--include-diffs` 時，diff 中仍可能包含被排除檔案的變更。

請參閱[包含模式](/zh-tw/guide/configuration#包含模式)和[忽略模式](/zh-tw/guide/configuration#忽略模式)。

### 3. 讀取檔案 {#read-files}

Repomix 不會包含以下檔案的內容：

- 二進位檔案，例如圖片和封存檔
- 超過 50 MB 的檔案，可透過 `input.maxFileSize` 變更此上限
- 無法解碼為文字的檔案

打包本機資料夾時，這些檔案的路徑仍會保留在目錄結構中。

如果設定檔中設定了[檔案處理器](/zh-tw/guide/configuration#檔案處理器)，你指定的命令會在這一步轉換符合的檔案，早於機密資訊檢查。使用 `--include-diffs` 或 `--include-logs` 時，Repomix 還會從 Git 讀取變更或提交歷史。

請參閱[二進位檔案處理](/zh-tw/guide/configuration#二進制檔案處理)。

### 4. 檢查機密資訊 {#check-secrets}

Repomix 使用 [Secretlint](https://github.com/secretlint/secretlint) 尋找 API 金鑰、存取權杖和私鑰等機密資訊。一旦發現，就會省略該檔案的內容，並在終端機中顯示檔名。對於 Git diff 和日誌，Repomix 只會顯示警告，並將兩者保留在輸出中。

此檢查預設開啟。即便如此，分享輸出之前仍請自行檢查。

請參閱[安全性](/zh-tw/guide/security)。

### 5. 處理內容 {#process-contents}

預設情況下，Repomix 會保留每個檔案的文字，只去掉開頭和結尾的空白。以下選項會做更多變更，並依此順序執行：

1. `--remove-comments`：在支援的語言中[移除註解](/zh-tw/guide/comment-removal)。
2. `--compress`：用 Tree-sitter 解析程式碼，保留結構，省略大部分函式主體。最多可將程式碼的 token 數量減少 70%。不支援的語言的檔案不會被壓縮。請參閱[程式碼壓縮](/zh-tw/guide/code-compress)。
3. `--truncate-base64`：縮短較長的 Base64 資料。
4. `--remove-empty-lines`：移除空行。
5. `--output-show-line-numbers`：加上行號，但你選擇壓縮的檔案除外。

如果只想壓縮部分資料夾，或者只列出某個資料夾而不包含其內容，請使用[每個檔案的包含層級](/zh-tw/guide/configuration#每個檔案的包含層級)。

### 6. 寫入輸出 {#write-output}

輸出依序包含簡短的摘要、目錄結構，以及每個檔案的路徑和內容。如果你要求包含 Git diff 和日誌，它們會排在檔案之後。有 Git 歷史可用時，變更最頻繁的檔案排在最後。

預設以 XML 格式寫入 `repomix-output.xml`。你可以選擇其他[輸出格式](/zh-tw/guide/output)，用 `--stdout` 輸出到終端機，或者用 `--copy` 將結果同時複製到剪貼簿。

使用 `--split-output 1mb` 時，Repomix 會寫入多個帶編號的檔案，每個都不超過該大小。它會盡量讓同一資料夾的內容保持在一起，而且絕不會把一個檔案切成兩半。如果僅單一檔案就超過了指定大小，Repomix 會回報錯誤並停止。每個部分都有自己的摘要，而且只列出該部分中的檔案。請參閱[將輸出拆分為多個檔案](/zh-tw/guide/usage#將輸出拆分為多個檔案)。

### 7. 計算 token {#count-tokens}

Repomix 在你的電腦上計算 token，預設使用 OpenAI 的 `o200k_base` 編碼。對於 Claude、Gemini 等其他模型，這個數字是估算值。總數涵蓋整個輸出，包括摘要和目錄結構。

`--token-budget` 會在寫入輸出之後檢查。如果總數超過上限，命令會以錯誤結束，但輸出檔案會保留。

請參閱[權杖數量最佳化](/zh-tw/guide/usage#權杖數量最佳化)和[檔案太大時怎麼辦](/zh-tw/guide/faq#產生的檔案太大怎麼辦)。

## 遠端儲存庫有什麼不同

使用 `--remote` 時，Repomix 會先把儲存庫下載到你電腦上的暫存資料夾，然後在那裡執行同樣的步驟。不同之處如下：

- **網路**：Repomix 會盡可能從 GitHub 下載封存檔，否則用 Git 複製（clone）儲存庫。之後的步驟都在你的電腦上執行。
- **設定**：除非你[選擇信任](/zh-tw/guide/security#remote-repository-config-trust)，否則不會載入儲存庫自帶的 `repomix.config.*`。命令列選項仍然有效，而你的全域設定只在沒有載入儲存庫設定時使用。
- **檔案處理器**：[檔案處理器](/zh-tw/guide/configuration#檔案處理器)只有在你信任儲存庫設定時才會執行，即使它們是在你的全域設定中設定的。
- **Git 資訊**：無法取得 diff 和提交日誌，也無法依變更頻率排序。
- **二進位檔案**：透過 GitHub 封存檔下載時，`.png` 等帶有二進位副檔名的檔案也不會出現在目錄結構中。
- **輸出**：結果儲存在目前目錄，暫存資料夾會被刪除。

請參閱[將 GitHub 儲存庫轉換為單一文字檔案](/zh-tw/guide/remote-repository-processing)。

[repomix.com](https://repomix.com/zh-tw/) 則不同：打包在伺服器上進行。它如何處理你的檔案，請參閱[隱私權政策](/zh-tw/guide/privacy)。

## 相關資源

- [基本用法](/zh-tw/guide/usage) - 常見工作的命令
- [常見問題與疑難排解](/zh-tw/guide/faq) - 為什麼缺少檔案，以及如何縮小輸出
- [作為函式庫使用 Repomix](/zh-tw/guide/development/using-repomix-as-a-library) - 在自己的程式碼中執行 Repomix
