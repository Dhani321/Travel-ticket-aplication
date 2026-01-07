# Setup Guide - TravelBook Application

## 📦 Prerequisites

Before running this application, make sure you have installed:

- **Node.js** (v14 or higher)
- **MySQL** or **MariaDB**
- **Git**
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/Dhani321/Travel-ticket-aplication.git
cd Travel-ticket-aplication
```

### 2. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database and import schema
mysql -u root -p < backend/database/schema.sql

# Update admin password (optional)
mysql -u root -p < backend/update-admin.sql
```

### 3. Install Dependencies

```bash
# Backend - User Service
cd backend/user-service
npm install

# Backend - Route Service
cd ../route-service
npm install

# Backend - Booking Service
cd ../booking-service
npm install

# Frontend
cd ../../frontend
npm install
```

### 4. Environment Configuration

Create `.env.local` file in frontend directory:

```env
NEXT_PUBLIC_USER_API_URL=http://localhost:3001/api
NEXT_PUBLIC_ROUTE_API_URL=http://localhost:3002/api
NEXT_PUBLIC_BOOKING_API_URL=http://localhost:3003/api
```

### 5. Start All Services

**Option 1: Start manually (recommended for development)**

Open 4 separate terminals:

```bash
# Terminal 1 - User Service
cd backend/user-service
node server.js

# Terminal 2 - Route Service
cd backend/route-service
node server.js

# Terminal 3 - Booking Service
cd backend/booking-service
node server.js

# Terminal 4 - Frontend
cd frontend
npm run dev
```

**Option 2: Use batch file (Windows only)**

```bash
# Start all backend services
cd backend
start-all.bat

# Start frontend (in another terminal)
cd frontend
npm run dev
```

### 6. Access Application

- **Frontend**: http://localhost:3000
- **User Service API**: http://localhost:3001
- **Route Service API**: http://localhost:3002
- **Booking Service API**: http://localhost:3003

## 👥 Default Accounts

### Admin Account
- **Email**: admin@travelbook.com
- **Password**: admin123
- **Role**: Administrator
- **Access**: Full system management (routes, schedules, bookings)

### User Account
- **Email**: user@example.com
- **Password**: password123
- **Role**: Regular User
- **Access**: Booking and viewing own tickets

## 🗄️ Database Configuration

Update database credentials in each service's `config/database.js`:

```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // Your MySQL password
  database: 'travelbook_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
```

## 🔧 Troubleshooting

### Port Already in Use

If you get "EADDRINUSE" error:

```bash
# Windows - Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID_NUMBER> /F

# Or change port in server.js files
```

### Database Connection Failed

1. Check MySQL service is running
2. Verify database credentials in `config/database.js`
3. Ensure `travelbook_db` database exists

### Frontend Build Errors

```bash
# Clear Next.js cache
cd frontend
rm -rf .next
npm run dev
```

## 📝 Additional Notes

### Adding Sample Data

The schema.sql includes sample data for:
- 5 routes (Jakarta-Bandung, Jakarta-Surabaya, etc.)
- 7 schedules with different departure times
- Admin and user accounts

### JWT Secret

For production, change JWT_SECRET in all services:
```javascript
// In middleware/auth.js
const JWT_SECRET = 'your_production_secret_here';
```

### Database Migrations

If you've updated the schema, remember to:
1. Update `backend/database/schema.sql`
2. Run migration on your database
3. Restart all services

## 🎓 Development Tips

1. **Use nodemon for auto-restart**:
   ```bash
   npm install -g nodemon
   nodemon server.js
   ```

2. **Enable debug logging**:
   - Backend services have console.log for debugging
   - Frontend uses browser DevTools

3. **Test API endpoints**:
   - Use Postman or Thunder Client
   - Import API collection (if provided)

## 📞 Support

For issues or questions:
- GitHub Issues: https://github.com/Dhani321/Travel-ticket-aplication/issues
- Email: dhani@gmail.com

## 🏆 Credits

Developed by Dhani321
