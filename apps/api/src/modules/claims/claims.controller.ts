import { Body, Controller, Get, HttpCode, Param, Post, Req, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { ArrayMinSize, IsArray, IsEthereumAddress, IsIn, IsInt } from "class-validator";
import { Type } from "class-transformer";
import { ClaimsService } from "./claims.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { DomainError } from "../../common/errors/domain-error";

class PrepareClaimDto {
  @IsEthereumAddress() address!: string;
  @IsArray() @ArrayMinSize(1) @Type(() => Number) @IsInt({ each: true }) epochs!: number[];
  @IsIn(["WALLET", "RESTAKE"]) destination!: "WALLET" | "RESTAKE";
}

@Controller("claims")
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(
    private readonly claims: ClaimsService,
    private readonly config: ConfigService,
  ) {}

  @Get("by-wallet/:address")
  byWallet(@Param("address") address: string, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== address.toLowerCase()) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot access another wallet's claims");
    }
    return this.claims.byWallet(address);
  }

  @Post("prepare-tx")
  @HttpCode(200)
  prepareTx(@Body() dto: PrepareClaimDto, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== dto.address.toLowerCase()) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot claim for another wallet");
    }
    const distributorAddress =
      this.config.get<string>("MERKLE_DISTRIBUTOR_ADDRESS") ??
      "0x0000000000000000000000000000000000000000";
    return this.claims.prepareTx({
      address: dto.address,
      epochs: dto.epochs,
      destination: dto.destination,
      distributorAddress,
    });
  }
}
