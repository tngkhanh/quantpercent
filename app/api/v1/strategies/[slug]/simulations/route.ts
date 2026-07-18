import { getSimulation } from "@/lib/mock/performance";
import { mockErrorResponse, mockStateFrom } from "@/lib/mock/state";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const state = mockStateFrom(req);
  const err = mockErrorResponse(state);
  if (err) return err;
  const sim = getSimulation(slug, state);
  if (!sim) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(sim);
}
