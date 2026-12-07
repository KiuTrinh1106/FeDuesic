# BCTN FE

Frontend quản lý đối tác, thỏa thuận hợp tác, công văn đi và dự án quốc tế của Phòng KH&HTQT.

## Bắt đầu

```bash
npm install
npm start
```

Frontend gọi API tại `http://localhost:8080/api/v1` theo mặc định. Đặt `REACT_APP_API_BASE_URL` trong `.env` để đổi origin backend; giá trị không bao gồm `/api/v1`.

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

## Đoàn khách đến (mock FE)

Danh sách tổng ở `/delegations` và tab trong hồ sơ đối tác dùng chung mock tại `features/partners/delegationsApi.js`, lưu trong localStorage với key `due-htqt:mock-delegations`. Dữ liệu seed liên kết các đối tác hiện có; xóa mềm chỉ ẩn bản ghi khỏi danh sách mock.

Mock hiện đáp ứng tìm kiếm đoàn/đối tác/quốc gia, lọc trạng thái/năm, xem chi tiết và thêm/sửa/xóa mềm. Tệp đính kèm hiện chỉ lưu tên giả lập, không tải nội dung tệp; dữ liệu cũng chỉ nằm trên trình duyệt, chưa có đồng bộ đa người dùng, phân quyền bản ghi hay xác nhận quyền thao tác từ server. Khi tích hợp cần xác nhận API CRUD, hợp đồng mã trạng thái, quy tắc xóa mềm, lưu tệp và các quan hệ thành viên với backend.

Tài liệu/sơ đồ CSDL BCTN V30 không có trong workspace hiện tại (chỉ có sơ đồ luồng màn hình), do đó cấu trúc mock và endpoint chưa thể được đối chiếu/xác nhận theo ERD V30.
