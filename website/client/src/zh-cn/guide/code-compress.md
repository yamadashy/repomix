---
title: "代码压缩：减少发送给 AI 的 Token"
description: "最多可将发送给 AI 的代码 Token 数量减少 70%。Repomix 的代码压缩会保留导入、签名和类型等结构，省略大部分函数体。"
---

# 代码压缩
代码压缩会保留代码的结构，省略大部分实现，从而减少发送给 AI 的 Token 数量。当模型需要了解代码库的组织方式，但不需要看到每一行代码时，可以使用此功能。如果模型需要阅读具体逻辑，例如查找 bug 或重写函数，则不适合使用。

> [!NOTE]
> 这是一个实验性功能，我们将根据用户反馈和实际使用情况积极改进。

## 基本用法

使用 `--compress` 标志启用代码压缩：

```bash
repomix --compress
```

也可以在远程仓库中使用：

```bash
repomix --remote user/repo --compress
```

## 工作原理

Repomix 使用 Tree-sitter 解析每个文件，保留声明，并省略函数内的大部分代码。

压缩会保留：
- 导入语句
- 函数和方法签名
- 类、接口和类型及其字段
- 常量和枚举值
- 较长的值（如数组和对象）的第一行
- 注释，包括函数内的大部分注释

压缩会移除：
- 函数和方法体
- 循环和条件语句
- 大部分局部变量
- 较长的值的其余各行

`⋮----` 用于分隔提取出的各个部分。

### 各语言的差异

以上列表描述的是通常的结果。例如，写在一行内的函数可能会完整保留。

- **JavaScript 和 TypeScript**：顶层常量只有在导出时才会保留。具名的函数声明和箭头函数无论是否导出都会保留。
- **Python**：对局部变量的赋值大多也会保留，但只保留第一行。
- **Go 和 Elixir**：包级变量和模块属性的值即使较长，通常也会完整保留。
- **Kotlin**：常量和属性会保留，但不包含其值。
- **Lua**：数字、字符串等简单的局部常量会被省略。
- **CSS**：选择器会保留。单独成行的声明会被省略。

### 示例

原始 TypeScript 代码：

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

压缩后：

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

## 节省的 Token

压缩最多可将代码的 Token 数量减少 70%，具体取决于语言和代码风格。这只是一个大致的参考，并非固定上限，打包整个仓库时，大多数仓库的 Token 数量降幅都低于 70%。

我们分别在使用和不使用 `--compress` 的情况下完整打包了十个开源仓库，其中九个减少了 35% 到 65%。另一个仓库 LocalSend 减少了 23%，因为它的 Dart 代码大部分是自动生成的翻译文件。

测试文件的缩减幅度往往大于其他代码。不支持的语言的文件不会缩减。要了解在你的项目中的效果，可以比较使用和不使用 `--compress` 时的 Token 总数。

## 支持的语言

C、C++、C#、CSS、Dart、Elixir、Go、Java、JavaScript、Kotlin、Lua、PHP、Python、Ruby、Rust、Solidity、Swift、TSX、TypeScript、Vue

Repomix 根据文件扩展名识别语言。

对于 Vue 文件，Repomix 会分别处理 `script`、`style` 和 `template` 块。其他语言的文件会完整输出。

## 配置

你可以在配置文件中启用压缩：

```json
{
  "output": {
    "compress": true
  }
}
```

[用于 GitHub Actions 的 Repomix Action](/zh-cn/guide/github-actions) 默认会压缩代码。如需关闭压缩，请设置 `compress: false`，并确认配置文件中的 `output.compress` 和 `output.patterns` 没有重新启用压缩。

## 使用场景

代码压缩在以下情况特别有用：
- 分析代码结构和架构
- 减少用于 LLM 处理的 token 数量
- 创建高层次文档
- 理解代码模式和签名
- 共享 API 和接口设计

## 相关选项

你可以将压缩与其他选项结合使用：
- `--remove-comments`: 移除代码注释（参见[注释移除](/zh-cn/guide/comment-removal)）
- `--remove-empty-lines`: 移除空行
- `--output-show-line-numbers`: 在输出中添加行号

## 相关资源

- [注释移除](/zh-cn/guide/comment-removal) - 移除注释以进一步减少 Token 数量
- [配置](/zh-cn/guide/configuration) - 在配置文件中设置 `output.compress`
- [命令行选项](/zh-cn/guide/command-line-options) - 完整的 CLI 参考
