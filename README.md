# TravelBook - Sistem Booking Tiket Travel

## 📋 Deskripsi Project

**TravelBook** adalah sistem pemesanan tiket travel online yang dibangun dengan arsitektur microservices. Platform ini memungkinkan pengguna untuk mencari, memesan, dan mengelola tiket perjalanan antar kota dengan mudah.

## 🎯 Studi Kasus

**Sistem Booking Tiket Travel Online**

### Ide Aplikasi
Platform booking tiket travel yang menyediakan:
- Pencarian rute perjalanan antar kota
- Pemesanan tiket travel secara online
- Manajemen booking untuk user
- Manajemen rute, jadwal, dan booking untuk admin

### Bisnis Proses
1. **User Registration/Login** - User mendaftar atau login ke sistem
2. **Route Search** - User mencari rute travel yang tersedia berdasarkan kota asal dan tujuan
3. **Schedule Selection** - User memilih jadwal keberangkatan yang sesuai
4. **Booking** - User melakukan booking dengan mengisi data penumpang
5. **Payment** - User melakukan pembayaran (simulasi)
6. **Ticket Generation** - Sistem generate kode booking untuk tiket
7. **Booking Management** - User dapat melihat dan membatalkan booking
8. **Admin Management** - Admin mengelola rute, jadwal, dan monitoring booking

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
│                      Port: 3000                              │
│  - User Interface                                            │
│  - Custom UI Design dengan Tailwind CSS                     │
│  - Authentication State Management                           │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐│
│  │  User Service   │  │  Route Service  │  │   Booking   ││
│  │   Port: 3001    │  │   Port: 3002    │  │   Service   ││
│  │                 │  │                 │  │  Port: 3003 ││
│  │ - Registration  │  │ - Routes CRUD   │  │ - Create    ││
│  │ - Login         │  │ - Schedules     │  │ - Read      ││
│  │ - JWT Auth      │  │   Management    │  │ - Update    ││
│  │ - User Profile  │  │ - Search Route  │  │ - Cancel    ││
│  └────────┬────────┘  └────────┬────────┘  └──────┬──────┘│
│           │                    │                    │        │
└───────────┼────────────────────┼────────────────────┼────────┘
            │                    │                    │
            └────────────────────┼────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │   MySQL Database        │
                    │   - users               │
                    │   - routes              │
                    │   - schedules           │
                    │   - bookings            │
                    └─────────────────────────┘
```

## 📦 Teknologi yang Digunakan

### Backend
- **Node.js** dengan **Express.js**
- **MySQL/MariaDB** untuk database
- **JWT (JSON Web Token)** untuk authentication
- **bcryptjs** untuk password hashing
- **express-validator** untuk validasi input
- **cors** untuk Cross-Origin Resource Sharing

### Frontend
- **Next.js 14** (React Framework)
- **TypeScript** untuk type safety
- **Tailwind CSS** untuk styling (custom design)
- **Axios** untuk HTTP requests
- **react-hot-toast** untuk notifications
- **date-fns** untuk date formatting

## 🚀 Cara Menjalankan Aplikasi

### Prasyarat
- Node.js (v18 atau lebih baru)
- MySQL atau MariaDB
- Git

### 1. Setup Database

```sql
-- Jalankan file schema.sql di MySQL
mysql -u root -p < backend/database/schema.sql
```

Atau import manual melalui phpMyAdmin/MySQL Workbench:
- File: `backend/database/schema.sql`

### 2. Setup Backend Services

#### User Service (Port 3001)
```bash
cd backend/user-service
npm install
npm run dev
```

#### Route Service (Port 3002)
```bash
cd backend/route-service
npm install
npm run dev
```

#### Booking Service (Port 3003)
```bash
cd backend/booking-service
npm install
npm run dev
```

### 3. Setup Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```

### 4. Akses Aplikasi
- Frontend: http://localhost:3000
- User Service: http://localhost:3001
- Route Service: http://localhost:3002
- Booking Service: http://localhost:3003

## 👤 Akun Default

**Admin:**
- Email: admin@travelbook.com
- Password: admin123

**User:** Daftar melalui halaman register

## 📚 API Documentation

### User Service (Port 3001)

#### 1. Register User
- **Endpoint:** `POST /api/users/register`
- **Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "081234567890"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "081234567890"
  }
}
```

#### 2. Login User
- **Endpoint:** `POST /api/users/login`
- **Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "081234567890",
      "role": "user"
    }
  }
}
```

#### 3. Get User Profile
- **Endpoint:** `GET /api/users/profile`
- **Headers:** `Authorization: Bearer {token}`
- **Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "081234567890",
    "role": "user"
  }
}
```

#### 4. Update User Profile
- **Endpoint:** `PUT /api/users/profile`
- **Headers:** `Authorization: Bearer {token}`
- **Body:**
```json
{
  "name": "John Updated",
  "phone": "081987654321"
}
```

#### 5. Delete User Account
- **Endpoint:** `DELETE /api/users/account`
- **Headers:** `Authorization: Bearer {token}`

### Route Service (Port 3002)

#### 1. Get All Routes
- **Endpoint:** `GET /api/routes`
- **Query Parameters:** 
  - `origin` (optional): Filter by origin city
  - `destination` (optional): Filter by destination city
- **Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "origin": "Jakarta",
      "destination": "Bandung",
      "price": 150000,
      "duration": "3 jam",
      "description": "Rute Jakarta - Bandung via Tol Cipularang"
    }
  ]
}
```

#### 2. Get Route by ID
- **Endpoint:** `GET /api/routes/:id`
- **Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "origin": "Jakarta",
    "destination": "Bandung",
    "price": 150000,
    "duration": "3 jam",
    "description": "Rute Jakarta - Bandung via Tol Cipularang"
  }
}
```

#### 3. Create Route (Admin Only)
- **Endpoint:** `POST /api/routes`
- **Headers:** `Authorization: Bearer {admin_token}`
- **Body:**
```json
{
  "origin": "Jakarta",
  "destination": "Yogyakarta",
  "price": 250000,
  "duration": "8 jam",
  "description": "Rute Jakarta - Yogyakarta"
}
```

#### 4. Update Route (Admin Only)
- **Endpoint:** `PUT /api/routes/:id`
- **Headers:** `Authorization: Bearer {admin_token}`
- **Body:**
```json
{
  "price": 260000,
  "description": "Rute Jakarta - Yogyakarta via Tol"
}
```

#### 5. Delete Route (Admin Only)
- **Endpoint:** `DELETE /api/routes/:id`
- **Headers:** `Authorization: Bearer {admin_token}`

#### 6. Get All Schedules
- **Endpoint:** `GET /api/schedules`
- **Query Parameters:**
  - `route_id` (optional): Filter by route ID
  - `date` (optional): Filter by date (YYYY-MM-DD)
- **Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "route_id": 1,
      "departure_time": "2025-12-18T06:00:00.000Z",
      "total_seats": 30,
      "available_seats": 28,
      "origin": "Jakarta",
      "destination": "Bandung",
      "price": 150000,
      "duration": "3 jam"
    }
  ]
}
```

#### 7. Get Schedule by ID
- **Endpoint:** `GET /api/schedules/:id`

#### 8. Create Schedule (Admin Only)
- **Endpoint:** `POST /api/schedules`
- **Headers:** `Authorization: Bearer {admin_token}`
- **Body:**
```json
{
  "route_id": 1,
  "departure_time": "2025-12-20 08:00:00",
  "total_seats": 30
}
```

#### 9. Update Schedule (Admin Only)
- **Endpoint:** `PUT /api/schedules/:id`
- **Headers:** `Authorization: Bearer {admin_token}`

#### 10. Delete Schedule (Admin Only)
- **Endpoint:** `DELETE /api/schedules/:id`
- **Headers:** `Authorization: Bearer {admin_token}`

### Booking Service (Port 3003)

#### 1. Get My Bookings
- **Endpoint:** `GET /api/bookings/my-bookings`
- **Headers:** `Authorization: Bearer {token}`
- **Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "booking_code": "TB17345678901234",
      "passenger_name": "John Doe",
      "passenger_phone": "081234567890",
      "seats": 2,
      "total_price": 300000,
      "status": "pending",
      "departure_time": "2025-12-18T06:00:00.000Z",
      "origin": "Jakarta",
      "destination": "Bandung",
      "price": 150000,
      "duration": "3 jam",
      "created_at": "2025-12-17T10:00:00.000Z"
    }
  ]
}
```

#### 2. Get All Bookings (Admin Only)
- **Endpoint:** `GET /api/bookings`
- **Headers:** `Authorization: Bearer {admin_token}`
- **Query Parameters:**
  - `status` (optional): Filter by status (pending/confirmed/cancelled)
  - `schedule_id` (optional): Filter by schedule ID

#### 3. Get Booking by ID
- **Endpoint:** `GET /api/bookings/:id`
- **Headers:** `Authorization: Bearer {token}`

#### 4. Create Booking
- **Endpoint:** `POST /api/bookings`
- **Headers:** `Authorization: Bearer {token}`
- **Body:**
```json
{
  "schedule_id": 1,
  "passenger_name": "John Doe",
  "passenger_phone": "081234567890",
  "seats": 2
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "booking_code": "TB17345678901234",
    "passenger_name": "John Doe",
    "seats": 2,
    "total_price": 300000,
    "status": "pending"
  }
}
```

#### 5. Update Booking Status
- **Endpoint:** `PUT /api/bookings/:id`
- **Headers:** `Authorization: Bearer {token}`
- **Body:**
```json
{
  "status": "cancelled"
}
```

#### 6. Delete Booking (Admin Only)
- **Endpoint:** `DELETE /api/bookings/:id`
- **Headers:** `Authorization: Bearer {admin_token}`

## 🎨 Fitur Frontend

### Pages
1. **Home** (`/`) - Halaman utama dengan pencarian rute dan jadwal
2. **Login** (`/login`) - Halaman login user
3. **Register** (`/register`) - Halaman registrasi user baru
4. **Booking Form** (`/booking/[id]`) - Form pemesanan tiket
5. **My Bookings** (`/bookings`) - Daftar booking user

### Fitur UI
- ✅ Responsive design untuk semua ukuran layar
- ✅ Custom design dengan Tailwind CSS (tidak menggunakan template)
- ✅ Gradient backgrounds yang menarik
- ✅ Toast notifications untuk feedback user
- ✅ Loading states untuk better UX
- ✅ Modal untuk menampilkan jadwal
- ✅ Status badges dengan warna berbeda
- ✅ Format tanggal dan mata uang Indonesia

## 🔒 Keamanan

1. **JWT Authentication** - Token-based authentication untuk semua protected routes
2. **Password Hashing** - Password di-hash menggunakan bcryptjs
3. **Role-Based Access Control** - Admin dan user memiliki akses berbeda
4. **Input Validation** - Validasi input menggunakan express-validator
5. **CORS** - Konfigurasi CORS untuk keamanan API

## 📊 Database Schema

### Table: users
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- password (VARCHAR)
- phone (VARCHAR)
- role (ENUM: 'user', 'admin')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### Table: routes
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- origin (VARCHAR)
- destination (VARCHAR)
- price (DECIMAL)
- duration (VARCHAR)
- description (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### Table: schedules
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- route_id (INT, FOREIGN KEY)
- departure_time (DATETIME)
- total_seats (INT)
- available_seats (INT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### Table: bookings
- id (INT, PRIMARY KEY, AUTO_INCREMENT)
- user_id (INT, FOREIGN KEY)
- schedule_id (INT, FOREIGN KEY)
- booking_code (VARCHAR, UNIQUE)
- passenger_name (VARCHAR)
- passenger_phone (VARCHAR)
- seats (INT)
- total_price (DECIMAL)
- status (ENUM: 'pending', 'confirmed', 'cancelled')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

## ✅ Checklist Ketentuan Tugas

### Backend
- ✅ **3 Services:** User Service, Route Service, Booking Service
- ✅ **4 Methods:** GET, POST, PUT, DELETE (semua services)
- ✅ **JWT Authentication:** Implementasi lengkap di semua services
- ✅ **MySQL Database:** Database schema lengkap dengan relasi

### Frontend
- ✅ **Custom UI Design:** Tidak menggunakan template
- ✅ **Tailwind CSS:** Styling custom dengan gradient dan animasi
- ✅ **Integration:** Semua fitur backend terintegrasi
- ✅ **Responsive:** Mobile-friendly design

## 🎓 Pengembangan Lebih Lanjut

Beberapa fitur yang bisa ditambahkan:
1. Payment gateway integration
2. Email notification untuk booking confirmation
3. QR Code untuk tiket
4. Rating dan review untuk travel
5. Admin dashboard untuk monitoring
6. Export laporan booking
7. Real-time notification menggunakan WebSocket
8. Multi-language support

## 📝 Catatan

- Pastikan semua services berjalan sebelum menggunakan aplikasi
- Database harus sudah ter-setup dengan benar
- Default admin account untuk testing sudah tersedia
- JWT secret key sebaiknya diganti untuk production

## 👨‍💻 Developer

Project ini dibuat sebagai tugas Project Based Learning untuk sistem booking tiket travel dengan arsitektur microservices.

---

**TravelBook** - Perjalanan Nyaman Dimulai dari Sini! 🚌✨
