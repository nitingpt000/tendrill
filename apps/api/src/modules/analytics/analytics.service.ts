import { Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { fmtFloat, fmtUsd } from "../../common/format";

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview() {
    const epoch = (await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } }))?.number ?? 42;
    const states = await this.prisma.vaultEpochState.findMany({ where: { epoch } });
    const tvl = states.reduce((acc, s) => acc.plus(s.tvlUsd as never), new Decimal(0));
    const prev = await this.prisma.vaultEpochState.findMany({ where: { epoch: epoch - 1 } });
    const tvlPrev = prev.reduce((acc, s) => acc.plus(s.tvlUsd as never), new Decimal(0));
    const deltaPct = tvlPrev.gt(0) ? tvl.minus(tvlPrev).div(tvlPrev).toNumber() : 0;

    const bribesAgg = await this.prisma.bribe.aggregate({
      where: { startEpoch: { lte: epoch }, endEpoch: { gte: epoch } },
      _sum: { amountUsd: true },
    });
    const bribesAggPrev = await this.prisma.bribe.aggregate({
      where: { startEpoch: { lte: epoch - 1 }, endEpoch: { gte: epoch - 1 } },
      _sum: { amountUsd: true },
    });
    const bribes7d = Number(bribesAgg._sum.amountUsd ?? 0);
    const bribesPrev = Number(bribesAggPrev._sum.amountUsd ?? 0);
    const bribesDelta = bribesPrev > 0 ? (bribes7d - bribesPrev) / bribesPrev : 0;

    const voters = await this.prisma.receiptTokenBalance.findMany({
      where: { balance: { gt: 0 } },
      select: { holderAddress: true },
      distinct: ["holderAddress"],
    });
    const allocs = await this.prisma.epochVoteAllocation.findMany({ where: { epoch } });
    const totalVotes = allocs.reduce((acc, a) => acc + a.votePct, 0);

    return {
      tvl: { usd: fmtUsd(tvl), deltaPct: fmtFloat(deltaPct, 4) },
      bribes7d: { usd: fmtUsd(bribes7d), deltaPct: fmtFloat(bribesDelta, 4) },
      voters: { count: voters.length, newThisEpoch: 0 },
      voteShare: fmtFloat(totalVotes, 4),
      asOf: new Date().toISOString(),
    };
  }

  async tvlHistory(range: number) {
    const epoch = (await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } }))?.number ?? 42;
    const states = await this.prisma.vaultEpochState.findMany({
      where: { epoch: { gt: epoch - range, lte: epoch } },
      orderBy: { epoch: "asc" },
    });
    const byEpoch = new Map<number, { btc?: Decimal; mezo?: Decimal }>();
    for (const s of states) {
      const e = byEpoch.get(s.epoch) ?? {};
      if (s.vaultSymbol === "tBTC-V") e.btc = s.tvlUsd as never;
      else if (s.vaultSymbol === "tMEZO-V") e.mezo = s.tvlUsd as never;
      byEpoch.set(s.epoch, e);
    }
    const series = Array.from(byEpoch.entries())
      .sort(([a], [b]) => a - b)
      .map(([e, v]) => ({
        epoch: e,
        btcVaultUsd: fmtUsd(v.btc ?? 0),
        mezoVaultUsd: fmtUsd(v.mezo ?? 0),
      }));
    return { range, series };
  }

  async voteAllocation(limit: number) {
    const epoch = (await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } }))?.number ?? 42;
    const allocs = await this.prisma.epochVoteAllocation.findMany({
      where: { epoch },
      orderBy: { votePct: "desc" },
      take: limit,
    });
    const items = await Promise.all(
      allocs.map(async (a) => {
        const g = await this.prisma.gauge.findUnique({ where: { address: a.gaugeAddress } });
        return { gauge: a.gaugeAddress, name: g?.name ?? "", votePct: fmtFloat(a.votePct, 4) };
      }),
    );
    return { epoch, items };
  }

  async bribeDepth() {
    const epoch = (await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } }))?.number ?? 42;
    const bribes = await this.prisma.bribe.findMany({
      where: { startEpoch: { lte: epoch }, endEpoch: { gte: epoch } },
      include: { gauge: true },
    });
    const byGauge = new Map<string, { name: string; total: Decimal; tokens: Map<string, Decimal> }>();
    for (const b of bribes) {
      const entry = byGauge.get(b.gaugeAddress) ?? {
        name: b.gauge.name,
        total: new Decimal(0),
        tokens: new Map(),
      };
      entry.total = entry.total.plus(b.amountUsd as never);
      const cur = entry.tokens.get(b.tokenSymbol) ?? new Decimal(0);
      entry.tokens.set(b.tokenSymbol, cur.plus(b.amountUsd as never));
      byGauge.set(b.gaugeAddress, entry);
    }
    const items = Array.from(byGauge.entries()).map(([gauge, e]) => ({
      gauge,
      name: e.name,
      totalUsd: fmtUsd(e.total),
      byToken: Array.from(e.tokens.entries()).map(([token, amt]) => ({
        token,
        amount: fmtUsd(amt),
      })),
    }));
    return { epoch, items };
  }

  async exportCsv(view: string): Promise<string> {
    if (view === "tvl-history") {
      const data = await this.tvlHistory(12);
      const rows = ["epoch,btc_vault_usd,mezo_vault_usd"];
      for (const s of data.series) rows.push(`${s.epoch},${s.btcVaultUsd},${s.mezoVaultUsd}`);
      return rows.join("\n");
    }
    if (view === "vote-allocation") {
      const data = await this.voteAllocation(50);
      const rows = ["gauge,name,vote_pct"];
      for (const i of data.items) rows.push(`${i.gauge},${i.name},${i.votePct}`);
      return rows.join("\n");
    }
    if (view === "bribe-depth") {
      const data = await this.bribeDepth();
      const rows = ["gauge,name,total_usd"];
      for (const i of data.items) rows.push(`${i.gauge},${i.name},${i.totalUsd}`);
      return rows.join("\n");
    }
    if (view === "epoch-history") {
      const epochs = await this.prisma.epoch.findMany({ orderBy: { number: "desc" }, take: 12 });
      const rows = ["epoch,status,total_emissions_usd,total_bribes_usd,total_fees_usd"];
      for (const e of epochs) {
        rows.push(
          `${e.number},${e.status},${fmtUsd(e.totalEmissionsCapturedUsd)},${fmtUsd(
            e.totalBribesReceivedUsd,
          )},${fmtUsd(e.totalFeesCollectedUsd)}`,
        );
      }
      return rows.join("\n");
    }
    return "";
  }
}
