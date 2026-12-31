import api from "../../services/api";
import { clearAuthSession } from "../../services/auth";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  KeyRound,
  BookPlus,
  Landmark,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  ListTodo,
} from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Student Section",
    path: "/admin/students",
    icon: GraduationCap,
  },
  {
    label: "Faculty Section",
    path: "/admin/faculty",
    icon: Users,
  },
  {
    label: "Subject Section",
    path: "/admin/subjects",
    icon: BookPlus,
  },
  {
    label: "To-Do List",
    path: "/admin/todo-list",
    icon: ListTodo,
  },
  {
    label: "Update Password",
    path: "/admin/password",
    icon: KeyRound,
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutClosing, setLogoutClosing] = useState(false);
  const [headerNotification, setHeaderNotification] = useState(null);

  function closeLogoutModal() {
    setLogoutClosing(true);
    window.setTimeout(() => {
      setLogoutConfirmOpen(false);
      setLogoutClosing(false);
    }, 170);
  }
  useEffect(() => {
  let notificationTimer;

  function showAdminNotification(event) {
    setHeaderNotification(event.detail);

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(() => {
      setHeaderNotification(null);
    }, 5000);
  }

  window.addEventListener(
    "admin:notification",
    showAdminNotification
  );

  return () => {
    window.removeEventListener(
      "admin:notification",
      showAdminNotification
    );

    clearTimeout(notificationTimer);
  };
}, []);
  

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        if (logoutConfirmOpen) {
          closeLogoutModal();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [logoutConfirmOpen]);

  // Intercept browser back navigation so the dashboard doesn't silently return
  // to the landing page; show the existing logout confirmation instead.
  useEffect(() => {
    const marker = { smsGuard: "admin" };
    window.history.pushState(marker, "", window.location.href);

    function handlePopState() {
      window.history.pushState(marker, "", window.location.href);
      setLogoutClosing(false);
      setLogoutConfirmOpen(true);
      setSidebarOpen(false);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Clear Admin session metadata and return to the Admin login page.
function handleLogout() {
  clearAuthSession();

  setLogoutClosing(false);
  setLogoutConfirmOpen(false);
  setSidebarOpen(false);

  navigate("/login/admin", { replace: true });
}

  return (
    <div className="admin-shell">
      <style>{`
        .admin-shell {
          --an: #202945;
          --an2: #303b5d;
          --ag: #c19a52;
          --al: #858ba0;
          --admin-topbar-h: 72px;

          position: relative;
          isolation: isolate;
          min-height: 100vh;
          color: var(--an);
          background: #f3f0e9;
          font-family: Inter, "Segoe UI", sans-serif;
          overflow-x: hidden;
        }

        .admin-shell * {
          box-sizing: border-box;
        }

        /* Blurred college campus background */
        .admin-shell::before {
          content: "";
          position: fixed;
          inset: -22px;
          z-index: -2;
          background-image:
            linear-gradient(
              120deg,
              rgba(32, 41, 69, 0.35),
              rgba(193, 154, 82, 0.12),
              rgba(48, 59, 93, 0.30)
            ),
            url("https://images.unsplash.com/photo-1562774053-701939374585?w=2000&q=85");
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          filter: none;
          transform: translate3d(0, 0, 0) scale(1.02);
          backface-visibility: hidden;
        }

        /* Soft overlay keeps the workspace readable */
        .admin-shell::after {
          content: "";
          position: fixed;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background:
            linear-gradient(
              135deg,
              rgba(249, 246, 240, 0.78),
              rgba(237, 240, 248, 0.72),
              rgba(248, 243, 233, 0.80)
            ),
            radial-gradient(
              circle at 12% 15%,
              rgba(193, 154, 82, 0.20),
              transparent 38%
            ),
            radial-gradient(
              circle at 88% 85%,
              rgba(48, 59, 93, 0.15),
              transparent 40%
            );
        }

        @keyframes campus-drift {
          0% {
            transform: scale(1.04) translate3d(0, 0, 0);
          }
          100% {
            transform: scale(1.10) translate3d(-8px, 5px, 0);
          }
        }

        /* NAVBAR - kept unchanged */
        .admin-topbar {
          height: 72px;
          position: sticky;
          top: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 0 26px;
          color: white;
          background: linear-gradient(100deg, var(--an), var(--an2));
          box-shadow: 0 8px 25px #20294520;
        }

        .admin-menu-btn {
          width: 41px;
          height: 41px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid #ffffff28;
          border-radius: 11px;
          color: white;
          background: #ffffff10;
          cursor: pointer;
          transition: background .2s ease;
        }

        .admin-menu-btn:hover {
          background: #ffffff20;
        }

        .admin-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: white;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .6px;
        }

        .admin-brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid #e6c47f70;
          border-radius: 12px;
          color: #e6c47f;
          background: #ffffff0c;
        }

        .admin-top-spacer {
          flex: 1;
        }

        .admin-top-label {
          color: #d5d9e4;
          font-size: 11px;
        }

        .admin-top-avatar {
          width: 37px;
          height: 37px;
          display: grid;
          place-items: center;
          border: 2px solid #ffffff80;
          border-radius: 50%;
          color: var(--an);
          background: linear-gradient(135deg, #c19a52, #f3dba7);
          font-size: 13px;
          font-weight: 800;
        }

        /* MAIN WORKSPACE — opacity only so position:fixed modals are never trapped */
        .admin-workspace {
          position: relative;
          min-height: calc(100vh - 72px);
          padding: 30px;
          animation: workspace-enter .22s ease-out both;
        }

        @keyframes workspace-enter {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        /* SIDEBAR BACKDROP — GPU scrim without expensive blur pass */
        .admin-sidebar-backdrop {
          position: fixed;
          inset: 72px 0 0;
          z-index: 59;
          background: rgba(12, 18, 36, 0.62);
          will-change: opacity;
          animation: backdrop-enter .18s ease-out both;
        }

        @keyframes backdrop-enter {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* SIDEBAR */
        .admin-sidebar {
          position: fixed;
          z-index: 60;
          top: 72px;
          bottom: 0;
          left: 0;
          width: 275px;
          display: flex;
          flex-direction: column;
          padding: 22px 15px;
          color: white;
          background: #222d4e;
          border-right: 1px solid rgba(255,255,255,0.10);
          box-shadow: 16px 0 40px #10182b25;
          transform: translate3d(-105%, 0, 0);
          will-change: transform;
          visibility: hidden;
          transition:
            transform .26s cubic-bezier(.22, 1, .36, 1),
            visibility .26s ease;
          overflow-y: auto;
        }

        .admin-sidebar.open {
          transform: translate3d(0, 0, 0);
          visibility: visible;
        }

        .admin-sidebar-heading {
          padding: 8px 11px 13px;
          color: #8e98b3;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .admin-sidebar-nav {
          display: grid;
          gap: 6px;
        }

        .admin-sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 47px;
          padding: 0 12px;
          border: 1px solid transparent;
          border-radius: 11px;
          color: #c6ccdb;
          text-decoration: none;
          font-size: 12px;
          transition:
            background .22s ease,
            color .22s ease,
            border-color .22s ease,
            transform .22s ease;
        }

        .admin-sidebar.open .admin-sidebar-link {
          animation: nav-item-enter .24s ease-out both;
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(1) {
          animation-delay: .02s;
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(2) {
          animation-delay: .04s;
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(3) {
          animation-delay: .06s;
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(4) {
          animation-delay: .08s;
        }

        @keyframes nav-item-enter {
          from {
            opacity: 0;
            transform: translateX(-12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .admin-sidebar-link:hover {
          color: white;
          background: #ffffff0c;
          transform: translateX(4px);
        }

        .admin-sidebar-link.active {
          color: white;
          border-color: #c19a5235;
          background: linear-gradient(100deg, #c19a5235, #ffffff08);
          box-shadow: inset 3px 0 0 var(--ag);
        }

        .admin-sidebar-link.active svg {
          color: #e6c47f;
        }

        .admin-sidebar-bottom {
          margin-top: auto;
        }

        .admin-sidebar-note {
          padding: 14px;
          margin: 20px 0 13px;
          border: 1px solid #ffffff18;
          border-radius: 13px;
          color: #b9c1d4;
          background: #ffffff09;
          font-size: 10px;
          line-height: 1.8;
          transition: background .25s ease, border-color .25s ease;
        }

        .admin-sidebar-note:hover {
          background: #ffffff12;
          border-color: #c19a5250;
        }

        .admin-sidebar-note strong {
          display: block;
          margin-bottom: 5px;
          color: #f1d69e;
          font-size: 11px;
        }

        .admin-signout {
          width: 100%;
          min-height: 43px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 12px;
          border: 0;
          border-radius: 10px;
          color: #e1e4ed;
          background: transparent;
          text-align: left;
          cursor: pointer;
          transition: background .2s ease, color .2s ease;
        }

        .admin-signout:hover {
          color: white;
          background: #ffffff10;
        }
        
        .admin-header-notification {
  display: flex;
  align-items: center;
  gap: 9px;
  max-width: 360px;
  padding: 9px 12px;
  border: 1px solid #b8ddc9;
  border-radius: 10px;
  color: #d9f5e5;
  background: #23644735;
  font-size: 10px;
  font-weight: 700;
  animation: admin-notification-in .3s ease both;
}

.admin-header-notification > svg {
  flex-shrink: 0;
  color: #8fe0b1;
}

.admin-header-notification span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-header-notification button {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 23px;
  height: 23px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  color: white;
  background: transparent;
  cursor: pointer;
}

.admin-header-notification button:hover {
  background: #ffffff20;
}

@keyframes admin-notification-in {
  from {
    opacity: 0;
    transform: translateY(-7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media(max-width: 650px) {
  .admin-header-notification {
    max-width: 175px;
    padding: 7px;
    font-size: 9px;
  }
}
        /* RESPONSIVE */
        @media(max-width: 650px) {
          .admin-topbar {
            padding: 0 14px;
          }

          .admin-top-label {
            display: none;
          }

          .admin-workspace {
            padding: 20px 14px;
          }

          .admin-brand {
            font-size: 10px;
          }

          .admin-sidebar {
            width: min(275px, 85vw);
          }
        }

        /* ACCESSIBILITY */
        @media(prefers-reduced-motion: reduce) {
          .admin-shell,
          .admin-shell *,
          .admin-shell::before {
            animation: none !important;
            transition: none !important;
          }
        }

        /* =====================================================
           UI UPGRADE
           Part 1: colour, clarity, fonts, borders (all widths)
           Part 2: 150% scale (only above 900px)
           Part 3: logout confirmation popup
           ===================================================== */

        .admin-shell,
        .admin-shell button,
        .admin-shell input,
        .admin-shell select,
        .admin-shell a {
          font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif;
        }

        .admin-shell {
          color: #141d38;
          background: #f7f3ea;
        }

        /* Gold focus ring on everything clickable */
        .admin-shell button:focus-visible,
        .admin-shell a:focus-visible,
        .admin-shell input:focus-visible,
        .admin-shell select:focus-visible {
          outline: 3px solid #c19a52;
          outline-offset: 2px;
        }

        /* Top bar: lighter, brighter navy */
        .admin-topbar {
          background: linear-gradient(100deg, #2b3860, #3d4d7a);
          border-bottom: 2px solid #c19a52;
          box-shadow: 0 10px 28px #20294535;
        }

        .admin-menu-btn {
          border: 2px solid #ffffff55;
          background: #ffffff1c;
        }

        .admin-menu-btn:hover {
          background: #ffffff32;
        }

        .admin-brand {
          font-weight: 900;
        }

        .admin-brand-icon {
          border: 2px solid #e6c47f;
          background: #ffffff18;
        }

        .admin-top-label {
          color: #eef1f8;
          font-weight: 700;
        }

        .admin-top-avatar {
          color: #141d38;
          font-weight: 900;
          border: 2px solid #ffffff;
        }

        /* Sidebar */
        .admin-sidebar {
          background: rgba(43, 56, 96, 0.99);
          border-right: 2px solid #c19a5266;
          box-shadow: 18px 0 44px #10182b3a;
        }

        .admin-sidebar-heading {
          color: #f1d69e;
          font-weight: 900;
        }

        .admin-sidebar-link {
          color: #eef1f8;
          font-weight: 700;
          border: 2px solid transparent;
        }

        .admin-sidebar-link:hover {
          background: #ffffff1c;
        }

        .admin-sidebar-link.active {
          color: #ffffff;
          font-weight: 850;
          border-color: #c19a52;
          background: linear-gradient(100deg, #c19a5255, #ffffff12);
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(5) {
          animation-delay: .10s;
        }

        .admin-sidebar.open .admin-sidebar-link:nth-child(6) {
          animation-delay: .12s;
        }

        .admin-sidebar-note {
          color: #eef1f8;
          font-weight: 600;
          border: 2px solid #ffffff2c;
          background: #ffffff14;
        }

        .admin-sidebar-note strong {
          color: #f6dfa8;
          font-weight: 900;
        }

        .admin-signout {
          color: #ffffff;
          font-size: 12px;
          font-weight: 800;
          border: 2px solid #ffffff40;
          background: #ffffff12;
        }

        .admin-signout:hover {
          background: #ffffff26;
        }

        /* Header notification: solid deep green, white text */
        .admin-header-notification {
          color: #ffffff;
          border: 2px solid #0f4d2e;
          background: #17663f;
          font-weight: 800;
        }

        .admin-header-notification > svg {
          color: #ffffff;
        }

        /* Logout confirmation popup — zero blur lag, smooth GPU enter & exit */
        .admin-logout-overlay {
          position: fixed;
          inset: 0;
          z-index: 200;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(12, 18, 36, 0.72);
          will-change: opacity;
          animation: admin-logout-fade .2s cubic-bezier(.22, 1, .36, 1) both;
        }

        .admin-logout-overlay.is-closing {
          animation: admin-logout-fade-out .16s ease-in both;
        }

        .admin-logout-box {
          width: min(480px, 100%);
          padding: 30px 26px 26px;
          border: 2px solid #c19a52;
          border-radius: 20px;
          color: #141d38;
          background: #ffffff;
          box-shadow: 0 24px 60px rgba(10, 15, 30, 0.42);
          text-align: center;
          transform: translate3d(0, 0, 0);
          will-change: transform, opacity;
          animation: admin-logout-pop .24s cubic-bezier(.22, 1, .36, 1) both;
        }

        .admin-logout-box.is-closing {
          animation: admin-logout-pop-out .16s ease-in both;
        }

        .admin-logout-icon {
          width: 64px;
          height: 64px;
          display: grid;
          place-items: center;
          margin: 0 auto 16px;
          border: 2px solid #c19a52;
          border-radius: 18px;
          color: #7a5a14;
          background: #fbf0d8;
        }

        .admin-logout-box h3 {
          margin: 0 0 8px;
          color: #141d38;
          font-size: 22px;
          font-weight: 850;
        }

        .admin-logout-box p {
          margin: 0;
          color: #44506a;
          font-size: 16px;
          font-weight: 600;
          line-height: 1.6;
        }

        .admin-logout-actions {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }

        .admin-logout-actions button {
          flex: 1;
          min-height: 50px;
          padding: 0 16px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 850;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease, background .2s ease;
        }

        .admin-logout-actions button:hover {
          transform: translateY(-1px);
        }

        .admin-logout-cancel {
          border: 2px solid #c19a52;
          color: #141d38;
          background: #ffffff;
        }

        .admin-logout-cancel:hover {
          background: #fbf0d8;
        }

        .admin-logout-confirm {
          border: 2px solid #7d1212;
          color: #ffffff;
          background: #a61b1b;
          box-shadow: 0 8px 18px #a61b1b44;
        }

        .admin-logout-confirm:hover {
          background: #8f1515;
        }

        @keyframes admin-logout-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes admin-logout-fade-out {
          from { opacity: 1; }
          to { opacity: 0; }
        }

        @keyframes admin-logout-pop {
          from { opacity: 0; transform: translate3d(0, 14px, 0) scale(.95); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }

        @keyframes admin-logout-pop-out {
          from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
          to { opacity: 0; transform: translate3d(0, 8px, 0) scale(.96); }
        }

        @media(max-width: 480px) {
          .admin-logout-actions {
            flex-direction: column-reverse;
          }
        }

        /* ---------- 150% SCALE: only above 900px ---------- */
        @media (min-width: 901px) {
          .admin-shell { --admin-topbar-h: 108px; }
          .admin-topbar { height: 108px; gap: 22px; padding: 0 39px; }

          .admin-menu-btn { width: 62px; height: 62px; border-radius: 17px; }
          .admin-menu-btn svg { width: 29px; height: 29px; }

          .admin-brand { gap: 17px; font-size: 18px; letter-spacing: .9px; }
          .admin-brand-icon { width: 58px; height: 58px; border-radius: 18px; }
          .admin-brand-icon svg { width: 32px; height: 32px; }

          .admin-top-label { font-size: 17px; }
          .admin-top-avatar { width: 56px; height: 56px; font-size: 20px; }

          .admin-workspace { min-height: calc(100vh - 108px); padding: 45px; }

          .admin-sidebar-backdrop { inset: 108px 0 0; }

          .admin-sidebar { top: 108px; width: 412px; padding: 33px 22px; }
          .admin-sidebar-heading { padding: 12px 16px 20px; font-size: 15px; letter-spacing: 2.2px; }
          .admin-sidebar-nav { gap: 9px; }

          .admin-sidebar-link { gap: 18px; min-height: 70px; padding: 0 18px; border-radius: 16px; font-size: 18px; }
          .admin-sidebar-link svg { width: 27px; height: 27px; }
          .admin-sidebar-link svg:last-child { width: 21px; height: 21px; }

          .admin-sidebar-note { padding: 21px; margin: 30px 0 20px; border-radius: 20px; font-size: 16px; }
          .admin-sidebar-note strong { margin-bottom: 8px; font-size: 18px; }

          .admin-signout { gap: 16px; min-height: 66px; padding: 0 18px; border-radius: 15px; font-size: 18px; }
          .admin-signout svg { width: 26px; height: 26px; }

          .admin-header-notification { gap: 14px; max-width: 540px; padding: 14px 18px; border-radius: 15px; font-size: 16px; }
          .admin-header-notification > svg { width: 26px; height: 26px; }
          .admin-header-notification button { width: 35px; height: 35px; border-radius: 9px; }
          .admin-header-notification button svg { width: 22px; height: 22px; }

          /* Logout popup */
          .admin-logout-overlay { padding: 30px; }
          .admin-logout-box { width: min(640px, 100%); padding: 45px 42px 38px; border-radius: 28px; }
          .admin-logout-icon { width: 90px; height: 90px; margin-bottom: 24px; border-radius: 26px; }
          .admin-logout-icon svg { width: 40px; height: 40px; }
          .admin-logout-box h3 { margin-bottom: 12px; font-size: 32px; }
          .admin-logout-box p { font-size: 19px; }
          .admin-logout-actions { gap: 18px; margin-top: 36px; }
          .admin-logout-actions button { min-height: 72px; border-radius: 18px; font-size: 19px; }
        }
      `}</style>

      <header className="admin-topbar">
        <button
          className="admin-menu-btn"
          type="button"
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={sidebarOpen}
          aria-controls="admin-navigation"
        >
          {sidebarOpen ? <X size={19} /> : <Menu size={19} />}
        </button>

        <div className="admin-brand">
          <span className="admin-brand-icon">
            <ShieldCheck size={21} />
          </span>
          <span>DPP INSTITUTE OF TECHNOLOGY</span>
        </div>

<div className="admin-top-spacer" />

{headerNotification && (
  <div className="admin-header-notification">
    <CheckCircle2 size={17} />
    <span>{headerNotification.message}</span>
    <button
      type="button"
      onClick={() => setHeaderNotification(null)}
      aria-label="Dismiss notification"
    >
      <X size={15} />
    </button>
  </div>
)}

<span className="admin-top-label">Administrator Portal</span>
<div className="admin-top-avatar">A</div>
      </header>

      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="admin-navigation"
        className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
        aria-hidden={!sidebarOpen}
      >
        <div className="admin-sidebar-heading">ADMINISTRATION</div>

        <nav className="admin-sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `admin-sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
                <ChevronRight
                  size={14}
                  style={{ marginLeft: "auto" }}
                />
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-note">
            <strong>Secure administration</strong>
            Your workspace is protected by your Admin login session.
          </div>

          <button
            className="admin-signout"
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              setLogoutClosing(false);
              setLogoutConfirmOpen(true);
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-workspace">
        <Outlet />
      </main>

      {logoutConfirmOpen && (
        <div
          className={`admin-logout-overlay ${logoutClosing ? "is-closing" : ""}`}
          onClick={closeLogoutModal}
        >
          <div
            className={`admin-logout-box ${logoutClosing ? "is-closing" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-logout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-logout-icon">
              <LogOut size={26} />
            </div>

            <h3 id="admin-logout-title">Do you want to log out?</h3>
            <p>
              You will be signed out of the Administrator Portal and
              taken back to the login page.
            </p>

            <div className="admin-logout-actions">
              <button
                type="button"
                className="admin-logout-cancel"
                autoFocus
                onClick={closeLogoutModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="admin-logout-confirm"
                onClick={handleLogout}
              >
                Yes, log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
