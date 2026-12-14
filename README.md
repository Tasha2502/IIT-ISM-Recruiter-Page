# IIT (ISM) Dhanbad — Campus Recruitment & Recruiter Portal

A full-stack campus recruitment portal aligned with the IIT (ISM) Dhanbad **JNF (Job Notification Form)** and **INF (Internship Notification Form)** workflows, enabling recruiters to register companies, submit and manage job/internship notifications, and track approvals alongside Placement Cell administrators.

---

## Key Features

### Recruiter Portal
- **OTP-Verified Registration & JWT Authentication:** Company onboarding with multi-contact capture, Talent Acquisition lead designation checks, email OTP verification, and password recovery.
- **Multi-Tab JNF / INF Notification Builder:** 5-step guided wizard covering:
  1. Company overview & job profile details
  2. Course & discipline eligibility rules (UG, PG, PhD, global/per-branch CGPA & backlog limits)
  3. Compensation & stipend breakup (programme-wise CTC/stipend & additional components)
  4. Hiring stages & screening tests (PPT, shortlisting, tests, GD, interviews)
  5. AIPC guidelines acknowledgement & authorized signatory declaration
- **Smart JD Auto-Fill:** Client-side PDF/DOCX/OCR extraction (`pdfjs-dist`, `mammoth`, `tesseract.js`) paired with backend NLP parsing (`POST /api/documents/parse`) to pre-populate form fields.
- **Profile Duplication & Sync:** Clone existing JNF/INF profiles into multi-tab drafts and selectively sync updates across linked profiles.
- **Application Lifecycle & Documents:** View submission status, withdraw/edit drafts, reapply on rejected profiles, upload/manage company/job/salary documents, and export reports to CSV.

### Placement Cell Admin Portal
- **Submission Review Workflow:** Filter JNF/INF submissions, inspect full profile details, perform a one-time admin edit, and approve or reject postings with email notifications.
- **Recruiter Account Approvals (`/admin/recruiters`):** Review newly registered recruiter accounts and company details, and approve or revoke portal access.
- **Alumni Mentorship Management (`/admin/alumni-mentorship`):** Review public alumni mentorship submissions (with draft save/resume support) and update approval statuses.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Material UI (MUI v6), NextAuth.js (JWT session), Axios, Framer Motion, Lucide React
- **Backend:** Laravel 13 (PHP 8.2+), `tymon/jwt-auth` (JWT authentication), Eloquent ORM, SQLite / MySQL
- **Document Parsing:** `pdfjs-dist`, `mammoth`, `tesseract.js`
- **API Testing:** Postman collection (`backend/postman/CampusRecruitment.postman_collection.json`)

---

## Project Structure

```text
IIT-ISM-Dhanbad-Recruiter-Page/
├── README.md
├── LICENSE
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── composer.phar
│   ├── postman/                    # Postman API collection
│   ├── vendor/                     # Bundled PHP dependencies
│   └── runtime/                    # Laravel application root
│       ├── app/
│       │   ├── Http/Controllers/Api/
│       │   ├── Mail/
│       │   └── Models/
│       ├── config/                 # AIPC guidelines, course disciplines, JWT, CORS
│       ├── database/
│       │   ├── migrations/
│       │   └── seeders/
│       ├── resources/views/emails/
│       └── routes/api.php
└── frontend/                       # Next.js App Router application
    ├── .env.example
    ├── package.json
    ├── public/                     # Static assets & AIPC guidelines doc
    └── src/
        ├── app/
        │   ├── (auth)/             # login, register, forgot-password
        │   ├── admin/              # recruiters, alumni-mentorship
        │   ├── alumni-mentorship/  # public alumni mentorship form
        │   ├── api/auth/           # NextAuth route handler
        │   ├── applications/       # recruiter/admin submissions & CSV export
        │   ├── dashboard/          # role-based workspace navigation
        │   ├── documents/          # company/job/salary document uploads
        │   ├── help/               # CDC support center
        │   ├── jobs/               # multi-tab JNF/INF 5-step builder
        │   └── portal-select/      # JNF / INF entry selector
        ├── components/             # AppShell, Providers, ThemeRegistry, HelpFab
        ├── lib/                    # api client, NextAuth config, parser, constants
        └── middleware.ts           # route protection
```

---

## Installation & Running Locally

### Prerequisites
- **Node.js** 20+ & **npm**
- **PHP** 8.2+ (with `sqlite3` / `pdo_mysql` extensions) & **Composer**
- **SQLite** (quickest local setup) or **MySQL / MariaDB**

### 1. Backend Setup (`backend/runtime`)
1. Link bundled dependencies or install via Composer:
   ```bash
   cd backend/runtime
   # Using bundled vendor:
   ln -s ../vendor vendor && composer dump-autoload
   # Or fresh install:
   # php ../composer.phar install
   ```
2. Create and configure `.env`:
   ```bash
   cp ../.env.example .env
   ```
   For local SQLite development without sending external emails:
   ```env
   DB_CONNECTION=sqlite
   MAIL_MAILER=log
   ```
   Create the SQLite database file:
   ```bash
   touch database/database.sqlite
   ```
   *(For MySQL, keep `DB_CONNECTION=mysql` with `DB_DATABASE=campus_recruitment` and configure your DB/SMTP credentials in `.env`.)*
3. Generate keys, migrate, seed, and start the API server:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve --host=127.0.0.1 --port=8000
   ```

### 2. Frontend Setup (`frontend`)
1. Configure environment variables and install packages:
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   ```
2. Ensure `frontend/.env.local` points to your running backend:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=replace-with-a-random-32-char-secret
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

### Seeded Development Accounts
- **Admin:** `24je0900@iitism.ac.in` / `Admin@12345`
- **Recruiter:** `recruiter@demo.com` / `Recruiter@12345`

---

## Group Project Acknowledgement & Contributions

This project began as a collaborative group project for the IIT (ISM) Dhanbad campus recruitment workflow. Original Git commit history is preserved intact to maintain accurate attribution for all prior contributors (`Hrithika` / `hrithikaulimiri-boop`).

### Personal Contributions (**Tasha2502**)
- **JWT Authentication & Frontend Engineering:** Implemented the Next.js App Router + Material UI frontend, NextAuth.js JWT session integration, protected route middleware, authentication flows, and API client wiring.
- **Post-Project Hardening & Feature Additions:**
  - **Admin Recruiter Approval Flow:** Added `/api/admin/recruiters` endpoints and the `/admin/recruiters` management page + dashboard navigation.
  - **CSV Export:** Implemented role-scoped CSV export (`GET /api/reports/applications/export`) and UI download action in `/applications`.
  - **Bug Fixes & Security Hardening:** Fixed registration schema migration (`employer_company_name`), transactional registration & 422 validation responses, JSON draft persistence (`$request->input('status')`), `ppo_provision` & location fallbacks on JNF/INF submission, cross-company IDOR checks (`sync`, `applications.show`), admin role guards, and UI/contrast fixes.
  - **Repository Cleanup:** Removed exposed `.env` credentials, `.DS_Store`, duplicate binaries, and template boilerplate; added `.gitignore` rules, `.env.example`, and documentation.

---

## Third-Party Licenses

Licensed under the [MIT License](LICENSE). Built with open-source frameworks including Next.js, React, Material UI, NextAuth.js, and Laravel (each governed by their respective MIT/open-source licenses).
