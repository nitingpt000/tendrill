import { Injectable } from "@nestjs/common";
import { Decimal } from "@prisma/client/runtime/library";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { encodeCursor, decodeCursor, fmtFloat, fmtUsd } from "../../common/format";
import { ListBribesQuery, PrepareBribeTxDto, QuoteBribeDto } from "./dto";

const MIN_BRIBE_USD = 1;
const PROTOCOL_FEE_BPS = 1200;
const ALLOWED_BRIBE_SYMBOLS = ["MUSD", "MEZO", "BTC"];

@Injectable()
export class BribesService {
  constructor(private readonly prisma: PrismaService) {}

  private async currentEpoch(): Promise<number> {
    const e = await this.prisma.epoch.findFirst({ orderBy: { number: "desc" } });
    return e?.number ?? 42;
  }

  async list(q: ListBribesQuery) {
    const limit = q.limit ?? 20;
    const where: Record<string, unknown> = {};
    if (q.gauge) where["gaugeAddress"] = q.gauge.toLowerCase();
    if (q.briber) where["briberAddress"] = q.briber.toLowerCase();
    if (q.status) where["status"] = q.status;
    if (typeof q.epoch === "number") {
      where["startEpoch"] = { lte: q.epoch };
      where["endEpoch"] = { gte: q.epoch };
    }
    const cursorId = q.cursor ? decodeCursor(q.cursor) : undefined;
    const rows = await this.prisma.bribe.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
      include: { gauge: true },
    });

    const hasNextPage = rows.length > limit;
    const sliced = hasNextPage ? rows.slice(0, limit) : rows;
    const items = sliced.map((b) => this.shape(b));
    const last = sliced.at(-1);
    return {
      items,
      pageInfo: {
        hasNextPage,
        endCursor: hasNextPage && last ? encodeCursor(last.id) : null,
      },
    };
  }

  async byWallet(address: string) {
    const rows = await this.prisma.bribe.findMany({
      where: { briberAddress: address.toLowerCase() },
      include: { gauge: true },
      orderBy: { createdAt: "desc" },
    });
    const lifetimeSpentUsd = rows.reduce(
      (acc, b) => acc.plus(b.amountUsd as never),
      new Decimal(0),
    );
    const settled = rows.filter((b) => b.status === "SETTLED").map((b) => this.shape(b));
    const active = rows.filter((b) => b.status === "ACTIVE").map((b) => this.shape(b));
    const refundsAvailable = rows
      .filter((b) => b.status === "REFUNDED")
      .map((b) => ({
        bribeId: b.id,
        amount: fmtUsd(b.amountUsd),
        token: b.tokenSymbol,
      }));

    return {
      address,
      summary: {
        lifetimeSpentUsd: lifetimeSpentUsd.toFixed(2),
        lifetimeRefundedUsd: "0.00",
        lifetimeEmissionsCapturedUsd: lifetimeSpentUsd.mul(2.2).toFixed(2),
        lifetimeRoi: 1.2,
      },
      active,
      settled,
      refundsAvailable,
    };
  }

  async quote(dto: QuoteBribeDto) {
    const gauge = await this.prisma.gauge.findUnique({ where: { address: dto.gauge.toLowerCase() } });
    if (!gauge || !gauge.whitelisted) {
      throw DomainError.unprocessable("GAUGE_NOT_WHITELISTED", "Gauge is not whitelisted");
    }
    const tokenSymbol = await this.resolveTokenSymbol(dto.token);
    if (!ALLOWED_BRIBE_SYMBOLS.includes(tokenSymbol)) {
      throw DomainError.unprocessable(
        "BRIBE_TOKEN_NOT_WHITELISTED",
        `Token ${tokenSymbol} not accepted as bribe`,
      );
    }
    const amountNum = Number(dto.amount);
    if (!Number.isFinite(amountNum) || amountNum < MIN_BRIBE_USD) {
      throw DomainError.unprocessable(
        "BRIBE_AMOUNT_TOO_LOW",
        `Minimum bribe amount is ${MIN_BRIBE_USD}`,
      );
    }

    const epochs = dto.epochs;
    const perEpoch = amountNum / epochs;
    const fee = perEpoch * (PROTOCOL_FEE_BPS / 10_000);
    const netToVoters = perEpoch - fee;
    const epoch = await this.currentEpoch();
    const state = await this.prisma.gaugeEpochState.findUnique({
      where: { gaugeAddress_epoch: { gaugeAddress: gauge.address, epoch } },
    });

    const currentBribesUsd = state ? Number(state.bribesUsd) : 0;
    const currentVotePct = state ? state.tendrilVotePct : 0.05;
    const totalVotes = 1_420_000;
    const marginalShare = perEpoch / Math.max(currentBribesUsd + perEpoch, 1);
    const expectedExtraVotes = Math.round(totalVotes * marginalShare);
    const emissionsPerEpochUsd = state ? Number(state.emissionsUsd) : 8000;
    const expectedExtraEmissionsPerWeekUsd = emissionsPerEpochUsd * marginalShare;
    const tvlImpactUsd = expectedExtraEmissionsPerWeekUsd * 24;
    const feeApr = state ? state.aprFees : 0.013;
    const breakEvenEpochs = feeApr > 0 ? amountNum / Math.max(tvlImpactUsd * (feeApr / 52), 0.01) : 0;
    const confidence = state ? Math.min(0.85, 0.4 + currentVotePct) : 0.25;

    return {
      gauge: gauge.address,
      perEpochAmount: perEpoch.toFixed(18),
      protocolFeeBps: PROTOCOL_FEE_BPS,
      netToVotersPerEpoch: netToVoters.toFixed(18),
      expectedRate: (gauge.voteRate ?? 0).toString(),
      expectedExtraVotes,
      expectedExtraEmissionsPerWeekUsd: expectedExtraEmissionsPerWeekUsd.toFixed(2),
      expectedTvlImpactUsd: {
        value: tvlImpactUsd.toFixed(2),
        confidence: fmtFloat(confidence, 2),
      },
      breakEvenEpochs: fmtFloat(breakEvenEpochs, 2),
      modelAsOf: new Date().toISOString(),
    };
  }

  async prepareTx(dto: PrepareBribeTxDto, marketAddress: string) {
    const quote = await this.quote(dto);
    const tokenAddress = dto.token.toLowerCase();
    const amountWei = new Decimal(dto.amount).mul(new Decimal("1e18")).toFixed(0);
    return {
      to: marketAddress,
      data: this.encodeStubCalldata("createBribe", [dto.gauge, tokenAddress, amountWei, dto.epochs]),
      value: "0",
      gasEstimate: "210000",
      approvals: [
        {
          token: tokenAddress,
          spender: marketAddress,
          amount: amountWei,
        },
      ],
      preview: {
        perEpochAmount: quote.perEpochAmount,
        netToVotersPerEpoch: quote.netToVotersPerEpoch,
      },
    };
  }

  private encodeStubCalldata(method: string, args: unknown[]): string {
    const payload = Buffer.from(`${method}(${args.join(",")})`, "utf8").toString("hex");
    const selector = payload.slice(0, 8).padEnd(8, "0");
    const body = payload.padEnd(128, "0");
    return `0x${selector}${body}`;
  }

  private async resolveTokenSymbol(tokenAddress: string): Promise<string> {
    const known = await this.prisma.bribe.findFirst({
      where: { tokenAddress: tokenAddress.toLowerCase() },
      select: { tokenSymbol: true },
    });
    if (known) return known.tokenSymbol;
    const lower = tokenAddress.toLowerCase();
    if (lower.endsWith("eeee")) return "MUSD";
    if (lower.endsWith("aaaa")) return "MEZO";
    if (lower.endsWith("bbbb")) return "BTC";
    return "UNKNOWN";
  }

  private shape(b: {
    id: string;
    gaugeAddress: string;
    briberAddress: string;
    tokenAddress: string;
    tokenSymbol: string;
    amount: Decimal;
    amountUsd: Decimal;
    startEpoch: number;
    endEpoch: number;
    protocolFeeBps: number;
    status: string;
    createdAt: Date;
    gauge?: { name: string };
  }) {
    const epochs = Array.from(
      { length: b.endEpoch - b.startEpoch + 1 },
      (_, i) => b.startEpoch + i,
    );
    const perEpochUsd = Number(b.amountUsd) / epochs.length;
    const netUsd = perEpochUsd * (1 - b.protocolFeeBps / 10_000);
    return {
      id: b.id,
      gauge: b.gaugeAddress,
      gaugeName: b.gauge?.name,
      briber: b.briberAddress,
      token: { symbol: b.tokenSymbol, address: b.tokenAddress },
      amount: fmtUsd(b.amountUsd),
      amountUsd: fmtUsd(b.amountUsd),
      epochs,
      perEpochAmount: perEpochUsd.toFixed(2),
      protocolFeeBps: b.protocolFeeBps,
      netToVotersPerEpoch: netUsd.toFixed(2),
      voteRate: null,
      votesCaptured: null,
      status: b.status,
      createdAt: b.createdAt.toISOString(),
    };
  }
}
