# BCTN FE

Frontend quản lý đối tác, thỏa thuận hợp tác, công văn đi và dự án quốc tế của Phòng KH&HTQT.

## Bắt đầu

```bash
npm install
npm start
```

Mặc định frontend gọi API tại `/api`. Khi chạy backend ở địa chỉ khác, tạo file `.env` từ `.env.example` và đặt `REACT_APP_API_URL`.

## Cấu trúc mã nguồn

- `context/`, `routes/`, `layouts/`: trạng thái đăng nhập, điều hướng và khung ứng dụng.
- `services/`: axios client dùng chung, gắn token và xử lý phiên hết hạn.
- `components/common/`: thành phần giao diện dùng lại.
- `features/`: API, hook, kiểm tra dữ liệu và thành phần theo từng phân hệ.
- `pages/`: các trang được khai báo trong `routes/AppRoutes.js`.
- `mocks/`: dữ liệu mẫu tách theo entity.
- `utils/`: hàm định dạng ngày, tính ngày còn lại và hằng số.

Đăng nhập mock (chỉ lưu trong state, tải lại trang sẽ đăng xuất):

- Admin: `admin` / `admin123`
- Chuyên viên: `chuyenvien` / `cv123`

Hợp đồng API hiện được gom trong `features/*/*Api.js`; cần đối chiếu đường dẫn và cấu trúc phản hồi với backend khi tích hợp. Role được biểu diễn bằng `ADMIN` và `CHUYEN_VIEN`.
