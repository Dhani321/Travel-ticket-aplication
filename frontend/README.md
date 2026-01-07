# TravelBook Frontend

Frontend untuk sistem TravelBook menggunakan Next.js 14 dengan TypeScript.

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Axios
- React Hot Toast
- date-fns

## Setup

1. Install dependencies:
```bash
npm install
```

2. Setup environment variables:
Copy `.env.local` dan sesuaikan jika perlu:
```
NEXT_PUBLIC_API_URL=http://localhost
```

3. Run development server:
```bash
npm run dev
```

4. Open http://localhost:3000

## Pages

- `/` - Home (search routes & schedules)
- `/login` - Login page
- `/register` - Registration page
- `/booking/[id]` - Booking form
- `/bookings` - My bookings list

## Features

- ✅ Custom UI Design (no templates)
- ✅ Responsive layout
- ✅ JWT Authentication
- ✅ Real-time notifications
- ✅ Indonesian date/currency formatting
- ✅ Loading states
- ✅ Error handling

## Build for Production

```bash
npm run build
npm start
```
