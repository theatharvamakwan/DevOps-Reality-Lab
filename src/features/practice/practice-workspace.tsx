"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { initialConsoleState } from "../../domain/practice/console";
import { restorePracticeStage } from "../../domain/practice/bookmark";
import { linuxReference } from "../../domain/practice/command-reference";
import type { ConsoleState, PublicPracticeMission } from "../../domain/practice/schema";
import { Icon } from "../mission-workspace/icons";
import { SolutionPanel } from "./solution-panel";
import { saveLearningProgress, useLearningHydrated, useLearningProgress } from "../learning/progress-store";
import { SiteHeader } from "../landing/site-header";
import "./practice.css";

type Tab = "Briefing" | "Console" | "Production notes" | "Solutions";
const tabs: Tab[] = ["Briefing", "Console", "Production notes", "Solutions"];
type Line = { command: string; output: string };
type RunResult = { state: ConsoleState; output: string; objective: string; complete: boolean };

export function PracticeWorkspace({ mission }: { mission: PublicPracticeMission }) {
  const hydrated = useLearningHydrated();
  const progress = useLearningProgress()[`mission:${mission.slug}`];
  return <PracticeSession key={`${mission.slug}:${hydrated}`} mission={mission}
    initialStage={restorePracticeStage(progress, mission.stageCount)} />;
}

function PracticeSession({ mission, initialStage }: { mission: PublicPracticeMission; initialStage: number }) {
  const [tab, setTab] = useState<Tab>("Briefing");
  const [state, setState] = useState(() => ({ ...initialConsoleState(), stage: initialStage }));
  const [objective, setObjective] = useState(mission.stageObjectives[initialStage] ?? "Mission complete. Review the production notes or solution.");
  const [complete, setComplete] = useState(initialStage === mission.stageCount);
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [lines, tab]);

  async function run(value: string) {
    const input = value.trim();
    if (!input || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/practice", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "run", slug: mission.slug, state, command: input }),
      });
      if (!response.ok) throw new Error("The simulated console could not run that action.");
      const result: RunResult = await response.json();
      setState(result.state);
      setObjective(result.objective);
      setComplete(result.complete);
      if (result.state.stage > state.stage) {
        saveLearningProgress(`mission:mission-${mission.slug.slice(-3)}`, { step: result.state.stage, complete: result.complete });
      }
      setLines((previous) => [...previous.slice(-99), { command: input, output: result.output }]);
      setCommand("");
    } catch {
      setError("The simulated console is unavailable. Please try again.");
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void run(command);
  }

  function restart() {
    setState(initialConsoleState());
    setObjective(mission.initialObjective);
    setComplete(false);
    setCommand("");
    setLines([]);
    setError("");
  }

  return <div className="practice-shell">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="practice-wrap practice-main">
      <div className="practice-hero">
        <div className="practice-eyebrow">{mission.id} · {mission.category}</div>
        <h1>{mission.title}</h1><p>{mission.brief}</p>
        <div className="practice-tags"><span>{mission.tool} simulation</span><span>{mission.level}</span><span>{mission.duration}</span></div>
      </div>
      <section className="practice-card">
        <nav className="practice-tabs" aria-label="Mission sections">
          {tabs.map((item) => <button key={item} className={tab === item ? "active" : ""}
            aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
        </nav>
        <div className="practice-body">
          {tab === "Briefing" && <>
            <div className="section-kicker">MISSION BRIEF</div><h2>Your assignment</h2>
            <p>{mission.brief}</p><h3>What you will learn</h3><p>{mission.outcome}</p>
            <p>Use the simulated console to inspect evidence and apply changes. Enter <code>help</code> to see the available actions.</p>
            <button className="primary-button" onClick={() => setTab("Console")}>Open console</button>
          </>}
          {tab === "Console" && <>
            <div className="console-objective">
              <div className="section-kicker">{complete ? "MISSION COMPLETE" : `STAGE ${state.stage + 1} OF ${mission.stageCount}`}</div>
              <h2>{objective}</h2>
              <div className="console-progress" aria-label={`${state.stage} of ${mission.stageCount} stages complete`}>
                <span style={{ width: `${state.stage / mission.stageCount * 100}%` }} />
              </div>
            </div>
            {!complete && <section className="guided-inspection" aria-label="Guided inspection">
              <div className="section-kicker">BEGINNER GUIDE</div>
              <h3>Inspect the evidence</h3>
              <p>Run each view below to understand the problem. You can also type commands in the console.</p>
              <div className="inspection-list">
                {mission.inspectionGuide[state.stage]?.map((view) => <div className="inspection-card" key={view.command}>
                  <div><code>{view.command}</code><p>{view.use}</p></div>
                  <button className="secondary-button" disabled={busy} onClick={() => void run(view.command)}>
                    {state.inspected.includes(view.command) ? "Run again" : "Run view"}
                  </button>
                </div>)}
              </div>
              <p className="guide-footnote">After inspecting the views, use <strong>hint</strong> for help choosing an action.</p>
            </section>}
            <div className="practice-console">
              <div className="practice-console-bar"><Icon name="terminal" /> Simulated {mission.tool} console <span>LOCAL</span></div>
              <div className="practice-console-output" ref={outputRef} role="log" aria-live="polite">
                <p className="console-welcome">Enter help to list the available simulated views and actions.</p>
                {lines.map((line, index) => <div className="console-line" key={index}>
                  <div><span>lab@mission:~$</span> {line.command}</div><pre>{line.output}</pre>
                </div>)}
              </div>
              <form className="practice-console-input" onSubmit={submit}>
                <label htmlFor="practice-command">lab@mission:~$</label>
                <input id="practice-command" value={command} onChange={(event) => setCommand(event.target.value)}
                  placeholder="Enter a simulated command" autoComplete="off" spellCheck={false} maxLength={160} disabled={busy} />
                <button type="submit" disabled={busy || !command.trim()}>{busy ? "Running…" : "Run"}</button>
              </form>
            </div>
            {error && <p role="alert">{error}</p>}
            <div className="practice-actions">
              {["help", "status", "hint"].map((item) => <button key={item} className="secondary-button"
                disabled={busy} onClick={() => void run(item)}>{item}</button>)}
              {complete && <button className="secondary-button" onClick={restart}>Practice again</button>}
            </div>
            {mission.tool === "Linux" && <details className="command-reference">
              <summary>Linux command reference</summary>
              <p>These commands are reference examples. Only the views listed for this mission run in the simulator.</p>
              <dl>{Object.entries(linuxReference).map(([name, use]) => <div key={name}>
                <dt><code>{name}</code></dt><dd>{use}</dd>
              </div>)}</dl>
            </details>}
          </>}
          {tab === "Production notes" && <>
            <div className="section-kicker">FIELD GUIDE</div><h2>Applying the lesson in production</h2>
            <ul className="production-notes">{mission.productionNotes.map((note) => <li key={note}>{note}</li>)}</ul>
          </>}
          {tab === "Solutions" && <><div className="section-kicker">WORKED EXAMPLE</div><h2>Mission solution</h2><SolutionPanel slug={mission.slug} /></>}
        </div>
      </section>
      <p className="practice-disclaimer">All commands and outputs are simulated. Completed stages are saved in this browser.</p>
    </main>
  </div>;
}
