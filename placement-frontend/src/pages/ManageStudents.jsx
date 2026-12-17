
import { useEffect, useState } from "react";
import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import "./ManageStudents.css";

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [studentProfiles, setStudentProfiles] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const getArray = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  };

  // FETCH STUDENTS AND THEIR ACADEMIC PROFILES
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const [usersResult, profilesResult] = await Promise.allSettled([
        api.get("/users"),
        api.get("/students"),
      ]);

      if (usersResult.status === "rejected") {
        throw usersResult.reason;
      }

      const allUsers = getArray(usersResult.value.data);

      const studentUsers = allUsers.filter(
        (user) => user.role === "STUDENT"
      );

      setStudents(studentUsers);

      if (profilesResult.status === "fulfilled") {
        setStudentProfiles(getArray(profilesResult.value.data));
      } else {
        console.error(
          "Unable to fetch academic profiles:",
          profilesResult.reason
        );
        setStudentProfiles([]);
      }
    } catch (err) {
      console.error("Fetch students error:", err);

      setError(
        err.response?.status === 403
          ? "Access denied. Please log in as an administrator."
          : "Unable to load students. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // SEARCH STUDENTS
  const filteredStudents = students.filter((student) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      student.name?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search)
    );
  });

  // FIND A STUDENT'S ACADEMIC PROFILE
  const findStudentProfile = (userId) => {
    return studentProfiles.find(
      (profile) => Number(profile.userId) === Number(userId)
    ) || null;
  };

  // OPEN STUDENT DETAILS
  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setSelectedProfile(findStudentProfile(student.id));
    setError("");
  };

  // DELETE STUDENT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/users/${id}`);

      setMessage("Student deleted successfully!");

      if (selectedStudent?.id === id) {
        setSelectedStudent(null);
        setSelectedProfile(null);
      }

      await fetchStudents();
    } catch (err) {
      console.error("Delete student error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete student. Please try again."
      );
    }
  };

  // VIEW OR DOWNLOAD RESUME
  const handleResume = async (download = false) => {
    if (!selectedProfile?.id) {
      setError("This student has not created an academic profile.");
      return;
    }

    if (!selectedProfile.resumeUrl) {
      setError("This student has not uploaded a resume.");
      return;
    }

    // Open a tab immediately to avoid browser popup blocking
    const pdfWindow = download ? null : window.open("", "_blank");

    try {
      setError("");

      const response = await api.get(
        `/students/${selectedProfile.id}/resume`,
        { responseType: "blob" }
      );

      const pdfBlob = new Blob([response.data], {
        type: "application/pdf",
      });

      const fileUrl = URL.createObjectURL(pdfBlob);

      if (download) {
        const link = document.createElement("a");
        link.href = fileUrl;
        link.download = `${selectedStudent.name || "student"}_resume.pdf`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (pdfWindow) {
        pdfWindow.location.href = fileUrl;
      } else {
        throw new Error("Please allow pop-ups to view the resume.");
      }

      setTimeout(() => URL.revokeObjectURL(fileUrl), 60000);
    } catch (err) {
      if (pdfWindow) pdfWindow.close();

      console.error("Resume request error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to access this resume."
      );
    }
  };

  return (
    <div className="students-layout">
      <AdminSidebar />

      <main className="manage-students-page">

        {/* PAGE HEADER */}
        <div className="students-header">
          <div>
            <h1>Manage Students</h1>
            <p>View and manage registered students.</p>
          </div>

          <button
            className="refresh-btn"
            onClick={fetchStudents}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {message && (
          <div className="students-success">{message}</div>
        )}

        {error && (
          <div className="students-error">{error}</div>
        )}

        {/* STUDENT STATISTICS */}
        <div className="students-stat-card">
          <h2>{loading ? "..." : students.length}</h2>
          <p>Total Registered Students</p>
        </div>

        {/* STUDENT TABLE */}
        <section className="students-table-card">
          <div className="students-table-header">
            <h2>Student List</h2>

            <input
              type="text"
              className="student-search"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="students-message">Loading students...</p>
          ) : error && students.length === 0 ? (
            <p className="students-message">
              Unable to display students.
            </p>
          ) : filteredStudents.length === 0 ? (
            <p className="students-message">
              {searchTerm
                ? "No students found matching your search."
                : "No students registered yet."}
            </p>
          ) : (
            <div className="students-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student Name</th>
                    <th>Email Address</th>
                    <th>Role</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>

                      <td>
                        <span className="student-role">
                          {student.role}
                        </span>
                      </td>

                      <td className="student-actions">
                        <button
                          className="view-student-btn"
                          onClick={() => handleViewDetails(student)}
                        >
                          View Details
                        </button>

                        <button
                          className="delete-student-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="students-count">
            Showing {filteredStudents.length} of {students.length} students
          </p>
        </section>

        {/* STUDENT DETAILS MODAL */}
        {selectedStudent && (
          <div
            className="student-modal-overlay"
            onClick={() => {
              setSelectedStudent(null);
              setSelectedProfile(null);
              setError("");
            }}
          >
            <div
              className="student-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="student-modal-header">
                <h2>Student Details</h2>

                <button
                  className="modal-close"
                  onClick={() => {
                    setSelectedStudent(null);
                    setSelectedProfile(null);
                    setError("");
                  }}
                >
                  ×
                </button>
              </div>

              <div className="student-avatar">
                {selectedStudent.name?.charAt(0).toUpperCase() || "S"}
              </div>

              <div className="student-detail-row">
                <span>Student ID</span>
                <strong>{selectedStudent.id}</strong>
              </div>

              <div className="student-detail-row">
                <span>Full Name</span>
                <strong>{selectedStudent.name}</strong>
              </div>

              <div className="student-detail-row">
                <span>Email Address</span>
                <strong>{selectedStudent.email}</strong>
              </div>

              <div className="student-detail-row">
                <span>Account Role</span>
                <strong>{selectedStudent.role}</strong>
              </div>

              <div className="student-profile-section">
                <h3>Academic Information</h3>

                {selectedProfile ? (
                  <>
                    <div className="student-detail-row">
                      <span>USN</span>
                      <strong>{selectedProfile.usn || "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Branch</span>
                      <strong>{selectedProfile.branch || "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>CGPA</span>
                      <strong>{selectedProfile.cgpa ?? "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Graduation Year</span>
                      <strong>
                        {selectedProfile.graduationYear ?? "Not provided"}
                      </strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Backlogs</span>
                      <strong>{selectedProfile.backlogs ?? "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Phone</span>
                      <strong>{selectedProfile.phone || "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Technical Skills</span>
                      <strong>{selectedProfile.skills || "Not provided"}</strong>
                    </div>

                    <div className="student-detail-row">
                      <span>Resume</span>
                      <strong>
                        {selectedProfile.resumeUrl
                          ? "Uploaded"
                          : "Not uploaded"}
                      </strong>
                    </div>

                    {selectedProfile.resumeUrl && (
                      <div className="admin-resume-actions">
                        <button
                          className="admin-view-resume-btn"
                          onClick={() => handleResume(false)}
                        >
                          View Resume
                        </button>

                        <button
                          className="admin-download-resume-btn"
                          onClick={() => handleResume(true)}
                        >
                          Download Resume
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="no-student-profile">
                    This student has not created an academic profile yet.
                  </p>
                )}
              </div>

              {error && (
                <div className="students-error modal-error">
                  {error}
                </div>
              )}

              <div className="student-modal-actions">
                <button
                  className="modal-done-btn"
                  onClick={() => {
                    setSelectedStudent(null);
                    setSelectedProfile(null);
                    setError("");
                  }}
                >
                  Close
                </button>

                <button
                  className="delete-student-btn modal-delete-btn"
                  onClick={() => handleDelete(selectedStudent.id)}
                >
                  Delete Student
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default ManageStudents;
