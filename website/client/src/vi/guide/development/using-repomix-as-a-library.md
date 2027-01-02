---
title: Sử dụng Repomix như một thư viện
description: Dùng Repomix trong ứng dụng Node.js để đóng gói thư mục cục bộ hoặc kho lưu trữ từ xa thành một tệp cho AI. Dùng các API cốt lõi để đếm token của từng tệp.
---

# Sử dụng Repomix như một thư viện

Ngoài việc chạy Repomix từ dòng lệnh, bạn có thể tích hợp trực tiếp Repomix vào ứng dụng Node.js viết bằng JavaScript hoặc TypeScript. Các ví dụ dưới đây dùng TypeScript.

## Cài đặt

Thêm Repomix vào danh sách các gói phụ thuộc của dự án.

```bash
npm install repomix
```

Nếu dùng Yarn hoặc pnpm, hãy chạy `yarn add repomix` hoặc `pnpm add repomix`.

## Cách sử dụng cơ bản

Cách đơn giản nhất là gọi hàm `runCli` với danh sách thư mục cần xử lý, thư mục làm việc và các tùy chọn tương ứng với dòng lệnh. Trong ví dụ này, hàm `packProject()` nén mã trong thư mục hiện tại và ghi kết quả vào `output.xml`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Xử lý thư mục hiện tại với cấu hình tùy chỉnh
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

Ví dụ trên dùng toán tử `?.` vì với một số tùy chọn như `version: true`, `runCli` không trả về giá trị nào. Sau khi đóng gói, bạn có thể xem các số liệu sau trong `result.packResult`.

- `totalFiles` - Số tệp đã xử lý
- `totalCharacters` - Tổng số ký tự trong đầu ra
- `totalTokens` - Tổng số token trong đầu ra, giúp bạn kiểm tra xem có vượt quá giới hạn ngữ cảnh của mô hình ngôn ngữ lớn (LLM) hay không
- `fileCharCounts` - Số ký tự trong từng tệp, tra theo đường dẫn
- `fileTokenCounts` - Số token trong từng tệp, tra theo đường dẫn

Trong `CliOptions`, `include` và `ignore` nhận một chuỗi các mẫu phân tách bằng dấu phẩy. Theo mặc định, Repomix áp dụng các quy tắc trong `.gitignore` và kiểm tra thông tin nhạy cảm. Bạn có thể dùng `removeComments` để xóa bình luận, `outputShowLineNumbers` để thêm số dòng và `topFilesLen` để chọn số tệp lớn nhất hiển thị trong phần tóm tắt. Xem [hướng dẫn cấu hình](../configuration.md) để biết tên các tùy chọn tương ứng trong tệp cấu hình. Với thư mục cục bộ, `runCli` cũng đọc tệp cấu hình như CLI: mặc định là tệp trong thư mục làm việc, hoặc tệp toàn cục nếu không có. Hướng dẫn cấu hình cũng giải thích cách tệp này kết hợp với các tùy chọn bạn truyền vào.

Để xử lý lỗi, hãy đặt `await packProject()` trong khối `try...catch`. Nếu cần chỉnh sửa nội dung đã đóng gói, hãy đọc tệp `output.xml` sau khi hàm chạy xong. Nếu không chỉ định `output`, theo mặc định Repomix vẫn ghi kết quả ra tệp.

## Xử lý kho lưu trữ từ xa

Truyền URL của kho lưu trữ vào tùy chọn `remote` để Repomix tải về và đóng gói mã nguồn.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Tải về và xử lý kho lưu trữ GitHub
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Để đảm bảo an toàn, theo mặc định Repomix không tải các tệp cấu hình trong kho lưu trữ từ xa. Nếu bạn tin tưởng cấu hình của kho lưu trữ, hãy thêm `remoteTrustConfig: true` vào các tùy chọn hoặc đặt biến môi trường `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Sử dụng các thành phần cốt lõi

Để kiểm soát từng bước xử lý, bạn có thể gọi trực tiếp các API cấp thấp của Repomix. Trong ví dụ này, `mergeConfigs` tạo cấu hình từ các giá trị mặc định. Hãy gọi `await tokenCounter.init()` trước khi đếm token.

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Tìm và đọc nội dung các tệp
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Đếm token
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Trả về kết quả phân tích
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Đóng gói ứng dụng

Khi dùng Rolldown hoặc esbuild để đóng gói ứng dụng có tích hợp Repomix, hãy đánh dấu `tinypool` là gói phụ thuộc bên ngoài (`external`). Thư viện này dùng đường dẫn tệp để khởi chạy các luồng xử lý (worker thread).

Bạn cũng cần sao chép các tệp WASM sau.

- Đặt `web-tree-sitter.wasm` trong cùng thư mục với tệp JavaScript đã đóng gói để dùng tính năng nén mã.
- Đặt các tệp WASM của từng ngôn ngữ mà Tree-sitter hỗ trợ trong thư mục do biến môi trường `REPOMIX_WASM_DIR` chỉ định.

Bạn có thể xem ví dụ trong [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Ví dụ thực tế

Trang [repomix.com](https://repomix.com/vi/) sử dụng thư viện Repomix trên máy chủ để xử lý kho lưu trữ từ xa. Xem cách triển khai trong [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts).

Bạn cũng có thể xem [hướng dẫn đóng góp cho Repomix](/vi/guide/development/) và [mẹo phát triển phần mềm với sự hỗ trợ của AI](/vi/guide/tips/best-practices).
