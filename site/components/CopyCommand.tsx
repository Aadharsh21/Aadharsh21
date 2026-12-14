"use client";

/* A command with a one-tap copy. The button says "Copied" for a moment and a screen reader hears it once. */

import { useEffect, useRef, useState } from "react";

export function CopyCommand({ command }: { command: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  };

  return (
    <div className="pm-cmd">
      <code className="pm-cmd-text">
        <span aria-hidden="true">$ </span>
        {command}
      </code>
      <button type="button" className="pm-cmd-btn" onClick={copy} data-state={state}>
        <span className="pm-cmd-label">{state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : "Copy"}</span>
        <span className="sr-only">the command {command}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "Command copied" : ""}
      </span>
    </div>
  );
}
