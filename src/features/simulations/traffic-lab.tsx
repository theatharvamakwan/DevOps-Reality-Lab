"use client";

import { useState } from "react";
import { explainTraffic, trafficSnapshot } from "../../domain/simulations/traffic";
import { TrafficScene } from "./traffic-scene";

export function TrafficLab() {
  const [demand, setDemand] = useState(700);
  const [ready, setReady] = useState(3);
  const [starting, setStarting] = useState(0);
  const snapshot = trafficSnapshot(demand, ready);

  function requestCapacity() {
    setStarting(Math.max(0, snapshot.desired - ready));
    if (snapshot.desired < ready) setReady(snapshot.desired);
  }

  return <section className="traffic-lab" aria-labelledby="traffic-lab-title">
    <div className="landing-kicker">INTERACTIVE EXPERIMENT</div>
    <h2 id="traffic-lab-title">Try the traffic spike yourself</h2>
    <p>Change demand, request capacity, then mark the new replicas ready. Watch how the same traffic is shared.</p>
    <div className="traffic-presets" aria-label="Traffic scenarios">
      {[{ label: "Normal traffic", demand: 250 }, { label: "Sale launch", demand: 700 }, { label: "Viral spike", demand: 1000 }].map((preset) =>
        <button className="secondary-button" key={preset.label} onClick={() => {
          setDemand(preset.demand); setReady(3); setStarting(0);
        }}>{preset.label}</button>)}
    </div>
    <TrafficScene state={{ demand, ready, starting, desired: snapshot.desired }} />
    <div className="traffic-explanation" aria-live="polite"><strong>What is happening?</strong><p>{explainTraffic(demand, ready, starting)}</p></div>
    <div className="traffic-lab-grid">
      <div className="traffic-settings">
        <label htmlFor="traffic-demand">Incoming traffic <strong>{demand} req/s</strong></label>
        <input id="traffic-demand" type="range" min="100" max="1000" step="50" value={demand}
          onChange={(event) => { setDemand(Number(event.target.value)); setStarting(0); }} />
        <div className="traffic-range-labels"><span>100</span><span>1,000 req/s</span></div>
        <p>Autoscaler target: <strong>{snapshot.desired} replicas</strong></p>
        <div className="simulation-control-buttons">
          <button className="primary-button" disabled={snapshot.desired === ready || starting > 0}
            onClick={requestCapacity}>Request scaling</button>
          <button className="secondary-button" disabled={starting === 0}
            onClick={() => { setReady(ready + starting); setStarting(0); }}>Mark ready</button>
          <button className="secondary-button" onClick={() => { setDemand(700); setReady(3); setStarting(0); }}>Reset</button>
        </div>
      </div>
      <div className="traffic-results" aria-live="polite">
        <div className={snapshot.overloaded ? "traffic-status warning" : "traffic-status"}>
          {snapshot.overloaded ? "Capacity overloaded" : "Demand within capacity"}
        </div>
        <p>{ready} ready · {starting} starting · {snapshot.perReplica} req/s per ready replica</p>
        <div className="replica-grid">
          {Array.from({ length: ready }, (_, i) => <div className="replica" key={`ready-${i}`}>
            <span>API {i + 1}</span><div className="replica-track"><i style={{ width: `${Math.min(100, snapshot.perReplica)}%` }}
              className={snapshot.overloaded ? "overloaded" : ""} /></div>
            <small>{snapshot.perReplica}/100 req/s</small>
          </div>)}
          {Array.from({ length: starting }, (_, i) => <div className="replica starting" key={`starting-${i}`}>
            <span>New API</span><small>Starting</small>
          </div>)}
        </div>
        <p>Illustrative p95 latency <strong>{snapshot.latency} ms</strong></p>
      </div>
    </div>
    <small>Teaching model assumes 100 requests/s per replica, even routing and a minimum of 3 replicas. Real scaling depends on workload, startup time and downstream limits.</small>
  </section>;
}
