
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MessageSquareText,
  ClipboardList,
  FileText,
  Lightbulb,
  LogOut,
  ChevronDown,
  ShieldCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigationItems = [
  {
    label: "Overview",
    description: "Administration summary",
    path: "/admin",
    icon: LayoutDashboard,
    end: true
  },
  {
    label: "Testimonies",
    description: "Review member testimonies",
    path: "/admin/testimonies",
    icon: MessageSquareText
  },
  {
    label: "Quiz Management",
    description: "Create and manage questions",
    path: "/admin/quizzes",
    icon: ClipboardList
  },
  {
    label: "Quiz Responses",
    path: "/admin/responses",
    icon: ClipboardList
  },
  {
    label: "Suggestions",
    description: "Review member suggestions",
    path: "/admin/suggestions",
    icon: Lightbulb
  }
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.fullName
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2>GPE-askme</h2>
            <span>GPE Administration</span>
          </div>
        </div>

        <div className="admin-sidebar-divider" />

        <div className="admin-nav-heading">
          WORKSPACE
        </div>

        <nav className="admin-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />

                <span className="admin-nav-copy">
                  <strong>{item.label}</strong>
                  <small>{item.description}</small>
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-divider" />
          <p>Glorious Priceless Entertainment</p>
          <span>December Hangout 2026</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-label">
            <span>Administration</span>
            <span className="admin-topbar-separator">/</span>
            <strong>Workspace</strong>
          </div>

          <div className="admin-account-wrapper">
            <button
              type="button"
              className="admin-account-button"
              onClick={() => setAccountMenuOpen((previous) => !previous)}
              aria-expanded={accountMenuOpen}
            >
              <span className="admin-avatar">
                {initials || "AD"}
              </span>

              <span className="admin-account-details">
                <strong>{user?.fullName || "Administrator"}</strong>
                <small>Administrator</small>
              </span>

              <ChevronDown size={16} />
            </button>

            {accountMenuOpen && (
              <>
                <button
                  type="button"
                  className="admin-menu-backdrop"
                  aria-label="Close account menu"
                  onClick={() => setAccountMenuOpen(false)}
                />

                <div className="admin-account-menu">
                  <div className="admin-menu-user">
                    <strong>{user?.fullName}</strong>
                    <span>{user?.email}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="admin-logout-button"
                  >
                    <LogOut size={17} />
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
