# Hỏi Ngu Song Ngữ: Anh – Trung 5.000 Từ

Ứng dụng web học song ngữ **Tiếng Anh & Tiếng Trung** cùng lúc qua **âm bồi tiếng Việt trực quan**, **mẹo nhớ nhanh não cá vàng** và **3 chế độ mini-game phản xạ** — thiết kế theo phong cách **Cổ Trang Đan Mây & Gỗ Trắc** (nền đan mây màu be, khung gỗ trắc chốt đồng 3D, thẻ giấy dó kem ngà, dấu ấn chu sa & ngọc bích, không phụ thuộc framework runtime).

- **Live Demo:** https://hoingu.pages.dev
- **Repository:** https://github.com/kendbad/hoingu

## Điểm Nổi Bật
- **5.000 thẻ song ngữ độc nhất (`#1 – #5000`)**: Chia đều 6 cấp độ **HSK 1 / A1** đến **HSK 6 / C2** thành **1.250 ải học** (4 thẻ + 1 câu hỏi thử thách cuối ải).
- **Học trực diện qua âm bồi + mẹo nhớ**: Hiển thị song song **Nghĩa Việt**, **Tiếng Anh (IPA + Âm bồi)**, **Tiếng Trung (Hán tự + Pinyin + Âm bồi)** và **Mẹo nhớ nhanh**.
- **Phát âm 1 chạm (`en-US` / `zh-CN`) + chế độ chậm `0.7×`**: Tích hợp Web Speech API tự chọn giọng đọc phù hợp và phím tắt bàn phím (`← / →`, `A`, `T`, `1–3`).
- **3 chế độ trò chơi phản xạ**:
  1. **Hỏi Ngu Vô Tận**: Trắc nghiệm song ngữ có lọc cấp độ HSK 1–6.
  2. **Luyện Tai Nghe**: Nghe phát âm chuẩn/chậm và đoán nghĩa.
  3. **Ghép Thẻ Siêu Tốc 45s**: Đua tốc độ ghép nghĩa Việt với thẻ song ngữ (`+8s` mỗi vòng).
- **Tàng Kinh Các 5.000 Thẻ**: Tìm kiếm không dấu tức thì theo `#ID`, nghĩa Việt, Anh, Hán, Pinyin hoặc âm bồi; hỗ trợ đánh dấu thẻ khó và lọc trạng thái học.

## Cấu Trúc Dự Án
```text
├── public/
│   ├── _headers                 # Cache-Control & security headers cho Cloudflare Pages
│   ├── favicon.svg              # Biểu tượng dấu ấn tối giản
│   └── manifest.webmanifest     # Cấu hình PWA
├── scripts/
│   ├── build.mjs                # Kiểm tra 5.000 thẻ & build thư mục tĩnh dist/
│   ├── dev-server.mjs           # Máy chủ tĩnh cục bộ phục vụ phát triển & QA
│   └── prepare-deploy.mjs       # Tính BLAKE3 manifest chuẩn Cloudflare Pages Direct Upload
├── src/
│   ├── index.html
│   ├── styles/
│   │   ├── tokens.css           # Bảng màu, typography và elevation tokens
│   │   ├── app.css              # Layout chung, thanh điều hướng & trang chủ
│   │   └── views.css            # Giao diện thẻ học, mini-game, Tàng Kinh Các & mobile
│   └── js/
│       ├── app.js               # Bộ điều khiển trung tâm & phím tắt
│       ├── core/                # words.js, store.js, audio.js, quiz.js
│       ├── data/                # levels.js, frames.js, words-hsk1..6.js
│       └── ui/                  # icons.js, utils.js, render-nav/home/study/games/notebook
└── tests/
    ├── words.test.mjs
    ├── quiz.test.mjs
    └── store.test.mjs
```

## Lệnh Phát Triển & Kiểm Thử
Yêu cầu Node.js >= 20:

```bash
npm install
npm test        # Chạy toàn bộ unit tests (node:test)
npm run build   # Kiểm tra tính toàn vẹn 5.000 thẻ và xuất dist/
npm run dev     # Chạy máy chủ tĩnh tại http://127.0.0.1:4173
```

## Triển Khai Cloudflare Pages
```bash
npm run build
npm run prepare:deploy
```
Thư mục xuất bản là `dist/`. Các tệp cấu hình `_headers` đi kèm cung cấp `Cache-Control: public, max-age=0, must-revalidate` cùng các HTTP security headers tiêu chuẩn.
