import { z } from "zod";
import raw from "../../../content/simulations/workflows.json";
import { simulationSchema } from "../../domain/simulations/schema";

const catalog = z.array(simulationSchema).parse(raw);
if (new Set(catalog.map((item) => item.slug)).size !== catalog.length) {
  throw new Error("Simulation slugs must be unique.");
}

export function listSimulations() { return catalog; }
export function getSimulation(slug: string) { return catalog.find((item) => item.slug === slug); }
