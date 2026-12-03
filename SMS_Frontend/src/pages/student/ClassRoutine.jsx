import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getClassesForNamedDay,
  ROUTINE_DAYS,
  SECTION_NAMES,
} from "./routineData";
import api from "../../services/api";

export default function ClassRoutine() {
  const [section, setSection] = useState("Section A");
  const [dayFilter, setDayFilter] = useState("All days");
  const [courseCode, setCourseCode] = useState("MCA");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadStudentCourse = async () => {
      try {
        const response = await api.get("/student/profile");
        const profile = response.data || {};

        const detectedCourse = String(
          profile.courseId ||
            profile.courseCode ||
            profile.course?.courseId ||
            profile.course?.courseCode ||
            "MCA"
        )
          .trim()
          .toUpperCase();

        if (active) {
          setCourseCode(detectedCourse === "BCA" ? "BCA" : "MCA");
        }
      } catch (error) {
        console.error("Unable to load student course:", error);
        if (active) setCourseCode("MCA");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadStudentCourse();

    return () => {
      active = false;
    };
  }, []);

  const visibleDays = useMemo(
    () => (dayFilter === "All days" ? ROUTINE_DAYS : [dayFilter]),
    [dayFilter]
  );

  const isBCA = courseCode === "BCA";

  return (
    <div className="routine-page">
      <style>{`
        .routine-page {
          min-height: 100vh;
          padding: 32px clamp(16px, 3vw, 42px) 48px;
          color: #252c43;
          background:
            radial-gradient(circle at 5% 5%, rgba(193,154,82,.09), transparent 25%),
            radial-gradient(circle at 95% 90%, rgba(48,59,93,.07), transparent 28%),
            #f4f5f9;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        }

        .routine-wrap {
          max-width: 1500px;
          margin: 0 auto;
        }

        .routine-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 28px;
        }

        .routine-heading {
          display: flex;
          align-items: flex-start;
          gap: 15px;
        }

        .routine-heading-mark {
          width: 5px;
          min-width: 5px;
          height: 66px;
          margin-top: 5px;
          border-radius: 10px;
          background: linear-gradient(180deg, #c19a52, #8c672e);
        }

        .routine-eyebrow {
          color: #a77e36;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .routine-page h1 {
          margin: 8px 0 7px;
          color: #202945;
          font-size: clamp(25px, 3vw, 36px);
          font-weight: 850;
          letter-spacing: -1px;
        }

        .routine-intro {
          max-width: 720px;
          margin: 0;
          color: #737d94;
          font-size: 13px;
          line-height: 1.8;
        }

        .routine-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 15px;
          color: #76582d;
          background: #fff;
          border: 1.5px solid #d9c59f;
          border-radius: 10px;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
          box-shadow: 0 3px 10px rgba(32,41,69,.04);
          transition: .2s ease;
          white-space: nowrap;
        }

        .routine-back:hover {
          color: #fff;
          background: #202945;
          border-color: #202945;
          transform: translateY(-2px);
        }

        .routine-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 18px;
          margin: 28px 0 18px;
          padding: 19px 20px;
          background: #fff;
          border: 1.5px solid #d8dce6;
          border-radius: 15px;
          box-shadow: 0 5px 18px rgba(35,45,75,.055);
        }

        .routine-control-label {
          display: grid;
          gap: 8px;
          color: #626d85;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .8px;
        }

        .routine-control-label select {
          min-width: 180px;
          padding: 11px 35px 11px 13px;
          color: #303752;
          background: #fafbfe;
          border: 1.5px solid #cbd1df;
          border-radius: 9px;
          outline: none;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s ease;
        }

        .routine-control-label select:focus {
          border-color: #a77e36;
          box-shadow: 0 0 0 3px rgba(167,126,54,.12);
        }

        .routine-section-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-left: auto;
          padding: 5px;
          background: #f1f3f8;
          border: 1px solid #dce0e9;
          border-radius: 11px;
        }

        .routine-section-tabs button {
          min-width: 105px;
          padding: 10px 15px;
          color: #667089;
          background: transparent;
          border: 1px solid transparent;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }

        .routine-section-tabs button:hover:not(.active) {
          color: #202945;
          background: #fff;
          border-color: #d6dbe6;
        }

        .routine-section-tabs button.active {
          color: #fff;
          background: #202945;
          border-color: #202945;
          box-shadow: 0 3px 8px rgba(32,41,69,.18);
        }

        .routine-table-card {
          overflow: hidden;
          background: #fff;
          border: 1.5px solid #cbd1df;
          border-radius: 15px;
          box-shadow: 0 8px 26px rgba(35,45,75,.065);
        }

        .routine-table-scroll {
          overflow-x: auto;
        }

        .routine-table {
          width: 100%;
          min-width: 950px;
          border-collapse: separate;
          border-spacing: 0;
          table-layout: fixed;
        }

        .routine-table th {
          padding: 16px 13px;
          color: #fff;
          background: #202945;
          border-right: 1px solid rgba(255,255,255,.18);
          border-bottom: 2px solid #b18b4d;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: .8px;
          text-align: left;
          text-transform: uppercase;
        }

        .routine-table th:last-child {
          border-right: 0;
        }

        .routine-table th:first-child {
          width: 125px;
        }

        .routine-table th:nth-child(2) {
          width: 145px;
        }

        .routine-table th:nth-child(3) {
          width: 145px;
        }

        .routine-table th:nth-child(5) {
          width: 180px;
        }

        .routine-table th:nth-child(6) {
          width: 115px;
        }

        .routine-table td {
          padding: 15px 13px;
          vertical-align: middle;
          border-right: 1px solid #dfe3ec;
          border-bottom: 1px solid #dfe3ec;
          transition: background .15s ease;
        }

        .routine-table td:last-child {
          border-right: 0;
        }

        .routine-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .routine-table tbody tr:nth-child(even) td:not(.routine-day) {
          background: #fafbfe;
        }

        .routine-table tbody tr:hover td:not(.routine-day) {
          background: #f4f6fb;
        }

        .routine-day {
          color: #303954;
          background: #f0f2f7;
          border-right: 1.5px solid #cbd1df !important;
          font-size: 12px;
          font-weight: 900;
        }

        .routine-empty {
          color: #858da1;
          background: #fcfcfe;
          font-size: 12px;
          font-style: italic;
        }

        .routine-class-name {
          margin: 4px 0;
          color: #737d94;
          font-size: 11px;
          line-height: 1.6;
        }

        .routine-class-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 5px 8px;
          color: #96733d;
          font-size: 10px;
          font-weight: 700;
          line-height: 1.6;
        }

        .routine-class-code {
          display: inline-block;
          padding: 5px 8px;
          color: #303954;
          background: #f0f2f7;
          border: 1px solid #d9deea;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 900;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .routine-note {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          margin-top: 18px;
          padding: 15px 17px;
          color: #68738a;
          background: #fff;
          border: 1px solid #d8dce6;
          border-left: 4px solid #b18b4d;
          border-radius: 10px;
          box-shadow: 0 3px 12px rgba(35,45,75,.035);
          font-size: 11px;
          line-height: 1.8;
        }

        .routine-note svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: #a77e36;
        }

        .routine-loading {
          padding: 45px 20px;
          color: #737d94;
          background: #fff;
          border: 1.5px solid #d8dce6;
          border-radius: 15px;
          text-align: center;
          font-size: 13px;
          font-weight: 700;
        }

        @media(max-width: 650px) {
          .routine-page {
            padding: 22px 13px 35px;
          }

          .routine-topline {
            align-items: flex-start;
            flex-direction: column;
          }

          .routine-back {
            align-self: flex-start;
          }

          .routine-controls {
            align-items: stretch;
            flex-direction: column;
            padding: 15px;
          }

          .routine-control-label select {
            width: 100%;
          }

          .routine-section-tabs {
            margin-left: 0;
          }

          .routine-section-tabs button {
            flex: 1;
          }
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
                  .routine-page {
                    padding: 48px clamp(24px, 4.5vw, 63px) 72px;
                  }
                  .routine-wrap {
                    max-width: 2250px;
                  }
                  .routine-topline {
                    gap: 30px;
                    margin-bottom: 42px;
                  }
                  .routine-heading {
                    gap: 22.5px;
                  }
                  .routine-heading-mark {
                    width: 7.5px;
                    min-width: 7.5px;
                    height: 99px;
                    margin-top: 7.5px;
                    border-radius: 15px;
                  }
                  .routine-eyebrow {
                    font-size: 15px;
                    letter-spacing: 3px;
                  }
                  .routine-page h1 {
                    margin: 12px 0 10.5px;
                    font-size: clamp(38px, 4.5vw, 54px);
                    letter-spacing: -1.5px;
                  }
                  .routine-intro {
                    max-width: 1080px;
                    font-size: 20px;
                  }
                  .routine-back {
                    gap: 12px;
                    padding: 16.5px 22.5px;
                    border-width: 2px;
                    border-radius: 15px;
                    font-size: 16px;
                    box-shadow: 0 4.5px 15px rgba(32,41,69,.04);
                  }
                  .routine-back:hover {
                    transform: translateY(-3px);
                  }
                  .routine-controls {
                    gap: 27px;
                    margin: 42px 0 27px;
                    padding: 28.5px 30px;
                    border-width: 2px;
                    border-radius: 22.5px;
                    box-shadow: 0 7.5px 27px rgba(35,45,75,.055);
                  }
                  .routine-control-label {
                    gap: 12px;
                    font-size: 15px;
                    letter-spacing: 1.2px;
                  }
                  .routine-control-label select {
                    min-width: 270px;
                    padding: 16.5px 52.5px 16.5px 19.5px;
                    border-width: 2px;
                    border-radius: 13.5px;
                    font-size: 18px;
                  }
                  .routine-control-label select:focus {
                    box-shadow: 0 0 0 4.5px rgba(167,126,54,.12);
                  }
                  .routine-section-tabs {
                    gap: 13.5px;
                    padding: 7.5px;
                    border-width: 1.5px;
                    border-radius: 16.5px;
                  }
                  .routine-section-tabs button {
                    min-width: 157.5px;
                    padding: 15px 22.5px;
                    border-width: 1.5px;
                    border-radius: 12px;
                    font-size: 16px;
                  }
                  .routine-section-tabs button.active {
                    box-shadow: 0 4.5px 12px rgba(32,41,69,.18);
                  }
                  .routine-table-card {
                    border-width: 2px;
                    border-radius: 22.5px;
                    box-shadow: 0 12px 39px rgba(35,45,75,.065);
                  }
                  .routine-table {
                    min-width: 1425px;
                  }
                  .routine-table th {
                    padding: 24px 19.5px;
                    border-right-width: 1.5px;
                    border-bottom-width: 3px;
                    font-size: 15px;
                    letter-spacing: 1.2px;
                  }
                  .routine-table th:first-child {
                    width: 187.5px;
                  }
                  .routine-table th:nth-child(2) {
                    width: 217.5px;
                  }
                  .routine-table th:nth-child(3) {
                    width: 217.5px;
                  }
                  .routine-table th:nth-child(5) {
                    width: 270px;
                  }
                  .routine-table th:nth-child(6) {
                    width: 172.5px;
                  }
                  .routine-table td {
                    padding: 22.5px 19.5px;
                    border-right-width: 1.5px;
                    border-bottom-width: 1.5px;
                  }
                  .routine-day {
                    border-right-width: 2px;
                    font-size: 18px;
                  }
                  .routine-empty {
                    font-size: 18px;
                  }
                  .routine-class-name {
                    margin: 6px 0;
                    font-size: 16px;
                  }
                  .routine-class-meta {
                    gap: 7.5px 12px;
                    font-size: 15px;
                  }
                  .routine-class-code {
                    padding: 7.5px 12px;
                    border-width: 1.5px;
                    border-radius: 9px;
                    font-size: 16px;
                  }
                  .routine-note {
                    gap: 16.5px;
                    margin-top: 27px;
                    padding: 22.5px 25.5px;
                    border-width: 1.5px;
                    border-left-width: 6px;
                    border-radius: 15px;
                    box-shadow: 0 4.5px 18px rgba(35,45,75,.035);
                    font-size: 16px;
                  }
                  .routine-loading {
                    padding: 67.5px 30px;
                    border-width: 2px;
                    border-radius: 22.5px;
                    font-size: 20px;
                  }
          /* icons (lucide svg size attributes) scale with the page */
          .routine-page svg { zoom: 1.5; }
        }

        /* ---- UI UPGRADE - COLOUR, FONT, BORDERS, SHADOWS ---- */
        .routine-page { color: #44506a; font-weight: 500;
          background: radial-gradient(circle at 5% 5%, rgba(193,154,82,.22), transparent 30%), radial-gradient(circle at 95% 90%, rgba(70,92,160,.15), transparent 32%), linear-gradient(135deg, #fdf4e1 0%, #f7f4ee 50%, #e9eefb 100%); }
        .routine-eyebrow { color: #7a5513; font-weight: 900; }
        .routine-heading-mark { background: linear-gradient(180deg, #c19a52, #8a6218); }
        .routine-page h1 { color: #141d38; font-weight: 850; }
        .routine-intro { color: #44506a; font-weight: 500; }
        .routine-back { color: #6b4a0f; background: #fff; border: 2px solid #b3873a; font-weight: 800; box-shadow: 0 5px 14px rgba(32,41,69,.14); }
        .routine-back:hover { color: #fff; background: #202945; border-color: #202945; }
        .routine-controls { background: #fff9ec; border: 2px solid #d9bf86; box-shadow: 0 8px 24px rgba(32,41,69,.15), 0 2px 6px rgba(32,41,69,.08); }
        .routine-control-label { color: #2a3553; font-weight: 900; }
        .routine-control-label select { color: #141d38; background: #fff; border: 2px solid #b3873a; font-weight: 700; }
        .routine-control-label select:focus { border-color: #8a6218; }
        .routine-section-tabs { background: #eef1f9; border: 2px solid #b4bed4; }
        .routine-section-tabs button { color: #2a3553; font-weight: 850; }
        .routine-section-tabs button:hover:not(.active) { color: #141d38; background: #fff; border-color: #b3873a; }
        .routine-section-tabs button.active { color: #fff; background: #202945; border-color: #202945; box-shadow: 0 4px 10px rgba(32,41,69,.28); }
        .routine-table-card { background: #fff; border: 2px solid #aab5cf; box-shadow: 0 10px 30px rgba(32,41,69,.16), 0 2px 6px rgba(32,41,69,.08); }
        .routine-table th { color: #fff; background: #2a3860; border-right-color: rgba(255,255,255,.28); border-bottom-color: #c19a52; font-weight: 900; }
        .routine-table td { color: #44506a; font-weight: 600; border-right-color: #c5cde0; border-bottom-color: #c5cde0; }
        .routine-table tbody tr:nth-child(even) td:not(.routine-day) { background: #f5f7fd; }
        .routine-table tbody tr:hover td:not(.routine-day) { background: #fff4dc; }
        .routine-day { color: #141d38; background: #e8ecf7; border-right: 2px solid #aab5cf !important; font-weight: 900; }
        .routine-empty { color: #44506a; background: #fbfbfe; font-weight: 600; }
        .routine-class-name { color: #44506a; font-weight: 600; }
        .routine-class-meta { color: #6b4a0f; font-weight: 700; }
        .routine-class-code { color: #141d38; background: #fdf1d6; border: 1.5px solid #c9a35a; font-weight: 900; }
        .routine-note { color: #44506a; background: #fff9ec; border: 2px solid #d9bf86; border-left: 6px solid #b3873a; font-weight: 600; box-shadow: 0 5px 16px rgba(32,41,69,.10); }
        .routine-note svg { color: #7a5513; }
        .routine-loading { color: #2a3553; background: #fff; border: 2px solid #b4bed4; font-weight: 800; box-shadow: 0 8px 24px rgba(32,41,69,.12); }

        /* ---- UI UPGRADE - FONT + GOLD FOCUS RING ---- */
        .routine-page, .routine-page * { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .routine-page button { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .routine-page button:focus-visible,
          .routine-page a:focus-visible,
          .routine-page [role="button"]:focus-visible,
          .routine-page [tabindex]:not([tabindex="-1"]):focus-visible,
          .routine-page summary:focus-visible,
          .routine-page input:focus,
          .routine-page input:focus-visible,
          .routine-page select:focus,
          .routine-page select:focus-visible,
          .routine-page textarea:focus,
          .routine-page textarea:focus-visible { outline: 3px solid #b8862b; outline-offset: 3px; }
        .routine-page input::placeholder { color: #5b6783; opacity: 1; font-weight: 500; }

        @media (prefers-reduced-motion: reduce) {
          .routine-page, .routine-page * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
        }
      `}</style>

      <div className="routine-wrap">
        <div className="routine-topline">
          <div className="routine-heading">
            <div className="routine-heading-mark" />
            <div>
              <span className="routine-eyebrow">
                {isBCA ? "BCA DEPARTMENT" : "MCA DEPARTMENT"}
              </span>

              <h1>
                {isBCA ? "BCA Class Routine" : "MCA Class Routine"}
              </h1>

              <p className="routine-intro">
                {loading
                  ? "Loading your department timetable..."
                  : `Complete weekly timetable for ${courseCode} Sections A and B. Choose a section and a day to view the scheduled classes.`}
              </p>
            </div>
          </div>

          <Link className="routine-back" to="/student/dashboard">
            <ArrowLeft size={15} />
            Back to dashboard
          </Link>
        </div>

        {loading ? (
          <div className="routine-loading">
            Loading your department timetable...
          </div>
        ) : (
          <>
            <div className="routine-controls">
              <label className="routine-control-label">
                VIEW DAY
                <select
                  value={dayFilter}
                  onChange={(event) => setDayFilter(event.target.value)}
                >
                  <option>All days</option>
                  {ROUTINE_DAYS.map((day) => (
                    <option key={day}>{day}</option>
                  ))}
                </select>
              </label>

              <div className="routine-section-tabs" aria-label="Choose section">
                {SECTION_NAMES.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={section === item ? "active" : ""}
                    aria-pressed={section === item}
                    onClick={() => setSection(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="routine-table-card">
              <div className="routine-table-scroll">
                <table className="routine-table">
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Time</th>
                      <th>Course</th>
                      <th>Details</th>
                      <th>Faculty / Section</th>
                      <th>Room</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleDays.map((day) => {
                      const classes = getClassesForNamedDay(
                        day,
                        section,
                        courseCode
                      );

                      if (!classes.length) {
                        return (
                          <tr key={day}>
                            <td className="routine-day">{day}</td>
                            <td colSpan="5" className="routine-empty">
                              No classes scheduled.
                            </td>
                          </tr>
                        );
                      }

                      return classes.map((item, index) => (
                        <tr key={`${day}-${item.start}-${item.code}`}>
                          {index === 0 && (
                            <td
                              className="routine-day"
                              rowSpan={classes.length}
                            >
                              {day}
                            </td>
                          )}

                          <td>
                            <span className="routine-class-meta">
                              <Clock3 size={12} />
                              {item.start} – {item.end}
                            </span>
                          </td>

                          <td>
                            <strong className="routine-class-code">
                              {item.code}
                            </strong>
                          </td>

                          <td>
                            <div className="routine-class-name">
                              {item.name}
                            </div>
                          </td>

                          <td>
                            <div className="routine-class-meta">
                              {item.faculty}
                            </div>
                          </td>

                          <td>
                            <div className="routine-class-meta">
                              {item.room}
                            </div>
                          </td>
                        </tr>
                      ));
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="routine-note">
              <CalendarDays size={16} />
              <span>
                {isBCA
                  ? "This is a dummy BCA timetable for demonstration. Class codes, faculty names, timings, and rooms can be changed in routineData.js when the department provides the actual schedule."
                  : "Monday, Thursday and Friday have no classes listed in the supplied MCA timetable. Please verify elective and practical-group assignments with the department before treating this transcription as the official schedule."}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}