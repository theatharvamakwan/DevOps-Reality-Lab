import Link from "next/link";
import { SiteHeader } from "../../features/landing/site-header";
import { Arrow } from "../../features/landing/navigation-icons";
import { Icon } from "../../features/mission-workspace/icons";
import { listSimulations } from "../../server/simulations/catalog";
import "../../features/simulations/simulations.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Production simulations",
  description: "Explore visual walkthroughs of production workflows and Docker scenarios.",
};

export default function SimulationsPage() {
  const simulations = listSimulations();
  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="landing-wrap simulation-gallery">
      <div className="landing-kicker">WORKFLOW STUDIO</div>
      <h1>Production simulations</h1>
      <p className="simulation-intro">Explore how production systems work, one step at a time. Follow the moving highlights, inspect the metrics and learn why each decision matters.</p>
      <div className="simulation-grid">
        {simulations.map((item, index) => <article className="simulation-card" key={item.slug}>
          <div className="simulation-card-art" aria-hidden="true">
            {item.nodes.slice(0, 4).map((node, position) => <span key={node.id}>
              {position > 0 && <i>→</i>}<b><Icon name={position === 0 ? "layers" : "activity"} /></b>
            </span>)}
          </div>
          <div className="simulation-card-copy">
            <div className="landing-kicker">SIMULATION 0{index + 1} · {item.concept}</div>
            <h2>{item.title}</h2><p>{item.summary}</p>
            <span className="simulation-step-count">{item.steps.length} guided steps</span>
            <Link className="simulation-open" href={`/simulations/${item.slug}`}>Explore workflow <Arrow /></Link>
          </div>
        </article>)}
      </div>
    </main>
  </div>;
}
