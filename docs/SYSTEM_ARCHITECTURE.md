# System architecture

## Design

Use a modular monolith. One Next.js application serves pages and server routes. Internal modules separate presentation, mission rules, persistence and mentoring. This keeps deployment simple while allowing boundaries to grow with the product.

## Responsibilities

| Module | Responsibility |
| --- | --- |
| UI | Render mission artifacts, collect actions and display server results |
| Mission domain | Validate actions, calculate state and evaluate completion |
| Content | Versioned fictional scenario data and evidence |
| Server routes | Validate requests, identify the learner and coordinate operations |
| Repositories | Read and write learner attempts through Supabase |
| Guided hints | Select versioned fictional guidance from the current mission stage |

The browser sends structured actions to the server. The server loads the attempt and matching scenario version, applies the deterministic transition and persists the result. The browser renders that result. Client state is a convenience and is not authoritative.

## Boundaries

- The simulation does not execute operating-system commands or contact fictional infrastructure.
- Terminal input is parsed against a small command registry. Unknown commands return a simulated error.
- The server validates request data and authenticates access to attempts.
- Guided hints cannot mutate attempts or determine completion.

## Deployment

Propose Vercel for the Next.js application and Supabase for authentication and PostgreSQL. Use separate development and production settings. Start without queues, caches or separate services. Revisit only when measured usage warrants them.

## Local workspace limitation

The MISSION-001 demo uses a stateless endpoint in development and production. The browser sends a compact action history, and the server replays it through the mission engine. The browser stores a local bookmark for resumption. This is a practice experience without durable account-backed attempts.

The older development-only in-memory store remains for its existing adapter and tests. Milestone 4 still requires hosted database integration.

## Assumptions

The MVP is single-user per attempt and has a small scenario catalog. Use server-authoritative state and versioned content. Hosting regions and retention policy require owner decisions.

## Navigation

The home page at `/` introduces the platform. The shared Start exploring menu links to `/missions`, `/simulations` and `/learning-paths`. The mission workspace links back to the home page.
## Local learning bookmarks

Learning paths use browser local storage for optional study bookmarks. The stored data contains activity identifiers, a walkthrough step and a completion flag. It is validated when read and synchronized across tabs. When storage is unavailable, the current page uses memory until it closes. These bookmarks do not authorize actions or serve as grades. No account synchronization is provided.
