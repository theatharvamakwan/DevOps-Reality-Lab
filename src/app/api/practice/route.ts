import { z } from "zod";
import { getMissionSolution, getPracticeMission } from "../../../server/missions/practice-catalog";
import { consoleStateSchema } from "../../../domain/practice/schema";
import { runPracticeCommand } from "../../../domain/practice/console";

const requestSchema = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("run"), slug: z.string(), state: consoleStateSchema, command: z.string().min(1).max(160) }).strict(),
  z.object({ operation: z.literal("solution"), slug: z.string() }).strict(),
]);

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid practice request." }, { status: 400 });
  const input = parsed.data;
  if (input.operation === "solution") {
    const steps = getMissionSolution(input.slug);
    return steps ? Response.json({ steps }) : Response.json({ error: "Mission not found." }, { status: 404 });
  }
  const mission = getPracticeMission(input.slug);
  if (!mission) return Response.json({ error: "Mission not found." }, { status: 404 });
  const result = runPracticeCommand(mission, input.state, input.command);
  return result ? Response.json(result) : Response.json({ error: "Invalid console state." }, { status: 400 });
}
