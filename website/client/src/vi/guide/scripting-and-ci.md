---
title: "Script và CI"
description: "Chạy Repomix từ shell script, Git hook và job CI: stdout và stderr, mã thoát, đầu ra JSON với jq, cố định phiên bản, GitLab CI và giới hạn token."
---

# Script và CI

Lệnh này chạy mà không hỏi gì, chỉ in ra lỗi và luôn dùng cùng một phiên bản Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Lệnh thoát với mã 0 khi đã ghi tệp và mã 1 khi có sự cố, nhờ đó script hoặc job CI có thể dừng lại. Trên GitHub, hãy xem [trang GitHub Actions](/vi/guide/github-actions).

Để ngắn gọn, các ví dụ còn lại trên trang này chỉ viết `repomix`. Trong script, hãy dùng dạng đầy đủ với `npx` hoặc [cài một phiên bản cố định](#co-đinh-phien-ban).

## Nội dung trên stdout và stderr

| Lệnh | stdout | stderr | Tệp đầu ra |
|------|--------|--------|------------|
| `repomix` | Tiến độ và phần tóm tắt | Lỗi | Được ghi |
| `repomix --quiet` | Không có gì | Lỗi | Được ghi |
| `repomix --stdout` hoặc `repomix -o -` | Đầu ra đã đóng gói | Lỗi | Không được ghi |

Với `--stdout`, bạn có thể chuyển thẳng đầu ra sang lệnh khác vì không có dòng log nào lẫn vào:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Nếu đóng gói thất bại, đầu ra đã đóng gói không được ghi vào stdout, còn thông báo lỗi nằm ở stderr. Thông thường shell chỉ báo mã thoát của lệnh cuối cùng trong pipe nên rất dễ bỏ sót lỗi. Trong Bash, hãy bật `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Khi chuyển hướng bằng `>`, hãy ghi ra ngoài kho lưu trữ hoặc dùng tên bắt đầu bằng `repomix-output.`, vì Repomix mặc định bỏ qua những tệp này. Shell tạo tệp trước khi Repomix chạy, nên nếu dùng tên khác, tệp đó có thể bị đóng gói dưới dạng tệp rỗng.

Để chọn tệp ngay trong script, hãy truyền đường dẫn qua [`--stdin`](/vi/guide/usage#đau-vao-danh-sach-tep-stdin). Có thể kết hợp với `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Các tệp khớp với `include` trong tệp cấu hình của bạn cũng được thêm vào danh sách.

## Mã thoát

| Kết quả | Mã | Đầu ra |
|---------|----|--------|
| Đóng gói xong | 0 | Được ghi |
| Thất bại, chẳng hạn do thiếu thư mục, tùy chọn không tồn tại hoặc tệp cấu hình bị lỗi | 1 | Không được ghi |
| Vượt quá `--token-budget` | 1 | Được ghi vào tệp. Với `--stdout`, phần cuối có thể bị thiếu |
| Không có tệp nào khớp | 0 | Được ghi, nhưng không chứa tệp nào |

Đóng gói thất bại và vượt giới hạn đều trả về 1. Thông báo trên stderr cho biết đó là trường hợp nào. Nếu vẫn cần đầu ra khi vượt giới hạn, hãy ghi vào tệp bằng `-o`.

Với `--stdin`, đường dẫn không tồn tại sẽ bị bỏ qua mà không báo lỗi. Danh sách rỗng thì bị coi là lỗi.

## Đọc đầu ra JSON bằng jq

Kết quả không có tệp nào vẫn được tính là thành công. Để dừng khi không có gì được đóng gói, hãy kiểm tra đầu ra JSON bằng [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` thoát với mã 1 khi kết quả là `false`. Bước kiểm tra này chỉ đọc một tệp, vì vậy đừng đặt `output.splitOutput` trong tệp cấu hình.

Để chuyển từng tệp một cho chương trình khác, hãy xuất mỗi tệp thành một đối tượng JSON trên một dòng riêng:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

Trang [Định dạng đầu ra](/vi/guide/output#đinh-dang-json) liệt kê các trường JSON và nhiều lệnh `jq` khác.

## Cố định phiên bản

Bản phát hành mới có thể làm thay đổi đầu ra, vì vậy hãy ghi rõ phiên bản bạn đã thử:

- **npx**: `npx --yes repomix@1.20.0`
- **Dự án Node.js**: `npm install --save-dev --save-exact repomix@1.20.0`, sau đó `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, dùng như trong trang [Cài đặt](/vi/guide/installation#su-dung-docker) nhưng bỏ `-it` vì tùy chọn này cần terminal

## Bỏ qua lời nhắc tương tác

Trong terminal, `npx` [hỏi trước khi tải một gói](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` bỏ qua câu hỏi đó.

Khi đóng gói một thư mục, Repomix không hỏi gì, trừ các trường hợp sau:

- `--init` luôn hỏi. Hãy chạy một lần trên máy của bạn rồi commit tệp cấu hình.
- `--skill-generate` hỏi nơi lưu skill. [Hãy đặt `--skill-output`](/vi/guide/agent-skills-generation#su-dung-khong-tuong-tac). Nếu thư mục đó đã tồn tại, lệnh sẽ thất bại trừ khi bạn thêm `--force`. Tùy chọn này xóa thư mục đó trước.
- `--remote-trust-config` có thể yêu cầu bạn xác nhận cấu hình. Xem [khi nào lời nhắc bị bỏ qua](/vi/guide/security#khi-nao-loi-nhac-bi-bo-qua).
- Nếu vẫn còn tệp của Repopack, tên cũ của Repomix, Repomix sẽ hỏi có chuyển đổi chúng không. Hãy làm việc này một lần trong terminal.

## GitLab CI

Job này đóng gói kho lưu trữ và giữ kết quả dưới dạng artifact hết hạn sau một tuần. Thêm vào `.gitlab-ci.yml`:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Lệnh không dùng `--quiet` để phần tóm tắt còn lại trong log của job. Định dạng và tên tệp được ghi rõ vì tệp cấu hình trong kho lưu trữ cũng có hiệu lực và có thể đặt giá trị khác.

Repomix loại khỏi đầu ra các tệp mà [kiểm tra bảo mật](/vi/guide/security) phát hiện có thông tin bí mật, nhưng hãy xem lại đầu ra trước khi chia sẻ artifact.

Theo mặc định, GitLab vẫn giữ artifact của pipeline mới nhất trên mỗi nhánh kể cả khi đã hết hạn. Trang [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) trong tài liệu GitLab giải thích điều này và các thiết lập khác.

## Báo lỗi khi đầu ra quá lớn

Với `--token-budget`, lệnh sẽ thất bại khi đầu ra có nhiều token hơn mức bạn cho phép. Để kiểm tra kích thước mà không giữ lại tệp, hãy chuyển hướng stdout vào `/dev/null`:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Cách này dùng được trong mọi job CI chạy Unix shell. Nếu đặt ở dòng cuối của Git hook `pre-push`, lệnh sẽ chặn việc push. Khi kiểm tra theo cách này, đừng đặt `output.splitOutput` trong tệp cấu hình, vì không thể dùng `--stdout` cùng với đầu ra được chia nhỏ.

Để kiểm tra kích thước trong job GitLab ở trên, hãy thêm tùy chọn vào đó. Theo mặc định, GitLab chỉ tải lên artifact của các job thành công, nên hãy đặt thêm `when: always` nếu bạn muốn xem đầu ra quá lớn đó:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Token được đếm bằng `o200k_base`, trừ khi bạn [chọn bộ mã hóa khác](/vi/guide/command-line-options#tuy-chon-so-luong-token). Để thu nhỏ đầu ra, xem [FAQ](/vi/guide/faq#giam-token).

## Tài nguyên liên quan

- [Tùy chọn dòng lệnh](/vi/guide/command-line-options) - Tất cả tùy chọn ở một nơi
- [Cấu hình](/vi/guide/configuration) - Lưu tùy chọn trong một tệp dùng chung cho máy của bạn và CI
- [GitHub Actions](/vi/guide/github-actions) - Action của Repomix cho GitHub
