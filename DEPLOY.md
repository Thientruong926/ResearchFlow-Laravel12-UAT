# Hướng dẫn Deploy ResearchFlow lên Render (nhánh `deploy`)

Ứng dụng chạy bằng **Laravel 12 (PHP 8.3 + Apache trong Docker)** theo kiến trúc **không dùng database** (gửi khảo sát sang Google Forms, đọc báo cáo từ Google Sheets, không cần Node.js/NPM).

---

## 1. Tạo `APP_KEY` trước khi deploy

Chạy trên máy (PowerShell / Terminal):

```powershell
C:\xampp\php\php.exe artisan key:generate --show
```

Sao chép chuỗi `base64:...` để dán vào biến `APP_KEY` trên Render.

---

## 2. Deploy trên Render (từng bước)

### Cách A — Dùng Blueprint (`render.yaml`) — nhanh nhất
1. Vào **Render Dashboard → New → Blueprint**.
2. Chọn repo GitHub và chọn nhánh **`deploy`**.
3. Render tự đọc `render.yaml` (Docker, region `singapore`, health check `/up`) và hỏi các biến cần điền:
   - `APP_KEY`: chuỗi `base64:...` vừa tạo ở bước 1
   - `ADMIN_EMAIL`: email quản trị dùng để đăng nhập `/login`
   - `ADMIN_PASSWORD`: mật khẩu mạnh (≥ 12 ký tự)
   - `GOOGLE_FORMS_ACCESS_TOKEN`: để trống nếu Google Form đang mở công khai
4. Nhấn **Apply** để Render build và deploy.
   > `APP_URL` tự động nhận từ `RENDER_EXTERNAL_URL` của Render (`https://ten-app.onrender.com`) và tự ép HTTPS cho CSS/JS/link. Nếu gắn tên miền riêng, thêm biến `APP_URL=https://ten-mien-cua-ban`.

### Cách B — Tạo thủ công Web Service
1. **New → Web Service** → chọn repo → Branch: **`deploy`**.
2. **Language / Runtime**: `Docker` (tự dùng `Dockerfile`), **Region**: `Singapore`, **Health Check Path**: `/up`.
3. Thêm các biến môi trường:
   ```ini
   APP_NAME=ResearchFlow
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=base64:...
   APP_LOCALE=vi
   APP_FALLBACK_LOCALE=vi
   SESSION_DRIVER=file
   SESSION_LIFETIME=120
   SESSION_SECURE_COOKIE=true
   CACHE_STORE=file
   QUEUE_CONNECTION=sync
   LOG_CHANNEL=stderr
   ADMIN_EMAIL=email-cua-ban
   ADMIN_PASSWORD=mat-khau-manh-12-ky-tu-tro-len
   GOOGLE_SYNC_ENABLED=true
   RESEARCH_DEMO_MODE=true
   GOOGLE_FORMS_ACCESS_TOKEN=
   ```

> **Chế độ Mock Demo (`RESEARCH_DEMO_MODE=true`):**
> Khi bật `RESEARCH_DEMO_MODE=true` và chưa có Secret File / Persistent Disk, container tự nạp dữ liệu mẫu từ `docker/demo-settings.json` (3 phiếu mẫu: Sinh viên, Giảng viên, CBQL) và cho phép gửi thử qua trang Cảm ơn `/thank-you` mà không gửi lên Google Forms thật. Khi chuyển sang thu thập thật, đổi `RESEARCH_DEMO_MODE=false` và nạp cấu hình thật qua Secret File hoặc `/admin/settings`.

---

## 3. Giữ cấu hình `research-settings.json` trên Render Free

Render Free dùng ổ đĩa tạm (ephemeral): khi app sleep/redeploy, file trong `storage/app/` sẽ reset nếu không nạp sẵn. Nhánh `deploy` đã hỗ trợ sẵn **2 cách giữ cấu hình**:

1. **Gói Free (khuyên dùng — miễn phí):**
   - Cấu hình xong trên máy local (hoặc export file `storage/app/research-settings.json`).
   - Vào Render → Service → **Environment → Secret Files → Add Secret File**:
     - **Filename**: `research-settings.json` (Render tự gắn tại `/etc/secrets/research-settings.json`)
     - **Contents**: dán nội dung file `storage/app/research-settings.json`
   - Mỗi lần container khởi động lại, `docker/entrypoint.sh` tự động chép sang `storage/app/research-settings.json` để website luôn sẵn sàng đầy đủ trường + Google Form/Sheet.
   - *(Lưu ý: nếu chỉnh sửa cấu hình trực tiếp trên `/admin/settings` của gói Free, nhớ cập nhật lại nội dung Secret File khi muốn giữ lâu dài qua lần sleep sau.)*

2. **Gói Starter trở lên (có Persistent Disk):**
   - Gắn **Disk** của Render vào Mount Path `/var/www/html/storage/app` (1 GB là dư dùng). Khi có file trên Disk, cấu hình lưu trực tiếp từ `/admin/settings` sẽ giữ vĩnh viễn và không bị ghi đè.

---

## 4. Kiểm tra sau khi deploy xong

1. Mở `https://<ten-app>.onrender.com/up` → hiện `200 OK`.
2. Mở `https://<ten-app>.onrender.com` → giao diện khảo sát + Bé Mầm 3D hiển thị đầy đủ, không lỗi HTTPS/mixed-content.
3. Mở `https://<ten-app>.onrender.com/login` → đăng nhập bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
4. Kiểm tra trang **Kết nối** và **Cài đặt**; khi sẵn sàng thu thập thật, đổi `GOOGLE_SYNC_ENABLED=true` trong Render Environment rồi để Render redeploy.
