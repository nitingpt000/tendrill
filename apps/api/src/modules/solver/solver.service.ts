import { Injectable } from "@nestjs/common";
import { createHash } from "node:crypto";
import { Decimal } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";

@Injectable()
export class SolverService {
  constructor(private readonly prisma: PrismaService) {}

  async run(epoch: number, force: boolean) {
    if (!force) {
      const existing = await this.prisma.solverRun.findFirst({
        where: { epoch },
        orderBy: { ranAt: "desc" },
      });
      if (existing) {
        const allocs = await this.prisma.epochVoteAllocation.findMany({ where: { epoch } });
        return {
          epoch,
          inputHash: existing.inputHash,
          outputHash: existing.outputHash,
          durationMs: existing.durationMs,
          ipfsInput: existing.ipfsInputCid,
          ipfsOutput: existing.ipfsOutputCid,
          allocation: allocs.map((a) => ({ gauge: a.gaugeAddress, votes: a.votes.toString() })),
        };
      }
    }

    const states = await this.prisma.gaugeEpochState.findMany({
      where: { epoch: epoch - 1 },
      include: { gauge: true },
    });
    if (states.length === 0) {
      throw DomainError.unprocessable("SOLVER_FAILED", "No gauge state available for solver input");
    }
    const totalApr = states.reduce((acc, s) => acc + Math.max(0, s.aprTotal), 0);
    if (totalApr === 0) {
      throw DomainError.unprocessable("SOLVER_FAILED", "All gauges have zero yield");
    }

    const totalVotes = new Decimal("1420000");
    const start = Date.now();
    const allocation = states.map((s) => {
      const share = Math.max(0, s.aprTotal) / totalApr;
      const votes = totalVotes.mul(share);
      return { gauge: s.gaugeAddress, votes };
    });

    const inputHash = "0x" + this.hash(JSON.stringify(states.map((s) => [s.gaugeAddress, s.aprTotal])));
    const outputHash =
      "0x" + this.hash(JSON.stringify(allocation.map((a) => [a.gauge, a.votes.toString()])));

    await this.prisma.$transaction(async (tx) => {
      await tx.epochVoteAllocation.deleteMany({ where: { epoch } });
      for (const a of allocation) {
        await tx.epochVoteAllocation.create({
          data: {
            epoch,
            gaugeAddress: a.gauge,
            votes: a.votes.toFixed(6),
            votePct: a.votes.div(totalVotes).toNumber(),
          },
        });
      }
      await tx.solverRun.create({
        data: {
          epoch,
          inputHash,
          outputHash,
          durationMs: Math.max(1, Date.now() - start),
          ipfsInputCid: `bafybeisolverinput${epoch}`,
          ipfsOutputCid: `bafybeisolveroutput${epoch}`,
          ranBy: "keeper-dev",
        },
      });
    });

    return {
      epoch,
      inputHash,
      outputHash,
      durationMs: Math.max(1, Date.now() - start),
      ipfsInput: `bafybeisolverinput${epoch}`,
      ipfsOutput: `bafybeisolveroutput${epoch}`,
      allocation: allocation.map((a) => ({ gauge: a.gauge, votes: a.votes.toFixed(6) })),
    };
  }

  async inputs(epoch: number) {
    const states = await this.prisma.gaugeEpochState.findMany({ where: { epoch: epoch - 1 } });
    if (states.length === 0) {
      throw DomainError.notFound("EPOCH_NOT_FOUND", `No solver input for epoch ${epoch}`);
    }
    const bribes = await this.prisma.bribe.findMany({
      where: { startEpoch: { lte: epoch }, endEpoch: { gte: epoch } },
    });
    const exclusions = await this.prisma.votePreference.findMany();
    return {
      epoch,
      gauges: states.map((s) => ({
        address: s.gaugeAddress,
        aprTotal: s.aprTotal,
        emissionsUsd: s.emissionsUsd.toString(),
        bribesUsd: s.bribesUsd.toString(),
        feesUsd: s.feesUsd.toString(),
      })),
      bribes: bribes.map((b) => ({
        gauge: b.gaugeAddress,
        token: b.tokenSymbol,
        amountUsd: b.amountUsd.toString(),
      })),
      exclusions: exclusions.map((e) => ({ address: e.address, gauges: e.exclusions })),
    };
  }

  private hash(input: string): string {
    return createHash("sha256").update(input).digest("hex").padEnd(64, "0").slice(0, 64);
  }
}
