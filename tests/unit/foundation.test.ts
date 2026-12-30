import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Home from "../../src/app/page";
import Mission001Page from "../../src/app/missions/mission-001/page";

describe("foundation home page", () => {
  it("introduces the platform and offers all three learning areas", () => {
    const html = renderToStaticMarkup(createElement(Home));
    expect(html).toContain("<h1");
    expect(html).toContain("Learn DevOps by");
    expect(html).toContain("by theatharvamakwan");
    expect(html).toContain("Start exploring");
    expect(html).toContain('href="/missions"');
    expect(html).toContain('href="/simulations"');
    expect(html).toContain('href="/learning-paths"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("See how it works");
  });

  it("renders the mission workspace on its own route", () => {
    const html = renderToStaticMarkup(createElement(Mission001Page));
    expect(html).toContain("The Deployment That Broke Production");
    expect(html).toContain("Mission workspace");
    expect(html).toContain("Browser-local progress");
  });
});
