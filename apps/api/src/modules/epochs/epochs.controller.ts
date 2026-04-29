import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post, Query } from "@nestjs/common";
import { EpochsService } from "./epochs.service";
import { PaginationDto } from "../../common/dto/pagination.dto";

@Controller("epochs")
export class EpochsController {
  constructor(private readonly epochs: EpochsService) {}

  @Get("current")
  current() {
    return this.epochs.current();
  }

  @Get()
  list(@Query() pagination: PaginationDto) {
    return this.epochs.list({
      limit: pagination.limit ?? 20,
      ...(pagination.cursor ? { cursor: pagination.cursor } : {}),
    });
  }

  @Get(":number")
  detail(@Param("number", ParseIntPipe) number: number) {
    return this.epochs.detail(number);
  }

  @Post(":number/verify")
  @HttpCode(200)
  verify(@Param("number", ParseIntPipe) number: number, @Body() _body: unknown) {
    return this.epochs.verify(number);
  }
}
