---
title: FAQ và khắc phục sự cố
description: Câu trả lời cho các câu hỏi thường gặp về Repomix, kho lưu trữ riêng tư, kho lưu trữ GitHub từ xa, hỗ trợ C# và Python, agent tương thích MCP, định dạng output, giảm token, bảo mật và workflow AI.
---

# FAQ và khắc phục sự cố

Trang này giúp chọn workflow Repomix phù hợp, giảm output quá lớn và chuẩn bị ngữ cảnh codebase cho trợ lý AI.

## Câu hỏi thường gặp

### Repomix dùng để làm gì?

Repomix đóng gói kho lưu trữ thành một tệp dễ đọc đối với AI. Nhờ đó, bạn có thể giúp trợ lý AI nắm được bối cảnh chung của mã nguồn mà không phải sao chép từng tệp thủ công. Công cụ này hữu ích khi rà soát mã và kiến trúc, điều tra lỗi, lập kế hoạch tái cấu trúc, hướng dẫn thành viên mới, viết tài liệu và phân tích bảo mật.

### Tôi có còn cần Repomix khi dùng Claude Code, Grok Build (trước đây là Cursor) hoặc trình kết nối GitHub không?

Thường là không. Các agent lập trình như Claude Code và Grok Build (trước đây là Cursor) tự tìm và đọc các tệp trong dự án khi làm việc, nên bạn không cần đóng gói trước cho việc chỉnh sửa và gỡ lỗi hằng ngày. Nếu mã của bạn nằm trên GitHub và công cụ chat AI của bạn có thể kết nối tới đó, trình kết nối cũng có thể là đủ.

Repomix hữu ích khi:

- **AI không thể truy cập mã.** Ví dụ: bạn dùng công cụ chat không có trình kết nối hoặc mô hình cục bộ, hoặc mã không nằm trên GitHub.
- **Bạn muốn chọn chính xác những gì mô hình đọc**, hoặc đưa cùng một đầu vào cho nhiều mô hình hay nhiều người.
- **Câu hỏi liên quan đến toàn bộ codebase**, chẳng hạn kiến trúc của nó, và tệp đã đóng gói vừa với cửa sổ ngữ cảnh.

Tệp đã đóng gói chỉ phản ánh mã tại thời điểm tạo, vì vậy hãy đóng gói lại sau khi mã thay đổi.

Bạn cũng có thể dùng cả hai: với [máy chủ MCP](/vi/guide/mcp-server) hoặc [plugin Claude Code](/vi/guide/claude-code-plugins), agent có thể tự chạy Repomix, ví dụ để đọc một kho lưu trữ GitHub mà bạn chưa clone.

### Repomix khác gitingest như thế nào?

Cả hai đều chuyển kho lưu trữ hoặc thư mục cục bộ thành văn bản cho LLM. Chúng khác nhau ở cách chạy và những việc khác có thể làm. Để xem nhanh một kho lưu trữ GitHub công khai, công cụ nào cũng được.

[Gitingest](https://github.com/coderamp-labs/gitingest) là lựa chọn tốt hơn khi bạn muốn:

- mở kho lưu trữ bằng cách đổi `hub` thành `ingest` trong URL GitHub
- đóng gói một thư mục bằng URL GitHub của thư mục đó (Repomix bỏ qua thư mục trong URL và cần `--include`)
- đọc kho lưu trữ riêng tư trên trình duyệt bằng token GitHub (repomix.com chỉ nhận URL của kho lưu trữ công khai)
- gọi công cụ từ Python hoặc Jupyter notebook

Repomix là lựa chọn tốt hơn khi bạn muốn:

- rút gọn mã về cấu trúc bằng [`--compress`](/vi/guide/code-compress), hoặc chia đầu ra thành nhiều tệp
- kiểm tra xem các tệp có chứa [bí mật](/vi/guide/security) hay không khi chạy lệnh
- chọn giữa XML, Markdown, JSON và văn bản thuần túy
- để agent AI đóng gói và tìm kiếm mã qua [máy chủ MCP](/vi/guide/mcp-server)

### Repomix có dùng được với repository riêng tư không?

Có. Chạy Repomix cục bộ trong checkout mà máy của bạn đã có quyền truy cập:

```bash
repomix
```

Repomix dùng hệ thống tệp và cấu hình Git trên máy của bạn. Hãy kiểm tra file được tạo trước khi chia sẻ với bất kỳ dịch vụ AI bên ngoài nào.

### Có thể xử lý repository GitHub công khai mà không clone không?

Có. Dùng `--remote` với dạng rút gọn `owner/repo` hoặc URL đầy đủ:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

URL GitHub có thể chỉ định nhánh, tag hoặc commit. Nếu URL chứa đường dẫn thư mục con, CLI hiển thị cảnh báo, bỏ qua đường dẫn đó và đóng gói toàn bộ kho lưu trữ. Dùng `--include "path/**"` để chọn thư mục.

### Nên chọn định dạng output nào?

Nếu chưa chắc nên chọn gì, hãy bắt đầu với XML, định dạng mặc định.

```bash
repomix
```

XML phù hợp với Claude và các mô hình hiểu tốt ngữ cảnh được cấu trúc bằng thẻ. Dùng Markdown nếu có người sẽ đọc hoặc chỉnh sửa tệp, JSON nếu chương trình khác sẽ xử lý đầu ra và văn bản thuần túy nếu bạn cần định dạng đơn giản nhất.

### Làm thế nào để đổi định dạng đầu ra?

Dùng tùy chọn `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Xem [Định dạng đầu ra](/vi/guide/output) để so sánh chi tiết.

### Tôi có thể thêm hướng dẫn tùy chỉnh cho trợ lý AI không?

Có. Dùng `output.instructionFilePath` trong `repomix.config.json` hoặc cung cấp văn bản tiêu đề để đầu ra có hướng dẫn riêng cho dự án. Cách này hữu ích cho tiêu chuẩn viết mã, ghi chú kiến trúc, mục tiêu review và yêu cầu về câu trả lời.

Xem ví dụ trong [Hướng dẫn tùy chỉnh](/vi/guide/custom-instructions).

## Giảm token

### File tạo ra quá lớn. Nên làm gì?

Chỉ đóng gói những thư mục liên quan đến câu hỏi của bạn, rồi thu nhỏ phần còn lại. Nếu công cụ AI báo có quá nhiều token hoặc tệp không vừa với cửa sổ ngữ cảnh, hãy làm lần lượt các bước sau và dừng lại ngay khi tệp đã vừa.

1. **Đo.** `repomix --token-count-tree 1000` hiển thị các thư mục và tệp có từ 1.000 token trở lên. Tổng số nằm trong **Pack Summary**. Theo mặc định, Repomix đếm token bằng bộ mã hóa của OpenAI (`o200k_base`). Với Claude, Gemini và các mô hình khác, con số này là ước tính, nên hãy chừa một khoảng dư.
2. **Thu hẹp.** Giữ những gì câu hỏi cần và bỏ các tệp kiểm thử, tệp được sinh tự động và dữ liệu: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Nén.** `--compress` giữ lại cấu trúc của mã và lược bỏ phần thân của hầu hết các hàm. Tùy chọn này có thể giảm tới 70% số token trong mã của bạn, nhưng khi đóng gói toàn bộ thì phần lớn các kho lưu trữ giảm ít hơn. Các tệp thuộc ngôn ngữ không được hỗ trợ sẽ không được nén. Đừng dùng khi mô hình cần đọc logic, ví dụ để tìm lỗi hoặc viết lại một hàm. Bạn cũng có thể [chỉ nén một số thư mục](/vi/guide/configuration#muc-đo-bao-gom-theo-tung-file).
4. **Xóa bình luận.** Thêm `--remove-comments` nếu các bình luận không cho mô hình biết điều gì cần thiết.
5. **Chia nhỏ.** `--split-output 1mb` có ích khi công cụ từ chối tệp vì dung lượng tính bằng MB. Gửi tất cả các phần cùng nhau không tiết kiệm token.
6. **Đặt giới hạn.** Với `--token-budget 100000`, Repomix ghi đầu ra rồi kết thúc với lỗi nếu tổng số vượt quá 100.000 token. Hãy dùng trong script và CI để nhận ra khi đầu ra trở nên quá lớn.

### `--compress` làm gì?

`--compress` dùng Tree-sitter để giữ lại các thành phần quan trọng như import, export, lớp, hàm, giao diện và chữ ký phương thức, đồng thời lược bỏ chi tiết triển khai. Nó hữu ích khi model cần hiểu kiến trúc.

### Tôi có nên xóa bình luận không?

Dùng `--remove-comments` khi bình luận gây nhiễu hoặc tốn quá nhiều token. Hãy giữ lại các bình luận chứa kiến thức nghiệp vụ, hợp đồng API, cảnh báo hoặc lý do triển khai quan trọng.

Xem [Xóa bình luận](/vi/guide/comment-removal) để biết hành vi được hỗ trợ.

## Bảo mật và riêng tư

### CLI có upload code của tôi không?

Repomix CLI chạy cục bộ và ghi file output trên máy của bạn. Website và extension trình duyệt có workflow khác; xem [Chính sách quyền riêng tư](/vi/guide/privacy).

### Repomix tránh đưa secret vào output như thế nào?

Repomix dùng Secretlint để phát hiện các giá trị nhạy cảm trước khi đóng gói. Đây là một lớp bảo vệ bổ sung. Hãy luôn tự kiểm tra đầu ra trước khi gửi mã riêng tư cho nhà cung cấp AI.

### Tôi có nên gửi toàn bộ codebase riêng tư cho trợ lý AI không?

Chỉ gửi mã mà tổ chức của bạn cho phép chia sẻ với nhà cung cấp AI đó. Với dự án nhạy cảm, hãy dùng mẫu include hẹp hơn, bỏ các tệp không cần thiết và kiểm tra đầu ra được tạo. Nếu có thể, hãy dùng các biện pháp kiểm soát dành cho doanh nghiệp hoặc mô hình cục bộ đã được nhóm của bạn phê duyệt.

## Khắc phục sự cố

### Vì sao thiếu file trong output?

Repomix tuân theo `.gitignore`, quy tắc ignore mặc định và pattern tùy chỉnh. Kiểm tra `repomix.config.json`, `--ignore` và quy tắc git ignore. Các tệp lock phổ biến bị bỏ qua theo mặc định. Repomix cũng không đưa vào nội dung của tệp nhị phân, tệp lớn hơn 50 MB (giới hạn mặc định, đặt bằng `input.maxFileSize`) và tệp mà bước kiểm tra bảo mật phát hiện có bí mật.

Với cài đặt mặc định của Git, `git ls-files | repomix --stdin` bỏ qua các tệp có ký tự ngoài ASCII trong tên, chẳng hạn `cấu-hình.ts`, mà không cảnh báo. Hãy dùng `git -c core.quotePath=false ls-files | repomix --stdin` để thay thế.

### Vì sao Repomix đưa vào những tệp tôi không muốn?

Thêm một mẫu ignore:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Để áp dụng cho mọi lần chạy, hãy lưu các mẫu ignore trong `repomix.config.json`.

### Repomix báo lỗi `toSorted is not a function` hoặc `No such built-in module`

Phiên bản Node.js của bạn quá cũ. Kiểm tra bằng `node --version`, rồi cài phiên bản đáp ứng yêu cầu ở trang [Cài đặt](/vi/guide/installation). Hãy làm theo trang đó, kể cả khi cảnh báo trong terminal nhắc đến Node.js 20.

### Vì sao `npx repomix` chạy phiên bản cũ hoặc báo lỗi `Cannot find module`?

- **Phiên bản cũ**: `npx repomix` dùng bản đã cài trong dự án hoặc cài toàn cục, nếu có. Hãy chạy `npx repomix@latest` hoặc cập nhật bản đó.
- **`Cannot find module` và đường dẫn có `_npx`**: bản mà npx đã lưu có lẽ bị thiếu tệp. Chạy `npm config get cache`, xóa thư mục `_npx` bên trong thư mục được hiển thị, rồi thử lại. `npm cache clean --force` không xóa `_npx`.

### `--remote` báo lỗi `Failed to clone repository`

Xem các dòng bên dưới thông báo lỗi:

- **`not found` hoặc `could not read Username`**: URL sai, hoặc Git trên máy bạn không truy cập được kho lưu trữ. Hãy kiểm tra xem `git ls-remote <URL kho lưu trữ>` có chạy được mà không hỏi tên người dùng hay mật khẩu không. Xem [Kho lưu trữ riêng tư](/vi/guide/remote-repository-processing#kho-luu-tru-rieng-tu).
- **Không có gì sau `Cloning into '...'`**: có lẽ Repomix đã dừng Git vì quá giới hạn 30 giây. Điều này xảy ra khi kho lưu trữ lớn, kết nối chậm, máy chủ không phản hồi, hoặc SSH đang chờ phản hồi, chẳng hạn khi yêu cầu bạn xác nhận có tin cậy máy chủ mới hay không. Hãy tự clone kho lưu trữ, rồi chạy Repomix bên trong:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Để đóng gói một nhánh hoặc tag cụ thể, hãy thêm `--branch <tên>` vào `git clone`.

  Chỉ làm vậy với kho lưu trữ mà bạn tin cậy, vì Repomix [tải tệp cấu hình](/vi/guide/remote-repository-processing#bao-mat) của thư mục nơi nó chạy.

### `Output size exceeds JavaScript string limit`

Đầu ra quá lớn để tạo thành một tệp duy nhất. Thông báo lỗi liệt kê các tệp lớn nhất. Dùng `--ignore` để loại những tệp bạn không cần. Nếu cần tất cả, hãy thử `--split-output 50mb` để ghi ra nhiều tệp. Nếu vẫn còn lỗi, hãy đóng gói từng thư mục một. Để dùng với chat AI, bạn cần [giảm đáng kể kích thước đầu ra](#file-tao-ra-qua-lon-nen-lam-gi).

### Repomix chạy rất chậm, có vẻ bị treo hoặc kết thúc với `Killed`

Trước tiên hãy chạy `npx repomix@latest`, vì một số phiên bản cũ có thể bị treo với một số tệp nhất định. Nếu vẫn không được:

- **Quá nhiều tệp hoặc tệp quá lớn**: nguyên nhân thường là dữ liệu và tệp được tạo tự động. Loại chúng bằng `--ignore`, hoặc chỉ đóng gói một thư mục, ví dụ với `repomix src`.
- **Chậm khi dùng `--compress`**: tệp lớn mất nhiều thời gian nén hơn hẳn. Hãy loại các tệp đó, hoặc chạy mà không có `--compress`.
- **`Killed` hoặc mã thoát 137**: tiến trình bị dừng từ bên ngoài, thường do dùng quá nhiều bộ nhớ. Điều này hay gặp trong Docker và CI. Hãy đóng gói ít tệp hơn, hoặc tăng giới hạn bộ nhớ.

Tệp hiển thị ở dòng tiến độ không phải lúc nào cũng là tệp gây ra vấn đề. Nếu tìm ra tệp đó, hãy loại nó ra và [báo cáo vấn đề](https://github.com/yamadashy/repomix/issues).

### Làm sao để output reproducible cho team?

Lưu các thiết lập đầu ra, mẫu chọn và loại trừ tệp cùng hướng dẫn tùy chỉnh của nhóm vào `repomix.config.json` rồi commit tệp này.

```bash
repomix --init
```

Sau đó, hãy chạy `repomix` từ cùng một thư mục gốc của dự án khi phát triển cục bộ cũng như trong CI.

### Làm thế nào để dùng Repomix trong CI?

Dùng tích hợp GitHub Actions để tạo đầu ra đã đóng gói trong một workflow. Cách này hữu ích cho việc review tự động, tạo artifact hoặc phân tích bằng AI trong các pipeline được kiểm soát. Action chính thức nén mã theo mặc định, nên phần thân của hầu hết các hàm bị lược bỏ. Để tắt tính năng nén, hãy đặt `compress: false` và đảm bảo `output.compress` và `output.patterns` trong tệp cấu hình của bạn không bật lại tính năng này.

Xem [GitHub Actions](/vi/guide/github-actions).

## Câu hỏi thường gặp bổ sung

### Repomix có hoạt động với C#, Python, Java, Go, Rust hoặc ngôn ngữ khác không?

Có. Repomix đọc file trong project và định dạng chúng cho công cụ AI, vì vậy nó có thể pack repository viết bằng bất kỳ ngôn ngữ lập trình nào. CLI cần Node.js 22.18.0 trở lên. Một số tính năng nâng cao, như nén code dựa trên Tree-sitter, phụ thuộc vào hỗ trợ parser của từng ngôn ngữ. Xem yêu cầu hệ thống ở trang [Cài đặt](/vi/guide/installation).

### Tôi có thể dùng Repomix với Hermes Agent, OpenClaw hoặc agent tương thích MCP khác không?

Có. Khi Repomix chạy dưới dạng máy chủ MCP, agent có thể trực tiếp gọi các công cụ của Repomix trong phiên làm việc để yêu cầu mã đã đóng gói.

```bash
npx -y repomix --mcp
```

Với Hermes Agent, thêm Repomix làm máy chủ MCP qua stdio trong `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Với OpenClaw và các agent tương thích MCP khác, hãy dùng cùng lệnh và đối số khi cấu hình máy chủ MCP bên ngoài qua stdio. Xem tài liệu MCP của agent để biết định dạng chính xác.

Nếu trợ lý hỗ trợ Agent Skills, bạn có thể cài đặt [Repomix Explorer Skill](/vi/guide/repomix-explorer-skill) thay cho việc cấu hình MCP để khám phá kho lưu trữ cục bộ hoặc từ xa bằng ngôn ngữ tự nhiên.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

Hướng dẫn này cũng có lệnh `hermes skills install` dành cho Hermes Agent.

Với Claude Code, hãy dùng plugin Repomix Explorer chuyên dụng thay thế:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Plugin này cung cấp các lệnh slash như `/repomix-explorer:explore-local`. Xem [Plugin Claude Code](/vi/guide/claude-code-plugins).

### Làm thế nào dùng Repomix để giúp AI assistant hiểu một library hoặc framework mới?

Đóng gói kho lưu trữ hoặc tài liệu của thư viện rồi đưa đầu ra cho trợ lý AI làm tài liệu tham khảo:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Để dùng lại tài liệu này với Claude, bạn có thể tạo thư mục [Agent Skills](/vi/guide/agent-skills-generation).

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Làm sao loại trừ CSS, test, build output hoặc file gây nhiễu khác?

Dùng `--ignore` cho lệnh một lần:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Dùng `--include` khi bạn chỉ muốn giữ một số đường dẫn cụ thể đến mã nguồn hoặc tài liệu:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

Lưu các mẫu này vào `repomix.config.json` để cả nhóm tạo được cùng một đầu ra. Repomix kết hợp các mẫu được chỉ định qua `--include` với các mẫu trong danh sách `include` của tệp cấu hình. Nếu muốn giới hạn phạm vi tệp cho từng lần chạy, hãy bỏ `include` khỏi cấu hình dùng chung.

### Có giới hạn kích thước repository không?

CLI không có giới hạn kích thước repository cố định, nhưng repository rất lớn có thể bị giới hạn bởi memory, kích thước file, hoặc giới hạn upload và context của công cụ AI. Với project lớn, hãy bắt đầu bằng include pattern có mục tiêu, kiểm tra các tệp có nhiều token và chia nhỏ đầu ra nếu cần:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

Trang web thuận tiện hơn khi bạn muốn xem nhanh kho lưu trữ công khai hoặc tải lên các tệp nhỏ. Với kho lưu trữ lớn hoặc riêng tư hay quy trình nhóm cần lặp lại, hãy dùng CLI cục bộ.

### Vì sao `--include` không bao gồm file từ `node_modules`, thư mục build hoặc path bị ignore?

`--include` thu hẹp phạm vi tệp mà Repomix định đóng gói, nhưng các quy tắc bỏ qua vẫn được áp dụng. File vẫn có thể bị loại bởi `.gitignore`, `.ignore`, `.repomixignore`, các mẫu mặc định có sẵn hoặc `repomix.config.json`. Trước tiên, hãy kiểm tra quy tắc nào đã loại các tệp bạn cần. Trong trường hợp nâng cao, `--no-gitignore` hoặc `--no-default-patterns` có thể hữu ích, nhưng hãy dùng cẩn thận vì chúng có thể bao gồm các phần phụ thuộc, sản phẩm của quá trình build hoặc các tệp không cần thiết khác.

## Tài nguyên liên quan

- [Sử dụng cơ bản](/vi/guide/usage)
- [Tùy chọn dòng lệnh](/vi/guide/command-line-options)
- [Ví dụ Prompt](/vi/guide/prompt-examples)
- [Trường Hợp Sử Dụng](/vi/guide/use-cases)
- [Nén code](/vi/guide/code-compress)
- [Bảo mật](/vi/guide/security)
