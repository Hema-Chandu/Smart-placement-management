
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function StudentSidebar() {
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Dashboard",
      icon: "🏠",
      path: "/student/dashboard",
    },
    {
      title: "My Profile",
      icon: "👤",
      path: "/student/profile",
    },
    {
      title: "Placement Drives",
      icon: "💼",
      path: "/student/drives",
    },
    {
      title: "Companies",
      icon: "🏢",
      path: "/student/companies",
    },
    {
      title: "My Applications",
      icon: "📄",
      path: "/student/applications",
    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("studentId");
    navigate("/login");
  };

  return (
    <aside className="placement-sidebar">
      <div className="sidebar-brand">
        <h2>PlaceTrack</h2>
        <span>PLACEMENT MANAGEMENT</span>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-section-title">STUDENT MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.title}</span>
          </NavLink>
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={handleLogout}>
          <span>🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default StudentSidebar;
