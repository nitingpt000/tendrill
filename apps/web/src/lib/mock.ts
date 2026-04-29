export type User = {
  address: string;
  btcBalance: number;
  mezoBalance: number;
  btcValue: number;
  mezoValue: number;
  btcAPR: number;
  mezoAPR: number;
  claimableBTC: number;
  claimableMUSD: number;
};

export type Epoch = {
  number: number;
  endsIn: { d: number; h: number; m: number };
  progress: number;
};

export type Protocol = {
  tvl: number;
  stakers: number;
  bribes90d: number;
};

export type Position = {
  id: number;
  token: string;
  amount: number;
  value: number;
  apr: number;
  acquired: string;
  lockEnds: string;
  lifetimeYield: number;
};

export type VePosition = {
  id: number;
  amount: number;
  lockEnds: string;
};

export type Gauge = {
  pool: string;
  emissions: number;
  bribes: number;
  fees: number;
  apr: number;
  vote: number;
};

export type VoteAlloc = {
  pool: string;
  weight: number;
  source: string;
};

export type EpochHistory = {
  epoch: number;
  apr: number;
  btc: number;
  musd: number;
  status: string;
};

export type Claimable = {
  epoch: number;
  btc: number;
  musd: number;
};

export type YieldEpoch = {
  epoch: number;
  em: number;
  br: number;
  fe: number;
};

export type BribeMarketRow = {
  pool: string;
  gauge: string;
  tvl: number;
  vote: number;
  bribePool: number;
  voteRate: number;
  apr: number;
};

export type ActiveBribe = {
  briber: string;
  token: string;
  amount: number;
  voteRate: number;
  status: "Active" | "Settling" | "Settled";
};

export type UserBribe = {
  id: string;
  pool: string;
  token: string;
  amount: number;
  epochsRemaining: number;
  votesCaptured: number;
  emissionsCaptured: number;
};

export type SettledBribe = {
  id: string;
  pool: string;
  spent: number;
  votesCaptured: number;
  emissionsDelivered: number;
  tvlChange: number;
  roi: number;
  settledAt: string;
};

export type EpochRecord = {
  number: number;
  start: string;
  end: string;
  totalVotes: number;
  emissionsCaptured: number;
  bribesReceived: number;
  feesCollected: number;
  merkleRoot: string;
  status: "Distributed" | "Settling" | "Pending";
};

export type Proposal = {
  id: string;
  summary: string;
  target: string;
  signatures: number;
  threshold: number;
  timeRemaining: string;
  status?: "executed" | "rejected" | "expired";
};

export type Excluded = {
  pool: string;
  reason: string;
};

export const MOCK = {
  user: {
    address: "0x12c9a3f7B40Be4f8C9aB29DDe5f6a2bC831f12ab",
    btcBalance: 0.4521,
    mezoBalance: 1200,
    btcValue: 42331,
    mezoValue: 9600,
    btcAPR: 14.2,
    mezoAPR: 22.8,
    claimableBTC: 0.0023,
    claimableMUSD: 18.2,
  } satisfies User,
  epoch: {
    number: 42,
    endsIn: { d: 3, h: 4, m: 12 },
    progress: 0.41,
  } satisfies Epoch,
  protocol: {
    tvl: 42_300_000,
    stakers: 1238,
    bribes90d: 1_800_000,
  } satisfies Protocol,
  positions: [
    {
      id: 14,
      token: "tBTC-V",
      amount: 0.5,
      value: 46920,
      apr: 14.2,
      acquired: "Apr 12 2026",
      lockEnds: "Aug 12 2026",
      lifetimeYield: 231,
    },
  ] as const satisfies readonly Position[],
  veBtcPositions: [
    { id: 14, amount: 0.5, lockEnds: "Aug 12 2026" },
    { id: 22, amount: 0.18, lockEnds: "Dec 04 2026" },
    { id: 31, amount: 1.05, lockEnds: "Mar 18 2027" },
  ] as const satisfies readonly VePosition[],
  topGauges: [
    { pool: "BTC/MUSD", emissions: 8.1, bribes: 4.4, fees: 2.3, apr: 14.8, vote: 32.4 },
    { pool: "tBTC/MUSD", emissions: 7.4, bribes: 2.1, fees: 1.7, apr: 11.2, vote: 24.1 },
    { pool: "MEZO/MUSD", emissions: 6.8, bribes: 12.0, fees: 3.6, apr: 22.4, vote: 18.7 },
    { pool: "MEZO/BTC", emissions: 5.2, bribes: 0.0, fees: 2.9, apr: 8.1, vote: 9.2 },
    { pool: "tBTC/BTC", emissions: 4.4, bribes: 0.8, fees: 1.3, apr: 6.5, vote: 7.8 },
  ] as const satisfies readonly Gauge[],
  voteAlloc: [
    { pool: "BTC/MUSD", weight: 32.4, source: "Bribe + emissions" },
    { pool: "tBTC/MUSD", weight: 24.1, source: "Emissions only" },
    { pool: "MEZO/MUSD", weight: 18.7, source: "Bribe" },
    { pool: "MEZO/BTC", weight: 9.2, source: "Emissions only" },
    { pool: "tBTC/BTC", weight: 7.8, source: "Emissions only" },
    { pool: "USDC/MUSD", weight: 4.1, source: "Bribe" },
    { pool: "ETH/MUSD", weight: 3.7, source: "Emissions only" },
  ] as const satisfies readonly VoteAlloc[],
  history: [
    { epoch: 41, apr: 13.9, btc: 0.0019, musd: 14.1, status: "Distributed" },
    { epoch: 40, apr: 15.2, btc: 0.0024, musd: 22.8, status: "Distributed" },
    { epoch: 39, apr: 12.8, btc: 0.0014, musd: 9.2, status: "Distributed" },
    { epoch: 38, apr: 14.6, btc: 0.0021, musd: 17.5, status: "Distributed" },
    { epoch: 37, apr: 11.4, btc: 0.0012, musd: 7.8, status: "Distributed" },
    { epoch: 36, apr: 16.1, btc: 0.0028, musd: 25.1, status: "Distributed" },
  ] as const satisfies readonly EpochHistory[],
  claimable: [
    { epoch: 41, btc: 0.0019, musd: 14.1 },
    { epoch: 40, btc: 0.0024, musd: 22.8 },
    { epoch: 39, btc: 0.0014, musd: 9.2 },
  ] as const satisfies readonly Claimable[],
  yieldHistory: [
    { epoch: 31, em: 0.0011, br: 0.0004, fe: 0.0003 },
    { epoch: 32, em: 0.001, br: 0.0006, fe: 0.0002 },
    { epoch: 33, em: 0.0012, br: 0.0005, fe: 0.0003 },
    { epoch: 34, em: 0.0009, br: 0.0008, fe: 0.0004 },
    { epoch: 35, em: 0.0013, br: 0.0007, fe: 0.0003 },
    { epoch: 36, em: 0.0014, br: 0.001, fe: 0.0004 },
    { epoch: 37, em: 0.0008, br: 0.0003, fe: 0.0001 },
    { epoch: 38, em: 0.0012, br: 0.0006, fe: 0.0003 },
    { epoch: 39, em: 0.001, br: 0.0002, fe: 0.0002 },
    { epoch: 40, em: 0.0014, br: 0.0007, fe: 0.0003 },
    { epoch: 41, em: 0.0011, br: 0.0005, fe: 0.0003 },
  ] as const satisfies readonly YieldEpoch[],
  bribeMarket: [
    { pool: "BTC/MUSD", gauge: "0xabcd1234abcd1234abcd1234abcd1234abcd1234", tvl: 24_000_000, vote: 32.4, bribePool: 18_400, voteRate: 0.0042, apr: 14.8 },
    { pool: "tBTC/MUSD", gauge: "0xbcde2345bcde2345bcde2345bcde2345bcde2345", tvl: 14_000_000, vote: 24.1, bribePool: 4_200, voteRate: 0.0014, apr: 11.2 },
    { pool: "MEZO/MUSD", gauge: "0xcdef3456cdef3456cdef3456cdef3456cdef3456", tvl: 6_000_000, vote: 18.7, bribePool: 9_100, voteRate: 0.0061, apr: 22.4 },
    { pool: "MEZO/BTC", gauge: "0xdef04567def04567def04567def04567def04567", tvl: 3_000_000, vote: 9.2, bribePool: 0, voteRate: 0, apr: 8.1 },
    { pool: "tBTC/BTC", gauge: "0xef015678ef015678ef015678ef015678ef015678", tvl: 2_400_000, vote: 7.8, bribePool: 1_400, voteRate: 0.0011, apr: 6.5 },
    { pool: "USDC/MUSD", gauge: "0xf0126789f0126789f0126789f0126789f0126789", tvl: 1_900_000, vote: 4.1, bribePool: 3_300, voteRate: 0.0048, apr: 9.4 },
    { pool: "ETH/MUSD", gauge: "0x012378900123789001237890012378900123789a", tvl: 1_200_000, vote: 3.7, bribePool: 0, voteRate: 0, apr: 5.2 },
  ] as const satisfies readonly BribeMarketRow[],
  activeBribesForGauge: [
    { briber: "0xpoolab12cd34ef56", token: "MUSD", amount: 12_000, voteRate: 0.004, status: "Active" },
    { briber: "0xteam41ab23cd45ef", token: "MUSD", amount: 4_400, voteRate: 0.0046, status: "Active" },
    { briber: "0xdevcd03ab45ef67", token: "MEZO", amount: 2_000, voteRate: 0.0061, status: "Active" },
  ] as const satisfies readonly ActiveBribe[],
  voteRateHistory: [
    0.0028, 0.0031, 0.0026, 0.0035, 0.0033, 0.0038, 0.004, 0.0036, 0.0041, 0.0044, 0.0042, 0.0042,
  ] as const,
  myActiveBribes: [
    { id: "br-201", pool: "BTC/MUSD", token: "MUSD", amount: 5000, epochsRemaining: 4, votesCaptured: 142_300, emissionsCaptured: 1_840 },
    { id: "br-202", pool: "MEZO/MUSD", token: "MUSD", amount: 2400, epochsRemaining: 1, votesCaptured: 88_100, emissionsCaptured: 920 },
    { id: "br-198", pool: "tBTC/MUSD", token: "MEZO", amount: 800, epochsRemaining: 2, votesCaptured: 52_000, emissionsCaptured: 410 },
  ] as const satisfies readonly UserBribe[],
  mySettledBribes: [
    { id: "br-181", pool: "BTC/MUSD", spent: 6_000, votesCaptured: 168_400, emissionsDelivered: 2_240, tvlChange: 320_000, roi: 1.32, settledAt: "Mar 24 2026" },
    { id: "br-172", pool: "MEZO/MUSD", spent: 3_200, votesCaptured: 96_200, emissionsDelivered: 1_240, tvlChange: 110_000, roi: 0.94, settledAt: "Mar 17 2026" },
    { id: "br-159", pool: "tBTC/MUSD", spent: 1_500, votesCaptured: 41_700, emissionsDelivered: 540, tvlChange: -8_000, roi: -0.18, settledAt: "Mar 03 2026" },
  ] as const satisfies readonly SettledBribe[],
  myBribeTotals: {
    spendLifetime: 18_400,
    refundedLifetime: 1_240,
    netCost: 17_160,
    emissionsLifetime: 6_290,
    roiLifetime: 0.21,
    refundsAvailable: 420,
  },
  analyticsKpis: {
    tvl: 42_300_000,
    tvlDelta: 0.041,
    bribes7d: 18_400,
    bribes7dDelta: 0.12,
    voters: 1_238,
    votersDelta: 28,
    voteShare: 0.182,
  },
  tvlHistory: [
    { epoch: 31, btc: 18_200_000, mezo: 5_800_000 },
    { epoch: 32, btc: 19_400_000, mezo: 6_100_000 },
    { epoch: 33, btc: 21_300_000, mezo: 6_400_000 },
    { epoch: 34, btc: 22_800_000, mezo: 6_900_000 },
    { epoch: 35, btc: 24_200_000, mezo: 7_300_000 },
    { epoch: 36, btc: 25_900_000, mezo: 7_700_000 },
    { epoch: 37, btc: 27_400_000, mezo: 8_000_000 },
    { epoch: 38, btc: 28_900_000, mezo: 8_400_000 },
    { epoch: 39, btc: 30_700_000, mezo: 8_800_000 },
    { epoch: 40, btc: 32_100_000, mezo: 9_100_000 },
    { epoch: 41, btc: 33_400_000, mezo: 9_400_000 },
    { epoch: 42, btc: 34_500_000, mezo: 7_800_000 },
  ] as const,
  epochRecords: [
    { number: 42, start: "Apr 22 2026", end: "Apr 29 2026", totalVotes: 1_420_000, emissionsCaptured: 38_200, bribesReceived: 18_400, feesCollected: 12_400, merkleRoot: "0x7c4f...e210", status: "Pending" },
    { number: 41, start: "Apr 15 2026", end: "Apr 22 2026", totalVotes: 1_392_000, emissionsCaptured: 36_800, bribesReceived: 16_900, feesCollected: 11_200, merkleRoot: "0x4ab8...91d3", status: "Distributed" },
    { number: 40, start: "Apr 08 2026", end: "Apr 15 2026", totalVotes: 1_348_000, emissionsCaptured: 34_500, bribesReceived: 21_300, feesCollected: 13_400, merkleRoot: "0x9d12...7c0a", status: "Distributed" },
    { number: 39, start: "Apr 01 2026", end: "Apr 08 2026", totalVotes: 1_302_000, emissionsCaptured: 32_900, bribesReceived: 14_100, feesCollected: 9_800, merkleRoot: "0xeec5...18ab", status: "Distributed" },
    { number: 38, start: "Mar 25 2026", end: "Apr 01 2026", totalVotes: 1_268_000, emissionsCaptured: 31_400, bribesReceived: 17_500, feesCollected: 10_900, merkleRoot: "0x301c...44b7", status: "Distributed" },
    { number: 37, start: "Mar 18 2026", end: "Mar 25 2026", totalVotes: 1_211_000, emissionsCaptured: 29_800, bribesReceived: 12_300, feesCollected: 8_700, merkleRoot: "0x88ad...9e02", status: "Distributed" },
  ] as const satisfies readonly EpochRecord[],
  multisig: {
    members: [
      { address: "0xAce0...1f3e", name: "Ace" },
      { address: "0xBee1...22d4", name: "Bee" },
      { address: "0xCee2...3a87", name: "Cee" },
      { address: "0xDee3...90f1", name: "Dee" },
      { address: "0xEev4...5b22", name: "Eev" },
    ],
    threshold: 3,
    activeProposals: [
      { id: "PRP-014", summary: "Lower performance fee to 4%", target: "VaultConfig.setPerformanceFee", signatures: 2, threshold: 3, timeRemaining: "1d 6h" },
      { id: "PRP-013", summary: "Whitelist new bribe token (USDC.e)", target: "BribeAllowlist.add", signatures: 1, threshold: 3, timeRemaining: "3d 2h" },
    ] as const satisfies readonly Proposal[],
    pastProposals: [
      { id: "PRP-012", summary: "Initial deployment", target: "Multisig.deploy", signatures: 5, threshold: 3, timeRemaining: "—", status: "executed" },
      { id: "PRP-011", summary: "Set keeper address", target: "Keeper.setAddress", signatures: 4, threshold: 3, timeRemaining: "—", status: "executed" },
      { id: "PRP-010", summary: "Increase deposit cap (rejected)", target: "Vault.setCap", signatures: 2, threshold: 3, timeRemaining: "—", status: "rejected" },
    ] as const satisfies readonly Proposal[],
    parameters: {
      bribeProtocolFee: 0.12,
      performanceFee: 0.05,
      depositCapBtc: 100,
      depositCapMezo: 1_000_000,
      whitelistedTokens: ["MUSD", "MEZO", "BTC"],
      whitelistedGauges: 24,
      keeper: "0xKeep...11ab",
      solverHash: "0x7c2a...ffe1",
    },
    treasury: 1_240_000,
  },
  preferences: {
    excluded: [
      { pool: "MEME/MUSD", reason: "Not aligned with my thesis" },
      { pool: "X/MUSD", reason: "Disputed token" },
    ] as const satisfies readonly Excluded[],
    aprWith: 14.2,
    aprWithout: 13.8,
  },
} as const;
