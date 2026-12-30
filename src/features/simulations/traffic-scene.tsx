import { trafficSnapshot } from "../../domain/simulations/traffic";

type TrafficState = { demand: number; ready: number; starting: number; desired: number };

export function TrafficScene({ state }: { state: TrafficState }) {
  const metrics = trafficSnapshot(state.demand, state.ready);
  return <div className="traffic-scene" aria-label="Traffic routing and replica capacity">
    <div className="traffic-scene-source">
      <div className="scene-box"><small>Customers</small><strong>{state.demand} req/s</strong></div>
      <div className="scene-stream" aria-hidden="true"><i /><i /><i /></div>
    </div>
    <div className="traffic-scene-router">
      <div className="scene-box"><small>Load balancer</small><strong>Routes to ready</strong></div>
      <div className="scene-stream" aria-hidden="true"><i /><i /><i /></div>
    </div>
    <div className="traffic-scene-replicas">
      <strong>API replicas</strong>
      <div className="scene-replica-grid">
        {Array.from({ length: state.ready }, (_, i) => <div key={i} className={metrics.overloaded ? "scene-replica warning" : "scene-replica"}>
          <span>API {i + 1}</span><small>{metrics.perReplica} req/s</small>
          <div className="replica-track"><i className={metrics.overloaded ? "overloaded" : ""}
            style={{ width: `${Math.min(100, metrics.perReplica)}%` }} /></div>
        </div>)}
        {Array.from({ length: state.starting }, (_, i) => <div key={`new-${i}`} className="scene-replica starting">
          <span>New API</span><small>Starting</small>
        </div>)}
      </div>
      <small>Target: 100 req/s per ready replica</small>
    </div>
    <div className="traffic-scene-scale">Autoscaler target <strong>{state.desired} replicas</strong></div>
  </div>;
}
