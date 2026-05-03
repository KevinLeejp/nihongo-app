# 🚀 Hướng dẫn triển khai — Nihongo Nội Bộ
> Không cần biết code. Làm từng bước một.

---

## BƯỚC 1 — Tạo tài khoản Supabase (Database)

1. Vào https://supabase.com → nhấn **"Start your project"**
2. Đăng ký bằng email hoặc Google
3. Nhấn **"New Project"** → đặt tên: `nihongo-noi-bo`
4. Chọn mật khẩu database (lưu lại) → chọn vùng **Southeast Asia**
5. Chờ ~2 phút để tạo xong
6. Vào **SQL Editor** (menu trái) → copy toàn bộ nội dung file `supabase/schema.sql` → paste vào → nhấn **Run**
7. Vào **Settings > API** → copy 2 giá trị:
   - `Project URL` → đây là `SUPABASE_URL`
   - `anon public key` → đây là `SUPABASE_ANON_KEY`

---

## BƯỚC 2 — Tạo tài khoản GitHub (Lưu code)

1. Vào https://github.com → đăng ký miễn phí
2. Nhấn **"New repository"** → đặt tên: `nihongo-app` → nhấn **Create**
3. Tải GitHub Desktop: https://desktop.github.com
4. Mở GitHub Desktop → Clone repo vừa tạo về máy
5. Copy toàn bộ thư mục code vào folder vừa clone
6. Nhấn **Commit to main** → **Push origin**

---

## BƯỚC 3 — Tạo file môi trường (.env)

Tạo file `.env` trong thư mục gốc của app, nội dung:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

Thay `xxxxx` bằng giá trị lấy từ Bước 1.

---

## BƯỚC 4 — Chạy thử trên máy tính

1. Cài Node.js: https://nodejs.org (chọn bản LTS)
2. Mở Terminal / Command Prompt
3. Gõ lệnh (từng dòng):
```
cd đường-dẫn-thư-mục-app
npm install
npx expo start
```
4. Quét QR code bằng app **Expo Go** trên điện thoại → thấy app chạy!

---

## BƯỚC 5 — Deploy web (Vercel)

1. Vào https://vercel.com → đăng ký bằng GitHub
2. Nhấn **"New Project"** → chọn repo `nihongo-app`
3. Thêm Environment Variables:
   - `EXPO_PUBLIC_SUPABASE_URL` = URL của bạn
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = Key của bạn
4. Nhấn **Deploy** → có link web trong 2 phút!

---

## BƯỚC 6 — Build app Android (.apk)

1. Đăng ký Expo: https://expo.dev
2. Chạy lệnh:
```
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```
3. Chờ ~10 phút → tải file `.apk` → gửi cho nhân viên cài đặt

---

## BƯỚC 7 — Tạo tài khoản Admin

1. Mở app → đăng ký tài khoản bình thường
2. Vào Supabase Dashboard → **Table Editor** → bảng `profiles`
3. Tìm email của bạn → đổi cột `role` từ `learner` → `admin`
4. Đăng nhập lại app → thấy tab 👑 Admin xuất hiện!

---

## 📊 Theo dõi hàng ngày

| Muốn xem | Vào đâu |
|---|---|
| Ai đăng ký, điểm số | Supabase → Table Editor → profiles |
| App có lỗi không | Vercel → Dashboard → Deployments |
| Thêm bài học | App → tab Admin |
| Bảng xếp hạng | App → tab Xếp hạng |

---

## ❓ Gặp lỗi?

Copy thông báo lỗi → nhắn cho Claude → tôi sẽ sửa ngay!
