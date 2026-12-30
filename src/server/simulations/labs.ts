import { z } from "zod";
import raw from "../../../content/simulations/docker-labs.json";
import { labSchema } from "../../domain/simulations/lab-schema";

const labs = z.array(labSchema).parse(raw);
export function getSimulationLab(slug: string) { return labs.find((lab) => lab.slug === slug); }
