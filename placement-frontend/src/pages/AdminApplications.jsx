
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminApplications.css";

function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drives, setDrives] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");

  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedDrive, setSelectedDrive] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const statuses = [
    "APPLIED",
    "SHORTLISTED",
    "INTERVIEW",
    "SELECTED",
    "REJECTED",
  ];

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/applications");
      setApplications(response.data);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError("Unable to load applications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterData = async () => {
    const results = await Promise.allSettled([
      api.get("/companies"),
      api.get("/drives"),
    ]);

    if (results[0].status === "fulfilled") {
      setCompanies(results[0].value.data);
    } else {
      console.error("Error fetching companies:", results[0].reason);
    }

    if (results[1].status === "fulfilled") {
      setDrives(results[1].value.data);
    } else {
      console.error("Error fetching drives:", results[1].reason);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchFilterData();
  }, []);

  // Drives belonging to the selected company
  const filteredDrives = useMemo(() => {
    if (!selectedCompany) {
      return drives;
    }

    return drives.filter(
      (drive) =>
        String(drive.company?.id || drive.companyId) === selectedCompany
    );
  }, [drives, selectedCompany]);

  // Filter applications by company, drive and status
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const companyId = application.drive?.company?.id;
      const driveId = application.drive?.id;
      const status = application.status || "APPLIED";

      const matchesCompany =
        !selectedCompany || String(companyId) === selectedCompany;

      const matchesDrive =
        !selectedDrive || String(driveId) === selectedDrive;

      const matchesStatus =
        !selectedStatus || status === selectedStatus;

      return matchesCompany && matchesDrive && matchesStatus;
    });
  }, [applications, selectedCompany, selectedDrive, selectedStatus]);

  const clearFilters = () => {
    setSelectedCompany("");
    setSelectedDrive("");
    setSelectedStatus("");
    setMessage("");
    setError("");
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId);
      setMessage("");
      setError("");

      await api.put(
        `/applications/${applicationId}/status`,
        newStatus,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );

      setMessage("Application status updated successfully!");
    } catch (err) {
      console.error("Error updating application status:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="admin-applications-layout">
      <AdminSidebar />

      <main className="admin-applications-main">
        <header className="admin-applications-header">
          <div>
            <h1>Manage Applications</h1>
            <p>
              View student applications and update their placement status.
            </p>
          </div>

          <div className="admin-applications-count">
            <span>Showing Applications</span>
            <strong>{filteredApplications.length}</strong>
            <small>Total: {applications.length}</small>
          </div>
        </header>

        {message && (
          <div className="admin-applications-success">{message}</div>
        )}

        {error && (
          <div className="admin-applications-error">{error}</div>
        )}

        {!loading && (
          <section className="admin-applications-panel">
            <h2>Filter Applications</h2>

            <div className="application-filters">
              <div className="application-filter-group">
                <label htmlFor="companyFilter">Company</label>

                <select
                  id="companyFilter"
                  value={selectedCompany}
                  onChange={(e) => {
                    setSelectedCompany(e.target.value);
                    setSelectedDrive("");
                  }}
                >
                  <option value="">All Companies</option>

                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="application-filter-group">
                <label htmlFor="driveFilter">Placement Drive</label>

                <select
                  id="driveFilter"
                  value={selectedDrive}
                  onChange={(e) => setSelectedDrive(e.target.value)}
                  disabled={filteredDrives.length === 0}
                >
                  <option value="">All Drives</option>

                  {filteredDrives.map((drive) => (
                    <option key={drive.id} value={drive.id}>
                      {drive.jobRole} (ID: {drive.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="application-filter-group">
                <label htmlFor="statusFilter">Application Status</label>

                <select
                  id="statusFilter"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="">All Statuses</option>

                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="clear-application-filters"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          </section>
        )}

        {loading ? (
          <div className="admin-applications-panel">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <div className="admin-applications-panel">
            <h2>No Applications Found</h2>
            <p>Student applications will appear here.</p>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="admin-applications-panel">
            <h2>No Matching Applications</h2>
            <p>Try changing or clearing your filters.</p>
          </div>
        ) : (
          <section className="admin-applications-panel">
            <h2>Student Applications</h2>

            <div className="admin-applications-table-wrapper">
              <table className="admin-applications-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student</th>
                    <th>Company</th>
                    <th>Job Role</th>
                    <th>Applied Date</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((application) => {
                    const studentName =
                      application.student?.user?.name ||
                      "Unknown Student";

                    const companyName =
                      application.drive?.company?.companyName ||
                      application.drive?.companyName ||
                      "Unknown Company";

                    const jobRole =
                      application.drive?.jobRole || "Not specified";

                    return (
                      <tr key={application.id}>
                        <td>#{application.id}</td>
                        <td>{studentName}</td>
                        <td>{companyName}</td>
                        <td>{jobRole}</td>

                        <td>
                          {application.applicationDate
                            ? new Date(
                                application.applicationDate
                              ).toLocaleDateString()
                            : "Not available"}
                        </td>

                        <td>
                          <span
                            className={`admin-application-status ${(
                              application.status || "APPLIED"
                            ).toLowerCase()}`}
                          >
                            {application.status || "APPLIED"}
                          </span>
                        </td>

                        <td>
                          <select
                            value={application.status || "APPLIED"}
                            disabled={updatingId === application.id}
                            onChange={(e) =>
                              handleStatusChange(
                                application.id,
                                e.target.value
                              )
                            }
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>

                          {updatingId === application.id && (
                            <small>Updating...</small>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminApplications;
