<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:191d35,50:292e4d,100:c8a66a&height=230&section=header&text=Student%20Management%20System&fontSize=42&fontColor=fff8ea&fontAlignY=36&desc=DPP%20Institute%20of%20Technology%20%E2%80%A2%20Academic%20Portal&descAlignY=58&descSize=18&animation=fadeIn" width="100%" alt="Student Management System header" />

<img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=700&size=24&duration=2800&pause=900&color=C8A66A&center=true&vCenter=true&repeat=true&width=900&lines=One+portal+for+Students%2C+Faculty%2C+and+Administrators;Secure+cookie-based+JWT+authentication+with+CSRF+protection;Manage+records%2C+routines%2C+results%2C+and+internal+marks+in+one+place;Built+with+Spring+Boot+%2B+React+%2B+MySQL" alt="Typing introduction" />

<br/>

<p>
  <a href="#-overview"><img src="https://img.shields.io/badge/Project-Student%20Management%20System-292e4d?style=for-the-badge&labelColor=191d35&color=c8a66a" alt="Project badge" /></a>
  <img src="https://img.shields.io/badge/Frontend-React%2019-292e4d?style=for-the-badge&logo=react&logoColor=61DAFB&labelColor=191d35" alt="React badge" />
  <img src="https://img.shields.io/badge/Build-Vite%208-292e4d?style=for-the-badge&logo=vite&logoColor=FFD62E&labelColor=191d35" alt="Vite badge" />
  <img src="https://img.shields.io/badge/Backend-Spring%20Boot%204.1.1-292e4d?style=for-the-badge&logo=springboot&logoColor=6DB33F&labelColor=191d35" alt="Spring Boot badge" />
  <img src="https://img.shields.io/badge/Java-17-292e4d?style=for-the-badge&logo=openjdk&logoColor=white&labelColor=191d35" alt="Java badge" />
  <img src="https://img.shields.io/badge/Database-MySQL-292e4d?style=for-the-badge&logo=mysql&logoColor=white&labelColor=191d35" alt="MySQL badge" />
  <img src="https://img.shields.io/badge/Auth-JWT%20Cookie%20%2B%20CSRF-292e4d?style=for-the-badge&logo=springsecurity&logoColor=white&labelColor=191d35" alt="Security badge" />
</p>

<p>
  <img src="https://img.shields.io/badge/Status-Academic%20Project-c8a66a?style=flat-square&labelColor=292e4d" alt="Status" />
  <img src="https://img.shields.io/badge/UI-Navy%20%2F%20Gold%20Academic%20Theme-292e4d?style=flat-square&labelColor=c8a66a" alt="Theme" />
  <img src="https://img.shields.io/badge/API-REST-292e4d?style=flat-square&labelColor=3b4266" alt="REST" />
  <img src="https://img.shields.io/badge/Docs-SMS__API__Endpoints.md-292e4d?style=flat-square&labelColor=3b4266" alt="Docs" />
</p>

</div>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 📌 Overview

**Student Management System (SMS)** is a full-stack web application built for the **DPP Institute of Technology** to manage academic operations from a single, role-based portal.

It brings together the workflows that usually live in spreadsheets, notice boards, and separate office processes:

- **Students** can sign in to view their dashboard, profile, class routine, course overview, announcements, internal (CA) marks, university semester results, and a personal to-do list.
- **Faculty** can manage their profile, view assigned subjects/students, upload internal CA marks, review semester results (permanent faculty), follow routines/notices, and use a personal to-do list.
- **Administrators** can manage students, faculty, subjects, teacher-subject assignments, semester result uploads, CA mark overviews, and account operations from one workspace.

The project is designed as a practical academic management system with a polished **navy / gold / cream** interface and a secure Spring Boot backend.

> [!NOTE]
> This repository contains two main applications: `SMS_Frontend/` (React + Vite) and `SMS_Backend/` (Spring Boot + Hibernate + MySQL).

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## ✨ Highlights

<div align="center">

| Area | What the system does |
|---|---|
| 🔐 **Role-based access** | Separate portals and routes for **Student**, **Admin**, and **Faculty** (Permanent / Visiting). |
| 🍪 **Secure session model** | JWT is stored in an **HttpOnly cookie** (`sms_token`); frontend keeps only non-secret session metadata. |
| 🛡️ **CSRF + request protection** | Unsafe requests use `XSRF-TOKEN` / `X-XSRF-TOKEN`; backend includes CSRF config and login rate limiting. |
| 🎓 **Student portal** | Dashboard, profile, routine, course overview, announcements, internal marks, semester results, to-do list. |
| 👩‍🏫 **Faculty portal** | Profile, assigned subjects, student roster, CA marks upload, semester result view, routine, notices, to-do list. |
| 🧑‍💼 **Admin workspace** | Student import & management, faculty management, subjects, assignments, semester result upload, CA overview, password update. |
| 📊 **Excel workflows** | Excel-based import/upload flows for students, university identifiers, subjects, assignments, CA marks, and semester results. |
| 📬 **Password recovery** | Student and faculty forgot/reset password flows are supported by backend endpoints and mail configuration. |
| 🗃️ **Real backend model** | Spring Security + JWT + Hibernate ORM + MySQL + Apache POI + Spring Mail. |
| 🎨 **UI vibe** | Clean academic visual language inspired by the DPP Institute of Technology landing experience. |

</div>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🧭 App Flow / Architecture

The diagram below reflects the **actual structure used in this codebase** (React routes, Axios auth/CSRF flow, Spring controllers, security filter, Hibernate/MySQL).

```mermaid
flowchart TB
    U[User Browser] --> L[Landing Page<br/>Programs / Contact]

    L --> SL[Student Login]
    L --> AL[Admin Login]
    L --> FL[Faculty Login]

    SL -->|POST /auth/student/login| AUTH
    AL -->|POST /auth/login| AUTH
    FL -->|POST /auth/teacher/login| AUTH

    subgraph FRONTEND[SMS_Frontend • React + Vite]
        R[React Router App]
        API[Axios API Client<br/>baseURL + withCredentials]
        CSRF[GET /auth/csrf<br/>XSRF-TOKEN cookie -> X-XSRF-TOKEN header]
        META[localStorage metadata only<br/>sms_role / sms_student_id / sms_teacher_id / sms_faculty_type]
        R --> API
        API --> CSRF
        R --> META

        subgraph PORTALS[Protected Role Portals]
            STU[Student Portal<br/>Dashboard • Profile • Routine • Course Overview<br/>Announcements • Internal Marks • Semester Results • To-Do]
            ADM[Admin Portal<br/>Dashboard • Students • Faculty • Subjects<br/>Semester Results • Internal Marks • Password • To-Do]
            FAC[Faculty Portal<br/>Dashboard • Profile • Notices • Routine • Internal Marks<br/>Students/Results for Permanent • To-Do]
        end
    end

    AUTH[Auth Response<br/>HttpOnly sms_token cookie + role metadata] --> R
    R --> STU
    R --> ADM
    R --> FAC

    API -->|REST JSON / multipart Excel uploads| SEC

    subgraph BACKEND[SMS_Backend • Spring Boot]
        SEC[Security Layer<br/>CORS + CSRF + Rate Limit + JwtAuthenticationFilter]
        CTRL[Controllers<br/>Auth • Student • Admin • Faculty • Subject • CA Marks • Results • Todo]
        SRV[Services / Validation]
        DAO[DAO / DAOImpl]
        HIB[Hibernate SessionFactory<br/>HBM mappings]
        MAIL[Mail Service<br/>Password reset emails]
        CTRL --> SRV --> DAO --> HIB
        CTRL --> MAIL
    end

    SEC --> CTRL
    HIB --> DB[(MySQL Database)]

    STU -. student APIs .-> CTRL
    ADM -. admin APIs .-> CTRL
    FAC -. faculty APIs .-> CTRL
```

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🧩 Core Modules

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🎓 Student</h3>
      <ul>
        <li>Secure student login</li>
        <li>Dashboard with profile snapshot</li>
        <li>Profile view/update</li>
        <li>Class routine view</li>
        <li>Course overview</li>
        <li>Announcements / notices</li>
        <li>Internal (CA) marks</li>
        <li>University semester results</li>
        <li>Personal to-do list</li>
        <li>Forgot/reset password flow</li>
      </ul>
    </td>
    <td width="33%" valign="top">
      <h3>👩‍🏫 Faculty</h3>
      <ul>
        <li>Faculty login (teacher role)</li>
        <li>Permanent / Visiting route access</li>
        <li>Profile view/update</li>
        <li>Password change + reset flow</li>
        <li>Assigned subjects view</li>
        <li>Subject student roster</li>
        <li>CA marks upload/view</li>
        <li>Semester results view</li>
        <li>Routine / notices / to-do list</li>
      </ul>
    </td>
    <td width="33%" valign="top">
      <h3>🧑‍💼 Admin</h3>
      <ul>
        <li>Admin login & password update</li>
        <li>Student Excel import</li>
        <li>University roll/reg upload</li>
        <li>Student list, filter, view, deactivate</li>
        <li>Batch promote / deactivate</li>
        <li>Faculty import/manage (regular/visiting)</li>
        <li>Subject import/update/deactivate</li>
        <li>Teacher-subject assignment upload</li>
        <li>Semester result upload & view</li>
        <li>CA marks overview & to-do list</li>
      </ul>
    </td>
  </tr>
</table>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology | Used for |
|---|---|---|
| **Frontend** | React 19, React Router 7, Vite 8 | SPA UI, routing, fast dev/build tooling |
| **UI / UX** | Custom CSS, Lucide React, Framer Motion | Academic navy-gold interface, icons, motion support |
| **API Client** | Axios | REST calls, cookie auth (`withCredentials`), CSRF bootstrap |
| **Data Utilities** | SheetJS (`xlsx`) | Client-side Excel template/read helpers for upload workflows |
| **Backend** | Spring Boot 4.1.1, Spring Web MVC | REST API and application configuration |
| **Security** | Spring Security, JJWT, CSRF, Rate Limiting | JWT cookie auth, role checks, request protection |
| **Persistence** | Hibernate ORM (native `SessionFactory`), MySQL | Entity mapping via `.hbm.xml`, database operations |
| **File Processing** | Apache POI | Excel import/validation on backend |
| **Mail** | Spring Boot Mail | Password reset email flows |
| **Build Tools** | Maven, npm | Backend and frontend dependency/build management |

</div>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 📁 Project Structure

```text
Student-Management-System/
├── README.md
├── SMS_API_Endpoints.md                  # API reference (endpoints, roles, notes)
├── Sequence-Diagram/                     # Project sequence diagrams (PNG)
├── SMS_Frontend/                         # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
│       ├── App.jsx                       # Route map (public + protected role routes)
│       ├── main.jsx                      # App bootstrap
│       ├── index.css / App.css           # Global styling
│       ├── assets/
│       ├── components/
│       │   ├── landing/                  # Landing page components
│       │   └── layout/                   # Sidebar / student layout
│       ├── pages/
│       │   ├── landing/                  # Landing page
│       │   ├── programs/                 # Programs page
│       │   ├── contact/                  # Contact page
│       │   ├── auth/                     # Login, forgot/reset password, protected route
│       │   ├── student/                  # Student dashboard/profile/routine/results/todo
│       │   ├── faculty/                  # Faculty dashboard/profile/marks/students/results
│       │   └── admin/                    # Admin dashboard/management screens
│       └── services/
│           ├── api.js                    # Axios instance + CSRF cookie handling
│           └── auth.js                   # Client-side role/session metadata helpers
│
├── SMS_Backend/                          # Spring Boot backend
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/demo/
│       │   ├── SmsBackendApplication.java
│       │   ├── Controller/               # REST controllers (auth/admin/student/faculty/etc.)
│       │   ├── service/                  # Business logic interfaces
│       │   ├── serviceimpl/              # Business logic implementations
│       │   ├── dao/                      # DAO interfaces
│       │   ├── daoimpl/                  # DAO implementations
│       │   ├── model/                    # Domain models
│       │   ├── dto/                      # Request/response DTOs
│       │   ├── config/                   # Security, JWT, Hibernate, CORS, rate limit
│       │   ├── Security/                 # Security support classes
│       │   ├── util/                     # JWT/cookie utilities
│       │   └── exception/                # Exception handling
│       └── resources/
│           ├── application.properties    # App config (reads env vars)
│           └── *.hbm.xml                 # Hibernate mappings
│
└── .gitignore
```

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🚀 Getting Started

### Prerequisites

Make sure you have these installed:

- **Node.js (LTS)** + npm
- **Java 17**
- **Maven** (or use your IDE's Maven support)
- **MySQL** (running locally or remotely)

> [!TIP]
> Run frontend and backend in separate terminals. The frontend expects the backend at `http://localhost:8080` by default.

### 1) Clone the repository

```bash
git clone <your-repo-url>
cd Student-Management-System
```

### 2) Configure the backend environment

Create a local `.env` file inside `SMS_Backend/` (do **not** commit it). The backend reads values referenced by `application.properties`.

```env
# Database
DB_URL=jdbc:mysql://localhost:3306/your_database_name
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password

# JWT
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRATION=900000

# Initial admin bootstrap (set your own strong password locally)
AUTH_ADMIN_USERNAME=admin
AUTH_ADMIN_PASSWORD=replace_with_a_strong_password
AUTH_ADMIN_ROLE=ADMIN

# Frontend URLs used in password reset emails
FRONTEND_RESET_PASSWORD_URL=http://localhost:5173/reset-password
STUDENT_RESET_PASSWORD_URL=http://localhost:5173/student/reset-password

# SMTP (for forgot/reset password emails)
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=your_email@example.com
MAIL_PASSWORD=your_email_app_password
```

> [!IMPORTANT]
> Never commit real credentials, JWT secrets, SMTP passwords, or local `.env` files. The project `.gitignore` already ignores local IDE/OpenCode metadata; keep secrets local.

### 3) Run the backend (Spring Boot)

```bash
cd SMS_Backend
mvn spring-boot:run
```

Backend starts on:

```text
http://localhost:8080
```

### 4) Run the frontend (React + Vite)

Open a new terminal:

```bash
cd SMS_Frontend
npm install
npm run dev
```

Frontend starts on:

```text
http://localhost:5173
```

### 5) Open the app

Visit the frontend URL and use the landing page to enter the appropriate portal:

- `/login/student`
- `/login/faculty`
- `/login/admin`

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## ⚙️ Configuration Reference

### Frontend

| Setting | Location | Default / Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `SMS_Frontend` environment | Defaults to `http://localhost:8080` in `src/services/api.js` |

Example `SMS_Frontend/.env` (optional):

```env
VITE_API_BASE_URL=http://localhost:8080
```

### Backend

| Property / Env | Purpose |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection |
| `JWT_SECRET`, `JWT_EXPIRATION` | JWT signing secret and expiry (default expiry: 900000 ms) |
| `AUTH_ADMIN_USERNAME`, `AUTH_ADMIN_PASSWORD`, `AUTH_ADMIN_ROLE` | Initial admin authentication configuration |
| `FRONTEND_RESET_PASSWORD_URL` | Faculty password reset link base URL |
| `STUDENT_RESET_PASSWORD_URL` | Student password reset link base URL |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP settings for password reset emails |
| `security.rate-limit.max-attempts`, `security.rate-limit.window-millis` | Login rate-limit settings |

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🔐 Authentication & Security (How it actually works)

This project uses a cookie-based auth flow instead of storing JWTs in browser storage.

```mermaid
sequenceDiagram
    autonumber
    participant User as User (Student/Admin/Faculty)
    participant FE as React Frontend
    participant API as Spring Boot API
    participant SEC as Security + JWT Filter

    User->>FE: Submit login form
    FE->>API: POST /auth/*/login (credentials)
    API->>SEC: Validate credentials
    SEC-->>API: Auth success
    API-->>FE: Set HttpOnly sms_token cookie + success response
    FE->>FE: Store non-secret role metadata (localStorage)

    FE->>API: GET /auth/csrf (when needed)
    API-->>FE: XSRF-TOKEN cookie

    FE->>API: Protected request (cookie sent automatically)
    FE->>API: X-XSRF-TOKEN header for POST/PUT/PATCH/DELETE
    SEC->>SEC: Read sms_token cookie, validate JWT, set ROLE_ authority
    SEC-->>API: Authorized request
    API-->>FE: Protected data
```

**Key security details from the codebase:**

- JWT is read from the **HttpOnly `sms_token`** cookie by `JwtAuthenticationFilter`.
- Frontend Axios is configured with `withCredentials: true`.
- CSRF token is bootstrapped from **`/auth/csrf`** and attached as **`X-XSRF-TOKEN`** for unsafe methods.
- Frontend stores only non-secret session metadata (role/IDs/flags), not the JWT.
- Student tokens are additionally checked against active status and token version.
- CORS is configured for `http://localhost:5173` with credentials.
- Login rate limiting is applied to configured login endpoints.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🗺️ Routes & Portals (Frontend)

<details>
<summary><b>Click to expand the route map</b></summary>

<br/>

| Area | Routes |
|---|---|
| **Public** | `/`, `/programs`, `/contact` |
| **Auth** | `/login/student`, `/login/admin`, `/login/faculty`, `/forgot-password`, `/verify-otp`, `/student/forgot-password`, `/student/reset-password`, `/faculty/forgot-password`, `/reset-password` |
| **Student** | `/student/dashboard`, `/student/profile`, `/student/routine`, `/student/course-overview`, `/student/announcements`, `/student/notices`, `/student/internal-marks`, `/student/university-marks`, `/student/todo-list`, `/student/:feature` |
| **Admin** | `/admin/dashboard`, `/admin/students`, `/admin/students/list`, `/admin/faculty`, `/admin/subjects`, `/admin/semester-results`, `/admin/internal-marks`, `/admin/password`, `/admin/todo-list`, `/admin/university` |
| **Faculty (Permanent)** | `/faculty/permanent/dashboard`, `/faculty/permanent/profile`, `/faculty/permanent/notices`, `/faculty/permanent/todo-list`, `/faculty/permanent/routine`, `/faculty/permanent/students`, `/faculty/permanent/semester-results`, `/faculty/permanent/internal-marks` |
| **Faculty (Visiting)** | `/faculty/visiting/dashboard`, `/faculty/visiting/profile`, `/faculty/visiting/notices`, `/faculty/visiting/todo-list`, `/faculty/visiting/routine`, `/faculty/visiting/internal-marks` |

</details>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 📡 API Overview

The backend exposes REST endpoints for authentication, admin operations, faculty operations, student operations, subjects, marks, CA marks, semester results, and todos.

For the detailed endpoint list, request/role mapping, and notes, see:

- **[SMS_API_Endpoints.md](./SMS_API_Endpoints.md)**

<details>
<summary><b>Quick API snapshot (from the codebase)</b></summary>

<br/>

| Group | Examples |
|---|---|
| **Auth** | `/auth/login`, `/auth/student/login`, `/auth/teacher/login`, `/auth/csrf` |
| **Admin** | `/admin/students/upload`, `/admin/students`, `/admin/faculty/*`, `/admin/subjects/*`, `/admin/results/*`, `/admin/ca-marks/semester/{semesterId}` |
| **Faculty** | `/faculty/profile`, `/faculty/ca-marks/assignments`, `/faculty/ca-marks/upload`, `/faculty/students`, `/faculty/results` |
| **Student** | `/student/profile`, `/student/password`, `/student/ca-marks`, `/student/results` |
| **Shared / academic** | `/marks/*`, `/subject/*`, `/ca-marks/upload/{semesterId}` |

> The API doc also notes a few leftover test routes and some shared endpoints that may deserve tighter role rules before final submission.

</details>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🎬 Demo

> [!TIP]
> Add real UI screenshots/GIFs here when available. The placeholders below are intentional so the section stays ready for GitHub presentation.

### UI Preview (placeholders)

<table>
  <tr>
    <td width="50%" align="center">
      <img src="https://placehold.co/960x540/292e4d/fff8ea?text=Landing+Page+Screenshot" alt="Landing page placeholder" />
      <br/>
      <sub><b>Landing Page</b> (add screenshot/GIF)</sub>
    </td>
    <td width="50%" align="center">
      <img src="https://placehold.co/960x540/f7ecd3/292e4d?text=Student+Dashboard+Screenshot" alt="Student dashboard placeholder" />
      <br/>
      <sub><b>Student Dashboard</b> (add screenshot/GIF)</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="https://placehold.co/960x540/fff8ea/292e4d?text=Admin+Workspace+Screenshot" alt="Admin workspace placeholder" />
      <br/>
      <sub><b>Admin Workspace</b> (add screenshot/GIF)</sub>
    </td>
    <td width="50%" align="center">
      <img src="https://placehold.co/960x540/3b4266/fff8ea?text=Faculty+Portal+Screenshot" alt="Faculty portal placeholder" />
      <br/>
      <sub><b>Faculty Portal</b> (add screenshot/GIF)</sub>
    </td>
  </tr>
</table>

### Existing project diagrams (from this repo)

These sequence diagrams are already present in the repository and help explain key flows:

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./Sequence-Diagram/Student_Login_Sequence_Diagram.png" alt="Student Login Sequence Diagram" width="100%" />
      <br/>
      <sub><b>Student Login Flow</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="./Sequence-Diagram/Student_Data_Retrieval_Sequence_Diagram.png" alt="Student Data Retrieval Sequence Diagram" width="100%" />
      <br/>
      <sub><b>Student Data Retrieval</b></sub>
    </td>
    <td align="center" width="33%">
      <img src="./Sequence-Diagram/Faculty_Excel_Upload_Sequence_Diagram.png" alt="Faculty Excel Upload Sequence Diagram" width="100%" />
      <br/>
      <sub><b>Faculty Excel Upload</b></sub>
    </td>
  </tr>
</table>

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 🧪 Build / Check Commands

### Frontend

```bash
cd SMS_Frontend
npm run dev      # start development server
npm run build    # create production build
npm run preview  # preview production build
npm run lint     # run ESLint
```

### Backend

```bash
cd SMS_Backend
mvn spring-boot:run   # run the backend
mvn test              # run backend tests (if/when configured)
mvn package           # build the project
```

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 📝 Notes for Contributors / Evaluators

- The backend uses **Hibernate XML mappings** (`*.hbm.xml`) and a native `SessionFactory` configuration.
- The frontend uses **cookie-based auth** and expects the backend to be reachable from `http://localhost:5173` during local development.
- `SMS_API_Endpoints.md` is the best quick reference for endpoint behavior and role access.
- Some admin/faculty Excel workflows depend on correctly formatted templates and matching IDs/sessions/subjects in the database.
- There are a couple of leftover test routes in the backend (`/test-env`, `/git-test-friend1`) noted in the API reference; they should be removed before final submission/deployment.

<img src="https://user-images.githubusercontent.com/74038190/212284100-561aa473-3905-4a80-b561-0d28506553ee.gif" width="100%" alt="animated divider" />

## 👥 Credits

<table>
  <tr>
    <td align="center" width="33%">
      <img src="https://avatars.githubusercontent.com/u/0?v=4" width="96" alt="Debastab Das avatar placeholder" style="border-radius:50%"/>
      <br/>
      <b>Debastab Das</b>
      <br/>
      <sub>Frontend</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://avatars.githubusercontent.com/u/0?v=4" width="96" alt="Parambrata Moitra avatar placeholder" style="border-radius:50%"/>
      <br/>
      <b>Parambrata Moitra</b>
      <br/>
      <sub>Backend</sub>
    </td>
    <td align="center" width="33%">
      <img src="https://avatars.githubusercontent.com/u/0?v=4" width="96" alt="Priyanshu Dhar avatar placeholder" style="border-radius:50%"/>
      <br/>
      <b>Priyanshu Dhar</b>
      <br/>
      <sub>Backend</sub>
    </td>
  </tr>
</table>

<div align="center">

### Built with care for a cleaner academic workflow.

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:c8a66a,50:292e4d,100:191d35&height=130&section=footer&animation=twinkling" width="100%" alt="footer wave" />

</div>
