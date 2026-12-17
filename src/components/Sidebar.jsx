import React from "react";
import "./Sidebar.css";

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "⊞" },
  { id: "activities", label: "Activities", icon: "📋" },
  { id: "attendance", label: "Attendance", icon: "📅" },
  { id: "outcomes", label: "Learning Outcomes", icon: "🎓" },
  { id: "insights", label: "AI Insights", icon: "💡", badge: "2" }
];

export default function Sidebar({
  activeTab = "dashboard",
  onSelectTab,
  isOpen = false,
  onClose,
  connectedBlocksCount = 4,
  blockNamesText = "Mulshi, Velhe, Khed, Bhor",
  alertCount = 2
}) {
  const handleSelect = (id) => {
    if (onSelectTab) onSelectTab(id);
    if (onClose) onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`udaan-sidebar ${isOpen ? "open" : ""}`}>
        <div>
          <div className="sidebar-brand">
            <div className="brand-logo-box">✨</div>
            <div className="brand-text-wrap">
              <span className="brand-title">Udaan.</span>
              <span className="brand-subtitle">IMPACT TRACKER</span>
            </div>
            {onClose && (
              <button
                type="button"
                className="sidebar-close-btn"
                onClick={onClose}
                aria-label="Close Sidebar"
              >
                ✕
              </button>
            )}
          </div>

          <nav className="sidebar-nav" aria-label="Main Navigation">
            {MENU_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const badgeValue = item.id === "insights" ? alertCount : item.badge;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-nav-item ${isActive ? "active" : ""}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <span className="nav-item-icon">{item.icon}</span>
                  <span className="nav-item-label">{item.label}</span>
                  {badgeValue > 0 && (
                    <span className="nav-item-badge">{badgeValue}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sync-status-card">
            <div className="sync-dot-row">
              <span className="sync-dot"></span>
              <strong>{connectedBlocksCount} Blocks Connected</strong>
            </div>
            <p>{blockNamesText}</p>
          </div>

          <button
            type="button"
            className={`sidebar-nav-item settings-btn ${
              activeTab === "settings" ? "active" : ""
            }`}
            onClick={() => handleSelect("settings")}
          >
            <span className="nav-item-icon">⚙️</span>
            <span className="nav-item-label">Settings</span>
          </button>
        </div>
      </aside>
    </>
  );
}