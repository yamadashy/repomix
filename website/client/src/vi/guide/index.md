---
title: Bắt đầu với Repomix
description: Đóng gói codebase thành một tệp bằng Repomix, đính kèm vào ChatGPT, Claude hoặc Gemini và đặt câu hỏi đầu tiên. Có hướng dẫn khi tệp quá lớn.
---

# Bắt đầu với Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix là một công cụ đóng gói toàn bộ kho lưu trữ của bạn thành một tệp duy nhất, thân thiện với AI. Nó được thiết kế để giúp bạn cung cấp codebase cho các Mô hình Ngôn ngữ Lớn (LLMs) như ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama, và nhiều mô hình khác.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Bắt đầu nhanh

Chạy lệnh này trong thư mục dự án của bạn:

```bash
npx repomix@latest
```

Vậy là xong! Bạn sẽ tìm thấy một tệp `repomix-output.xml` chứa toàn bộ kho lưu trữ của bạn ở định dạng thân thiện với AI.

## Đưa codebase của bạn cho ChatGPT, Claude hoặc Gemini {#give-your-codebase-to-an-ai}

Các bước giống nhau với mọi ứng dụng chat AI có nhận tệp.

1. **Đóng gói mã nguồn.** Chạy `npx repomix@latest` trong dự án của bạn. Với kho lưu trữ trên GitHub, bạn cũng có thể [dùng repomix.com hoặc URL của kho](/vi/guide/remote-repository-processing).
2. **Đính kèm tệp.** Mở một cuộc trò chuyện mới và đính kèm tệp bạn đã tải xuống từ repomix.com, hoặc `repomix-output.xml`. Đừng dán nội dung, vì toàn bộ codebase thường quá dài so với ô tin nhắn.
3. **Nói điều bạn muốn.** Nêu nhiệm vụ và yêu cầu đường dẫn tệp để bạn có thể kiểm tra câu trả lời:

   ```text
   Tệp đính kèm chứa toàn bộ kho lưu trữ của tôi, được đóng gói thành một tệp.
   Tôi muốn thêm chức năng đặt lại mật khẩu qua email.
   Cần thay đổi những tệp nào, và vì sao? Hãy cho biết đường dẫn tệp.
   Chưa viết mã.
   ```

Nếu công cụ không nhận tệp `.xml`, hãy dùng `--style plain -o repomix-output.txt` để tạo tệp `.txt` hoặc `--style markdown -o repomix-output.md` để tạo tệp `.md`.

**Với vài tệp nhỏ**, bạn có thể dán nội dung thay vì đính kèm. `--copy` cũng đưa kết quả vào bộ nhớ tạm:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Nếu tệp quá lớn**, hãy dùng `--include` để chỉ đóng gói những thư mục liên quan đến câu hỏi của bạn. Mục [File tạo ra quá lớn](/vi/guide/faq#file-tao-ra-qua-lon-nen-lam-gi) liệt kê các lựa chọn khác.

Loại tệp và giới hạn kích thước tùy thuộc vào công cụ và gói dịch vụ của bạn. Xem trợ giúp chính thức của [ChatGPT](https://help.openai.com/vi-vn/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/en/articles/8241126-upload-files-to-claude) và [Gemini](https://support.google.com/gemini/answer/14903178?hl=vi).

Khi đính kèm tệp, nội dung của tệp được gửi đến dịch vụ đó. Lệnh `repomix` loại ra những tệp mà nó phát hiện có các loại bí mật đã biết, nhưng không thể phát hiện tất cả, vì vậy hãy kiểm tra tệp trước khi chia sẻ mã riêng tư. Xem [Bảo mật](/vi/guide/security).

AI sẽ phân tích toàn bộ codebase của bạn và cung cấp những hiểu biết toàn diện:

![Repomix File Usage 1](/images/docs/repomix-file-usage-1.png)

Khi thảo luận về các thay đổi cụ thể, AI có thể giúp tạo mã. Với các tính năng như Artifacts của Claude, bạn thậm chí có thể nhận được nhiều tệp phụ thuộc lẫn nhau:

![Repomix File Usage 2](/images/docs/repomix-file-usage-2.png)

## Tại sao chọn Repomix?

Sức mạnh của Repomix nằm ở khả năng làm việc với các dịch vụ đăng ký như ChatGPT, Claude, Gemini, Grok mà không lo lắng về chi phí, đồng thời cung cấp ngữ cảnh codebase hoàn chỉnh giúp loại bỏ nhu cầu khám phá tệp—làm cho việc phân tích nhanh hơn và thường chính xác hơn.

Với toàn bộ codebase có sẵn làm ngữ cảnh, Repomix cho phép một loạt các ứng dụng bao gồm lập kế hoạch triển khai, điều tra lỗi, kiểm tra bảo mật thư viện bên thứ ba, tạo tài liệu và nhiều hơn nữa.

## Tính năng chính

- **Đầu ra được tối ưu hóa cho AI**: Định dạng codebase của bạn để AI dễ dàng xử lý
- **Đếm token**: Theo dõi việc sử dụng token cho giới hạn ngữ cảnh LLM
- **Nhận biết Git**: Tôn trọng các tệp `.gitignore` và `.git/info/exclude` của bạn
- **Tập trung vào bảo mật**: Phát hiện thông tin nhạy cảm
- **Nhiều định dạng đầu ra**: Lựa chọn giữa văn bản thuần túy, XML hoặc Markdown

## Tiếp theo là gì?

- [Hướng dẫn cài đặt](/vi/guide/installation): Các cách khác nhau để cài đặt Repomix
- [Hướng dẫn sử dụng](/vi/guide/usage): Tìm hiểu về các tính năng cơ bản và nâng cao
- [Cấu hình](/vi/guide/configuration): Tùy chỉnh Repomix cho nhu cầu của bạn
- [Tính năng bảo mật](/vi/guide/security): Tìm hiểu về kiểm tra bảo mật
- [Định dạng đầu ra](/vi/guide/output): Chọn định dạng tốt nhất cho mô hình AI của bạn
- [Máy chủ MCP](/vi/guide/mcp-server): Tích hợp Repomix trực tiếp với trợ lý AI

## Cộng đồng

Tham gia [cộng đồng Discord](https://discord.gg/wNYzTwZFku) của chúng tôi để:
- Nhận trợ giúp với Repomix
- Chia sẻ trải nghiệm của bạn
- Đề xuất tính năng mới
- Kết nối với những người dùng khác

## Hỗ trợ

Tìm thấy lỗi hoặc cần trợ giúp?
- [Mở một vấn đề trên GitHub](https://github.com/yamadashy/repomix/issues)
- Tham gia máy chủ Discord của chúng tôi
- Kiểm tra [tài liệu](https://repomix.com)
