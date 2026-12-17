
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState("STUDENT");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter both email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const result = response.data;

      if (!result.success || !result.data) {
        setError(result.message || "Login failed. Please try again.");
        return;
      }

      const user = result.data;

      if (!user.token) {
        setError("Authentication token is missing.");
        return;
      }

      // Verify selected role with backend role
      if (user.role !== selectedRole) {
        setError(
          `This account is not registered as ${
            selectedRole === "STUDENT" ? "Student" : "Admin"
          }. Please select the correct login option.`
        );
        return;
      }

      // Store authentication details
      sessionStorage.setItem("token", user.token);
      sessionStorage.setItem("user", JSON.stringify(user));

      // Redirect according to role
      if (user.role === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (user.role === "STUDENT") {
        navigate("/student/dashboard");
      } else {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        setError("Unrecognized user role.");
      }

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to connect to the server. Please check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Branding */}
        <div className="login-brand">
          <div className="brand-icon">P</div>
          <h2>PlaceTrack</h2>
          <p>Smart Placement Management System</p>
        </div>

        {/* Heading */}
        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>Sign in to continue to your account.</p>
        </div>

        {/* Role Selection */}
        <div className="role-selection">
          <label>Login As</label>

          <div className="role-options">
            <button
              type="button"
              className={`role-option ${
                selectedRole === "STUDENT" ? "active" : ""
              }`}
              onClick={() => handleRoleChange("STUDENT")}
            >
              Student
            </button>

            <button
              type="button"
              className={`role-option ${
                selectedRole === "ADMIN" ? "active" : ""
              }`}
              onClick={() => handleRoleChange("ADMIN")}
            >
              Admin
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : `Sign In as ${
                  selectedRole === "STUDENT" ? "Student" : "Admin"
                }`}
          </button>

        </form>

        {/* Registration Link - Student Only */}
        {selectedRole === "STUDENT" && (
          <div className="register-link">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </div>
        )}

        {/* Footer */}
        <div className="login-footer">
          Smart Placement Management System
        </div>

      </div>
    </div>
  );
}

export default Login;
