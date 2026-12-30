"use client";

import Link from "next/link";
import { learningHref, learningPaths } from "../../domain/learning/paths";
import { SiteHeader } from "../landing/site-header";
import { useLearningProgress } from "./progress-store";
import "./learning.css";

export function LearningPaths() {
  const progress = useLearningProgress();
  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="landing-wrap learning-page">
      <div className="landing-kicker">GUIDED STUDY</div>
      <h1>Learning paths</h1>
      <p className="learning-intro">Follow a suggested sequence of visual walkthroughs and hands-on missions. Your progress is saved in this browser.</p>
      <div className="learning-path-grid">
        {learningPaths.map((path) => {
          const done = path.items.filter((item) => progress[item.key]?.complete).length;
          const started = path.items.some((item) => !!progress[item.key]);
          const next = path.items.find((item) => !progress[item.key]?.complete) ?? path.items[0];
          return <article className="learning-path-card" key={path.id}>
            <div className="landing-kicker">{done} OF {path.items.length} COMPLETE</div>
            <h2>{path.title}</h2><p>{path.description}</p>
            <div className="learning-progress-track" aria-label={`${done} of ${path.items.length} complete`}>
              <span style={{ width: `${done / path.items.length * 100}%` }} />
            </div>
            <Link className="landing-primary" href={learningHref(next.key)}>
              {done === path.items.length ? "Review path" : started ? "Continue path" : "Start path"} →
            </Link>
            <ol>{path.items.map((item) => <li key={item.key}>
              <Link href={learningHref(item.key)}>
                <span className={progress[item.key]?.complete ? "learning-status complete" : "learning-status"}>
                  {progress[item.key]?.complete ? "✓" : item.key.startsWith("simulation:") ? "▶" : "◇"}
                </span>
                <span><strong>{item.title}</strong><small>{item.description}</small>
                  <em>{progress[item.key]?.complete ? "Complete" : progress[item.key] ? "In progress" : item.key.startsWith("simulation:") ? "Walkthrough" : "Mission"}</em>
                </span>
              </Link>
            </li>)}</ol>
          </article>;
        })}
      </div>
      <p className="learning-disclaimer">Progress is local to this browser. Clearing browser storage removes these learning bookmarks.</p>
    </main>
  </div>;
}
