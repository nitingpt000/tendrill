import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, Res } from "@nestjs/common";
import { Response } from "express";
import { AnalyticsService } from "./analytics.service";
import { DomainError } from "../../common/errors/domain-error";

@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get("overview")
  overview() {
    return this.analytics.overview();
  }

  @Get("tvl-history")
  tvlHistory(@Query("range", new DefaultValuePipe(12), ParseIntPipe) range: number) {
    if (![1, 4, 12, 52].includes(range)) {
      throw DomainError.badRequest("VALIDATION_FAILED", "range must be 1 | 4 | 12 | 52");
    }
    return this.analytics.tvlHistory(range);
  }

  @Get("vote-allocation")
  voteAllocation(@Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number) {
    return this.analytics.voteAllocation(Math.min(Math.max(limit, 1), 50));
  }

  @Get("bribe-depth")
  bribeDepth() {
    return this.analytics.bribeDepth();
  }

  @Get("export.csv")
  async exportCsv(@Query("view") view: string, @Res() res: Response): Promise<void> {
    if (!view) {
      throw DomainError.badRequest("VALIDATION_FAILED", "view query param is required");
    }
    const csv = await this.analytics.exportCsv(view);
    res
      .header("Content-Type", "text/csv")
      .header("Content-Disposition", `attachment; filename="tendril-${view}.csv"`)
      .send(csv);
  }
}
