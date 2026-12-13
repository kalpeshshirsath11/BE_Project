import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Header } from "./components/Header.jsx";
import { Home } from "./pages/Home.jsx";
import { Progress } from "./pages/Progress.jsx";
import { Report } from "./pages/Report.jsx";
import { Print } from "./pages/Print.jsx";
import { About } from "./pages/About.jsx";
import { StyleGuide } from "./pages/StyleGuide.jsx";
import { NotFound } from "./pages/NotFound.jsx";

function AppLayout({ children }) {
  const location = useLocation();
  const isPrintView = location.pathname.includes("/print");

  return (
    <div className="min-h-screen flex flex-col bg-paper-canvas text-ink">
      {!isPrintView && <Header />}
      <main className="flex-1 w-full">{children}</main>
      {!isPrintView && (
        <footer className="w-full bg-paper-sunken border-t border-rule-subtle py-6 mt-12 text-center text-xs font-mono text-ink-muted select-none">
          <div className="max-w-container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <span>Pune Institute of Computer Technology (PICT), Pune</span>
              <span className="mx-2 text-rule-subtle">•</span>
              <span>Dept. of Information Technology</span>
            </div>
            <div>
              <span>B.E. Final Year Project 2026–2027</span>
              <span className="mx-2 text-rule-subtle">•</span>
              <span className="text-teal font-semibold">NIST PQC Aligned</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scan/:id/progress" element={<Progress />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/report/:id/print" element={<Print />} />
          <Route path="/about" element={<About />} />
          <Route path="/styleguide" element={<StyleGuide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
