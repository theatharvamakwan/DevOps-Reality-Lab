"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Simulation } from "../../domain/simulations/schema";
import { SiteHeader } from "../landing/site-header";
import { SnapshotView } from "./snapshot-view";
import { TrafficLab } from "./traffic-lab";
import { DockerLab } from "./docker-lab";
import { PipelineLab } from "./pipeline-lab";
import { ArchitectureLabFor } from "./architecture-lab";
import type { SimulationLab } from "../../domain/simulations/lab-schema";
import { saveLearningProgress, useLearningProgress } from "../learning/progress-store";
import "./simulations.css";

export function SimulationPlayer({ simulation, lab }: { simulation: Simulation; lab?: SimulationLab }) {
  const key = `simulation:${simulation.slug}` as const;
  const saved = useLearningProgress()[key];
  const [selected, setSelected] = useState<number | null>(null);
  const index = Math.min(selected ?? saved?.step ?? 0, simulation.steps.length - 1);
  const [playing, setPlaying] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const step = simulation.steps[index];
  const last = index === simulation.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (last) setPlaying(false);
      else {
        if (simulation.steps[index + 1].checkpoint) setPlaying(false);
        setSelected(index + 1);
        saveLearningProgress(key, { step: index + 1 });
      }
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [playing, index, last, simulation.steps, key]);

  const checkpoint = step.checkpoint;
  const answer = answers[index];
  const passed = !checkpoint || (answer !== undefined && checkpoint.choices[answer]?.correct);

  function go(next: number) {
    setPlaying(false);
    const target = Math.max(0, Math.min(simulation.steps.length - 1, next));
    setSelected(target);
    saveLearningProgress(key, { step: target });
  }

  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="landing-wrap simulation-detail">
      <Link href="/simulations" className="simulation-back">← All simulations</Link>
      <div className="landing-kicker">{simulation.concept}</div>
      <h1>{simulation.title}</h1><p className="simulation-intro">{simulation.summary}</p>
      {simulation.slug === "traffic-spike" && <a className="traffic-jump" href="#traffic-lab-title">Jump to interactive experiment ↓</a>}
      <div className="simulation-player">
        <SnapshotView simulation={simulation} snapshot={step.snapshot} traffic={step.traffic} />
        <div className="simulation-controls">
          <div className="simulation-step-label">STEP {index + 1} OF {simulation.steps.length}</div>
          <div className="simulation-step-dots" aria-label="Choose a step">
            {simulation.steps.map((item, i) => <button key={item.title} onClick={() => go(i)}
              aria-label={`Step ${i + 1}: ${item.title}`} aria-current={i === index ? "step" : undefined} />)}
          </div>
          <div className="simulation-step-copy" aria-live="polite">
            <h2>{step.title}</h2><p>{step.description}</p><div className="simulation-metric">{step.metric}</div>
            {step.example && <div className="simulation-example"><strong>Example workflow</strong><pre>{step.example}</pre></div>}
          </div>
          {checkpoint && <div className="simulation-checkpoint">
            <strong>Decision checkpoint</strong><p>{checkpoint.prompt}</p>
            {checkpoint.choices.map((choice, i) => <button key={choice.label} className="secondary-button"
              aria-pressed={answer === i} onClick={() => { setPlaying(false); setAnswers((old) => ({ ...old, [index]: i })); }}>
              {choice.label}
            </button>)}
            {answer !== undefined && <p role="status">{checkpoint.choices[answer].feedback}</p>}
          </div>}
          <div className="simulation-control-buttons">
            <button className="secondary-button" disabled={index === 0} onClick={() => go(index - 1)}>Previous</button>
            <button className="primary-button" disabled={!passed && !playing} onClick={() => {
              if (last && !playing) { go(0); setPlaying(true); }
              else setPlaying(!playing);
            }}>{playing ? "Pause" : last ? "Replay" : "Play steps"}</button>
            <button className="secondary-button" disabled={last || !passed} onClick={() => go(index + 1)}>Next</button>
            <button className="secondary-button" onClick={() => go(0)}>Reset</button>
            {last && <button className="primary-button" disabled={saved?.complete}
              onClick={() => saveLearningProgress(key, { step: index, complete: true })}>
              {saved?.complete ? "Walkthrough complete" : "Mark walkthrough complete"}
            </button>}
          </div>
        </div>
      </div>
      {simulation.slug === "traffic-spike" && <TrafficLab />}
      {simulation.slug === "cicd-pipeline" && <PipelineLab />}
      <ArchitectureLabFor slug={simulation.slug} />
      {lab && <DockerLab lab={lab} />}
      <aside className="simulation-takeaway"><div className="landing-kicker">KEY CONCEPT</div><p>{simulation.takeaway}</p></aside>
      <section className="simulation-transcript">
        <h2>Workflow walkthrough</h2>
        <ol>{simulation.steps.map((item) => <li key={item.title}><strong>{item.title}</strong> · {item.description}</li>)}</ol>
      </section>
    </main>
  </div>;
}
