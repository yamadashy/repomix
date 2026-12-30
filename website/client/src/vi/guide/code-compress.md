---
title: "Nén mã: Giảm số token gửi cho AI"
description: "Giảm tới 70% số token của mã bạn gửi cho AI. Tính năng nén mã của Repomix giữ lại cấu trúc như import, chữ ký hàm và kiểu dữ liệu, đồng thời lược bỏ phần thân của hầu hết các hàm."
---

# Nén mã

Tính năng nén mã giảm số token bạn gửi cho AI bằng cách giữ lại cấu trúc mã và lược bỏ phần lớn mã triển khai. Hãy dùng khi mô hình cần thấy codebase được tổ chức như thế nào nhưng không cần đọc từng dòng. Tính năng này không phù hợp khi mô hình phải đọc logic, chẳng hạn để tìm lỗi hoặc viết lại một hàm.

> [!NOTE]
> Đây là tính năng thử nghiệm mà chúng tôi sẽ tích cực cải thiện dựa trên phản hồi của người dùng và việc sử dụng thực tế.

## Cách dùng cơ bản

Bật tính năng nén mã bằng cờ `--compress`:

```bash
repomix --compress
```

Bạn cũng có thể dùng với kho lưu trữ từ xa:

```bash
repomix --remote user/repo --compress
```

## Cách hoạt động

Repomix phân tích từng tệp bằng Tree-sitter, giữ lại các khai báo và lược bỏ phần lớn mã bên trong hàm.

Những phần được giữ lại:
- Các lệnh import
- Chữ ký hàm và phương thức
- Lớp, interface và kiểu, cùng các trường của chúng
- Hằng số và giá trị enum
- Dòng đầu tiên của các giá trị dài, chẳng hạn như mảng và đối tượng
- Bình luận, kể cả phần lớn bình luận bên trong hàm

Những phần bị loại bỏ:
- Thân hàm và phương thức
- Vòng lặp và điều kiện
- Phần lớn biến cục bộ
- Các dòng còn lại của những giá trị dài

`⋮----` ngăn cách các phần được trích xuất.

### Khác biệt giữa các ngôn ngữ

Các danh sách trên mô tả kết quả thường gặp. Ví dụ, một hàm viết trên một dòng có thể được giữ lại toàn bộ.

- **JavaScript và TypeScript**: hằng số ở cấp cao nhất chỉ được giữ lại nếu được export. Khai báo hàm và hàm mũi tên có tên luôn được giữ lại, dù có export hay không.
- **Python**: phần lớn lệnh gán cho biến cục bộ cũng được giữ lại, nhưng chỉ đến hết dòng đầu tiên.
- **Go và Elixir**: giá trị dài của biến cấp package và thuộc tính module thường được giữ lại đầy đủ.
- **Kotlin**: hằng số và thuộc tính được giữ lại nhưng không kèm giá trị.
- **Lua**: các hằng số cục bộ đơn giản, như số và chuỗi, bị lược bỏ.
- **CSS**: bộ chọn được giữ lại. Các khai báo nằm trên dòng riêng bị lược bỏ.

### Ví dụ

Mã TypeScript gốc:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

Sau khi nén:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## Mức tiết kiệm token

Tính năng nén có thể giảm tới 70% số token trong mã của bạn, tùy theo ngôn ngữ và phong cách viết mã. Đây là con số tham khảo, không phải giới hạn cố định, và khi đóng gói toàn bộ kho lưu trữ thì phần lớn các kho giảm ít hơn.

Chúng tôi đã đóng gói toàn bộ mười kho lưu trữ mã nguồn mở, có và không có `--compress`, và chín kho giảm được 35 đến 65%. Kho thứ mười, LocalSend, giảm 23% vì phần lớn mã Dart của kho này là các tệp dịch được tạo tự động.

Tệp kiểm thử thường giảm nhiều hơn các phần mã khác. Tệp viết bằng ngôn ngữ không được hỗ trợ thì không giảm. Để xem kết quả với dự án của bạn, hãy so sánh tổng số token khi có và không có `--compress`.

## Hỗ trợ ngôn ngữ

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix xác định ngôn ngữ dựa trên phần mở rộng của tệp.

Trong các tệp Vue, Repomix xử lý riêng từng khối `script`, `style` và `template`. Các tệp viết bằng ngôn ngữ khác được đưa vào đầu ra với đầy đủ nội dung.

## Cấu hình

Bạn có thể bật tính năng nén trong tệp cấu hình:

```json
{
  "output": {
    "compress": true
  }
}
```

[Action Repomix cho GitHub Actions](/vi/guide/github-actions) nén mã theo mặc định. Để tắt tính năng nén, hãy đặt `compress: false` và đảm bảo `output.compress` và `output.patterns` trong tệp cấu hình của bạn không bật lại tính năng này.

## Trường hợp sử dụng

Nén mã đặc biệt hữu ích khi:
- Phân tích cấu trúc và kiến trúc mã
- Giảm số lượng token để LLM xử lý
- Tạo tài liệu tổng quan
- Tìm hiểu các mẫu thường gặp trong mã và chữ ký của hàm, phương thức
- Chia sẻ thiết kế API và interface

## Tùy chọn liên quan

Bạn có thể kết hợp tính năng nén với các tùy chọn khác:
- `--remove-comments`: Xóa bình luận trong mã (xem [Xóa bình luận](/vi/guide/comment-removal))
- `--remove-empty-lines`: Xóa các dòng trống
- `--output-show-line-numbers`: Thêm số dòng vào đầu ra

## Tài nguyên liên quan

- [Xóa bình luận](/vi/guide/comment-removal) - Xóa bình luận để giảm thêm số lượng token
- [Cấu hình](/vi/guide/configuration) - Đặt `output.compress` trong tệp cấu hình của bạn
- [Tùy chọn dòng lệnh](/vi/guide/command-line-options) - Tham chiếu CLI đầy đủ
