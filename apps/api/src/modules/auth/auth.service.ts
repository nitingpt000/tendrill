import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { randomBytes } from "node:crypto";
import { verifyMessage } from "viem";
import { PrismaService } from "../../prisma/prisma.service";
import { DomainError } from "../../common/errors/domain-error";
import { isValidAddress } from "../../common/format";

const NONCE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async issueNonce(address: string) {
    if (!isValidAddress(address)) {
      throw DomainError.badRequest("INVALID_ADDRESS", "Address must be a 0x-prefixed 40-hex string");
    }
    const nonce = randomBytes(16).toString("hex");
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt.getTime() + NONCE_TTL_MS);
    await this.prisma.authNonce.create({
      data: { nonce, address: address.toLowerCase(), issuedAt, expiresAt },
    });
    return {
      nonce,
      issuedAt: issuedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
  }

  async verify(message: string, signature: string, address: string) {
    if (!isValidAddress(address)) {
      throw DomainError.badRequest("INVALID_ADDRESS", "Invalid address");
    }
    const nonce = this.extractNonce(message);
    if (!nonce) {
      throw DomainError.badRequest("INVALID_SIGNATURE", "Message missing nonce");
    }
    const record = await this.prisma.authNonce.findUnique({ where: { nonce } });
    if (!record || record.address !== address.toLowerCase()) {
      throw DomainError.unauthorized("INVALID_SIGNATURE", "Unknown nonce for this address");
    }
    if (record.consumedAt) {
      throw DomainError.conflict("NONCE_REUSED", "Nonce already consumed");
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw DomainError.unauthorized("NONCE_EXPIRED", "Nonce has expired");
    }

    let valid = false;
    try {
      valid = await verifyMessage({
        address: address as `0x${string}`,
        message,
        signature: signature as `0x${string}`,
      });
    } catch {
      valid = false;
    }
    if (!valid) {
      throw DomainError.unauthorized("INVALID_SIGNATURE", "Signature did not verify");
    }

    await this.prisma.authNonce.update({
      where: { nonce },
      data: { consumedAt: new Date() },
    });

    return this.signTokens(address);
  }

  async refresh(address: string) {
    if (!isValidAddress(address)) {
      throw DomainError.badRequest("INVALID_ADDRESS", "Invalid address");
    }
    return this.signTokens(address);
  }

  signTokens(address: string) {
    const accessToken = this.jwt.sign(
      { address: address.toLowerCase() },
      { subject: address.toLowerCase() },
    );
    const refreshToken = this.jwt.sign(
      { address: address.toLowerCase(), kind: "refresh" },
      { subject: address.toLowerCase(), expiresIn: "24h" },
    );
    return { accessToken, refreshToken, expiresIn: 900 };
  }

  verifyAccessToken(token: string): { address: string } {
    try {
      const payload = this.jwt.verify<{ address: string }>(token);
      return { address: payload.address };
    } catch {
      throw DomainError.unauthorized("AUTH_REQUIRED", "Invalid or expired token");
    }
  }

  verifyRefreshToken(token: string): { address: string } {
    try {
      const payload = this.jwt.verify<{ address: string; kind: string }>(token);
      if (payload.kind !== "refresh") {
        throw DomainError.unauthorized("AUTH_REQUIRED", "Not a refresh token");
      }
      return { address: payload.address };
    } catch {
      throw DomainError.unauthorized("AUTH_REQUIRED", "Invalid or expired refresh token");
    }
  }

  private extractNonce(message: string): string | null {
    const match = message.match(/Nonce:\s*([0-9a-fA-F]+)/);
    return match?.[1] ?? null;
  }
}
