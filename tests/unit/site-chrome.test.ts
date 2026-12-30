import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter } from "../../src/features/site/site-footer";
import { metadata } from "../../src/app/layout";

describe("site chrome", () => {
  it("renders the attribution and working learning destinations", () => {
    const html = renderToStaticMarkup(createElement(SiteFooter));
    expect(html).toContain("@theatharvamakwan. All rights reserved.");
    expect(html).toContain('href="/missions"');
    expect(html).toContain('href="/simulations"');
    expect(html).toContain('href="/learning-paths"');
    expect(html).not.toContain("Fictional environments");
  });

  it("provides site-wide metadata", () => {
    expect(metadata.description).toBeTruthy();
    expect(metadata.applicationName).toBe("DevOps Reality Lab");
  });
});
