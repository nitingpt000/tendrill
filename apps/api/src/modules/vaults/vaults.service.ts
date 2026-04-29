import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { fmtBtc, fmtFloat, fmtUsd } from "../../common/format";

@Injectable()
export class VaultsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const vaults = await this.prisma.vault.findMany({ orderBy: { symbol: "asc" } });
    const items = await Promise.all(
      vaults.map(async (v) => {
        const latest = await this.prisma.vaultEpochState.findFirst({
          where: { vaultSymbol: v.symbol },
          orderBy: { epoch: "desc" },
        });
        const stakers = await this.prisma.receiptTokenBalance.count({
          where: { vaultSymbol: v.symbol, balance: { gt: 0 } },
        });
        return {
          symbol: v.symbol,
          address: v.address,
          underlying: v.underlying,
          tvl: {
            underlying: latest ? fmtBtc(latest.tvlUnderlying) : "0.00000000",
            usd: latest ? fmtUsd(latest.tvlUsd) : "0.00",
          },
          apr: {
            total: fmtFloat(latest?.aprTotal ?? 0),
            emissions: fmtFloat(latest?.aprEmissions ?? 0),
            bribes: fmtFloat(latest?.aprBribes ?? 0),
            fees: fmtFloat(latest?.aprFees ?? 0),
          },
          stakers,
          performanceFeeBps: v.performanceFeeBps,
          asOf: new Date().toISOString(),
        };
      }),
    );
    return { items };
  }

  async detail(symbol: string, epochs: number) {
    const v = await this.prisma.vault.findUnique({ where: { symbol } });
    if (!v) {
      throw DomainError.notFound("VAULT_NOT_FOUND", `Vault ${symbol} not found`);
    }
    const states = await this.prisma.vaultEpochState.findMany({
      where: { vaultSymbol: symbol },
      orderBy: { epoch: "desc" },
      take: Math.min(epochs, 52),
    });
    const latest = states[0];
    const history = states.map((s) => ({
      epoch: s.epoch,
      tvl: { underlying: fmtBtc(s.tvlUnderlying), usd: fmtUsd(s.tvlUsd) },
      apr: {
        total: fmtFloat(s.aprTotal),
        emissions: fmtFloat(s.aprEmissions),
        bribes: fmtFloat(s.aprBribes),
        fees: fmtFloat(s.aprFees),
      },
      yieldBtc: fmtBtc(s.yieldUnderlying),
      yieldUsd: fmtUsd(s.yieldUsd),
    }));
    return {
      symbol: v.symbol,
      address: v.address,
      underlying: v.underlying,
      tvl: latest
        ? { underlying: fmtBtc(latest.tvlUnderlying), usd: fmtUsd(latest.tvlUsd) }
        : { underlying: "0.00000000", usd: "0.00" },
      apr: latest
        ? {
            total: fmtFloat(latest.aprTotal),
            emissions: fmtFloat(latest.aprEmissions),
            bribes: fmtFloat(latest.aprBribes),
            fees: fmtFloat(latest.aprFees),
          }
        : { total: 0, emissions: 0, bribes: 0, fees: 0 },
      history,
    };
  }

  async projection(symbol: string) {
    const v = await this.prisma.vault.findUnique({ where: { symbol } });
    if (!v) {
      throw DomainError.notFound("VAULT_NOT_FOUND", `Vault ${symbol} not found`);
    }
    const proj = await this.prisma.vaultProjection.findFirst({
      where: { vaultSymbol: symbol },
      orderBy: { epoch: "desc" },
    });
    if (!proj) {
      throw DomainError.notFound("VAULT_NOT_FOUND", `No projection for ${symbol}`);
    }
    return {
      symbol: v.symbol,
      epoch: proj.epoch,
      expectedApr: fmtFloat(proj.expectedApr),
      confidenceBand: {
        low: fmtFloat(proj.confidenceLow),
        high: fmtFloat(proj.confidenceHigh),
      },
      computedAt: proj.computedAt.toISOString(),
      solverInputHash: proj.solverInputHash,
      ipfsCid: proj.ipfsCid,
    };
  }
}
