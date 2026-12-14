
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  MessageSquareText,
  ClipboardList,
  Lightbulb,
  CircleUserRound,
  LogOut,
  ChevronDown,
  Menu,
  X
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigationItems = [
  {
    label: "Testimony",
    description: "Share your testimony",
    path: "/dashboard/testimony",
    icon: MessageSquareText
  },
  {
    label: "Christmas Quiz",
    description: "Participate in the quiz",
    path: "/dashboard/quiz",
    icon: ClipboardList
  },
  {
    label: "Suggestions",
    description: "Share your ideas",
    path: "/dashboard/suggestions",
    icon: Lightbulb
  }
];

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const initials = user?.fullName
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="dashboard-layout">

      {/* Mobile navigation backdrop */}
      {sidebarOpen && (
        <button
          className="mobile-sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close navigation menu"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? "mobile-open" : ""
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-top">
            <h2>GPE-askme</h2>

            <button
              className="mobile-sidebar-close"
              onClick={closeSidebar}
              aria-label="Close navigation"
            >
              <X size={22} />
            </button>
          </div>

          <span>Glorious Priceless Entertainment</span>
        </div>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={22} strokeWidth={1.8} />

                <span className="sidebar-link-label">
                  {item.label}
                </span>

                <span className="sidebar-link-description">
                  {item.description}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span>GPE December Hangout</span>
        </div>
      </aside>

      {/* Main dashboard */}
      <div className="dashboard-main">

        <header className="dashboard-header">

          {/* Mobile header */}
          <div className="mobile-header-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
            >
              <Menu size={24} />
            </button>

            <span className="mobile-header-brand">
              GPE-askme
            </span>
          </div>

          <div className="header-spacer" />

          {/* Account menu */}
          <div className="account-container">
            <button
              className="account-button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label="Open account menu"
            >
              <span className="account-avatar">
                {initials || <CircleUserRound size={21} />}
              </span>

              <ChevronDown size={16} />
            </button>

            {menuOpen && (
              <div className="account-menu">
                <div className="account-details">
                  <strong>{user?.fullName}</strong>
                  <span>{user?.email}</span>
                </div>

                <button
                  className="logout-button"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;
