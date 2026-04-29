import { Controller, Get, Param, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { PositionsService } from "./positions.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { DomainError } from "../../common/errors/domain-error";

@Controller("positions")
@UseGuards(JwtAuthGuard)
export class PositionsController {
  constructor(private readonly positions: PositionsService) {}

  @Get("by-wallet/:address")
  byWallet(@Param("address") address: string, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== address.toLowerCase()) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot access another wallet");
    }
    return this.positions.byWallet(address);
  }

  @Get(":id")
  detail(@Param("id") id: string, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    const owner = id.split(":")[0]?.toLowerCase();
    if (!authedAddress || !owner || authedAddress.toLowerCase() !== owner) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot access another wallet's position");
    }
    return this.positions.detail(id);
  }
}
