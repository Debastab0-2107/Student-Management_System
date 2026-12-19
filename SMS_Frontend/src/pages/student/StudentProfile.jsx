import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  CalendarDays,
  Phone,
  Users,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  Pencil,
  Check,
  X,
  LoaderCircle,
  AlertCircle,
  GraduationCap,
  BookOpen,
  BadgeCheck,
} from "lucide-react";

import api from "../../services/api";
import { clearAuthSession } from "../../services/auth";
import { useStudentLayout } from "../../components/layout/StudentLayout";

// ======================================================
// DEFAULT PROFILE DATA
// ======================================================

const EMPTY_PROFILE = {
  studentId: "",
  universityRollNo: "",
  universityRegistrationNo: "",
  name: "",
  phoneNumber: "",
  email: "",
  dateOfBirth: "",
  courseId: "",
  sessionId: "",
  fatherName: "",
  fatherPhoneNumber: "",
  motherName: "",
  motherPhoneNumber: "",
  mustChangePassword: false,
};

// ======================================================
// PASSWORD VALIDATION RULES
// ======================================================

const PASSWORD_RULES = [
  {
    label: "At least 8 characters",
    test: (value) => value.length >= 8,
  },
  {
    label: "At least one uppercase letter (A-Z)",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    label: "At least one lowercase letter (a-z)",
    test: (value) => /[a-z]/.test(value),
  },
  {
    label: "At least one number (0-9)",
    test: (value) => /\d/.test(value),
  },
  {
    label: "At least one special character (@ . - _)",
    test: (value) => /[@._-]/.test(value),
  },
];

// ======================================================
// HELPER FUNCTIONS
// ======================================================

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getPhoneError(value) {
  if (!value) return "";

  if (/[^0-9]/.test(value)) {
    return "Only numbers are allowed.";
  }

  if (value.length > 10) {
    return "Phone number cannot exceed 10 digits.";
  }

  if (value.length < 10) {
    return `Phone number must contain exactly 10 digits. ${
      10 - value.length
    } more digit(s) required.`;
  }

  return "";
}

// ======================================================
// PROFILE INFORMATION FIELD
// ======================================================

function ProfileField({
  label,
  value,
  icon: Icon,
  readOnly = false,
  emptyValue = "Not provided",
}) {
  const isEmpty = !value || String(value).trim() === "";

  // Only editable fields receive the missing-data warning.
  const needsUpdate = !readOnly && isEmpty;

  return (
    <div
      className={`sp-detail ${
        needsUpdate ? "sp-detail-missing" : ""
      }`}
    >
      <div className="sp-detail-icon">
        <Icon size={19} strokeWidth={1.9} />
      </div>

      <div className="sp-detail-content">
        <span className="sp-detail-label">{label}</span>

        <span
          className={`sp-detail-value ${
            isEmpty ? "sp-value-empty" : ""
          }`}
        >
          {value || emptyValue}
        </span>
      </div>

      {readOnly && (
        <span className="sp-readonly">
          Fixed
        </span>
      )}

      {needsUpdate && (
        <span className="sp-missing-badge">
          <AlertCircle size={11} />
          Update
        </span>
      )}
    </div>
  );
}

// ======================================================
// PROFILE UPDATE FORM FIELD
// ======================================================

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  warning = "",
  inputMode,
}) {
  const isEmpty = !value || String(value).trim() === "";

  return (
    <label className="sp-form-field">
      <span className="sp-form-label">
        {label}
      </span>

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        placeholder={
          placeholder || `Enter ${label.toLowerCase()}`
        }
        inputMode={inputMode}
        aria-invalid={Boolean(warning)}
        className={[
          warning ? "sp-input-invalid" : "",
          isEmpty ? "sp-input-empty" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        autoComplete="off"
      />

      {warning && (
        <span className="sp-field-warning" role="alert">
          <AlertCircle size={13} />
          {warning}
        </span>
      )}
    </label>
  );
}

// ======================================================
// MAIN STUDENT PROFILE COMPONENT
// ======================================================

export default function StudentProfile() {
  const { notify } = useStudentLayout();

  const [profile, setProfile] = useState(EMPTY_PROFILE);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [activeModal, setActiveModal] = useState("");

  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // --------------------------------------------------
  // PROFILE FORM
  // --------------------------------------------------

  const [profileForm, setProfileForm] = useState({
    email: "",
    dateOfBirth: "",
    fatherName: "",
    fatherPhoneNumber: "",
    motherName: "",
    motherPhoneNumber: "",
  });

  // --------------------------------------------------
  // PASSWORD FORM
  // --------------------------------------------------

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // --------------------------------------------------
  // PHONE VALIDATION
  // --------------------------------------------------

  const fatherPhoneWarning = getPhoneError(
    profileForm.fatherPhoneNumber
  );

  const motherPhoneWarning = getPhoneError(
    profileForm.motherPhoneNumber
  );

  // --------------------------------------------------
  // LIVE PASSWORD VALIDATION
  // --------------------------------------------------

  const passwordRules = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(passwordForm.newPassword),
  }));

  const allPasswordRulesPassed = passwordRules.every(
    (rule) => rule.passed
  );

  const passwordsMatch =
    passwordForm.confirmPassword.length > 0 &&
    passwordForm.newPassword === passwordForm.confirmPassword;

  // ==================================================
  // LOAD STUDENT PROFILE
  // ==================================================

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoading(true);
        setPageError("");

        const response = await api.get("/student/profile");

        if (!active) return;

        const data = response.data || {};

        setProfile({
          ...EMPTY_PROFILE,
          ...data,
        });

        setProfileForm({
          email: data.email || "",
          dateOfBirth: data.dateOfBirth || "",
          fatherName: data.fatherName || "",
          fatherPhoneNumber: data.fatherPhoneNumber || "",
          motherName: data.motherName || "",
          motherPhoneNumber: data.motherPhoneNumber || "",
        });
      } catch (error) {
        if (!active) return;

        if (
          error?.response?.status === 401 ||
          error?.response?.status === 403
        ) {
          clearAuthSession();

          window.location.href = "/login/student";
          return;
        }

        setPageError(getErrorMessage(error));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  // ==================================================
  // SUCCESS NOTIFICATION
  // ==================================================

  useEffect(() => {
    if (!successMessage) return;

    const timer = window.setTimeout(() => {
      setActiveModal("");
      setSuccessMessage("");
      setModalError("");

      notify(successMessage);
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [successMessage, notify]);

  // ==================================================
  // OPEN PROFILE UPDATE MODAL
  // ==================================================

  function openProfileModal() {
    setProfileForm({
      email: profile.email || "",
      dateOfBirth: profile.dateOfBirth || "",
      fatherName: profile.fatherName || "",
      fatherPhoneNumber: profile.fatherPhoneNumber || "",
      motherName: profile.motherName || "",
      motherPhoneNumber: profile.motherPhoneNumber || "",
    });

    setModalError("");
    setSuccessMessage("");

    setActiveModal("profile");
  }

  // ==================================================
  // OPEN PASSWORD MODAL
  // ==================================================

  function openPasswordModal() {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowPasswords({
      current: false,
      new: false,
      confirm: false,
    });

    setModalError("");
    setSuccessMessage("");

    setActiveModal("password");
  }

  // ==================================================
  // CLOSE MODAL
  // ==================================================

  function closeModal() {
    if (saving || successMessage) return;

    setActiveModal("");
    setModalError("");
  }

  // ==================================================
  // HANDLE PROFILE FORM CHANGE
  // ==================================================

  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ==================================================
  // HANDLE PASSWORD FORM CHANGE
  // ==================================================

  function handlePasswordChange(event) {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ==================================================
  // UPDATE PROFILE
  // ==================================================

  async function submitProfile(event) {
    event.preventDefault();

    setModalError("");

    // Validate father's phone number.
    if (
      profileForm.fatherPhoneNumber &&
      !/^\d{10}$/.test(
        profileForm.fatherPhoneNumber
      )
    ) {
      setModalError(
        "Please enter a valid father's phone number containing exactly 10 digits."
      );

      return;
    }

    // Validate mother's phone number.
    if (
      profileForm.motherPhoneNumber &&
      !/^\d{10}$/.test(
        profileForm.motherPhoneNumber
      )
    ) {
      setModalError(
        "Please enter a valid mother's phone number containing exactly 10 digits."
      );

      return;
    }

    try {
      setSaving(true);

      const payload = {
        email: profileForm.email.trim(),
        dateOfBirth: profileForm.dateOfBirth,
        fatherName: profileForm.fatherName.trim(),
        fatherPhoneNumber:
          profileForm.fatherPhoneNumber.trim(),
        motherName: profileForm.motherName.trim(),
        motherPhoneNumber:
          profileForm.motherPhoneNumber.trim(),
      };

      const response = await api.put(
        "/student/profile",
        payload
      );

      const updatedProfile = response.data || {
        ...profile,
        ...payload,
      };

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }));

      setProfileForm({
        email: updatedProfile.email || "",
        dateOfBirth: updatedProfile.dateOfBirth || "",
        fatherName: updatedProfile.fatherName || "",
        fatherPhoneNumber:
          updatedProfile.fatherPhoneNumber || "",
        motherName: updatedProfile.motherName || "",
        motherPhoneNumber:
          updatedProfile.motherPhoneNumber || "",
      });

      setSuccessMessage(
        "Your profile has been updated successfully."
      );
    } catch (error) {
      setModalError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // ==================================================
  // CHANGE PASSWORD
  // ==================================================

  async function submitPassword(event) {
    event.preventDefault();

    setModalError("");

    if (!passwordForm.currentPassword.trim()) {
      setModalError(
        "Please enter your current password."
      );

      return;
    }

    if (!passwordForm.newPassword) {
      setModalError(
        "Please enter your new password."
      );

      return;
    }

    if (!allPasswordRulesPassed) {
      setModalError(
        "Please satisfy all the password requirements before continuing."
      );

      return;
    }

    if (
      passwordForm.newPassword ===
      passwordForm.currentPassword
    ) {
      setModalError(
        "Your new password must be different from your current password."
      );

      return;
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      setModalError(
        "The new password and confirmation do not match."
      );

      return;
    }

    try {
      setSaving(true);

      await api.put("/student/password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSuccessMessage(
        "Your password has been changed successfully."
      );
    } catch (error) {
      setModalError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  // ==================================================
  // SHOW / HIDE PASSWORD
  // ==================================================

  function togglePassword(field) {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  }

  // ==================================================
  // LOADING SCREEN
  // ==================================================

  if (loading) {
    return (
      <main className="sp-page">
        <ProfileStyles />

        <div className="sp-loading">
          <div className="sp-loading-icon">
            <LoaderCircle
              className="sp-spinner"
              size={32}
            />
          </div>

          <h2>Loading your profile</h2>

          <p>
            Please wait while we retrieve your details.
          </p>
        </div>
      </main>
    );
  }

  // ==================================================
  // MAIN PAGE
  // ==================================================

  return (
    <main className="sp-page">
      <ProfileStyles />

      {/* Background decorations */}

      <div className="sp-background-circle sp-circle-one" />
      <div className="sp-background-circle sp-circle-two" />
      <div className="sp-background-circle sp-circle-three" />

      <div className="sp-container">

        {/* Back button */}

        <Link
          to="/student/dashboard"
          className="sp-back"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        {/* Page heading */}

        <header className="sp-heading">
          <div className="sp-heading-icon">
            <UserRound size={25} />
          </div>

          <div className="sp-heading-text">
            <span className="sp-eyebrow">
              STUDENT PORTAL
            </span>

            <h1>My Profile</h1>

            <p>
              View your personal information and manage
              your account securely.
            </p>
          </div>
        </header>

        {/* Error message */}

        {pageError && (
          <div
            className="sp-page-error"
            role="alert"
          >
            <AlertCircle size={18} />

            <span>{pageError}</span>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        )}

        {!pageError && (
          <>

            {/* ====================================== */}
            {/* STUDENT IDENTITY BANNER                */}
            {/* ====================================== */}

            <section className="sp-identity-card">
              <div className="sp-avatar">
                <UserRound size={31} />
              </div>

              <div className="sp-identity-text">
                <span className="sp-identity-label">
                  STUDENT ACCOUNT
                </span>

                <h2>
                  {profile.name || "Student"}
                </h2>

                <p>
                  Student ID:{" "}
                  {profile.studentId || "Not available"}
                </p>
              </div>

              <div className="sp-verified">
                <span className="sp-status-dot" />

                <ShieldCheck size={15} />

                Authenticated
              </div>
            </section>

            {/* ====================================== */}
            {/* RESPONSIVE PROFILE CONTENT GRID         */}
            {/* ====================================== */}
            <div className="sp-content-grid">

            {/* ====================================== */}
            {/* PERSONAL DETAILS                       */}
            {/* ====================================== */}

            <section className="sp-section sp-personal-section">
              <div className="sp-section-heading">

                <div className="sp-section-title-group">
                  <div className="sp-section-heading-icon">
                    <UserRound size={18} />
                  </div>

                  <div>
                    <span className="sp-section-kicker">
                      PERSONAL INFORMATION
                    </span>

                    <h2>Personal details</h2>

                    <p>
                      Your personal and contact information.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="sp-primary-button"
                  onClick={openProfileModal}
                >
                  <Pencil size={15} />

                  Update Profile
                </button>
              </div>

              <div className="sp-details-grid">

                <ProfileField
                  label="Full name"
                  value={profile.name}
                  icon={UserRound}
                  readOnly
                />

                <ProfileField
                  label="Date of birth"
                  value={profile.dateOfBirth}
                  icon={CalendarDays}
                />

                <ProfileField
                  label="Email address"
                  value={profile.email}
                  icon={Mail}
                />

                <ProfileField
                  label="Phone number"
                  value={profile.phoneNumber}
                  icon={Phone}
                  readOnly
                />

              </div>
            </section>

            {/* ====================================== */}
            {/* ACADEMIC DETAILS                      */}
            {/* ====================================== */}

            <section className="sp-section sp-academic-section">
              <div className="sp-section-heading">

                <div className="sp-section-title-group">
                  <div className="sp-section-heading-icon">
                    <GraduationCap size={19} />
                  </div>

                  <div>
                    <span className="sp-section-kicker">
                      ACADEMIC & UNIVERSITY DETAILS
                    </span>

                    <h2>
                      Academic details
                    </h2>

                    <p>
                      University registration and course
                      information.
                    </p>
                  </div>
                </div>

                <div className="sp-fixed-label">
                  <ShieldCheck size={14} />

                  Authority managed
                </div>
              </div>

              <div className="sp-details-grid">

                <ProfileField
                  label="University Roll No."
                  value={profile.universityRollNo}
                  icon={ShieldCheck}
                  readOnly
                  emptyValue="-"
                />

                <ProfileField
                  label="University Registration No."
                  value={profile.universityRegistrationNo}
                  icon={ShieldCheck}
                  readOnly
                  emptyValue="-"
                />

                <ProfileField
                  label="Student ID"
                  value={profile.studentId}
                  icon={BadgeCheck}
                  readOnly
                />

                <ProfileField
                  label="Course ID"
                  value={profile.courseId}
                  icon={BookOpen}
                  readOnly
                />

                <ProfileField
                  label="Academic Session ID"
                  value={profile.sessionId}
                  icon={CalendarDays}
                  readOnly
                />

              </div>
            </section>

            {/* ====================================== */}
            {/* PARENT / GUARDIAN DETAILS              */}
            {/* ====================================== */}

            <section className="sp-section sp-family-section">
              <div className="sp-section-heading">

                <div className="sp-section-title-group">
                  <div className="sp-section-heading-icon">
                    <Users size={19} />
                  </div>

                  <div>
                    <span className="sp-section-kicker">
                      FAMILY INFORMATION
                    </span>

                    <h2>
                      Parent / Guardian details
                    </h2>

                    <p>
                      Contact information for your parents
                      or guardians.
                    </p>
                  </div>
                </div>

              </div>

              <div className="sp-details-grid">

                <ProfileField
                  label="Father's name"
                  value={profile.fatherName}
                  icon={UserRound}
                />

                <ProfileField
                  label="Father's phone number"
                  value={profile.fatherPhoneNumber}
                  icon={Phone}
                />

                <ProfileField
                  label="Mother's name"
                  value={profile.motherName}
                  icon={UserRound}
                />

                <ProfileField
                  label="Mother's phone number"
                  value={profile.motherPhoneNumber}
                  icon={Phone}
                />

              </div>
            </section>

            {/* ====================================== */}
            {/* PASSWORD & SECURITY                    */}
            {/* ====================================== */}

            <section className="sp-security-card sp-security-section">

              <div className="sp-security-icon">
                <LockKeyhole size={23} />
              </div>

              <div className="sp-security-content">

                <span className="sp-section-kicker">
                  SECURITY & SYSTEM
                </span>

                <h2>
                  Password & security
                </h2>

                <p>
                  Keep your student account secure by
                  using a strong, private password.
                </p>

                {profile.mustChangePassword && (
                  <span className="sp-password-reminder">
                    <AlertCircle size={13} />

                    Please change your initial password.
                  </span>
                )}

              </div>

              <div className="sp-security-status">

                <span className="sp-security-status-label">
                  Account Status
                </span>

                <span className="sp-active-status">
                  <span className="sp-status-dot" />

                  ACTIVE
                </span>

              </div>

              <button
                type="button"
                className="sp-secondary-button"
                onClick={openPasswordModal}
              >
                <LockKeyhole size={15} />

                Update Password
              </button>

            </section>

            </div>{/* end sp-content-grid */}

          </>
        )}

      </div>

      {/* ================================================= */}
      {/* MODALS                                             */}
      {/* ================================================= */}

      {activeModal && (
        <div
          className="sp-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeModal();
            }
          }}
        >
          <section
            className="sp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sp-modal-title"
          >

            {!successMessage ? (
              <>

                {/* Modal heading */}

                <div className="sp-modal-header">

                  <div className="sp-modal-heading-icon">
                    {activeModal === "profile" ? (
                      <UserRound size={22} />
                    ) : (
                      <LockKeyhole size={22} />
                    )}
                  </div>

                  <button
                    type="button"
                    className="sp-modal-close"
                    onClick={closeModal}
                    disabled={saving}
                    aria-label="Close dialog"
                  >
                    <X size={19} />
                  </button>

                  <span className="sp-section-kicker">
                    {activeModal === "profile"
                      ? "PERSONAL INFORMATION"
                      : "ACCOUNT SECURITY"}
                  </span>

                  <h2 id="sp-modal-title">
                    {activeModal === "profile"
                      ? "Update your profile"
                      : "Change your password"}
                  </h2>

                  <p>
                    {activeModal === "profile"
                      ? "Make changes to your editable personal information."
                      : "Verify your current password before setting a new one."}
                  </p>

                </div>

                {/* Modal error */}

                {modalError && (
                  <div
                    className="sp-modal-error"
                    role="alert"
                  >
                    <AlertCircle size={16} />

                    {modalError}
                  </div>
                )}

                {/* ====================================== */}
                {/* PROFILE UPDATE FORM                    */}
                {/* ====================================== */}

                {activeModal === "profile" ? (
                  <form onSubmit={submitProfile}>

                    <div className="sp-form-grid">

                      <FormField
                        label="Email address"
                        name="email"
                        type="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        placeholder="example@email.com"
                      />

                      <FormField
                        label="Date of birth"
                        name="dateOfBirth"
                        type="date"
                        value={profileForm.dateOfBirth}
                        onChange={handleProfileChange}
                      />

                      <FormField
                        label="Father's name"
                        name="fatherName"
                        value={profileForm.fatherName}
                        onChange={handleProfileChange}
                      />

                      <FormField
                        label="Father's phone number"
                        name="fatherPhoneNumber"
                        type="tel"
                        inputMode="numeric"
                        value={profileForm.fatherPhoneNumber}
                        onChange={handleProfileChange}
                        placeholder="Enter 10-digit phone number"
                        warning={fatherPhoneWarning}
                      />

                      <FormField
                        label="Mother's name"
                        name="motherName"
                        value={profileForm.motherName}
                        onChange={handleProfileChange}
                      />

                      <FormField
                        label="Mother's phone number"
                        name="motherPhoneNumber"
                        type="tel"
                        inputMode="numeric"
                        value={profileForm.motherPhoneNumber}
                        onChange={handleProfileChange}
                        placeholder="Enter 10-digit phone number"
                        warning={motherPhoneWarning}
                      />

                    </div>

                    {/* Profile form buttons */}

                    <div className="sp-modal-actions">

                      <button
                        type="button"
                        className="sp-cancel-button"
                        onClick={closeModal}
                        disabled={saving}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="sp-submit-button"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <LoaderCircle
                              className="sp-spinner"
                              size={16}
                            />

                            Saving...
                          </>
                        ) : (
                          <>
                            <Check size={16} />

                            Save Changes
                          </>
                        )}
                      </button>

                    </div>

                  </form>
                ) : (

                  /* ====================================== */
                  /* PASSWORD UPDATE FORM                  */
                  /* ====================================== */

                  <form onSubmit={submitPassword}>

                    <div className="sp-password-fields">

                      <PasswordField
                        label="Current password"
                        name="currentPassword"
                        value={passwordForm.currentPassword}
                        visible={showPasswords.current}
                        onChange={handlePasswordChange}
                        onToggle={() =>
                          togglePassword("current")
                        }
                      />

                      <PasswordField
                        label="New password"
                        name="newPassword"
                        value={passwordForm.newPassword}
                        visible={showPasswords.new}
                        onChange={handlePasswordChange}
                        onToggle={() =>
                          togglePassword("new")
                        }
                      />

                      {/* Live password validation */}

                      <div className="sp-password-rules">

                        <p className="sp-password-rules-title">
                          Password requirements
                        </p>

                        <div className="sp-password-rule-list">

                          {passwordRules.map(
                            (rule, index) => (
                              <div
                                className={`sp-password-rule ${
                                  rule.passed
                                    ? "sp-password-rule-passed"
                                    : ""
                                }`}
                                key={index}
                              >
                                <span className="sp-password-rule-icon">
                                  {rule.passed ? (
                                    <Check size={13} />
                                  ) : (
                                    <X size={13} />
                                  )}
                                </span>

                                <span>
                                  {rule.label}
                                </span>
                              </div>
                            )
                          )}

                        </div>

                      </div>

                      <PasswordField
                        label="Confirm new password"
                        name="confirmPassword"
                        value={passwordForm.confirmPassword}
                        visible={showPasswords.confirm}
                        onChange={handlePasswordChange}
                        onToggle={() =>
                          togglePassword("confirm")
                        }
                      />

                      {/* Password match status */}

                      {passwordForm.confirmPassword.length > 0 && (
                        <div
                          className={`sp-password-match ${
                            passwordsMatch
                              ? "sp-password-match-success"
                              : "sp-password-match-error"
                          }`}
                        >
                          {passwordsMatch ? (
                            <Check size={14} />
                          ) : (
                            <X size={14} />
                          )}

                          {passwordsMatch
                            ? "Passwords match"
                            : "Passwords do not match"}
                        </div>
                      )}

                      <p className="sp-password-hint">
                        Your new password must be different
                        from your current password.
                      </p>

                    </div>

                    {/* Password form buttons */}

                    <div className="sp-modal-actions">

                      <button
                        type="button"
                        className="sp-cancel-button"
                        onClick={closeModal}
                        disabled={saving}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="sp-submit-button"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <LoaderCircle
                              className="sp-spinner"
                              size={16}
                            />

                            Updating...
                          </>
                        ) : (
                          <>
                            <LockKeyhole size={15} />

                            Update Password
                          </>
                        )}
                      </button>

                    </div>

                  </form>
                )}

              </>
            ) : (

              /* ====================================== */
              /* SUCCESS SCREEN                         */
              /* ====================================== */

              <div className="sp-success-content">

                <div className="sp-success-ring">
                  <div className="sp-success-check">
                    <Check
                      size={38}
                      strokeWidth={3}
                    />
                  </div>
                </div>

                <span className="sp-section-kicker">
                  UPDATE COMPLETED
                </span>

                <h2>
                  {activeModal === "profile"
                    ? "Profile updated!"
                    : "Password changed!"}
                </h2>

                <p className="sp-success-message">
                  {successMessage}
                </p>

                <div className="sp-success-progress">
                  <span />
                </div>

              </div>

            )}

          </section>
        </div>
      )}

    </main>
  );
}

// ======================================================
// PASSWORD FIELD COMPONENT
// ======================================================

function PasswordField({
  label,
  name,
  value,
  visible,
  onChange,
  onToggle,
}) {
  return (
    <label className="sp-form-field">

      <span className="sp-form-label">
        {label}
      </span>

      <div className="sp-password-input">

        <input
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={`Enter ${label.toLowerCase()}`}
          autoComplete="off"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={
            visible ? "Hide password" : "Show password"
          }
        >
          {visible ? (
            <EyeOff size={17} />
          ) : (
            <Eye size={17} />
          )}
        </button>

      </div>

    </label>
  );
}

// ======================================================
// PAGE STYLES
// ======================================================

function ProfileStyles() {
  return (
    <style>{`

      /* ============================================= */
      /* PAGE BACKGROUND                               */
      /* ============================================= */

      .sp-page {
        position: relative;
        min-height: 100vh;
        overflow: hidden;
        isolation: isolate;

        padding: 30px clamp(18px, 4vw, 52px) 55px;

        color: #202945;

        background:
          radial-gradient(
            ellipse at 8% 5%,
            rgba(216,223,248,.78),
            transparent 32%
          ),
          radial-gradient(
            ellipse at 92% 25%,
            rgba(193,154,82,.17),
            transparent 30%
          ),
          radial-gradient(
            ellipse at 50% 100%,
            rgba(226,231,247,.65),
            transparent 42%
          ),
          linear-gradient(
            135deg,
            #fbf4e7 0%,
            #f9f4ef 48%,
            #eef1fb 100%
          );

        font-family: inherit;
      }

      .sp-page::before {
        content: "";

        position: absolute;
        z-index: -1;
        inset: 0;

        pointer-events: none;

        opacity: .25;

        background-image:
          radial-gradient(
            rgba(48,59,93,.16) .7px,
            transparent .7px
          );

        background-size: 24px 24px;

        mask-image:
          linear-gradient(
            to bottom,
            black,
            transparent 75%
          );
      }

      /* ============================================= */
      /* BACKGROUND CIRCLES                            */
      /* ============================================= */

      .sp-background-circle {
        position: absolute;
        z-index: -1;

        pointer-events: none;

        border: 1px solid rgba(48,59,93,.1);
        border-radius: 50%;

        animation: sp-float 9s ease-in-out infinite;
      }

      .sp-circle-one {
        width: 430px;
        height: 430px;

        top: 70px;
        right: -200px;
      }

      .sp-circle-two {
        width: 290px;
        height: 290px;

        top: 145px;
        right: -130px;

        animation-delay: -3s;
      }

      .sp-circle-three {
        width: 250px;
        height: 250px;

        bottom: 25px;
        left: -145px;

        border-color: rgba(193,154,82,.2);

        animation-delay: -5s;
      }

      @keyframes sp-float {
        0%, 100% {
          transform: translateY(0);
        }

        50% {
          transform: translateY(-13px);
        }
      }

      /* ============================================= */
      /* MAIN CONTAINER                                */
      /* ============================================= */

      .sp-container {
        position: relative;
        z-index: 1;

        width: min(1120px, 100%);

        margin: 0 auto;
      }

      /* ============================================= */
      /* BACK BUTTON                                   */
      /* ============================================= */

      .sp-back {
        display: inline-flex;
        align-items: center;
        gap: 8px;

        color: #86632c;

        font-size: 12px;
        font-weight: 750;

        text-decoration: none;

        transition:
          gap .22s ease,
          color .22s ease;
      }

      .sp-back:hover {
        gap: 12px;
        color: #202945;
      }

      /* ============================================= */
      /* PAGE HEADING                                  */
      /* ============================================= */

      .sp-heading {
        display: flex;
        align-items: center;
        gap: 16px;

        margin: 28px 0 24px;

        animation: sp-rise-in .55s ease both;
      }

      .sp-heading-icon {
        display: grid;
        place-items: center;

        width: 56px;
        height: 56px;

        flex-shrink: 0;

        color: #fff;

        background:
          linear-gradient(
            145deg,
            #303b5d,
            #202945
          );

        border: 1px solid rgba(255,255,255,.3);
        border-radius: 17px;

        box-shadow:
          0 10px 25px rgba(32,41,69,.2);
      }

      .sp-eyebrow,
      .sp-section-kicker {
        display: block;

        color: #a27b37;

        font-size: 9px;
        font-weight: 850;

        letter-spacing: 1.7px;
      }

      .sp-heading h1 {
        margin: 4px 0;

        color: #202945;

        font-size: clamp(27px, 4vw, 35px);

        letter-spacing: -.8px;
      }

      .sp-heading p {
        margin: 0;

        color: #7b8296;

        font-size: 12px;
        line-height: 1.6;
      }

      /* ============================================= */
      /* STUDENT IDENTITY BANNER                       */
      /* ============================================= */

      .sp-identity-card {
        position: relative;

        display: flex;
        align-items: center;
        gap: 18px;

        overflow: hidden;

        padding: 25px 28px;

        color: #fff;

        background:
          radial-gradient(
            circle at 90% 0%,
            rgba(193,154,82,.3),
            transparent 35%
          ),
          linear-gradient(
            115deg,
            #202945,
            #303b5d
          );

        border: 1px solid rgba(255,255,255,.18);
        border-radius: 21px;

        box-shadow:
          0 15px 35px rgba(32,41,69,.16);

        animation: sp-rise-in .6s .06s ease both;
      }

      .sp-identity-card::after {
        content: "";

        position: absolute;

        width: 220px;
        height: 220px;

        top: -145px;
        right: 100px;

        border: 1px solid rgba(255,255,255,.1);
        border-radius: 50%;

        box-shadow:
          0 0 0 25px rgba(255,255,255,.025),
          0 0 0 50px rgba(255,255,255,.02);

        pointer-events: none;
      }

      .sp-avatar {
        position: relative;
        z-index: 1;

        display: grid;
        place-items: center;

        width: 62px;
        height: 62px;

        flex-shrink: 0;

        color: #f6e5c3;

        background: rgba(255,255,255,.12);

        border: 1px solid rgba(255,255,255,.22);
        border-radius: 19px;
      }

      .sp-identity-label {
        color: #d9c18f;

        font-size: 9px;
        font-weight: 800;

        letter-spacing: 1.5px;
      }

      .sp-identity-text h2 {
        margin: 5px 0;

        color: #fff;

        font-size: 21px;

        letter-spacing: -.3px;
      }

      .sp-identity-text p {
        margin: 0;

        color: #d0d5e1;

        font-size: 11px;
      }

      .sp-verified {
        position: relative;
        z-index: 1;

        display: inline-flex;
        align-items: center;
        gap: 7px;

        margin-left: auto;

        padding: 10px 14px;

        color: #e4f4e9;

        background: rgba(90,164,125,.17);

        border: 1px solid rgba(155,218,180,.25);
        border-radius: 30px;

        font-size: 10px;
        font-weight: 750;
      }

      .sp-status-dot {
        width: 7px;
        height: 7px;

        flex-shrink: 0;

        background: #49b879;

        border-radius: 50%;

        box-shadow:
          0 0 0 3px rgba(73,184,121,.12);
      }

      /* ============================================= */
      /* SECTION CARDS                                 */
      /* ============================================= */

      .sp-section {
        position: relative;

        overflow: hidden;

        margin-top: 25px;
        padding: 29px;

        background:
          linear-gradient(
            145deg,
            rgba(255,255,255,.97),
            rgba(250,251,255,.94)
          );

        border: 1px solid rgba(211,216,231,.95);
        border-radius: 22px;

        box-shadow:
          0 15px 38px rgba(32,41,69,.065),
          0 2px 7px rgba(32,41,69,.025),
          inset 0 1px 0 rgba(255,255,255,.95);

        backdrop-filter: blur(8px);

        animation: sp-rise-in .65s ease both;

        transition:
          box-shadow .3s ease,
          border-color .3s ease;
      }

      .sp-section::before {
        content: "";

        position: absolute;

        top: 0;
        left: 0;

        width: 100%;
        height: 4px;

        background:
          linear-gradient(
            90deg,
            #b58a43,
            #e5d0a7 48%,
            #303b5d
          );

        opacity: .9;
      }

      .sp-section::after {
        content: "";

        position: absolute;

        top: -115px;
        right: -90px;

        width: 250px;
        height: 250px;

        border: 1px solid rgba(193,154,82,.09);
        border-radius: 50%;

        pointer-events: none;
      }

      .sp-section:hover {
        border-color: rgba(193,154,82,.4);

        box-shadow:
          0 18px 42px rgba(32,41,69,.085),
          0 3px 9px rgba(32,41,69,.035);
      }

      .sp-section:nth-of-type(2) {
        animation-delay: .1s;
      }

      .sp-section:nth-of-type(3) {
        animation-delay: .17s;
      }

      .sp-section-heading {
        position: relative;
        z-index: 1;

        display: flex;
        align-items: center;
        justify-content: space-between;

        gap: 18px;

        margin-bottom: 24px;
      }

      .sp-section-title-group {
        display: flex;
        align-items: flex-start;
        gap: 13px;

        min-width: 0;
      }

      .sp-section-heading-icon {
        display: grid;
        place-items: center;

        width: 40px;
        height: 40px;

        flex-shrink: 0;

        color: #9b712d;

        background:
          linear-gradient(
            145deg,
            #fff8eb,
            #f8edda
          );

        border: 1px solid rgba(193,154,82,.18);
        border-radius: 12px;
      }

      .sp-section-heading h2,
      .sp-security-content h2 {
        margin: 7px 0 6px;

        color: #202945;

        font-size: 21px;
        font-weight: 800;

        letter-spacing: -.45px;
      }

      .sp-section-heading p,
      .sp-security-content p {
        margin: 0;

        color: #7d879d;

        font-size: 12px;
        line-height: 1.7;
      }

      .sp-section-kicker {
        color: #a27b37;

        font-size: 9px;
      }

      .sp-fixed-label {
        display: inline-flex;
        align-items: center;
        gap: 7px;

        padding: 9px 12px;

        color: #727d94;

        background: #f4f5f9;

        border: 1px solid #e4e7ef;
        border-radius: 9px;

        font-size: 10px;
        font-weight: 750;
      }

      /* ============================================= */
      /* DETAIL GRID                                   */
      /* ============================================= */

      .sp-details-grid {
        position: relative;
        z-index: 1;

        display: grid;

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 15px;
      }

      /* ============================================= */
      /* INDIVIDUAL DETAIL BOX                        */
      /* ============================================= */

      .sp-detail {
        position: relative;

        display: flex;
        align-items: center;
        gap: 15px;

        min-width: 0;
        min-height: 86px;

        padding: 17px 19px;

        overflow: hidden;

        background:
          linear-gradient(
            115deg,
            #ffffff 0%,
            #f9faff 100%
          );

        border: 1px solid #e2e7f1;
        border-left: 3px solid rgba(193,154,82,.75);

        border-radius: 15px;

        box-shadow:
          0 4px 12px rgba(32,41,69,.035),
          inset 0 1px 0 rgba(255,255,255,.9);

        transition:
          transform .25s ease,
          box-shadow .25s ease,
          border-color .25s ease,
          background .25s ease;

        animation: sp-card-in .5s ease both;
      }

      .sp-detail::after {
        content: "";

        position: absolute;

        right: -35px;
        bottom: -48px;

        width: 100px;
        height: 100px;

        background:
          radial-gradient(
            circle,
            rgba(193,154,82,.09),
            transparent 70%
          );

        border-radius: 50%;

        opacity: 0;

        transition: opacity .25s ease;

        pointer-events: none;
      }

      .sp-detail:hover {
        transform: translateY(-3px);

        border-color: rgba(193,154,82,.55);
        border-left-color: #a77c35;

        background:
          linear-gradient(
            115deg,
            #fff,
            #f8f9ff
          );

        box-shadow:
          0 10px 22px rgba(32,41,69,.075),
          0 2px 5px rgba(193,154,82,.07);
      }

      .sp-detail:hover::after {
        opacity: 1;
      }

      /* ============================================= */
      /* MISSING EDITABLE DATA - RED BORDER            */
      /* ============================================= */

      .sp-detail-missing {
        background:
          linear-gradient(
            115deg,
            #fffafa,
            #fff5f5
          );

        border: 1px solid #e66a6a;
        border-left: 4px solid #dc4545;

        box-shadow:
          0 3px 12px rgba(220,69,69,.07),
          0 0 0 2px rgba(220,69,69,.06);
      }

      .sp-detail-missing:hover {
        border-color: #d83f3f;
        border-left-color: #c92e2e;

        background:
          linear-gradient(
            115deg,
            #fffafa,
            #fff1f1
          );

        box-shadow:
          0 8px 20px rgba(220,69,69,.12),
          0 0 0 2px rgba(220,69,69,.07);
      }

      .sp-detail-missing .sp-detail-icon {
        color: #c84242;

        background:
          linear-gradient(
            145deg,
            #fff0f0,
            #ffe3e3
          );

        border-color: #f4cccc;
      }

      .sp-detail-missing .sp-detail-label {
        color: #a64b4b;
      }

      .sp-detail-missing .sp-detail-value {
        color: #c13f3f;
      }

      .sp-detail-missing .sp-value-empty {
        font-weight: 750;
      }

      .sp-missing-badge {
        position: relative;
        z-index: 1;

        display: inline-flex;
        align-items: center;
        gap: 4px;

        flex-shrink: 0;

        padding: 5px 7px;

        color: #b93636;

        background: #ffeded;

        border: 1px solid #f5cccc;
        border-radius: 20px;

        font-size: 9px;
        font-weight: 800;
      }

      /* ============================================= */
      /* DETAIL ICON                                  */
      /* ============================================= */

      .sp-detail-icon {
        position: relative;
        z-index: 1;

        display: grid;
        place-items: center;

        width: 47px;
        height: 47px;

        flex-shrink: 0;

        color: #9b712d;

        background:
          linear-gradient(
            145deg,
            #fff8eb,
            #f8edda
          );

        border: 1px solid rgba(193,154,82,.18);
        border-radius: 14px;

        box-shadow:
          0 3px 9px rgba(193,154,82,.07);

        transition:
          transform .25s ease,
          background .25s ease,
          color .25s ease;
      }

      .sp-detail:hover .sp-detail-icon {
        color: #fff;

        background:
          linear-gradient(
            145deg,
            #b58a43,
            #96702f
          );

        transform: scale(1.05);
      }

      .sp-detail-missing:hover .sp-detail-icon {
        color: #fff;

        background:
          linear-gradient(
            145deg,
            #e06464,
            #c93a3a
          );
      }

      /* ============================================= */
      /* DETAIL CONTENT                                */
      /* ============================================= */

      .sp-detail-content {
        position: relative;
        z-index: 1;

        display: flex;
        flex: 1;

        flex-direction: column;
        gap: 7px;

        min-width: 0;
      }

      .sp-detail-label {
        color: #7e879c;

        font-size: 11px;
        font-weight: 550;

        letter-spacing: .1px;
      }

      .sp-detail-value {
        overflow-wrap: anywhere;

        color: #26324f;

        font-size: 14px;
        font-weight: 800;

        line-height: 1.4;

        letter-spacing: -.15px;
      }

      .sp-value-empty {
        color: #9299a9;
        font-weight: 650;
      }

      /* ============================================= */
      /* FIXED BADGE                                   */
      /* ============================================= */

      .sp-readonly {
        position: relative;
        z-index: 1;

        align-self: center;

        flex-shrink: 0;

        padding: 5px 9px;

        color: #7c8497;

        background: #f0f2f7;

        border: 1px solid #e7eaf1;
        border-radius: 20px;

        font-size: 9px;
        font-weight: 800;

        letter-spacing: .2px;
      }

      /* ============================================= */
      /* BUTTONS                                       */
      /* ============================================= */

      .sp-primary-button,
      .sp-secondary-button,
      .sp-submit-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;

        padding: 12px 17px;

        color: #fff;

        background: #202945;

        border: 1px solid #202945;
        border-radius: 11px;

        font-size: 11px;
        font-weight: 750;

        cursor: pointer;

        transition:
          transform .22s ease,
          box-shadow .22s ease,
          background .22s ease;
      }

      .sp-primary-button:hover,
      .sp-submit-button:hover {
        background: #303b5d;

        box-shadow:
          0 8px 19px rgba(32,41,69,.2);

        transform: translateY(-2px);
      }

      .sp-primary-button:active,
      .sp-secondary-button:active,
      .sp-submit-button:active {
        transform: translateY(0);
      }

      /* ============================================= */
      /* SECURITY CARD                                 */
      /* ============================================= */

      .sp-security-card {
        display: flex;
        align-items: center;
        gap: 18px;

        margin-top: 25px;
        padding: 24px 27px;

        background:
          radial-gradient(
            circle at 95% 0%,
            rgba(193,154,82,.12),
            transparent 32%
          ),
          linear-gradient(
            110deg,
            rgba(216,223,248,.75),
            rgba(255,255,255,.96)
          );

        border: 1px solid #dfe4f1;
        border-radius: 20px;

        box-shadow:
          0 10px 27px rgba(32,41,69,.05);

        transition:
          box-shadow .25s ease,
          transform .25s ease;

        animation: sp-rise-in .65s .25s ease both;
      }

      .sp-security-card:hover {
        transform: translateY(-2px);

        box-shadow:
          0 14px 30px rgba(32,41,69,.08);
      }

      .sp-security-icon {
        display: grid;
        place-items: center;

        width: 52px;
        height: 52px;

        flex-shrink: 0;

        color: #9b7738;

        background: #fff;

        border: 1px solid #e8eaf2;
        border-radius: 15px;

        box-shadow:
          0 4px 12px rgba(32,41,69,.06);
      }

      .sp-security-content {
        flex: 1;
        min-width: 0;
      }

      .sp-security-content h2 {
        font-size: 19px;
      }

      .sp-password-reminder {
        display: inline-flex;
        align-items: center;
        gap: 6px;

        margin-top: 9px;
        padding: 6px 9px;

        color: #94651e;

        background: #fff6e6;

        border: 1px solid #f1e1c1;
        border-radius: 7px;

        font-size: 10px;
        font-weight: 750;
      }

      .sp-security-status {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 6px;

        flex-shrink: 0;
      }

      .sp-security-status-label {
        color: #777f91;
        font-size: 9px;
      }

      .sp-active-status {
        display: inline-flex;
        align-items: center;
        gap: 6px;

        padding: 7px 10px;

        color: #278354;

        background: #eaf7ef;

        border: 1px solid #d3efde;
        border-radius: 20px;

        font-size: 10px;
        font-weight: 850;
      }

      .sp-secondary-button {
        color: #303b5d;

        background: #fff;

        border-color: #dfe3ef;
      }

      .sp-secondary-button:hover {
        background: #f8f9fd;

        box-shadow:
          0 6px 15px rgba(32,41,69,.09);

        transform: translateY(-2px);
      }

      /* ============================================= */
      /* LOADING                                       */
      /* ============================================= */

      .sp-loading {
        position: relative;
        z-index: 1;

        display: grid;

        min-height: 65vh;

        place-content: center;
        justify-items: center;

        gap: 12px;

        color: #68728a;

        text-align: center;
      }

      .sp-loading-icon {
        display: grid;
        place-items: center;

        width: 70px;
        height: 70px;

        color: #303b5d;

        background: rgba(255,255,255,.75);

        border: 1px solid #e3e7f1;
        border-radius: 20px;

        box-shadow:
          0 8px 25px rgba(32,41,69,.07);
      }

      .sp-loading h2 {
        margin: 0;

        color: #303b5d;

        font-size: 18px;
      }

      .sp-loading p {
        margin: 0;

        font-size: 12px;
      }

      .sp-spinner {
        animation: sp-spin .9s linear infinite;
      }

      @keyframes sp-spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* ============================================= */
      /* ERROR MESSAGES                                */
      /* ============================================= */

      .sp-page-error,
      .sp-modal-error {
        display: flex;
        align-items: center;
        gap: 9px;

        padding: 13px 15px;

        color: #9c3d3d;

        background: #fff4f3;

        border: 1px solid #f1d5d2;
        border-radius: 11px;

        font-size: 11px;
      }

      .sp-page-error button {
        margin-left: auto;

        color: #8c3939;

        background: transparent;

        border: 0;

        font-weight: 800;

        cursor: pointer;
      }

      /* ============================================= */
      /* MODAL BACKDROP                                */
      /* ============================================= */

      .sp-modal-backdrop {
        position: fixed;
        inset: 0;

        z-index: 300;

        display: grid;
        place-items: center;

        overflow-y: auto;

        padding: 22px;

        background: rgba(18,25,44,.62);

        backdrop-filter: blur(8px);

        animation: sp-fade-in .2s ease both;
      }

      /* ============================================= */
      /* MODAL                                         */
      /* ============================================= */

      .sp-modal {
        width: min(620px, 100%);

        max-height: min(90vh, 850px);

        overflow-y: auto;

        padding: 29px;

        background: #fff;

        border: 1px solid rgba(255,255,255,.8);
        border-radius: 22px;

        box-shadow:
          0 25px 90px rgba(12,19,39,.3);

        animation:
          sp-modal-in .28s cubic-bezier(.2,.8,.2,1) both;
      }

      .sp-modal-header {
        position: relative;

        margin-bottom: 22px;
      }

      .sp-modal-heading-icon {
        display: grid;
        place-items: center;

        width: 45px;
        height: 45px;

        margin-bottom: 15px;

        color: #9b7738;

        background: #fbf4e7;

        border: 1px solid #f0e3c9;
        border-radius: 14px;
      }

      .sp-modal-close {
        position: absolute;

        top: 0;
        right: 0;

        display: grid;
        place-items: center;

        width: 36px;
        height: 36px;

        color: #747d91;

        background: #f5f6f9;

        border: 1px solid #eceef3;
        border-radius: 10px;

        cursor: pointer;

        transition:
          background .2s ease,
          transform .2s ease;
      }

      .sp-modal-close:hover {
        background: #eceef5;
        transform: rotate(5deg);
      }

      .sp-modal-close:disabled {
        opacity: .5;
        cursor: not-allowed;
      }

      .sp-modal-header h2 {
        margin: 7px 0;

        color: #202945;

        font-size: 23px;
      }

      .sp-modal-header p {
        margin: 0;

        color: #81899c;

        font-size: 11px;
        line-height: 1.7;
      }

      /* ============================================= */
      /* FORM GRID                                     */
      /* ============================================= */

      .sp-form-grid {
        display: grid;

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 16px;
      }

      .sp-form-field {
        display: flex;
        flex-direction: column;
        gap: 8px;

        min-width: 0;

        color: #46506b;

        font-size: 10px;
        font-weight: 750;
      }

      .sp-form-label {
        color: #46506b;
      }

      .sp-form-field input {
        width: 100%;
        min-width: 0;

        height: 45px;

        padding: 0 13px;

        color: #303a57;

        background: #fbfcff;

        border: 1px solid #e3e7f0;
        border-radius: 10px;

        outline: none;

        font: inherit;
        font-size: 11px;
        font-weight: 500;

        transition:
          border .2s ease,
          box-shadow .2s ease,
          background .2s ease;
      }

      .sp-form-field input:hover {
        border-color: #cbd2e2;
      }

      .sp-form-field input:focus {
        background: #fff;

        border-color: #b89555;

        box-shadow:
          0 0 0 3px rgba(193,154,82,.14);
      }

      /* Empty fields in the update form */

      .sp-form-field input.sp-input-empty {
        border-color: #e7b4b4;
        background: #fffafa;
      }

      .sp-form-field input.sp-input-empty:focus {
        border-color: #b89555;
        background: #fff;
      }

      /* Phone validation warnings */

      .sp-form-field input.sp-input-invalid {
        border-color: #d85b5b;
        background: #fffafa;

        box-shadow:
          0 0 0 2px rgba(216,91,91,.08);
      }

      .sp-form-field input.sp-input-invalid:focus {
        border-color: #d85b5b;

        box-shadow:
          0 0 0 3px rgba(216,91,91,.12);
      }

      .sp-field-warning {
        display: flex;
        align-items: flex-start;
        gap: 5px;

        color: #c04444;

        font-size: 10px;
        font-weight: 600;

        line-height: 1.5;
      }

      .sp-field-warning svg {
        flex-shrink: 0;

        margin-top: 1px;
      }

      /* ============================================= */
      /* PASSWORD INPUT                                */
      /* ============================================= */

      .sp-password-fields {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .sp-password-input {
        position: relative;
      }

      .sp-password-input input {
        padding-right: 44px;
      }

      .sp-password-input button {
        position: absolute;

        top: 50%;
        right: 10px;

        display: grid;
        place-items: center;

        padding: 4px;

        color: #858da0;

        background: transparent;

        border: 0;

        transform: translateY(-50%);

        cursor: pointer;
      }

      .sp-password-hint {
        margin: -4px 0 0;

        color: #858da0;

        font-size: 10px;
        line-height: 1.6;
      }

      /* ============================================= */
      /* PASSWORD RULES                                */
      /* ============================================= */

      .sp-password-rules {
        margin-top: -5px;

        padding: 15px 16px;

        background: #f8f9fc;

        border: 1px solid #e7eaf2;
        border-radius: 12px;
      }

      .sp-password-rules-title {
        margin: 0 0 12px;

        color: #303b5d;

        font-size: 11px;
        font-weight: 800;
      }

      .sp-password-rule-list {
        display: grid;

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 10px 13px;
      }

      .sp-password-rule {
        display: flex;
        align-items: center;
        gap: 8px;

        color: #a04b4b;

        font-size: 10px;
        font-weight: 600;

        line-height: 1.4;

        transition: color .2s ease;
      }

      .sp-password-rule-icon {
        display: grid;
        place-items: center;

        width: 19px;
        height: 19px;

        flex-shrink: 0;

        color: #b64d4d;

        background: #fff0ef;

        border-radius: 50%;
      }

      .sp-password-rule-passed {
        color: #278354;
      }

      .sp-password-rule-passed
      .sp-password-rule-icon {
        color: #fff;

        background: #43a875;
      }

      /* ============================================= */
      /* PASSWORD MATCH STATUS                         */
      /* ============================================= */

      .sp-password-match {
        display: flex;
        align-items: center;
        gap: 7px;

        margin-top: -7px;

        font-size: 10px;
        font-weight: 700;
      }

      .sp-password-match-success {
        color: #278354;
      }

      .sp-password-match-error {
        color: #c04444;
      }

      /* ============================================= */
      /* MODAL ERROR                                   */
      /* ============================================= */

      .sp-modal-error {
        margin-bottom: 17px;
      }

      /* ============================================= */
      /* MODAL BUTTONS                                 */
      /* ============================================= */

      .sp-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;

        margin-top: 25px;
        padding-top: 18px;

        border-top: 1px solid #eff0f4;
      }

      .sp-cancel-button {
        padding: 11px 16px;

        color: #626b80;

        background: #f5f6f9;

        border: 1px solid #e8eaf0;
        border-radius: 10px;

        font-size: 11px;
        font-weight: 750;

        cursor: pointer;

        transition: background .2s ease;
      }

      .sp-cancel-button:hover {
        background: #eceef4;
      }

      .sp-submit-button:disabled {
        opacity: .65;
        cursor: wait;
        transform: none;
      }

      /* ============================================= */
      /* SUCCESS SCREEN                                */
      /* ============================================= */

      .sp-success-content {
        display: flex;
        flex-direction: column;

        align-items: center;
        justify-content: center;

        min-height: 330px;

        padding: 20px 10px;

        text-align: center;

        animation: sp-success-in .3s ease both;
      }

      .sp-success-ring {
        display: grid;
        place-items: center;

        width: 104px;
        height: 104px;

        margin-bottom: 24px;

        background: #eaf7ef;

        border: 1px solid #d5efdf;
        border-radius: 50%;

        animation:
          sp-ring-pop .45s cubic-bezier(.2,.8,.2,1) both;
      }

      .sp-success-check {
        display: grid;
        place-items: center;

        width: 67px;
        height: 67px;

        color: #fff;

        background: #48a878;

        border-radius: 50%;

        box-shadow:
          0 7px 20px rgba(72,168,120,.27);

        animation:
          sp-check-pop .45s .12s cubic-bezier(.2,.8,.2,1) both;
      }

      .sp-success-content h2 {
        margin: 9px 0 7px;

        color: #202945;

        font-size: 24px;
      }

      .sp-success-content p {
        max-width: 360px;

        margin: 0;

        color: #7e8799;

        font-size: 11px;
        line-height: 1.7;
      }

      .sp-success-progress {
        width: 145px;
        height: 3px;

        margin-top: 25px;

        overflow: hidden;

        background: #edf0f3;

        border-radius: 10px;
      }

      .sp-success-progress span {
        display: block;

        width: 100%;
        height: 100%;

        background: #48a878;

        transform-origin: left;

        animation: sp-progress  0.4s linear both;
      }

      /* ============================================= */
      /* ANIMATIONS                                    */
      /* ============================================= */

      @keyframes sp-rise-in {
        from {
          opacity: 0;
          transform: translateY(13px);
        }

        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes sp-card-in {
        from {
          opacity: 0;
          transform: translateY(8px);
        }

        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @keyframes sp-fade-in {
        from {
          opacity: 0;
        }

        to {
          opacity: 1;
        }
      }

      @keyframes sp-modal-in {
        from {
          opacity: 0;
          transform: translateY(18px) scale(.97);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      @keyframes sp-success-in {
        from {
          opacity: 0;
          transform: scale(.97);
        }

        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes sp-ring-pop {
        from {
          opacity: 0;
          transform: scale(.65);
        }

        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes sp-check-pop {
        from {
          opacity: 0;
          transform: scale(.35) rotate(-35deg);
        }

        to {
          opacity: 1;
          transform: scale(1) rotate(0);
        }
      }

      @keyframes sp-progress {
        from {
          transform: scaleX(0);
        }

        to {
          transform: scaleX(1);
        }
      }

      /* ============================================= */
      /* TABLET                                        */
      /* ============================================= */

      @media(max-width: 900px) {

        .sp-details-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .sp-security-card {
          flex-wrap: wrap;
        }

        .sp-security-content {
          flex: 1;
          min-width: 180px;
        }

      }

      /* ============================================= */
      /* MOBILE                                        */
      /* ============================================= */

      @media(max-width: 700px) {

        .sp-page {
          padding: 22px 15px 40px;
        }

        .sp-section {
          padding: 22px 19px;
        }

        .sp-section-heading {
          align-items: flex-start;
          flex-direction: column;
        }

        .sp-identity-card {
          flex-wrap: wrap;
          padding: 19px;
        }

        .sp-verified {
          margin-left: 0;
        }

        .sp-security-card {
          align-items: flex-start;
          flex-wrap: wrap;
          padding: 20px;
        }

        .sp-security-content {
          min-width: calc(100% - 75px);
        }

        .sp-secondary-button {
          margin-left: 70px;
        }

        .sp-security-status {
          align-items: flex-start;
          margin-left: 70px;
        }

      }

      /* ============================================= */
      /* SMALL MOBILE                                  */
      /* ============================================= */

      @media(max-width: 520px) {

        .sp-details-grid,
        .sp-form-grid {
          grid-template-columns: 1fr;
        }

        .sp-detail {
          min-height: 79px;
          padding: 14px;
        }

        .sp-detail-value {
          font-size: 13px;
        }

        .sp-detail-icon {
          width: 43px;
          height: 43px;
        }

        .sp-modal {
          padding: 21px;
        }

        .sp-modal-actions {
          flex-direction: column-reverse;
        }

        .sp-modal-actions button {
          width: 100%;
        }

        .sp-heading {
          align-items: flex-start;
        }

        .sp-heading-icon {
          width: 47px;
          height: 47px;
        }

        .sp-readonly {
          padding: 4px 6px;
          font-size: 8px;
        }

        .sp-identity-text h2 {
          font-size: 18px;
        }

        .sp-password-rule-list {
          grid-template-columns: 1fr;
        }

        .sp-fixed-label {
          font-size: 9px;
        }

      }

      /* ============================================= */
      /* VERY SMALL SCREENS                            */
      /* ============================================= */

      @media(max-width: 370px) {

        .sp-detail {
          gap: 10px;
          padding: 12px 10px;
        }

        .sp-detail-icon {
          width: 39px;
          height: 39px;
        }

        .sp-readonly {
          display: none;
        }

        .sp-missing-badge {
          padding: 4px;
          font-size: 8px;
        }

        .sp-identity-card {
          gap: 12px;
        }

      }

      /* ============================================= */
      /* REDUCE MOTION                                */
      /* ============================================= */

      @media(prefers-reduced-motion: reduce) {

        .sp-page *,
        .sp-page *::before,
        .sp-page *::after {
          animation-duration: .01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: .01ms !important;
          scroll-behavior: auto !important;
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
                  .sp-page {
                    padding: 45px clamp(27px, 6vw, 78px) 82.5px;
                  }
                  .sp-page::before {
                    background-size: 36px 36px;
                  }
                  .sp-background-circle {
                    border-width: 1.5px;
                  }
                  .sp-circle-one {
                    width: 645px;
                    height: 645px;
                    top: 105px;
                    right: -300px;
                  }
                  .sp-circle-two {
                    width: 435px;
                    height: 435px;
                    top: 217.5px;
                    right: -195px;
                  }
                  .sp-circle-three {
                    width: 375px;
                    height: 375px;
                    bottom: 37.5px;
                    left: -217.5px;
                  }
                  .sp-container {
                    width: min(1680px, 100%);
                  }
                  .sp-back {
                    gap: 12px;
                    font-size: 18px;
                  }
                  .sp-back:hover {
                    gap: 18px;
                  }
                  .sp-heading {
                    gap: 24px;
                    margin: 42px 0 36px;
                  }
                  .sp-heading-icon {
                    width: 84px;
                    height: 84px;
                    border-width: 1.5px;
                    border-radius: 25.5px;
                    box-shadow: 0 15px 37.5px rgba(32,41,69,.2);
                  }
                  .sp-eyebrow,
              .sp-section-kicker {
                    font-size: 15px;
                    letter-spacing: 2.55px;
                  }
                  .sp-heading h1 {
                    margin: 6px 0;
                    font-size: clamp(40px, 6vw, 52px);
                    letter-spacing: -1.2px;
                  }
                  .sp-heading p {
                    font-size: 18px;
                  }
                  .sp-identity-card {
                    gap: 27px;
                    padding: 37.5px 42px;
                    border-width: 1.5px;
                    border-radius: 31.5px;
                    box-shadow: 0 22.5px 52.5px rgba(32,41,69,.16);
                  }
                  .sp-identity-card::after {
                    width: 330px;
                    height: 330px;
                    top: -217.5px;
                    right: 150px;
                    border-width: 1.5px;
                    box-shadow: 0 0 0 37.5px rgba(255,255,255,.025),
                  0 0 0 75px rgba(255,255,255,.02);
                  }
                  .sp-avatar {
                    width: 93px;
                    height: 93px;
                    border-width: 1.5px;
                    border-radius: 28.5px;
                  }
                  .sp-identity-label {
                    font-size: 15px;
                    letter-spacing: 2.25px;
                  }
                  .sp-identity-text h2 {
                    margin: 7.5px 0;
                    font-size: 32px;
                    letter-spacing: -0.45px;
                  }
                  .sp-identity-text p {
                    font-size: 16px;
                  }
                  .sp-verified {
                    gap: 10.5px;
                    padding: 15px 21px;
                    border-width: 1.5px;
                    border-radius: 45px;
                    font-size: 15px;
                  }
                  .sp-status-dot {
                    width: 10.5px;
                    height: 10.5px;
                    box-shadow: 0 0 0 4.5px rgba(73,184,121,.12);
                  }
                  .sp-section {
                    margin-top: 37.5px;
                    padding: 43.5px;
                    border-width: 1.5px;
                    border-radius: 33px;
                    box-shadow: 0 22.5px 57px rgba(32,41,69,.065),
                  0 3px 10.5px rgba(32,41,69,.025),
                  inset 0 1.5px 0 rgba(255,255,255,.95);
                  }
                  .sp-section::before {
                    height: 6px;
                  }
                  .sp-section::after {
                    top: -172.5px;
                    right: -135px;
                    width: 375px;
                    height: 375px;
                    border-width: 1.5px;
                  }
                  .sp-section:hover {
                    box-shadow: 0 27px 63px rgba(32,41,69,.085),
                  0 4.5px 13.5px rgba(32,41,69,.035);
                  }
                  .sp-section-heading {
                    gap: 27px;
                    margin-bottom: 36px;
                  }
                  .sp-section-title-group {
                    gap: 19.5px;
                  }
                  .sp-section-heading-icon {
                    width: 60px;
                    height: 60px;
                    border-width: 1.5px;
                    border-radius: 18px;
                  }
                  .sp-section-heading h2,
              .sp-security-content h2 {
                    margin: 10.5px 0 9px;
                    font-size: 32px;
                    letter-spacing: -0.68px;
                  }
                  .sp-section-heading p,
              .sp-security-content p {
                    font-size: 18px;
                  }
                  .sp-section-kicker {
                    font-size: 15px;
                  }
                  .sp-fixed-label {
                    gap: 10.5px;
                    padding: 13.5px 18px;
                    border-width: 1.5px;
                    border-radius: 13.5px;
                    font-size: 15px;
                  }
                  .sp-details-grid {
                    gap: 22.5px;
                  }
                  .sp-detail {
                    gap: 22.5px;
                    min-height: 129px;
                    padding: 25.5px 28.5px;
                    border-width: 1.5px;
                    border-left-width: 4.5px;
                    border-radius: 22.5px;
                    box-shadow: 0 6px 18px rgba(32,41,69,.035),
                  inset 0 1.5px 0 rgba(255,255,255,.9);
                  }
                  .sp-detail::after {
                    right: -52.5px;
                    bottom: -72px;
                    width: 150px;
                    height: 150px;
                  }
                  .sp-detail:hover {
                    transform: translateY(-4.5px);
                    box-shadow: 0 15px 33px rgba(32,41,69,.075),
                  0 3px 7.5px rgba(193,154,82,.07);
                  }
                  .sp-detail-missing {
                    border-width: 1.5px;
                    border-left-width: 6px;
                    box-shadow: 0 4.5px 18px rgba(220,69,69,.07),
                  0 0 0 3px rgba(220,69,69,.06);
                  }
                  .sp-detail-missing:hover {
                    box-shadow: 0 12px 30px rgba(220,69,69,.12),
                  0 0 0 3px rgba(220,69,69,.07);
                  }
                  .sp-missing-badge {
                    gap: 6px;
                    padding: 7.5px 10.5px;
                    border-width: 1.5px;
                    border-radius: 30px;
                    font-size: 15px;
                  }
                  .sp-detail-icon {
                    width: 70.5px;
                    height: 70.5px;
                    border-width: 1.5px;
                    border-radius: 21px;
                    box-shadow: 0 4.5px 13.5px rgba(193,154,82,.07);
                  }
                  .sp-detail-content {
                    gap: 10.5px;
                  }
                  .sp-detail-label {
                    font-size: 16px;
                    letter-spacing: 0.15px;
                  }
                  .sp-detail-value {
                    font-size: 21px;
                    letter-spacing: -0.22px;
                  }
                  .sp-readonly {
                    padding: 7.5px 13.5px;
                    border-width: 1.5px;
                    border-radius: 30px;
                    font-size: 15px;
                    letter-spacing: 0.3px;
                  }
                  .sp-primary-button,
              .sp-secondary-button,
              .sp-submit-button {
                    gap: 12px;
                    padding: 18px 25.5px;
                    border-width: 1.5px;
                    border-radius: 16.5px;
                    font-size: 16px;
                  }
                  .sp-primary-button:hover,
              .sp-submit-button:hover {
                    box-shadow: 0 12px 28.5px rgba(32,41,69,.2);
                    transform: translateY(-3px);
                  }
                  .sp-security-card {
                    gap: 27px;
                    margin-top: 37.5px;
                    padding: 36px 40.5px;
                    border-width: 1.5px;
                    border-radius: 30px;
                    box-shadow: 0 15px 40.5px rgba(32,41,69,.05);
                  }
                  .sp-security-card:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 21px 45px rgba(32,41,69,.08);
                  }
                  .sp-security-icon {
                    width: 78px;
                    height: 78px;
                    border-width: 1.5px;
                    border-radius: 22.5px;
                    box-shadow: 0 6px 18px rgba(32,41,69,.06);
                  }
                  .sp-security-content h2 {
                    font-size: 28px;
                  }
                  .sp-password-reminder {
                    gap: 9px;
                    margin-top: 13.5px;
                    padding: 9px 13.5px;
                    border-width: 1.5px;
                    border-radius: 10.5px;
                    font-size: 15px;
                  }
                  .sp-security-status {
                    gap: 9px;
                  }
                  .sp-security-status-label {
                    font-size: 15px;
                  }
                  .sp-active-status {
                    gap: 9px;
                    padding: 10.5px 15px;
                    border-width: 1.5px;
                    border-radius: 30px;
                    font-size: 15px;
                  }
                  .sp-secondary-button:hover {
                    box-shadow: 0 9px 22.5px rgba(32,41,69,.09);
                    transform: translateY(-3px);
                  }
                  .sp-loading {
                    gap: 18px;
                  }
                  .sp-loading-icon {
                    width: 105px;
                    height: 105px;
                    border-width: 1.5px;
                    border-radius: 30px;
                    box-shadow: 0 12px 37.5px rgba(32,41,69,.07);
                  }
                  .sp-loading h2 {
                    font-size: 27px;
                  }
                  .sp-loading p {
                    font-size: 18px;
                  }
                  .sp-page-error,
              .sp-modal-error {
                    gap: 13.5px;
                    padding: 19.5px 22.5px;
                    border-width: 1.5px;
                    border-radius: 16.5px;
                    font-size: 16px;
                  }
                  .sp-modal-backdrop {
                    padding: 33px;
                  }
                  .sp-modal {
                    width: min(930px, 100%);
                    max-height: min(90vh, 1275px);
                    padding: 43.5px;
                    border-width: 1.5px;
                    border-radius: 33px;
                    box-shadow: 0 37.5px 135px rgba(12,19,39,.3);
                  }
                  .sp-modal-header {
                    margin-bottom: 33px;
                  }
                  .sp-modal-heading-icon {
                    width: 67.5px;
                    height: 67.5px;
                    margin-bottom: 22.5px;
                    border-width: 1.5px;
                    border-radius: 21px;
                  }
                  .sp-modal-close {
                    width: 54px;
                    height: 54px;
                    border-width: 1.5px;
                    border-radius: 15px;
                  }
                  .sp-modal-header h2 {
                    margin: 10.5px 0;
                    font-size: 34px;
                  }
                  .sp-modal-header p {
                    font-size: 16px;
                  }
                  .sp-form-grid {
                    gap: 24px;
                  }
                  .sp-form-field {
                    gap: 12px;
                    font-size: 15px;
                  }
                  .sp-form-field input {
                    height: 67.5px;
                    padding: 0 19.5px;
                    border-width: 1.5px;
                    border-radius: 15px;
                    font-size: 16px;
                  }
                  .sp-form-field input:focus {
                    box-shadow: 0 0 0 4.5px rgba(193,154,82,.14);
                  }
                  .sp-form-field input.sp-input-invalid {
                    box-shadow: 0 0 0 3px rgba(216,91,91,.08);
                  }
                  .sp-form-field input.sp-input-invalid:focus {
                    box-shadow: 0 0 0 4.5px rgba(216,91,91,.12);
                  }
                  .sp-field-warning {
                    gap: 7.5px;
                    font-size: 15px;
                  }
                  .sp-password-fields {
                    gap: 24px;
                  }
                  .sp-password-input input {
                    padding-right: 66px;
                  }
                  .sp-password-input button {
                    right: 15px;
                    padding: 6px;
                  }
                  .sp-password-hint {
                    margin: -6px 0 0;
                    font-size: 15px;
                  }
                  .sp-password-rules {
                    margin-top: -7.5px;
                    padding: 22.5px 24px;
                    border-width: 1.5px;
                    border-radius: 18px;
                  }
                  .sp-password-rules-title {
                    margin: 0 0 18px;
                    font-size: 16px;
                  }
                  .sp-password-rule-list {
                    gap: 15px 19.5px;
                  }
                  .sp-password-rule {
                    gap: 12px;
                    font-size: 15px;
                  }
                  .sp-password-rule-icon {
                    width: 28.5px;
                    height: 28.5px;
                  }
                  .sp-password-match {
                    gap: 10.5px;
                    margin-top: -10.5px;
                    font-size: 15px;
                  }
                  .sp-modal-error {
                    margin-bottom: 25.5px;
                  }
                  .sp-modal-actions {
                    gap: 15px;
                    margin-top: 37.5px;
                    padding-top: 27px;
                    border-top-width: 1.5px;
                  }
                  .sp-cancel-button {
                    padding: 16.5px 24px;
                    border-width: 1.5px;
                    border-radius: 15px;
                    font-size: 16px;
                  }
                  .sp-success-content {
                    min-height: 495px;
                    padding: 30px 15px;
                  }
                  .sp-success-ring {
                    width: 156px;
                    height: 156px;
                    margin-bottom: 36px;
                    border-width: 1.5px;
                  }
                  .sp-success-check {
                    width: 100.5px;
                    height: 100.5px;
                    box-shadow: 0 10.5px 30px rgba(72,168,120,.27);
                  }
                  .sp-success-content h2 {
                    margin: 13.5px 0 10.5px;
                    font-size: 36px;
                  }
                  .sp-success-content p {
                    max-width: 540px;
                    font-size: 16px;
                  }
                  .sp-success-progress {
                    width: 217.5px;
                    height: 4.5px;
                    margin-top: 37.5px;
                    border-radius: 15px;
                  }
          /* icons (lucide svg size attributes) scale with the page */
          .sp-page svg { zoom: 1.5; }
        }

        /* ---- UI UPGRADE - COLOUR, FONT, BORDERS, SHADOWS ---- */
        .sp-page { color: #44506a; font-weight: 500;
          background: radial-gradient(ellipse at 8% 5%, rgba(216,223,248,.85), transparent 32%), radial-gradient(ellipse at 92% 25%, rgba(193,154,82,.26), transparent 30%), radial-gradient(ellipse at 50% 100%, rgba(226,231,247,.75), transparent 42%), linear-gradient(135deg, #fdf4e1 0%, #f8f3ea 48%, #e9eefb 100%); }
        .sp-back { color: #6b4a0f; font-weight: 800; }
        .sp-back:hover { color: #202945; }
        .sp-heading-icon { background: linear-gradient(145deg, #3a4c82, #27355f); border: 2px solid #4a5d92; }
        .sp-eyebrow, .sp-section-kicker { color: #7a5513; font-weight: 900; }
        .sp-heading h1 { color: #141d38; font-weight: 850; }
        .sp-heading p { color: #44506a; font-weight: 500; }
        .sp-identity-card { background: radial-gradient(circle at 90% 0%, rgba(193,154,82,.36), transparent 35%), linear-gradient(115deg, #27355f, #3a4c82); border: 2px solid #4a5d92; box-shadow: 0 16px 38px rgba(32,41,69,.26); }
        .sp-avatar { color: #f9e8c0; background: rgba(255,255,255,.16); border: 1.5px solid rgba(255,255,255,.38); }
        .sp-identity-label { color: #f3d58a; font-weight: 800; }
        .sp-identity-text h2 { color: #fff; font-weight: 850; }
        .sp-identity-text p { color: #eef1fa; font-weight: 600; }
        .sp-verified { color: #fff; background: #166534; border: 2px solid #3f9a68; font-weight: 800; }
        .sp-status-dot { background: #7ee2a8; box-shadow: 0 0 0 3px rgba(126,226,168,.25); }
        .sp-section { background: #fff; border: 2px solid #b4bed4; box-shadow: 0 12px 32px rgba(32,41,69,.16), 0 2px 6px rgba(32,41,69,.08); }
        .sp-section:hover { border-color: #b3873a; box-shadow: 0 16px 38px rgba(32,41,69,.20), 0 3px 8px rgba(32,41,69,.10); }
        .sp-section-heading-icon { color: #6b4a0f; background: #fdf1d6; border: 1.5px solid #d9bf86; }
        .sp-section-heading h2, .sp-security-content h2 { color: #141d38; font-weight: 850; }
        .sp-section-heading p, .sp-security-content p { color: #44506a; font-weight: 500; }
        .sp-fixed-label { color: #2a3553; background: #eef1f9; border: 1.5px solid #b4bed4; font-weight: 800; }
        .sp-detail { background: linear-gradient(115deg, #ffffff 0%, #f5f7fd 100%); border: 2px solid #b4bed4; border-left: 4px solid #b3873a; box-shadow: 0 6px 16px rgba(32,41,69,.12); }
        .sp-detail:hover { border-color: #b3873a; border-left-color: #8a6218; background: linear-gradient(115deg, #fff, #fff9ec); box-shadow: 0 12px 26px rgba(32,41,69,.18); }
        .sp-detail-missing { background: #fff1f0; border: 2px solid #b91c1c; border-left: 5px solid #991b1b; box-shadow: 0 6px 16px rgba(185,28,28,.14); }
        .sp-detail-missing:hover { border-color: #991b1b; border-left-color: #7f1d1d; background: #ffe9e7; box-shadow: 0 12px 26px rgba(185,28,28,.20); }
        .sp-detail-missing .sp-detail-icon { color: #991b1b; background: #fee2e2; border-color: #f2a3a3; }
        .sp-detail-missing .sp-detail-label { color: #7f1d1d; }
        .sp-detail-missing .sp-detail-value { color: #991b1b; }
        .sp-detail-missing:hover .sp-detail-icon { color: #fff; background: #b91c1c; }
        .sp-missing-badge { color: #fff; background: #b91c1c; border: 1.5px solid #991b1b; font-weight: 850; }
        .sp-detail-icon { color: #6b4a0f; background: #fdf1d6; border: 1.5px solid #d9bf86; }
        .sp-detail:hover .sp-detail-icon { color: #fff; background: linear-gradient(145deg, #a37a30, #7a5513); }
        .sp-detail-label { color: #2a3553; font-weight: 800; }
        .sp-detail-value { color: #141d38; font-weight: 850; }
        .sp-value-empty { color: #44506a; font-weight: 700; }
        .sp-readonly { color: #2a3553; background: #eef1f9; border: 1.5px solid #b4bed4; font-weight: 800; }
        .sp-primary-button, .sp-secondary-button, .sp-submit-button { color: #fff; background: #202945; border: 2px solid #202945; font-weight: 850; }
        .sp-primary-button:hover, .sp-submit-button:hover { background: #2f3f6c; }
        .sp-secondary-button { color: #202945; background: #fff; border-color: #b3873a; }
        .sp-secondary-button:hover { background: #fff9ec; }
        .sp-security-card { background: linear-gradient(110deg, #e3e9fb, #ffffff); border: 2px solid #b4bed4; box-shadow: 0 10px 28px rgba(32,41,69,.15); }
        .sp-security-icon { color: #6b4a0f; background: #fff; border: 2px solid #d9bf86; }
        .sp-password-reminder { color: #5a3f0c; background: #fff4d6; border: 1.5px solid #d9bf86; font-weight: 800; }
        .sp-security-status-label { color: #44506a; font-weight: 700; }
        .sp-active-status { color: #fff; background: #166534; border: 2px solid #166534; font-weight: 850; }
        .sp-loading { color: #2a3553; font-weight: 600; }
        .sp-loading-icon { color: #27355f; background: #fff; border: 2px solid #b4bed4; }
        .sp-loading h2 { color: #141d38; font-weight: 850; }
        .sp-page-error, .sp-modal-error { color: #991b1b; background: #fff1f0; border: 2px solid #e8a3a0; font-weight: 700; }
        .sp-page-error button { color: #991b1b; font-weight: 850; }
        .sp-modal-backdrop { background: rgba(18,25,44,.72); }
        .sp-modal { background: #fff; border: 2px solid #b3873a; box-shadow: 0 25px 90px rgba(12,19,39,.45); }
        .sp-modal-heading-icon { color: #6b4a0f; background: #fdf1d6; border: 1.5px solid #d9bf86; }
        .sp-modal-close { color: #202945; background: #eef1f9; border: 2px solid #b4bed4; }
        .sp-modal-close:hover { background: #dfe5f6; }
        .sp-modal-header h2 { color: #141d38; font-weight: 850; }
        .sp-modal-header p { color: #44506a; font-weight: 500; }
        .sp-form-field { color: #2a3553; font-weight: 800; }
        .sp-form-label { color: #2a3553; }
        .sp-form-field input { color: #141d38; background: #fff; border: 2px solid #b3873a; font-weight: 600; }
        .sp-form-field input:hover { border-color: #8a6218; }
        .sp-form-field input:focus { background: #fff; border-color: #8a6218; box-shadow: none; }
        .sp-form-field input.sp-input-empty { background: #fff7f6; border-color: #b91c1c; }
        .sp-form-field input.sp-input-empty:focus { border-color: #8a6218; background: #fff; }
        .sp-form-field input.sp-input-invalid { background: #fff7f6; border-color: #b91c1c; box-shadow: none; }
        .sp-form-field input.sp-input-invalid:focus { border-color: #b91c1c; box-shadow: none; }
        .sp-field-warning { color: #b91c1c; font-weight: 700; }
        .sp-password-input button { color: #44506a; }
        .sp-password-hint { color: #44506a; font-weight: 600; }
        .sp-password-rules { background: #f4f6fd; border: 2px solid #b4bed4; }
        .sp-password-rules-title { color: #141d38; font-weight: 800; }
        .sp-password-rule { color: #991b1b; font-weight: 700; }
        .sp-password-rule-icon { color: #fff; background: #b91c1c; }
        .sp-password-rule-passed { color: #166534; }
        .sp-password-rule-passed .sp-password-rule-icon { color: #fff; background: #166534; }
        .sp-password-match { font-weight: 800; }
        .sp-password-match-success { color: #166534; }
        .sp-password-match-error { color: #b91c1c; }
        .sp-modal-actions { border-top: 2px solid #c5cde0; }
        .sp-cancel-button { color: #202945; background: #fff; border: 2px solid #b4bed4; font-weight: 800; }
        .sp-cancel-button:hover { background: #eef1f9; }
        .sp-success-ring { background: #dcf3e4; border: 2px solid #86c9a0; }
        .sp-success-check { background: #166534; box-shadow: 0 7px 20px rgba(22,101,52,.35); }
        .sp-success-content h2 { color: #141d38; font-weight: 850; }
        .sp-success-content p { color: #44506a; font-weight: 600; }
        .sp-success-progress { background: #d5dbe9; }
        .sp-success-progress span { background: #166534; }

        /* ---- UI UPGRADE - FONT + GOLD FOCUS RING ---- */
        .sp-page, .sp-page *,
          .sp-modal-backdrop, .sp-modal-backdrop * { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .sp-page button,
          .sp-modal-backdrop button { font-family: Inter, "Segoe UI", Roboto, Arial, sans-serif; }
        .sp-page button:focus-visible,
          .sp-page a:focus-visible,
          .sp-page [role="button"]:focus-visible,
          .sp-page [tabindex]:not([tabindex="-1"]):focus-visible,
          .sp-page summary:focus-visible,
          .sp-page input:focus,
          .sp-page input:focus-visible,
          .sp-page select:focus,
          .sp-page select:focus-visible,
          .sp-page textarea:focus,
          .sp-page textarea:focus-visible,
          .sp-modal-backdrop button:focus-visible,
          .sp-modal-backdrop a:focus-visible,
          .sp-modal-backdrop [role="button"]:focus-visible,
          .sp-modal-backdrop [tabindex]:not([tabindex="-1"]):focus-visible,
          .sp-modal-backdrop summary:focus-visible,
          .sp-modal-backdrop input:focus,
          .sp-modal-backdrop input:focus-visible,
          .sp-modal-backdrop select:focus,
          .sp-modal-backdrop select:focus-visible,
          .sp-modal-backdrop textarea:focus,
          .sp-modal-backdrop textarea:focus-visible { outline: 3px solid #b8862b; outline-offset: 3px; }
        .sp-page input::placeholder,
          .sp-modal-backdrop input::placeholder { color: #5b6783; opacity: 1; font-weight: 500; }

        /* ---- UI UPGRADE - POPUPS (bigger, only above 900px) ---- */
        @media (min-width: 901px) {

          .sp-modal-backdrop { animation: uiUpgradeFade .22s ease-out both; }
          .sp-modal {
            width: min(1000px, 94vw);
            max-width: 1000px;
            max-height: 88vh;
            padding: 0;
            overflow-y: auto;
            border-radius: 30px;
            animation: uiUpgradePop .3s cubic-bezier(.2,.8,.2,1) both;
          }
          .sp-modal-header {
            position: sticky; top: 0; z-index: 5;
            margin: 0; padding: 36px 126px 24px 48px;
            background: linear-gradient(180deg, #fff9ec, #ffffff);
            border-bottom: 2px solid #d9bf86;
          }
          .sp-modal-close { top: 30px; right: 36px; }
          .sp-modal-error { margin: 26px 48px 0; }
          .sp-modal > form { padding: 32px 48px 0; }
          .sp-modal-actions {
            position: sticky; bottom: 0; z-index: 4;
            margin: 36px -48px 0; padding: 24px 48px 30px;
            background: #fff;
            border-top: 2px solid #c5cde0;
          }
          .sp-success-content { padding: 48px 48px 56px; min-height: 480px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sp-page, .sp-page * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
        }


        /* =====================================================
           HORIZONTAL PROFILE LAYOUT (base)
           ===================================================== */
        .sp-content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          align-items: start;
          gap: 30px;
          width: 100%;
          margin-top: 30px;
        }

        .sp-content-grid > .sp-section,
        .sp-content-grid > .sp-security-card {
          min-width: 0;
          margin-top: 0;
        }

        .sp-content-grid > .sp-personal-section,
        .sp-content-grid > .sp-security-section {
          grid-column: 1 / -1;
        }

        .sp-content-grid > .sp-personal-section .sp-details-grid {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .sp-content-grid > .sp-academic-section .sp-details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .sp-content-grid > .sp-family-section .sp-details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .sp-content-grid > .sp-security-section {
          display: flex;
          align-items: center;
          flex-wrap: nowrap;
        }

        .sp-content-grid > .sp-security-section .sp-security-content {
          flex: 1 1 auto;
          min-width: 260px;
        }

        .sp-content-grid > .sp-security-section .sp-security-status {
          margin-left: auto;
        }

        @media (min-width: 901px) and (max-width: 1450px) {
          .sp-content-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 26px;
          }
          .sp-content-grid > .sp-personal-section,
          .sp-content-grid > .sp-security-section {
            grid-column: auto;
          }
          .sp-content-grid > .sp-personal-section .sp-details-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .sp-content-grid > .sp-academic-section .sp-details-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .sp-content-grid > .sp-family-section .sp-details-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 900px) {
          .sp-content-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 22px;
            margin-top: 22px;
          }
          .sp-content-grid > .sp-personal-section,
          .sp-content-grid > .sp-security-section {
            grid-column: auto;
          }
          .sp-content-grid > .sp-personal-section .sp-details-grid,
          .sp-content-grid > .sp-academic-section .sp-details-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .sp-content-grid > .sp-security-section {
            flex-wrap: wrap;
          }
        }

        @media (max-width: 520px) {
          .sp-content-grid > .sp-personal-section .sp-details-grid,
          .sp-content-grid > .sp-academic-section .sp-details-grid,
          .sp-content-grid > .sp-family-section .sp-details-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }


        /* =====================================================
           LAYOUT FIX v2 - full-width sections, no broken words,
           proper Android/mobile layout, larger success message.
           (kept LAST so it overrides everything above)
           ===================================================== */

        /* ---------- Fonts: reliable sans-serif fallback ---------- */
        .sp-page, .sp-page *, .sp-modal-backdrop, .sp-modal-backdrop * {
          font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
        }

        /* ---------- Use the WHOLE screen width (no 1680px cap) ---------- */
        .sp-page { padding-left: clamp(20px, 2.2vw, 56px); padding-right: clamp(20px, 2.2vw, 56px); }
        .sp-page .sp-container { width: 100%; max-width: 2600px; }
        @media (min-width: 2000px) {
          .sp-page .sp-content-grid > .sp-personal-section .sp-details-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .sp-page .sp-content-grid > .sp-academic-section .sp-details-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
          .sp-page .sp-content-grid > .sp-family-section   .sp-details-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        }

        /* ---------- Every section uses the FULL width ---------- */
        .sp-page .sp-content-grid {
          grid-template-columns: minmax(0, 1fr);
          gap: 30px;
        }
        .sp-page .sp-content-grid > .sp-section,
        .sp-page .sp-content-grid > .sp-security-card {
          grid-column: 1 / -1;
        }

        /* Cards flow into as many columns as fit (min ~280px each) */
        .sp-page .sp-content-grid .sp-details-grid {
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        }
        @media (min-width: 1500px) {
          .sp-page .sp-content-grid > .sp-personal-section .sp-details-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .sp-page .sp-content-grid > .sp-academic-section .sp-details-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
          .sp-page .sp-content-grid > .sp-family-section   .sp-details-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        }

        /* ---------- Badge moves to the corner => value gets full width ---------- */
        .sp-page .sp-readonly,
        .sp-page .sp-missing-badge {
          position: absolute;
          top: 14px;
          right: 16px;
          z-index: 2;
        }
        .sp-page .sp-detail:has(.sp-readonly, .sp-missing-badge) .sp-detail-label {
          padding-right: 96px;
        }

        /* ---------- No more "provide / d" ---------- */
        .sp-page .sp-detail-value {
          overflow-wrap: break-word;
          word-break: normal;
          hyphens: none;
        }
        .sp-page .sp-detail-value.sp-value-empty {
          white-space: nowrap;
        }
        .sp-page .sp-detail-content { gap: 8px; }

        /* Security card: keep one tidy row on desktop */
        .sp-page .sp-content-grid > .sp-security-section { flex-wrap: nowrap; }

        /* ---------- LARGER SUCCESS MESSAGE (desktop) ---------- */
        .sp-page .sp-success-content .sp-success-message {
          max-width: 760px;
          margin-top: 6px;
          color: #27355f;
          font-size: 22px;
          font-weight: 700;
          line-height: 1.5;
          letter-spacing: -.1px;
        }
        @media (min-width: 901px) {
          .sp-page .sp-success-content .sp-success-message {
            font-size: 30px;
            max-width: 820px;
          }
          .sp-page .sp-success-content h2 { font-size: 44px; }
        }

        /* =====================================================
           TABLET (<= 900px)
           ===================================================== */
        @media (max-width: 900px) {
          .sp-page .sp-content-grid .sp-details-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .sp-page .sp-content-grid > .sp-security-section { flex-wrap: wrap; }
        }

        /* =====================================================
           ANDROID / PHONES (<= 700px)
           ===================================================== */
        @media (max-width: 700px) {

          .sp-page {
            padding: 16px 14px calc(36px + env(safe-area-inset-bottom));
            min-height: 100dvh;
          }
          .sp-page .sp-container { width: 100%; }
          .sp-page .sp-circle-one, .sp-page .sp-circle-two { display: none; }

          .sp-page .sp-back { font-size: 14px; padding: 6px 0; min-height: 44px; }
          .sp-page .sp-heading { gap: 14px; margin: 8px 0 18px; align-items: center; }
          .sp-page .sp-heading-icon { width: 50px; height: 50px; border-radius: 15px; }
          .sp-page .sp-eyebrow, .sp-page .sp-section-kicker { font-size: 11px; letter-spacing: 1.6px; }
          .sp-page .sp-heading h1 { font-size: 28px; }
          .sp-page .sp-heading p { font-size: 14px; line-height: 1.5; }

          .sp-page .sp-identity-card { padding: 18px; gap: 14px; border-radius: 20px; flex-wrap: wrap; }
          .sp-page .sp-avatar { width: 56px; height: 56px; border-radius: 17px; }
          .sp-page .sp-identity-label { font-size: 11px; }
          .sp-page .sp-identity-text { flex: 1; min-width: 0; }
          .sp-page .sp-identity-text h2 { font-size: 21px; overflow-wrap: anywhere; }
          .sp-page .sp-identity-text p { font-size: 14px; }
          .sp-page .sp-verified { margin-left: 0; width: 100%; justify-content: center; font-size: 13px; padding: 11px 14px; }

          .sp-page .sp-content-grid { gap: 16px; margin-top: 16px; }
          .sp-page .sp-section { padding: 20px 16px; border-radius: 20px; margin-top: 0; }
          .sp-page .sp-section-heading { flex-direction: column; align-items: stretch; gap: 14px; margin-bottom: 16px; }
          .sp-page .sp-section-title-group { gap: 12px; }
          .sp-page .sp-section-heading-icon { width: 42px; height: 42px; }
          .sp-page .sp-section-heading h2,
          .sp-page .sp-security-content h2 { font-size: 21px; margin: 5px 0 4px; }
          .sp-page .sp-section-heading p,
          .sp-page .sp-security-content p { font-size: 14px; line-height: 1.55; }
          .sp-page .sp-fixed-label { align-self: flex-start; font-size: 12px; padding: 8px 12px; }
          .sp-page .sp-primary-button { width: 100%; min-height: 48px; font-size: 15px; border-radius: 13px; }

          .sp-page .sp-content-grid .sp-details-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
          .sp-page .sp-detail { min-height: 78px; padding: 14px; gap: 13px; border-radius: 16px; }
          .sp-page .sp-detail:hover { transform: none; }
          .sp-page .sp-detail-icon { width: 46px; height: 46px; border-radius: 14px; }
          .sp-page .sp-detail-label { font-size: 12.5px; }
          .sp-page .sp-detail:has(.sp-readonly, .sp-missing-badge) .sp-detail-label { padding-right: 72px; }
          .sp-page .sp-detail-value { font-size: 16px; }
          .sp-page .sp-readonly,
          .sp-page .sp-missing-badge { top: 11px; right: 12px; font-size: 11px; padding: 4px 9px; display: inline-flex; }

          .sp-page .sp-content-grid > .sp-security-section {
            flex-direction: column; align-items: stretch; gap: 14px; padding: 20px 16px; border-radius: 20px;
          }
          .sp-page .sp-security-icon { width: 52px; height: 52px; }
          .sp-page .sp-security-content { min-width: 0; }
          .sp-page .sp-security-status { flex-direction: row; align-items: center; justify-content: space-between; margin-left: 0; }
          .sp-page .sp-security-status-label { font-size: 13px; }
          .sp-page .sp-active-status { font-size: 12px; }
          .sp-page .sp-password-reminder { font-size: 12px; }
          .sp-page .sp-secondary-button { width: 100%; margin-left: 0; min-height: 48px; font-size: 15px; border-radius: 13px; }

          /* ---------- Modal = bottom sheet ---------- */
          .sp-page .sp-modal-backdrop { padding: 0; align-items: end; place-items: end stretch; }
          .sp-page .sp-modal {
            width: 100%; max-width: 100%;
            max-height: 94dvh;
            padding: 20px 16px calc(16px + env(safe-area-inset-bottom));
            border-radius: 24px 24px 0 0;
            animation: sp-modal-in .28s cubic-bezier(.2,.8,.2,1) both;
          }
          .sp-page .sp-modal-header { margin-bottom: 16px; padding-right: 0; }
          .sp-page .sp-modal-close { width: 44px; height: 44px; }
          .sp-page .sp-modal-header h2 { font-size: 22px; padding-right: 50px; }
          .sp-page .sp-modal-header p { font-size: 14px; }
          .sp-page .sp-modal-error { font-size: 13px; margin: 0 0 14px; }

          .sp-page .sp-form-grid { grid-template-columns: minmax(0, 1fr); gap: 14px; }
          .sp-page .sp-form-field { font-size: 13px; gap: 7px; }
          .sp-page .sp-form-field input { height: 50px; font-size: 16px; padding: 0 14px; border-radius: 12px; }
          .sp-page .sp-field-warning { font-size: 12.5px; }

          .sp-page .sp-password-fields { gap: 14px; }
          .sp-page .sp-password-input input { padding-right: 52px; }
          .sp-page .sp-password-input button { right: 6px; padding: 10px; }
          .sp-page .sp-password-rules { padding: 14px; }
          .sp-page .sp-password-rules-title { font-size: 13px; }
          .sp-page .sp-password-rule-list { grid-template-columns: minmax(0, 1fr); gap: 9px; }
          .sp-page .sp-password-rule { font-size: 13px; }
          .sp-page .sp-password-rule-icon { width: 22px; height: 22px; }
          .sp-page .sp-password-match, .sp-page .sp-password-hint { font-size: 13px; }

          .sp-page .sp-modal-actions {
            position: sticky; bottom: calc(-16px - env(safe-area-inset-bottom));
            flex-direction: column-reverse; gap: 10px;
            margin: 18px -16px 0; padding: 14px 16px calc(14px + env(safe-area-inset-bottom));
            background: #fff;
          }
          .sp-page .sp-modal-actions button { width: 100%; min-height: 50px; font-size: 15px; border-radius: 13px; }

          /* success screen on phones */
          .sp-page .sp-success-content { min-height: 340px; }
          .sp-page .sp-success-content h2 { font-size: 28px; }
          .sp-page .sp-success-content .sp-success-message { font-size: 19px; max-width: 100%; }
        }

        @media (max-width: 360px) {
          .sp-page .sp-detail { gap: 10px; padding: 12px; }
          .sp-page .sp-detail-icon { width: 40px; height: 40px; }
          .sp-page .sp-detail-value { font-size: 15px; }
          .sp-page .sp-heading h1 { font-size: 25px; }
          .sp-page .sp-success-content .sp-success-message { font-size: 17px; }
        }

        @media (hover: none) {
          .sp-page .sp-detail:hover,
          .sp-page .sp-security-card:hover { transform: none; }
        }

      `}</style>
  );
}