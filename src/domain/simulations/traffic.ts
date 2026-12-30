export function trafficSnapshot(demand: number, ready: number) {
  const capacity = ready * 100;
  const load = demand / capacity;
  return {
    capacity,
    desired: Math.max(3, Math.min(10, Math.ceil(demand / 100))),
    perReplica: Math.round(demand / ready),
    overloaded: load > 1,
    latency: Math.round(Math.min(2000, load <= 1 ? 220 + load * 90 : 310 + (load - 1) * 600)),
  };
}

export function explainTraffic(demand: number, ready: number, starting: number) {
  const metrics = trafficSnapshot(demand, ready);
  if (starting > 0) return "New replicas are starting. The load balancer still sends traffic only to ready replicas. Mark the new replicas ready to see the load spread out.";
  if (metrics.overloaded) return `The ${ready} ready replicas can handle ${metrics.capacity} req/s, leaving ${demand - metrics.capacity} req/s above the teaching target. Request scaling to add capacity.`;
  if (metrics.desired < ready) return `Demand has fallen. The autoscaler can reduce the pool to ${metrics.desired} replicas while keeping the minimum of three.`;
  return "The load balancer is distributing requests across ready replicas within the teaching target. Try a traffic spike to see what changes.";
}
