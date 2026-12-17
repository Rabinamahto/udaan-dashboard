import React, { useState, useEffect } from "react";
import "./Dashboard.css";

const STORAGE_KEY_DATA = "udaan_programme_data_v1";
const STORAGE_KEY_NOTES = "udaan_field_notes_v1";

const BLOCK_COLORS = {
  Mulshi: "green",
  Velhe: "blue",
  Khed: "amber",
  Bhor: "red"
};

// Demo NGO data (synthetic data, not real beneficiary records)
const INITIAL_DATA = {
  Mulshi: {
    centers: 4,
    sessions: 42,
    children: 130,
    attendance: 89,
    readingGain: 38,
    testedPct: 96,
    trend: [48, 55, 62, 68, 76, 84],
    insight: {
      headline: "Mulshi leads all blocks with +38% reading fluency gain.",
      body: "89% attendance paired with 15-minute peer reading circles helped children improve their reading.",
      action: "Share Mulshi's phonics warm-up routine with Khed facilitators."
    }
  },
  Velhe: {
    centers: 4,
    sessions: 38,
    children: 115,
    attendance: 82,
    readingGain: 31,
    testedPct: 92,
    trend: [42, 49, 54, 58, 65, 72],
    insight: {
      headline: "Velhe shows steady +31% fluency improvement.",
      body: "Evening club timings were changed based on parent feedback, helping improve attendance.",
      action: "Continue Saturday catch-up sessions."
    }
  },
  Khed: {
    centers: 4,
    sessions: 36,
    children: 136,
    attendance: 86,
    readingGain: 12,
    testedPct: 88,
    trend: [44, 50, 53, 52, 55, 57],
    insight: {
      headline: "Khed has good attendance, but reading fluency rose only +12%.",
      body: "Field notes show that two new facilitators need syllable-card training.",
      action: "Arrange a coaching session with Mulshi's lead mentor."
    }
  },
  Bhor: {
    centers: 4,
    sessions: 26,
    children: 99,
    attendance: 74,
    readingGain: null,
    testedPct: 18,
    trend: [40, 44, 48, 46, 47, 48],
    insight: {
      headline: "Bhor learning gains cannot be reliably measured yet.",
      body: "Only 18% of children have completed midline reading tests. Reporting a learning gain now would be inaccurate.",
      action: "Complete the remaining reading assessments before publishing impact figures."
    }
  }
};

const INITIAL_NOTES = [
  {
    id: 1,
    block: "Khed",
    tag: "Session Quality",
    tagType: "warning",
    author: "Suresh Patil • Field Coordinator",
    time: "2h ago",
    text: "Attendance is full in Chakan center, but two new facilitators need help using level-2 phonics cards."
  },
  {
    id: 2,
    block: "Bhor",
    tag: "Missing Data",
    tagType: "danger",
    author: "Anita Deshmukh • Cluster Lead",
    time: "Yesterday",
    text: "Road to Ambavade was flooded. Only 18 of 99 children have completed midline reading tests."
  },
  {
    id: 3,
    block: "Mulshi",
    tag: "Bright Spot",
    tagType: "success",
    author: "Ramesh Kulkarni • Facilitator",
    time: "2 days ago",
    text: "Peer reading circles helped children read a complete story."
  }
];

export default function Dashboard({
  activeTab = "dashboard",
  onSelectTab,
  searchQuery = "",
  onSearchChange,
  selectedBlock = "All",
  onSelectBlock,
  resetSignal = 0
}) {
  const [programmeData, setProgrammeData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATA);
      return saved ? JSON.parse(saved) : INITIAL_DATA;
    } catch {
      return INITIAL_DATA;
    }
  });

  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTES);
      return saved ? JSON.parse(saved) : INITIAL_NOTES;
    } catch {
      return INITIAL_NOTES;
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Add update form state
  const [formBlock, setFormBlock] = useState("Bhor");
  const [formSessions, setFormSessions] = useState(4);
  const [formTests, setFormTests] = useState(25);
  const [formNote, setFormNote] = useState("");

  // Persist to localStorage (100% client-side, no backend)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(programmeData));
    } catch {
      // Ignore storage quota errors
    }
  }, [programmeData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(notes));
    } catch {
      // Ignore storage quota errors
    }
  }, [notes]);

  // Handle demo reset triggered from Navbar profile menu
  useEffect(() => {
    if (resetSignal > 0) {
      setProgrammeData(INITIAL_DATA);
      setNotes(INITIAL_NOTES);
      localStorage.removeItem(STORAGE_KEY_DATA);
      localStorage.removeItem(STORAGE_KEY_NOTES);
      if (onSelectBlock) onSelectBlock("All");
      if (onSearchChange) onSearchChange("");
    }
  }, [resetSignal, onSelectBlock, onSearchChange]);

  const activeBlocks =
    selectedBlock === "All"
      ? Object.keys(programmeData)
      : [selectedBlock];

  // Calculate programme metrics
  let totalSessions = 0;
  let totalChildren = 0;
  let weightedAttendance = 0;
  let totalTestedKids = 0;
  let verifiedGainSum = 0;
  let verifiedChildrenCount = 0;
  let totalCenters = 0;

  activeBlocks.forEach((block) => {
    const item = programmeData[block];
    if (!item) return;

    totalSessions += item.sessions;
    totalChildren += item.children;
    totalCenters += item.centers;
    weightedAttendance += item.attendance * item.children;

    const testedKids = Math.round((item.testedPct / 100) * item.children);
    totalTestedKids += testedKids;

    // Only include blocks with at least 50% test coverage
    if (item.readingGain !== null && item.testedPct >= 50) {
      verifiedGainSum += item.readingGain * item.children;
      verifiedChildrenCount += item.children;
    }
  });

  const avgAttendance = totalChildren
    ? Math.round(weightedAttendance / totalChildren)
    : 0;

  const testedCoverage = totalChildren
    ? Math.round((totalTestedKids / totalChildren) * 100)
    : 0;

  const pendingAssessments = Math.max(0, totalChildren - totalTestedKids);

  const avgFluencyGain =
    verifiedChildrenCount > 0
      ? Math.round(verifiedGainSum / verifiedChildrenCount)
      : null;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

  const trendValues = months.map((_, index) => {
    const sum = activeBlocks.reduce(
      (acc, block) => acc + (programmeData[block]?.trend[index] ?? 0),
      0
    );
    return Math.round(sum / Math.max(1, activeBlocks.length));
  });

  const currentInsight =
    selectedBlock === "All"
      ? {
          headline:
            "Reach & attendance are strong, but learning gains vary across blocks.",
          body: "Mulshi (+38%) and Velhe (+31%) show solid fluency growth, Khed (+12%) needs facilitator phonics support, and Bhor (18% tested) has incomplete assessment data.",
          action:
            "Prioritize Bhor midline testing sync and peer-mentoring for Khed's new facilitators."
        }
      : programmeData[selectedBlock].insight;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredNotes = notes.filter((note) => {
    const matchesBlock =
      selectedBlock === "All" || note.block === selectedBlock;

    const matchesSearch =
      !normalizedQuery ||
      note.text.toLowerCase().includes(normalizedQuery) ||
      note.block.toLowerCase().includes(normalizedQuery) ||
      note.tag.toLowerCase().includes(normalizedQuery) ||
      note.author.toLowerCase().includes(normalizedQuery);

    return matchesBlock && matchesSearch;
  });

  const renderHighlightedText = (text) => {
    if (!normalizedQuery) return text;

    const escaped = normalizedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = text.split(new RegExp(`(${escaped})`, "gi"));

    return parts.map((part, index) =>
      part.toLowerCase() === normalizedQuery ? (
        <mark
          key={index}
          style={{
            backgroundColor: "#fef08a",
            color: "#0f172a",
            padding: "0 3px",
            borderRadius: "4px",
            fontWeight: 600
          }}
        >
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const scrollToNotes = () => {
    const element = document.getElementById("field-notes-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleAddUpdate = (e) => {
    e.preventDefault();
    if (!formNote.trim()) return;

    const sessionsToAdd = Math.max(0, Number(formSessions) || 0);
    const testsToAdd = Math.max(0, Number(formTests) || 0);

    setProgrammeData((previous) => {
      const target = previous[formBlock];
      const currentTested = Math.round((target.testedPct / 100) * target.children);
      const updatedTested = Math.min(target.children, currentTested + testsToAdd);
      const updatedTestedPct = Math.round((updatedTested / target.children) * 100);

      return {
        ...previous,
        [formBlock]: {
          ...target,
          sessions: target.sessions + sessionsToAdd,
          testedPct: updatedTestedPct
          // Reading gain stays unchanged until verified learning scores are entered.
        }
      };
    });

    setNotes((previous) => [
      {
        id: Date.now(),
        block: formBlock,
        tag: "Live Update",
        tagType: "info",
        author: "Field Coordinator • Just added",
        time: "Just now",
        text: formNote.trim()
      },
      ...previous
    ]);

    setFormNote("");
    setFormSessions(4);
    setFormTests(25);
    setIsModalOpen(false);
  };

  const bhorTestedKids = Math.round(
    (programmeData.Bhor.testedPct / 100) * programmeData.Bhor.children
  );
  const bhorPendingKids = Math.max(0, programmeData.Bhor.children - bhorTestedKids);

  return (
    <div className="dashboard-container">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1>Programme Dashboard</h1>
          <p>
            After-School Reading Clubs • Reach, Outcomes &amp; Honest Data Health
          </p>
        </div>

        <div className="dash-controls">
          <select
            className="control-select"
            value={selectedBlock}
            onChange={(e) => onSelectBlock && onSelectBlock(e.target.value)}
          >
            <option value="All">All Blocks (4)</option>
            <option value="Mulshi">Mulshi Block</option>
            <option value="Velhe">Velhe Block</option>
            <option value="Khed">Khed Block</option>
            <option value="Bhor">Bhor Block ⚠️</option>
          </select>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => setIsReportModalOpen(true)}
          >
            📄 Print / Save Update
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setIsModalOpen(true)}
          >
            + Log Field Update
          </button>
        </div>
      </div>

      {/* Tab Sub-bar so every Sidebar item works smoothly */}
      {activeTab !== "dashboard" && (
        <div className="intelligence-grid" style={{ marginBottom: "18px" }}>
          <div className="ai-insight-card">
            <div className="ai-badge">
              Active View: {activeTab.toUpperCase()}
            </div>

            {activeTab === "activities" && (
              <>
                <h4>Session Delivery &amp; Reading Club Activities</h4>
                <p>
                  <strong>{totalSessions}</strong> reading club sessions conducted across{" "}
                  <strong>{totalCenters}</strong> centers in{" "}
                  <strong>{selectedBlock === "All" ? "4 blocks" : selectedBlock}</strong>.
                  Peer reading circles and phonics drills are active, with field notes
                  tracking facilitator readiness.
                </p>
              </>
            )}

            {activeTab === "attendance" && (
              <>
                <h4>Weekly Learner Participation &amp; Attendance</h4>
                <p>
                  Weighted average attendance is <strong>{avgAttendance}%</strong> across{" "}
                  <strong>{totalChildren}</strong> enrolled children (Grades 3–5).
                  Weather disruptions in Bhor and timing updates in Velhe directly shape
                  weekly turnout.
                </p>
              </>
            )}

            {activeTab === "outcomes" && (
              <>
                <h4>Learning Outcomes &amp; Data Verification Status</h4>
                <p>
                  Verified reading fluency gain:{" "}
                  <strong>
                    {avgFluencyGain !== null ? `+${avgFluencyGain}%` : "Withheld / Pending"}
                  </strong>{" "}
                  ({testedCoverage}% assessment coverage; {pendingAssessments} children
                  still pending tests).
                </p>
              </>
            )}

            {activeTab === "insights" && (
              <>
                <h4>Impact Intelligence: Spotting Gaps Before Reporting</h4>
                <p>
                  Comparing attendance against reading gains highlights where effort is
                  high but outcomes lag (Khed) or where evidence is too thin to claim
                  impact (Bhor).
                </p>
                <div className="ai-action-box">
                  <strong>Recommended Decision:</strong> {currentInsight.action}
                </div>
              </>
            )}

            {activeTab === "settings" && (
              <>
                <h4>Prototype Settings &amp; Guardrail Rules</h4>
                <p>
                  Runs 100% locally in the browser using synthetic demo NGO data (no
                  backend or real beneficiary PII). Blocks with under 50% test coverage
                  are excluded from headline fluency gains.
                </p>
              </>
            )}

            <div style={{ marginTop: "10px" }}>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSelectTab && onSelectTab("dashboard")}
              >
                ← Back to full Dashboard overview
              </button>
            </div>
          </div>

          <div className="guardrail-card">
            <div className="guardrail-title">Block-by-Block Data Health</div>
            <ul style={{ margin: "8px 0 0", paddingLeft: "18px", fontSize: "13px" }}>
              {Object.entries(programmeData).map(([block, info]) => (
                <li key={block} style={{ marginBottom: "6px" }}>
                  <strong>{block}:</strong> {info.children} kids • {info.attendance}% att. •{" "}
                  {info.testedPct}% tested •{" "}
                  {info.readingGain !== null
                    ? `+${info.readingGain}% gain`
                    : "Gain pending (low coverage)"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Search Results Status */}
      {normalizedQuery && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
            background: "#eef2ff",
            border: "1px solid #c7d2fe",
            color: "#1e293b",
            padding: "10px 14px",
            borderRadius: "12px",
            marginBottom: "16px",
            fontSize: "13px"
          }}
        >
          <div>
            <strong>{filteredNotes.length}</strong> matching field{" "}
            {filteredNotes.length === 1 ? "note" : "notes"} for{" "}
            <strong>&quot;{searchQuery.trim()}&quot;</strong>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            {filteredNotes.length > 0 && (
              <button
                type="button"
                className="btn-primary"
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={scrollToNotes}
              >
                Jump to Results ↓
              </button>
            )}

            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "6px 12px", fontSize: "12px" }}
              onClick={() => onSearchChange && onSearchChange("")}
            >
              Clear Search
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon purple">📖</div>
          <div className="kpi-label">Sessions Held</div>
          <div className="kpi-value">{totalSessions}</div>
          <div className="kpi-meta">Across {totalCenters} reading centers</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon blue">👥</div>
          <div className="kpi-label">Children Reached</div>
          <div className="kpi-value">{totalChildren}</div>
          <div className="kpi-meta">Enrolled learners (Grades 3–5)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon amber">📅</div>
          <div className="kpi-label">Avg. Attendance</div>
          <div className="kpi-value">{avgAttendance}%</div>
          <div className="kpi-meta">Weekly club participation</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon green">📈</div>
          <div className="kpi-label">Fluency Gain</div>
          <div
            className={`kpi-value ${
              avgFluencyGain === null ? "text-warning" : ""
            }`}
          >
            {avgFluencyGain !== null ? `+${avgFluencyGain}%` : "Pending"}
          </div>
          <div className="kpi-meta">
            {avgFluencyGain !== null
              ? "Based on verified blocks (≥50% tested)"
              : "Insufficient test coverage"}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon violet">⏳</div>
          <div className="kpi-label">Pending Tests</div>
          <div className="kpi-value">{pendingAssessments}</div>
          <div className="kpi-meta">
            {pendingAssessments > 0 ? "Awaiting field sync" : "All assessments synced"}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Assessment Coverage */}
        <div className="chart-card">
          <h3 className="card-heading">Assessment Coverage</h3>

          <div className="donut-wrapper">
            <svg viewBox="0 0 180 180" className="donut-svg">
              <circle cx="90" cy="90" r="68" className="donut-track" />
              <circle
                cx="90"
                cy="90"
                r="68"
                className="donut-segment indigo"
                strokeDasharray={`${(testedCoverage / 100) * 427} 427`}
              />
            </svg>

            <div className="donut-center">
              <span className="donut-big">{testedCoverage}%</span>
              <span className="donut-small">Tested</span>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="dot indigo"></i>
              Verified ({totalTestedKids})
            </span>
            <span>
              <i className="dot slate"></i>
              Pending ({pendingAssessments})
            </span>
          </div>
        </div>

        {/* Progress Trend */}
        <div className="chart-card wide">
          <div className="card-header-inline">
            <h3 className="card-heading">Reading Fluency Progress Trend</h3>
            <span className="badge-pill">Jan – Jun</span>
          </div>

          <div className="line-chart-box">
            <svg viewBox="0 0 420 170" className="line-svg">
              {[30, 65, 100, 135].map((y, index) => (
                <g key={y}>
                  <line
                    x1="35"
                    y1={y}
                    x2="405"
                    y2={y}
                    className="grid-line"
                  />
                  <text x="10" y={y + 4} className="axis-text">
                    {90 - index * 15}
                  </text>
                </g>
              ))}

              <polygon
                fill="rgba(99, 102, 241, 0.12)"
                points={`45,145 ${trendValues
                  .map(
                    (value, index) =>
                      `${45 + index * 70},${155 - value * 1.3}`
                  )
                  .join(" ")} 395,145`}
              />

              <polyline
                fill="none"
                stroke="#6366f1"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={trendValues
                  .map(
                    (value, index) =>
                      `${45 + index * 70},${155 - value * 1.3}`
                  )
                  .join(" ")}
              />

              {trendValues.map((value, index) => {
                const cx = 45 + index * 70;
                const cy = 155 - value * 1.3;

                return (
                  <g key={months[index]}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r="4.5"
                      fill="#6366f1"
                      stroke="#fff"
                      strokeWidth="2"
                    />
                    <text x={cx - 10} y="164" className="axis-text">
                      {months[index]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Reach by Block (Fixed per-block colors) */}
        <div className="chart-card">
          <h3 className="card-heading">Reach by Block</h3>

          <div className="donut-wrapper">
            <svg viewBox="0 0 180 180" className="donut-svg">
              {(() => {
                const circumference = 427;
                let offset = 0;

                return Object.entries(programmeData).map(([block, item]) => {
                  const value =
                    selectedBlock === "All"
                      ? item.children
                      : block === selectedBlock
                        ? item.children
                        : 0;

                  const percentage = totalChildren
                    ? value / totalChildren
                    : 0;

                  const length = percentage * circumference;
                  const currentOffset = offset;
                  offset += length;

                  return (
                    <circle
                      key={block}
                      cx="90"
                      cy="90"
                      r="68"
                      className={`donut-segment ${BLOCK_COLORS[block] || "indigo"}`}
                      strokeDasharray={`${length} ${circumference}`}
                      strokeDashoffset={-currentOffset}
                    />
                  );
                });
              })()}
            </svg>

            <div className="donut-center">
              <span className="donut-big">{totalChildren}</span>
              <span className="donut-small">Children</span>
            </div>
          </div>

          <div className="chart-legend compact">
            {Object.entries(programmeData)
              .filter(
                ([block]) =>
                  selectedBlock === "All" || block === selectedBlock
              )
              .map(([block, item]) => (
                <span key={block}>
                  <i className={`dot ${BLOCK_COLORS[block] || "indigo"}`}></i>
                  {block} ({item.children})
                </span>
              ))}
          </div>
        </div>
      </div>

      {/* AI Insights and Data Guardrail */}
      <div className="intelligence-grid">
        <div className="ai-insight-card">
          <div className="ai-badge">✨ AI Impact Intelligence</div>
          <h4>{currentInsight.headline}</h4>
          <p>{currentInsight.body}</p>
          <div className="ai-action-box">
            <strong>Suggested Action:</strong> {currentInsight.action}
          </div>
        </div>

        <div className="guardrail-card">
          <div className="guardrail-title">
            ⚠️ Honest Data Guardrail (No Overclaiming)
          </div>

          {programmeData.Bhor.testedPct < 50 ? (
            <p>
              <strong>
                Bhor Block ({bhorPendingKids} children pending)
              </strong>{" "}
              has only submitted {programmeData.Bhor.testedPct}% of midline
              reading tests. Overall fluency gain excludes unverified Bhor
              scores.
            </p>
          ) : (
            <p>
              <strong>
                Bhor assessment coverage has reached {programmeData.Bhor.testedPct}%.
              </strong>{" "}
              Actual learning gain still requires verified assessment score
              entry.
            </p>
          )}

          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setFormBlock("Bhor");
              setIsModalOpen(true);
            }}
          >
            + Sync pending field scores →
          </button>
        </div>
      </div>

      {/* Field Coordinator Notes */}
      <div id="field-notes-section" className="feed-card">
        <div className="feed-header">
          <div>
            <h3>Field Coordinator WhatsApp Notes</h3>
            <p>Qualitative context explaining ground-level trends</p>
          </div>

          <span className="badge-pill">
            {filteredNotes.length} updates
          </span>
        </div>

        <div className="feed-list">
          {filteredNotes.length === 0 ? (
            <div className="feed-empty">
              <p>
                No matching field notes found
                {searchQuery ? ` for "${searchQuery}"` : ""}.
              </p>

              {searchQuery && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onSearchChange && onSearchChange("")}
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div key={note.id} className="feed-item">
                <div className="feed-meta">
                  <span className="block-pill">{note.block}</span>
                  <span className={`tag-pill ${note.tagType}`}>{note.tag}</span>
                  <span className="author-text">{note.author}</span>
                  <span className="time-text">{note.time}</span>
                </div>

                <p className="feed-text">
                  {renderHighlightedText(note.text)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Field Update Modal */}
      {isModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Log Quick Field Update</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUpdate} className="modal-form">
              <label>
                Block / Cluster
                <select
                  value={formBlock}
                  onChange={(e) => setFormBlock(e.target.value)}
                >
                  <option value="Bhor">Bhor Block (Pending Tests)</option>
                  <option value="Khed">Khed Block</option>
                  <option value="Mulshi">Mulshi Block</option>
                  <option value="Velhe">Velhe Block</option>
                </select>
              </label>

              <div className="form-row">
                <label>
                  Sessions Held (+)
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={formSessions}
                    onChange={(e) => setFormSessions(e.target.value)}
                  />
                </label>

                <label>
                  Reading Tests Synced (+)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formTests}
                    onChange={(e) => setFormTests(e.target.value)}
                  />
                </label>
              </div>

              <label>
                WhatsApp / Field Observation
                <textarea
                  rows="3"
                  required
                  placeholder="Write the field update..."
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="btn-primary">
                  Save &amp; Update Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-Page Programme Update & Print Modal */}
      {isReportModalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setIsReportModalOpen(false)}
        >
          <div
            className="modal-box report-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header no-print">
              <h3>1-Page Programme Update</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setIsReportModalOpen(false)}
                aria-label="Close report"
              >
                ✕
              </button>
            </div>

            <div className="report-sheet">
              <div className="report-top">
                <div>
                  <h2 className="report-title">Udaan — Programme Update</h2>
                  <p className="report-sub">
                    Scope:{" "}
                    <strong>
                      {selectedBlock === "All"
                        ? "All Blocks (4)"
                        : `${selectedBlock} Block`}
                    </strong>{" "}
                    • After-School Reading Clubs
                  </p>
                </div>
                <span className="badge-pill">Synthetic Demo Data</span>
              </div>

              <div className="report-stats-grid">
                <div className="report-stat">
                  <span>Sessions Held</span>
                  <strong>{totalSessions}</strong>
                </div>
                <div className="report-stat">
                  <span>Children Reached</span>
                  <strong>{totalChildren}</strong>
                </div>
                <div className="report-stat">
                  <span>Avg. Attendance</span>
                  <strong>{avgAttendance}%</strong>
                </div>
                <div className="report-stat">
                  <span>Fluency Gain</span>
                  <strong>
                    {avgFluencyGain !== null
                      ? `+${avgFluencyGain}%`
                      : "Pending"}
                  </strong>
                </div>
                <div className="report-stat">
                  <span>Pending Tests</span>
                  <strong>{pendingAssessments}</strong>
                </div>
              </div>

              <div className="report-section">
                <h4>Key Insight &amp; Action</h4>
                <p>
                  <strong>{currentInsight.headline}</strong>{" "}
                  {currentInsight.body}
                </p>
                <p>
                  <strong>Next Action:</strong> {currentInsight.action}
                </p>
              </div>

              <div className="report-section">
                <h4>Data Health &amp; Missing Data Note</h4>
                <p>
                  Assessment coverage is <strong>{testedCoverage}%</strong> (
                  {totalTestedKids} tested, {pendingAssessments} pending).
                  Blocks below 50% test coverage are excluded from headline
                  fluency gains so impact is never overclaimed.
                </p>
              </div>

              <div className="report-section">
                <h4>Recent Field Notes ({filteredNotes.length})</h4>
                {filteredNotes.length === 0 ? (
                  <p>No field notes for the current filter.</p>
                ) : (
                  <ul className="report-notes-list">
                    {filteredNotes.slice(0, 3).map((note) => (
                      <li key={note.id}>
                        <strong>[{note.block} • {note.tag}]</strong> {note.text}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="modal-actions no-print">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsReportModalOpen(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => window.print()}
              >
                🖨️ Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}