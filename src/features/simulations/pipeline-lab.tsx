"use client";

import { useState } from "react";
import raw from "../../../content/simulations/cicd-exercise.json";
import { choosePipelineAction, pipelineExerciseSchema } from "../../domain/simulations/pipeline-exercise";
import { saveLearningProgress, useLearningProgress } from "../learning/progress-store";

const exercise = pipelineExerciseSchema.parse(raw);
const bookmark = "simulation:cicd-release-lab" as const;

export function PipelineLab() {
  const saved = useLearningProgress()[bookmark];
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const stage = Math.min(selectedStage ?? saved?.step ?? 0, exercise.stages.length);
  const current = exercise.stages[stage];

  function choose(index: number) {
    const result = choosePipelineAction(exercise, stage, index);
    if (!result) return;
    setFeedback(result.feedback);
    setSelectedStage(result.stage);
    if (result.stage !== stage) saveLearningProgress(bookmark, { step: result.stage });
  }

  function restart() {
    setSelectedStage(0);
    setFeedback("");
    saveLearningProgress(bookmark, { step: 0 });
  }

  return <section className="pipeline-lab" aria-labelledby="pipeline-lab-title">
    <div className="landing-kicker">INTERACTIVE RELEASE LAB</div>
    <h2 id="pipeline-lab-title">{exercise.title}</h2>
    <p>Follow a Shopping API change through the pipeline. Read the evidence and choose the next action.</p>
    <ol className="pipeline-stages" aria-label="Release stages">
      {exercise.stages.map((item, index) => <li key={item.name}
        className={index < stage ? "done" : index === stage ? "current" : ""}
        aria-current={index === stage ? "step" : undefined}>
        <small>{index < stage ? "Completed" : index === stage ? "Current" : `Stage ${index + 1}`}</small>
        <strong>{item.name}</strong>
      </li>)}
    </ol>
    <div className="pipeline-decision">
      {current ? <>
        <div className="simulation-step-label">STAGE {stage + 1} OF {exercise.stages.length}</div>
        <h3>{current.name}</h3>
        <p>{current.evidence}</p>
        <div className="pipeline-choices">{current.choices.map((choice, index) =>
          <button key={choice.label} className="secondary-button" onClick={() => choose(index)}>{choice.label}</button>)}</div>
      </> : <>
        <h3>Release exercise complete</h3>
        <p>The canary was rolled back after verification revealed a regression. The healthy version continues serving traffic.</p>
        <button className="primary-button" onClick={restart}>Run again</button>
      </>}
      {feedback && <p className="pipeline-feedback" role="status">{feedback}</p>}
    </div>
  </section>;
}
