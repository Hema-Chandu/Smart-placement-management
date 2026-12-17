
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [companyCount, setCompanyCount] = useState(0);
  const [driveCount, setDriveCount] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/companies"),
          api.get("/drives"),
          api.get("/users"),
        ]);

        if (results[0].status === "fulfilled") {
          setCompanyCount(
            Array.isArray(results[0].value.data)
              ? results[0].value.data.length
              : 0
          );
        }

        if (results[1].status === "fulfilled") {
          setDriveCount(
            Array.isArray(results[1].value.data)
              ? results[1].value.data.length
              : 0
          );
        }

        if (results[2].status === "fulfilled") {
          const students = results[2].value.data.filter(
            (user) => user.role === "STUDENT"
          );
          setStudentCount(students.length);
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage placement activities and companies.</p>
          </div>

          <span>Administrator</span>
        </header>

        <section className="admin-stats-grid">
          <div className="admin-stat-card">
            <h2>{loading ? "..." : companyCount}</h2>
            <p>Registered Companies</p>
          </div>

          <div className="admin-stat-card">
            <h2>{loading ? "..." : driveCount}</h2>
            <p>Placement Drives</p>
          </div>

          <div className="admin-stat-card">
            <h2>{loading ? "..." : studentCount}</h2>
            <p>Registered Students</p>
          </div>
        </section>

        <section className="admin-welcome-card">
          <h2>Welcome to PlaceTrack!</h2>
          <p>
            Manage companies, placement drives and student placement
            activities from one place.
          </p>
        </section>

        <section className="admin-quick-actions">
          <h2>Quick Actions</h2>

          <div className="admin-action-grid">
            <button onClick={() => navigate("/admin/companies")}>
              <span>🏢</span>
              <strong>Manage Companies</strong>
              <small>Add, view and delete companies</small>
            </button>

            <button onClick={() => navigate("/admin/drives")}>
              <span>💼</span>
              <strong>Placement Drives</strong>
              <small>Create and manage recruitment drives</small>
            </button>

            <button onClick={() => navigate("/admin/students")}>
              <span>👥</span>
              <strong>Manage Students</strong>
              <small>View registered students</small>
            </button>

            <button onClick={() => navigate("/admin/applications")}>
              <span>📄</span>
              <strong>Applications</strong>
              <small>Review student applications</small>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
