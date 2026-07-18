import { getStrategyMetrics } from "@/lib/mock/performance";
import { mockErrorResponse, mockStateFrom } from "@/lib/mock/state";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const state = mockStateFrom(req);
  const err = mockErrorResponse(state);
  if (err) return err;
  const metrics = getStrategyMetrics(slug, state);
  if (!metrics) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(metrics);
}
