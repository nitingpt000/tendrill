import { Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { fmtBtc, fmtMusd } from "../../common/format";

@Injectable()
export class ClaimsService {
  constructor(private readonly prisma: PrismaService) {}

  async byWallet(address: string) {
    const lower = address.toLowerCase();
    const leaves = await this.prisma.merkleLeaf.findMany({
      where: { address: lower },
      include: { epochRecord: true },
      orderBy: { epoch: "desc" },
    });
    const totals = leaves.reduce(
      (acc, l) =>
        l.claimed
          ? acc
          : {
              btc: acc.btc.plus(l.amountBtc as never),
              musd: acc.musd.plus(l.amountMusd as never),
            },
      { btc: new Decimal(0), musd: new Decimal(0) },
    );
    return {
      address: lower,
      totals: { btc: fmtBtc(totals.btc), musd: fmtMusd(totals.musd) },
      items: leaves.map((l) => ({
        epoch: l.epoch,
        merkleRoot: l.epochRecord.merkleRoot,
        amount: { btc: fmtBtc(l.amountBtc), musd: fmtMusd(l.amountMusd) },
        proof: l.proof,
        leafIndex: Number(l.leafIndex),
        claimed: l.claimed,
      })),
    };
  }

  async prepareTx(opts: {
    address: string;
    epochs: number[];
    destination: "WALLET" | "RESTAKE";
    distributorAddress: string;
  }) {
    const lower = opts.address.toLowerCase();
    const leaves = await this.prisma.merkleLeaf.findMany({
      where: { address: lower, epoch: { in: opts.epochs } },
    });
    if (leaves.length === 0) {
      throw DomainError.notFound("CLAIM_INVALID_PROOF", "No claimable leaves for these epochs");
    }
    if (leaves.some((l) => l.claimed)) {
      throw DomainError.conflict("CLAIM_ALREADY_TAKEN", "One or more leaves already claimed");
    }
    return {
      to: opts.distributorAddress,
      data: this.encodeStubCalldata("multiClaim", [
        opts.address,
        opts.epochs.join("|"),
        opts.destination,
      ]),
      value: "0",
      gasEstimate: "180000",
    };
  }

  private encodeStubCalldata(method: string, args: unknown[]): string {
    const payload = Buffer.from(`${method}(${args.join(",")})`, "utf8").toString("hex");
    return `0x${payload.padEnd(128, "0")}`;
  }
}
