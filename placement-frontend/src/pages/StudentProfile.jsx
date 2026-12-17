
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import StudentSidebar from "../components/StudentSidebar";
import "./StudentProfile.css";

function StudentProfile() {
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const [studentId, setStudentId] = useState(
    sessionStorage.getItem("studentId") || ""
  );

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(!studentId);
  const [profileExists, setProfileExists] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedResume, setSelectedResume] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");

  const [formData, setFormData] = useState({
    usn: "",
    branch: "",
    cgpa: "",
    graduationYear: "",
    backlogs: "",
    phone: "",
    skills: "",
  });

  // Load existing student profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!studentId) {
        setProfileExists(false);
        setIsEditing(true);
        return;
      }

      try {
        setLoading(true);

        const response = await api.get(`/students/${studentId}`);
        const student = response.data;

        setFormData({
          usn: student.usn || "",
          branch: student.branch || "",
          cgpa: student.cgpa ?? "",
          graduationYear: student.graduationYear ?? "",
          backlogs: student.backlogs ?? "",
          phone: student.phone || "",
          skills: student.skills || "",
        });

        setResumeUrl(student.resumeUrl || "");
        setProfileExists(true);
        setIsEditing(false);
      } catch (err) {
        console.error("Profile fetch error:", err);
        setError("Unable to load your profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [studentId]);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setMessage("");
    setError("");
  };

  // Validate selected PDF
  const handleResumeChange = (e) => {
    const file = e.target.files[0];

    setMessage("");
    setError("");

    if (!file) {
      setSelectedResume(null);
      return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf") ||
        (file.type && file.type !== "application/pdf")) {
      setError("Only PDF files are allowed.");
      e.target.value = "";
      setSelectedResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume size must not exceed 5 MB.");
      e.target.value = "";
      setSelectedResume(null);
      return;
    }

    setSelectedResume(file);
  };

  // Upload resume to backend
  const uploadResume = async (id) => {
    if (!selectedResume) return;

    const formData = new FormData();
    formData.append("file", selectedResume);

    await api.post(`/students/${id}/resume`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    setResumeUrl("uploaded");
    setSelectedResume(null);
  };

  // Save or update student profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!user?.id) {
      setError("User session not found. Please log in again.");
      return;
    }

    if (
      !formData.usn.trim() ||
      !formData.branch ||
      formData.cgpa === "" ||
      formData.graduationYear === "" ||
      formData.backlogs === "" ||
      !formData.phone.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const cgpa = Number(formData.cgpa);
    const backlogs = Number(formData.backlogs);
    const graduationYear = Number(formData.graduationYear);

    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
      setError("CGPA must be between 0 and 10.");
      return;
    }

    if (!Number.isInteger(backlogs) || backlogs < 0) {
      setError("Enter a valid number of backlogs.");
      return;
    }

    if (!Number.isInteger(graduationYear)) {
      setError("Enter a valid graduation year.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    const studentData = {
      userId: Number(user.id),
      usn: formData.usn.trim(),
      branch: formData.branch,
      cgpa,
      graduationYear,
      backlogs,
      phone: formData.phone,
      skills: formData.skills,
    };

    try {
      setSaving(true);

      let currentStudentId = studentId;

      if (currentStudentId) {
        await api.put(`/students/${currentStudentId}`, studentData);
      } else {
        const response = await api.post("/students", studentData);

        currentStudentId = String(response.data.id);

        setStudentId(currentStudentId);
        sessionStorage.setItem("studentId", currentStudentId);
      }

      setProfileExists(true);

      if (selectedResume) {
        try {
          await uploadResume(currentStudentId);
          setMessage("Profile saved and resume uploaded successfully!");
        } catch (uploadError) {
          console.error("Resume upload error:", uploadError);
          setMessage("Profile saved, but resume upload failed. Please edit your profile and try uploading again.");
        }
      } else {
        setMessage(
          studentId
            ? "Profile updated successfully!"
            : "Profile created successfully!"
        );
      }

      setIsEditing(false);
    } catch (err) {
      console.error("Profile save error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open uploaded PDF resume
  const handleViewResume = async () => {
    const pdfWindow = window.open("", "_blank");

    try {
      const response = await api.get(
        `/students/${studentId}/resume`,
        { responseType: "blob" }
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const fileUrl = URL.createObjectURL(pdfBlob);

      if (pdfWindow) {
        pdfWindow.location.href = fileUrl;
      } else {
        window.location.href = fileUrl;
      }

      setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (err) {
      if (pdfWindow) pdfWindow.close();

      console.error("Resume view error:", err);
      setError("Unable to open resume. Please try again.");
    }
  };

  // Cancel editing and reload saved profile
  const handleCancel = async () => {
    setSelectedResume(null);
    setMessage("");
    setError("");

    if (!profileExists) {
      navigate("/student/dashboard");
      return;
    }

    try {
      const response = await api.get(`/students/${studentId}`);
      const student = response.data;

      setFormData({
        usn: student.usn || "",
        branch: student.branch || "",
        cgpa: student.cgpa ?? "",
        graduationYear: student.graduationYear ?? "",
        backlogs: student.backlogs ?? "",
        phone: student.phone || "",
        skills: student.skills || "",
      });

      setResumeUrl(student.resumeUrl || "");
      setIsEditing(false);
    } catch (err) {
      setError("Unable to reload your profile.");
    }
  };

  return (
    <div className="profile-page">
      <StudentSidebar />

      <main className="profile-main">
        <header className="profile-header">
          <div>
            <h1>My Profile</h1>
            <p>Manage your personal and academic information.</p>
          </div>

          <button
            className="back-button"
            onClick={() => navigate("/student/dashboard")}
          >
            ← Dashboard
          </button>
        </header>

        <section className="profile-card">
          <div className="profile-card-heading">
            <div className="profile-avatar">👤</div>

            <div>
              <h2>Student Information</h2>
              <p>
                Keep your profile updated for placement opportunities.
              </p>
            </div>
          </div>

          {loading ? (
            <p>Loading your profile...</p>
          ) : (
            <>
              {profileExists && !isEditing ? (
                <>
                  <div className="profile-view-heading">
                    <h3>Academic Details</h3>

                    <button
                      className="edit-profile-button"
                      onClick={() => {
                        setIsEditing(true);
                        setMessage("");
                        setError("");
                      }}
                    >
                      ✎ Edit Profile
                    </button>
                  </div>

                  <div className="profile-details-grid">
                    <div className="profile-detail">
                      <span>USN</span>
                      <strong>{formData.usn || "Not provided"}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Branch</span>
                      <strong>{formData.branch || "Not provided"}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>CGPA</span>
                      <strong>{formData.cgpa || "Not provided"}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Graduation Year</span>
                      <strong>{formData.graduationYear || "Not provided"}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Number of Backlogs</span>
                      <strong>{formData.backlogs ?? "Not provided"}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Phone Number</span>
                      <strong>{formData.phone || "Not provided"}</strong>
                    </div>
                  </div>

                  <div className="profile-divider"></div>

                  <h3>Skills and Resume</h3>

                  <div className="profile-detail profile-skills">
                    <span>Technical Skills</span>
                    <strong>{formData.skills || "Not provided"}</strong>
                  </div>

                  <div className="profile-resume-view">
                    <div>
                      <strong>Resume</strong>
                      <p>
                        {resumeUrl
                          ? "Your resume has been uploaded."
                          : "No resume uploaded yet."}
                      </p>
                    </div>

                    {resumeUrl && (
                      <button
                        type="button"
                        className="view-resume-button"
                        onClick={handleViewResume}
                      >
                        View Resume
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSubmit}>
                  <h3>Academic Details</h3>

                  <div className="profile-form-grid">
                    <div className="profile-field">
                      <label>USN *</label>
                      <input
                        type="text"
                        name="usn"
                        placeholder="Enter your USN"
                        value={formData.usn}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label>Branch *</label>
                      <select
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Branch</option>
                        <option value="ISE">Information Science (ISE)</option>
                        <option value="CSE">Computer Science (CSE)</option>
                        <option value="ECE">Electronics (ECE)</option>
                        <option value="EEE">Electrical (EEE)</option>
                        <option value="ME">Mechanical (ME)</option>
                        <option value="CV">Civil (CV)</option>
                      </select>
                    </div>

                    <div className="profile-field">
                      <label>CGPA *</label>
                      <input
                        type="number"
                        name="cgpa"
                        placeholder="Enter your CGPA"
                        min="0"
                        max="10"
                        step="0.01"
                        value={formData.cgpa}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label>Graduation Year *</label>
                      <input
                        type="number"
                        name="graduationYear"
                        placeholder="e.g. 2027"
                        min="2000"
                        max="2100"
                        value={formData.graduationYear}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label>Number of Backlogs *</label>
                      <input
                        type="number"
                        name="backlogs"
                        placeholder="Enter backlogs"
                        min="0"
                        value={formData.backlogs}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label>Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Enter 10-digit phone number"
                        maxLength="10"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="profile-divider"></div>

                  <h3>Skills and Resume</h3>

                  <div className="profile-field">
                    <label>Technical Skills</label>
                    <textarea
                      name="skills"
                      placeholder="Example: Java, Python, React, SQL"
                      rows="3"
                      value={formData.skills}
                      onChange={handleChange}
                    />
                    <small>Separate your skills using commas.</small>
                  </div>

                  <div className="profile-field">
                    <label>Upload Resume (PDF only)</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleResumeChange}
                    />
                    <small>
                      Maximum file size: 5 MB.
                      {resumeUrl && " Your existing resume will be kept unless you upload a new one."}
                    </small>

                    {selectedResume && (
                      <p className="selected-resume">
                        Selected: {selectedResume.name}
                      </p>
                    )}
                  </div>

                  {message && (
                    <div className="profile-message" role="status">
                      {message}
                    </div>
                  )}

                  {error && (
                    <div className="profile-error" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="profile-actions">
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={handleCancel}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="save-profile-button"
                      disabled={saving}
                    >
                      {saving
                        ? "Saving..."
                        : profileExists
                          ? "Update Profile"
                          : "Save Profile"}
                    </button>
                  </div>
                </form>
              )}

              {message && !isEditing && (
                <div className="profile-message" role="status">
                  {message}
                </div>
              )}

              {error && !isEditing && (
                <div className="profile-error" role="alert">
                  {error}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default StudentProfile;
