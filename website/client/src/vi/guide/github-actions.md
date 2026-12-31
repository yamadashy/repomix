---
title: GitHub Actions
description: Tự động hóa Repomix trong GitHub Actions để đóng gói repository cho phân tích AI, CI workflow, artifact, code review và output đã nén.
---

# GitHub Actions

Bạn có thể tự động hóa việc đóng gói codebase để phân tích bằng AI bằng cách tích hợp Repomix vào quy trình GitHub Actions. Cách này hữu ích cho tích hợp liên tục (CI), code review hoặc chuẩn bị kho lưu trữ cho các công cụ dựa trên LLM.

Với GitLab CI, các hệ thống CI khác và shell script, xem [Script và CI](/vi/guide/scripting-and-ci).

## Sử dụng cơ bản

Thêm bước sau vào tệp YAML của quy trình để đóng gói kho lưu trữ:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## Sử dụng các định dạng đầu ra khác

Bạn có thể chọn định dạng đầu ra khác bằng tham số `style` (mặc định là `xml`). Trang [Định dạng đầu ra](/vi/guide/output) giải thích nên chọn định dạng nào.

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

## Đóng gói nhiều thư mục kèm nén

Bạn có thể chỉ định nhiều thư mục, các mẫu bao gồm/loại trừ và bật tính năng nén thông minh:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.xml
    compress: true
```

Action này nén mã theo mặc định, nên [phần thân của hầu hết các hàm bị lược bỏ](/vi/guide/code-compress). Để tắt tính năng nén, hãy đặt `compress: false` và đảm bảo `output.compress` và `output.patterns` trong tệp cấu hình của bạn không bật lại tính năng này.

## Tải đầu ra lên dưới dạng artifact

Để các bước sau trong quy trình có thể dùng tệp đã đóng gói hoặc để tải tệp xuống, hãy tải tệp lên dưới dạng artifact:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix loại khỏi đầu ra các tệp mà [kiểm tra bảo mật](/vi/guide/security) phát hiện có thông tin bí mật, nhưng hãy xem lại đầu ra trước khi chia sẻ artifact.

## Đầu vào của action

| Tên               | Mô tả                                       | Mặc định          |
|-------------------|---------------------------------------------|-------------------|
| `directories`     | Danh sách thư mục cần đóng gói, phân tách bằng dấu cách | `.`               |
| `include`         | Các mẫu glob cần bao gồm, phân tách bằng dấu phẩy | `""`             |
| `ignore`          | Các mẫu `.gitignore` cần bỏ qua, phân tách bằng dấu phẩy | `""`             |
| `output`          | Đường dẫn tệp đầu ra | `repomix-output.xml`     |
| `compress`        | Bật tính năng nén thông minh | `true`            |
| `style`           | Định dạng đầu ra (xml, markdown, json, plain) | `xml`             |
| `additional-args` | Các đối số CLI bổ sung cho repomix | `""`             |
| `repomix-version` | Phiên bản gói npm cần cài đặt | `latest`          |
| `node-version`    | Phiên bản Node.js sử dụng | `26`              |

## Đầu ra của action

| Tên           | Mô tả                              |
|---------------|------------------------------------|
| `output_file` | Đường dẫn đến tệp đầu ra đã tạo |

## Ví dụ: Quy trình đầy đủ

Dưới đây là ví dụ đầy đủ về quy trình GitHub Actions sử dụng Repomix:

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

Xem [ví dụ quy trình đầy đủ](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml).
