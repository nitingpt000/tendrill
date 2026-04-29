-- CreateEnum
CREATE TYPE "bribe_status" AS ENUM ('ACTIVE', 'SETTLING', 'SETTLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "epoch_status" AS ENUM ('ACTIVE', 'SETTLING', 'DISTRIBUTED');

-- CreateEnum
CREATE TYPE "vault_underlying" AS ENUM ('veBTC', 'veMEZO');

-- CreateTable
CREATE TABLE "vaults" (
    "symbol" VARCHAR(16) NOT NULL,
    "address" VARCHAR(42) NOT NULL,
    "underlying" "vault_underlying" NOT NULL,
    "performance_fee_bps" INTEGER NOT NULL DEFAULT 500,
    "created_at_block" BIGINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vaults_pkey" PRIMARY KEY ("symbol")
);

-- CreateTable
CREATE TABLE "vault_epoch_state" (
    "vault_symbol" VARCHAR(16) NOT NULL,
    "epoch" INTEGER NOT NULL,
    "tvl_underlying" DECIMAL(78,18) NOT NULL,
    "tvl_usd" DECIMAL(78,2) NOT NULL,
    "apr_total" DOUBLE PRECISION NOT NULL,
    "apr_emissions" DOUBLE PRECISION NOT NULL,
    "apr_bribes" DOUBLE PRECISION NOT NULL,
    "apr_fees" DOUBLE PRECISION NOT NULL,
    "yield_underlying" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "yield_usd" DECIMAL(78,2) NOT NULL DEFAULT 0,

    CONSTRAINT "vault_epoch_state_pkey" PRIMARY KEY ("vault_symbol","epoch")
);

-- CreateTable
CREATE TABLE "vault_projections" (
    "vault_symbol" VARCHAR(16) NOT NULL,
    "epoch" INTEGER NOT NULL,
    "expected_apr" DOUBLE PRECISION NOT NULL,
    "confidence_low" DOUBLE PRECISION NOT NULL,
    "confidence_high" DOUBLE PRECISION NOT NULL,
    "computed_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "solver_input_hash" TEXT NOT NULL,
    "ipfs_cid" TEXT NOT NULL,

    CONSTRAINT "vault_projections_pkey" PRIMARY KEY ("vault_symbol","epoch")
);

-- CreateTable
CREATE TABLE "gauges" (
    "address" VARCHAR(42) NOT NULL,
    "name" TEXT NOT NULL,
    "tokens" TEXT[],
    "whitelisted" BOOLEAN NOT NULL DEFAULT true,
    "tvl_usd" DECIMAL(78,2) NOT NULL DEFAULT 0,
    "volume_24h_usd" DECIMAL(78,2) NOT NULL DEFAULT 0,
    "fees_7d_usd" DECIMAL(78,2) NOT NULL DEFAULT 0,
    "vote_rate" DECIMAL(20,10) NOT NULL DEFAULT 0,
    "created_at_block" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "gauges_pkey" PRIMARY KEY ("address")
);

-- CreateTable
CREATE TABLE "gauge_epoch_state" (
    "gauge_address" VARCHAR(42) NOT NULL,
    "epoch" INTEGER NOT NULL,
    "tvl_usd" DECIMAL(78,2) NOT NULL,
    "emissions_usd" DECIMAL(78,2) NOT NULL,
    "fees_usd" DECIMAL(78,2) NOT NULL,
    "bribes_usd" DECIMAL(78,2) NOT NULL,
    "tendril_vote_pct" DOUBLE PRECISION NOT NULL,
    "apr_total" DOUBLE PRECISION NOT NULL,
    "apr_emissions" DOUBLE PRECISION NOT NULL,
    "apr_bribes" DOUBLE PRECISION NOT NULL,
    "apr_fees" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "gauge_epoch_state_pkey" PRIMARY KEY ("gauge_address","epoch")
);

-- CreateTable
CREATE TABLE "bribes" (
    "id" VARCHAR(32) NOT NULL,
    "gauge_address" VARCHAR(42) NOT NULL,
    "briber_address" VARCHAR(42) NOT NULL,
    "token_address" VARCHAR(42) NOT NULL,
    "token_symbol" VARCHAR(16) NOT NULL,
    "amount" DECIMAL(78,18) NOT NULL,
    "amount_usd" DECIMAL(78,2) NOT NULL,
    "start_epoch" INTEGER NOT NULL,
    "end_epoch" INTEGER NOT NULL,
    "protocol_fee_bps" INTEGER NOT NULL,
    "status" "bribe_status" NOT NULL,
    "tx_hash" VARCHAR(66) NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bribes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "epochs" (
    "number" INTEGER NOT NULL,
    "starts_at" TIMESTAMPTZ NOT NULL,
    "ends_at" TIMESTAMPTZ NOT NULL,
    "status" "epoch_status" NOT NULL,
    "total_tendril_votes" DECIMAL(78,18),
    "total_emissions_captured_usd" DECIMAL(78,2),
    "total_bribes_received_usd" DECIMAL(78,2),
    "total_fees_collected_usd" DECIMAL(78,2),
    "merkle_root" VARCHAR(66),
    "solver_input_hash" VARCHAR(66),
    "solver_output_hash" VARCHAR(66),
    "ipfs_input_cid" TEXT,
    "ipfs_output_cid" TEXT,
    "ipfs_tree_cid" TEXT,
    "settled_at" TIMESTAMPTZ,

    CONSTRAINT "epochs_pkey" PRIMARY KEY ("number")
);

-- CreateTable
CREATE TABLE "epoch_vote_allocations" (
    "epoch" INTEGER NOT NULL,
    "gauge_address" VARCHAR(42) NOT NULL,
    "votes" DECIMAL(78,18) NOT NULL,
    "vote_pct" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "epoch_vote_allocations_pkey" PRIMARY KEY ("epoch","gauge_address")
);

-- CreateTable
CREATE TABLE "merkle_leaves" (
    "epoch" INTEGER NOT NULL,
    "address" VARCHAR(42) NOT NULL,
    "amount_btc" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "amount_musd" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "leaf_index" BIGINT NOT NULL,
    "proof" TEXT[],
    "claimed" BOOLEAN NOT NULL DEFAULT false,
    "claimed_at" TIMESTAMPTZ,
    "claim_tx_hash" VARCHAR(66),

    CONSTRAINT "merkle_leaves_pkey" PRIMARY KEY ("epoch","address")
);

-- CreateTable
CREATE TABLE "receipt_token_balances" (
    "vault_symbol" VARCHAR(16) NOT NULL,
    "holder_address" VARCHAR(42) NOT NULL,
    "balance" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "value_usd" DECIMAL(78,2) NOT NULL DEFAULT 0,
    "acquired_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at_block" BIGINT NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "receipt_token_balances_pkey" PRIMARY KEY ("vault_symbol","holder_address")
);

-- CreateTable
CREATE TABLE "position_epoch_yields" (
    "vault_symbol" VARCHAR(16) NOT NULL,
    "holder_address" VARCHAR(42) NOT NULL,
    "epoch" INTEGER NOT NULL,
    "yield_btc" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "yield_musd" DECIMAL(78,18) NOT NULL DEFAULT 0,
    "top_gauge" VARCHAR(42),
    "top_gauge_name" TEXT,
    "top_gauge_pct" DOUBLE PRECISION,

    CONSTRAINT "position_epoch_yields_pkey" PRIMARY KEY ("vault_symbol","holder_address","epoch")
);

-- CreateTable
CREATE TABLE "vote_preferences" (
    "address" VARCHAR(42) NOT NULL,
    "exclusions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vote_preferences_pkey" PRIMARY KEY ("address")
);

-- CreateTable
CREATE TABLE "solver_runs" (
    "id" BIGSERIAL NOT NULL,
    "epoch" INTEGER NOT NULL,
    "input_hash" VARCHAR(66) NOT NULL,
    "output_hash" VARCHAR(66) NOT NULL,
    "duration_ms" INTEGER NOT NULL,
    "ipfs_input_cid" TEXT NOT NULL,
    "ipfs_output_cid" TEXT NOT NULL,
    "ran_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ran_by" VARCHAR(64) NOT NULL,

    CONSTRAINT "solver_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_nonces" (
    "nonce" VARCHAR(64) NOT NULL,
    "address" VARCHAR(42) NOT NULL,
    "issued_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "consumed_at" TIMESTAMPTZ,

    CONSTRAINT "auth_nonces_pkey" PRIMARY KEY ("nonce")
);

-- CreateIndex
CREATE UNIQUE INDEX "vaults_address_key" ON "vaults"("address");

-- CreateIndex
CREATE INDEX "vault_epoch_state_epoch_idx" ON "vault_epoch_state"("epoch");

-- CreateIndex
CREATE INDEX "gauges_whitelisted_idx" ON "gauges"("whitelisted");

-- CreateIndex
CREATE INDEX "gauge_epoch_state_epoch_idx" ON "gauge_epoch_state"("epoch");

-- CreateIndex
CREATE INDEX "bribes_gauge_idx" ON "bribes"("gauge_address");

-- CreateIndex
CREATE INDEX "bribes_briber_idx" ON "bribes"("briber_address");

-- CreateIndex
CREATE INDEX "bribes_status_idx" ON "bribes"("status");

-- CreateIndex
CREATE INDEX "bribes_epoch_range_idx" ON "bribes"("start_epoch", "end_epoch");

-- CreateIndex
CREATE INDEX "epoch_vote_alloc_epoch_idx" ON "epoch_vote_allocations"("epoch");

-- CreateIndex
CREATE INDEX "merkle_leaves_address_idx" ON "merkle_leaves"("address");

-- CreateIndex
CREATE INDEX "merkle_leaves_claimed_idx" ON "merkle_leaves"("claimed");

-- CreateIndex
CREATE INDEX "receipt_balances_holder_idx" ON "receipt_token_balances"("holder_address");

-- CreateIndex
CREATE INDEX "position_epoch_yield_holder_idx" ON "position_epoch_yields"("holder_address", "epoch");

-- CreateIndex
CREATE INDEX "solver_runs_epoch_idx" ON "solver_runs"("epoch");

-- CreateIndex
CREATE UNIQUE INDEX "solver_runs_epoch_input_uq" ON "solver_runs"("epoch", "input_hash");

-- CreateIndex
CREATE INDEX "auth_nonces_address_expiry_idx" ON "auth_nonces"("address", "expires_at");

-- AddForeignKey
ALTER TABLE "vault_epoch_state" ADD CONSTRAINT "vault_epoch_state_vault_symbol_fkey" FOREIGN KEY ("vault_symbol") REFERENCES "vaults"("symbol") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gauge_epoch_state" ADD CONSTRAINT "gauge_epoch_state_gauge_address_fkey" FOREIGN KEY ("gauge_address") REFERENCES "gauges"("address") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bribes" ADD CONSTRAINT "bribes_gauge_address_fkey" FOREIGN KEY ("gauge_address") REFERENCES "gauges"("address") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "epoch_vote_allocations" ADD CONSTRAINT "epoch_vote_allocations_epoch_fkey" FOREIGN KEY ("epoch") REFERENCES "epochs"("number") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "merkle_leaves" ADD CONSTRAINT "merkle_leaves_epoch_fkey" FOREIGN KEY ("epoch") REFERENCES "epochs"("number") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "receipt_token_balances" ADD CONSTRAINT "receipt_token_balances_vault_symbol_fkey" FOREIGN KEY ("vault_symbol") REFERENCES "vaults"("symbol") ON DELETE RESTRICT ON UPDATE CASCADE;
