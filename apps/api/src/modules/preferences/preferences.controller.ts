import { Body, Controller, Get, HttpCode, Param, Post, Req, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { ArrayMaxSize, IsArray, IsEthereumAddress } from "class-validator";
import { PreferencesService } from "./preferences.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { DomainError } from "../../common/errors/domain-error";

class ExclusionsDto {
  @IsEthereumAddress() address!: string;
  @IsArray() @ArrayMaxSize(50) @IsEthereumAddress({ each: true }) exclusions!: string[];
}

@Controller("preferences")
@UseGuards(JwtAuthGuard)
export class PreferencesController {
  constructor(
    private readonly prefs: PreferencesService,
    private readonly config: ConfigService,
  ) {}

  @Get(":address")
  get(@Param("address") address: string, @Req() req: Request) {
    this.requireSelf(req, address);
    return this.prefs.get(address);
  }

  @Post("simulate-impact")
  @HttpCode(200)
  simulate(@Body() dto: ExclusionsDto, @Req() req: Request) {
    this.requireSelf(req, dto.address);
    return this.prefs.simulateImpact(dto.address, dto.exclusions.map((e) => e.toLowerCase()));
  }

  @Post("prepare-tx")
  @HttpCode(200)
  prepareTx(@Body() dto: ExclusionsDto, @Req() req: Request) {
    this.requireSelf(req, dto.address);
    const routerAddress =
      this.config.get<string>("VOTE_ROUTER_ADDRESS") ?? "0x0000000000000000000000000000000000000000";
    return this.prefs.prepareTx(
      dto.address,
      dto.exclusions.map((e) => e.toLowerCase()),
      routerAddress,
    );
  }

  private requireSelf(req: Request, address: string) {
    const authedAddress = (req as Request & { user?: { address: string } }).user?.address;
    if (!authedAddress || authedAddress.toLowerCase() !== address.toLowerCase()) {
      throw DomainError.forbidden("FORBIDDEN_RESOURCE", "Cannot access another wallet's preferences");
    }
  }
}
