import { Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Query } from "@nestjs/common";
import { VaultsService } from "./vaults.service";

@Controller("vaults")
export class VaultsController {
  constructor(private readonly vaults: VaultsService) {}

  @Get()
  list() {
    return this.vaults.list();
  }

  @Get(":symbol/projection")
  projection(@Param("symbol") symbol: string) {
    return this.vaults.projection(symbol);
  }

  @Get(":symbol")
  detail(
    @Param("symbol") symbol: string,
    @Query("epochs", new DefaultValuePipe(12), ParseIntPipe) epochs: number,
  ) {
    return this.vaults.detail(symbol, epochs);
  }
}
