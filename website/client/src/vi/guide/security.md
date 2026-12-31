---
title: Bảo mật
description: Tìm hiểu cách Repomix dùng Secretlint và safety check để phát hiện secret, API key, token, credential và nội dung repository nhạy cảm trước khi đóng gói.
---

# Bảo mật

## Tính năng kiểm tra bảo mật

Repomix sử dụng [Secretlint](https://github.com/secretlint/secretlint) để phát hiện thông tin nhạy cảm trong các tệp của bạn:
- API key, ví dụ của OpenAI và Stripe
- Token truy cập, ví dụ của GitHub và GitLab
- Thông tin xác thực AWS
- Thông tin đăng nhập HTTP Basic Auth trong URL
- Khóa riêng tư ở định dạng PEM
- Chuỗi kết nối cơ sở dữ liệu chứa thông tin đăng nhập, ví dụ MongoDB, MySQL và PostgreSQL

## Cấu hình

Kiểm tra bảo mật được bật theo mặc định. Điều này cũng áp dụng cho [action Repomix cho GitHub Actions](/vi/guide/github-actions).

Tắt qua CLI:
```bash
repomix --no-security-check
```

Hoặc trong `repomix.config.json`:
```json
{
  "security": {
    "enableSecurityCheck": false
  }
}
```

## Các biện pháp bảo mật

1. **Xử lý tệp nhị phân**: Nội dung tệp nhị phân không được đưa vào đầu ra. Khi bạn đóng gói một thư mục cục bộ, đường dẫn của chúng vẫn có trong cấu trúc thư mục để bạn thấy toàn cảnh kho lưu trữ
2. **Tuân theo Git**: Tuân theo các mẫu trong `.gitignore`
3. **Phát hiện tự động**: Quét các vấn đề bảo mật thường gặp:
  - Thông tin xác thực AWS
  - Chuỗi kết nối cơ sở dữ liệu
  - Token xác thực
  - Khóa riêng tư

## Độ tin cậy cấu hình kho lưu trữ từ xa {#remote-repository-config-trust}

Khi bạn đóng gói một kho lưu trữ từ xa bằng `--remote`, Repomix coi cấu hình của kho lưu trữ đó là mã không đáng tin cậy.

### Vì sao tệp cấu hình là mã (code)

Một tệp `repomix.config.*` không chỉ là dữ liệu:

- `repomix.config.ts` / `.js` / `.mjs` được **thực thi** khi được tải.
- `input.processors` chạy các lệnh bên ngoài trên các tệp phù hợp.
- `output.instructionFilePath` và các mẫu include sử dụng `../` đọc các tệp nằm ngoài kho lưu trữ.

Vì vậy, việc tải một cấu hình chưa được xem xét từ một kho lưu trữ không quen thuộc cũng tương đương với việc chạy `Makefile` của kho lưu trữ đó, hoặc chạy `npm install` trên một package có lifecycle script.

### Mặc định: cấu hình từ xa không bao giờ được tải

Repomix bỏ qua cấu hình của kho lưu trữ đã được clone trừ khi bạn yêu cầu rõ ràng. Cấu hình toàn cục và các tùy chọn CLI của bạn vẫn được áp dụng. Nếu bạn không bao giờ truyền cờ dưới đây, không có gì trong phần này có thể ảnh hưởng đến bạn.

### Bật tin cậy

```bash
# Sử dụng cờ CLI
repomix --remote user/repo --remote-trust-config

# Sử dụng biến môi trường
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

Điều này cấp cho cấu hình từ xa mức độ tin cậy tương tự như một cấu hình do chính bạn viết. Chỉ sử dụng tùy chọn này cho các kho lưu trữ mà bạn tin tưởng và đã xem xét.

### Lời nhắc xác nhận

Trên terminal tương tác, Repomix hiển thị cấu hình sắp được chạy và yêu cầu xác nhận trước khi tải nó:

| Lựa chọn | Hiệu ứng |
| --- | --- |
| **Có, chỉ lần này** | Chỉ tin tưởng lần chạy này. |
| **Có, và không hỏi lại cho kho lưu trữ này** | Ghi nhớ quyết định (xem bên dưới). |
| **Không** (lựa chọn mặc định) | Hủy bỏ mà không tải cấu hình. |

Cấu hình được hiển thị cho bạn do tác giả của kho lưu trữ viết ra, vì vậy Repomix đảm bảo rằng phần hiển thị không thể bị thao túng:

- **Các ký tự điều khiển và chuỗi ANSI được escape**, để cấu hình không thể vẽ lại terminal hoặc cuộn cảnh báo ra khỏi tầm nhìn.
- **Các ký tự hai chiều (bidirectional) và ký tự ẩn được escape**, để văn bản bạn đọc chính là văn bản được thực thi ([Trojan Source](https://trojansource.codes/)).
- **Đầu ra bị giới hạn** cả về số dòng lẫn kích thước byte, để một cấu hình bị đệm thêm không thể đẩy cảnh báo ra khỏi màn hình.
- **Mỗi dòng cấu hình đều có tiền tố**, để cấu hình không thể giả mạo các dấu phân cách hoặc thông báo riêng của Repomix.
- **Symlink bị từ chối.** Git giữ lại symlink, vì vậy một kho lưu trữ có thể chứa tệp `repomix.config.json` trỏ ra ngoài bản clone. Repomix yêu cầu cấu hình phải là một tệp thông thường bên trong cây thư mục đã clone — nếu không, các byte bạn đã xem xét sẽ không phải là các byte được thực thi.

### Ghi nhớ một quyết định

Chọn "không hỏi lại" sẽ lưu một dấu hiệu trong thư mục tạm của bạn (`$TMPDIR/repomix/trusted-remotes/`), chỉ tài khoản người dùng của bạn mới có quyền đọc và ghi.

Dấu hiệu này được **gắn với nội dung (content-pinned)**: nó ghi lại hash của cấu hình bạn đã chấp thuận. Nếu sau đó kho lưu trữ cung cấp một cấu hình khác, hash sẽ không còn khớp và **bạn sẽ được hỏi lại** — cùng mô hình như `direnv allow`.

::: warning Phạm vi của việc gắn hash
Hash chỉ bao phủ tệp cấu hình chính (entry). Một cấu hình `.ts` / `.js` có thể `import` các tệp khác, và `input.processors` có thể gọi các script bên ngoài; cả hai đều không được hash. Một kho lưu trữ mà bạn đã tin tưởng có thể thay đổi những phần đó trong khi tệp chính vẫn giữ nguyên. Đây là lý do các cấu hình có thể thực thi được gắn nhãn như vậy trong lời nhắc — hãy xem "không hỏi lại" là sự tin tưởng vào kho lưu trữ, chứ không chỉ vào tệp bạn đã đọc.
:::

Các dấu hiệu này nằm trong thư mục tạm, nên các quyết định sẽ hết hạn khi hệ điều hành của bạn xóa thư mục đó. Đây là chủ đích: hết hạn theo hướng "hỏi lại" là hướng an toàn.

### Khi nào lời nhắc bị bỏ qua

| Tình huống | Hành vi |
| --- | --- |
| Có truyền `--force` | Được tin tưởng mà không hỏi. Cờ này có nghĩa là bạn chấp nhận hậu quả; một thông báo được in ra stderr. |
| Shell không tương tác (CI, pipe) | Được tin tưởng mà không hỏi, giữ cho các quy trình tự động hiện có tiếp tục hoạt động. Một thông báo được in ra stderr. |
| Kho lưu trữ đã được tin tưởng | Được tải mà không hỏi, miễn là cấu hình không thay đổi. |
| Sử dụng `--config` tuyệt đối | Cấu hình riêng của kho lưu trữ đã clone không bao giờ được tải, nên không có gì cần xác nhận. |
| Bản clone không có tệp cấu hình | Không có gì để tin tưởng. |

Khi dùng `--stdout`, hoặc khi stdout bị chuyển hướng, lời nhắc không thể hiển thị được. Thay vì âm thầm tin tưởng cấu hình, Repomix báo lỗi kèm hướng dẫn.

### Khuyến nghị

1. Không bật `--remote-trust-config` trừ khi bạn cần dùng cấu hình riêng của kho lưu trữ.
2. Đọc cấu hình trong lời nhắc trước khi trả lời, đặc biệt là `input.processors` và bất kỳ đường dẫn `../` nào.
3. Ưu tiên chọn "Có, chỉ lần này" đối với các kho lưu trữ mà bạn không kiểm soát.
4. Trong CI, hãy nhớ rằng lời nhắc không thể bảo vệ bạn — hãy ghim (pin) phiên bản bạn đóng gói và xem xét nó trước.

## Khi kiểm tra bảo mật phát hiện vấn đề

Ví dụ đầu ra:
```bash
🔎 Security Check:
──────────────────
2 suspicious file(s) detected and excluded from the output:
1. config/credentials.json
   - 1 security issue detected
2. config/secrets.yml
   - 1 security issue detected

These files have been excluded from the output for security reasons.
Please review these files for potential sensitive information.
```

Repomix bỏ nội dung của các tệp này khỏi đầu ra. Với diff (`--include-diffs`) và lịch sử commit (`--include-logs`), Repomix chỉ hiển thị cảnh báo và vẫn giữ chúng trong đầu ra, vì vậy hãy kiểm tra tệp đầu ra trước khi chia sẻ.

## Thực hành tốt nhất

1. Luôn xem lại đầu ra trước khi chia sẻ
2. Dùng `.repomixignore` cho các đường dẫn nhạy cảm
3. Giữ kiểm tra bảo mật luôn bật
4. Xóa các tệp nhạy cảm khỏi kho lưu trữ

Ví dụ về tệp `.repomixignore`:

```
# .repomixignore
config/secrets.yml
credentials/
```

### Không ghi bí mật trực tiếp trong mã

Lưu thông tin nhạy cảm trong biến môi trường thay vì ghi thẳng vào mã:

```javascript
// Không tốt
const apiKey = "sk_live_1234567890abcdef";

// Tốt
const apiKey = process.env.API_KEY;
```

Nếu bạn lưu biến môi trường trong tệp `.env`, hãy thêm tệp này vào `.gitignore`. Bạn cũng có thể dùng dịch vụ quản lý bí mật như AWS Secrets Manager, Google Secret Manager, HashiCorp Vault hoặc Azure Key Vault.

## Báo cáo vấn đề bảo mật

Bạn tìm thấy lỗ hổng bảo mật? Vui lòng:
1. Không mở issue công khai
2. Gửi email đến: koukun0120@gmail.com
3. Hoặc dùng [GitHub Security Advisories](https://github.com/yamadashy/repomix/security/advisories/new)

## Tài nguyên liên quan

- [Xử lý kho lưu trữ GitHub](/vi/guide/remote-repository-processing) - Đóng gói các kho lưu trữ mà bạn chưa tự clone
- [Cấu hình](/vi/guide/configuration) - Cấu hình kiểm tra bảo mật qua `security.enableSecurityCheck`
- [Tùy chọn dòng lệnh](/vi/guide/command-line-options) - Sử dụng cờ `--no-security-check`
- [Chính sách quyền riêng tư](/vi/guide/privacy) - Tìm hiểu về cách Repomix xử lý dữ liệu
