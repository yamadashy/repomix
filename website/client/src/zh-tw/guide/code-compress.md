---
title: "程式碼壓縮：減少傳送給 AI 的 token"
description: "最多可將傳送給 AI 的程式碼 token 數量減少 70%。Repomix 的程式碼壓縮會保留匯入、簽章和型別等結構，省略大部分函式主體。"
---

# 程式碼壓縮
程式碼壓縮會保留程式碼的結構，省略大部分實作，藉此減少傳送給 AI 的 token 數量。當模型需要了解程式碼庫的組織方式，但不需要看到每一行程式碼時，可以使用此功能。如果模型需要閱讀具體邏輯，例如尋找 bug 或重寫函式，則不適合使用。

> [!NOTE]
> 這是一個實驗性功能，我們將根據用戶反饋和實際使用情況積極改進。

## 基本用法

使用 `--compress` 標誌啟用程式碼壓縮：

```bash
repomix --compress
```

也可以在遠端倉庫中使用：

```bash
repomix --remote user/repo --compress
```

## 工作原理

Repomix 使用 Tree-sitter 解析每個檔案，保留宣告，並省略函數內的大部分程式碼。

壓縮會保留：
- 匯入陳述式
- 函數和方法簽名
- 類別、介面和類型及其欄位
- 常數和列舉值
- 較長的值（如陣列和物件）的第一行
- 註釋，包括函數內的大部分註釋

壓縮會移除：
- 函數和方法的本體
- 迴圈和條件判斷
- 大部分區域變數
- 較長的值的其餘各行

`⋮----` 用於分隔擷取出的各個部分。

### 各語言的差異

以上列表描述的是通常的結果。例如，寫在一行內的函數可能會完整保留。

- **JavaScript 和 TypeScript**：頂層常數只有在匯出時才會保留。具名的函數宣告和箭頭函數無論是否匯出都會保留。
- **Python**：對區域變數的賦值大多也會保留，但只保留第一行。
- **Go 和 Elixir**：套件層級變數和模組屬性的值即使較長，通常也會完整保留。
- **Kotlin**：常數和屬性會保留，但不包含其值。
- **Lua**：數字、字串等簡單的區域常數會被省略。
- **CSS**：選擇器會保留。單獨成行的宣告會被省略。

### 示例

原始 TypeScript 程式碼：

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

壓縮後：

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## 節省的令牌

壓縮最多可將程式碼的令牌數量減少 70%，實際幅度取決於語言和程式碼風格。這只是大致的參考，並非固定上限，打包整個倉庫時，大多數倉庫的令牌數量降幅都低於 70%。

我們分別在使用和不使用 `--compress` 的情況下完整打包了十個開源倉庫，其中九個減少了 35% 到 65%。另一個倉庫 LocalSend 減少了 23%，因為它的 Dart 程式碼大部分是自動產生的翻譯檔案。

測試檔案的縮減幅度往往大於其他程式碼。不支援的語言的檔案不會縮減。若要了解在你的專案中的效果，可以比較使用和不使用 `--compress` 時的令牌總數。

## 支援的語言

C、C++、C#、CSS、Dart、Elixir、Go、Java、JavaScript、Kotlin、Lua、PHP、Python、Ruby、Rust、Solidity、Swift、TSX、TypeScript、Vue

Repomix 根據檔案副檔名判斷語言。

對於 Vue 檔案，Repomix 會分別處理 `script`、`style` 和 `template` 區塊。其他語言的檔案會完整輸出。

## 配置

你可以在配置文件中啟用壓縮：

```json
{
  "output": {
    "compress": true
  }
}
```

[用於 GitHub Actions 的 Repomix Action](/zh-tw/guide/github-actions) 預設會壓縮程式碼。如需關閉壓縮，請設定 `compress: false`，並確認設定檔中的 `output.compress` 和 `output.patterns` 沒有重新啟用壓縮。

## 使用場景

程式碼壓縮在以下情況特別有用：
- 分析程式碼結構和架構
- 減少用於 LLM 處理的令牌數量
- 建立高層次文件
- 理解程式碼模式和簽名
- 共享 API 和介面設計

## 相關選項

你可以將壓縮與其他選項結合使用：
- `--remove-comments`: 移除程式碼註釋（參見[註釋移除](/zh-tw/guide/comment-removal)）
- `--remove-empty-lines`: 移除空行
- `--output-show-line-numbers`: 在輸出中添加行號

## 相關資源

- [註釋移除](/zh-tw/guide/comment-removal) - 移除註釋以進一步減少令牌數量
- [設定](/zh-tw/guide/configuration) - 在設定檔中設定 `output.compress`
- [命令列選項](/zh-tw/guide/command-line-options) - 完整的 CLI 參考
