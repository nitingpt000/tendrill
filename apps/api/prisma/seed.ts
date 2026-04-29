import { PrismaClient, BribeStatus, EpochStatus, VaultUnderlying } from "@prisma/client";

const prisma = new PrismaClient();

const CURRENT_EPOCH = 42;
const HISTORY_DEPTH = 12;

const VAULT_BTC = "0x000000000000000000000000000000000000bbbb";
const VAULT_MEZO = "0x000000000000000000000000000000000000cccc";
const MUSD = "0x000000000000000000000000000000000000eeee";
const MEZO_TOKEN = "0x000000000000000000000000000000000000aaaa";

const GAUGES = [
  { address: "0xabcd000000000000000000000000000000001234", name: "BTC/MUSD",  tokens: ["BTC", "MUSD"],  tvl: 24_000_000, voteShare: 0.324, aprBase: 0.148 },
  { address: "0xefgh000000000000000000000000000000005678", name: "tBTC/MUSD", tokens: ["tBTC", "MUSD"], tvl: 18_500_000, voteShare: 0.241, aprBase: 0.132 },
  { address: "0x1111000000000000000000000000000000001111", name: "MEZO/MUSD", tokens: ["MEZO", "MUSD"], tvl:  9_200_000, voteShare: 0.158, aprBase: 0.198 },
  { address: "0x2222000000000000000000000000000000002222", name: "BTC/MEZO",  tokens: ["BTC", "MEZO"],  tvl:  6_400_000, voteShare: 0.121, aprBase: 0.142 },
  { address: "0x3333000000000000000000000000000000003333", name: "stMUSD/MUSD",tokens: ["stMUSD", "MUSD"],tvl: 4_100_000, voteShare: 0.092, aprBase: 0.064 },
  { address: "0x4444000000000000000000000000000000004444", name: "veBTC/BTC", tokens: ["veBTC", "BTC"], tvl:  3_300_000, voteShare: 0.064, aprBase: 0.084 },
];

const SAMPLE_HOLDER = "0x12ab000000000000000000000000000000005678";
const SAMPLE_BRIBER = "0xpool00000000000000000000000000000000092a".replace("pool", "9001");

function epochStartIso(epochNumber: number): Date {
  const epochZero = new Date("2025-07-01T00:00:00Z").getTime();
  const week = 7 * 24 * 60 * 60 * 1000;
  return new Date(epochZero + epochNumber * week);
}

async function clear() {
  await prisma.$transaction([
    prisma.merkleLeaf.deleteMany(),
    prisma.epochVoteAllocation.deleteMany(),
    prisma.solverRun.deleteMany(),
    prisma.bribe.deleteMany(),
    prisma.gaugeEpochState.deleteMany(),
    prisma.gauge.deleteMany(),
    prisma.positionEpochYield.deleteMany(),
    prisma.receiptTokenBalance.deleteMany(),
    prisma.vaultEpochState.deleteMany(),
    prisma.vault.deleteMany(),
    prisma.epoch.deleteMany(),
    prisma.votePreference.deleteMany(),
    prisma.authNonce.deleteMany(),
  ]);
}

async function seedEpochs() {
  for (let epoch = CURRENT_EPOCH - HISTORY_DEPTH + 1; epoch <= CURRENT_EPOCH; epoch += 1) {
    const isCurrent = epoch === CURRENT_EPOCH;
    const startsAt = epochStartIso(epoch);
    const endsAt = epochStartIso(epoch + 1);
    await prisma.epoch.upsert({
      where: { number: epoch },
      create: {
        number: epoch,
        startsAt,
        endsAt,
        status: isCurrent ? EpochStatus.ACTIVE : EpochStatus.DISTRIBUTED,
        totalTendrilVotes: (1_400_000 + epoch * 1_500).toString(),
        totalEmissionsCapturedUsd: isCurrent ? null : (80_000 + epoch * 200).toFixed(2),
        totalBribesReceivedUsd: isCurrent ? null : (35_000 + epoch * 150).toFixed(2),
        totalFeesCollectedUsd: isCurrent ? null : (12_000 + epoch * 50).toFixed(2),
        merkleRoot: isCurrent ? null : "0x" + epoch.toString(16).padStart(64, "0"),
        solverInputHash: isCurrent ? null : "0x" + ("inp" + epoch).padEnd(64, "0"),
        solverOutputHash: isCurrent ? null : "0x" + ("out" + epoch).padEnd(64, "0"),
        ipfsInputCid: isCurrent ? null : `bafybeiinput${epoch}`,
        ipfsOutputCid: isCurrent ? null : `bafybeioutput${epoch}`,
        ipfsTreeCid: isCurrent ? null : `bafybeitree${epoch}`,
        settledAt: isCurrent ? null : new Date(endsAt.getTime() + 14 * 60 * 1000),
      },
      update: {},
    });
  }
}

async function seedVaults() {
  const vaults = [
    {
      symbol: "tBTC-V",
      address: VAULT_BTC,
      underlying: VaultUnderlying.veBTC,
      tvlUnderlying: 523.45,
      tvlUsdPerEpoch: (e: number) => 48_000_000 + (e - (CURRENT_EPOCH - HISTORY_DEPTH)) * 90_000,
      apr: { emissions: 0.0812, bribes: 0.0481, fees: 0.0130 },
      yieldUnderlying: 0.91,
      yieldUsd: 85_800,
    },
    {
      symbol: "tMEZO-V",
      address: VAULT_MEZO,
      underlying: VaultUnderlying.veMEZO,
      tvlUnderlying: 8_420_000,
      tvlUsdPerEpoch: (e: number) => 9_400_000 + (e - (CURRENT_EPOCH - HISTORY_DEPTH)) * 18_000,
      apr: { emissions: 0.0980, bribes: 0.1100, fees: 0.0204 },
      yieldUnderlying: 41_200,
      yieldUsd: 47_600,
    },
  ];

  for (const v of vaults) {
    await prisma.vault.upsert({
      where: { symbol: v.symbol },
      create: {
        symbol: v.symbol,
        address: v.address,
        underlying: v.underlying,
        performanceFeeBps: 500,
      },
      update: {},
    });

    for (let epoch = CURRENT_EPOCH - HISTORY_DEPTH + 1; epoch <= CURRENT_EPOCH; epoch += 1) {
      const total = v.apr.emissions + v.apr.bribes + v.apr.fees;
      await prisma.vaultEpochState.upsert({
        where: { vaultSymbol_epoch: { vaultSymbol: v.symbol, epoch } },
        create: {
          vaultSymbol: v.symbol,
          epoch,
          tvlUnderlying: v.tvlUnderlying.toString(),
          tvlUsd: v.tvlUsdPerEpoch(epoch).toFixed(2),
          aprTotal: total,
          aprEmissions: v.apr.emissions,
          aprBribes: v.apr.bribes,
          aprFees: v.apr.fees,
          yieldUnderlying: v.yieldUnderlying.toString(),
          yieldUsd: v.yieldUsd.toFixed(2),
        },
        update: {},
      });
    }

    await prisma.vaultProjection.upsert({
      where: { vaultSymbol_epoch: { vaultSymbol: v.symbol, epoch: CURRENT_EPOCH } },
      create: {
        vaultSymbol: v.symbol,
        epoch: CURRENT_EPOCH,
        expectedApr: (v.apr.emissions + v.apr.bribes + v.apr.fees) * 1.02,
        confidenceLow: (v.apr.emissions + v.apr.bribes + v.apr.fees) * 0.85,
        confidenceHigh: (v.apr.emissions + v.apr.bribes + v.apr.fees) * 1.18,
        solverInputHash: "0x" + "abcd".padEnd(64, "0"),
        ipfsCid: "bafybeiprojection" + v.symbol.toLowerCase(),
      },
      update: {},
    });
  }
}

async function seedGauges() {
  for (const g of GAUGES) {
    await prisma.gauge.upsert({
      where: { address: g.address },
      create: {
        address: g.address,
        name: g.name,
        tokens: g.tokens,
        whitelisted: true,
        tvlUsd: g.tvl.toFixed(2),
        volume24hUsd: (g.tvl * 0.17).toFixed(2),
        fees7dUsd: (g.tvl * 0.0005).toFixed(2),
        voteRate: (g.aprBase * 0.0285).toFixed(10),
      },
      update: {},
    });

    for (let epoch = CURRENT_EPOCH - HISTORY_DEPTH + 1; epoch <= CURRENT_EPOCH; epoch += 1) {
      const drift = (epoch - CURRENT_EPOCH) * 0.0008;
      const aprEmissions = Math.max(0.005, g.aprBase * 0.55 + drift);
      const aprBribes = Math.max(0.001, g.aprBase * 0.32 + drift * 0.4);
      const aprFees = Math.max(0.001, g.aprBase * 0.13);
      await prisma.gaugeEpochState.upsert({
        where: { gaugeAddress_epoch: { gaugeAddress: g.address, epoch } },
        create: {
          gaugeAddress: g.address,
          epoch,
          tvlUsd: (g.tvl * (1 + drift)).toFixed(2),
          emissionsUsd: (g.tvl * 0.0005 * (1 + drift)).toFixed(2),
          feesUsd: (g.tvl * 0.0005).toFixed(2),
          bribesUsd: (g.tvl * 0.00076).toFixed(2),
          tendrilVotePct: g.voteShare * (1 + drift * 0.5),
          aprTotal: aprEmissions + aprBribes + aprFees,
          aprEmissions,
          aprBribes,
          aprFees,
        },
        update: {},
      });

      if (epoch === CURRENT_EPOCH || epoch === CURRENT_EPOCH - 1) {
        await prisma.epochVoteAllocation.upsert({
          where: { epoch_gaugeAddress: { epoch, gaugeAddress: g.address } },
          create: {
            epoch,
            gaugeAddress: g.address,
            votes: (1_420_000 * g.voteShare).toFixed(6),
            votePct: g.voteShare,
          },
          update: {},
        });
      }
    }
  }
}

async function seedBribes() {
  const bribers = [
    "0x9001000000000000000000000000000000000092",
    "0x9002000000000000000000000000000000000093",
    "0x12ab000000000000000000000000000000005678",
  ];

  let counter = 0;
  for (const g of GAUGES) {
    const numBribes = 2 + (counter % 3);
    for (let i = 0; i < numBribes; i += 1) {
      const briber = bribers[(counter + i) % bribers.length];
      const startEpoch = CURRENT_EPOCH;
      const endEpoch = CURRENT_EPOCH + (i % 3);
      const amount = 2_000 + (i + 1) * 3_000;
      await prisma.bribe.upsert({
        where: { id: `bribe_${g.address.slice(2, 10)}_${i}` },
        create: {
          id: `bribe_${g.address.slice(2, 10)}_${i}`,
          gaugeAddress: g.address,
          briberAddress: briber,
          tokenAddress: i % 2 === 0 ? MUSD : MEZO_TOKEN,
          tokenSymbol: i % 2 === 0 ? "MUSD" : "MEZO",
          amount: (amount * (i % 2 === 0 ? 1 : 0.6) * 1e0).toFixed(18),
          amountUsd: amount.toFixed(2),
          startEpoch,
          endEpoch,
          protocolFeeBps: 1200,
          status: BribeStatus.ACTIVE,
          txHash: "0x" + counter.toString(16).padStart(64, "f"),
        },
        update: {},
      });
      counter += 1;
    }

    for (let i = 0; i < 2; i += 1) {
      const briber = bribers[(counter + i) % bribers.length];
      const startEpoch = CURRENT_EPOCH - 2;
      const endEpoch = CURRENT_EPOCH - 1;
      const amount = 1_500 + i * 2_000;
      await prisma.bribe.upsert({
        where: { id: `bribe_${g.address.slice(2, 10)}_settled_${i}` },
        create: {
          id: `bribe_${g.address.slice(2, 10)}_settled_${i}`,
          gaugeAddress: g.address,
          briberAddress: briber,
          tokenAddress: MUSD,
          tokenSymbol: "MUSD",
          amount: amount.toFixed(18),
          amountUsd: amount.toFixed(2),
          startEpoch,
          endEpoch,
          protocolFeeBps: 1200,
          status: BribeStatus.SETTLED,
          txHash: "0x" + (counter + 100).toString(16).padStart(64, "e"),
        },
        update: {},
      });
      counter += 1;
    }
  }
}

async function seedPositionsAndClaims() {
  for (const symbol of ["tBTC-V", "tMEZO-V"]) {
    await prisma.receiptTokenBalance.upsert({
      where: {
        vaultSymbol_holderAddress: { vaultSymbol: symbol, holderAddress: SAMPLE_HOLDER },
      },
      create: {
        vaultSymbol: symbol,
        holderAddress: SAMPLE_HOLDER,
        balance: symbol === "tBTC-V" ? "0.45210000" : "12500.000000000000000000",
        valueUsd: symbol === "tBTC-V" ? "42331.00" : "14250.00",
        acquiredAt: new Date("2026-04-12T08:11:00Z"),
      },
      update: {},
    });

    for (let epoch = CURRENT_EPOCH - 4; epoch < CURRENT_EPOCH; epoch += 1) {
      await prisma.positionEpochYield.upsert({
        where: {
          vaultSymbol_holderAddress_epoch: {
            vaultSymbol: symbol,
            holderAddress: SAMPLE_HOLDER,
            epoch,
          },
        },
        create: {
          vaultSymbol: symbol,
          holderAddress: SAMPLE_HOLDER,
          epoch,
          yieldBtc: symbol === "tBTC-V" ? "0.00190000" : "0",
          yieldMusd: "14.10",
          topGauge: GAUGES[0]?.address ?? null,
          topGaugeName: GAUGES[0]?.name ?? null,
          topGaugePct: GAUGES[0]?.voteShare ?? null,
        },
        update: {},
      });
    }
  }

  await prisma.merkleLeaf.upsert({
    where: { epoch_address: { epoch: CURRENT_EPOCH - 2, address: SAMPLE_HOLDER } },
    create: {
      epoch: CURRENT_EPOCH - 2,
      address: SAMPLE_HOLDER,
      amountBtc: "0.00240000",
      amountMusd: "22.80000000000000",
      leafIndex: 1024n,
      proof: ["0x" + "1".repeat(64), "0x" + "2".repeat(64), "0x" + "3".repeat(64)],
      claimed: false,
    },
    update: {},
  });
  await prisma.merkleLeaf.upsert({
    where: { epoch_address: { epoch: CURRENT_EPOCH - 1, address: SAMPLE_HOLDER } },
    create: {
      epoch: CURRENT_EPOCH - 1,
      address: SAMPLE_HOLDER,
      amountBtc: "0.00190000",
      amountMusd: "14.10000000000000",
      leafIndex: 1024n,
      proof: ["0x" + "4".repeat(64), "0x" + "5".repeat(64), "0x" + "6".repeat(64)],
      claimed: false,
    },
    update: {},
  });
}

async function seedPreferences() {
  await prisma.votePreference.upsert({
    where: { address: SAMPLE_HOLDER },
    create: {
      address: SAMPLE_HOLDER,
      exclusions: ["0x4444000000000000000000000000000000004444"],
    },
    update: {},
  });
}

async function main() {
  console.log("Seeding Tendril database...");
  await clear();
  await seedEpochs();
  await seedVaults();
  await seedGauges();
  await seedBribes();
  await seedPositionsAndClaims();
  await seedPreferences();
  console.log(`Seed complete (current epoch ${CURRENT_EPOCH}, ${GAUGES.length} gauges).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
