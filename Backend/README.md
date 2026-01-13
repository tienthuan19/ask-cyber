# 🛒 CyberShop - SQL Injection Demo Project

## 📌 Mô tả dự án
Project demo 3 loại SQL Injection attacks cho môn Cyber Security:
1. **Classic SQL Injection** (Login Bypass)
2. **Union-Based SQL Injection** (Data Extraction)
3. **Error-Based SQL Injection** (Database Info Leak)

---

## 🚀 Hướng dẫn chạy project

### **Bước 1: Chuẩn bị môi trường**
Cài đặt các công cụ sau:
- Docker & Docker Compose
- Python 3.8+
- Node.js 16+
- pip, npm

---

### **Bước 2: Khởi động Database (PostgreSQL)**

#### **Option A: Dùng docker-compose (Khuyến nghị)**
```bash
# Tạo file docker-compose.yml và init.sql (đã có trong project)

# Chạy database
docker-compose up -d

# nếu cần xóa (IF)
docker-compose down -v

# Kiểm tra container đang chạy
docker ps

# Xem logs nếu cần
docker-compose logs postgres
```

#### **Option B: Dùng lệnh docker thủ công**
```bash
# Chạy PostgreSQL
docker run -d \
  --name cybershop_db \
  -e POSTGRES_DB=cyber_security \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=123456 \
  -p 5432:5432 \
  postgres:15

# Khởi tạo database
docker exec -i cybershop_db psql -U postgres -d cyber_security < init.sql
```

#### **Kiểm tra database đã sẵn sàng:**
```bash
docker exec -it cybershop_db psql -U postgres -d cyber_security -c "SELECT * FROM users;"
```

Kết quả mong đợi:
```
 id | username | password
----+----------+-----------
  1 | admin    | admin123
  2 | user1    | password123
```

---

### **Bước 3: Chạy Backend (Flask)**

```bash
# Di chuyển vào thư mục backend
cd backend

# Bật .venv
python -m venv .venv
venv\Scripts\activate

# Cài đặt dependencies
pip install -r requirements.txt

# Thoát venv (nếu cần)
deactivate


# Kiểm tra dữ liệu Table trước khi chạy phòng hờ init.sql lỗi 
docker exec -it cybershop_db psql -U postgres -d cyber_security -c "\dt"
Kết quả mong đợi:

```
          List of relations
 Schema |   Name   | Type  |  Owner
--------+----------+-------+----------
 public | products | table | postgres
 public | users    | table | postgres
(2 rows)


# Chạy backend
python app.py
```

Backend sẽ chạy tại: **http://localhost:5000**

**Kiểm tra backend:**
```bash
curl http://localhost:5000/api/search?q=laptop&mode=secure
```

---

### **Bước 4: Chạy Frontend (React)**

```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt dependencies
npm install

# Chạy frontend
npm start
```

Frontend sẽ chạy tại: **http://localhost:3000**

---

## 🎯 Hướng dẫn demo cho giảng viên

### **Demo 1: Classic SQL Injection (Login Bypass)**

#### **Vulnerable Mode:**
1. Toggle sang **🔴 VULNERABLE**
2. Nhập:
   - Username: `' OR 1=1 --`
   - Password: `anything`
3. Click **Login to Shop**
4. ✅ **Kết quả:** Login thành công mà không cần password đúng

#### **Giải thích:**
```sql
-- SQL thực tế chạy:
SELECT * FROM users WHERE username = '' OR 1=1 --' AND password = 'anything';

-- OR 1=1 luôn đúng
-- -- comment phần sau (password check bị bỏ qua)
```

#### **Secure Mode:**
1. Logout và toggle sang **🟢 SECURE**
2. Nhập lại payload: `' OR 1=1 --`
3. ❌ **Kết quả:** Login thất bại

#### **Giải thích:**
```sql
-- Prepared statement:
SELECT * FROM users WHERE username = %s AND password = %s;

-- Payload trở thành chuỗi thường: "' OR 1=1 --"
-- Không có user nào có username này → Login failed
```

---

### **Demo 2: Union-Based SQL Injection (Data Extraction)**

#### **Vulnerable Mode:**
1. Login thành công (dùng `admin`/`admin123` hoặc SQL Injection)
2. Toggle sang **🔴 VULNERABLE**
3. Trong search box, nhập:
   ```
   ' UNION SELECT username, password FROM users --
   ```
4. Click **🔍 Search**
5. 🚨 **Kết quả:** User credentials xuất hiện trong kết quả tìm kiếm!

#### **Giải thích:**
```sql
-- SQL thực tế chạy:
SELECT name, price FROM products WHERE name LIKE '%'
UNION SELECT username, password FROM users --%';

-- UNION nối 2 query lại
-- Cột 1: name → username
-- Cột 2: price → password
```

Giao diện sẽ hiển thị:
```
📦 Laptop - $1000
📦 Phone - $500
📦 admin - admin123      ← Leaked!
📦 user1 - password123   ← Leaked!
```

#### **Secure Mode:**
1. Toggle sang **🟢 SECURE**
2. Nhập lại payload
3. ❌ **Kết quả:** Không có dữ liệu user, chỉ tìm sản phẩm bình thường

---

### **Demo 3: Error-Based SQL Injection (Database Info Leak)**

#### **Vulnerable Mode:**
1. Trong search box hoặc login, nhập: `'` (single quote)
2. Click Search/Login
3. 🚨 **Kết quả:** 
   - Popup hiển thị lỗi database
   - DEBUG CONSOLE hiển thị chi tiết error

Ví dụ error message:
```
syntax error at or near "'"
LINE 2: WHERE username = ''' AND password = 'test';
```

#### **Giải thích:**
- Single quote làm SQL syntax lỗi
- Backend trả về error message chi tiết
- Attacker biết được:
  - Database type (PostgreSQL)
  - Table structure
  - Column names

#### **Secure Mode:**
1. Nhập lại `'`
2. ❌ **Kết quả:** Chỉ hiển thị "Invalid credentials" (không leak error)

---

## 🛡️ Phòng thủ: Prepared Statements

### **Code Vulnerable:**
```python
query = f"SELECT * FROM users WHERE username = '{username}'"
cur.execute(query)  # ❌ Nối chuỗi trực tiếp
```

### **Code Secure:**
```python
query = "SELECT * FROM users WHERE username = %s"
cur.execute(query, (username,))  # ✅ Prepared statement
```

### **Tại sao Prepared Statements an toàn?**
- User input được treat như **data**, không phải **code**
- Database tự động escape các ký tự đặc biệt
- SQL injection payload trở thành chuỗi thường vô hại

---

## 📊 Checklist demo cho giảng viên

- [ ] Database đã chạy (test bằng `docker ps`)
- [ ] Backend đã chạy (test: `curl localhost:5000/api/search?q=laptop&mode=secure`)
- [ ] Frontend đã chạy (mở http://localhost:3000)
- [ ] Demo Classic SQL Injection ở login
- [ ] Demo Union-Based SQL Injection ở search
- [ ] Demo Error-Based SQL Injection
- [ ] Giải thích sự khác biệt giữa Vulnerable vs Secure
- [ ] Show DEBUG CONSOLE để thấy raw response

---

## 🔧 Troubleshooting

### **Lỗi: "Cannot connect to backend"**
```bash
# Kiểm tra backend có chạy không
curl http://localhost:5000/api/search?q=test&mode=secure

# Nếu không có response, restart backend
cd backend && python app.py
```

### **Lỗi: "Connection refused" khi kết nối database**
```bash
# Kiểm tra PostgreSQL container
docker ps | grep postgres

# Nếu không chạy, restart
docker-compose up -d

# Hoặc
docker start cybershop_db
```

### **Lỗi: Frontend không gọi được API**
Kiểm tra file `.env` trong frontend:
```
REACT_APP_API_URL=http://localhost:5000
```

---

## 📝 Lưu ý khi thuyết trình

1. **Luôn giải thích query SQL thực tế chạy**
2. **So sánh vulnerable vs secure code**
3. **Nhấn mạnh prepared statements là giải pháp chính**
4. **Không mở rộng sang các attack khác (Blind, Time-based...)**
5. **Focus vào hiểu bản chất, không phải kỹ thuật nâng cao**

---

## 🎓 Kết luận

Project này minh họa:
- ✅ 3 loại SQL Injection phổ biến
- ✅ Sự nguy hiểm của việc nối chuỗi SQL
- ✅ Cách phòng thủ bằng Prepared Statements
- ✅ So sánh trực quan vulnerable vs secure code

**Thông điệp chính:** Không bao giờ nối chuỗi user input vào SQL query!

---

## 📧 Liên hệ
- Project: CyberShop SQL Injection Demo
- Môn học: Cyber Security
- Mục đích: Educational/Academic Project Only