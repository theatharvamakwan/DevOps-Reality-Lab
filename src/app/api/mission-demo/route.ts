import { z } from "zod";
import { actionSchema } from "../../../domain/missions/schema";
import { readArtifact } from "../../../domain/missions/artifacts";
import { replayDemo } from "../../../server/missions/demo";
import { missionSnapshot } from "../../../server/missions/mission-snapshot";
import { getMentorContent } from "../../../server/missions/mentor-catalog";
import { getMentorHint } from "../../../server/missions/mentor";

const inputSchema = z.object({
  history: z.array(actionSchema).max(3),
  operation: z.enum(["start", "action", "view", "hint"]),
  view: z.string().max(80).optional(),
}).strict();

export async function POST(request: Request) {
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Invalid demo request." }, { status: 400 });
  const result = replayDemo(input.data.history);
  if (!result.ok) return Response.json({ error: result.message }, { status: 409 });
  const { scenario, state } = result;
  if (input.data.operation === "view") {
    return Response.json({ output: readArtifact(scenario, state, input.data.view ?? "help") });
  }
  if (input.data.operation === "hint") {
    const content = getMentorContent(state.missionId, state.scenarioVersion);
    if (!content) return Response.json({ error: "Hint unavailable." }, { status: 404 });
    return Response.json(getMentorHint(scenario, state, content));
  }
  return Response.json({ attempt: missionSnapshot("browser-demo", state) });
}
