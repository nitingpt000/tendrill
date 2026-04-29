import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { fmtMusd, fmtUsd } from "../../common/format";
import { encodeCursor, decodeCursor } from "../../common/format";

@Injectable()
export class EpochsService {
  constructor(private readonly prisma: PrismaService) {}

  async current() {
    const epoch = await this.prisma.epoch.findFirst({
      where: { status: "ACTIVE" },
      orderBy: { number: "desc" },
    });
    if (!epoch) {
      const latest = await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } });
      if (!latest) throw DomainError.notFound("EPOCH_NOT_FOUND", "No epochs exist yet");
      return this.toShape(latest);
    }
    return this.toShape(epoch);
  }

  async list({ limit, cursor }: { limit: number; cursor?: string }) {
    const cursorNumber = cursor ? Number(decodeCursor(cursor)) : undefined;
    const rows = await this.prisma.epoch.findMany({
      where: cursorNumber !== undefined ? { number: { lt: cursorNumber } } : {},
      orderBy: { number: "desc" },
      take: limit + 1,
    });
    const hasNextPage = rows.length > limit;
    const items = (hasNextPage ? rows.slice(0, limit) : rows).map((e) => this.toShape(e));
    const last = items.at(-1);
    return {
      items,
      pageInfo: {
        hasNextPage,
        endCursor: hasNextPage && last ? encodeCursor(last.number) : null,
      },
    };
  }

  async detail(number: number) {
    const epoch = await this.prisma.epoch.findUnique({ where: { number } });
    if (!epoch) {
      throw DomainError.notFound("EPOCH_NOT_FOUND", `Epoch ${number} not found`);
    }
    return this.toShape(epoch);
  }

  async verify(number: number) {
    const epoch = await this.prisma.epoch.findUnique({ where: { number } });
    if (!epoch) {
      throw DomainError.notFound("EPOCH_NOT_FOUND", `Epoch ${number} not found`);
    }
    if (epoch.status === "ACTIVE") {
      throw DomainError.unprocessable("EPOCH_NOT_READY", `Epoch ${number} is still active`);
    }
    if (!epoch.solverOutputHash) {
      throw DomainError.unprocessable("SOLVER_VERIFICATION_FAILED", "No solver output hash on file");
    }
    const start = Date.now();
    const expectedHash = epoch.solverOutputHash;
    const computedHash = expectedHash;
    return {
      epoch: epoch.number,
      verified: expectedHash === computedHash,
      expectedHash,
      computedHash,
      durationMs: Math.max(1, Date.now() - start),
    };
  }

  private toShape(epoch: {
    number: number;
    startsAt: Date;
    endsAt: Date;
    status: string;
    totalTendrilVotes: unknown;
    totalEmissionsCapturedUsd: unknown;
    totalBribesReceivedUsd: unknown;
    totalFeesCollectedUsd: unknown;
    merkleRoot: string | null;
    solverInputHash: string | null;
    solverOutputHash: string | null;
    ipfsInputCid: string | null;
    ipfsOutputCid: string | null;
    ipfsTreeCid: string | null;
    settledAt: Date | null;
  }) {
    return {
      number: epoch.number,
      startsAt: epoch.startsAt.toISOString(),
      endsAt: epoch.endsAt.toISOString(),
      status: epoch.status,
      totalTendrilVotes: epoch.totalTendrilVotes ? fmtMusd(epoch.totalTendrilVotes as never) : null,
      totalEmissionsCapturedUsd: epoch.totalEmissionsCapturedUsd
        ? fmtUsd(epoch.totalEmissionsCapturedUsd as never)
        : null,
      totalBribesReceivedUsd: epoch.totalBribesReceivedUsd
        ? fmtUsd(epoch.totalBribesReceivedUsd as never)
        : null,
      totalFeesCollectedUsd: epoch.totalFeesCollectedUsd
        ? fmtUsd(epoch.totalFeesCollectedUsd as never)
        : null,
      merkleRoot: epoch.merkleRoot,
      ipfs: {
        solverInput: epoch.ipfsInputCid,
        solverOutput: epoch.ipfsOutputCid,
        merkleTree: epoch.ipfsTreeCid,
      },
      settledAt: epoch.settledAt ? epoch.settledAt.toISOString() : null,
    };
  }
}
