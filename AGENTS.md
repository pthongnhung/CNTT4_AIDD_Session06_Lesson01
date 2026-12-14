# Quy ước dự án Đặt phòng họp

Tham chiếu bố cục và phong cách trực quan tại `docs/design/rooms.png` và `docs/design/my-bookings.png` (chỉ tham khảo giao diện, không chép dữ liệu mẫu từ ảnh).

## 12 quyết định bắt buộc (kiểm được trên web)

1. **Màu chủ đạo `#b3121b`**: Tên ứng dụng trên thanh điều hướng (`Đặt phòng họp`), mục điều hướng đang chọn (chữ và gạch chân) và các nút chính (`Đặt phòng`, `Đặt phòng này`) dùng màu đỏ `#b3121b`. Nút phụ `Hủy lịch` dùng chữ và viền `#b3121b` trên nền trắng.
2. **Thanh điều hướng 3 mục và giữ màn cũ**: Thanh điều hướng trên cùng gồm đúng 3 mục: `Đặt phòng`, `Phòng họp`, `Lịch của tôi`. Màn `Đặt phòng` (form đặt phòng có sẵn) vẫn hoạt động bình thường.
3. **Định dạng ngày**: Mọi ngày hiển thị cho người dùng viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`). API và SQLite vẫn giữ dạng ISO `YYYY-MM-DD` (`2026-12-14`).
4. **Danh sách dạng thẻ, không dùng bảng**: Cả màn `Phòng họp` và `Lịch của tôi` đều trình bày danh sách bằng thẻ (lưới thẻ co giãn trên mobile, không dùng `<table>`).
5. **Màn "Phòng họp"**: Có bộ chọn ngày hiển thị dạng `Ngày: DD/MM/YYYY` (mặc định `14/12/2026`). Mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: X người`, các khung giờ `HH:MM–HH:MM đã đặt` trong ngày đã chọn (chỉ tính lịch chưa hủy) hoặc `Còn trống cả ngày`, và nút `Đặt phòng này` chuyển sang màn `Đặt phòng` với phòng và ngày tương ứng được chọn sẵn.
6. **Màn "Lịch của tôi"**: Chỉ hiển thị lịch của `Nam` (gồm cả lịch đã đặt và đã hủy). Mỗi thẻ hiển thị tiêu đề cuộc họp, tên phòng, `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` nền xanh nhạt hoặc `Đã hủy` nền xám nhạt), và chỉ hiện nút `Hủy lịch` khi trạng thái là `Đã đặt`.
7. **Hủy lịch đổi trạng thái, không xóa dòng**: Hủy lịch phải cập nhật trạng thái bản ghi trong SQLite thành đã hủy (không `DELETE` dòng). Sau khi tải lại trang, lịch đã hủy vẫn hiển thị ở `Lịch của tôi` với nhãn `Đã hủy`, không còn nút `Hủy lịch`, và khung giờ đó được giải phóng (không báo trùng giờ khi đặt lại, không hiện đã đặt ở `Phòng họp`).
8. **Hỏi xác nhận trước khi hủy**: Bấm `Hủy lịch` phải hiện bước xác nhận bằng tiếng Việt trước khi hủy; nếu chọn hủy thao tác (từ chối), lịch giữ nguyên trạng thái `Đã đặt`.
9. **Toàn bộ thông báo và nhãn bằng tiếng Việt**: Mọi tiêu đề, nhãn, nút bấm, trạng thái, hộp thoại xác nhận và thông báo thành công/lỗi cho người dùng phải bằng tiếng Việt.
10. **Không thêm, sửa, xóa phòng họp**: Phòng họp do hành chính quản lý; không tạo nút, màn hình hay API thêm, sửa, xóa phòng.
11. **Một người dùng cố định `Nam`, chưa làm đăng nhập**: Không tạo màn đăng nhập, đăng xuất hay chuyển đổi người dùng; mọi thao tác xem/đặt/hủy lịch mặc định dùng người dùng `Nam`.
12. **Không chép dữ liệu giả từ mockup**: Luôn lấy dữ liệu thật từ SQLite qua API; không hardcode hoặc chèn thêm dữ liệu chỉ xuất hiện trong ảnh mockup (ví dụ `"Ôn tập sprint"` ở `docs/design/my-bookings.png`) vào mã nguồn hay `server/db.js`.
