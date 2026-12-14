# IIT (ISM) Dhanbad — Campus Recruitment & Recruiter Portal

Maintained fork by **Tasha2502** ([`Tasha2502/IIT-ISM-Recruiter-Page`](https://github.com/Tasha2502/IIT-ISM-Recruiter-Page)), derived from the original upstream project [`hrithikaulimiri-boop/IIT-ISM-Dhanbad-Recruiter-Page`](https://github.com/hrithikaulimiri-boop/IIT-ISM-Dhanbad-Recruiter-Page).

## Attribution & Licensing
- **Original Upstream Project:** [`hrithikaulimiri-boop/IIT-ISM-Dhanbad-Recruiter-Page`](https://github.com/hrithikaulimiri-boop/IIT-ISM-Dhanbad-Recruiter-Page) (commit history preserved).
- **Maintained Version:** Maintained and extended by **Tasha2502**.
- **Third-Party Frameworks & Licenses:** Built with Next.js, Material UI, NextAuth.js, and Laravel (MIT License; see `backend/runtime/README.md`, `backend/runtime/composer.json`, and `frontend/package.json`).

## Tech Stack
- **Frontend (`frontend/`):** Next.js 16 (App Router) + Material UI v6 + NextAuth.js (JWT session)
- **Backend (`backend/runtime/`):** Laravel 13 API (JWT authentication via `tymon/jwt-auth`, Eloquent ORM, SQLite/MySQL migrations)
- **API Collection (`backend/postman/`):** Postman collection for API testing

## Improvements & Fixes in This Maintained Version
- **Repository Hygiene & Security:**
  - Removed tracked secrets (`backend/.env`), `.DS_Store`, and duplicate/unreferenced media clutter; added comprehensive root `.gitignore` and `frontend/.env.example`.
- **Recruiter Approval Management (`/admin/recruiters`):**
  - Added backend endpoints (`GET /api/admin/recruiters`, `PUT /api/admin/recruiters/{id}/approval`) and an Admin UI page (`/admin/recruiters`) plus dashboard navigation so admins can review and approve/revoke pending recruiter accounts.
- **CSV Report Export (`GET /api/reports/applications/export`):**
  - Replaced the `501` stub with a role-scoped CSV export endpoint and added an **Export CSV** action button in `/applications`.
- **Critical Bug Fixes:**
  - Added migration `2026_12_14_000001_add_employer_company_name_to_contact_person_table` so recruiter registration succeeds cleanly.
  - Wrapped registration in a database transaction, fixed `ValidationException` handling (422 instead of 500), and normalized case-insensitive emails in password recovery.
  - Replaced `$request->get('status')` with `$request->input('status')` in `JobController` and `AlumniMentorshipController` so JSON draft saves work reliably.
  - Persisted `ppo_provision`, derived `location`/`offline_job_location` fallback from `place_of_posting` on JNF/INF submission, added SQLite driver support in enum migration, and fixed leftover `"IIT Guwahati"` labels to `"IIT ISM Dhanbad"`.
- **Authorization & Validation Hardening:**
  - Added cross-company ownership checks on `JobController::sync` and `ApplicationController::show`, enforced edit locks on submitted/approved profiles, blocked recruiter self-approval, restricted admin-only endpoints (`AlumniMentorshipController`, `RecruitmentCycleController`), and added request validation on `CompanyController::update`, `RecruitmentCycleController::update`, and `StageController::update`.
- **UI/UX Improvements:**
  - Added a Documents shortcut card to the Recruiter Dashboard, fixed mobile circular logo aspect ratio on `/login`, improved error alert contrast on `/forgot-password`, improved dark-mode text contrast on `/help`, and surfaced backend connectivity errors in NextAuth.

## Local Setup

### 1. Backend (`backend/runtime`)
1. Link or install PHP dependencies:
   ```bash
   cd backend/runtime
   # Option A (using bundled vendor): ln -s ../vendor vendor && composer dump-autoload
   # Option B (fresh install): composer install
   ```
2. Configure environment:
   ```bash
   cp ../.env.example .env
   ```
   For quick local testing with SQLite:
   ```env
   DB_CONNECTION=sqlite
   MAIL_MAILER=log
   ```
   And create the SQLite file:
   ```bash
   touch database/database.sqlite
   ```
3. Generate keys, migrate, seed, and link storage:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve --host=127.0.0.1 --port=8000
   ```

### 2. Frontend (`frontend`)
1. Install dependencies and configure environment:
   ```bash
   cd frontend
   cp .env.example .env.local
   npm install
   npm run dev
   ```
2. Open `http://localhost:3000`.

### Seeded Development Accounts
- **Admin:** `24je0900@iitism.ac.in` / `Admin@12345`
- **Recruiter:** `recruiter@demo.com` / `Recruiter@12345`
