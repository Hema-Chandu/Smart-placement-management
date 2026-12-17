
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import StudentSidebar from "../components/StudentSidebar";
import "./StudentDashboard.css";

function StudentDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const studentId = sessionStorage.getItem("studentId") || user?.studentId;

  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch available placement drives
        const driveResponse = await api.get("/drives/open");
        setDrives(driveResponse.data || []);

        // Fetch student applications
        if (studentId) {
          const applicationResponse = await api.get(
            `/applications/student/${studentId}`
          );

          setApplications(applicationResponse.data || []);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Unable to load dashboard information. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [studentId]);

  // Calculate shortlisted applications
  const shortlistedCount = applications.filter(
    (application) => application.status === "SHORTLISTED"
  ).length;

  // Dashboard statistics
  const stats = [
    {
      title: "Available Drives",
      value: drives.length,
      icon: "💼",
      color: "blue",
    },
    {
      title: "Eligible Drives",
      value: "—",
      icon: "✓",
      color: "green",
    },
    {
      title: "Applications",
      value: applications.length,
      icon: "📄",
      color: "orange",
    },
    {
      title: "Shortlisted",
      value: shortlistedCount,
      icon: "🏆",
      color: "purple",
    },
  ];

  return (
    <div className="student-dashboard">

      {/* Student Sidebar */}
      <StudentSidebar />

      {/* Dashboard Content */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h2>Student Dashboard</h2>
            <p>Overview of your placement activities</p>
          </div>

          <div className="student-user">
            <span>👤</span>
            <strong>{user?.name || "Student"}</strong>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="welcome-section">
          <h1>Welcome back, {user?.name || "Student"}!</h1>
          <p>
            Explore opportunities and take the next step in your career.
          </p>
        </section>

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Statistics Cards */}
        <section className="stats-grid">
          {stats.map((item) => (
            <div className={`stat-card ${item.color}`} key={item.title}>
              <div className="stat-icon">{item.icon}</div>

              <div>
                <h2>{loading ? "..." : item.value}</h2>
                <p>{item.title}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Recent Placement Drives */}
        <section className="drives-section">

          <div className="section-heading">
            <div>
              <h2>Recent Placement Drives</h2>
              <p>Explore the latest opportunities.</p>
            </div>

            <button onClick={() => navigate("/student/drives")}>
              View All
            </button>
          </div>

          {loading ? (
            <p>Loading placement drives...</p>
          ) : error ? (
            <p>Unable to display placement drives.</p>
          ) : drives.length === 0 ? (
            <p>No open placement drives available currently.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job Role</th>
                    <th>Package</th>
                    <th>Minimum CGPA</th>
                    <th>Deadline</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {drives.slice(0, 5).map((drive) => (
                    <tr key={drive.id}>
                      <td>
                        {drive.company?.companyName ||
                          drive.companyName ||
                          "N/A"}
                      </td>

                      <td>{drive.jobRole}</td>
                      <td>{drive.packageLpa} LPA</td>
                      <td>{drive.minCgpa}</td>
                      <td>{drive.deadline}</td>

                      <td>
                        <span className="status-open">
                          {drive.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;
