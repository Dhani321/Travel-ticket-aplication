# TravelBook Backend Services

Backend untuk sistem TravelBook menggunakan arsitektur microservices.

## Services

### 1. User Service (Port 3001)
Authentication dan manajemen user
- Registration
- Login (JWT)
- Profile management
- Account deletion

### 2. Route Service (Port 3002)
Manajemen rute dan jadwal travel
- CRUD routes
- CRUD schedules
- Search routes

### 3. Booking Service (Port 3003)
Manajemen pemesanan tiket
- Create booking
- View bookings
- Update booking status
- Cancel booking

## Setup

1. Install dependencies untuk setiap service:
```bash
cd user-service && npm install
cd ../route-service && npm install
cd ../booking-service && npm install
```

2. Setup database:
```bash
mysql -u root -p < database/schema.sql
```

3. Konfigurasi .env untuk setiap service (sudah ada default)

4. Jalankan semua services:
```bash
# Terminal 1
cd user-service && npm run dev

# Terminal 2
cd route-service && npm run dev

# Terminal 3
cd booking-service && npm run dev
```

## Environment Variables

Setiap service memiliki file `.env`:
- PORT: Port service
- DB_HOST: MySQL host
- DB_USER: MySQL user
- DB_PASSWORD: MySQL password
- DB_NAME: Database name
- JWT_SECRET: Secret key untuk JWT

## Database

Database: `travelbook_db`

Tables:
- users
- routes
- schedules
- bookings

Schema lengkap ada di `database/schema.sql`
