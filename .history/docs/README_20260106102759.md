# TravelBook - Dokumentasi Diagram PlantUML

## 📋 Daftar Diagram

Folder ini berisi diagram-diagram arsitektur sistem TravelBook menggunakan PlantUML:

### 1. **architecture.puml** - Arsitektur Sistem

Diagram ini menunjukkan:

- Arsitektur microservices dengan 3 backend services
- Frontend Next.js sebagai client
- Database MySQL/MariaDB
- Flow komunikasi antar komponen
- Technology stack yang digunakan

### 2. **database-schema.puml** - Schema Database

Diagram ini menunjukkan:

- 4 tabel utama (users, routes, schedules, bookings)
- Relasi antar tabel (Foreign Keys)
- Primary Keys dan Unique Constraints
- Indexes untuk performance
- Contoh data dan penjelasan setiap tabel

### 3. **sequence-diagram.puml** - Sequence Diagram

Diagram ini menunjukkan alur proses:

- Authentication flow (login)
- Search routes process
- View schedules process
- Create booking process (dengan transaction)
- View my bookings process
- Cancel booking process (dengan seat restoration)

---

## 🔧 Cara Menggunakan PlantUML

### Online (Mudah & Cepat)

1. Buka http://www.plantuml.com/plantuml/uml/
2. Copy isi file .puml
3. Paste di editor
4. Klik "Submit" untuk generate diagram
5. Download hasil diagram (PNG/SVG)

### VS Code Extension

1. Install extension "PlantUML" di VS Code
2. Install Java (requirement untuk PlantUML)
3. Install Graphviz (optional, untuk rendering)
4. Buka file .puml
5. Press `Alt+D` untuk preview diagram
6. Export ke PNG/SVG sesuai kebutuhan

### Command Line

```bash
# Install PlantUML
npm install -g node-plantuml

# Generate diagram
puml generate architecture.puml -o output.png
puml generate database-schema.puml -o database.png
puml generate sequence-diagram.puml -o sequence.png
```

---

## 📸 Export Diagram

### Untuk Laporan/Presentasi:

1. Export sebagai **PNG** (untuk Word/PowerPoint)
2. Export sebagai **SVG** (untuk kualitas terbaik)
3. Export sebagai **PDF** (untuk dokumentasi)

### Setting Kualitas:

- Untuk presentasi: 300 DPI minimum
- Untuk laporan: 150-300 DPI
- Untuk web: 72-96 DPI

---

## 📚 Penjelasan Singkat

### Architecture Diagram

Menggambarkan 3-tier architecture:

- **Frontend Layer**: Next.js dengan TypeScript
- **Backend Layer**: 3 microservices (User, Route, Booking)
- **Database Layer**: MySQL dengan 4 tabel

### Database Schema

Menunjukkan struktur data:

- **users**: Data pengguna dan admin
- **routes**: Data rute perjalanan
- **schedules**: Jadwal keberangkatan
- **bookings**: Data pemesanan tiket

### Sequence Diagram

Menggambarkan alur bisnis proses lengkap dari login hingga booking.

---

## 🎯 Kegunaan untuk Tugas

Diagram-diagram ini dapat digunakan untuk:

- ✅ Dokumentasi tugas besar
- ✅ Presentasi project
- ✅ Laporan akhir
- ✅ Portfolio
- ✅ Pemahaman sistem secara visual

---

## 📝 Catatan

- Semua diagram menggunakan PlantUML syntax standar
- Diagram dapat dimodifikasi sesuai kebutuhan
- Warna dan styling sudah disesuaikan untuk keterbacaan
- Semua teks dalam Bahasa Indonesia untuk kemudahan pemahaman

---

**Author**: TravelBook Development Team  
**Last Updated**: December 17, 2025
