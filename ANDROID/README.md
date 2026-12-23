# CampusConnect (Android)

<p align="center">
  <img src="https://img.shields.io/badge/CampusConnect-DPP%20Institute%20of%20Technology-202945?style=for-the-badge&labelColor=C19A52" alt="CampusConnect" />
</p>

<p align="center">
  <strong>Your Campus. Your Community. One Connection.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-202945?style=flat-square&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-303B5D?style=flat-square&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-1f6feb?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Platform-Android-2E8B6E?style=flat-square&logo=android&logoColor=white" />
  <img src="https://img.shields.io/badge/Backend-Spring%20Boot%20%2B%20MySQL-C19A52?style=flat-square" />
</p>

---

## What this is

**CampusConnect** is the premium Android application for **DPP Institute of Technology (MCA)**. It connects students, administrators, permanent faculty, and visiting faculty to the same official campus backend used by the web portal — with a mobile-first, secure, role-based experience.

> This app lives inside the existing `Student Management System` workspace and uses the **existing Spring Boot + MySQL backend**. No separate backend, no separate database, no fake data.

## Brand identity

| | |
|---|---|
| **App name** | CampusConnect |
| **Institution** | DPP Institute of Technology |
| **Tagline** | Your Campus. Your Community. One Connection. |
| **Palette** | Navy `#202945` · Muted Navy `#303B5D` · Gold `#C19A52` · Cream `#FBF4E7` · Ink `#252C43` · Slate `#858BA0` |
| **Opening identity** | Original animated CampusConnect emblem (shield + book + pillars + connection nodes + graduation cap accent) |

## App flow (Mermaid)

```mermaid
flowchart TD
    A([App Launch]) --> B[Animated CampusConnect Opening Screen]
    B --> C{Secure session in device storage?}
    C -- No --> D[Welcome / Role Selection]
    C -- Yes --> E{Role}

    D --> S1[Student Login]
    D --> A1[Admin Login]
    D --> F1[Faculty Login]

    S1 -->|POST /auth/student/login| API[(Spring Boot + MySQL)]
    A1 -->|POST /auth/login| API
    F1 -->|POST /auth/teacher/login + GET /faculty/profile| API

    API -->|Session established| E

    E -- STUDENT --> ST[Student Dashboard]
    E -- ADMIN --> AD[Admin Dashboard]
    E -- TEACHER + PERMANENT --> PF[Permanent Faculty Dashboard]
    E -- TEACHER + VISITING --> VF[Visiting Faculty Dashboard]

    ST --> ST1[Profile / Password]
    ST --> ST2[Attendance / CA Marks / Results]
    ST --> ST3[Schedule / Notices / Todos]

    AD --> AD1[Student Management]
    AD --> AD2[Faculty Management]
    AD --> AD3[Subjects / Assignments / Results]

    PF --> PF1[Profile / Credentials]
    PF --> PF2[My Students / CA Marks / Results]
    PF --> PF3[Schedule / Notices / Todos]

    VF --> VF1[Profile / Credentials]
    VF --> VF2[Assigned Subjects / Students]
    VF --> VF3[CA Marks / Schedule / Todos]

    classDef brand fill:#202945,color:#FBF4E7,stroke:#C19A52,stroke-width:2px;
    classDef gold fill:#C19A52,color:#202945,stroke:#C19A52;
    classDef soft fill:#FBF4E7,color:#252C43,stroke:#D9D2C3;
    class A,B,D brand;
    class API gold;
    class ST,AD,PF,VF,ST1,ST2,ST3,AD1,AD2,AD3,PF1,PF2,PF3,VF1,VF2,VF3 soft;
```

## What I’m doing (step-by-step progress)

This section is updated as work progresses.

- [x] **Step 0 — Inspection (read-only, no code changes).** Inspected `ANDROID/`, `SMS_Frontend/`, and `SMS_Backend/` to map routes, auth flow, DTOs/endpoints, branding issues, and UI gaps. Reported findings and waited for approval.
- [x] **Step 1 — Branding foundation (ANDROID only).** Renamed app identity to CampusConnect / DPP Institute of Technology (`app.json`, package name, env metadata). Replaced user-facing "SMS/Student Management System/TMSL" branding in app UI.
- [x] **Step 2 — Premium opening screen.** Built an original animated CampusConnect emblem (SVG) and a premium animated opening/splash route (`src/app/index.tsx`) with navy/gold identity, motion, and role-aware redirect after session hydration.
- [x] **Step 3 — Cleanup.** Removed unused Expo template files/assets/scripts (animated icon demo, themed template components, reset script, unused template images/tab icons, global template CSS). Kept only assets needed by the app.
- [x] **Step 4 — Navigation/auth scaffolding (existing).** Expo Router role groups, secure session storage (`expo-secure-store`), centralized API client, role guard, login/forgot-password flows wired to real backend endpoints.
- [ ] **Step 5 — Premium UI pass (in progress next).** Redesign welcome/role selection, login, forgot password, and role dashboards with premium layout, imagery, icons, motion, and responsive polish.
- [ ] **Step 6 — Real feature screens.** Replace dashboard placeholders with real role-based screens wired to existing backend APIs (no fake data).
- [ ] **Step 7 — Mobile auth hardening (needs approval before backend edits).** Propose exact backend diff for mobile bearer-token auth (`Authorization: Bearer`) alongside existing web cookie+CSRF flow; implement only after explicit approval.
- [ ] **Step 8 — QA & stability.** Typecheck/lint, device/emulator checks, role-permission verification, and regression pass.

## Project structure (ANDROID)

```text
ANDROID/
├── src/
│   ├── app/                    # Expo Router routes (file-based)
│   │   ├── index.tsx           # Animated opening screen + session redirect
│   │   ├── _layout.tsx         # Root providers/theme/stack
│   │   ├── (auth)/             # Welcome + login + forgot-password
│   │   ├── (student)/          # Student role group
│   │   ├── (admin)/            # Admin role group
│   │   ├── (permanent)/        # Permanent faculty role group
│   │   └── (visiting)/         # Visiting faculty role group
│   ├── components/
│   │   ├── brand/              # CampusConnect emblem / brand components
│   │   ├── auth/               # Login, forgot-password, role gate
│   │   ├── layout/             # Dashboard shell/layout primitives
│   │   └── ui/                 # Shared UI primitives
│   ├── config/                 # env + routes
│   ├── constants/              # theme/colors
│   ├── context/                # Auth context
│   ├── hooks/                  # theme/color-scheme hooks
│   ├── services/               # API client + auth/storage services
│   └── types/                  # shared types
├── assets/                     # app icons/splash assets
├── app.json                    # Expo config
├── package.json
├── HELP.md                     # setup/run guide
└── README.md
```

## Setup & run

See **[HELP.md](./HELP.md)** for the full Windows/Expo Go/backend setup guide.

Quick start:

```powershell
cd "F:\Projects\minor project\Student Management System\ANDROID"
npm install
npx expo start
```

## Backend connection (same backend, no new DB)

- Emulator: `http://10.0.2.2:8080`
- Physical Android device (same Wi-Fi): set `EXPO_PUBLIC_API_LAN_IP=<your-pc-lan-ip>` in `.env` (see `.env.example`)
- Production: set `EXPO_PUBLIC_API_BASE_URL`

The API base URL is resolved centrally in `src/config/env.ts`.

## Security notes

- No fake login/data.
- Session is stored in device secure storage (`expo-secure-store`), not AsyncStorage.
- Auth/role handling is designed to preserve backend authority.
- Current backend is cookie+CSRF web-auth oriented; mobile bearer-token auth requires an explicit, approved backend diff (additive, no weakening of existing web security).

## Status

**Active:** premium UI pass + role feature screens + backend-compatible mobile auth planning (pending approval for backend changes).
