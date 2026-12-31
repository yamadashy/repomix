---
title: "Repomix hoạt động như thế nào"
description: "Repomix làm gì với mã của bạn từ lúc chạy lệnh đến khi có tệp đầu ra: chọn tệp, kiểm tra thông tin bí mật, nén mã, đếm token và chia nhỏ đầu ra."
---

# Repomix hoạt động như thế nào

Repomix tìm các tệp văn bản trong dự án, bỏ những gì không nên có, rút gọn phần còn lại nếu bạn yêu cầu, rồi ghi tất cả vào một tệp. Repomix làm việc trên bản sao của nội dung nên các tệp được đóng gói không bị thay đổi.

Khi bạn đóng gói một thư mục cục bộ, mọi thứ đều diễn ra trên máy của bạn. Bản thân Repomix không gửi mã của bạn đi đâu và không gọi mô hình AI nào.

## Các bước

1. **[Nạp thiết lập](#load-settings)** từ giá trị mặc định, tệp cấu hình và dòng lệnh.
2. **[Tìm tệp](#find-files)** và áp dụng các quy tắc loại trừ.
3. **[Đọc tệp](#read-files)**, bỏ qua nội dung của tệp nhị phân và tệp quá lớn.
4. **[Kiểm tra thông tin bí mật](#check-secrets)** và bỏ qua nội dung của những tệp bị phát hiện có chứa thông tin này.
5. **[Xử lý nội dung](#process-contents)**, chẳng hạn xóa chú thích hoặc nén mã.
6. **[Ghi đầu ra](#write-output)** thành một tệp, hoặc nhiều tệp nếu bạn yêu cầu chia nhỏ.
7. **[Đếm token](#count-tokens)** và hiển thị phần tóm tắt.

Một số bước diễn ra chồng lên nhau. Ví dụ, việc đếm token bắt đầu khi đầu ra đang được ghi, và tổng số chỉ có sau đó.

## Ví dụ

Dự án nhỏ này có một tệp cho mỗi trường hợp:

```text
shop/
├── .gitignore            chứa dòng "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     chứa khóa riêng tư
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

Nội dung của `src/cart.ts`:

```typescript
import { Item } from './item';

// Giá tính bằng cent
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Chạy Repomix trong thư mục `shop` với hai tùy chọn giúp rút gọn mã:

```bash
repomix --remove-comments --compress
```

Đây là `repomix-output.xml`, không kèm phần tóm tắt ở đầu:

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

| Tệp | Điều đã xảy ra | Bước |
|---|---|---|
| `node_modules/`, `debug.log` | Bị loại trừ nên không xuất hiện ở đâu cả | 2 |
| `assets/logo.png` | Là tệp nhị phân nên chỉ có đường dẫn được liệt kê | 3 |
| `config/deploy.pem` | Chứa khóa riêng tư nên nội dung bị lược bỏ | 4 |
| `src/cart.ts` | Chú thích và thân hàm bị lược bỏ | 5 |
| `src/item.ts` | Giữ nguyên, vì tính năng nén giữ lại kiểu dữ liệu | 5 |

Nếu không có hai tùy chọn đó, `src/cart.ts` sẽ xuất hiện đầy đủ.

## Chi tiết từng bước

### 1. Nạp thiết lập {#load-settings}

Repomix bắt đầu từ các giá trị mặc định, sau đó áp dụng tệp cấu hình của bạn, rồi đến các tùy chọn dòng lệnh. Repomix dùng tệp cấu hình trong thư mục hiện tại, hoặc tệp cấu hình toàn cục nếu không có. Với cùng một thiết lập, giá trị từ dòng lệnh được ưu tiên hơn giá trị trong tệp cấu hình. Các mẫu từ `--include` và `--ignore` được cộng thêm vào các mẫu trong tệp cấu hình.

Xem [Cấu hình](/vi/guide/configuration) và [Tùy chọn dòng lệnh](/vi/guide/command-line-options).

### 2. Tìm tệp {#find-files}

Repomix duyệt qua thư mục. Nếu bạn đặt mẫu include, bằng `--include` hoặc trong tệp cấu hình, chỉ những tệp khớp với ít nhất một mẫu mới được chọn. Sau đó, Repomix loại mọi thứ khớp với:

- danh sách có sẵn, chẳng hạn `node_modules` và các tệp lock
- `.gitignore`, `.ignore` và `.repomixignore`
- các mẫu ignore của riêng bạn

Quy tắc loại trừ cũng áp dụng cho các tệp khớp với mẫu include. Tệp chưa được commit vào Git vẫn có thể được đóng gói. Repomix cũng bỏ qua tệp đầu ra của chính nó. Với `--include-diffs`, bản diff vẫn có thể chứa thay đổi trong các tệp bị loại trừ.

Xem [Chọn các tệp cụ thể](/vi/guide/usage#bao-gom-cac-tep-cu-the) và [Mẫu ignore](/vi/guide/configuration#mau-ignore).

### 3. Đọc tệp {#read-files}

Repomix lược bỏ nội dung của:

- tệp nhị phân, chẳng hạn hình ảnh và tệp nén
- tệp trên 50 MB, giới hạn này có thể đổi bằng `input.maxFileSize`
- tệp không giải mã được thành văn bản

Với thư mục cục bộ, đường dẫn của các tệp này vẫn nằm trong cấu trúc thư mục.

Nếu tệp cấu hình có khai báo [bộ xử lý tệp](/vi/guide/configuration#bo-xu-ly-file), các lệnh của bạn sẽ chuyển đổi những tệp phù hợp ở bước này, trước khi kiểm tra thông tin bí mật. Với `--include-diffs` hoặc `--include-logs`, Repomix cũng đọc các thay đổi hoặc lịch sử commit từ Git.

Xem [Các biện pháp bảo mật](/vi/guide/security#cac-bien-phap-bao-mat).

### 4. Kiểm tra thông tin bí mật {#check-secrets}

Repomix dùng [Secretlint](https://github.com/secretlint/secretlint) để tìm thông tin bí mật như API key, token truy cập và khóa riêng tư. Nếu tìm thấy, Repomix lược bỏ nội dung của tệp đó và hiển thị tên tệp trong terminal. Với diff và log của Git, Repomix chỉ hiển thị cảnh báo và vẫn giữ chúng trong đầu ra.

Tính năng này được bật mặc định. Dù vậy, hãy xem lại đầu ra trước khi chia sẻ.

Xem [Bảo mật](/vi/guide/security).

### 5. Xử lý nội dung {#process-contents}

Theo mặc định, Repomix giữ nguyên văn bản của từng tệp và chỉ bỏ khoảng trắng ở đầu và cuối. Các tùy chọn dưới đây thực hiện thêm một số thay đổi đối với nội dung tệp và được áp dụng theo thứ tự này:

1. `--remove-comments` [xóa chú thích](/vi/guide/comment-removal) trong các ngôn ngữ được hỗ trợ.
2. `--compress` phân tích mã bằng Tree-sitter, giữ lại cấu trúc và lược bỏ phần thân của hầu hết các hàm. Cách này có thể giảm tới 70% số token của mã. Các tệp thuộc ngôn ngữ không được hỗ trợ sẽ không được nén. Xem [Nén mã](/vi/guide/code-compress).
3. `--truncate-base64` rút ngắn dữ liệu Base64 dài.
4. `--remove-empty-lines` xóa các dòng trống.
5. `--output-show-line-numbers` thêm số dòng, trừ các tệp bạn đã chọn để nén.

Để chỉ nén một số thư mục, hoặc liệt kê một thư mục mà không kèm nội dung, hãy dùng [mức độ bao gồm theo từng tệp](/vi/guide/configuration#muc-đo-bao-gom-theo-tung-file).

### 6. Ghi đầu ra {#write-output}

Đầu ra gồm phần tóm tắt ngắn, cấu trúc thư mục, rồi đến nội dung từng tệp dưới đường dẫn của nó. Diff và log của Git nằm sau các tệp nếu bạn yêu cầu. Khi có lịch sử Git, các tệp thay đổi thường xuyên nhất nằm ở cuối.

Mặc định là XML trong `repomix-output.xml`. Bạn có thể chọn [định dạng đầu ra](/vi/guide/output) khác, in ra terminal bằng `--stdout`, hoặc đồng thời sao chép kết quả vào clipboard bằng `--copy`.

Với `--split-output 1mb`, Repomix ghi ra các tệp được đánh số, mỗi tệp không vượt quá kích thước đó. Repomix cố gắng xếp các tệp cùng thư mục vào cùng một phần và không bao giờ chia đôi một tệp. Nếu chỉ riêng một tệp đã quá lớn cho một phần, Repomix dừng lại và báo lỗi. Mỗi phần có phần tóm tắt riêng và chỉ liệt kê các tệp trong phần đó. Xem [Chia đầu ra thành nhiều tệp](/vi/guide/usage#chia-đau-ra-thanh-nhieu-tep).

### 7. Đếm token {#count-tokens}

Repomix đếm token trên máy của bạn, mặc định dùng bộ mã hóa `o200k_base` của OpenAI. Với các mô hình khác như Claude hay Gemini, con số này là ước tính. Tổng số bao gồm toàn bộ đầu ra, kể cả phần tóm tắt và cấu trúc thư mục.

`--token-budget` được kiểm tra sau khi đầu ra đã được ghi. Nếu tổng số vượt giới hạn, lệnh kết thúc với lỗi nhưng tệp đầu ra vẫn được giữ lại.

Xem [Tối ưu hóa số lượng token](/vi/guide/usage#toi-uu-hoa-so-luong-token) và [cần làm gì khi tệp quá lớn](/vi/guide/faq#file-tao-ra-qua-lon-nen-lam-gi).

## Kho lưu trữ từ xa có gì khác

Với `--remote`, Repomix trước tiên tải kho lưu trữ về một thư mục tạm trên máy của bạn, rồi chạy các bước tương tự ở đó. Những điểm khác biệt:

- **Mạng**: Repomix tải gói nén từ GitHub khi có thể, nếu không thì clone kho lưu trữ bằng Git. Các bước sau đó chạy trên máy của bạn.
- **Thiết lập**: `repomix.config.*` của kho lưu trữ đó không được nạp trừ khi bạn [chọn tin cậy nó](/vi/guide/security#remote-repository-config-trust). Các tùy chọn dòng lệnh vẫn có hiệu lực, còn cấu hình toàn cục của bạn chỉ được dùng khi cấu hình của kho lưu trữ không được nạp.
- **Bộ xử lý file**: [bộ xử lý file](/vi/guide/configuration#bo-xu-ly-file) chỉ chạy khi bạn tin cậy cấu hình của kho lưu trữ, kể cả khi được đặt trong cấu hình toàn cục của bạn.
- **Thông tin Git**: không có diff, log hay tính năng sắp xếp theo tần suất thay đổi.
- **Tệp nhị phân**: với gói nén từ GitHub, các tệp có phần mở rộng nhị phân như `.png` cũng không có trong cấu trúc thư mục.
- **Đầu ra**: kết quả được lưu trong thư mục hiện tại của bạn, còn thư mục tạm bị xóa.

Xem [Chuyển kho lưu trữ GitHub thành một tệp văn bản duy nhất](/vi/guide/remote-repository-processing).

[repomix.com](https://repomix.com/vi/) thì khác: việc đóng gói diễn ra trên máy chủ. Xem [Chính sách quyền riêng tư](/vi/guide/privacy) để biết trang này xử lý tệp của bạn ra sao.

## Tài nguyên liên quan

- [Sử dụng cơ bản](/vi/guide/usage) - Lệnh cho các tác vụ thường gặp
- [FAQ và khắc phục sự cố](/vi/guide/faq) - Vì sao thiếu tệp và cách thu nhỏ đầu ra
- [Sử dụng Repomix như một thư viện](/vi/guide/development/using-repomix-as-a-library) - Chạy Repomix từ mã của riêng bạn
