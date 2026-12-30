import type { LearningItem } from "./progress";

type PathItem = { key: LearningItem; title: string; description: string };
export type LearningPath = { id: string; title: string; description: string; items: PathItem[] };

export const learningPaths: LearningPath[] = [
  {
    id: "production", title: "Production operations foundations",
    description: "See a release flow, then investigate a fictional incident and host pressure.",
    items: [
      { key: "simulation:cicd-pipeline", title: "From Commit to Production", description: "Follow a build through release gates." },
      { key: "mission:mission-001", title: "The Deployment That Broke Production", description: "Practice investigating and verifying an incident fix." },
      { key: "mission:mission-006", title: "Recover a Full Linux Disk", description: "Read filesystem evidence and verify capacity." },
      { key: "mission:mission-007", title: "Resolve High Linux CPU Usage", description: "Compare process load and service health." },
    ],
  },
  {
    id: "docker", title: "Docker for beginners",
    description: "Explore container startup, multi-service applications and build caching.",
    items: [
      { key: "simulation:docker-exit", title: "Why Did the Container Exit?", description: "Inspect a startup failure in a guided lab." },
      { key: "simulation:docker-compose", title: "Connect Node.js to MySQL", description: "See service discovery and database readiness." },
      { key: "simulation:docker-build-cache", title: "Speed Up a Docker Build", description: "Compare build layers and cache reuse." },
    ],
  },
  {
    id: "scaling", title: "Scaling and reliability",
    description: "Understand traffic, queues and recovery before practicing capacity decisions.",
    items: [
      { key: "simulation:traffic-spike", title: "Handle a Traffic Spike", description: "Experiment with demand and ready replicas." },
      { key: "simulation:queue-backlog", title: "Process an Order Surge", description: "Follow queue growth and worker capacity." },
      { key: "simulation:zone-failure", title: "Recover from a Zone Outage", description: "Observe routing and remaining headroom." },
      { key: "mission:mission-012", title: "Resolve Pending Kubernetes Replicas", description: "Inspect scheduling and capacity evidence." },
    ],
  },
];

export function learningHref(key: LearningItem) {
  const [kind, slug] = key.split(":");
  return kind === "simulation" ? `/simulations/${slug}` : `/missions/${slug}`;
}
