import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { encodeCursor, decodeCursor, fmtFloat, fmtUsd } from "../../common/format";

type SortBy = "voteRate" | "totalApr" | "tvl" | "bribePool";

@Injectable()
export class GaugesService {
  constructor(private readonly prisma: PrismaService) {}

  private async currentEpochNumber(): Promise<number> {
    const e = await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } });
    return e?.number ?? 0;
  }

  async list(opts: {
    limit: number;
    cursor?: string;
    withBribesOnly?: boolean;
    sortBy?: SortBy;
  }) {
    const epoch = await this.currentEpochNumber();
    const cursorAddr = opts.cursor ? decodeCursor(opts.cursor) : undefined;

    const states = await this.prisma.gaugeEpochState.findMany({
      where: { epoch },
      include: { gauge: { include: { bribes: { where: { status: "ACTIVE" } } } } },
    });

    let withState = states.map((s) => {
      const bribePoolUsd = s.gauge.bribes
        .filter((b) => b.startEpoch <= epoch && b.endEpoch >= epoch)
        .reduce((acc, b) => acc + Number(b.amountUsd) / Math.max(1, b.endEpoch - b.startEpoch + 1), 0);

      return { state: s, bribePoolUsd };
    });

    if (opts.withBribesOnly) {
      withState = withState.filter((x) => x.bribePoolUsd > 0);
    }

    const sortBy = opts.sortBy ?? "totalApr";
    withState.sort((a, b) => {
      switch (sortBy) {
        case "voteRate":
          return Number(b.state.gauge.voteRate) - Number(a.state.gauge.voteRate);
        case "tvl":
          return Number(b.state.tvlUsd) - Number(a.state.tvlUsd);
        case "bribePool":
          return b.bribePoolUsd - a.bribePoolUsd;
        case "totalApr":
        default:
          return b.state.aprTotal - a.state.aprTotal;
      }
    });

    let startIdx = 0;
    if (cursorAddr) {
      startIdx = withState.findIndex((x) => x.state.gaugeAddress === cursorAddr) + 1;
    }
    const slice = withState.slice(startIdx, startIdx + opts.limit + 1);
    const hasNextPage = slice.length > opts.limit;
    const page = hasNextPage ? slice.slice(0, opts.limit) : slice;

    const items = await Promise.all(
      page.map(async ({ state, bribePoolUsd }) => {
        const byTokenRows = await this.prisma.bribe.groupBy({
          by: ["tokenSymbol"],
          where: {
            gaugeAddress: state.gaugeAddress,
            status: "ACTIVE",
            startEpoch: { lte: epoch },
            endEpoch: { gte: epoch },
          },
          _sum: { amountUsd: true },
        });
        return {
          address: state.gaugeAddress,
          name: state.gauge.name,
          tokens: state.gauge.tokens,
          tvl: { usd: fmtUsd(state.tvlUsd) },
          tendrilVotePct: fmtFloat(state.tendrilVotePct, 5),
          bribePool: {
            usd: bribePoolUsd.toFixed(2),
            byToken: byTokenRows.map((b) => ({
              token: b.tokenSymbol,
              amount: fmtUsd(b._sum.amountUsd ?? 0),
            })),
          },
          voteRate: state.gauge.voteRate.toString(),
          apr: {
            total: fmtFloat(state.aprTotal),
            emissions: fmtFloat(state.aprEmissions),
            bribes: fmtFloat(state.aprBribes),
            fees: fmtFloat(state.aprFees),
          },
        };
      }),
    );

    const last = items.at(-1);
    return {
      items,
      pageInfo: {
        hasNextPage,
        endCursor: hasNextPage && last ? encodeCursor(last.address) : null,
      },
    };
  }

  async detail(address: string) {
    const gauge = await this.prisma.gauge.findUnique({ where: { address } });
    if (!gauge) {
      throw DomainError.notFound("GAUGE_NOT_FOUND", `Gauge ${address} not found`);
    }
    const states = await this.prisma.gaugeEpochState.findMany({
      where: { gaugeAddress: address },
      orderBy: { epoch: "desc" },
      take: 12,
    });
    return {
      address: gauge.address,
      name: gauge.name,
      tokens: gauge.tokens,
      poolStats: {
        tvl: fmtUsd(gauge.tvlUsd),
        volume24h: fmtUsd(gauge.volume24hUsd),
        fees7d: fmtUsd(gauge.fees7dUsd),
      },
      history: states.map((s) => ({
        epoch: s.epoch,
        tvl: fmtUsd(s.tvlUsd),
        emissions: fmtUsd(s.emissionsUsd),
        bribesUsd: fmtUsd(s.bribesUsd),
        feesUsd: fmtUsd(s.feesUsd),
        tendrilVotePct: fmtFloat(s.tendrilVotePct, 5),
        apr: {
          total: fmtFloat(s.aprTotal),
          emissions: fmtFloat(s.aprEmissions),
          bribes: fmtFloat(s.aprBribes),
          fees: fmtFloat(s.aprFees),
        },
      })),
    };
  }
}
