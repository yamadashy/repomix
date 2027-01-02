---
title: Ví dụ prompt review code cho toàn bộ codebase
description: Sao chép các prompt review code dùng được cho toàn bộ codebase, gồm review tổng quát, thay đổi chưa commit, bảo mật, hiệu năng và kiến trúc, cùng các prompt cho tài liệu và kiểm thử.
---

# Ví dụ prompt review code cho toàn bộ codebase

Trang này tập hợp các prompt để review cả một kho lưu trữ bằng ứng dụng chat AI như ChatGPT, Claude hoặc Gemini, kèm một số prompt cho tài liệu, dependency và kiểm thử. Hãy đóng gói mã nguồn thành một tệp, đính kèm tệp đó vào một cuộc trò chuyện mới, rồi dán một prompt từ trang này:

```bash
npx repomix@latest
```

Lệnh này tạo ra `repomix-output.xml`, chứa cấu trúc thư mục và nội dung các tệp của bạn kèm đường dẫn. Nếu một prompt bên dưới có lệnh riêng, hãy dùng lệnh đó thay cho lệnh này. Các prompt review đều yêu cầu đường dẫn và trích dẫn mã cho từng vấn đề, nhờ đó bạn có thể đối chiếu với mã của mình. Nếu bạn chưa từng đính kèm tệp đã đóng gói, hãy xem [Đưa codebase của bạn cho ChatGPT, Claude hoặc Gemini](/vi/guide/#give-your-codebase-to-an-ai).

## Review code {#đanh-gia-ma}

### Review code tổng quát

Hãy bắt đầu từ đây nếu bạn không có mối lo cụ thể nào. Thêm `--output-show-line-numbers` để câu trả lời có thể chỉ đúng dòng:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
Tệp đính kèm chứa kho lưu trữ của tôi, được đóng gói thành một tệp. Sau phần tóm tắt ngắn là cấu trúc thư mục và nội dung từng tệp kèm đường dẫn.

Hãy review mã và tìm những vấn đề có ảnh hưởng khi sử dụng thực tế: bug, lỗi không được xử lý, trường hợp biên, race condition, và mã không khớp với kiểu dữ liệu, bình luận hoặc bài kiểm thử của chính nó.

Mở đầu bằng hai hoặc ba câu về việc dự án làm gì và được tổ chức như thế nào.
Sau đó liệt kê các vấn đề, nghiêm trọng nhất trước. Với mỗi vấn đề, hãy nêu:
- Mức độ nghiêm trọng: cao, trung bình hoặc thấp
- Đường dẫn tệp và số thứ tự dòng
- Đoạn mã liên quan, trích dẫn nguyên văn
- Lỗi xảy ra như thế nào, và đầu vào hoặc tình huống nào gây ra lỗi đó
- Thay đổi nhỏ nhất đủ để sửa

Trước khi nêu một vấn đề, hãy kiểm tra xem đoạn mã liên quan được gọi từ đâu và gọi đến những đoạn mã nào. Bỏ qua nếu một tệp khác đã xử lý trường hợp đó.
Bỏ qua định dạng, cách đặt tên và sở thích cá nhân về phong cách.
Nếu không có gì nghiêm trọng, hãy nói thẳng như vậy, đừng cố điền cho đầy danh sách.

Kết thúc bằng mục "Chưa xác định được": mọi điều phụ thuộc vào mã, cài đặt hoặc hành vi lúc chạy không có trong tệp.
```

### Review các thay đổi chưa commit

Dùng prompt này trước khi commit. Mô hình thấy các thay đổi của bạn cùng với phần còn lại của kho lưu trữ, nên cũng có thể tìm những chỗ bạn quên cập nhật:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` thêm các thay đổi chưa stage và đã stage thành hai diff riêng. Các commit bạn đã tạo không nằm trong đó, và tệp mới sẽ không xuất hiện trong diff cho đến khi bạn chạy `git add` cho tệp đó.

```text
Tệp đính kèm chứa kho lưu trữ của tôi, được đóng gói thành một tệp. Phần <git_diffs> chứa các thay đổi chưa commit của tôi: <git_diff_work_tree> là phần chưa stage, <git_diff_staged> là phần đã stage. Nội dung các tệp là mã sau khi có những thay đổi này.

Chỉ review các thay đổi này. Dùng phần còn lại của kho lưu trữ để đánh giá ảnh hưởng của chúng.

1. Mô tả trong vài câu những thay đổi này làm gì.
2. Liệt kê những vấn đề mà chúng gây ra, nghiêm trọng nhất trước. Với mỗi vấn đề, hãy nêu mức độ nghiêm trọng (cao, trung bình hoặc thấp), đường dẫn tệp, dòng đã thay đổi trích từ diff, điều gì hỏng và khi nào, cùng cách sửa.
3. Liệt kê các đoạn mã gọi đến phần vừa sửa, kiểu dữ liệu, bài kiểm thử, cài đặt và tài liệu chịu ảnh hưởng của những thay đổi này nhưng chưa được cập nhật. Nêu đường dẫn và trích dẫn dòng nay đã lỗi thời.

Nếu bạn nhận thấy vấn đề đã có từ trước, hãy đưa vào một danh sách riêng.
Nếu một thay đổi trông có vẻ đúng, đừng bịa ra vấn đề cho nó.

Kết thúc bằng mục "Chưa xác định được": mọi điều mà bạn phải chạy mã hoặc xem thứ gì đó ngoài tệp này mới trả lời được.
```

Nếu muốn review một nhánh hoặc vài tệp thay vì các thay đổi chưa commit, hãy xem [Chỉ đóng gói các thay đổi của bạn](/vi/guide/usage#chi-đong-goi-cac-thay-đoi-cua-ban).

### Review bảo mật

Hãy đóng gói mã đầy đủ, không dùng `--compress`, vì mô hình phải lần theo dữ liệu qua thân các hàm. Nếu kho lưu trữ lớn, hãy review từng khu vực một và giữ toàn bộ cây thư mục để làm ngữ cảnh:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` và `src/api` chỉ là ví dụ. Hãy thay bằng các đường dẫn trong kho lưu trữ của bạn.

```text
Tệp đính kèm chứa mã từ kho lưu trữ của tôi, được đóng gói thành một tệp. Hãy review bảo mật cho mã này.

Trước tiên, liệt kê các điểm tiếp nhận đầu vào không đáng tin cậy: HTTP request, tham số dòng lệnh, tệp tải lên, biến môi trường, thông điệp từ các dịch vụ khác. Nêu đường dẫn tệp cho từng nơi.
Sau đó lần theo đầu vào đó đến nơi nó được sử dụng, và tìm:
- injection vào SQL, lệnh shell, HTML, đường dẫn tệp hoặc URL
- kiểm tra xác thực và phân quyền bị thiếu hoặc không nhất quán
- secret trong mã, log hoặc thông báo lỗi
- deserialization không an toàn, cơ chế mật mã yếu và giá trị mặc định không an toàn

Với mỗi vấn đề, hãy nêu:
- Mức độ nghiêm trọng (cao, trung bình hoặc thấp), và kẻ tấn công cần có gì để khai thác
- Đường đi từ đầu vào đến nơi sử dụng, kèm đường dẫn tệp và mã trích dẫn ở từng bước
- Cách sửa

Tách riêng các vấn đề đã xác nhận và các nghi vấn. Nếu một phần của đường đi không có trong tệp, hãy coi đó là nghi vấn và nói rõ còn thiếu gì.
Đừng dựa vào trí nhớ để báo cáo các lỗ hổng đã biết trong dependency.

Kết thúc bằng mục "Chưa xác định được", kể cả những tệp bạn cần nhưng không có nội dung ở đây.
```

Repomix bỏ qua nội dung của những tệp mà nó [phát hiện có secret](/vi/guide/security), vì vậy kho lưu trữ của bạn vẫn có thể chứa secret ngay cả khi kết quả review không nêu vấn đề nào.

### Review hiệu năng {#toi-uu-hoa-hieu-suat}

Mô hình không thể đo được gì chỉ bằng cách đọc mã. Hãy dùng prompt này để quyết định cần profile phần nào. Kiểm thử và tài liệu hiếm khi cần đến ở đây:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
Tệp đính kèm chứa kho lưu trữ của tôi, được đóng gói thành một tệp. Hãy tìm những đoạn mã có khả năng chạy chậm hoặc tốn quá nhiều bộ nhớ khi dữ liệu tăng lên.

Tìm các công việc lặp lại trong vòng lặp, các truy vấn hoặc request được gửi từng cái một, các tệp hoặc bảng được nạp toàn bộ vào bộ nhớ, các lời gọi blocking trên hot path, và các cache không bao giờ thu nhỏ lại.

Với mỗi vấn đề, hãy nêu:
- Mức ảnh hưởng dự kiến (cao, trung bình hoặc thấp), và chi phí tăng thế nào khi đầu vào lớn dần
- Đường dẫn tệp và đoạn mã, trích dẫn nguyên văn
- Từ điểm vào, chương trình chạy đến đoạn mã đó như thế nào
- Một thay đổi, và nó làm mã phức tạp thêm ra sao
- Cần đo gì để xác nhận vấn đề trước khi thay đổi bất cứ thứ gì

Đừng đưa ra số liệu về thời gian chạy hay mức tăng tốc, vì bạn chưa chạy mã.
Bỏ qua các tối ưu vi mô.

Kết thúc bằng mục "Chưa xác định được": ví dụ kích thước dữ liệu, lưu lượng truy cập hoặc index của cơ sở dữ liệu không có trong tệp.
```

### Review kiến trúc

Ở đây cấu trúc quan trọng hơn thân hàm. [`--compress`](/vi/guide/code-compress) chủ yếu giữ lại import, chữ ký hàm và kiểu dữ liệu, và có thể giảm tới 70% số token. `--include-logs` thêm 50 commit gần nhất cùng các tệp mà mỗi commit đã thay đổi:

```bash
npx repomix@latest --compress --include-logs
```

```text
Tệp đính kèm chứa cấu trúc kho lưu trữ của tôi. Phần thân của hầu hết các hàm đã được lược bỏ. Phần <git_logs> liệt kê các commit gần đây và các tệp mà mỗi commit đã thay đổi.

1. Mô tả các mô-đun chính, trách nhiệm của từng mô-đun, và mô-đun nào phụ thuộc vào mô-đun nào. Hãy dựa trên cấu trúc thư mục và các import.
2. Tìm các vấn đề về cấu trúc: phụ thuộc vòng, mô-đun gánh nhiều trách nhiệm không liên quan, các tầng bị bỏ qua, và cùng một khái niệm được định nghĩa ở nhiều nơi.
3. Dựa vào các commit để tìm những tệp ở các mô-đun khác nhau nhưng thường thay đổi cùng nhau.

Với mỗi vấn đề, hãy nêu mức độ nghiêm trọng (cao, trung bình hoặc thấp), đường dẫn tệp, trích dẫn các import hoặc chữ ký hàm cho thấy vấn đề, và cho biết vấn đề đó khiến phần nào khó thay đổi hơn. Với những tệp thay đổi cùng nhau, hãy nêu các commit thay cho trích dẫn.
Đề xuất bước nhỏ nhất có ích cho từng vấn đề, không phải viết lại toàn bộ. Cũng hãy nêu những gì đang hoạt động tốt và nên giữ nguyên.

Đừng đánh giá logic bên trong các hàm, vì phần lớn đã được lược bỏ.
Kết thúc bằng mục "Chưa xác định được", nêu tên những tệp tôi nên gửi đầy đủ.
```

## Tạo tài liệu

### Tài liệu API

```text
Tệp đính kèm chứa kho lưu trữ của tôi, được đóng gói thành một tệp. Hãy viết tài liệu tham khảo cho API công khai của nó: HTTP endpoint, các hàm được export hoặc các lệnh CLI, tùy dự án có những gì.

Với mỗi mục, hãy nêu đường dẫn tệp nơi nó được định nghĩa, các tham số và kiểu dữ liệu, giá trị trả về, các lỗi có thể xảy ra, và một ví dụ ngắn. Lấy ví dụ từ các bài kiểm thử nếu có.

Chỉ ghi lại những gì mã thể hiện. Nếu một hành vi không rõ ràng, hãy viết "Không rõ" và trích dẫn mã thay vì đoán.
Nếu tài liệu hiện có mâu thuẫn với mã, hãy liệt kê các điểm khác biệt ở cuối.
```

### Hướng dẫn cho lập trình viên

```text
Tệp đính kèm chứa kho lưu trữ của tôi, được đóng gói thành một tệp. Hãy viết hướng dẫn cho một lập trình viên tham gia dự án từ hôm nay.

Nội dung cần có:
1. Cách thiết lập, cùng các lệnh để build, test và chạy dự án, lấy từ script, cấu hình và các tệp CI
2. Các thư mục chính dùng để làm gì
3. Các bước mã xử lý một request hoặc lệnh điển hình, kèm đường dẫn tệp ở từng bước
4. Các quy ước mà mã tuân theo, mỗi quy ước kèm một tệp ví dụ
5. Cần sửa ở đâu với ba loại thay đổi thường gặp

Nêu tệp nguồn của từng lệnh. Đừng tự nghĩ ra các bước. Những gì còn thiếu trong kho lưu trữ, hãy liệt kê thành câu hỏi cho nhóm.
```

## Phân tích và cải thiện

### Phân tích dependency

Tệp đã đóng gói không cho biết phiên bản nào là mới nhất hay cảnh báo bảo mật nào có liên quan. Với những việc đó, hãy dùng `npm outdated` và `npm audit`, hoặc công cụ tương đương cho ngôn ngữ của bạn. Điều mô hình thấy được là mã của bạn sử dụng từng dependency như thế nào:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Lệnh này phù hợp với dự án Node.js có mã nằm trong `src`. Với các dự án khác, hãy đổi các mẫu cho khớp với tệp manifest và thư mục mã nguồn của bạn.

```text
Tệp đính kèm chứa các manifest của package và mã nguồn của tôi. Hãy so sánh các dependency được khai báo với cách mã sử dụng chúng.

Liệt kê:
- các dependency được khai báo nhưng không hề được import trong những tệp bạn thấy
- các package được import nhưng không được khai báo
- các package làm cùng một việc với package khác
- các package chỉ được dùng ở một hoặc hai chỗ, nơi vài dòng mã có thể thay thế chúng

Nêu đường dẫn manifest, và trích dẫn phần khai báo hoặc các import kèm đường dẫn tệp. Một package cũng có thể được dùng bởi script, tệp cấu hình hoặc plugin, vì vậy hãy đánh dấu "không hề được import" là điều cần kiểm tra thêm. Đừng kết luận rằng có thể xóa package đó một cách an toàn.
Đừng nói một phiên bản có lỗi thời hay có lỗ hổng hay không.
```

### Các bài kiểm thử còn thiếu

Đọc mã không cho bạn biết tỷ lệ bao phủ kiểm thử. Hãy dùng công cụ đo coverage cho việc đó, còn prompt này để tìm những hành vi chưa được kiểm thử:

```text
Tệp đính kèm chứa kho lưu trữ của tôi, bao gồm cả các bài kiểm thử. Hãy tìm những hành vi quan trọng chưa được kiểm thử.

1. Ghép từng tệp kiểm thử với các tệp mã nguồn mà nó kiểm tra.
2. Liệt kê những hành vi chưa được kiểm thử, bắt đầu từ những gì gây thiệt hại lớn nhất nếu hỏng: xử lý lỗi, kiểm tra quyền, thay đổi dữ liệu và trường hợp biên. Với mỗi hành vi, hãy nêu đường dẫn tệp mã nguồn và trích dẫn nhánh rẽ hoặc hàm liên quan.
3. Chỉ ra những bài kiểm thử vẫn sẽ pass dù mã sai, chẳng hạn những bài chỉ kiểm tra mock. Trích dẫn assertion đó.
4. Viết tối đa ba bài kiểm thử còn thiếu có giá trị nhất, dùng framework và phong cách kiểm thử đã có trong kho lưu trữ.

Đừng ước lượng tỷ lệ bao phủ.
```

## Mẹo để có kết quả tốt hơn {#tuy-chinh-prompt}

- **Nói điều khiến bạn lo lắng.** Thêm một dòng như "Chúng tôi sắp mở API này cho công chúng" hoặc "Phần thanh toán được viết lại hồi tháng trước". Khi review có mục đích cụ thể, bạn sẽ dễ biết cần làm gì tiếp theo hơn là khi review mọi thứ cùng lúc.
- **Kiểm tra các trích dẫn.** Tìm dòng được trích dẫn trong mã của bạn hoặc trong diff. Nếu không có, hãy bỏ qua vấn đề đó.
- **Mỗi cuộc trò chuyện chỉ yêu cầu một loại review.** Mở cuộc trò chuyện mới cho loại tiếp theo.
- **Dùng lại prompt của bạn.** Lưu prompt vào một tệp và thêm vào đầu ra bằng `--instruction-file-path`. Xem [Hướng dẫn tùy chỉnh](/vi/guide/custom-instructions).
- **Nếu tệp quá lớn**, hãy chỉ đóng gói những thư mục bạn muốn review. Mục [File tạo ra quá lớn](/vi/guide/faq#file-tao-ra-qua-lon-nen-lam-gi) liệt kê các lựa chọn khác.

## Ghi chú cho từng mô hình

Các prompt trên trang này giống nhau với mọi mô hình. Những điểm dưới đây lấy từ tài liệu của từng nhà cung cấp:

### Claude

Anthropic khuyên đặt các tài liệu dài phía trên câu hỏi, và yêu cầu Claude trích dẫn những phần liên quan trước khi bắt đầu nhiệm vụ. Xem [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT nhận tệp `.xml`, nên bạn có thể đính kèm nguyên đầu ra mặc định. Xem [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google cũng khuyên đưa toàn bộ ngữ cảnh trước và đặt hướng dẫn hoặc câu hỏi của bạn ở cuối cùng. Xem [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Tài nguyên liên quan

- [Định dạng đầu ra](/vi/guide/output) - Chi tiết về từng định dạng đầu ra
- [Hướng dẫn tùy chỉnh](/vi/guide/custom-instructions) - Thêm ngữ cảnh và hướng dẫn vào đầu ra của bạn
- [Trường hợp sử dụng](/vi/guide/use-cases) - Ví dụ thực tế về quy trình làm việc với AI
- [Nén mã](/vi/guide/code-compress) - Giảm số lượng token cho codebase lớn
- [FAQ và khắc phục sự cố](/vi/guide/faq) - Giải đáp các câu hỏi thường gặp về thiết lập, quyền riêng tư và mức sử dụng token
