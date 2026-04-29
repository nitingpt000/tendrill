import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { DomainError } from "../errors/domain-error";

interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
    requestId: string;
    timestamp: string;
  };
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = (request.headers["x-request-id"] as string) ?? randomUUID();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = "INTERNAL_ERROR";
    let message = "An unexpected error occurred.";
    let details: Record<string, unknown> | undefined;

    if (exception instanceof DomainError) {
      status = exception.getStatus();
      code = exception.code;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === "string") {
        message = body;
        code = mapStatusToCode(status);
      } else if (body && typeof body === "object") {
        const obj = body as Record<string, unknown>;
        if (typeof obj["code"] === "string") {
          code = obj["code"] as string;
        } else {
          code = mapStatusToCode(status);
        }
        if (typeof obj["message"] === "string") {
          message = obj["message"] as string;
        } else if (Array.isArray(obj["message"])) {
          message = (obj["message"] as string[]).join("; ");
          details = { errors: obj["message"] };
          code = "VALIDATION_FAILED";
        }
        if (obj["details"] && typeof obj["details"] === "object") {
          details = obj["details"] as Record<string, unknown>;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(exception.stack ?? exception.message);
    }

    const envelope: ErrorEnvelope = {
      error: {
        code,
        message,
        ...(details ? { details } : {}),
        requestId,
        timestamp: new Date().toISOString(),
      },
    };

    response.status(status).json(envelope);
  }
}

function mapStatusToCode(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return "VALIDATION_FAILED";
    case HttpStatus.UNAUTHORIZED:
      return "AUTH_REQUIRED";
    case HttpStatus.FORBIDDEN:
      return "FORBIDDEN_RESOURCE";
    case HttpStatus.NOT_FOUND:
      return "NOT_FOUND";
    case HttpStatus.CONFLICT:
      return "CONFLICT";
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return "UNPROCESSABLE";
    case HttpStatus.TOO_MANY_REQUESTS:
      return "RATE_LIMITED";
    default:
      return "INTERNAL_ERROR";
  }
}
