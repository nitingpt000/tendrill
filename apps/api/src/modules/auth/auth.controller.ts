import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, Req, Res } from "@nestjs/common";
import { Request, Response } from "express";
import { IsEthereumAddress, IsString, MinLength } from "class-validator";
import { AuthService } from "./auth.service";
import { DomainError } from "../../common/errors/domain-error";

class VerifyDto {
  @IsString() @MinLength(1) message!: string;
  @IsString() @MinLength(1) signature!: string;
  @IsEthereumAddress() address!: string;
}

const REFRESH_COOKIE = "tendril_refresh";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Get("nonce")
  nonce(@Query("address") address: string) {
    if (!address) {
      throw DomainError.badRequest("INVALID_ADDRESS", "Address query parameter required");
    }
    return this.auth.issueNonce(address);
  }

  @Post("verify")
  @HttpCode(200)
  async verify(@Body() dto: VerifyDto, @Res({ passthrough: true }) res: Response) {
    const { accessToken, refreshToken, expiresIn } = await this.auth.verify(
      dto.message,
      dto.signature,
      dto.address,
    );
    res.cookie(REFRESH_COOKIE, refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env["NODE_ENV"] === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });
    return { accessToken, expiresIn, address: dto.address.toLowerCase() };
  }

  @Post("refresh")
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies ?? {};
    const refresh = cookies[REFRESH_COOKIE];
    if (!refresh) {
      throw DomainError.unauthorized("AUTH_REQUIRED", "No refresh cookie present");
    }
    const { address } = this.auth.verifyRefreshToken(refresh);
    const tokens = this.auth.signTokens(address);
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env["NODE_ENV"] === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });
    return { accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(REFRESH_COOKIE);
  }
}
