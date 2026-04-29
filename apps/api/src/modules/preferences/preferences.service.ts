import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { fmtFloat } from "../../common/format";

@Injectable()
export class PreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  async get(address: string) {
    const lower = address.toLowerCase();
    const pref = await this.prisma.votePreference.findUnique({ where: { address: lower } });
    const exclusions = pref?.exclusions ?? [];
    const exclusionDetails = await Promise.all(
      exclusions.map(async (gauge) => {
        const g = await this.prisma.gauge.findUnique({ where: { address: gauge } });
        return { gauge, reason: g ? `Excluded ${g.name}` : "Excluded" };
      }),
    );
    const aprImpact = await this.computeAprImpact(exclusions);
    return {
      address: lower,
      exclusions: exclusionDetails,
      estimatedAprImpact: fmtFloat(aprImpact, 4),
      updatedAt: pref?.updatedAt.toISOString() ?? new Date(0).toISOString(),
    };
  }

  async simulateImpact(_address: string, exclusions: string[]) {
    const epoch = (await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } }))?.number ?? 42;
    const states = await this.prisma.gaugeEpochState.findMany({ where: { epoch } });
    const totalApr = states.reduce((acc, s) => acc + s.aprTotal * s.tendrilVotePct, 0);
    const filteredApr = states
      .filter((s) => !exclusions.includes(s.gaugeAddress.toLowerCase()))
      .reduce((acc, s) => acc + s.aprTotal * s.tendrilVotePct, 0);
    const currentApr = totalApr / Math.max(states.length, 1);
    const projectedApr = filteredApr / Math.max(states.length - exclusions.length, 1);
    return {
      currentApr: fmtFloat(currentApr),
      projectedApr: fmtFloat(projectedApr),
      delta: fmtFloat(projectedApr - currentApr),
    };
  }

  async prepareTx(_address: string, exclusions: string[], routerAddress: string) {
    return {
      to: routerAddress,
      data: this.encodeStubCalldata("setExclusions", [exclusions.join("|")]),
      value: "0",
      gasEstimate: "95000",
    };
  }

  private async computeAprImpact(exclusions: string[]) {
    if (exclusions.length === 0) return 0;
    const result = await this.simulateImpact("", exclusions);
    return result.delta;
  }

  private encodeStubCalldata(method: string, args: unknown[]): string {
    const payload = Buffer.from(`${method}(${args.join(",")})`, "utf8").toString("hex");
    return `0x${payload.padEnd(128, "0")}`;
  }
}
