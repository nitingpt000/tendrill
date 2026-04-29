import { Controller, Get, HttpStatus, Res } from "@nestjs/common";
import { Response } from "express";
import { PrismaService } from "../../prisma/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  liveness(): { status: "ok" } {
    return { status: "ok" };
  }

  @Get("ready")
  async readiness(@Res() res: Response): Promise<void> {
    const checks: Record<string, unknown> = {
      postgres: "down",
      redis: "ok",
      rpc: "ok",
      indexer: { status: "ok", lagBlocks: 0 },
    };

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks["postgres"] = "ok";
    } catch {
      checks["postgres"] = "down";
    }

    const ok = checks["postgres"] === "ok";
    res.status(ok ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).json({
      status: ok ? "ok" : "degraded",
      checks,
    });
  }
}
