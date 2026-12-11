import { useParams, Link } from "react-router-dom";

const FEATURES = {
  profile: {
    title: "My Profile",
    description: "View your student profile and personal details.",
  },
  "internal-marks": {
    title: "Internal Marks",
    description: "View your continuous assessment marks.",
  },
  "university-marks": {
    title: "University Marks",
    description: "View your university examination marks.",
  },
  "course-overview": {
    title: "Course Overview",
    description: "View information about your courses.",
  },
  notices: {
    title: "Announcements",
    description: "View announcements from your department.",
  },
  payments: {
    title: "Payments",
    description: "Payment information will be available here.",
  },
  activities: {
    title: "Activities",
    description: "Student activities will be available here.",
  },
};

export default function StudentFeaturePage() {
  const { feature } = useParams();
  const page = FEATURES[feature];

  return (
    <main className="student-feature-page">
      <style>{`
        .student-feature-page {
          padding: 32px;
          color: #202b49;
          font-family: inherit;
        }

        .student-feature-card {
          max-width: 760px;
          padding: 30px;
          background: #ffffff;
          border: 1px solid #e8ebf2;
          border-radius: 18px;
          box-shadow: 0 8px 24px rgba(30, 43, 73, 0.05);
        }

        .student-feature-card h1 {
          margin: 0 0 12px;
          font-size: 28px;
        }

        .student-feature-card p {
          color: #75809a;
          line-height: 1.7;
        }

        .student-feature-back {
          display: inline-block;
          margin-top: 16px;
          color: #a97928;
          font-weight: 600;
          text-decoration: none;
        }

        .student-feature-back:hover {
          text-decoration: underline;
        }

        /* =====================================================
           UI UPGRADE  (styling only - appended last so it wins)
           Tweak: SCALE sizes are the numbers in the
           "UI UPGRADE - 150% SCALE" block below (screens > 900px).
           ===================================================== */

        @keyframes uiUpgradePop { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: scale(1); } }
        @keyframes uiUpgradeFade { from { opacity: 0; } to { opacity: 1; } }

        /* ---- UI UPGRADE - 150% SCALE (only above 900px) ---- */
        @media (min-width: 901px) {
                  .student-feature-page {
                    padding: 48px;
                  }
                  .student-feature-card {
                    max-width: 1140px;
                    padding: 45px;
                    border-width: 1.5px;
                    border-radius: 27px;
                    box-shadow: 0 12px 36px rgba(30, 43, 73, 0.05);
                  }
                  .student-feature-card h1 {
                    margin: 0 0 18px;
                    font-size: 42px;
                  }
                  .student-feature-back {
                    margin-top: 24px;
                  }
          /* icons (lucide svg size attributes) scale with the page */
          .student-feature-page svg { zoom: 1.5; }
        }

        /* ---- UI UPGRADE - COLOUR, FONT, BORDERS, SHADOWS ---- */
        .student-feature-page { color: #44506a; font-weight: 500;
          background: radial-gradient(circle at 5% 5%, rgba(193,154,82,.22), transparent 30%), linear-gradient(135deg, #fdf4e1 0%, #f7f4ee 50%, #e9eefb 100%); min-height: 100vh; }
        .student-feature-card { background: #fff; border: 2px solid #b4bed4; box-shadow: 0 10px 28px rgba(32,41,69,.16), 0 2px 6px rgba(32,41,69,.08); }
        .student-feature-card h1 { color: #141d38; font-weight: 850; }
        .student-feature-card p { color: #44506a; font-weight: 500; }
        .student-feature-back { color: #6b4a0f; font-weight: 800; }
        .student-feature-back:hover { color: #202945; }

        /* ---- UI UPGRADE - FONT + GOLD FOCUS RING ---- */
        .student-feature-page, .student-feature-page * { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .student-feature-page button { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .student-feature-page button:focus-visible,
          .student-feature-page a:focus-visible,
          .student-feature-page [role="button"]:focus-visible,
          .student-feature-page [tabindex]:not([tabindex="-1"]):focus-visible,
          .student-feature-page summary:focus-visible,
          .student-feature-page input:focus,
          .student-feature-page input:focus-visible,
          .student-feature-page select:focus,
          .student-feature-page select:focus-visible,
          .student-feature-page textarea:focus,
          .student-feature-page textarea:focus-visible { outline: 3px solid #b8862b; outline-offset: 3px; }
        .student-feature-page input::placeholder { color: #5b6783; opacity: 1; font-weight: 500; }

        @media (prefers-reduced-motion: reduce) {
          .student-feature-page, .student-feature-page * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
        }
      `}</style>

      <section className="student-feature-card">
        <h1>{page?.title || "Student Portal"}</h1>

        <p>
          {page?.description ||
            "This section is not available yet."}
        </p>

        <p>
          This page is a placeholder until its student-specific
          functionality is connected.
        </p>

        <Link
          className="student-feature-back"
          to="/student/dashboard"
        >
          ← Back to Dashboard
        </Link>
      </section>
    </main>
  );
}
