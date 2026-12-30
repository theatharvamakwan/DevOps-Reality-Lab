import { useId } from "react";
import type { Simulation } from "../../domain/simulations/schema";
import { TrafficScene } from "./traffic-scene";

type Node = Simulation["nodes"][number];
type Snapshot = Simulation["steps"][number]["snapshot"];

function endpoint(from: Node, to: Node) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const ratio = Math.min(dx ? 60 / Math.abs(dx) : Infinity, dy ? 24 / Math.abs(dy) : Infinity);
  return { x: from.x + dx * ratio, y: from.y + dy * ratio };
}

export function SnapshotView({ simulation, snapshot, traffic }: {
  simulation: Simulation; snapshot: Snapshot; traffic?: Simulation["steps"][number]["traffic"];
}) {
  const marker = useId().replace(/:/g, "");
  return <div className="snapshot-view">
    <div className="snapshot-heading"><span className="live-indicator" /> System snapshot</div>
    {traffic ? <TrafficScene state={traffic} /> : <div className="simulation-diagram" role="img" aria-label="System diagram. Component details are listed below.">
      <svg viewBox="0 0 720 280" aria-hidden="true">
        <defs><marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0 0 L7 3.5 L0 7 Z" fill="#6475bd" />
        </marker></defs>
        {simulation.edges.map(({ source, target }, index) => {
          const a = simulation.nodes.find((node) => node.id === source)!;
          const b = simulation.nodes.find((node) => node.id === target)!;
          const start = endpoint(a, b);
          const end = endpoint(b, a);
          const flowing = snapshot.flowing.includes(index);
          return <line key={`${source}-${target}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y}
            className={flowing ? "diagram-edge flowing" : "diagram-edge"} markerEnd={`url(#${marker})`} />;
        })}
        {simulation.nodes.map((node) => {
          const state = snapshot.components.find((item) => item.id === node.id);
          return <g key={node.id} className={`diagram-node ${state?.tone ?? "idle"}`}>
            <rect x={node.x - 60} y={node.y - 24} width="120" height="48" rx="10" />
            <text x={node.x} y={node.y + 5} textAnchor="middle">{node.label}</text>
          </g>;
        })}
      </svg>
    </div>}
    <div className="snapshot-components">
      {snapshot.components.map((item) => <div className={`component-state ${item.tone}`} key={item.id}>
        <span className="component-dot" /><div><strong>{simulation.nodes.find((node) => node.id === item.id)?.label}</strong>
          <small>{item.detail}</small></div>
      </div>)}
    </div>
    <div className="snapshot-metrics">
      {snapshot.metrics.map((metric) => <div className={`snapshot-metric ${metric.tone}`} key={metric.label}>
        <div><span>{metric.label}</span><strong>{metric.value}{metric.unit}</strong></div>
        <div className="metric-track" aria-hidden="true"><i style={{ width: `${metric.value / metric.max * 100}%` }} /></div>
      </div>)}
    </div>
    <div className="snapshot-why"><strong>Why this matters</strong><p>{snapshot.why}</p></div>
  </div>;
}
