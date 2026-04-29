import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Post } from "@nestjs/common";
import { IsBoolean, IsInt, IsOptional, Min } from "class-validator";
import { SolverService } from "./solver.service";

class RunSolverDto {
  @IsInt() @Min(1) epoch!: number;
  @IsOptional() @IsBoolean() force?: boolean;
}

@Controller("solver")
export class SolverController {
  constructor(private readonly solver: SolverService) {}

  @Post("run")
  @HttpCode(200)
  run(@Body() dto: RunSolverDto) {
    return this.solver.run(dto.epoch, dto.force ?? false);
  }

  @Get("inputs/:epoch")
  inputs(@Param("epoch", ParseIntPipe) epoch: number) {
    return this.solver.inputs(epoch);
  }
}
