import { Link } from "react-router-dom";
import {
  Users,
  GraduationCap,
  CalendarDays,
  ArrowUpRight,
  ShieldCheck,
  KeyRound,
  BookPlus,
  ListTodo,
  Sparkles,
  Check,
} from "lucide-react";

const ADMIN_CARDS = [
  {
    title: "Student Section",
    description:
      "Manage student-related administrative operations and student records.",
    features: [
      "Import student records",
      "Manage student status",
      "Add Semester Marks",
    ],
    path: "/admin/students",
    icon: GraduationCap,
    tag: "STUDENT MANAGEMENT",
    number: "01",
  },
  {
    title: "Faculty Section",
    description:
      "Manage Permanent/Regular and Visiting Faculty from one workspace.",
    features: [
      "View faculty records and status",
      "Add and update Visiting Faculty",
      "Import or deactivate Regular Faculty",
    ],
    path: "/admin/faculty",
    icon: Users,
    tag: "FACULTY MANAGEMENT",
    number: "02",
  },
  {
    title: "Update Password",
    description:
      "Secure your administrator account by updating your login password.",
    features: [
      "Verify your current password",
      "Set a new password",
      "Confirm your password securely",
    ],
    path: "/admin/password",
    icon: KeyRound,
    tag: "ACCOUNT SECURITY",
    number: "03",
  },
  {
    title: "Subject Section",
    description:
      "View, import, update, and deactivate subjects for the department.",
    features: [
      "View the subject directory",
      "Import and update subjects using Excel",
      "Deactivate subjects using subject IDs",
    ],
    path: "/admin/subjects",
    icon: BookPlus,
    tag: "SUBJECT MANAGEMENT",
    number: "04",
  },
  {
    title: "To-Do List",
    description:
      "Track and manage your personal admin tasks in one place.",
    features: [
      "Create and edit your own tasks",
      "Mark tasks pending or completed",
      "Set priority and due dates",
    ],
    path: "/admin/todo-list",
    icon: ListTodo,
    tag: "PERSONAL TASKS",
    number: "05",
  },
];

export default function AdminDashboard() {
  const today = new Date();

  const dateLabel = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const dayNum = today.getDate();
  const shortMonth = today.toLocaleDateString("en-IN", { month: "short" });

  return (
    <div className="ad-hub">
      <style>{`
        /* Restored original Navy / Gold / Cream palette with zero lag.
           Bento grid layout kept clean & responsive; no backdrop blur or heavy loops. */
        .ad-hub {
          --navy-deep: #061b5c;
          --navy: #202945;
          --navy-mid: #354365;
          --gold: #c19a52;
          --gold-light: #e6c47f;
          --gold-pale: #fbf4e7;
          --gold-border: #d8c397;
          --gold-ink: #a27c37;
          --cream: #fbf4e7;
          --white: #ffffff;
          --ink: #202945;
          --muted: #666f85;
          --rule: rgba(32, 41, 69, 0.1);

          width: 100%;
          max-width: 1640px;
          margin: 0 auto;
          color: var(--ink);
        }
        .ad-hub *, .ad-hub *::before, .ad-hub *::after { box-sizing: border-box; }
        .ad-hub a { text-decoration: none; color: inherit; }

        /* Executive Split Top Row: Heading + Glass Date Badge */
        .ad-hub-top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 26px;
        }
        .ad-hub-kicker {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 12px;
          padding: 6px 14px;
          border-radius: 999px;
          background: rgba(193, 154, 82, 0.14);
          border: 1px solid rgba(193, 154, 82, 0.42);
          color: var(--gold-ink);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }
        .ad-hub-top h1 {
          margin: 0;
          color: var(--navy-deep);
          font-size: clamp(32px, 3.6vw, 52px);
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -0.025em;
        }
        .ad-hub-sub {
          margin: 10px 0 0;
          color: var(--muted);
          font-size: clamp(16px, 1.15vw, 19px);
          line-height: 1.65;
          max-width: 620px;
        }

        .ad-date-pill {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 18px 12px 12px;
          border-radius: 16px;
          background: #fbf4e7;
          border: 1px solid #d8c397;
          box-shadow: 0 6px 18px rgba(32, 41, 69, 0.06);
        }
        .ad-date-badge {
          width: 52px;
          height: 52px;
          border-radius: 13px;
          display: grid;
          place-content: center;
          text-align: center;
          background: linear-gradient(135deg, #202945, #354365);
          color: #e6c47f;
          line-height: 1.05;
        }
        .ad-date-badge b { font-size: 21px; font-weight: 800; }
        .ad-date-badge span { font-size: 10px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.9; }
        .ad-date-meta small { display: block; color: #a27c37; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; }
        .ad-date-meta strong { display: block; margin-top: 3px; color: #202945; font-size: 15.5px; font-weight: 700; }

        /* Hero Command Banner — restored original navy gradient */
        .ad-command-hero {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1.25fr auto;
          align-items: center;
          gap: 28px;
          padding: clamp(26px, 3.2vw, 38px);
          margin-bottom: 30px;
          border-radius: 22px;
          color: #fff;
          background: linear-gradient(110deg, #202945 0%, #354365 100%);
          border: 1px solid #d8c39755;
          box-shadow: 0 14px 34px rgba(32, 41, 69, 0.18);
        }
        .ad-command-hero::before {
          display: none;
        }
        .ad-command-hero::after {
          content: "";
          position: absolute;
          width: 260px;
          height: 260px;
          right: -70px;
          top: -130px;
          border-radius: 50%;
          border: 1px solid #ffffff22;
          box-shadow: 0 0 0 28px #ffffff07, 0 0 0 58px #ffffff05;
          pointer-events: none;
        }
        .ad-hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #e6c47f;
          font-size: 12.5px;
          font-weight: 800;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }
        .ad-command-hero h2 {
          margin: 9px 0 7px;
          color: #fff;
          font-size: clamp(26px, 2.8vw, 38px);
          line-height: 1.12;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .ad-command-hero p {
          margin: 0;
          color: #c2c9d8;
          font-size: clamp(15px, 1.1vw, 17.5px);
          line-height: 1.65;
          max-width: 580px;
        }

        .ad-hero-stat {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 22px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid #e6c47f55;
        }
        .ad-hero-stat-icon {
          width: 54px;
          height: 54px;
          border-radius: 15px;
          display: grid;
          place-items: center;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid #e6c47f66;
          color: #e6c47f;
        }
        .ad-hero-stat b { display: block; font-size: 30px; line-height: 1; color: #fff; font-weight: 800; }
        .ad-hero-stat span { display: block; margin-top: 5px; font-size: 11px; font-weight: 800; letter-spacing: 0.14em; color: #e6c47f; text-transform: uppercase; }

        /* Section Header */
        .ad-sec-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 20px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--rule);
        }
        .ad-sec-head h2 {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0;
          color: #061b5c;
          font-size: clamp(20px, 1.7vw, 24px);
          font-weight: 800;
        }
        .ad-sec-head h2::before {
          content: "";
          width: 5px;
          height: 22px;
          border-radius: 6px;
          background: #c19a52;
        }
        .ad-sec-head span {
          padding: 6px 14px;
          border-radius: 999px;
          background: #fbf4e7;
          border: 1px solid #d8c397;
          color: #a27c37;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.1em;
        }

        /* Fixed-position 5-option grid with smooth bouncy CSS Grid expansion */
        .ad-bento {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 1.4vw, 20px);
        }
        .ad-row {
          display: grid;
          gap: clamp(10px, 1.4vw, 20px);
          width: 100%;
          align-items: stretch;
          transition: grid-template-columns 0.56s cubic-bezier(0.34, 1.38, 0.42, 1);
        }
        .ad-row-1 { grid-template-columns: 1.35fr 1fr; }
        .ad-row-2 { grid-template-columns: 1fr 1fr 1fr; }

        .ad-tile {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: clamp(235px, 23vw, 300px);
          padding: clamp(16px, 1.9vw, 26px);
          border-radius: clamp(15px, 1.5vw, 20px);
          overflow: hidden;
          background: #ffffff;
          border: 1.5px solid #e6decb;
          box-shadow: 0 8px 20px rgba(32, 41, 69, 0.07);
          color: #202945;
          contain: layout style paint;
          transform: translate3d(0, 0, 0);
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
          transition:
            transform 0.44s cubic-bezier(0.34, 1.48, 0.48, 1),
            border-color 0.24s ease,
            opacity 0.26s ease;
        }
        .ad-tile::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: 4px;
          background: linear-gradient(90deg, #202945, #c19a52);
          opacity: 0.9;
        }

        /* PC Hover (works down to 680px / ~60% PC window width):
           Single-pass bouncy grid-template-columns expansion along exact fixed areas */
        @media (hover: hover) and (pointer: fine) and (min-width: 680px) {
          .ad-row-1:has(> .ad-tile:nth-child(1):hover) {
            grid-template-columns: 2.2fr 0.8fr;
          }
          .ad-row-1:has(> .ad-tile:nth-child(2):hover) {
            grid-template-columns: 0.8fr 2.2fr;
          }
          .ad-row-2:has(> .ad-tile:nth-child(1):hover) {
            grid-template-columns: 2fr 0.72fr 0.72fr;
          }
          .ad-row-2:has(> .ad-tile:nth-child(2):hover) {
            grid-template-columns: 0.72fr 2fr 0.72fr;
          }
          .ad-row-2:has(> .ad-tile:nth-child(3):hover) {
            grid-template-columns: 0.72fr 0.72fr 2fr;
          }
          .ad-row:has(.ad-tile:hover) .ad-tile:not(:hover) {
            opacity: 0.8;
            border-color: #dde1ea;
          }
          .ad-tile:hover {
            transform: translate3d(0, -3px, 0);
            border-color: #c19a52;
            opacity: 1;
          }
          .ad-tile:active {
            transform: translate3d(0, 0, 0) scale(0.985);
            transition-duration: 0.14s;
          }
        }

        /* Android / Touch View: smooth elastic tap press */
        @media (hover: none), (pointer: coarse), (max-width: 679px) {
          .ad-tile:active {
            transform: scale(0.975);
            border-color: #c19a52;
            transition-duration: 0.12s;
          }
        }

        .ad-tile:focus-visible { outline: 3px solid #c19a52; outline-offset: 3px; }

        /* Featured top cards stay in original crisp palette (cream-gold tint on 02, subtle navy edge on 01) */
        .ad-tile.is-navy {
          min-height: 325px;
          padding: 30px;
          background: linear-gradient(145deg, #ffffff 0%, #f5f7fc 100%);
          border-color: #d6dbe8;
          color: #202945;
        }
        .ad-tile.is-navy h3 { color: #202945; font-size: clamp(24px, 2vw, 30px); }
        .ad-tile.is-navy > p { color: #666f85; }
        .ad-tile.is-navy .ad-tile-tag { color: #a27c37; }
        .ad-tile.is-navy .ad-tile-num { color: rgba(32, 41, 69, 0.08); }
        .ad-tile.is-navy .ad-tile-icon {
          background: #202945;
          color: #e6c47f;
          border-color: #202945;
        }
        .ad-tile.is-navy li { color: #364059; }
        .ad-tile.is-navy li svg { color: #a27c37; }
        .ad-tile.is-navy .ad-tile-cta {
          background: #202945;
          color: #e6c47f;
          border-color: #202945;
        }

        .ad-tile.is-gold {
          min-height: 325px;
          padding: 30px;
          background: linear-gradient(145deg, #fffdf8 0%, #fbf4e7 100%);
          border-color: #d8c397;
          color: #202945;
        }
        .ad-tile.is-gold h3 { color: #202945; font-size: clamp(24px, 2vw, 30px); }
        .ad-tile.is-gold > p { color: #6b6352; }
        .ad-tile.is-gold .ad-tile-tag { color: #a27c37; }
        .ad-tile.is-gold .ad-tile-num { color: rgba(162, 124, 55, 0.12); }
        .ad-tile.is-gold .ad-tile-icon {
          background: #fbf4e7;
          color: #a27c37;
          border-color: #d8c397;
        }
        .ad-tile.is-gold li { color: #3b3830; }
        .ad-tile.is-gold li svg { color: #a27c37; }
        .ad-tile.is-gold .ad-tile-cta {
          background: #c19a52;
          color: #ffffff;
          border-color: #c19a52;
        }

        .ad-tile-head {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 22px;
        }
        .ad-tile-icon {
          width: 58px;
          height: 58px;
          border-radius: 16px;
          display: grid;
          place-items: center;
          background: var(--gold-pale);
          border: 1px solid rgba(193, 154, 82, 0.45);
          color: var(--gold-ink);
        }
        .ad-tile-tag {
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.12em;
          color: var(--gold-ink);
          text-transform: uppercase;
        }
        .ad-tile-num {
          position: absolute;
          right: 22px;
          bottom: 12px;
          font-size: 98px;
          font-weight: 900;
          line-height: 0.85;
          color: rgba(32, 41, 69, 0.05);
          pointer-events: none;
        }
        .ad-tile h3 {
          position: relative;
          z-index: 1;
          margin: 0 0 10px;
          color: var(--navy-deep);
          font-size: clamp(22px, 1.7vw, 27px);
          line-height: 1.2;
          font-weight: 800;
        }
        .ad-tile > p {
          position: relative;
          z-index: 1;
          margin: 0;
          color: var(--muted);
          font-size: 15.5px;
          line-height: 1.62;
        }
        .ad-tile ul {
          position: relative;
          z-index: 1;
          display: grid;
          gap: 10px;
          padding: 0;
          margin: 20px 0 24px;
          list-style: none;
        }
        .ad-tile li {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--ink);
          font-size: 15px;
          font-weight: 600;
          line-height: 1.4;
        }
        .ad-tile li svg { flex-shrink: 0; color: var(--gold-ink); }

        .ad-tile-cta {
          position: relative;
          z-index: 1;
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 13px 18px;
          border-radius: 13px;
          background: var(--cream);
          border: 1px solid rgba(193, 154, 82, 0.42);
          color: var(--navy-deep);
          font-size: 14.5px;
          font-weight: 800;
        }

        /* Footer Note */
        .ad-note {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px 22px;
          margin-top: 26px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(193, 154, 82, 0.36);
          color: var(--muted);
          font-size: 15px;
          line-height: 1.55;
        }
        .ad-note svg { flex-shrink: 0; color: var(--gold-ink); }
        .ad-note strong { color: var(--navy-deep); }

        /* Responsive: crisp 60% PC window (680px–1120px) + single column phone (<680px) */
        @media (max-width: 1120px) and (min-width: 680px) {
          .ad-tile.is-navy, .ad-tile.is-gold { min-height: 270px; padding: clamp(16px, 2vw, 26px); }
          .ad-tile-icon { width: 44px; height: 44px; border-radius: 13px; }
          .ad-tile-tag { font-size: 10px; letter-spacing: 0.08em; }
          .ad-tile h3, .ad-tile.is-navy h3, .ad-tile.is-gold h3 { font-size: clamp(16px, 1.7vw, 22px); }
          .ad-tile > p { font-size: clamp(12.5px, 1.15vw, 14.5px); }
          .ad-tile li { font-size: clamp(12px, 1.05vw, 14px); }
          .ad-tile-num { font-size: 64px; }
          .ad-tile-cta { padding: 10px 13px; font-size: 13px; }
          .ad-tile ul { margin: 14px 0 16px; gap: 7px; }
          .ad-command-hero { padding: 22px 24px; gap: 18px; }
          .ad-hero-stat { padding: 12px 16px; gap: 12px; }
          .ad-hero-stat-icon { width: 44px; height: 44px; }
          .ad-hero-stat b { font-size: 24px; }
        }
        @media (max-width: 679px) {
          .ad-command-hero { grid-template-columns: 1fr; }
          .ad-hero-stat { justify-self: start; }
          .ad-row-1, .ad-row-2 { grid-template-columns: 1fr; gap: 14px; }
          .ad-tile, .ad-tile.is-navy, .ad-tile.is-gold { min-height: auto; padding: 22px; }
          .ad-date-pill { width: 100%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ad-hub, .ad-row, .ad-tile, .ad-tile::before, .ad-tile-icon, .ad-tile-cta svg {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <div className="ad-hub-top">
        <div>
          <p className="ad-hub-kicker">
            <ShieldCheck size={14} />
            ADMINISTRATION WORKSPACE
          </p>
          <h1>Admin Portal Overview</h1>
          <p className="ad-hub-sub">
            Manage your department&apos;s academic and administrative operations
            from one place.
          </p>
        </div>

        <div className="ad-date-pill">
          <div className="ad-date-badge">
            <b>{dayNum}</b>
            <span>{shortMonth}</span>
          </div>
          <div className="ad-date-meta">
            <small>TODAY</small>
            <strong>{dateLabel}</strong>
          </div>
        </div>
      </div>

      <section className="ad-command-hero">
        <div>
          <span className="ad-hero-eyebrow">
            <Sparkles size={14} />
            WELCOME TO YOUR WORKSPACE
          </span>
          <h2>Good to see you, Admin.</h2>
          <p>
            Select a section below to continue managing department operations.
          </p>
        </div>

        <div className="ad-hero-stat">
          <div className="ad-hero-stat-icon">
            <ShieldCheck size={28} />
          </div>
          <div>
            <b>05</b>
            <span>WORKSPACES</span>
          </div>
        </div>
      </section>

      <div className="ad-sec-head">
        <h2>Administration Sections</h2>
        <span>05 WORKSPACES</span>
      </div>

      <div className="ad-bento">
        {[ADMIN_CARDS.slice(0, 2), ADMIN_CARDS.slice(2)].map((rowCards, rowIdx) => (
          <div
            key={rowIdx}
            className={`ad-row ad-row-${rowIdx + 1}`}
          >
            {rowCards.map((card, idx) => {
              const i = rowIdx === 0 ? idx : idx + 2;
              const Icon = card.icon;
              const spanClass =
                i === 0 ? "ad-span-7" : i === 1 ? "ad-span-5" : "ad-span-4";
              const toneClass =
                i === 0 ? "is-navy" : i === 1 ? "is-gold" : "";

              return (
                <Link
                  to={card.path}
                  className={`ad-tile ${spanClass} ${toneClass}`}
                  key={card.path}
                >
                  <div className="ad-tile-head">
                    <div className="ad-tile-icon">
                      <Icon size={25} />
                    </div>
                    <span className="ad-tile-tag">{card.tag}</span>
                  </div>

                  <span className="ad-tile-num" aria-hidden="true">
                    {card.number}
                  </span>

                  <h3>{card.title}</h3>
                  <p>{card.description}</p>

                  <ul>
                    {card.features.map((feature) => (
                      <li key={feature}>
                        <Check size={16} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <span className="ad-tile-cta">
                    <span>Open section</span>
                    <ArrowUpRight size={18} />
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="ad-note">
        <CalendarDays size={20} />
        <span>
          <strong>Administration:</strong> Use the navigation menu to move
          between the dashboard and the different management sections.
        </span>
      </div>
    </div>
  );
}
