---
title: Chuyển kho lưu trữ GitHub thành một tệp văn bản duy nhất
description: Chuyển kho lưu trữ GitHub thành một tệp để đính kèm vào ChatGPT, Claude hoặc Gemini. Dán URL trên repomix.com, hoặc chạy một lệnh cho repo riêng tư.
---

# Chuyển kho lưu trữ GitHub thành một tệp văn bản duy nhất

Repomix gộp mã nguồn và các tệp văn bản khác của một kho lưu trữ GitHub vào một tệp duy nhất để bạn đính kèm vào ChatGPT, Claude, Gemini hoặc công cụ AI khác. Tệp mở đầu bằng phần tóm tắt ngắn và cây thư mục, tiếp theo là nội dung của từng tệp bên dưới đường dẫn của nó.

Có hai cách để tạo tệp này:

- **Trên trình duyệt**: mở [repomix.com](https://repomix.com/vi/), dán URL của kho lưu trữ, nhấp **Pack**, rồi **Download**. Cách này dùng được với các kho lưu trữ công khai.
- **Trên máy tính của bạn**: chạy lệnh sau. Lệnh cần Node.js và cũng dùng được với các kho lưu trữ riêng tư mà bạn có quyền truy cập. Nếu bạn chỉ có quyền truy cập qua SSH, hãy dùng [địa chỉ SSH](#kho-luu-tru-rieng-tu).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Kết quả là tệp `repomix-output.xml` trong thư mục hiện tại.

## Trên repomix.com, không cần cài đặt

Ba nút cạnh ô nhập cho phép bạn chọn nội dung cần đóng gói:

| Đầu vào | Cần cung cấp | Giới hạn |
|---|---|---|
| URL kho lưu trữ | `https://github.com/owner/repo`, hoặc chỉ `owner/repo` | Chỉ kho lưu trữ công khai |
| Thư mục | Một thư mục trên máy tính của bạn | 10 MB sau khi nén |
| Tệp ZIP | Một tệp `.zip` | 10 MB |

- **Nhánh hoặc tag**: dán địa chỉ trang của nhánh, ví dụ `https://github.com/owner/repo/tree/develop`. Với một commit, hoặc nhánh hay tag có `/` trong tên, hãy dùng [dòng lệnh](#lua-chon-nhanh-va-commit).
- **Một phần của kho lưu trữ**: nhập một mẫu như `src/**` vào ô **Include Patterns**. Thư mục trong URL bị bỏ qua, và toàn bộ kho lưu trữ được đóng gói.
- **Sau khi đóng gói từ URL**: mở tab **File Selection**, bỏ chọn các tệp bạn không cần, rồi nhấp **Re-pack Selected**.
- **Kích thước thư mục**: trình duyệt nén thư mục trước khi gửi, và giới hạn áp dụng cho kích thước sau khi nén. Mọi thứ trong thư mục đều được tính, kể cả `node_modules`. Nếu thư mục quá lớn, hãy chọn thư mục nhỏ hơn hoặc dùng dòng lệnh.
- **Nội dung thư mục và tệp ZIP**: tối đa 10.000 tệp và thư mục, và 100 MB trước khi nén.
- **Kho lưu trữ lớn**: việc đóng gói có thể bị hết thời gian chờ. Hãy thu hẹp bằng **Include Patterns**. Nếu vẫn hết thời gian chờ, hãy dùng dòng lệnh.

Thư mục và tệp ZIP được tải lên máy chủ Repomix và bị xóa sau khi xử lý. Nếu mã không được phép rời khỏi máy tính của bạn, hãy dùng dòng lệnh. Xem [Chính sách quyền riêng tư](/vi/guide/privacy).

repomix.com chạy [kiểm tra bí mật](/vi/guide/security) đối với thư mục và tệp ZIP, nhưng không chạy đối với URL kho lưu trữ, vì các kho lưu trữ đó vốn đã công khai.

### Liên kết mở trực tiếp một kho lưu trữ

Thêm `?repo=` vào địa chỉ. Trang bắt đầu đóng gói ngay khi được mở:

```text
https://repomix.com/vi/?repo=owner/repo
```

Bạn có thể thêm tùy chọn bằng `&`:

```text
https://repomix.com/vi/?repo=owner/repo&format=markdown&include=src/**
```

| Tham số | Giá trị |
|---|---|
| `repo` | `owner/repo` hoặc URL đầy đủ |
| `format` | `xml` (mặc định), `markdown` hoặc `plain` |
| `include` | Các tệp cần đưa vào, phân tách bằng dấu phẩy |
| `ignore` | Các tệp cần loại ra, phân tách bằng dấu phẩy |
| `compress` | `true` để giữ lại chủ yếu cấu trúc mã, xem [Nén mã](/vi/guide/code-compress) |
| `removeComments` | `true` để xóa comment |

Với các tùy chọn khác, hãy thiết lập trên trang rồi sao chép địa chỉ từ trình duyệt. Địa chỉ thay đổi khi bạn chỉnh sửa. Các tệp bạn bỏ chọn trong **File Selection** không được lưu trong địa chỉ.

## Chỉ với một lệnh

```bash
# Sử dụng dạng viết tắt của GitHub
npx repomix@latest --remote owner/repo

# Sử dụng URL đầy đủ
npx repomix@latest --remote https://github.com/owner/repo
```

Nếu bạn đã [cài đặt Repomix](/vi/guide/installation), hãy viết `repomix` thay cho `npx repomix@latest`, như trong các ví dụ bên dưới.

Bạn cũng có thể truyền trực tiếp dạng viết tắt `owner/repo` mà không cần `--remote`:

```bash
repomix yamadashy/repomix
```

Vì `owner/repo` cũng trông giống như một đường dẫn cục bộ tương đối, Repomix chỉ coi nó là kho lưu trữ từ xa khi không tồn tại tệp hoặc thư mục cục bộ nào có tên đó và kho lưu trữ có thể truy cập được trên GitHub. Một đường dẫn cục bộ trùng khớp luôn được ưu tiên; để buộc xử lý cục bộ cho một đường dẫn có dạng `owner/repo`, hãy thêm tiền tố `./` (ví dụ, `repomix ./owner/repo`). Nếu đối số khớp với mẫu nhưng không thể truy cập kho lưu trữ (ví dụ, kho lưu trữ riêng tư hoặc lỗi đánh máy), Repomix sẽ quay lại xử lý nó như một đường dẫn cục bộ.

## Làm gì với tệp này

Đính kèm tệp vào một cuộc trò chuyện mới và nói điều bạn muốn biết. Mục [Đưa codebase của bạn cho ChatGPT, Claude hoặc Gemini](/vi/guide/#give-your-codebase-to-an-ai) cho biết nên viết gì trong tin nhắn đầu tiên, và trang [Ví dụ Prompt](/vi/guide/prompt-examples) có các prompt để sao chép.

## Nếu tệp quá lớn

Chỉ đóng gói những thư mục liên quan đến câu hỏi của bạn, như ở phần tiếp theo. Để biết các cách khác giúp tệp nhỏ hơn, xem [File tạo ra quá lớn](/vi/guide/faq#file-tao-ra-qua-lon-nen-lam-gi).

## Chỉ đóng gói một phần kho lưu trữ

Dùng `--include`, đặt mẫu trong dấu ngoặc kép:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Thư mục trong URL, chẳng hạn `/tree/main/src`, không thu hẹp kết quả. Repomix lấy tên nhánh từ đó và đóng gói toàn bộ kho lưu trữ.

## Lựa chọn nhánh và commit

```bash
# Nhánh cụ thể
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Mã hash của commit
repomix --remote user/repo --remote-branch 935b695
```

Repomix dùng tệp lưu trữ từ GitHub nếu có. Nếu không, Repomix nhân bản kho lưu trữ (thường với độ sâu 1) rồi xóa `.git`. Trong cả hai trường hợp, tệp chứa một phiên bản của kho lưu trữ, không có lịch sử Git. Việc sắp xếp theo tần suất thay đổi, `--include-diffs` và `--include-logs` không có tác dụng với `--remote`, ngay cả khi dùng `--remote-trust-config`. Để dùng chúng, hãy nhân bản kho lưu trữ và chạy `repomix` bên trong đó. Khi đó, theo mặc định, các tệp thay đổi thường xuyên nhất trong 100 commit gần nhất nằm ở cuối. Để thêm bản diff và nhật ký, hãy dùng `--include-diffs` và `--include-logs`. Chỉ làm vậy với kho lưu trữ mà bạn tin cậy: bên trong bản sao, Repomix tải tệp `repomix.config.*` của kho đó, và tệp này có thể chạy mã trên máy tính của bạn.

## Kho lưu trữ riêng tư

Dòng lệnh có thể đóng gói kho lưu trữ riêng tư nếu Git trên máy tính của bạn đã truy cập được kho đó, qua SSH hoặc thông tin đăng nhập đã lưu:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` cũng dùng được nếu Git đã có thể nhân bản kho lưu trữ qua HTTPS. Nếu không, hãy dùng địa chỉ SSH như trên. Repomix không hỏi mật khẩu. Nếu bạn đã có bản sao của kho lưu trữ, hãy chạy `repomix` bên trong thư mục đó.

## Kho lưu trữ ngoài GitHub

`--remote` cũng dùng được với GitLab, Bitbucket và Codeberg, và với GitLab tự lưu trữ. Hãy dùng URL đầy đủ, vì `owner/repo` luôn có nghĩa là GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Nhánh, thẻ hoặc commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

Với GitLab và Bitbucket, bạn cũng có thể dán địa chỉ trang danh sách tệp của một nhánh hoặc thẻ:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix nhân bản các kho lưu trữ này, vì vậy cần cài đặt Git.

repomix.com cũng chấp nhận URL `https://` của kho lưu trữ công khai trên các máy chủ này.

## Kiểm soát đầu ra

```bash
# Vị trí đầu ra tùy chỉnh
repomix --remote user/repo -o custom-output.xml

# Với định dạng Markdown
repomix --remote user/repo --style markdown

# Xóa các comment
repomix --remote user/repo --remove-comments
```

## Sử dụng Docker

```bash
# Xử lý và xuất ra thư mục hiện tại
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Xuất ra thư mục cụ thể
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Yêu cầu

- Node.js, xem [Cài đặt](/vi/guide/installation)
- Kết nối Internet
- Git, đối với kho lưu trữ riêng tư, đối với máy chủ khác ngoài GitHub, đối với `owner/repo` không kèm `--remote`, và khi tải trực tiếp từ GitHub thất bại

## Bảo mật

Vì lý do bảo mật, các tệp cấu hình (`repomix.config.*`) trong các kho lưu trữ từ xa không được tải theo mặc định. Điều này ngăn các kho lưu trữ không đáng tin cậy thực thi mã thông qua các tệp cấu hình như `repomix.config.ts`.

Cấu hình toàn cục và các tùy chọn CLI của bạn vẫn được áp dụng.

Để tin cậy cấu hình của một kho lưu trữ từ xa:

```bash
# Sử dụng cờ CLI
repomix --remote user/repo --remote-trust-config

# Sử dụng biến môi trường
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` cấp cho cấu hình của kho lưu trữ từ xa mức độ tin cậy ngang với máy của chính bạn. Một cấu hình đáng tin cậy có thể (thông qua `input.processors`) **thực thi các lệnh tùy ý** và (ví dụ thông qua `output.instructionFilePath` hoặc các mẫu include sử dụng `../`) **đọc các tệp cục bộ nằm ngoài kho lưu trữ**. Chỉ sử dụng tùy chọn này cho các kho lưu trữ mà bạn hoàn toàn tin tưởng và đã kiểm tra kỹ, với sự thận trọng tương tự như trước khi chạy `npm install` hoặc `Makefile` từ một nguồn không quen thuộc.
:::

### Lời nhắc xác nhận

Khi bạn tin tưởng cấu hình của một kho lưu trữ trong terminal tương tác, repomix sẽ hiển thị cấu hình sắp được chạy và yêu cầu bạn xác nhận trước khi tải nó:

- **Có, chỉ lần này**: chỉ tin tưởng lần chạy này.
- **Có, và không hỏi lại cho kho lưu trữ này**: được ghi nhớ cho đến khi các tệp tạm thời của bạn bị xóa, và chỉ khi tệp cấu hình đó không thay đổi (tệp cấu hình bị chỉnh sửa sẽ khiến lời nhắc xuất hiện lại). Lưu ý rằng điều này chỉ áp dụng cho chính tệp cấu hình: một cấu hình `.ts` / `.js` có thể import các tệp khác, và những tệp đó không nằm trong phạm vi kiểm tra này.
- **Không**: hủy bỏ mà không chạy cấu hình.

Lời nhắc này sẽ được bỏ qua khi bạn truyền `--force`, trong các shell không tương tác như CI (cấu hình vẫn được tin tưởng như trước, giúp các quy trình tự động hiện có tiếp tục hoạt động), hoặc khi bạn đã chọn luôn tin tưởng kho lưu trữ đó.

Để biết đầy đủ mô hình tin cậy — cấu hình đáng tin cậy có thể làm gì, cách cấu hình hiển thị được bảo vệ khỏi bị giả mạo, và quyết định "không hỏi lại" được lưu trữ ở đâu — xem [Bảo mật](/vi/guide/security#remote-repository-config-trust).

Khi sử dụng `--config` với `--remote`, bắt buộc phải có đường dẫn tuyệt đối:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Các vấn đề thường gặp

### Vấn đề truy cập

- Kiểm tra chính tả của tên chủ sở hữu và tên kho lưu trữ
- Trên repomix.com, kiểm tra xem kho lưu trữ có công khai không
- Với kho lưu trữ riêng tư, kiểm tra xem `git ls-remote <URL kho lưu trữ>` có chạy được trên máy tính của bạn không

## Tài nguyên liên quan

- [Bắt đầu với Repomix](/vi/guide/) - Đóng gói dự án cục bộ và đưa cho công cụ AI
- [Ví dụ Prompt](/vi/guide/prompt-examples) - Các prompt để dùng với tệp
- [Tùy chọn dòng lệnh](/vi/guide/command-line-options) - Tài liệu tham khảo CLI đầy đủ bao gồm các tùy chọn `--remote`
- [Cấu hình](/vi/guide/configuration) - Thiết lập các tùy chọn mặc định cho xử lý từ xa
- [Nén mã](/vi/guide/code-compress) - Giảm kích thước đầu ra cho các kho lưu trữ lớn
- [Bảo mật](/vi/guide/security) - Cách Repomix xử lý việc phát hiện dữ liệu nhạy cảm
