import { HttpException, HttpStatus } from "@nestjs/common";

export type DomainErrorCode =
  | "VALIDATION_FAILED"
  | "INVALID_ADDRESS"
  | "WALLET_NOT_FOUND"
  | "VAULT_NOT_FOUND"
  | "GAUGE_NOT_FOUND"
  | "GAUGE_NOT_WHITELISTED"
  | "BRIBE_NOT_FOUND"
  | "BRIBE_TOKEN_NOT_WHITELISTED"
  | "BRIBE_AMOUNT_TOO_LOW"
  | "BRIBE_INSUFFICIENT_BALANCE"
  | "EPOCH_NOT_FOUND"
  | "EPOCH_CLOSED"
  | "EPOCH_NOT_READY"
  | "SOLVER_FAILED"
  | "SOLVER_VERIFICATION_FAILED"
  | "CLAIM_ALREADY_TAKEN"
  | "CLAIM_INVALID_PROOF"
  | "INDEXER_BEHIND"
  | "INVALID_SIGNATURE"
  | "NONCE_EXPIRED"
  | "NONCE_REUSED"
  | "AUTH_REQUIRED"
  | "FORBIDDEN_RESOURCE"
  | "RATE_LIMITED";

export class DomainError extends HttpException {
  public readonly code: DomainErrorCode;
  public readonly details: Record<string, unknown> | undefined;

  constructor(
    code: DomainErrorCode,
    message: string,
    status: HttpStatus,
    details?: Record<string, unknown>,
  ) {
    super({ code, message, details }, status);
    this.code = code;
    this.details = details;
  }

  static notFound(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.NOT_FOUND, details);
  }

  static badRequest(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.BAD_REQUEST, details);
  }

  static unprocessable(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.UNPROCESSABLE_ENTITY, details);
  }

  static unauthorized(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.UNAUTHORIZED, details);
  }

  static forbidden(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.FORBIDDEN, details);
  }

  static conflict(code: DomainErrorCode, message: string, details?: Record<string, unknown>): DomainError {
    return new DomainError(code, message, HttpStatus.CONFLICT, details);
  }
}
