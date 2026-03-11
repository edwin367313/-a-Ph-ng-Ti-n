# 🎨 AI Image Generator & Enhancer

Ứng dụng web đơn giản để sinh ảnh từ text và khử nhiễu ảnh.

## 🚀 Cách Chạy

### 1. Cài đặt Dependencies
```bash
pip install -r requirements.txt
```

### 2. Tạo file `.env`
```
STABILITY_API_KEY=sk_your_key
STABILITY_API_HOST=api.stability.ai
```

Lấy API key miễn phí: https://platform.stability.ai/

### 3. Chạy Backend
```bash
cd backend
python main.py
```

### 4. Chạy Frontend (Terminal khác)
```bash
cd frontend
python -m http.server 8080
```

### 5. Mở ứng dụng
http://localhost:8080

---

## 📖 Tính Năng

### Tab 1: Sinh Ảnh
- Nhập mô tả ảnh
- Chọn style và độ phân giải
- Tải xuống hoặc lưu vào lịch sử

### Tab 2: Khử Nhiễu
- Upload ảnh
- Chọn phương pháp (Denoise/Upscale/Enhance)
- So sánh gốc vs xử lý

### Tab 3: Lịch Sử
- Xem tất cả ảnh đã tạo
- Tải xuống hoặc xóa

---

## ⚙️ Yêu Cầu

- Python 3.8+
- Stability AI API Key (miễn phí)

---

## 📁 Cấu Trúc

```
DoAnCuoiMon/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend/
│   └── main.py
├── .env
├── requirements.txt
└── README.md
```

---

## 🐛 Khắc Phục Sự Cố

**"Module not found"**
→ Chạy: `pip install -r requirements.txt`

**"API Key error"**
→ Thêm `STABILITY_API_KEY` vào `.env`

**"Port đang dùng"**
→ Sử dụng port khác: `python -m http.server 8081`

---

**Made by Student - 2026**
