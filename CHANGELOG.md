# Changelog

## [1.0.0] - 2026-11-30

### Added
- Khởi tạo ứng dụng React + TypeScript + Vite + Tailwind CSS với hỗ trợ Offline PWA.
- Bộ chuẩn hóa tên tiếng Việt Title Case và tách/hiển thị biệt danh trong ngoặc.
- Bộ đọc và ánh xạ cột Excel/CSV hoàn toàn trên trình duyệt bằng SheetJS (`xlsx`).
- Công cụ tính toán kích thước trang A4 tự động (chống tràn trang khi có 23+ trẻ và dòng trống dự phòng).
- Trình xuất Word `.docx` chuẩn Times New Roman 7 cột bằng `docx` + `file-saver`, hỗ trợ Trang bìa và xuất gộp nhiều ngày liên tiếp.
- Lưu trữ bền vững đa lớp và lịch sử ngày bằng IndexedDB (Dexie.js), kèm dữ liệu mẫu lớp Kindy 5 (23 bé).
- Bộ unit test Vitest cho các module chuẩn hóa tên, ngày tháng, layout A4, parser Excel, exporter DOCX và storage.
