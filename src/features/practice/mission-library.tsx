import Link from "next/link";
import { SiteHeader } from "../landing/site-header";
import { Arrow } from "../landing/navigation-icons";
import { Icon, type IconName } from "../mission-workspace/icons";
import type { listPracticeMissions } from "../../server/missions/practice-catalog";
import "./practice.css";

const firstMission = {
  slug: "mission-001", id: "MISSION-001", title: "The Deployment That Broke Production",
  tool: "Simulated terminal", category: "Incident response", level: "Beginner", duration: "20 min",
  brief: "Investigate a successful deployment followed by an unhealthy Shopping API and verify the fix.",
};

const icons: Record<string, IconName> = {
  "Simulated terminal": "terminal", "GitHub Actions": "code", Kubernetes: "layers",
  Grafana: "activity", Terraform: "map", Linux: "terminal",
};

export function MissionLibrary({ missions }: { missions: ReturnType<typeof listPracticeMissions> }) {
  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="landing-wrap library-main">
      <div className="landing-kicker">PRACTICE CATALOG</div>
      <h1>Mission library</h1>
      <p className="library-intro">Choose a fictional engineering ticket. Investigate evidence in a simulated console, apply a fix, and verify the result. Worked solutions are available when you need them.</p>
      <div className="library-count">{missions.length + 1} missions available</div>
      <div className="mission-library-grid">
        {[firstMission, ...missions].map((mission) => <article className="library-card" key={mission.slug}>
          <div className="library-card-top"><span className="learning-icon"><Icon name={icons[mission.tool] ?? "layers"} /></span>
            <span className="library-id">{mission.id}</span></div>
          <div className="library-category">{mission.category}</div>
          <h2>{mission.title}</h2><p>{mission.brief}</p>
          <div className="library-tags"><span>{mission.tool}</span><span>{mission.level}</span><span>{mission.duration}</span></div>
          <Link href={`/missions/${mission.slug}`} className="library-open">Open mission <Arrow /></Link>
        </article>)}
      </div>
    </main>
  </div>;
}
