
import { useEffect, useState } from "react";
import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import "./AdminCompanies.css";

function AdminCompanies() {
  const [companies, setCompanies] = useState([]);

  const [formData, setFormData] = useState({
    companyName: "",
    industry: "",
    location: "",
    website: "",
    hrEmail: "",
    contactNumber: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch all companies
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/companies");

      const data = response.data?.data || response.data;
      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching companies:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load companies. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add company
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.companyName.trim()) {
      setError("Company name is required.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/companies", {
        companyName: formData.companyName.trim(),
        industry: formData.industry.trim(),
        location: formData.location.trim(),
        website: formData.website.trim(),
        hrEmail: formData.hrEmail.trim(),
        contactNumber: formData.contactNumber.trim(),
        description: formData.description.trim(),
      });

      setMessage("Company added successfully!");

      setFormData({
        companyName: "",
        industry: "",
        location: "",
        website: "",
        hrEmail: "",
        contactNumber: "",
        description: "",
      });

      await fetchCompanies();
    } catch (err) {
      console.error("Error adding company:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to add company. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete company
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this company?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setMessage("");
      setError("");

      await api.delete(`/companies/${id}`);

      setMessage("Company deleted successfully!");

      setCompanies((previous) =>
        previous.filter((company) => company.id !== id)
      );
    } catch (err) {
      console.error("Error deleting company:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete company. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-companies-page">
      <AdminSidebar />

      <main className="admin-companies-content">
        <div className="admin-companies-header">
          <div>
            <h1>Manage Companies</h1>
            <p>Add and manage companies participating in campus placements.</p>
          </div>

          <div className="company-total">
            <span>Total Companies</span>
            <strong>{companies.length}</strong>
          </div>
        </div>

        {message && (
          <div className="company-alert success-alert">
            {message}
          </div>
        )}

        {error && (
          <div className="company-alert error-alert">
            {error}
          </div>
        )}

        {/* Add Company Form */}
        <section className="company-form-section">
          <div className="section-heading">
            <h2>Add New Company</h2>
            <p>Enter the company details below.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="company-form-grid">
              <div className="company-form-group">
                <label htmlFor="companyName">Company Name *</label>
                <input
                  id="companyName"
                  type="text"
                  name="companyName"
                  placeholder="Enter company name"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="company-form-group">
                <label htmlFor="industry">Industry</label>
                <input
                  id="industry"
                  type="text"
                  name="industry"
                  placeholder="e.g. IT, Finance, Healthcare"
                  value={formData.industry}
                  onChange={handleChange}
                />
              </div>

              <div className="company-form-group">
                <label htmlFor="location">Location</label>
                <input
                  id="location"
                  type="text"
                  name="location"
                  placeholder="Enter company location"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="company-form-group">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="url"
                  name="website"
                  placeholder="https://www.example.com"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              <div className="company-form-group">
                <label htmlFor="hrEmail">HR Email</label>
                <input
                  id="hrEmail"
                  type="email"
                  name="hrEmail"
                  placeholder="Enter HR email"
                  value={formData.hrEmail}
                  onChange={handleChange}
                />
              </div>

              <div className="company-form-group">
                <label htmlFor="contactNumber">Contact Number</label>
                <input
                  id="contactNumber"
                  type="tel"
                  name="contactNumber"
                  placeholder="Enter contact number"
                  value={formData.contactNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="company-form-group full-width">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Enter company description"
                  rows="4"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="add-company-btn"
              disabled={submitting}
            >
              {submitting ? "Adding Company..." : "Add Company"}
            </button>
          </form>
        </section>

        {/* Company List */}
        <section className="company-list-section">
          <div className="section-heading">
            <h2>Registered Companies</h2>
            <p>Companies available in the placement system.</p>
          </div>

          {loading ? (
            <p className="company-state">Loading companies...</p>
          ) : companies.length === 0 ? (
            <p className="company-state">No companies added yet.</p>
          ) : (
            <div className="company-table-wrapper">
              <table className="admin-company-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Industry</th>
                    <th>Location</th>
                    <th>HR Email</th>
                    <th>Contact</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {companies.map((company) => (
                    <tr key={company.id}>
                      <td className="company-name-cell">
                        {company.companyName}
                      </td>
                      <td>{company.industry || "—"}</td>
                      <td>{company.location || "—"}</td>
                      <td>{company.hrEmail || "—"}</td>
                      <td>{company.contactNumber || "—"}</td>
                      <td>
                        <button
                          type="button"
                          className="delete-company-btn"
                          onClick={() => handleDelete(company.id)}
                          disabled={deletingId === company.id}
                        >
                          {deletingId === company.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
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

export default AdminCompanies;
