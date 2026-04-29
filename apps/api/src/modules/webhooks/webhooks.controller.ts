import { Body, Controller, Headers, HttpCode, Logger, Post } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac, timingSafeEqual } from "node:crypto";
import { DomainError } from "../../common/errors/domain-error";

@Controller("webhooks")
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(private readonly config: ConfigService) {}

  @Post("goldsky")
  @HttpCode(204)
  goldsky(
    @Headers("x-goldsky-signature") signature: string | undefined,
    @Body() payload: unknown,
  ): void {
    const secret = this.config.get<string>("GOLDSKY_WEBHOOK_SECRET");
    if (secret) {
      if (!signature) {
        throw DomainError.unauthorized("INVALID_SIGNATURE", "Missing X-Goldsky-Signature header");
      }
      const expected = createHmac("sha256", secret)
        .update(JSON.stringify(payload ?? {}))
        .digest("hex");
      const provided = signature.replace(/^sha256=/i, "");
      if (
        provided.length !== expected.length ||
        !timingSafeEqual(Buffer.from(provided, "hex"), Buffer.from(expected, "hex"))
      ) {
        throw DomainError.unauthorized("INVALID_SIGNATURE", "Bad webhook signature");
      }
    }
    this.logger.log(`Received Goldsky webhook (entity=${(payload as { entity?: string })?.entity ?? "?"})`);
  }
}
