"use client";

import { useState } from "react";
import "./practice.css";

export function SolutionPanel({ slug }: { slug: string }) {
  const [steps, setSteps] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function reveal() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/practice", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operation: "solution", slug }),
      });
      const data = await response.json();
      if (!response.ok || !Array.isArray(data.steps)) throw new Error("Solution could not be loaded.");
      setSteps(data.steps);
    } catch {
      setError("Solution could not be loaded. Please try again.");
    } finally { setLoading(false); }
  }

  return <section className="solution-panel">
    <p>Try the mission first if you can. The worked solution stays hidden until you reveal it.</p>
    {error && <p role="alert">{error}</p>}
    {steps ? <>
      <ol>{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      <button className="secondary-button" onClick={() => setSteps(null)}>Hide solution</button>
    </> : <button className="primary-button" disabled={loading} onClick={() => void reveal()}>
      {loading ? "Loading…" : "Reveal solution"}
    </button>}
  </section>;
}
