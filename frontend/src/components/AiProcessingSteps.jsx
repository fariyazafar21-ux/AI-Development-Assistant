import { useState, useEffect, useRef } from "react";

const STEP_DURATION_MS = 1100;

function IconCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function IconSpinner() {
  return (
    <svg className="ai-step-spinner" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

/**
 * Cosmetic step checklist shown while a single real network request is in flight.
 * It doesn't track real backend phases (we only have one request/response) —
 * it advances on a timer to give an honest sense of progress rather than a bare spinner,
 * and completes instantly once `active` goes false.
 *
 * Props:
 *  - active: boolean — true while the real request is in flight
 *  - steps: string[] — labels shown in order
 */
function AiProcessingSteps({ active, steps }) {
  const [visibleStepIndex, setVisibleStepIndex] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (active) {
      setVisibleStepIndex(0);
      intervalRef.current = setInterval(() => {
        setVisibleStepIndex((prev) => {
          const next = prev + 1;
          // Stop advancing at the second-to-last step; the last step only
          // completes once the real request actually resolves.
          return next >= steps.length - 1 ? steps.length - 1 : next;
        });
      }, STEP_DURATION_MS);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [active, steps.length]);

  if (!active) return null;

  return (
    <div className="ai-processing">
      {steps.map((label, i) => {
        const status =
          i < visibleStepIndex ? "done" : i === visibleStepIndex ? "active" : "pending";
        return (
          <div key={i} className={`ai-step ai-step-${status}`}>
            <span className="ai-step-icon">
              {status === "done" && <IconCheck />}
              {status === "active" && <IconSpinner />}
              {status === "pending" && <span className="ai-step-dot" />}
            </span>
            <span className="ai-step-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default AiProcessingSteps;