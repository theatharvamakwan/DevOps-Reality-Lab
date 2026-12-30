"use client";

import { useState } from "react";
import { runLabAction, type SimulationLab } from "../../domain/simulations/lab-schema";
import { saveLearningProgress, useLearningProgress } from "../learning/progress-store";

export function DockerLab({ lab }: { lab: SimulationLab }) {
  const key = `simulation:docker-lab-${lab.slug}` as const;
  const saved = useLearningProgress()[key];
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const stage = Math.min(selectedStage ?? saved?.step ?? 0, lab.stages.length);
  const [lines, setLines] = useState<{ command: string; output: string }[]>([]);
  const current = lab.stages[stage];

  function run(command: string) {
    const result = runLabAction(lab, stage, command);
    if (!result) return;
    setLines((previous) => [...previous, { command, output: result.output }]);
    setSelectedStage(result.stage);
    if (result.stage !== stage) saveLearningProgress(key, { step: result.stage });
  }

  return <section className="docker-lab">
    <div className="landing-kicker">INTERACTIVE LAB · SIMULATED</div>
    <h2>{lab.title}</h2>
    <p>Choose a command to investigate or change the fictional environment. Read the output before continuing.</p>
    <div className="docker-lab-progress" aria-label={`${stage} of ${lab.stages.length} stages complete`}>
      {lab.stages.map((item, i) => <span key={item.objective} className={i < stage ? "done" : i === stage ? "current" : ""} />)}
    </div>
    <div className="docker-lab-grid">
      <div className="docker-lab-actions">
        <div className="simulation-step-label">{current ? `TASK ${stage + 1} OF ${lab.stages.length}` : "LAB COMPLETE"}</div>
        <h3>{current?.objective ?? "Environment verified"}</h3>
        {current ? (stage % 2 ? [...current.actions].reverse() : current.actions).map((action) =>
          <button key={action.command} className="secondary-button" onClick={() => run(action.command)}><code>{action.command}</code></button>)
          : <button className="primary-button" onClick={() => {
            setSelectedStage(0); setLines([]); saveLearningProgress(key, { step: 0 });
          }}>Try again</button>}
      </div>
      <div className="docker-lab-terminal" role="log" aria-live="polite">
        <div className="docker-terminal-title">SIMULATED OUTPUT</div>
        {lines.length === 0 && <p>{stage ? "Lab stage restored from this browser." : "Choose a command to begin."}</p>}
        {lines.map((line, i) => <div key={i}><strong>$ {line.command}</strong><pre>{line.output}</pre></div>)}
      </div>
    </div>
  </section>;
}
