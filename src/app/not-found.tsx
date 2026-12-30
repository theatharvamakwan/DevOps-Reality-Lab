import Link from "next/link";
import { SiteHeader } from "../features/landing/site-header";

export default function NotFound() {
  return <div className="landing">
    <SiteHeader />
    <main id="main-content" tabIndex={-1} className="not-found-page">
      <span>404</span>
      <h1>Page not found</h1>
      <p>The page may have moved or the address may be incorrect.</p>
      <Link href="/">Return to home</Link>
    </main>
  </div>;
}
