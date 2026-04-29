import { Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { fmtBtc, fmtFloat, fmtMusd, fmtUsd } from "../../common/format";

@Injectable()
export class PositionsService {
  constructor(private readonly prisma: PrismaService) {}

  async byWallet(address: string) {
    const lower = address.toLowerCase();
    const balances = await this.prisma.receiptTokenBalance.findMany({
      where: { holderAddress: lower },
    });
    const positions = await Promise.all(
      balances.map(async (b) => {
        const yields = await this.prisma.positionEpochYield.findMany({
          where: { vaultSymbol: b.vaultSymbol, holderAddress: lower },
        });
        const lifetimeBtc = yields.reduce((acc, y) => acc.plus(y.yieldBtc as never), new Decimal(0));
        const lifetimeMusd = yields.reduce((acc, y) => acc.plus(y.yieldMusd as never), new Decimal(0));
        const latestState = await this.prisma.vaultEpochState.findFirst({
          where: { vaultSymbol: b.vaultSymbol },
          orderBy: { epoch: "desc" },
        });
        const heldDays = Math.max(
          1,
          Math.floor((Date.now() - b.acquiredAt.getTime()) / (24 * 60 * 60 * 1000)),
        );
        return {
          id: `${lower}:${b.vaultSymbol}`,
          vault: b.vaultSymbol,
          balance: b.vaultSymbol === "tBTC-V" ? fmtBtc(b.balance) : fmtMusd(b.balance),
          valueUsd: fmtUsd(b.valueUsd),
          acquiredAt: b.acquiredAt.toISOString(),
          heldDays,
          trailingApr: fmtFloat(latestState?.aprTotal ?? 0),
          lifetimeYield: { btc: fmtBtc(lifetimeBtc), usd: fmtUsd(lifetimeMusd) },
        };
      }),
    );
    return { address: lower, positions };
  }

  async detail(id: string) {
    const [holderAddress, vaultSymbol] = id.split(":");
    if (!holderAddress || !vaultSymbol) {
      throw DomainError.badRequest("VALIDATION_FAILED", "Invalid position id");
    }
    const balance = await this.prisma.receiptTokenBalance.findUnique({
      where: {
        vaultSymbol_holderAddress: {
          vaultSymbol,
          holderAddress: holderAddress.toLowerCase(),
        },
      },
    });
    if (!balance) {
      throw DomainError.notFound("WALLET_NOT_FOUND", "No position for this wallet/vault");
    }
    const latest = await this.prisma.vaultEpochState.findFirst({
      where: { vaultSymbol },
      orderBy: { epoch: "desc" },
    });
    const proj = await this.prisma.vaultProjection.findFirst({
      where: { vaultSymbol },
      orderBy: { epoch: "desc" },
    });
    const yields = await this.prisma.positionEpochYield.findMany({
      where: { vaultSymbol, holderAddress: holderAddress.toLowerCase() },
      orderBy: { epoch: "desc" },
      take: 12,
    });

    return {
      id,
      balance: vaultSymbol === "tBTC-V" ? fmtBtc(balance.balance) : fmtMusd(balance.balance),
      valueUsd: fmtUsd(balance.valueUsd),
      trailingApr: fmtFloat(latest?.aprTotal ?? 0),
      projection: proj
        ? {
            expectedApr: fmtFloat(proj.expectedApr),
            expectedYieldBtc: (Number(balance.balance) * proj.expectedApr / 52).toFixed(8),
            expectedYieldUsd: (Number(balance.valueUsd) * proj.expectedApr / 52).toFixed(2),
            confidence: fmtFloat((proj.confidenceHigh - proj.confidenceLow) / proj.expectedApr, 2),
          }
        : null,
      allocationHistory: yields.map((y) => ({
        epoch: y.epoch,
        topGauge: y.topGauge
          ? { address: y.topGauge, name: y.topGaugeName, votePct: y.topGaugePct }
          : null,
        yieldBtc: fmtBtc(y.yieldBtc),
        yieldMusd: fmtMusd(y.yieldMusd),
      })),
    };
  }
}
