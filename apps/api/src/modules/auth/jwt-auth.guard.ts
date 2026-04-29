import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Request } from "express";
import { AuthService } from "./auth.service";
import { DomainError } from "../../common/errors/domain-error";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw DomainError.unauthorized("AUTH_REQUIRED", "Missing bearer token");
    }
    const token = header.slice("Bearer ".length).trim();
    const { address } = this.auth.verifyAccessToken(token);
    (req as Request & { user?: { address: string } }).user = { address };
    return true;
  }
}
