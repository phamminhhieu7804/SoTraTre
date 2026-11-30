# Sổ Trả Trẻ — Hệ thống Quản lý & Tự động xuất Biểu mẫu Word (Auto-Form to DOCX)

Ứng dụng web xử lý 100% trên trình duyệt (Client-Side First SPA + PWA Offline) giúp giáo viên mầm non nhập danh sách trẻ từ Excel, quản lý giờ đón/trả hằng ngày và xuất file Word `.docx` chuẩn 7 cột vừa khít 1 trang A4/ngày.

## Tính năng chính

- **FR-01 — Cấu hình đa lớp & Lưu trữ bền vững**: Lưu tên lớp, tên trường, năm học và danh sách nhiều lớp bằng IndexedDB (Dexie.js), tự động nạp lại ở các lần mở sau.
- **FR-02 — Quản lý ngày tháng 3 chế độ**: Tự nhập riêng Ngày/Tháng/Năm, bấm nhanh `Điền ngày hôm nay`, hoặc `Để trống (In sổ trắng)`.
- **FR-03 — Nhập Excel thông minh (SheetJS)**: Hỗ trợ `.xlsx`, `.xls`, `.csv`, tự động nhận diện dòng tiêu đề & cột Họ tên trẻ (cho phép ánh xạ lại cột thủ công), chuẩn hóa chữ hoa/thường tiếng Việt (Title Case) và chỉnh sửa biệt danh trong ngoặc `(Mandu)`.
- **FR-04 — Quản lý giờ đón/trả 1 chạm**: Tách riêng cột Thời gian đón trẻ và Thời gian trả trẻ, hỗ trợ nút 1 chạm điền giờ hiện tại (`16h30`) và điền nhanh `.....h......` cho ô trống.
- **FR-05 — Dòng trống dự phòng**: Tự động đánh số thứ tự nối tiếp (24, 25, 26...) cho trẻ mới nhập học.
- **FR-06 — Xuất file `.docx` chuẩn in ấn**: Phông chữ Times New Roman, viền bảng 7 cột sắc nét, tự động co giãn cỡ chữ và chiều cao dòng để 23–35+ dòng nằm gọn trên 1 trang A4/ngày, tùy chọn Trang bìa và xuất gộp nhiều ngày liên tiếp.

## Bảo mật & Offline

- Toàn bộ quá trình đọc Excel, lưu trữ và tạo file `.docx` diễn ra trực tiếp trên trình duyệt; dữ liệu trẻ em và số điện thoại phụ huynh không gửi lên máy chủ.
- Hỗ trợ Service Worker (PWA) để sử dụng ngay cả khi mất kết nối Internet sau lần tải đầu tiên.

## Phát triển & Kiểm thử

```bash
npm install
npm run dev        # Chạy môi trường phát triển
npm test           # Chạy unit test (Vitest)
npm run lint       # Kiểm tra ESLint
npm run build      # Kiểm tra TypeScript & build production
```
