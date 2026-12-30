"use client";

import { useState } from "react";
import { z } from "zod";
import raw from "../../../content/simulations/architecture-labs.json";
import { architectureLabSchema, chooseArchitectureAction, type ArchitectureLab } from "../../domain/simulations/architecture-lab";
import { saveLearningProgress, useLearningProgress } from "../learning/progress-store";

const labs = z.array(architectureLabSchema).parse(raw);

export function ArchitectureLabFor({ slug }: { slug: string }) {
  const lab = labs.find((item) => item.slug === slug);
  return lab ? <ArchitectureExercise key={slug} lab={lab} /> : null;
}

function ArchitectureExercise({ lab }: { lab: ArchitectureLab }) {
  const key = `simulation:architecture-lab-${lab.slug}` as const;
  const saved = useLearningProgress()[key];
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const stage = Math.min(selected ?? saved?.step ?? 0, lab.stages.length);
  const current = lab.stages[stage];

  function choose(index: number) {
    const result = chooseArchitectureAction(lab, stage, index);
    if (!result) return;
    setFeedback(result.feedback);
    setSelected(result.stage);
    if (result.stage !== stage) saveLearningProgress(key, { step: result.stage });
  }

  return <section className="pipeline-lab" aria-label={lab.title}>
    <div className="landing-kicker">INTERACTIVE ARCHITECTURE LAB</div>
    <h2>{lab.title}</h2>
    <p>Inspect the system state and choose an operational action at each step.</p>
    <ol className="pipeline-stages" aria-label="Exercise stages">
      {lab.stages.map((item, index) => <li key={item.name}
        className={index < stage ? "done" : index === stage ? "current" : ""}
        aria-current={index === stage ? "step" : undefined}>
        <small>{index < stage ? "Completed" : index === stage ? "Current" : `Stage ${index + 1}`}</small>
        <strong>{item.name}</strong>
      </li>)}
    </ol>
    <div className="pipeline-decision">
      {current ? <>
        <div className="simulation-step-label">STAGE {stage + 1} OF {lab.stages.length}</div>
        <h3>{current.name}</h3>
        <div className="architecture-lab-nodes" aria-label="Current system state">
          {current.nodes.map((node) => <div key={node.label} className={`architecture-lab-node ${node.tone}`}>
            <strong>{node.label}</strong><span>{node.detail}</span>
          </div>)}
        </div>
        <p>{current.evidence}</p>
        <div className="pipeline-choices">{current.choices.map((choice, index) =>
          <button key={choice.label} className="secondary-button" onClick={() => choose(index)}>{choice.label}</button>)}</div>
      </> : <>
        <h3>Exercise complete</h3><p>{lab.outcome}</p>
        <button className="primary-button" onClick={() => {
          setSelected(0); setFeedback(""); saveLearningProgress(key, { step: 0 });
        }}>Run again</button>
      </>}
      {feedback && <p className="pipeline-feedback" role="status">{feedback}</p>}
    </div>
  </section>;
}
