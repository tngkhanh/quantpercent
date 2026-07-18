import { STRATEGIES } from "@/config/strategies";
import { freshness } from "@/lib/mock/market";
import { mockErrorResponse, mockStateFrom } from "@/lib/mock/state";

export function GET(req: Request) {
  const state = mockStateFrom(req);
  const err = mockErrorResponse(state);
  if (err) return err;
  return Response.json({
    ...freshness(state),
    strategies: STRATEGIES.map((s) => ({
      slug: s.slug,
      name: s.name,
      result_type: s.resultType,
      asset: s.asset,
      timeframe: s.timeframe,
      benchmark: s.benchmark,
      period_start: s.periodStart,
      period_end: s.periodEnd,
      model_version: s.modelVersion,
    })),
  });
}
