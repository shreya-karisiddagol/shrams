# SHRAMS — Smart Hostel Room Allocation & Management System

A full-stack web application for managing hostel accommodation, room allocation, maintenance, and student services.

## 👩‍💻 Team

| Module          | Developer    |
|-----------------|--------------|
| Student & Warden| **Shreya**   |
| Maintenance     | **Preeti**   |
| Admin           | **Bhumika**  |
| Super Admin     | **Aneek Verma** |

---

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express.js + JWT Auth
- **Database**: PostgreSQL
- **File Uploads**: Multer

---

## 📁 Project Structure

```
shrams/
├── backend/                  # Express API (port 5000)
│   ├── src/
│   │   ├── config/           # DB connection + SQL schema
│   │   ├── controllers/      # Route logic
│   │   ├── middleware/       # Auth, upload, error handler
│   │   ├── models/           # DB query functions
│   │   ├── routes/           # API route definitions
│   │   └── utils/            # Notifications & helpers
│   ├── uploads/              # Uploaded images
│   ├── .env                  # Environment variables
│   └── server.js             # Entry point
│
└── frontend/                 # React app (port 5173)
    └── src/
        ├── components/       # Shared UI (layouts, common)
        ├── contexts/         # Auth context
        ├── hooks/            # Custom hooks
        ├── pages/
        │   ├── auth/         # Login, Register, Forgot Password
        │   ├── student/      # All student pages
        │   ├── warden/       # All warden pages
        │   ├── maintenance/  # Maintenance tasks and repair evidence
        │   ├── admin/        # Hostel and student operations
        │   └── superadmin/   # Admin accounts and system settings
        └── services/         # Axios API service layer
```

---

## ⚙️ Setup Instructions

### 1. Prerequisites
- **Node.js** v18+
- **PostgreSQL** v14+
- **npm**

### 2. Database Setup

```bash
# Create database
psql -U postgres -c "CREATE DATABASE shrams_db;"

# Create the uuid-ossp extension (run inside psql)
psql -U postgres -d shrams_db -c "CREATE EXTENSION IF NOT EXISTS pgcrypto;"

# Run the schema
psql -U postgres -d shrams_db -f backend/src/config/database.sql
```

### 3. Backend Setup

```bash
cd backend

# Configure environment
cp .env.example .env
# Edit .env → set DB_PASSWORD to your PostgreSQL password

# Install dependencies
npm install

# Apply repeatable migrations to an existing database
psql -U postgres -d shrams_db -f src/config/migrate_constraints.sql
psql -U postgres -d shrams_db -f src/config/migrate_admin_features.sql

# Start development server
npm run dev
```
> API runs at: **http://localhost:5000/api**

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```
> App runs at: **http://localhost:5173**

---

## 🔐 Roles & Demo Accounts

After running the SQL schema, you can register accounts via the app.

| Role        | Login Path                    |
|-------------|-------------------------------|
| Student     | Register at `/register`       |
| Warden      | Admin creates warden accounts |
| Maintenance | Admin creates staff accounts  |
| Admin       | Super Admin creates accounts  |
| Super Admin | Provisioned with an operator-supplied password |

Public registration only creates student accounts. The infrastructure seeder does not create user accounts by default. To optionally create demo accounts, set `SHRAMS_SEED_DEMO_ACCOUNTS=true` and provide unique `SHRAMS_SEED_*_PASSWORD` values in the backend environment before running `npm run seed`; it will not change passwords for accounts that already exist.

The former standalone `admin/` static demo has been disabled because it used mock records and a hardcoded login. Use the role-protected Admin and Super Admin pages in the React application instead.

### Admin, Super Admin, and Maintenance
- Admin manages students and staff, hostels, blocks, rooms, bed availability, applications, complaints, and occupancy reports.
- Super Admin manages Admin accounts and the student-registration setting.
- Maintenance staff can view assigned complaints, record work notes and status changes, and upload completion evidence; evidence is required before resolving a task.
- Admin routes require the `admin` role; Super Admin routes require `super_admin`. Student registration cannot create privileged accounts.

---

## 🎯 Features Built (Shreya)

### Student Portal
- ✅ Registration (3-step form) & Login
- ✅ Profile management (personal, academic, guardian, password)
- ✅ Hostel application (4-step form)
- ✅ Application status tracker with timeline
- ✅ Room allocation view with amenities
- ✅ Room change / vacating / transfer requests
- ✅ Maintenance complaint submission with image upload
- ✅ Complaint tracking, feedback and reopen
- ✅ Notifications (grouped by date, mark as read)
- ✅ Announcements (priority-based)
- ✅ Services (rules, facilities, FAQ, feedback)

### Warden Portal
- ✅ Dashboard with charts (occupancy, room status)
- ✅ Application review (approve/reject/waitlist)
- ✅ **Smart Auto-Allocation Engine** (race-condition safe)
- ✅ Manual room allocation
- ✅ Student directory with profile view
- ✅ Room overview & occupancy map
- ✅ Complaint management with staff assignment
- ✅ Maintenance staff monitoring
- ✅ Announcement publishing
- ✅ Reports (occupancy, allocations, maintenance)

---

## 🔌 API Endpoints Summary

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new student |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Unavailable until email delivery is configured (returns HTTP 501) |
| POST | `/api/auth/reset-password` | Reset password |
| GET  | `/api/auth/me` | Get current user |

Password reset email delivery is not configured. The forgot-password UI directs users to an administrator, and the API does not create unusable reset tokens. No paid email provider or email credentials are included.

### Student (requires `Bearer token`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/PUT | `/api/students/profile` | Get/update profile |
| GET | `/api/students/hostels` | List available hostels |
| POST | `/api/students/applications` | Submit application |
| GET | `/api/students/allocation` | Current allocation |
| POST | `/api/students/allocation/room-change-request` | Request room change |
| POST | `/api/students/complaints` | Submit complaint |
| GET | `/api/students/notifications` | Get notifications |

### Warden (requires `Bearer token`, warden role)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wardens/dashboard` | Dashboard stats |
| GET | `/api/wardens/applications` | List applications |
| PUT | `/api/wardens/applications/:id/review` | Approve/reject |
| POST | `/api/wardens/allocations/auto-allocate` | Auto-allocate rooms |
| POST | `/api/wardens/allocations` | Manual allocation |
| GET | `/api/wardens/reports/occupancy` | Occupancy report |

---

## 🗄️ Database Schema

Core tables:
`users` · `student_profiles` · `warden_profiles` · `maintenance_staff_profiles` ·
`hostels` · `blocks` · `rooms` · `beds` ·
`hostel_applications` · `allocations` ·
`room_change_requests` · `vacating_requests` · `transfer_requests` ·
`complaints` · `notifications` · `announcements`

The admin/evidence migration adds the `system_settings` table and repair-evidence image paths to complaints.

---

## 🛡️ Key Technical Features

- **JWT Authentication** with role-based access control
- **Race-condition-safe auto-allocation** using PostgreSQL `FOR UPDATE SKIP LOCKED`
- **Database transactions** for all mutations (BEGIN/COMMIT/ROLLBACK)
- **Paginated API responses** (`?page=1&limit=10`)
- **Async notifications** (non-blocking, fire-and-forget)
- **Multer file uploads** (images stored to `uploads/`)
- **Mobile-responsive** UI with Tailwind CSS

