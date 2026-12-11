# Đại Chiến Noel

Game sân tuyết của ZEVA. Giao diện PC dùng bố cục không banner từ bộ ảnh 1368 × 838. Các màn chơi có bố cục màn hình hẹp, hỗ trợ bàn phím và tắt chuyển động trang trí theo cài đặt giảm chuyển động của trình duyệt.

## Chơi thử từ GitHub Pages

Mở [Đại Chiến Noel](https://bungbutq.github.io/zeva-education-app/Game/dai_chien_noel/). Bản chơi thử có sẵn một sân, vật phẩm và một số người chơi mẫu. Thay đổi được lưu trong trình duyệt đang dùng. Nút **Thử vai quản trị** mô phỏng quyền đăng tin từ kho vô hạn và ban hoặc gỡ phước lành. Đây là dữ liệu mẫu ở máy người chơi, không ảnh hưởng tài khoản ZEVA.

Có thể xem đủ 14 ảnh gốc tại [assets/mockups](assets/mockups/) hoặc bấm nút **?** trong game. Ảnh nền sân và 9 hình công trình, vật nuôi nằm riêng trong `assets/`. Giao diện chơi dùng HTML, CSS và các nút tương tác, với ảnh làm tư liệu và minh họa.

## Máy chủ cho nhiều người chơi

GitHub Pages phục vụ bản tĩnh. Khi muốn nhiều tài khoản dùng chung sân và chợ, chạy `server.mjs` bằng Node.js 24. Máy chủ có xác thực game riêng, phiên HTTP và cơ sở dữ liệu SQLite. Phần này chưa nối với đăng nhập hoặc dữ liệu lớp của ZEVA. Dữ liệu mẫu được dùng cho từ vựng khi chưa cung cấp bộ câu hỏi riêng.

1. Tạo tệp tài khoản bên ngoài thư mục công khai. Mỗi bản ghi có các trường `id`, `name`, `role` và `passwordHash`. `role` là `student` hoặc `admin`. Dùng `node server.mjs --hash-password` với mật khẩu 12–128 ký tự truyền qua stdin để lấy giá trị `passwordHash`. Không lưu mật khẩu gốc hoặc tệp tài khoản vào Git.
2. Đặt `NOEL_ACCOUNTS_FILE` trỏ vào tệp đó. Tùy chọn `NOEL_DB` trỏ vào cơ sở dữ liệu, mặc định là `./noel-data/world.sqlite`. Tùy chọn `NOEL_WORDS_FILE` trỏ vào mảng JSON dạng `[["cà rốt","carrot"],["quà tặng","gift","present"]]`.
3. Chạy `node server.mjs` rồi mở `http://127.0.0.1:8788/`. Nếu đưa lên máy chủ, dùng tên miền HTTPS qua proxy, thiết lập `NOEL_ORIGIN` đúng địa chỉ công khai và giữ tệp tài khoản lẫn cơ sở dữ liệu bên ngoài vùng tệp tĩnh. Không công khai máy chủ demo hoặc dùng chung mật khẩu giữa các tài khoản.

## Luật trên bản này

- Rừng Santa hiện nghĩa tiếng Việt. Trả lời sai phải chờ đủ 30 giây rồi nhận câu khác. Trả lời đúng có một lượt tìm đồ theo tỉ lệ 30% tuyết, 20% gỗ, 10% cành cây, 2% cho mỗi loại Hiếm, 1% nhận hai đồ Hiếm cùng loại và 25% tay trắng.
- Nhà tốn 50 tuyết và 2 gỗ. Người tuyết được dựng theo 13 phần riêng, gồm thân, đầu, hai tay, ba cúc, khăn, mũi, hai mắt, miệng và mũ. Bản làm dở được lưu, nguyên liệu được trừ khi gắn và có thể thu về bằng nút tháo.
- Độ bền tối đa tính theo nhà 100, mỗi người tuyết 100, mỗi cây thông 50 và hàng rào 200. Mỗi cây có một chỗ gắn Sao May Mắn. Chim cánh cụt sửa 10 độ bền mỗi giờ cho mỗi con đang nuôi.
- Một chó đang sẵn sàng chặn một lượt phá. Chặn gây khóa tấn công chung trong 1 giờ với Chihuahua/Corgi và 6 giờ với Pitbull. Hồi chiêu 1 giờ với mục tiêu vừa bị chặn bắt đầu sau thời gian sợ chó. Quản trị viên có thể bảo hộ một học sinh bằng phước lành cho đến khi gỡ.
- Người đến cướp sau khi độ bền về 0 lấy được tối đa một món Hiếm mỗi đợt sân bị phá. Kho đang giữ cho tin rao không tham gia cướp. Cướp không lấy được Sao May Mắn.
- Shop Noel bán các món Hiếm đã chọn với giá 50 tất, hộp Hiếm 25 tất và hộp Quý 100 tất. Hộp Hiếm cho một trong bảy nguyên liệu. Hộp Quý cho một trong tám phần thưởng, gồm cả 50 tất. Các phần thưởng trong từng hộp đồng xác suất. Sao May Mắn xuất hiện từ hộp Quý và có thể giao dịch lại qua chợ.
- Chợ Noel dùng chung cho học sinh và quản trị viên. Giá là tổng giá của cả tin bằng tất. Hủy tin trả lại đồ đang giữ cho học sinh. Quản trị viên đăng tin trên chợ từ kho vô hạn.

### Mặc định để bản chơi chạy được

- Một hàng rào quanh sân tốn 4 gỗ. Cây kẹo cộng 50 tấn công khi đặt trong sân. Hai giá trị này có thể chỉnh nếu đổi luật.
- Điểm sự kiện được cộng khi hoàn thành hoặc đặt vật phẩm. Mức mặc định trong `POINTS` của `engine.mjs`: nhà 100, người tuyết 40, hàng rào 50, cây thông 25, Sao May Mắn 30, cây kẹo 15, vật nuôi 20. Tất và điểm sự kiện là hai số dư riêng.
- Nếu nhiều chó cùng sẵn sàng, con gây thời gian sợ chó dài nhất chặn trước. Trên sân có số vị trí minh họa hữu hạn để dễ nhìn. Hệ thống vẫn lưu và tính đầy đủ số công trình và vật nuôi đã đặt.

## Kiểm tra

- `node --test game.test.mjs` kiểm tra luật chơi, đi chợ, đăng nhập, phân quyền và dữ liệu SQLite sau khởi động lại.
- `python browser_test.py` kiểm tra màn PC, mobile, bản dựng người tuyết giữ qua tải lại, chuyển động thú nuôi, hộp quà, chợ và tấn công. Cần Playwright và Chromium. Đặt `NOEL_CHROMIUM` nếu dùng Chrome đã có trên máy.
