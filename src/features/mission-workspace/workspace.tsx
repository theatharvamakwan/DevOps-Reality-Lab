"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { MissionSnapshot as LocalSnapshot } from "../../server/missions/mission-snapshot";
import type { IncidentReport, MissionAction } from "../../domain/missions/schema";
import { Icon, type IconName } from "./icons";
import { SimulatedTerminal, type TerminalLine } from "./terminal";
import { SolutionPanel } from "../practice/solution-panel";
import { saveLearningProgress } from "../learning/progress-store";
import { bookmarkActions } from "../../domain/missions/bookmark";
import { loadMissionBookmark, saveMissionBookmark } from "./bookmark-store";
import { createDemoClient, type DemoRequest } from "./demo-client";

const ConfigEditor = dynamic(() => import("./config-editor").then((module) => module.ConfigEditor), {
  ssr: false, loading: () => <div className="editor-loading">Loading editor…</div>,
});

type Panel = "terminal" | "logs" | "configuration" | "architecture" | "report" | "solutions";
const panels: { id: Panel; label: string; icon: IconName }[] = [
  { id: "terminal", label: "Terminal", icon: "terminal" },
  { id: "logs", label: "Logs", icon: "file" },
  { id: "configuration", label: "Configuration", icon: "code" },
  { id: "architecture", label: "Architecture", icon: "map" },
  { id: "report", label: "Incident report", icon: "book" },
  { id: "solutions", label: "Solutions", icon: "solution" },
];
const emptyReport: IncidentReport = { symptoms: "", cause: "", fix: "", verification: "" };

async function resumeWorkspace(request: DemoRequest): Promise<{ attempt: LocalSnapshot }> {
  const bookmark = loadMissionBookmark();
  let result = await request<{ attempt: LocalSnapshot }>({ operation: "start" });
  if (bookmark) {
    for (const action of bookmarkActions(bookmark)) {
      result = await request<{ attempt: LocalSnapshot }>({ operation: "action", id: result.attempt.id, revision: result.attempt.revision, action });
    }
  }
  return result;
}

function MissionGraphic() {
  return <svg className="mission-graphic" viewBox="0 0 260 140" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="node-fill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#6357ba" /><stop offset="1" stopColor="#343265" /></linearGradient>
    </defs>
    <path d="M45 70h48l24-35h43l25 35h30 M93 70l24 35h43l25-35" stroke="#9f94f5" strokeWidth="1.5" strokeDasharray="4 5" />
    {[[31, 56], [110, 21], [110, 91], [203, 56]].map(([x, y], i) => <g key={i}>
      <rect x={x} y={y} width="28" height="28" rx="8" fill="url(#node-fill)" stroke="#a69af5" />
      {i === 1 ? <path d={`m${x+8} ${y+10} 5 4-5 4m7 0h5`} stroke="#e0dbff" strokeWidth="1.8" /> :
        <path d={`M${x+8} ${y+10}h12v4h-12zm0 7h12v4h-12z`} stroke="#e0dbff" strokeWidth="1.5" />}
    </g>)}
  </svg>;
}

function Architecture() {
  return <div className="architecture-view">
    <p className="panel-description">The fictional service topology for this mission.</p>
    <div className="topology" role="img" aria-label="Shopping API connects to Shopping DB">
      <div className="topology-node"><Icon name="server" /><strong>Shopping API</strong><small>Application</small></div>
      <div className="topology-link"><span>connects to</span></div>
      <div className="topology-node"><Icon name="layers" /><strong>Shopping DB</strong><small>Database</small></div>
    </div>
  </div>;
}

export function MissionWorkspace() {
  const [request] = useState(createDemoClient);
  const [attempt, setAttempt] = useState<LocalSnapshot | null>(null);
  const [panel, setPanel] = useState<Panel>("terminal");
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [visited, setVisited] = useState<Panel[]>([]);
  const [viewText, setViewText] = useState("");
  const [draft, setDraft] = useState("");
  const [report, setReport] = useState<IncidentReport>(emptyReport);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmNew, setConfirmNew] = useState(false);
  const [hint, setHint] = useState("");
  const [storageWarning, setStorageWarning] = useState(false);
  const startPromise = useRef<Promise<{ attempt: LocalSnapshot }> | null>(null);

  useEffect(() => {
    let active = true;
    startPromise.current ??= resumeWorkspace(request);
    void startPromise.current.then(async ({ attempt: initial }) => {
      if (!active) return;
      setAttempt(initial);
      setDraft(`DB_HOST=${initial.hostname}`);
      const status = await request<{ output: string }>({ operation: "view", id: initial.id, view: "status" });
      if (active) setLines([{ command: "status", output: status.output }]);
    }).catch((reason: Error) => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [request]);

  const readView = useCallback(async (view: string) => {
    if (!attempt) return "";
    const result = await request<{ output: string }>({ operation: "view", id: attempt.id, view });
    return result.output;
  }, [attempt, request]);

  useEffect(() => {
    if (!attempt || panel !== "logs") return;
    let active = true;
    void readView("logs").then((text) => { if (active) setViewText(text); })
      .catch((reason: Error) => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [attempt, panel, readView]);

  function navigate(next: Panel) {
    if (next === "logs") setViewText("");
    setPanel(next);
    setError("");
    setVisited((current) => current.includes(next) ? current : [...current, next]);
  }

  async function act(action: MissionAction) {
    if (!attempt) return false;
    setBusy(true);
    setError("");
    try {
      const result = await request<{ attempt: LocalSnapshot }>({
        operation: "action", id: attempt.id, revision: attempt.revision, action,
      });
      setAttempt(result.attempt);
      setStorageWarning(!saveMissionBookmark(result.attempt));
      if (result.attempt.completed) saveLearningProgress("mission:mission-001", { complete: true });
      setHint("");
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Workspace request failed.");
      return false;
    } finally { setBusy(false); }
  }

  async function runCommand(command: string) {
    setBusy(true);
    setError("");
    try {
      const output = await readView(command);
      setLines((current) => [...current.slice(-99), { command, output }]);
      if (["logs", "inventory", "config", "status"].includes(command.toLowerCase())) {
        setVisited((current) => current.includes("terminal") ? current : [...current, "terminal"]);
      }
      if (command.toLowerCase() === "inventory" || command.toLowerCase() === "logs") setInspected(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to read view."); }
    finally { setBusy(false); }
  }
  const [inspected, setInspected] = useState(false);

  async function applyConfig(event: FormEvent) {
    event.preventDefault();
    const match = /^\s*DB_HOST\s*=\s*([^\s]+)\s*$/.exec(draft);
    if (!match) { setError("Use a single line in the form DB_HOST=hostname."); return; }
    await act({ type: "apply-config", hostname: match[1] });
  }

  async function submitReport(event: FormEvent) {
    event.preventDefault();
    await act({ type: "submit-report", report });
  }

  async function askForHint() {
    if (!attempt) return;
    setBusy(true);
    setError("");
    try {
      const result = await request<{ hint: string }>({ operation: "hint", id: attempt.id });
      setHint(result.hint);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load a hint.");
    } finally { setBusy(false); }
  }

  async function startNewAttempt() {
    setBusy(true);
    setError("");
    try {
      const result = await request<{ attempt: LocalSnapshot }>({ operation: "start" });
      setAttempt(result.attempt);
      setStorageWarning(!saveMissionBookmark(result.attempt));
      setDraft(`DB_HOST=${result.attempt.hostname}`);
      setReport(emptyReport);
      setHint("");
      setLines([]);
      setVisited([]);
      setInspected(false);
      setViewText("");
      setPanel("terminal");
      setConfirmNew(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to start a new attempt.");
    } finally { setBusy(false); }
  }

  const steps = [
    { label: "Inspect incident evidence", done: !!attempt?.completed || inspected || visited.includes("logs") },
    { label: "Apply a configuration change", done: attempt?.configured ?? false },
    { label: "Verify service health", done: attempt?.verification === true },
    { label: "Submit incident report", done: attempt?.completed ?? false },
  ];
  const count = steps.filter((step) => step.done).length;
  const activePanel = panels.find((item) => item.id === panel)!;

  return <div className="lab-shell">
    <aside className="sidebar">
      <Link href="/" className="brand" aria-label="DevOps Reality Lab home"><span className="brand-mark"><Icon name="layers" /></span><span>Reality Lab<small>DEVOPS LEARNING</small></span></Link>
      <div className="side-label">WORKSPACE</div>
      <div className="side-current"><Icon name="activity" /> Mission workspace</div>
      <div className="side-label side-section">MISSION TOOLS</div>
      <nav aria-label="Mission tools" className="side-nav">
        {panels.map((item) => <button key={item.id} className={panel === item.id ? "selected" : ""}
          onClick={() => navigate(item.id)} aria-current={panel === item.id ? "page" : undefined}>
          <Icon name={item.icon} />{item.label}
        </button>)}
      </nav>
      <div className="side-footer"><span className="company-avatar">S</span><span>Shopping Co.<small>Fictional workspace</small></span></div>
    </aside>
    <main id="main-content" tabIndex={-1} className="main-area">
      <header className="topbar"><div className="breadcrumb"><Link href="/" className="mobile-brand"><Icon name="layers" /> Reality Lab</Link>
        <Link href="/missions" className="breadcrumb-label">Mission library</Link><Icon name="chevron" /><strong>Mission 001</strong></div>
        <div className="topbar-actions"><span className="local-badge"><i /> Browser-local progress</span>
          <button className="new-attempt" disabled={busy} onClick={() => setConfirmNew(true)}><Icon name="refresh" /> New attempt</button></div></header>
      <div className="content">
        {storageWarning && <div className="error-banner" role="status">Browser storage is unavailable. This attempt may not resume after leaving.</div>}
        {confirmNew && <div className="new-confirm" role="alert">
          <span>Start a new local attempt? Your current workspace view will be replaced.</span>
          <button className="primary-button" disabled={busy} onClick={() => void startNewAttempt()}>Start attempt</button>
          <button className="secondary-button" onClick={() => setConfirmNew(false)}>Cancel</button>
        </div>}
        <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> MISSION-001 <span className="eyebrow-divider" /> PRODUCTION INCIDENT</div>
            <h1>{attempt?.title ?? "The Deployment That Broke Production"}</h1>
            <p>{attempt?.ticket ?? "Investigate a failed Shopping API deployment and restore service."}</p>
            <div className="hero-meta"><span><Icon name="alert" /> Incident response</span><span><Icon name="server" /> Shopping API</span></div>
          </div>
          <MissionGraphic />
        </section>
        <div className="workspace-grid">
          <section className="workspace-card">
            <div className="card-heading"><div><div className="section-kicker">ENGINEERING DESK</div><h2>Mission workspace</h2></div>
              <span className="heading-icon"><Icon name="layers" /></span></div>
            <nav aria-label="Workspace panels" className="panel-tabs">
              {panels.map((item) => <button key={item.id} onClick={() => navigate(item.id)}
                className={panel === item.id ? "active" : ""} aria-current={panel === item.id ? "page" : undefined}>
                <Icon name={item.icon} />{item.label}
              </button>)}
            </nav>
            <div className="panel-content">
              {error && <div className="error-banner" role="alert">{error}</div>}
              {!attempt && <p className="panel-description">Starting local workspace…</p>}
              {attempt && panel === "terminal" && <>
                <p className="panel-description">Inspect the simulated environment using the available views.</p>
                <SimulatedTerminal lines={lines} onCommand={runCommand} busy={busy} />
                <div className="quick-views"><span>Quick views</span>{["status", "logs", "inventory", "config"].map((view) =>
                  <button key={view} disabled={busy} onClick={() => void runCommand(view)}>{view}</button>)}</div>
              </>}
              {attempt && panel === "logs" && <>
                <p className="panel-description">Historical application and deployment events.</p>
                <pre className="log-block">{viewText || "Loading logs…"}</pre>
              </>}
              {attempt && panel === "configuration" && <form onSubmit={applyConfig}>
                <p className="panel-description">Edit the application configuration, then apply the change to the simulation.</p>
                <div className="editor-frame"><div className="editor-label"><Icon name="file" /> application.env</div>
                  <ConfigEditor value={draft} onChange={setDraft} /></div>
                <div className="action-row"><button className="primary-button" disabled={busy || attempt.completed}>Apply configuration</button></div>
              </form>}
              {attempt && panel === "architecture" && <Architecture />}
              {panel === "solutions" && <SolutionPanel slug="mission-001" />}
              {attempt && panel === "report" && <form onSubmit={submitReport} className="report-form">
                <p className="panel-description">Record the incident after verifying service health.</p>
                {(["symptoms", "cause", "fix", "verification"] as const).map((field) => <label key={field}>
                  {field[0].toUpperCase() + field.slice(1)}
                  <textarea required maxLength={2000} rows={2} disabled={attempt.completed}
                    value={attempt.completed ? attempt.report?.[field] ?? "" : report[field]}
                    onChange={(event) => setReport({ ...report, [field]: event.target.value })} />
                </label>)}
                <button className="primary-button" disabled={busy || attempt.completed}>{attempt.completed ? "Report submitted" : "Submit report"}</button>
              </form>}
              {attempt && panel !== "report" && panel !== "solutions" && <div className="action-row health-row">
                <button className="secondary-button" disabled={busy || attempt.completed}
                  onClick={() => void act({ type: "check-health" })}><Icon name="activity" /> Run health check</button>
                {attempt.verification !== null && <span className={attempt.verification ? "check-result good" : "check-result bad"}>
                  {attempt.verification ? "Health check passed · HTTP 200" : "Health check failed · HTTP 503"}</span>}
              </div>}
              <div className="panel-foot"><Icon name={activePanel.icon} /> {activePanel.label} <span>·</span> Simulated environment</div>
            </div>
          </section>
          <aside className="brief-column">
            <section className="brief-card">
              <div className="section-kicker">MISSION PROGRESS</div><h2>Objectives</h2>
              <div className="progress-label"><span>Checklist</span><strong>{count} / {steps.length}</strong></div>
              <div className="progress-track"><span style={{ width: `${count / steps.length * 100}%` }} /></div>
              <ul className="steps">{steps.map((step, index) => <li key={step.label} className={step.done ? "done" : ""}>
                <span className="step-icon">{step.done ? <Icon name="check" /> : index + 1}</span>{step.label}
              </li>)}</ul>
            </section>
            <section className="brief-card status-card"><div className="section-kicker">ENVIRONMENT</div><h2>Service status</h2>
              <div className="status-row"><span className="status-icon"><Icon name="server" /></span><span><strong>Shopping API</strong><small>Production · simulated</small></span></div>
              <div className={`status-pill ${attempt?.healthy ? "healthy" : ""}`}><i />{attempt?.healthy ? "Healthy · HTTP 200" : "Degraded · HTTP 503"}</div>
            </section>
            <section className="hint-note mentor-note">
              <Icon name="book" />
              <div><strong>Mission mentor</strong>
                <p>Get a guided hint for your current step.</p>
                {hint && <p className="mentor-hint" role="status">{hint}</p>}
                <button className="mentor-button" disabled={!attempt || busy}
                  onClick={() => hint ? setHint("") : void askForHint()}>{hint ? "Hide hint" : "Ask for a hint"}</button>
              </div>
            </section>
          </aside>
        </div>
        <div className="page-footer">Reality Lab <span> / </span> Local mission workspace</div>
      </div>
    </main>
  </div>;
}
