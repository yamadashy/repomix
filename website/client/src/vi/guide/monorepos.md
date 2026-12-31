---
title: Monorepo và kho lưu trữ lớn
description: Dùng Repomix để đóng gói một package trong monorepo, thêm các package nội bộ mà nó phụ thuộc vào, thiết lập tệp cấu hình và tệp ignore, giảm token và chạy trong CI.
---

# Monorepo và kho lưu trữ lớn

Chạy Repomix từ thư mục gốc của monorepo và chọn package bằng `--include`:

```bash
repomix --include "packages/client/**"
```

Các ví dụ trên trang này dùng tên thư mục của [tRPC](https://github.com/trpc/trpc), một pnpm workspace. Hãy thay bằng tên thư mục của bạn.

## Đóng gói một package

Thêm `--include-full-directory-structure` để cho AI thấy package nằm ở đâu trong kho lưu trữ:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Chỉ các tệp trong `packages/client` được đóng gói, nhưng cây thư mục liệt kê toàn bộ kho lưu trữ. Với kho lưu trữ lớn, riêng cây thư mục đã tốn nhiều token, nên hãy bỏ tùy chọn này nếu câu hỏi chỉ liên quan đến package đó.

`repomix packages/client` cũng đóng gói một package, nhưng coi thư mục đó là thư mục gốc. Đường dẫn tệp được tính từ thư mục này (`src/index.ts`), và cây thư mục không thể hiển thị phần còn lại của kho lưu trữ.

Với kho lưu trữ trên GitHub mà bạn chưa clone, hãy thêm `--remote owner/repo` vào lệnh có `--include`. Xem [Chuyển kho lưu trữ GitHub thành một tệp văn bản duy nhất](/vi/guide/remote-repository-processing).

## Thêm các package nội bộ mà nó phụ thuộc vào

Repomix không lần theo quan hệ phụ thuộc giữa các package, nên bạn cần liệt kê từng thư mục:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Để biết cần những thư mục nào, hãy tìm tên các package của chính bạn trong `package.json` của package đó. Trong pnpm workspace, lệnh sau in ra thư mục của package và của mọi package trong workspace mà nó phụ thuộc vào, dù trực tiếp hay gián tiếp ([tính năng lọc của pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Rút gọn các package mà nó phụ thuộc vào

AI thường cần toàn bộ mã của một package và chỉ cần cấu trúc của các package còn lại. Hãy lưu lựa chọn này thành một tệp cấu hình ở thư mục gốc, ví dụ `repomix.tanstack.json`:

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

Để liệt kê một package trong cây thư mục mà không kèm nội dung, hãy dùng `"directoryStructureOnly": true` thay cho `"compress": true`. Xem [Mức độ Bao gồm theo Từng File](/vi/guide/configuration#muc-đo-bao-gom-theo-tung-file).

## Chọn nơi đặt tệp cấu hình

Repomix chỉ tìm `repomix.config.*` trong thư mục nơi bạn chạy lệnh, sau đó tìm cấu hình toàn cục của bạn. Repomix không tìm trong các thư mục cha hay thư mục bạn truyền làm đối số, và không gộp cấu hình ở thư mục gốc với cấu hình của package.

| Cách bố trí | Cách chạy |
|-------------|-----------|
| Mỗi package có một tệp cấu hình đặt ở thư mục gốc, như ở trên | Từ thư mục gốc: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` trong từng package | Từ package: `cd packages/client && repomix` |

Hãy đặt cấu hình ở thư mục gốc nếu bạn cần nhiều package hoặc cây thư mục đầy đủ.

`--config` chỉ chọn tệp cấu hình, không thay đổi thư mục được đóng gói:

- `include`, `ignore.customPatterns` và `output.patterns` được tính từ thư mục được đóng gói. Cấu hình có `"include": ["src/**"]` hoạt động bên trong `packages/client`, nhưng khi dùng ở thư mục gốc, nó sẽ tìm thư mục `src` tại đó.
- `output.filePath` được tính từ thư mục nơi bạn chạy Repomix.

`--include` bổ sung vào các mẫu `include` trong tệp cấu hình chứ không thay thế chúng. Nếu muốn chọn package trên dòng lệnh, đừng khai báo `include` trong `repomix.config.json` ở thư mục gốc.

### Tệp ignore nào có hiệu lực

| Tệp ignore | Chạy từ thư mục gốc với `--include` | Chạy trong package, hoặc `repomix packages/client` |
|------------|-------------------------------------|----------------------------------------------------|
| `.gitignore` ở thư mục gốc | Có hiệu lực | Có hiệu lực |
| `.repomixignore` hoặc `.ignore` ở thư mục gốc | Có hiệu lực | **Không có hiệu lực** |
| Bất kỳ tệp nào kể trên nằm trong package | Có hiệu lực với package đó | Có hiệu lực |

Nếu bạn chạy Repomix bên trong các package, hãy đặt các quy tắc mà mỗi package cần vào tệp `.repomixignore` của chính package đó.

## Tìm và cắt giảm phần tốn token

Hãy đo package trước, rồi bỏ những gì câu hỏi không cần:

```bash
# Các thư mục và tệp có từ 3.000 token trở lên
repomix --include "packages/client/**" --token-count-tree 3000

# Bỏ các tệp kiểm thử và báo lỗi nếu kết quả vẫn vượt quá 60.000 token
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Nếu kết quả vẫn quá lớn, hãy nén các package mà nó phụ thuộc vào như ở trên trước khi nén package mà bạn đang hỏi. [File tạo ra quá lớn](/vi/guide/faq#file-tao-ra-qua-lon-nen-lam-gi) giải thích các bước còn lại, bao gồm cả việc khi nào `--compress` và `--split-output` có ích.

## Chỉ đóng gói các tệp đã thay đổi trong một package

Khi chạy từ thư mục gốc, lệnh này đóng gói nội dung đầy đủ của những tệp thuộc một package và có khác biệt so với nhánh `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Nếu không có tệp thay đổi nào để đóng gói, Repomix kết thúc với lỗi. Về tệp mới và cấu hình có `include`, xem [Chỉ đóng gói các thay đổi của bạn](/vi/guide/usage#chi-đong-goi-cac-thay-đoi-cua-ban).

`--include-diffs` và `--include-logs` bao gồm toàn bộ kho lưu trữ, ngay cả khi bạn chỉ đóng gói một package.

## Đóng gói một package trong CI

Workflow GitHub Actions này chạy khi một pull request thay đổi package, và thất bại nếu đầu ra vượt quá giới hạn token:

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

Workflow dùng `npx` vì [action của Repomix](/vi/guide/github-actions) chạy `npm install` ở thư mục gốc trước tiên. Bước đó sẽ thất bại nếu `package.json` ở thư mục gốc có các phụ thuộc `workspace:` hoặc `catalog:`, như ở nhiều pnpm workspace. Với các kho lưu trữ khác, bạn có thể dùng action này với cùng giá trị `include`. Action nén mã theo mặc định, nên hãy đặt `compress: false` nếu bạn muốn có toàn bộ mã.

## Tài nguyên liên quan

- [Cấu hình](/vi/guide/configuration) - Mọi tùy chọn cấu hình và quy tắc ignore
- [Tùy chọn Dòng lệnh](/vi/guide/command-line-options) - Tài liệu tham khảo CLI đầy đủ
- [Nén mã](/vi/guide/code-compress) - Những gì `--compress` giữ lại và lược bỏ
