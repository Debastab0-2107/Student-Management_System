# CampusConnect Android Setup — HELP

<p align="center">
  <img src="https://img.shields.io/badge/CampusConnect-Android%20Setup-202945?style=for-the-badge&labelColor=C19A52" alt="CampusConnect Setup" />
</p>

<p align="center">
  <strong>Your Campus. Your Community. One Connection.</strong><br/>
  <sub>DPP Institute of Technology • Expo + React Native + Spring Boot</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-active-2E8B6E?style=flat-square" />
  <img src="https://img.shields.io/badge/platform-Android-303B5D?style=flat-square" />
  <img src="https://img.shields.io/badge/workflow-Expo%20Managed-C19A52?style=flat-square" />
</p>

---

## ✨ Setup flow (animated checklist)

> Tip: Follow top-to-bottom. Each step is small and safe.

- [x] `ANDROID/` folder exists inside the main project
- [x] Expo app already created (do **not** recreate)
- [ ] Start OpenCode from the main project folder
- [ ] Start Expo from `ANDROID/`
- [ ] Run CampusConnect on Android (Expo Go / dev build)
- [ ] Connect to the existing Spring Boot backend

## 🗺️ Visual workflow

```mermaid
flowchart LR
    A([Open main project]) --> B[Start OpenCode]
    B --> C[Inspect frontend + backend\nread-only reference]
    C --> D[Make Android changes\ninside ANDROID only]
    D --> E[Start Expo dev server]
    E --> F[Scan QR in Expo Go]
    F --> G([CampusConnect runs on Android])

    classDef brand fill:#202945,color:#FBF4E7,stroke:#C19A52,stroke-width:2px;
    classDef soft fill:#FBF4E7,color:#252C43,stroke:#D9D2C3;
    class A,G brand;
    class B,C,D,E,F soft;
```

```mermaid
sequenceDiagram
    autonumber
    participant You
    participant OpenCode
    participant Android as ANDROID (Expo)
    participant Backend as Spring Boot API
    participant DB as MySQL

    You->>OpenCode: Open main project workspace
    OpenCode->>Backend: Inspect real endpoints/DTOs (read-only)
    OpenCode->>Android: Implement CampusConnect UI/features (ANDROID only)
    You->>Android: npx expo start
    Android->>Backend: API requests (same backend)
    Backend->>DB: Read/Write existing data
    DB-->>Backend: Data
    Backend-->>Android: JSON response
    Android-->>You: Premium CampusConnect mobile experience
```

## 1. Open the main project folder

Open Windows PowerShell and run:

```powershell
cd "F:\Projects\minor project\Student Management System"
```

Your project structure should look like:

```text
Student Management System/
├── SMS_Frontend/
├── SMS_Backend/
└── ANDROID/          # CampusConnect mobile app (this folder)
```

## 2. Create the Expo application (Already Completed)

Move inside the Android folder:

```powershell
cd "F:\Projects\minor project\Student Management System\ANDROID"
```

The Expo application was created using:

```powershell
npx create-expo-app@latest .
```

**IMPORTANT:** This step is already completed. Do not execute it again or recreate the project.

The application uses:
- React Native
- Expo managed workflow
- Expo Router
- TypeScript

## 3. Start OpenCode

Open a new PowerShell terminal and move to the main project folder:

```powershell
cd "F:\Projects\minor project\Student Management System"
```

Start OpenCode:

```powershell
opencode
```

If the command is not recognised, open the installed OpenCode application and select the main `Student Management System` folder as your workspace.

### Inside OpenCode

1. Paste the CampusConnect master prompt.
2. Ask OpenCode to inspect the existing project first.
3. Allow it to inspect the existing frontend and backend for reference.
4. All Android changes must remain inside the `ANDROID` folder.
5. Review its inspection report before approving any file modifications.

## 4. Start the Expo development server

Open another PowerShell window.

Run:

```powershell
cd "F:\Projects\minor project\Student Management System\ANDROID"
```

Start Expo:

```powershell
npx expo start
```

A QR code will appear in the terminal.

To stop the server:

```text
Ctrl + C
```

## 5. Run the application on your Android phone

1. Install and open Expo Go on your Android phone.
2. Connect your phone and computer to the same Wi-Fi network.
3. Start Expo using the command above.
4. Scan the QR code displayed in the terminal.
5. Wait for CampusConnect to load.

If the normal network connection does not work, try:

```powershell
npx expo start --tunnel
```

## 6. Connect the existing backend

CampusConnect must use the same Spring Boot backend and MySQL database as the existing web application.

**Do not create another backend or database.**

For a physical Android phone, use your computer's local network IP address.

Example:

```text
http://192.168.1.10:8080
```

Replace the example IP with your actual computer IP.

For an Android emulator:

```text
http://10.0.2.2:8080
```

Make sure the backend is running and accessible from your phone.

Configure the API base URL through environment configuration instead of hard-coding temporary IP addresses throughout the application.

## 7. Important project rules

- Application name: **CampusConnect**
- Institution: **DPP Institute of Technology**
- Tagline: **Your Campus. Your Community. One Connection.**
- Do not display Student Management System, SMS or TMSL as user-facing branding.
- Continue using Expo managed workflow.
- Do not recreate or reset the Expo project.
- Do not create another backend or database.
- Do not modify the existing web frontend.
- Do not modify backend security or database files without approval.
- Do not create another Git repository inside ANDROID.
- Do not use fake login responses or fake academic data.

## 8. Quick command reference

| Task | Command |
|---|---|
| Open main project | `cd "F:\Projects\minor project\Student Management System"` |
| Start OpenCode | `opencode` |
| Open Android folder | `cd "F:\Projects\minor project\Student Management System\ANDROID"` |
| Start Expo | `npx expo start` |
| Start Expo tunnel | `npx expo start --tunnel` |
| Stop Expo | `Ctrl + C` |

## 9. CampusConnect progress tracker (live)

```mermaid
flowchart TD
    S0[Step 0: Inspect project\nDONE] --> S1[Step 1: CampusConnect branding\nDONE]
    S1 --> S2[Step 2: Animated opening screen + emblem\nDONE]
    S2 --> S3[Step 3: Cleanup unused template files\nDONE]
    S3 --> S4[Step 4: Premium welcome/login/dashboard UI\nIN PROGRESS]
    S4 --> S5[Step 5: Real role-based API screens\nNEXT]
    S5 --> S6[Step 6: Mobile auth hardening\nNEEDS APPROVAL for backend diff]
    S6 --> S7[Step 7: QA on device/emulator\nNEXT]

    classDef done fill:#2E8B6E,color:#ffffff,stroke:#2E8B6E;
    classDef active fill:#C19A52,color:#202945,stroke:#C19A52;
    classDef next fill:#FBF4E7,color:#252C43,stroke:#C19A52;
    class S0,S1,S2,S3 done;
    class S4 active;
    class S5,S6,S7 next;
```

### What is being done now

- Rebranding the Android app to **CampusConnect / DPP Institute of Technology**.
- Building a premium **animated opening screen** with an original institutional emblem.
- Removing unused Expo template files/assets.
- Next: redesign welcome/login/dashboards with premium UI and wire real backend-backed role screens.

---

**Recommended workflow:**

- OpenCode runs from the main project folder so it can inspect the existing frontend and backend.
- Expo runs from inside the `ANDROID` folder.
- Test the application using Expo Go on your physical Android phone.
