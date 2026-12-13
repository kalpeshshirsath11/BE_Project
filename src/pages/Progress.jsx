import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PipelineSteps, PIPELINE_STAGES } from "../components/PipelineSteps.jsx";
import { Button } from "../components/Button.jsx";
import { Badge } from "../components/Badge.jsx";
import { Icon } from "../components/Icon.jsx";
import { getScanById, cancelScan } from "../api/scanApi.js";

const POLL_INTERVAL_MS = 400;

export function Progress() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    let pollTimer = null;

    async function pollScan() {
      try {
        const data = await getScanById(id);
        if (!isMounted) return;

        setScan(data);
        setFetchError("");
        setLoading(false);

        if (data.status === "done") {
          if (!redirectTimerRef.current) {
            redirectTimerRef.current = setTimeout(() => {
              if (isMounted) {
                navigate(`/report/${id}`);
              }
            }, 900);
          }
          return;
        }

        if (data.status === "running") {
          pollTimer = setTimeout(pollScan, POLL_INTERVAL_MS);
        }
      } catch (err) {
        if (!isMounted) return;
        setFetchError(err.message || "Unable to retrieve scan progress.");
        setLoading(false);
      }
    }

    pollScan();

    return () => {
      isMounted = false;
      if (pollTimer) clearTimeout(pollTimer);
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, [id, navigate]);

  const isCompleted = scan?.status === "done";
  const isFailed = scan?.status === "failed";

  // Total timer ticker synced with scan start time while running
  useEffect(() => {
    if (!scan || scan.status !== "running") return;

    const timer = setInterval(() => {
      const startedMs = Date.parse(scan.startedAt);
      if (!Number.isNaN(startedMs)) {
        setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startedMs) / 1000)));
      } else {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [scan]);

  const displayedElapsedSeconds =
    !scan || scan.status === "running"
      ? elapsedSeconds
      : typeof scan.durationMs === "number" && scan.durationMs > 0
      ? Math.max(1, Math.round(scan.durationMs / 1000))
      : elapsedSeconds;

  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      const updated = await cancelScan(id);
      setScan(updated);
    } catch (err) {
      setFetchError(err.message || "Failed to cancel scan.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-container mx-auto px-4 py-16 text-center font-mono text-xs text-ink-muted">
        Connecting to static analysis engine...
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="max-w-container mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold font-sans text-ink">Scan Not Found</h2>
        <p className="text-xs text-ink-muted font-mono">
          {fetchError || `ID: ${id}`}
        </p>
        <Button variant="secondary" onClick={() => navigate("/")}>
          Return to Scan Launcher
        </Button>
      </div>
    );
  }

  const activeStage = isCompleted
    ? PIPELINE_STAGES.length
    : Math.min(scan.activeStage ?? 0, PIPELINE_STAGES.length - 1);

  const stageTimes = {};
  if (scan.stageTimes) {
    for (const [key, value] of Object.entries(scan.stageTimes)) {
      stageTimes[Number(key)] = value;
    }
  }

  const failedReason = scan.error || "Execution aborted before completion.";

  return (
    <div className="max-w-container mx-auto px-4 py-8 space-y-8 text-left max-w-3xl">
      {/* Header Info Box */}
      <div className="bg-paper-surface border border-rule-strong p-5 rounded-[2px] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-subtle pb-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-teal font-semibold">
              PIPELINE EXECUTION MONITOR
            </span>
            <h1 className="text-xl font-bold font-sans text-ink truncate mt-0.5">
              {scan.repo}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="neutral" size="md">
              {scan.source}
            </Badge>
            <Badge variant={isCompleted ? "teal" : isFailed ? "critical" : "outline"} size="md">
              {isCompleted ? "COMPLETED" : isFailed ? "HALTED" : "IN PROGRESS"}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div>
            <div className="text-ink-muted text-[10px] uppercase">Scan ID</div>
            <div className="text-ink font-semibold truncate">{scan.id}</div>
          </div>
          <div>
            <div className="text-ink-muted text-[10px] uppercase">Total Time</div>
            <div className="text-ink font-semibold">{displayedElapsedSeconds}s elapsed</div>
          </div>
          <div>
            <div className="text-ink-muted text-[10px] uppercase">Target Language</div>
            <div className="text-ink font-semibold">{scan.languages?.join(", ") || "Python, Java"}</div>
          </div>
          <div>
            <div className="text-ink-muted text-[10px] uppercase">Analysis Engine</div>
            <div className="text-ink font-semibold">AST + Token Regex</div>
          </div>
        </div>
      </div>

      {/* Vertical Pipeline Steps Container */}
      <div className="bg-paper-surface border border-rule-subtle p-6 rounded-[2px] space-y-6">
        <div className="flex items-center justify-between border-b border-rule-subtle pb-3">
          <div className="font-mono text-xs font-semibold uppercase text-ink flex items-center gap-2">
            <span className="text-teal">02</span>
            <span>Static Analysis Execution Stages</span>
          </div>
          <span className="font-mono text-xs text-ink-muted">
            Stage {Math.min(activeStage + 1, PIPELINE_STAGES.length)} of {PIPELINE_STAGES.length}
          </span>
        </div>

        <PipelineSteps
          activeStageIndex={activeStage}
          stageTimes={stageTimes}
          isFailed={isFailed}
          failedReason={failedReason}
        />

        {/* Footer Actions */}
        <div className="pt-4 border-t border-rule-subtle flex flex-wrap items-center justify-between gap-3">
          <div>
            {isCompleted ? (
              <span className="text-xs font-mono text-teal font-semibold flex items-center gap-1.5">
                <Icon name="check" size={14} />
                <span>All 6 stages completed. Generating inventory report...</span>
              </span>
            ) : isFailed ? (
              <span className="text-xs font-mono text-sev-critical font-semibold flex items-center gap-1.5">
                <Icon name="warning" size={14} />
                <span>{failedReason}</span>
              </span>
            ) : (
              <span className="text-xs text-ink-muted font-mono">
                Static inspection in progress. Do not close browser window.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isCompleted && !isFailed && (
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCancel}
                disabled={isCancelling}
              >
                {isCancelling ? "Cancelling..." : "Cancel Pipeline"}
              </Button>
            )}

            {isCompleted && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/report/${id}`)}
                icon={<Icon name="arrowRight" size={14} />}
                iconPosition="right"
              >
                Open Audit Report
              </Button>
            )}

            {isFailed && (
              <Button variant="secondary" size="sm" onClick={() => navigate("/")}>
                Return to Home
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
