import { z } from "zod";
import { createLocalAttempt, readLocalHint, readLocalView, updateLocalAttempt } from "../../../server/missions/local-attempts";

const requestSchema = z.discriminatedUnion("operation", [
  z.object({ operation: z.literal("start") }).strict(),
  z.object({ operation: z.literal("hint"), id: z.string().uuid() }).strict(),
  z.object({ operation: z.literal("view"), id: z.string().uuid(), view: z.string().max(80) }).strict(),
  z.object({ operation: z.literal("action"), id: z.string().uuid(), revision: z.number().int().nonnegative(), action: z.unknown() }).strict(),
]);

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return Response.json({ error: "Local workspace is available in development only." }, { status: 503 });
  }
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid workspace request." }, { status: 400 });
  const input = parsed.data;
  if (input.operation === "start") {
    try {
      return Response.json({ attempt: createLocalAttempt() });
    } catch {
      return Response.json({ error: "Local workspace is unavailable." }, { status: 503 });
    }
  }
  if (input.operation === "view") {
    const output = readLocalView(input.id, input.view);
    return output === null
      ? Response.json({ error: "Local attempt not found." }, { status: 404 })
      : Response.json({ output });
  }
  if (input.operation === "hint") {
    const result = await readLocalHint(input.id);
    return result
      ? Response.json(result)
      : Response.json({ error: "Local attempt or hint content not found." }, { status: 404 });
  }
  const result = updateLocalAttempt(input.id, input.action, input.revision);
  return result.ok
    ? Response.json({ attempt: result.attempt })
    : Response.json({ error: result.message }, { status: 409 });
}
