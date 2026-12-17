import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Activities from "./pages/Activities";
import Attendance from "./pages/Attendance";
import LearningOutcomes from "./pages/LearningOutcomes";
import Insights from "./pages/Insights";

import "./App.css";

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBlock, setSelectedBlock] = useState("All");
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <div className="main-content">
          <Navbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectBlockFromNotif={(block) => setSelectedBlock(block)}
            onResetDemoData={() => {
              setSearchQuery("");
              setSelectedBlock("All");
              setResetSignal((n) => n + 1);
            }}
          />

          <main className="page-content">
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedBlock={selectedBlock}
                    onSelectBlock={setSelectedBlock}
                    resetSignal={resetSignal}
                  />
                }
              />
              <Route path="/activities" element={<Activities />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/learning-outcomes" element={<LearningOutcomes />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;