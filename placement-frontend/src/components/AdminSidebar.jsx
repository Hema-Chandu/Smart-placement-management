
import { NavLink, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { title: "Dashboard", icon: "📊", path: "/admin/dashboard" },
    { title: "Manage Companies", icon: "🏢", path: "/admin/companies" },
    { title: "Placement Drives", icon: "💼", path: "/admin/drives" },
    { title: "Manage Students", icon: "👥", path: "/admin/students" },
    { title: "Applications", icon: "📄", path: "/admin/applications" },
  ];

  return (
    <aside className="admin-sidebar">
      <h2>PlaceTrack</h2>
      <p className="admin-sidebar-label">ADMIN MENU</p>

      <nav className="admin-sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "admin-menu-link active" : "admin-menu-link"
            }
          >
            <span>{item.icon}</span>
            {item.title}
          </NavLink>
        ))}
      </nav>

      <button className="admin-sidebar-logout" onClick={handleLogout}>
        ↪ Logout
      </button>
    </aside>
  );
}

export default AdminSidebar;
