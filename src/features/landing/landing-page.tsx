import Link from "next/link";
import { Icon, type IconName } from "../mission-workspace/icons";
import { SiteHeader, ExploreMenu } from "./site-header";
import { Arrow } from "./navigation-icons";
import "./landing.css";

const areas: { title: string; description: string; href: string; icon: IconName; label: string }[] = [
  { title: "Mission library", description: "Investigate realistic tickets, apply fixes and verify your results.", href: "/missions", icon: "terminal", label: "15 hands-on missions" },
  { title: "Simulations", description: "See production systems change through interactive visual workflows.", href: "/simulations", icon: "activity", label: "8 visual walkthroughs" },
  { title: "Learning paths", description: "Follow a curated sequence from foundational concepts to practice.", href: "/learning-paths", icon: "book", label: "3 guided tracks" },
];

function LabPreview() {
  return <div className="lab-preview" aria-hidden="true">
    <div className="preview-top">
      <div className="preview-dots"><i /><i /><i /></div>
      <span>lab / production overview</span>
      <Icon name="layers" />
    </div>
    <div className="preview-content">
      <div className="preview-heading"><div><small>WORKSPACE PREVIEW</small><strong>Shopping platform</strong></div>
        <span className="preview-live"><i /> Simulated</span></div>
      <div className="preview-topology">
        <div className="preview-node"><span><Icon name="layers" /></span><b>Deployment</b><small>Ready</small></div>
        <div className="preview-connector"><i /></div>
        <div className="preview-node featured"><span><Icon name="server" /></span><b>Shopping API</b><small>Healthy</small></div>
        <div className="preview-connector"><i /></div>
        <div className="preview-node"><span><Icon name="map" /></span><b>Database</b><small>Connected</small></div>
      </div>
      <div className="preview-bottom">
        <div className="preview-chart"><small>REQUEST HEALTH</small><strong>99.8<span>%</span></strong>
          <svg viewBox="0 0 220 45" preserveAspectRatio="none"><path d="M0 35L16 32 28 36 42 25 56 28 70 21 85 26 99 18 111 23 124 15 138 20 152 13 166 17 180 9 194 13 207 6 220 8" fill="none" stroke="#70dfc1" strokeWidth="2.5" /></svg>
        </div>
        <div className="preview-terminal"><small>LAB CONSOLE</small>
          <code><b>›</b> service status</code><code className="terminal-ok">✓ API responding</code>
        </div>
      </div>
    </div>
    <div className="preview-badge"><span><Icon name="check" /></span><div><strong>Health verified</strong><small>Simulation complete</small></div></div>
  </div>;
}

export function LandingPage() {
  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1}>
      <section className="home-hero">
        <div className="home-hero-grid landing-wrap">
          <div className="home-hero-copy">
            <div className="home-eyebrow"><i /> INTERACTIVE DEVOPS WORKSPACE</div>
            <h1>Learn DevOps by <span>doing the work.</span></h1>
            <p>Step into a realistic production workspace. Explore system workflows, solve engineering tickets and build confidence one hands-on experience at a time.</p>
            <div className="home-hero-actions">
              <ExploreMenu variant="hero" />
              <a className="home-how-link" href="#how-it-works">See how it works <Icon name="chevron" /></a>
            </div>
            <div className="home-stats" aria-label="Available learning content">
              <div><strong>15</strong><span>Practice missions</span></div>
              <div><strong>8</strong><span>Simulations</span></div>
              <div><strong>3</strong><span>Learning paths</span></div>
            </div>
          </div>
          <LabPreview />
        </div>
      </section>
      <section className="home-areas landing-wrap" id="learning-areas">
        <div className="home-section-heading"><div className="landing-kicker">EXPLORE THE PLATFORM</div>
          <h2>Choose how you learn</h2><p>Three ways to turn production concepts into practical experience.</p></div>
        <div className="home-area-grid">{areas.map((area, index) => <Link href={area.href} className="home-area-card" key={area.href}>
          <div className="home-area-top"><span className="home-area-icon"><Icon name={area.icon} /></span><span>0{index + 1}</span></div>
          <h3>{area.title}</h3><p>{area.description}</p>
          <div className="home-area-foot"><span>{area.label}</span><Arrow /></div>
        </Link>)}</div>
      </section>
      <section className="home-process" id="how-it-works">
        <div className="landing-wrap home-process-inner">
          <div className="home-section-heading"><div className="landing-kicker">THE LEARNING EXPERIENCE</div>
            <h2>From concept to confidence</h2><p>Start at your level and learn through a repeatable workflow.</p></div>
          <div className="home-process-steps">
            {[
              ["01", "Explore a workflow", "See the architecture and understand the system state."],
              ["02", "Investigate a ticket", "Inspect evidence and use guided tools to find the cause."],
              ["03", "Verify your fix", "Check the outcome and review the worked solution."],
            ].map(([number, title, description]) => <article key={number}>
              <span>{number}</span><h3>{title}</h3><p>{description}</p>
            </article>)}
          </div>
        </div>
      </section>
    </main>
  </div>;
}
