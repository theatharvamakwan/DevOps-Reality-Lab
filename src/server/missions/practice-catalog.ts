import rawCatalog from "../../../content/missions/practice-catalog.json";
import legacySolution from "../../../content/missions/mission-001/solution.json";
import { z } from "zod";
import { practiceMissionSchema } from "../../domain/practice/schema";

const catalog = z.array(practiceMissionSchema).parse(rawCatalog);
if (new Set(catalog.map((mission) => mission.slug)).size !== catalog.length) {
  throw new Error("Practice mission slugs must be unique.");
}
const firstSolution = z.object({ steps: z.array(z.string().min(1)).min(1) }).strict().parse(legacySolution);

export function getPracticeMission(slug: string) {
  return catalog.find((mission) => mission.slug === slug);
}

export function listPracticeMissions() {
  return catalog.map(({ slug, id, title, tool, category, level, duration, brief }) => ({
    slug, id, title, tool, category, level, duration, brief,
  }));
}

export function getMissionSolution(slug: string): string[] | null {
  if (slug === "mission-001") return firstSolution.steps;
  return getPracticeMission(slug)?.solution ?? null;
}
