
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "Dashboard",
      icon: "📊",
      path: "/admin/dashboard",
    },
    {
      title: "Manage Companies",
      icon: "🏢",
      path: "/companies",
    },
    {
      title: "Placement Drives",
      icon: "💼",
      path: "/placement-drives",
    },
    {
      title: "Manage Students",
      icon: "👥",
      path: "/admin/students",
    },
    {
      title: "Applications",
      icon: "📄",
      path: "/applications",
    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="placement-sidebar">
      <div className="sidebar-brand">
        <h2>PlaceTrack</h2>
        <span>PLACEMENT MANAGEMENT</span>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-section-title">ADMIN MENU</p>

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
        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
