import { Body, Controller, Get, HttpCode, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { BribesService } from "./bribes.service";
import { ListBribesQuery, PrepareBribeTxDto, QuoteBribeDto } from "./dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { DomainError } from "../../common/errors/domain-error";

@Controller("bribes")
export class BribesController {
  constructor(
    private readonly bribes: BribesService,
    private readonly config: ConfigService,
  ) {}

  @Get()
  list(@Query() q: ListBribesQuery) {
    return this.bribes.list(q);
  }

  @Post("quote")
  @HttpCode(200)
  quote(@Body() dto: QuoteBribeDto) {
    return this.bribes.quote(dto);
  }

  @Post("prepare-tx")
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  prepareTx(@Body() dto: PrepareBribeTxDto, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== dto.from.toLowerCase()) {
      throw DomainError.forbidden(
        "FORBIDDEN_RESOURCE",
        "Authenticated address does not match `from`",
      );
    }
    const marketAddress =
      this.config.get<string>("BRIBE_MARKET_ADDRESS") ?? "0x0000000000000000000000000000000000000000";
    return this.bribes.prepareTx(dto, marketAddress);
  }

  @Get("by-wallet/:address")
  @UseGuards(JwtAuthGuard)
  byWallet(@Param("address") address: string, @Req() req: Request) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== address.toLowerCase()) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot access another wallet's bribes");
    }
    return this.bribes.byWallet(address);
  }
}
