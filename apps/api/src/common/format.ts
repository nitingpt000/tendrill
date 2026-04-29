import { Decimal } from "@prisma/client/runtime/library";

export function fmtBtc(value: Decimal | string | number | null | undefined): string {
  if (value === null || value === undefined) return "0.00000000";
  return new Decimal(value as never).toFixed(8);
}

export function fmtMusd(value: Decimal | string | number | null | undefined): string {
  if (value === null || value === undefined) return "0.000000000000000000";
  return new Decimal(value as never).toFixed(18);
}

export function fmtUsd(value: Decimal | string | number | null | undefined): string {
  if (value === null || value === undefined) return "0.00";
  return new Decimal(value as never).toFixed(2);
}

export function fmtFloat(value: number | null | undefined, digits = 4): number {
  if (value === null || value === undefined) return 0;
  return Number(value.toFixed(digits));
}

export function isValidAddress(addr: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(addr);
}

export function normalizeAddress(addr: string): string {
  if (!isValidAddress(addr)) {
    throw new Error(`Invalid address: ${addr}`);
  }
  return addr.toLowerCase();
}

export function encodeCursor(value: string | number): string {
  return Buffer.from(String(value)).toString("base64url");
}

export function decodeCursor(cursor: string): string {
  return Buffer.from(cursor, "base64url").toString("utf8");
}
