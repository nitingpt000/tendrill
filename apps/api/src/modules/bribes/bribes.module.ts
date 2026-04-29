import { Module } from "@nestjs/common";
import { BribesController } from "./bribes.controller";
import { BribesService } from "./bribes.service";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule],
  controllers: [BribesController],
  providers: [BribesService],
  exports: [BribesService],
})
export class BribesModule {}
