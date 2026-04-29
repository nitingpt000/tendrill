import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./modules/auth/auth.module";
import { HealthModule } from "./modules/health/health.module";
import { VaultsModule } from "./modules/vaults/vaults.module";
import { GaugesModule } from "./modules/gauges/gauges.module";
import { BribesModule } from "./modules/bribes/bribes.module";
import { EpochsModule } from "./modules/epochs/epochs.module";
import { ClaimsModule } from "./modules/claims/claims.module";
import { PositionsModule } from "./modules/positions/positions.module";
import { PreferencesModule } from "./modules/preferences/preferences.module";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { SolverModule } from "./modules/solver/solver.module";
import { WebhooksModule } from "./modules/webhooks/webhooks.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    HealthModule,
    VaultsModule,
    GaugesModule,
    BribesModule,
    EpochsModule,
    ClaimsModule,
    PositionsModule,
    PreferencesModule,
    AnalyticsModule,
    SolverModule,
    WebhooksModule,
  ],
})
export class AppModule {}
