
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import StudentSidebar from "../components/StudentSidebar";
import "./CompanyList.css";

function BuildingIcon() {
  return (
    <svg
      width="27"
      height="27"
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

function CompanyList() {
  const [companies, setCompanies] = useState([]);
  const [drives, setDrives] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);

  // Fetch companies and open drives
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [companyResponse, driveResponse] = await Promise.all([
          api.get("/companies"),
          api.get("/drives/open"),
        ]);

        const companyData =
          companyResponse.data?.data || companyResponse.data;

        const driveData =
          driveResponse.data?.data || driveResponse.data;

        setCompanies(Array.isArray(companyData) ? companyData : []);
        setDrives(Array.isArray(driveData) ? driveData : []);
      } catch (err) {
        console.error("Company fetch error:", err);
        setError("Unable to load companies. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Unique industry and location values
  const industries = useMemo(() => {
    return [
      ...new Set(
        companies
          .map((company) => company.industry?.trim())
          .filter(Boolean)
      ),
    ].sort();
  }, [companies]);

  const locations = useMemo(() => {
    return [
      ...new Set(
        companies
          .map((company) => company.location?.trim())
          .filter(Boolean)
      ),
    ].sort();
  }, [companies]);

  // Match open drives to a company
  const getCompanyDrives = (company) => {
    return drives.filter((drive) => {
      const driveCompanyId = drive.company?.id;
      const driveCompanyName =
        drive.company?.companyName || drive.companyName;

      if (
        driveCompanyId != null &&
        company.id != null
      ) {
        return Number(driveCompanyId) === Number(company.id);
      }

      return (
        driveCompanyName?.trim().toLowerCase() ===
        company.companyName?.trim().toLowerCase()
      );
    });
  };

  // Search and filters
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch = company.companyName
      ?.toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesIndustry =
      selectedIndustry === "All" ||
      company.industry === selectedIndustry;

    const matchesLocation =
      selectedLocation === "All" ||
      company.location === selectedLocation;

    return matchesSearch && matchesIndustry && matchesLocation;
  });

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedIndustry("All");
    setSelectedLocation("All");
  };

  return (
    <div className="student-companies-layout">

      <StudentSidebar />

      <main className="student-companies-main">

        {/* Page Header */}
        <header className="student-companies-header">
          <div>
            <h1>Explore Companies</h1>
            <p>
              Discover companies participating in campus placements.
            </p>
          </div>

          <div className="student-companies-count">
            <span>Registered Companies</span>
            <strong>{companies.length}</strong>
          </div>
        </header>

        {!loading && !error && (
          <>
            {/* Search and Filters */}
            <section className="company-filter-section">

              <div className="company-search-box">
                <span className="company-search-icon">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </span>

                <input
                  type="text"
                  placeholder="Search companies by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                aria-label="Filter by industry"
              >
                <option value="All">All Industries</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>

              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Filter by location"
              >
                <option value="All">All Locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="company-clear-btn"
                onClick={clearFilters}
              >
                Clear
              </button>

            </section>

            <div className="company-results-heading">
              <span>
                Showing <strong>{filteredCompanies.length}</strong> companies
              </span>
            </div>
          </>
        )}

        {/* Loading */}
        {loading ? (
          <div className="student-companies-state">
            Loading companies...
          </div>
        ) : error ? (
          <div className="student-companies-state company-error">
            {error}
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="student-companies-empty">
            <BuildingIcon />
            <h2>No Companies Found</h2>
            <p>
              Try changing your search or filters.
            </p>
            <button onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (

          /* Company Cards */
          <section className="student-company-grid">

            {filteredCompanies.map((company) => {
              const companyDrives = getCompanyDrives(company);

              return (
                <article
                  className="student-company-card"
                  key={company.id}
                >

                  <div className="company-card-top">
                    <div className="student-company-icon">
                      <BuildingIcon />
                    </div>

                    <span className="company-industry">
                      {company.industry || "Industry not specified"}
                    </span>
                  </div>

                  <h2>{company.companyName}</h2>

                  <p className="student-company-location">
                    {company.location || "Location not specified"}
                  </p>

                  <p className="company-description">
                    {company.description || "No description available."}
                  </p>

                  <div className="company-drive-count">
                    <span>Open Placement Drives</span>
                    <strong>{companyDrives.length}</strong>
                  </div>

                  <div className="company-card-actions">
                    <button
                      type="button"
                      className="company-details-btn"
                      onClick={() => setSelectedCompany(company)}
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="company-drives-btn"
                      onClick={() => {
                        window.sessionStorage.setItem(
                          "selectedCompany",
                          company.companyName
                        );
                        window.location.href = "/student/drives";
                      }}
                    >
                      View Drives
                    </button>
                  </div>

                </article>
              );
            })}

          </section>
        )}

        {/* Company Details Modal */}
        {selectedCompany && (
          <div
            className="company-modal-overlay"
            onClick={() => setSelectedCompany(null)}
          >
            <div
              className="company-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="company-modal-title"
              onClick={(e) => e.stopPropagation()}
            >

              <button
                type="button"
                className="company-modal-close"
                onClick={() => setSelectedCompany(null)}
                aria-label="Close details"
              >
                ×
              </button>

              <div className="company-modal-icon">
                <BuildingIcon />
              </div>

              <h2 id="company-modal-title">
                {selectedCompany.companyName}
              </h2>

              <span className="company-modal-industry">
                {selectedCompany.industry || "Industry not specified"}
              </span>

              <div className="company-modal-details">

                <div>
                  <span>Location</span>
                  <strong>
                    {selectedCompany.location || "Not specified"}
                  </strong>
                </div>

                <div>
                  <span>Website</span>
                  {selectedCompany.website ? (
                    <a
                      href={
                        /^https?:\/\//i.test(selectedCompany.website)
                          ? selectedCompany.website
                          : `https://${selectedCompany.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Website
                    </a>
                  ) : (
                    <strong>Not available</strong>
                  )}
                </div>

                <div>
                  <span>HR Email</span>
                  <strong>
                    {selectedCompany.hrEmail || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Contact Number</span>
                  <strong>
                    {selectedCompany.contactNumber || "Not available"}
                  </strong>
                </div>

                <div>
                  <span>Open Placement Drives</span>
                  <strong>
                    {getCompanyDrives(selectedCompany).length}
                  </strong>
                </div>

              </div>

              <div className="company-modal-description">
                <h3>About the Company</h3>
                <p>
                  {selectedCompany.description ||
                    "No company description available."}
                </p>
              </div>

              <button
                type="button"
                className="company-modal-action"
                onClick={() => {
                  window.sessionStorage.setItem(
                    "selectedCompany",
                    selectedCompany.companyName
                  );
                  window.location.href = "/student/drives";
                }}
              >
                View Placement Drives
              </button>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default CompanyList;
