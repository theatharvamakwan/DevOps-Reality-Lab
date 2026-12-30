# UI and UX guidelines

## Landing and navigation

The landing page introduces the workspace with an illustrative system preview and links to the three learning areas. The shared header contains the home brand and a **Start exploring** disclosure. Opening it reveals Mission library, Simulations and Learning paths. The disclosure supports keyboard navigation, Escape and outside-click dismissal. The hero offers the same destinations.

The root layout provides a skip link and shared footer with learning-area links and copyright attribution. Each page has a main-content target. Page titles and descriptions identify the current learning area or activity.

## Workspace

Start with a ticket and a clear mission objective. Use a responsive workspace with a service status summary and tabs or panels for terminal, logs, configuration and architecture. Keep the report accessible throughout the mission. On narrow screens, stack panels and preserve their state when switching views.

## Interaction

- Label the terminal as simulated and provide a discoverable command list.
- Show configuration changes as drafts until the learner applies them.
- Show health and verification timestamps, and invalidate verification after a change.
- Present errors with actionable plain language and preserve unsaved edits.
- Offer hints on request. Label mentor responses as advisory.
- Explain feedback using observed actions and evidence. Avoid revealing the answer before the learner requests help.

## Accessibility

Use semantic headings, labeled inputs, keyboard navigation and visible focus. Provide text equivalents for diagrams and status colors. Respect reduced-motion preferences. Test editor and terminal keyboard access and provide a plain text configuration fallback if needed.

The MISSION-001 configuration panel offers a text-field mode alongside Monaco. The mode remains available after the editor loads. Playwright checks keyboard access to workspace tools and hints, and completes the incident using the text field.

## Visual direction

Aim for a restrained engineering workspace with readable typography and consistent status indicators. Prioritize legibility and task flow over animation.
