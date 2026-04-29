import { IsEthereumAddress, IsIn, IsInt, IsNumberString, IsOptional, Max, Min } from "class-validator";
import { Type } from "class-transformer";
import { PaginationDto } from "../../common/dto/pagination.dto";

export class ListBribesQuery extends PaginationDto {
  @IsOptional()
  @IsEthereumAddress()
  gauge?: string;

  @IsOptional()
  @IsEthereumAddress()
  briber?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  epoch?: number;

  @IsOptional()
  @IsIn(["ACTIVE", "SETTLING", "SETTLED", "REFUNDED"])
  status?: "ACTIVE" | "SETTLING" | "SETTLED" | "REFUNDED";
}

export class QuoteBribeDto {
  @IsEthereumAddress()
  gauge!: string;

  @IsEthereumAddress()
  token!: string;

  @IsNumberString()
  amount!: string;

  @IsInt()
  @Min(1)
  @Max(52)
  epochs!: number;
}

export class PrepareBribeTxDto extends QuoteBribeDto {
  @IsEthereumAddress()
  from!: string;
}
