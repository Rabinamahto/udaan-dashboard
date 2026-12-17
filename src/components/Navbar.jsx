import React, { useState, useEffect, useRef } from "react";
import "./Navbar.css";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "Bhor Block Assessment Gap",
    desc: "Only 18% midline tests completed so far—learning gain withheld.",
    time: "15m ago",
    unread: true,
    type: "warning"
  },
  {
    id: 2,
    title: "Khed Attendance vs Fluency Alert",
    desc: "Attendance is 86%, but reading fluency gain is +12%.",
    time: "2h ago",
    unread: true,
    type: "info"
  },
  {
    id: 3,
    title: "Mulshi Weekly Sync Complete",
    desc: "All 4 reading centers submitted attendance & story scores.",
    time: "Yesterday",
    unread: false,
    type: "success"
  }
];

export default function Navbar({
  onToggleSidebar,
  searchQuery = "",
  onSearchChange,
  onSelectBlockFromNotif,
  onResetDemoData
}) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setShowNotifMenu(false);
        setShowProfileMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleNotifClick = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
    );
    if (onSelectBlockFromNotif) {
      if (notif.title.includes("Bhor")) onSelectBlockFromNotif("Bhor");
      else if (notif.title.includes("Khed")) onSelectBlockFromNotif("Khed");
      else if (notif.title.includes("Mulshi")) onSelectBlockFromNotif("Mulshi");
    }
    setShowNotifMenu(false);
  };

  return (
    <header className="udaan-navbar">
      <div className="navbar-left">
        {onToggleSidebar && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
          >
            ☰
          </button>
        )}

        <div className="navbar-search-box">
          <span className="navbar-search-icon">🔍</span>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Quick search notes, blocks, coordinators... (Ctrl+K)"
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="navbar-clear-btn"
              onClick={() => onSearchChange && onSearchChange("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="navbar-right">
        {/* Notifications */}
        <div className="navbar-dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={() => {
              setShowNotifMenu((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
          >
            🔔
            {unreadCount > 0 && (
              <span className="navbar-badge-dot">{unreadCount}</span>
            )}
          </button>

          {showNotifMenu && (
            <div className="navbar-dropdown-menu notif-menu">
              <div className="dropdown-header">
                <strong>Alerts & Data Gaps</strong>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="dropdown-link-btn"
                    onClick={handleMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="dropdown-list">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={`notif-item ${n.unread ? "unread" : ""}`}
                    onClick={() => handleNotifClick(n)}
                  >
                    <div className="notif-title-row">
                      <span>{n.title}</span>
                      <small>{n.time}</small>
                    </div>
                    <p>{n.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="navbar-dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="navbar-profile-btn"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifMenu(false);
            }}
          >
            <span className="profile-avatar">MS</span>
            <div className="profile-meta">
              <strong>Meera Sawant</strong>
              <small>Programme Manager</small>
            </div>
          </button>

          {showProfileMenu && (
            <div className="navbar-dropdown-menu profile-menu">
              <div className="dropdown-header">
                <div>
                  <strong>Meera Sawant</strong>
                  <div style={{ fontSize: "12px", opacity: 0.75 }}>
                    Udaan Foundation • Pune Cluster
                  </div>
                </div>
              </div>

              {onResetDemoData && (
                <button
                  type="button"
                  className="dropdown-action-item"
                  onClick={() => {
                    onResetDemoData();
                    setShowProfileMenu(false);
                  }}
                >
                  ↺ Reset Sample NGO Data
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}