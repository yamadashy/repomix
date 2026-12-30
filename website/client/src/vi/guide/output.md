---
title: Định dạng đầu ra
description: So sánh các định dạng output XML, Markdown, JSON và văn bản thuần của Repomix, rồi chọn cấu trúc tốt nhất cho Claude, ChatGPT, Gemini, API và automation.
---

# Định dạng đầu ra

Repomix hỗ trợ bốn định dạng đầu ra:
- XML (mặc định)
- Markdown
- JSON
- Văn bản thuần túy

## Định dạng XML

```bash
repomix --style xml
```

Định dạng XML được tối ưu hóa cho việc xử lý bằng AI:

```xml
This file is a merged representation of the entire codebase...

<file_summary>
(Siêu dữ liệu và hướng dẫn cho AI)
</file_summary>

<directory_structure>
src/
  utils/
    helper.ts
  index.ts
</directory_structure>

<files>
<file path="src/index.ts">
// Nội dung tệp ở đây
</file>
</files>

<git_logs>
<git_log_commit>
<date>2025-08-20 00:47:19 +0900</date>
<message>feat(cli): Add --include-logs option for git commit history</message>
<files>
README.md
src/cli/cliRun.ts
src/core/git/gitCommand.ts
src/core/git/gitLogHandle.ts
src/core/output/outputGenerate.ts
</files>
</git_log_commit>
<git_log_commit>
<date>2025-08-21 00:09:43 +0900</date>
<message>Merge pull request #795 from yamadashy/chore/ratchet-update-ci</message>
<files>
.github/workflows/ratchet-update.yml
</files>
</git_log_commit>
</git_logs>
```

### Tại sao XML là định dạng mặc định?

Repomix sử dụng XML làm định dạng đầu ra mặc định dựa trên nghiên cứu và thử nghiệm rộng rãi. Quyết định này dựa trên bằng chứng thực nghiệm và các cân nhắc thực tế cho phân tích mã được hỗ trợ bởi AI.

Lựa chọn XML của chúng tôi chủ yếu được ảnh hưởng bởi các khuyến nghị chính thức từ các nhà cung cấp AI lớn:
- **Anthropic (Claude)**: Khuyến nghị rõ ràng việc sử dụng thẻ XML để cấu trúc prompt, tuyên bố rằng "Claude đã được tiếp xúc với những prompt như vậy trong quá trình huấn luyện" ([tài liệu](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags))
- **Google (Gemini)**: Khuyến nghị các định dạng có cấu trúc bao gồm XML cho các tác vụ phức tạp ([tài liệu](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/prompts/structure-prompts))
- **OpenAI (GPT)**: Ủng hộ prompting có cấu trúc trong các tình huống phức tạp ([thông báo](https://x.com/OpenAIDevs/status/1890147300493914437), [cookbook](https://cookbook.openai.com/examples/gpt-5/gpt-5_prompting_guide))

## Định dạng Markdown

```bash
repomix --style markdown
```

Markdown cung cấp định dạng dễ đọc:

````markdown
This file is a merged representation of the entire codebase...

# File Summary
(Siêu dữ liệu và hướng dẫn cho AI)

# Directory Structure
```
src/
  utils/
    helper.ts
  index.ts
```

# Files

## File: src/index.ts
```typescript
// Nội dung tệp ở đây
```

# Git Logs

## Commit: 2025-08-20 00:47:19 +0900
**Message:** feat(cli): Add --include-logs option for git commit history

**Files:**
- README.md
- src/cli/cliRun.ts
- src/core/git/gitCommand.ts
- src/core/git/gitLogHandle.ts
- src/core/output/outputGenerate.ts

## Commit: 2025-08-21 00:09:43 +0900
**Message:** Merge pull request #795 from yamadashy/chore/ratchet-update-ci

**Files:**
- .github/workflows/ratchet-update.yml
````

## Định dạng JSON

```bash
repomix --style json
```

Định dạng JSON cung cấp đầu ra có cấu trúc, có thể truy cập theo chương trình với tên thuộc tính camelCase:

```json
{
  "fileSummary": {
    "generationHeader": "This file is a merged representation of the entire codebase, combined into a single document by Repomix.",
    "purpose": "This file contains a packed representation of the entire repository's contents...",
    "fileFormat": "The content is organized as follows...",
    "usageGuidelines": "- This file should be treated as read-only...",
    "notes": "- Some files may have been excluded based on .gitignore rules..."
  },
  "userProvidedHeader": "Văn bản header tùy chỉnh nếu được chỉ định",
  "directoryStructure": "src/\n  cli/\n    cliOutput.ts\n    index.ts\n  config/\n    configLoader.ts",
  "files": {
    "src/index.js": "// Nội dung tệp ở đây",
    "src/utils.js": "// Nội dung tệp ở đây"
  },
  "instruction": "Hướng dẫn tùy chỉnh từ instructionFilePath"
}
```

### Ưu điểm của định dạng JSON

Định dạng JSON lý tưởng cho:
- **Xử lý theo chương trình**: Dễ dàng phân tích và thao tác với thư viện JSON trong bất kỳ ngôn ngữ lập trình nào
- **Tích hợp API**: Tiêu thụ trực tiếp bởi dịch vụ web và ứng dụng
- **Tương thích với công cụ AI**: Định dạng có cấu trúc được tối ưu hóa cho machine learning và hệ thống AI
- **Phân tích dữ liệu**: Trích xuất thông tin cụ thể một cách đơn giản bằng các công cụ như `jq`

### Làm việc với đầu ra JSON sử dụng `jq`

Định dạng JSON giúp dễ dàng trích xuất thông tin cụ thể theo chương trình. Dưới đây là các ví dụ phổ biến:

#### Thao tác file cơ bản
```bash
# Liệt kê tất cả đường dẫn file
cat repomix-output.json | jq -r '.files | keys[]'

# Đếm tổng số file
cat repomix-output.json | jq '.files | keys | length'

# Trích xuất nội dung file cụ thể
cat repomix-output.json | jq -r '.files["README.md"]'
cat repomix-output.json | jq -r '.files["src/index.js"]'
```

#### Lọc và phân tích file
```bash
# Tìm file theo phần mở rộng
cat repomix-output.json | jq -r '.files | keys[] | select(endswith(".ts"))'
cat repomix-output.json | jq -r '.files | keys[] | select(endswith(".js") or endswith(".ts"))'

# Lấy file chứa văn bản cụ thể
cat repomix-output.json | jq -r '.files | to_entries[] | select(.value | contains("function")) | .key'

# Tạo danh sách file với số ký tự
cat repomix-output.json | jq -r '.files | to_entries[] | "\(.key): \(.value | length) ký tự"'
```

#### Trích xuất metadata
```bash
# Trích xuất cấu trúc thư mục
cat repomix-output.json | jq -r '.directoryStructure'

# Lấy thông tin tóm tắt file
cat repomix-output.json | jq '.fileSummary.purpose'
cat repomix-output.json | jq -r '.fileSummary.generationHeader'

# Trích xuất header do người dùng cung cấp (nếu tồn tại)
cat repomix-output.json | jq -r '.userProvidedHeader // "Không có header được cung cấp"'

# Lấy hướng dẫn tùy chỉnh
cat repomix-output.json | jq -r '.instruction // "Không có hướng dẫn được cung cấp"'
```

#### Phân tích nâng cao
```bash
# Tìm file lớn nhất theo độ dài nội dung
cat repomix-output.json | jq -r '.files | to_entries[] | [.key, (.value | length)] | @tsv' | sort -k2 -nr | head -10

# Tìm kiếm file chứa các mẫu cụ thể
cat repomix-output.json | jq -r '.files | to_entries[] | select(.value | test("import.*react"; "i")) | .key'

# Trích xuất đường dẫn file khớp với nhiều phần mở rộng
cat repomix-output.json | jq -r '.files | keys[] | select(test("\\.(js|ts|jsx|tsx)$"))'
```

## Định dạng văn bản thuần túy

```bash
repomix --style plain
```

Cấu trúc đầu ra:
```text
This file is a merged representation of the entire codebase...

================================================================
File Summary
================================================================
(Siêu dữ liệu và hướng dẫn cho AI)

================================================================
Directory Structure
================================================================
src/
  utils/
    helper.ts
  index.ts

================================================================
Files
================================================================

================
File: src/index.ts
================
// Nội dung tệp ở đây

================================================================
Git Logs
================================================================
================
Date: 2025-08-20 00:47:19 +0900
Message: feat(cli): Add --include-logs option for git commit history
Files:
  - README.md
  - src/cli/cliRun.ts
  - src/core/git/gitCommand.ts
  - src/core/git/gitLogHandle.ts
  - src/core/output/outputGenerate.ts
================

================
Date: 2025-08-21 00:09:43 +0900
Message: Merge pull request #795 from yamadashy/chore/ratchet-update-ci
Files:
  - .github/workflows/ratchet-update.yml
================
```

## Sử dụng với các mô hình AI

Mỗi định dạng đều hoạt động tốt với các mô hình AI, nhưng hãy cân nhắc:
- Dùng XML cho Claude (độ chính xác phân tích cao nhất)
- Dùng Markdown khi cần dễ đọc
- Dùng JSON để xử lý theo chương trình và tích hợp API
- Dùng văn bản thuần túy khi cần sự đơn giản và khả năng tương thích rộng nhất

## Tùy chỉnh

Đặt định dạng mặc định trong `repomix.config.json`:
```json
{
  "output": {
    "style": "xml",
    "filePath": "output.xml"
  }
}
```

Trong [GitHub Actions](/vi/guide/github-actions), hãy chọn định dạng bằng tham số `style` của action Repomix.

## Tài nguyên liên quan

- [Cấu hình](/vi/guide/configuration) - Tham chiếu đầy đủ về tùy chọn cấu hình
- [Tùy chọn dòng lệnh](/vi/guide/command-line-options) - Sử dụng `--style` để đặt định dạng đầu ra
- [Nén mã](/vi/guide/code-compress) - Giảm số lượng token mà vẫn bảo toàn cấu trúc
- [Ví dụ prompt](/vi/guide/prompt-examples) - Mẹo sử dụng đầu ra với các mô hình AI khác nhau
