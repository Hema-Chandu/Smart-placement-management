
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import StudentSidebar from "../components/StudentSidebar";
import "./StudentDrives.css";

function BuildingIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 21v-4h6v4" />
      <path d="M8 7h1M15 7h1M8 11h1M15 11h1M8 15h1M15 15h1" />
    </svg>
  );
}

function StudentDrives() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const studentId =
    sessionStorage.getItem("studentId") || user?.studentId;

  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");

  const [applyingDriveId, setApplyingDriveId] = useState(null);
  const [appliedDrives, setAppliedDrives] = useState([]);
  const [applicationMessage, setApplicationMessage] = useState({});
  const [applicationError, setApplicationError] = useState({});

  // Fetch open placement drives
  useEffect(() => {
    const fetchDrives = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/drives/open");
        const data = response.data?.data || response.data;

        setDrives(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching drives:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load placement drives. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDrives();
  }, []);

  // Fetch already applied drives
  useEffect(() => {
    const fetchAppliedDrives = async () => {
      if (!studentId) return;

      try {
        const response = await api.get(
          `/applications/student/${studentId}`
        );

        const data = response.data?.data || response.data;

        const appliedIds = (Array.isArray(data) ? data : []).map(
          (application) => Number(application.drive?.id)
        );

        setAppliedDrives(
          appliedIds.filter((id) => Number.isFinite(id) && id > 0)
        );
      } catch (err) {
        console.error("Error fetching student applications:", err);
      }
    };

    fetchAppliedDrives();
  }, [studentId]);

  // Get industry and location filter options
  const industries = useMemo(() => {
    return [
      ...new Set(
        drives
          .map((drive) => drive.company?.industry || drive.industry)
          .filter(Boolean)
      ),
    ].sort();
  }, [drives]);

  const locations = useMemo(() => {
    return [
      ...new Set(
        drives.map((drive) => drive.location).filter(Boolean)
      ),
    ].sort();
  }, [drives]);

  // Search and filter placement drives
  const filteredDrives = useMemo(() => {
    return drives.filter((drive) => {
      const companyName =
        drive.company?.companyName || drive.companyName || "";

      const industry =
        drive.company?.industry || drive.industry || "";

      const jobRole = drive.jobRole || "";
      const location = drive.location || "";

      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        companyName.toLowerCase().includes(search) ||
        jobRole.toLowerCase().includes(search) ||
        industry.toLowerCase().includes(search);

      const matchesIndustry =
        !selectedIndustry || industry === selectedIndustry;

      const matchesLocation =
        !selectedLocation || location === selectedLocation;

      return matchesSearch && matchesIndustry && matchesLocation;
    });
  }, [drives, searchTerm, selectedIndustry, selectedLocation]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedIndustry("");
    setSelectedLocation("");
  };

  // Apply for a placement drive
  const handleApply = async (driveId) => {
    if (!studentId) {
      setApplicationError((previous) => ({
        ...previous,
        [driveId]: "Please complete your student profile before applying.",
      }));
      return;
    }

    if (appliedDrives.includes(Number(driveId))) {
      return;
    }

    try {
      setApplyingDriveId(driveId);

      setApplicationMessage((previous) => ({
        ...previous,
        [driveId]: "",
      }));

      setApplicationError((previous) => ({
        ...previous,
        [driveId]: "",
      }));

      const response = await api.post("/applications", {
        studentId: Number(studentId),
        driveId: Number(driveId),
      });

      setAppliedDrives((previous) => [
        ...previous,
        Number(driveId),
      ]);

      setApplicationMessage((previous) => ({
        ...previous,
        [driveId]:
          response.data?.message || "Application submitted successfully!",
      }));
    } catch (err) {
      console.error("Application error:", err);

      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to submit application. Please try again.";

      setApplicationError((previous) => ({
        ...previous,
        [driveId]: errorMessage,
      }));
    } finally {
      setApplyingDriveId(null);
    }
  };

  return (
    <div className="student-drives-layout">
      <StudentSidebar />

      <main className="student-drives-main">

        {/* Page Header */}
        <header className="student-drives-header">
          <div>
            <h1>Available Placement Drives</h1>
            <p>
              Explore opportunities and find your next career move.
            </p>
          </div>

          <div className="student-drives-count">
            <span>Open Drives</span>
            <strong>{drives.length}</strong>
          </div>
        </header>

        {/* Search and Filters */}
        <section className="student-drive-filters">
          <div className="student-drive-search">
            <label htmlFor="driveSearch">Search Placement Drives</label>
            <input
              id="driveSearch"
              type="text"
              placeholder="Search company, job role or industry..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="student-drive-filter-group">
            <div>
              <label htmlFor="industryFilter">Industry</label>
              <select
                id="industryFilter"
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
              >
                <option value="">All Industries</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="locationFilter">Location</label>
              <select
                id="locationFilter"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">All Locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="clear-drive-filters"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

          {!loading && !error && (
            <p className="drive-filter-count">
              Showing <strong>{filteredDrives.length}</strong> of{" "}
              <strong>{drives.length}</strong> placement drives
            </p>
          )}
        </section>

        {/* Loading, Error and Empty States */}
        {loading ? (
          <div className="student-drives-message">
            Loading placement drives...
          </div>
        ) : error ? (
          <div className="student-drives-error">{error}</div>
        ) : drives.length === 0 ? (
          <div className="student-drives-empty">
            <h2>No Open Placement Drives</h2>
            <p>
              Please check again later for new opportunities.
            </p>
          </div>
        ) : filteredDrives.length === 0 ? (
          <div className="student-drives-empty">
            <h2>No Matching Drives Found</h2>
            <p>
              Try changing your search or filters to see more opportunities.
            </p>
            <button
              type="button"
              className="clear-drive-filters empty-clear-btn"
              onClick={clearFilters}
            >
              Clear Search and Filters
            </button>
          </div>
        ) : (
          <section className="student-drive-grid">
            {filteredDrives.map((drive) => {
              const companyName =
                drive.company?.companyName ||
                drive.companyName ||
                "Company";

              const industry =
                drive.company?.industry ||
                drive.industry ||
                "Industry not specified";

              const isApplied = appliedDrives.includes(Number(drive.id));

              return (
                <article className="student-drive-card" key={drive.id}>

                  {/* Company Header */}
                  <div className="student-drive-card-header">
                    <div className="student-company-icon">
                      <BuildingIcon />
                    </div>

                    <span className="student-drive-status">
                      {drive.status || "OPEN"}
                    </span>
                  </div>

                  {/* Company and Job Details */}
                  <div className="student-drive-company-info">
                    <div>
                      <h2>{companyName}</h2>
                      <span className="student-drive-industry">
                        {industry}
                      </span>
                    </div>
                  </div>

                  <h3 className="student-drive-role">
                    {drive.jobRole || "Role not specified"}
                  </h3>

                  {/* Package */}
                  <div className="student-drive-package">
                    <span>Annual Package</span>
                    <strong>
                      {drive.packageLpa != null
                        ? `${drive.packageLpa} LPA`
                        : "Not specified"}
                    </strong>
                  </div>

                  {/* Eligibility and Drive Information */}
                  <div className="student-drive-details">
                    <div>
                      <span>Minimum CGPA</span>
                      <strong>{drive.minCgpa ?? "Not specified"}</strong>
                    </div>

                    <div>
                      <span>Eligible Branches</span>
                      <strong>
                        {drive.eligibleBranches || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>Maximum Backlogs</span>
                      <strong>
                        {drive.maxBacklogs ?? "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>
                        {drive.location || "Not specified"}
                      </strong>
                    </div>

                    <div className="drive-deadline">
                      <span>Application Deadline</span>
                      <strong>
                        {drive.deadline || "Not specified"}
                      </strong>
                    </div>
                  </div>

                  {/* Job Description */}
                  <div className="student-drive-description">
                    <h4>Job Description</h4>
                    <p>
                      {drive.jobDescription ||
                        "No description available."}
                    </p>
                  </div>

                  {/* Apply Button */}
                  <button
                    type="button"
                    className="student-drive-apply-btn"
                    onClick={() => handleApply(drive.id)}
                    disabled={
                      applyingDriveId === drive.id || isApplied
                    }
                  >
                    {isApplied
                      ? "Already Applied"
                      : applyingDriveId === drive.id
                        ? "Applying..."
                        : "Apply Now"}
                  </button>

                  {/* Application Messages */}
                  {applicationMessage[drive.id] && (
                    <p className="application-success">
                      {applicationMessage[drive.id]}
                    </p>
                  )}

                  {applicationError[drive.id] && (
                    <p className="application-error">
                      {applicationError[drive.id]}
                    </p>
                  )}

                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default StudentDrives;
