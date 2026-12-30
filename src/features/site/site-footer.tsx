import Link from "next/link";
import { Icon } from "../mission-workspace/icons";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="site-footer-inner">
      <div className="site-footer-top">
        <Link href="/" className="site-footer-brand">
          <span><Icon name="layers" /></span>
          <strong>DevOps Reality Lab</strong>
        </Link>
        <nav aria-label="Footer navigation">
          <Link href="/missions">Mission library</Link>
          <Link href="/simulations">Simulations</Link>
          <Link href="/learning-paths">Learning paths</Link>
        </nav>
      </div>
      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} @theatharvamakwan. All rights reserved.</span>
        <span>DevOps Reality Lab</span>
      </div>
    </div>
  </footer>;
}
