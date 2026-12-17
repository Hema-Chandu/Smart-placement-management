
import { useEffect, useState } from "react";
import api from "../services/api";
import AdminSidebar from "../components/AdminSidebar";
import "./PlacementDrives.css";

function PlacementDrives() {
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    companyId: "",
    jobRole: "",
    packageLpa: "",
    minCgpa: "",
    eligibleBranches: "",
    maxBacklogs: "",
    deadline: "",
    jobDescription: "",
    location: "",
    status: "OPEN",
  };

  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [driveResponse, companyResponse] = await Promise.all([
        api.get("/drives"),
        api.get("/companies"),
      ]);

      setDrives(driveResponse.data);
      setCompanies(companyResponse.data);
    } catch (error) {
      setMessage("Unable to load placement drives or companies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const payload = {
      company: {
        id: Number(form.companyId),
      },
      jobRole: form.jobRole,
      packageLpa: Number(form.packageLpa),
      minCgpa: Number(form.minCgpa),
      eligibleBranches: form.eligibleBranches,
      maxBacklogs: Number(form.maxBacklogs),
      deadline: form.deadline,
      jobDescription: form.jobDescription,
      location: form.location,
      status: form.status,
    };

    try {
      if (editingId) {
        await api.put(`/drives/${editingId}`, payload);
        setMessage("Placement drive updated successfully!");
      } else {
        await api.post("/drives", payload);
        setMessage("Placement drive added successfully!");
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to save placement drive."
      );
    }
  };

  const handleEdit = (drive) => {
    setEditingId(drive.id);

    setForm({
      companyId: String(drive.companyId),
      jobRole: drive.jobRole || "",
      packageLpa: drive.packageLpa ?? "",
      minCgpa: drive.minCgpa ?? "",
      eligibleBranches: drive.eligibleBranches || "",
      maxBacklogs: drive.maxBacklogs ?? "",
      deadline: drive.deadline || "",
      jobDescription: drive.jobDescription || "",
      location: drive.location || "",
      status: drive.status || "OPEN",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this drive?")) {
      return;
    }

    try {
      await api.delete(`/drives/${id}`);
      setMessage("Placement drive deleted successfully!");
      await fetchData();
    } catch (error) {
      setMessage("Failed to delete placement drive.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
  };

  return (
    <div className="drives-layout">
      <AdminSidebar />

      <main className="drives-page">
        <header className="drives-header">
          <div>
            <h1>Manage Placement Drives</h1>
            <p>Create and manage company recruitment drives.</p>
          </div>

          <div className="drives-count">
            Total Drives <strong>{drives.length}</strong>
          </div>
        </header>

        {message && (
          <div className="drives-message">
            {message}
          </div>
        )}

        <section className="drive-form-card">
          <h2>
            {editingId
              ? "Edit Placement Drive"
              : "Add New Placement Drive"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="drive-form-grid">
              <div className="drive-field">
                <label>Company</label>
                <select
                  name="companyId"
                  value={form.companyId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Company</option>

                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="drive-field">
                <label>Job Role</label>
                <input
                  name="jobRole"
                  value={form.jobRole}
                  onChange={handleChange}
                  placeholder="e.g. Java Developer"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Package (LPA)</label>
                <input
                  type="number"
                  name="packageLpa"
                  value={form.packageLpa}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Minimum CGPA</label>
                <input
                  type="number"
                  name="minCgpa"
                  value={form.minCgpa}
                  onChange={handleChange}
                  min="0"
                  max="10"
                  step="0.01"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Eligible Branches</label>
                <input
                  name="eligibleBranches"
                  value={form.eligibleBranches}
                  onChange={handleChange}
                  placeholder="ISE,CSE,ECE"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Maximum Backlogs</label>
                <input
                  type="number"
                  name="maxBacklogs"
                  value={form.maxBacklogs}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Application Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="drive-field">
                <label>Job Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Bangalore"
                  required
                />
              </div>

              <div className="drive-field">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="OPEN">OPEN</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div className="drive-field drive-full-width">
                <label>Job Description</label>
                <textarea
                  name="jobDescription"
                  value={form.jobDescription}
                  onChange={handleChange}
                  placeholder="Enter job description..."
                  rows="3"
                  required
                />
              </div>
            </div>

            <div className="drive-form-actions">
              <button type="submit" className="drive-submit-btn">
                {editingId ? "Update Drive" : "Add Drive"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="drive-cancel-btn"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="drive-table-card">
          <h2>Placement Drives</h2>

          {loading ? (
            <p>Loading placement drives...</p>
          ) : drives.length === 0 ? (
            <p>No placement drives found.</p>
          ) : (
            <div className="drive-table-wrapper">
              <table className="drive-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Job Role</th>
                    <th>Company</th>
                    <th>Package</th>
                    <th>Min CGPA</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {drives.map((drive) => (
                    <tr key={drive.id}>
                      <td>{drive.id}</td>
                      <td>{drive.jobRole}</td>
                      <td>{drive.companyName}</td>
                      <td>{drive.packageLpa} LPA</td>
                      <td>{drive.minCgpa}</td>
                      <td>{drive.deadline}</td>

                      <td>
                        <span
                          className={`drive-status ${drive.status?.toLowerCase()}`}
                        >
                          {drive.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="drive-edit-btn"
                          onClick={() => handleEdit(drive)}
                        >
                          Edit
                        </button>

                        <button
                          className="drive-delete-btn"
                          onClick={() => handleDelete(drive.id)}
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
        </section>
      </main>
    </div>
  );
}

export default PlacementDrives;
