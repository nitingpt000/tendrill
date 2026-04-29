import { Controller, Get, Param, Query } from "@nestjs/common";
import { GaugesService } from "./gauges.service";
import { PaginationDto } from "../../common/dto/pagination.dto";
import { IsBooleanString, IsIn, IsOptional } from "class-validator";

class ListGaugesQuery extends PaginationDto {
  @IsOptional()
  @IsBooleanString()
  withBribesOnly?: string;

  @IsOptional()
  @IsIn(["voteRate", "totalApr", "tvl", "bribePool"])
  sortBy?: "voteRate" | "totalApr" | "tvl" | "bribePool";
}

@Controller("gauges")
export class GaugesController {
  constructor(private readonly gauges: GaugesService) {}

  @Get()
  list(@Query() q: ListGaugesQuery) {
    return this.gauges.list({
      limit: q.limit ?? 20,
      ...(q.cursor ? { cursor: q.cursor } : {}),
      withBribesOnly: q.withBribesOnly === "true",
      ...(q.sortBy ? { sortBy: q.sortBy } : {}),
    });
  }

  @Get(":address")
  detail(@Param("address") address: string) {
    return this.gauges.detail(address.toLowerCase());
  }
}
