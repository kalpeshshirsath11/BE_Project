import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button.jsx";
import { Icon } from "../components/Icon.jsx";

export function NotFound() {
  return (
    <div className="max-w-container mx-auto px-4 py-20 text-center space-y-6">
      <div className="inline-flex p-4 bg-paper-sunken border border-rule-subtle rounded-[2px] text-teal">
        <Icon name="warning" size={32} />
      </div>

      <div className="space-y-2">
        <div className="font-mono text-xs uppercase tracking-wider text-sev-critical font-bold">
          HTTP 404 • ROUTE NOT RESOLVED
        </div>
        <h1 className="text-2xl font-bold font-sans text-ink">
          Resource or Route Does Not Exist
        </h1>
        <p className="text-xs text-ink-muted max-w-md mx-auto font-sans leading-relaxed">
          The requested path does not map to a recognized audit report or scanner interface. Verify the URL or return to the scanner homepage.
        </p>
      </div>

      <div>
        <Link to="/">
          <Button variant="primary" size="md">
            Return to Scan Launcher
          </Button>
        </Link>
      </div>
    </div>
  );
}
