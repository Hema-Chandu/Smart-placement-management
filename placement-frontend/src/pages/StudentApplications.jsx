
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import StudentSidebar from "../components/StudentSidebar";
import "./StudentApplications.css";

function StudentApplications() {
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const studentId =
    sessionStorage.getItem("studentId") || user?.studentId;

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch student applications
  useEffect(() => {
    const fetchApplications = async () => {
      if (!studentId) {
        setError(
          "Student profile not found. Please complete your profile."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/applications/student/${studentId}`
        );

        setApplications(response.data || []);
      } catch (err) {
        console.error("Error fetching applications:", err);
        setError(
          "Unable to load your applications. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [studentId]);

  return (
    <div className="student-applications-layout">

      {/* Reusable Student Sidebar */}
      <StudentSidebar />

      {/* Applications Content */}
      <main className="student-applications-main">

        {/* Header */}
        <header className="student-applications-header">
          <div>
            <h1>My Applications</h1>
            <p>
              Track the placement drives you have applied for.
            </p>
          </div>

          <div className="student-applications-count">
            <span>Total Applications</span>
            <strong>{applications.length}</strong>
          </div>
        </header>

        {/* Loading */}
        {loading ? (
          <div className="student-applications-message">
            Loading your applications...
          </div>
        ) : error ? (
          <div className="student-applications-error">
            {error}
          </div>
        ) : applications.length === 0 ? (
          /* Empty State */
          <div className="student-applications-empty">
            <h2>No Applications Yet</h2>
            <p>
              You haven't applied for any placement drives.
            </p>

            <button
              onClick={() => navigate("/student/drives")}
            >
              Explore Placement Drives
            </button>
          </div>
        ) : (
          /* Applications List */
          <section className="student-applications-grid">

            {applications.map((application) => {
              const drive = application.drive || {};

              const companyName =
                drive.companyName ||
                drive.company?.companyName ||
                "Company";

              return (
                <article
                  className="student-application-card"
                  key={application.id}
                >

                  <div className="student-application-card-header">
                    <div>
                      <h2>{companyName}</h2>
                      <h3>{drive.jobRole || "Job Role"}</h3>
                    </div>

                    <span className="student-application-status">
                      {application.status || "APPLIED"}
                    </span>
                  </div>

                  <div className="student-application-details">

                    <div>
                      <span>Package</span>
                      <strong>
                        {drive.packageLpa != null
                          ? `${drive.packageLpa} LPA`
                          : "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>
                        {drive.location || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>Application Date</span>
                      <strong>
                        {application.applicationDate
                          ? new Date(
                              application.applicationDate
                            ).toLocaleDateString()
                          : "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Application ID</span>
                      <strong>
                        #{application.id}
                      </strong>
                    </div>

                  </div>
                </article>
              );
            })}

          </section>
        )}

      </main>
    </div>
  );
}

export default StudentApplications;
